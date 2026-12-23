import { api, ENDPOINTS } from '@/shared/api'
import type { Part } from '../model/types'

export type ChangePartActiveRequest = {
  sku: string
  active: boolean
  version: number
}

export async function changePartActive({ sku, ...request }: ChangePartActiveRequest) {
  const { data } = await api.patch<Part>(ENDPOINTS.item.active(sku), request)
  return data
}
