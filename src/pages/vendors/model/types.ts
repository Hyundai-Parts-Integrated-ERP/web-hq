// 목록 한 줄 (서버 VendorSummaryResponse)
// 거래 조건은 목록 응답에 없음, 입고 대기 PO 수는 목록에만 있음
export type VendorSummary = {
  code: string
  name: string
  address: string
  phone: string
  contactPerson: string | null
  active: boolean
  version: number
  statusConfirmedCount: number // 확정되어 입고를 기다리는 PO 수
}

// 상세 (서버 VendorResponse)
// 거래 조건은 화면에 안 보이지만 수정 때 그대로 다시 보내야 해서 받아 둠
export type Vendor = {
  code: string
  name: string
  address: string
  contactPerson: string | null
  phone: string
  paymentTerms: string | null
  active: boolean
  version: number
}

// 목록 검색 조건 (주소에 보관 => 서버에 그대로 보냄)
export type VendorListQuery = {
  keyword?: string
  active?: boolean
  page: number
  size: number
  sort: string
}

export type PurchaseOrderStatus = 'DRAFT' | 'CONFIRMED' | 'RECEIVED' | 'CANCELED'

// 상세 서랍의 구매 주문 한 줄 (서버 PurchaseOrderSummaryResponse 중 쓰는 값만)
export type VendorPurchaseOrder = {
  poNumber: string
  status: PurchaseOrderStatus
  expectedDate: string // yyyy-MM-dd
}

// 상태 필터: 기본은 전체 (Figma "상태: 전체")
export type VendorStatusFilter = 'ACTIVE' | 'INACTIVE' | 'ALL'

// 목록 검색 조건 (주소에 보관) => toVendorListQuery로 서버 조건으로 바꿈
export type VendorSearchParams = {
  keyword?: string
  status: VendorStatusFilter
  page: number
  size: number
  sort: string
}
