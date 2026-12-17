// 창고 유형: HQ 본사 (권역)창고, BRANCH 지점
export type WarehouseType = 'HQ' | 'BRANCH'

// 창고
export type Warehouse = {
  code: string
  name: string
  type: WarehouseType
  address: string | null
  supplyWarehouseCode: string | null // 담당 본사 창고, 본사 창고는 Null
  active: boolean
  version: number //수정, 활성 변경 때 그대로 보냄 => 다른 사람이 고쳤으면 409
}

// 상태 필터: 기본은 활성만
export type WarehouseStatusFilter = 'ACTIVE' | 'INACTIVE' | 'ALL'

// 목록 검색 조건 (주소에 보관)
// 서버는 검색, 정렬, 페이지를 지원하지 않음 => 전체를 받아서 이 조건으로 화면에서 거름
export type WarehouseSearchParams = {
  keyword?: string
  type?: WarehouseType
  status: WarehouseStatusFilter
  supplyWarehouseCode?: string // 담당 창고
  page: number
  size: number
  sort: string
}
