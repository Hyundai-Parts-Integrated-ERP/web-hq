// 부품 (서버 ItemResponse, 개발 서버 Swagger 기준)
export type Part = {
  sku: string
  name: string
  category: string
  unit: string
  unitPrice: number
  safetyStock: number
  description: string | null
  barcode: string | null // 화면에는 없지만 수정할 때 그대로 다시 보냄 (앱 바코드 스캔용)
  active: boolean
  createdAt: string
  updatedAt: string
  version: number // 수정, 활성 변경 때 그대로 보냄 => 그 사이 다른 사람이 고쳤으면 409
}

// 상태 필터: 기본은 활성만
export type PartStatusFilter = 'ACTIVE' | 'INACTIVE' | 'ALL'

// 목록 검색 조건 (주소에 보관)
// 서버 목록 API에 검색, 필터가 없어서 전체를 받은 뒤 화면에서 이 조건으로 거름
export type PartSearchParams = {
  keyword?: string
  category?: string
  status: PartStatusFilter
  page: number
  size: number
  sort: string
}
