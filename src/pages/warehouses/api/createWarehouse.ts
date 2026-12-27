// 등록하면 활성 상태, version 0
// 지점은 담당 본사 창고가 필수, 본사는 null
import type { Warehouse, WarehouseType } from '@/entities/warehouse'
import { api, ENDPOINTS } from '@/shared/api'

export type CreateWarehouseRequest = {
  code: string
  name: string
  type: WarehouseType
  address?: string
  supplyWarehouseCode: string | null
}

export async function createWarehouse(request: CreateWarehouseRequest) {
  const { data } = await api.post<Warehouse>(ENDPOINTS.warehouse.create, request)
  return data
}
