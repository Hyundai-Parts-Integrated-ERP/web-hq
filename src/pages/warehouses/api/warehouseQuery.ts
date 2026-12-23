// 재고 화면의 창고 목록
// 등록, 수정, 비활성 후 warehousekeys.all로 새로 고치면 재고 화면 창고 필터도 같이 변경 됨
import type { Warehouse } from '../model/types'
import { api, ENDPOINTS } from '@/shared/api'
import { queryOptions } from '@tanstack/react-query'

export const warehouseKeys = {
  all: ['warehouses'] as const,
  list: () => [...warehouseKeys.all, 'list', 'all'] as const,
  detail: (code: string) => [...warehouseKeys.all, 'detail', code] as const,
}

// 서버가 검색, 정렬, 페이지 없이 전체를 코드 순으로 줌 => 한번에 받아서 화면에서 필터링
async function getWarehouses() {
  const { data } = await api.get<Warehouse[]>(ENDPOINTS.warehouse.list)
  return data
}

export const warehouseQueryOptions = () =>
  queryOptions({
    queryKey: warehouseKeys.list(),
    queryFn: getWarehouses,
  })

async function getWarehouse(code: string) {
  const { data } = await api.get<Warehouse>(ENDPOINTS.warehouse.detail(code))
  return data
}

// 수정 중 409가 나면 최신 값을 다시 받을 때 씀
export const warehouseDetailQueryOptions = (code: string) =>
  queryOptions({
    queryKey: warehouseKeys.detail(code),
    queryFn: () => getWarehouse(code),
  })
