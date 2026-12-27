// 이름과 주소만 변경 가능 (코드, 유형, 담당 창고는 등록 후 변경 불가)
import type { Warehouse } from '@/entities/warehouse'
import { api, ENDPOINTS } from '@/shared/api'

export type UpdateWarehouseRequest = {
  name: string
  address: string | null // null => 주소를 비움
  version: number
}

export async function updateWarehouse({
  code,
  ...request
}: UpdateWarehouseRequest & { code: string }) {
  const { data } = await api.patch<Warehouse>(ENDPOINTS.warehouse.update(code), request)
  return data
}
