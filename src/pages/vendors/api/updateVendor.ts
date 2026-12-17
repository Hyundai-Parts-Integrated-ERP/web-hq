import { api, ENDPOINTS } from '@/shared/api'
import type { Vendor } from '../model/types'

// 서버는 보낸 값으로 통째로 바꿈 => 안 보낸 담당자, 거래 조건은 지워짐
// 거래 조건은 화면에 없지만 상세 조회 값을 그대로 넣어 보내야 함
export type UpdateVendorRequest = {
  name: string
  address: string
  phone: string
  contactPerson: string | null
  paymentTerms: string | null
  version: number
}

export async function updateVendor({ code, ...request }: UpdateVendorRequest & { code: string }) {
  const { data } = await api.put<Vendor>(ENDPOINTS.vendor.update(code), request)
  return data
}
