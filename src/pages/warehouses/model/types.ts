import type { WarehouseType } from '@/entities/warehouse'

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
