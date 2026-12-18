import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { api, ENDPOINTS, type PageResponse } from '@/shared/api'
import type {
  SalesOrder,
  SalesOrderAvailability,
  SalesOrderListQuery,
  SalesOrderSummary,
  WarehouseOption,
} from '../model/types'

// 승인, 거절, 취소 후 salesOrderKeys.all로 목록, 상태별 건수, 상세, 재고 확인을 한 번에 새로 고침
export const salesOrderKeys = {
  all: ['salesOrders'] as const,
  list: (query: SalesOrderListQuery) => [...salesOrderKeys.all, 'list', query] as const,
  detail: (soNumber: string) => [...salesOrderKeys.all, 'detail', soNumber] as const,
  availability: (soNumber: string) => [...salesOrderKeys.all, 'availability', soNumber] as const,
}

async function getSalesOrders(query: SalesOrderListQuery) {
  const { data } = await api.get<PageResponse<SalesOrderSummary>>(ENDPOINTS.salesOrder.list, {
    params: query,
  })
  return data
}

async function getSalesOrder(soNumber: string) {
  const { data } = await api.get<SalesOrder>(ENDPOINTS.salesOrder.detail(soNumber))
  return data
}

// 출고 창고(지점 담당 권역 창고) 기준 재고
async function getAvailability(soNumber: string) {
  const { data } = await api.get<SalesOrderAvailability>(
    ENDPOINTS.salesOrder.availability(soNumber),
  )
  return data
}

// 페이지나 필터를 바꾸는 동안 이전 목록을 그대로 보여줘서 표가 깜빡거리지 않게
export const salesOrdersQueryOptions = (query: SalesOrderListQuery) =>
  queryOptions({
    queryKey: salesOrderKeys.list(query),
    queryFn: () => getSalesOrders(query),
    placeholderData: keepPreviousData,
  })

export const salesOrderDetailQueryOptions = (soNumber: string) =>
  queryOptions({
    queryKey: salesOrderKeys.detail(soNumber),
    queryFn: () => getSalesOrder(soNumber),
  })

// 재고는 계속 바뀜 => 승인 모달을 열 때마다 새로 받음 (조회한 때 값, 승인할 때 서버가 다시 확인)
export const salesOrderAvailabilityQueryOptions = (soNumber: string) =>
  queryOptions({
    queryKey: salesOrderKeys.availability(soNumber),
    queryFn: () => getAvailability(soNumber),
    staleTime: 0,
  })

// 지점, 출고 창고 이름: 응답에 코드만 와서 창고 목록으로 찾음
// 문을 닫은 지점의 지난 발주도 이름이 보이게 비활성 창고까지
// 키를 창고 화면과 같은 ['warehouses']로 시작 => 창고를 바꾸면 여기도 새로 받음
async function getWarehouses() {
  const { data } = await api.get<WarehouseOption[]>(ENDPOINTS.inventory.warehouses)
  return data
}

export const warehousesQueryOptions = () =>
  queryOptions({
    queryKey: ['warehouses', 'list', {}] as const,
    queryFn: getWarehouses,
  })
