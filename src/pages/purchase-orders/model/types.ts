// 구매 주문 상태 (서버 기준 4단계, 기획의 SHIPPED는 없음)
export type PurchaseOrderStatus = 'DRAFT' | 'CONFIRMED' | 'RECEIVED' | 'CANCELED'

// 목록 한 줄 (서버 PurchaseOrderSummaryResponse: 품목은 없고 수, 총수량, 총액만)
export type PurchaseOrderSummary = {
  poNumber: string
  vendorCode: string
  vendorName: string
  warehouseCode: string
  warehouseName: string
  status: PurchaseOrderStatus
  createdAt: string
  expectedDate: string | null
  lineCount: number
  totalQuantity: number
  totalAmount: number
}

export type PurchaseOrderLine = {
  lineNo: number
  sku: string
  itemName: string
  unit: string
  quantity: number
  receivedQuantity: number
  unitPrice: number
  lineAmount: number
}

// 상세 (서버 PurchaseOrderResponse)
export type PurchaseOrder = {
  poNumber: string
  status: PurchaseOrderStatus
  vendorCode: string
  vendorName: string
  warehouseCode: string
  warehouseName: string
  expectedDate: string | null
  note: string | null // 작성 때 보낸 memo
  createdBy: string
  createdAt: string
  confirmedBy: string | null
  confirmedAt: string | null
  receivedDate: string | null // 물건이 도착한 날 (입고할 때 고름, YYYY-MM-DD)
  receivedBy: string | null
  receivedAt: string | null // 입고 처리한 시각 (서버 시각)
  receiveNote: string | null // 입고할 때 보낸 memo
  canceledBy: string | null
  canceledAt: string | null
  cancelReason: string | null
  totalAmount: number
  lines: PurchaseOrderLine[]
  updatedAt: string
  version: number
}

// 상태 필터: 전체는 취소까지 모두 (Figma 목록에 취소 주문도 보임)
export type PurchaseOrderStatusFilter = PurchaseOrderStatus | 'ALL'

// 목록 검색 조건 (주소에 보관) => toPurchaseOrderListQuery로 서버 조건으로 바꿈
export type PurchaseOrderSearchParams = {
  keyword?: string
  status: PurchaseOrderStatusFilter
  vendorCode?: string
  from: string // YYYY-MM-DD, 작성일
  to: string
  page: number
  size: number
  sort: string
}

export type PurchaseOrderListQuery = {
  keyword?: string
  statuses: string // "DRAFT,CONFIRMED" 처럼 쉼표로 (axios 배열 방식은 서버가 못 읽음)
  vendorCode?: string
  from: string
  to: string
  page: number
  size: number
  sort: string
}

// 작성 화면에서 고르는 값들
export type VendorOption = { code: string; name: string; active: boolean }
export type WarehouseOption = { code: string; name: string }
export type ItemOption = {
  sku: string
  name: string
  unit: string
  unitPrice: number
}
