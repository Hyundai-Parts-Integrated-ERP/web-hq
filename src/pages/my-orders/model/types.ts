// 지점 발주 상태 (서버 기준 5단계, 기획의 SHIPPED, DELIVERED는 없음)
// 승인하면 출고 창고 재고가 예약되고, 지점이 입고 확인을 하면 재고가 옮겨져 RECEIVED
export type SalesOrderStatus = 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'RECEIVED' | 'CANCELED'

export type SalesOrderPriority = 'NORMAL' | 'URGENT'

export type RejectReasonCode = 'OUT_OF_STOCK' | 'POLICY_VIOLATION' | 'DUPLICATE_REQUEST' | 'OTHER'

// 지점이 승인 수량과 다르게 받았을 때 사유
export type DiscrepancyReasonCode = 'MISSING' | 'DAMAGED' | 'OTHER'

// 목록 한 줄 (서버 SalesOrderSummaryResponse: 품목은 첫 줄 이름과 수만)
export type SalesOrderSummary = {
  soNumber: string
  name: string // 첫 번째 줄의 부품명
  toWarehouseCode: string // 요청 지점 창고
  requestedBy: string
  status: SalesOrderStatus
  priority: SalesOrderPriority
  requestedAt: string // YYYY-MM-DD
  desiredDate: string // 도착 희망일
  delayed: boolean // 도착 희망일이 지난 승인 건
  lineCount: number
  totalQuantity: number
  totalAmount: number
  approvedAt: string | null
  receivedAt: string | null
}

export type SalesOrderLine = {
  lineNo: number
  sku: string
  name: string // 요청할 때의 부품명 (이후 바뀌지 않음)
  unit: string | null
  unitPrice: number
  quantity: number // 요청 수량 = 승인 수량
  receivedQuantity: number | null // 지점이 받은 수량, 입고 전 null
}

// 상세 (서버 SalesOrderResponse): 거절, 취소는 처리자와 시각이 없고 사유만 있음
export type SalesOrder = {
  soNumber: string
  status: SalesOrderStatus
  priority: SalesOrderPriority
  requestedBy: string
  requestedAt: string
  desiredDate: string
  fromWarehouseCode: string // 출고 창고 (지점 담당 권역 창고)
  toWarehouseCode: string // 도착 창고 (요청 지점)
  approvedBy: string | null
  approvedAt: string | null
  totalAmount: number
  note: string | null // 지점 요청 메모
  rejectReasonCode: RejectReasonCode | null
  rejectMemo: string | null
  cancelReason: string | null
  receivedBy: string | null
  receivedAt: string | null
  receivingWarehouseCode: string | null
  discrepancyReasonCode: DiscrepancyReasonCode | null
  receiveMemo: string | null
  lines: SalesOrderLine[]
}

// 상태 필터: 전체는 거절, 취소까지 모두 / 지연은 입고 대기 중 도착 희망일이 지난 건 (서버 delayed=true)
export type SalesOrderStatusFilter = SalesOrderStatus | 'ALL' | 'DELAYED'

// 목록 검색 조건 (주소에 보관) => toSalesOrderListQuery로 서버 조건으로 바꿈
export type SalesOrderSearchParams = {
  keyword?: string
  status: SalesOrderStatusFilter
  priority?: SalesOrderPriority
  from: string // YYYY-MM-DD, 요청일
  to: string
  page: number
  size: number
  sort: string
}

export type SalesOrderListQuery = {
  keyword?: string
  statuses: string // "REQUESTED,APPROVED" 처럼 쉼표로
  priority?: SalesOrderPriority
  delayed?: true // 지연 탭일 때만
  from: string
  to: string
  page: number
  size: number
  sort: string
}

// 지점, 출고 창고 이름 (응답에 코드만 와서 창고 목록으로 이름을 찾음)
export type WarehouseOption = { code: string; name: string; type: 'HQ' | 'BRANCH' }

export type SalesOrderCounts = {
  activeCount: number // 승인 대기 + 도착 대기
  requestedCount: number
  approvedCount: number // 지점에서는 도착 대기
  delayedCount: number // 도착 희망일이 지난 도착 대기
  receivedCount: number
  canceledCount: number
  rejectedCount: number
}

// 발주 요청 작성 : 품목 이름, 단가는 서버가 부품 마스터에서 채움
export type CreateSalesOrderRequest = {
  desiredDate: string // 오늘 ~ 60일 후
  priority: SalesOrderPriority
  note: string | null // 200자
  lines: { sku: string; quantity: number }[]
}

// 도착 입고 확인 : 승인된 모든 줄을 한번 씩
export type ReceiveSalesOrderRequest = {
  receivedDate: string
  discrepancyReasonCode: DiscrepancyReasonCode | null
  // 승인 수량과 다른 줄이 있다면 필수
  memo: string | null // 기타 사유면 필수, 200자
  lines: { lineNo: number; receivedQuantity: number }[]
}
