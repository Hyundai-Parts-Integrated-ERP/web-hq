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

// 재고 요약 (서버 StockSummaryResponse 중 화면에서 쓰는 값만)
export type StockSummary = {
  adjustmentCountLast7Days: number // 최근 7일 재고 조정 건수 (본사는 전체, 지점은 자기 지점)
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

// 재고 이동의 원천: 구매 주문, 지점 주문, 재고 조정, 현장 출고, 현장 입고
export type MovementSourceType =
  'PURCHASE_ORDER' | 'SALES_ORDER' | 'ADJUSTMENT' | 'FIELD_OUTBOUND' | 'FIELD_INBOUND'

// 재고 변동 이력 한 줄 (서버 StockMovementResponse) => 고치거나 지울 수 없는 기록
export type StockMovement = {
  id: number
  occurredAt: string // 업무 발생 시각
  recordedAt: string // 시스템 기록 시각
  sku: string
  itemName: string | null // 부품 정보가 없으면 null
  unit: string | null
  warehouseCode: string
  warehouseName: string
  type: MovementType
  quantity: number // 증가는 양수, 감소는 음수
  balanceAfter: number // 이동 후 현재고
  sourceType: MovementSourceType
  sourceNo: string | null // 원천 문서 번호 (PO-2026-0001 등), 조정은 없음
  reasonCode: string | null
  memo: string | null
  performedBy: string // 처리자 사번
  performedByName: string | null // User 서비스 연동 전까지 null
}

// 변동 이력 검색 조건 (주소에 보관), 날짜는 YYYY-MM-DD
export type MovementSearchParams = {
  keyword?: string // 직접 입력한 검색어 (부품코드 부분 일치)
  sku?: string // 목록에서 고르거나 재고 상세에서 들어온 부품 (부품코드 정확 일치), keyword와 함께 쓰지 않음
  warehouseCode?: string
  type?: MovementType // 없으면 전체
  from: string
  to: string
  page: number
  size: number
  sort: string
}

// 변동 이력 API 조건: 창고, 유형은 콤마로 여러 개를 받음
export type MovementListQuery = {
  keyword?: string
  sku?: string
  warehouseCodes?: string
  types?: MovementType
  from: string
  to: string
  page: number
  size: number
  sort: string
}

type StockRecentMovement = {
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

// 부품코드 검색 자동 완성에 보이는 부품 (부품 마스터 목록에서 필요한 값만)
export type PartSuggestion = {
  sku: string
  name: string
  active: boolean
}
