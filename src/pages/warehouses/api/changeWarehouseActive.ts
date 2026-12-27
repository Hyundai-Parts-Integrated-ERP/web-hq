// false 비활성, true 해제
// 마지막 활성 본사 창고는 비활성 불가
import type { Warehouse } from '@/entities/warehouse'
import { api, ENDPOINTS } from '@/shared/api'

export type ChangeWarehouseActiveRequest = {
  code: string
  active: boolean
  version: number
}

export async function changeWarehouseActive({ code, ...request }: ChangeWarehouseActiveRequest) {
  const { data } = await api.patch<Warehouse>(ENDPOINTS.warehouse.active(code), request)
  return data
}
