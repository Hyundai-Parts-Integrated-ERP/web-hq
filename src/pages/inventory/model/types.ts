// 재고 화면 타입 (서버 Inventory API, 개발 서버 Swagger 기준)

// 재고 상태: 현재고 기준 (0이면 없음, 안전재고 미만이면 부족, 그 외 정상)
export type StockStatus = 'NORMAL' | 'LOW' | 'OUT'

// 재고 한 줄 = 부품 하나 x 창고 하나 (서버 StockResponse)
export type Stock = {
  sku: string
  itemName: string | null // 부품 정보가 없으면 null
  unit: string | null
  itemActive: boolean | null
  warehouseCode: string
  warehouseName: string
  currentQuantity: number
  reservedQuantity: number
  availableQuantity: number // 현재고 - 예약 재고
  safetyStock: number | null // 창고별 값이 있으면 그 값, 없으면 부품 기본값
  safetyStockOverride: number | null // 창고별로 정한 값 (없으면 null)
  status: StockStatus
  lastMovedAt: string | null
  version: number // 재고 행이 아직 없으면 0 => 재고 조정의 expectedVersion으로 보냄
}

// 상단 요약 카드 (서버 StockSummaryResponse) => 행 수가 아니라 고유 부품 수
export type StockSummary = {
  totalSku: number
  lowStockCount: number
  outOfStockCount: number
  adjustmentCountLast7Days: number
}

export type MovementType = 'INBOUND' | 'OUTBOUND' | 'ADJUST' | 'TRANSFER'

// 부품별 창고 재고 상세 (서버 StockItemDetailResponse)
export type StockItemWarehouse = {
  warehouseCode: string
  warehouseName: string
  currentQuantity: number
  availableQuantity: number
  safetyStock: number | null
}

export type StockRecentMovement = {
  id: number
  occurredAt: string
  type: MovementType
  quantity: number // 입고는 양수, 출고는 음수
  warehouseCode: string
  performedBy: string
  performedByName: string | null // User 서비스 연동 전까지 null
}

export type StockItemDetail = {
  sku: string
  itemName: string
  category: string
  unit: string
  itemActive: boolean
  warehouses: StockItemWarehouse[]
  recentMovements: StockRecentMovement[] // 최신순 최대 5건
}

// 창고 (서버 WarehouseResponse)
export type Warehouse = {
  code: string
  name: string
  type: 'HQ' | 'BRANCH'
  address: string | null
  supplyWarehouseCode: string | null
  active: boolean
  version: number
}

// 재고 조정 모달의 부품 검색 결과 (서버 ItemResponse 중 쓰는 값만)
export type ItemOption = {
  sku: string
  name: string
  unit: string
  active: boolean
}

// 목록 검색 조건 (주소에 보관)
export type StockSearchParams = {
  keyword?: string
  warehouseCode?: string
  status?: StockStatus // 없으면 전체
  page: number
  size: number
  sort: string
}

// 목록 API에 보내는 조건: 창고는 서버에서 warehouseCodes(콤마로 여러 개)로 받음
export type StockListQuery = {
  keyword?: string
  warehouseCodes?: string
  status?: StockStatus
  page: number
  size: number
  sort: string
}

// 조정 유형: 증가, 감소는 변동량, 실사는 실제로 센 최종 수량
export type AdjustmentType = 'INCREASE' | 'DECREASE' | 'PHYSICAL_COUNT'
