import { queryOptions } from '@tanstack/react-query'
import { type Warehouse, warehouseKeys } from '@/entities/warehouse'
import { api, ENDPOINTS } from '@/shared/api'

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
