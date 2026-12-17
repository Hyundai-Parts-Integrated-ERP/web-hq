import { api, ENDPOINTS } from '@/shared/api'
import type { Vendor } from '../model/types'

// 필수: 코드(10자), 이름(50자), 주소(255자), 연락처(50자) / 선택: 담당자(50자)
// 거래 조건은 화면에서 다루지 않아 보내지 않음
export type CreateVendorRequest = {
  code: string
  name: string
  address: string
  phone: string
  contactPerson?: string
}

export async function createVendor(request: CreateVendorRequest) {
  const { data } = await api.post<Vendor>(ENDPOINTS.vendor.create, request)
  return data
}
