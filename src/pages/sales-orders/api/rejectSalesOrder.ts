import { api, ENDPOINTS } from '@/shared/api'
import type { RejectReasonCode, SalesOrder } from '../model/types'

type RejectSalesOrderRequest = {
  soNumber: string
  reasonCode: RejectReasonCode
  memo: string | null // 기타면 필수, 200자
}

// 승인 대기 => 거절. 거절한 발주는 다시 처리할 수 없음 (지점은 상세에서 사유를 봄)
export async function rejectSalesOrder({ soNumber, ...body }: RejectSalesOrderRequest) {
  const { data } = await api.post<SalesOrder>(ENDPOINTS.salesOrder.reject(soNumber), body)
  return data
}
