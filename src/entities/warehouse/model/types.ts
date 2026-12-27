// 창고 유형: HQ 본사 (권역)창고, BRANCH 지점
export type WarehouseType = 'HQ' | 'BRANCH'

// 창고
export type Warehouse = {
  code: string
  name: string
  type: WarehouseType
  address: string | null
  supplyWarehouseCode: string | null // 담당 본사 창고, 본사 창고는 null
  active: boolean
  version: number // 수정, 활성 변경 때 그대로 보냄 => 다른 사람이 고쳤으면 409
}

// 목록 조건: 뺀 조건은 거르지 않음 (active를 빼면 비활성도 포함)
export type WarehouseListQuery = {
  type?: WarehouseType
  active?: boolean
}
