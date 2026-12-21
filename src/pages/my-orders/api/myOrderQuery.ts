import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { api, ENDPOINTS, type PageResponse } from '@/shared/api'
import type {
  SalesOrder,
  SalesOrderCounts,
  SalesOrderListQuery,
  SalesOrderSummary,
  WarehouseOption,
} from '../model/types'

// 본사 지점 발주와 같은 ["salesOrders"] 키 => 알림, 대시 보드에서 새로 고칠 때 함께 변경 됨
// (한 사람은 본사 아니면 지점이라 두 화면 캐시가 섞이지 않음)
export const myOrderKeys = {
  all: ['salesOrders'] as const,
  list: (query: SalesOrderListQuery) => [...myOrderKeys.all, 'list', query] as const,
  counts: () => [...myOrderKeys.all, 'counts'] as const,
  detail: (soNumber: string) => [...myOrderKeys.all, 'detail', soNumber] as const,
}

async function getMyOrders(query: SalesOrderListQuery) {
  const { data } = await api.get<PageResponse<SalesOrderSummary>>(ENDPOINTS.salesOrder.list, {
    params: query,
  })
  return data
}

// 위 요약 카드: 기간 제한 없이 자기 지점 전체 (서버가 지점만 셈)
async function getMyOrderCounts() {
  const { data } = await api.get<SalesOrderCounts>(ENDPOINTS.salesOrder.summary)
  return data
}

async function getMyOrder(soNumber: string) {
  const { data } = await api.get<SalesOrder>(ENDPOINTS.salesOrder.detail(soNumber))
  return data
}

// 페이지나 필터를 바꾸는 동안 이전 목록을 그대로 보여줘서 표가 깜빡거리지 않게
export const myOrdersQueryOptions = (query: SalesOrderListQuery) =>
  queryOptions({
    queryKey: myOrderKeys.list(query),
    queryFn: () => getMyOrders(query),
    placeholderData: keepPreviousData,
  })

export const myOrderCountsQueryOptions = () =>
  queryOptions({
    queryKey: myOrderKeys.counts(),
    queryFn: getMyOrderCounts,
  })

export const myOrderDetailQueryOptions = (soNumber: string) =>
  queryOptions({
    queryKey: myOrderKeys.detail(soNumber),
    queryFn: () => getMyOrder(soNumber),
  })

// 출고 창고 이름 : 응답에 코드만 와서 창고 목록으로 찾음
// 키를 창고 화면과 같은 ["warehouses"]로 시작
async function getWarehouses() {
  const { data } = await api.get<WarehouseOption[]>(ENDPOINTS.inventory.warehouses)
  return data
}

export const warehousesQueryOptions = () =>
  queryOptions({
    queryKey: ['warehouses', 'list', {}] as const,
    queryFn: getWarehouses,
  })

// 상세 품목 표의 내 지점 현재고
// 키를 재고 화면과 같은 ["inventory"]로 시작 => 입고 확인 후 함께 새로 고침
type StockLevel = { currentQuantity: number; availableQuantity: number }

async function getStockLevel(sku: string, warehouseCode: string) {
  const { data } = await api.get<StockLevel>(ENDPOINTS.inventory.stock(sku, warehouseCode))
  return data
}

export const stockLevelQueryOptions = (sku: string, warehouseCode: string) =>
  queryOptions({
    queryKey: ['inventory', 'stock', sku, warehouseCode] as const,
    queryFn: () => getStockLevel(sku, warehouseCode),
  })
