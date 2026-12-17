import { api, ENDPOINTS } from '@/shared/api'
import type { Vendor } from '../model/types'

export type ChangeVendorActiveRequest = {
  code: string
  active: boolean
  version: number
}

export async function changeVendorActive({ code, ...request }: ChangeVendorActiveRequest) {
  const { data } = await api.patch<Vendor>(ENDPOINTS.vendor.active(code), request)
  return data
}
