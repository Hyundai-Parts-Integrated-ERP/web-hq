import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { api, ENDPOINTS, type PageResponse } from '@/shared/api'
import type {
  ItemOption,
  PurchaseOrder,
  PurchaseOrderListQuery,
  PurchaseOrderSummary,
  VendorOption,
  WarehouseOption,
} from '../model/types'

// 작성, 수정, 확정 후 purchaseOrderKeys.all로 목록, 상태별 건수, 상세를 한 번에 새로 고침
export const purchaseOrderKeys = {
  all: ['purchaseOrders'] as const,
  list: (query: PurchaseOrderListQuery) => [...purchaseOrderKeys.all, 'list', query] as const,
  detail: (poNumber: string) => [...purchaseOrderKeys.all, 'detail', poNumber] as const,
}

async function getPurchaseOrders(query: PurchaseOrderListQuery) {
  const { data } = await api.get<PageResponse<PurchaseOrderSummary>>(ENDPOINTS.purchaseOrder.list, {
    params: query,
  })
  return data
}

async function getPurchaseOrder(poNumber: string) {
  const { data } = await api.get<PurchaseOrder>(ENDPOINTS.purchaseOrder.detail(poNumber))
  return data
}

// 페이지나 필터를 바꾸는 동안 이전 목록을 그대로 보여줘서 표가 깜빡거리지 않게
export const purchaseOrdersQueryOptions = (query: PurchaseOrderListQuery) =>
  queryOptions({
    queryKey: purchaseOrderKeys.list(query),
    queryFn: () => getPurchaseOrders(query),
    placeholderData: keepPreviousData,
  })

export const purchaseOrderDetailQueryOptions = (poNumber: string) =>
  queryOptions({
    queryKey: purchaseOrderKeys.detail(poNumber),
    queryFn: () => getPurchaseOrder(poNumber),
  })

const OPTION_PAGE_SIZE = 100 // 서버 최대 => 공급사가 100곳을 넘으면 검색형 선택으로 바꿔야 함

// 공급사 목록 (필터, 작성 화면 선택용): 이름순, active를 넘기면 그 상태만
// 키를 공급사 화면과 같은 ['vendors']로 시작 => 공급사를 바꾸면 여기도 새로 받음
async function getVendorOptions(active?: boolean) {
  const { data } = await api.get<PageResponse<VendorOption>>(ENDPOINTS.vendor.list, {
    params: { active, size: OPTION_PAGE_SIZE, sort: 'name,asc' },
  })
  return data.content
}

export const vendorOptionsQueryOptions = (active?: boolean) =>
  queryOptions({
    queryKey: ['vendors', 'options', { active }] as const,
    queryFn: () => getVendorOptions(active),
  })

// 입고 창고: 활성 권역 창고만 (서버: 본사 창고만 지정 가능)
// 키를 창고 화면과 같은 ['warehouses']로 시작 => 창고를 바꾸면 여기도 새로 받음
async function getHqWarehouses() {
  const { data } = await api.get<WarehouseOption[]>(ENDPOINTS.inventory.warehouses, {
    params: { type: 'HQ', active: true },
  })
  return data
}

export const hqWarehousesQueryOptions = () =>
  queryOptions({
    queryKey: ['warehouses', 'list', { type: 'HQ', active: true }] as const,
    queryFn: getHqWarehouses,
  })

const ITEM_SEARCH_SIZE = 10
const ITEM_SEARCH_STALE_MS = 30_000

// 품목 줄의 부품 검색: 부품코드, 부품명으로 찾음 (비활성 부품은 주문할 수 없어 활성만)
async function searchItems(keyword: string, signal: AbortSignal) {
  const { data } = await api.get<PageResponse<ItemOption>>(ENDPOINTS.item.list, {
    params: { keyword, active: true, size: ITEM_SEARCH_SIZE, sort: 'name,asc' },
    signal, // 다음 글자를 치면 이전 요청은 취소
  })
  return data.content
}

export const itemSearchQueryOptions = (keyword: string) =>
  queryOptions({
    queryKey: ['parts', 'purchase-order-search', keyword] as const,
    queryFn: ({ signal }) => searchItems(keyword, signal),
    staleTime: ITEM_SEARCH_STALE_MS,
  })
