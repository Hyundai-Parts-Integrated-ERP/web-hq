import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { api, ENDPOINTS, type PageResponse } from '@/shared/api'
import type {
  ItemOption,
  Stock,
  StockItemDetail,
  StockListQuery,
  StockSummary,
  Warehouse,
} from '../model/types'

// 조정, 안전재고 설정 후 inventoryKeys.all로 목록, 상태별 개수, 요약, 상세를 한 번에 새로 고침
export const inventoryKeys = {
  all: ['inventory'] as const,
  list: (query: StockListQuery) => [...inventoryKeys.all, 'list', query] as const,
  summary: () => [...inventoryKeys.all, 'summary'] as const,
  item: (sku: string) => [...inventoryKeys.all, 'item', sku] as const,
  stock: (sku: string, warehouseCode: string) =>
    [...inventoryKeys.all, 'stock', sku, warehouseCode] as const,
}

async function getStocks(query: StockListQuery) {
  const { data } = await api.get<PageResponse<Stock>>(ENDPOINTS.inventory.stocks, {
    params: query,
  })
  return data
}

const EXPORT_PAGE_SIZE = 100 // 서버가 한 번에 주는 최대 개수

// 내보내기용: 지금 조건의 모든 재고를 100개씩 나눠 받아 모음 (화면 캐시에는 넣지 않음)
export async function getAllStocks(query: StockListQuery) {
  const firstPage = await getStocks({ ...query, page: 0, size: EXPORT_PAGE_SIZE })
  const restPages = await Promise.all(
    Array.from({ length: firstPage.totalPages - 1 }, (_, index) =>
      getStocks({ ...query, page: index + 1, size: EXPORT_PAGE_SIZE }),
    ),
  )
  const pages = [firstPage, ...restPages]
  const stocks = pages.flatMap((page) => page.content)

  // 나눠 받는 사이 목록이 바뀌면 페이지 경계에서 빠지거나 겹치는 줄이 생김 => 실패로 처리
  const isChanged =
    pages.some((page) => page.totalElements !== firstPage.totalElements) ||
    stocks.length !== firstPage.totalElements
  if (isChanged) throw new Error('내보내는 동안 재고 목록이 바뀌었습니다.')

  return stocks
}

// 페이지나 필터를 바꾸는 동안 이전 목록을 그대로 보여줘서 표가 깜빡거리는 것을 방지
export const stocksQueryOptions = (query: StockListQuery) =>
  queryOptions({
    queryKey: inventoryKeys.list(query),
    queryFn: () => getStocks(query),
    placeholderData: keepPreviousData,
  })

async function getStockSummary() {
  const { data } = await api.get<StockSummary>(ENDPOINTS.inventory.summary)
  return data
}

export const stockSummaryQueryOptions = () =>
  queryOptions({
    queryKey: inventoryKeys.summary(),
    queryFn: getStockSummary,
  })

async function getStockItem(sku: string) {
  const { data } = await api.get<StockItemDetail>(ENDPOINTS.inventory.item(sku))
  return data
}

export const stockItemQueryOptions = (sku: string) =>
  queryOptions({
    queryKey: inventoryKeys.item(sku),
    queryFn: () => getStockItem(sku),
  })

async function getStock(sku: string, warehouseCode: string) {
  const { data } = await api.get<Stock>(ENDPOINTS.inventory.stock(sku, warehouseCode))
  return data
}

// 재고 한 건: 재고 행이 없으면 서버가 수량 0, version 0으로 줌
export const stockQueryOptions = (sku: string, warehouseCode: string) =>
  queryOptions({
    queryKey: inventoryKeys.stock(sku, warehouseCode),
    queryFn: () => getStock(sku, warehouseCode),
  })

async function getWarehouses(active?: boolean) {
  const { data } = await api.get<Warehouse[]>(ENDPOINTS.inventory.warehouses, {
    params: { active },
  })
  return data
}

// 창고 목록: 서버가 페이지 없이 전체를 코드순으로 줌 (active를 빼면 비활성도 포함)
// 재고가 바뀌어도 창고는 그대로라 inventoryKeys 밖에 둠
export const warehousesQueryOptions = (active?: boolean) =>
  queryOptions({
    queryKey: ['warehouses', 'list', { active }] as const,
    queryFn: () => getWarehouses(active),
  })

const ITEM_SEARCH_SIZE = 10 // 조정 모달 검색 결과 최대 개수

async function searchItems(keyword: string) {
  const { data } = await api.get<PageResponse<ItemOption>>(ENDPOINTS.item.list, {
    params: { keyword, active: true, size: ITEM_SEARCH_SIZE, sort: 'sku,asc' },
  })
  return data.content
}

// 조정 모달의 부품 검색: 부품 API는 부품코드와 부품명 둘 다 검색됨 (재고 목록은 부품코드만)
// 비활성 부품은 조정할 수 없어서 활성만
export const itemSearchQueryOptions = (keyword: string) =>
  queryOptions({
    queryKey: ['inventory-item-search', keyword] as const,
    queryFn: () => searchItems(keyword),
  })
