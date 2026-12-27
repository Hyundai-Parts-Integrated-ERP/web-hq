import { queryOptions } from '@tanstack/react-query'
import { api, ENDPOINTS } from '@/shared/api'
import type { Warehouse, WarehouseListQuery } from '../model/types'

// 등록, 수정, 활성 변경 후 warehouseKeys.all로 새로 고치면 모든 화면의 창고 목록이 같이 바뀜
export const warehouseKeys = {
  all: ['warehouses'] as const,
  list: (query: WarehouseListQuery) => [...warehouseKeys.all, 'list', query] as const,
  detail: (code: string) => [...warehouseKeys.all, 'detail', code] as const,
}

async function getWarehouses(query: WarehouseListQuery) {
  const { data } = await api.get<Warehouse[]>(ENDPOINTS.warehouse.list, { params: query })
  return data
}

// 창고 목록: 서버가 검색, 정렬, 페이지 없이 전체를 줌
// 조건은 화면마다 다름 => 기본값을 두지 않고 쓰는 화면이 꼭 적게 함 (전체는 {})
export const warehousesQueryOptions = (query: WarehouseListQuery) =>
  queryOptions({
    queryKey: warehouseKeys.list(query),
    queryFn: () => getWarehouses(query),
  })
