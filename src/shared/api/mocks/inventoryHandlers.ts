import dayjs from 'dayjs'
import { delay, http, HttpResponse } from 'msw'
import { z } from 'zod'
import { ENDPOINTS } from '../endpoints'
import {
  errorResponse,
  findUserByAccessToken,
  MOCK_DELAY_MS,
  unauthorized,
  validationError,
} from './handlers'
import { findItem } from './itemHandlers'

// 실제 서버(server-inventory)와 같은 요청·응답 형식으로 흉내 냄 (개발 서버 Swagger 기준)

const DEFAULT_PAGE_SIZE = 20
const MAX_PAGE_SIZE = 100 // 서버는 1~100이 아니면 400
const KEYWORD_MAX_LENGTH = 50
const RECENT_MOVEMENT_COUNT = 5
const ADJUSTMENT_DAYS = 7 // 요약 "최근 7일 조정"
const MOVEMENT_DEFAULT_PAGE_SIZE = 50 // 변동 이력은 서버 기본 50
const MOVEMENT_DEFAULT_DAYS = 30 // from을 생략하면 to의 30일 전
const MOVEMENT_MAX_RANGE_DAYS = 365
const MOVEMENT_EXPORT_MAX_ROWS = 10_000
const OLD_MOVEMENT_COUNT = 2 // 재고마다 한 달보다 오래된 이력 (6개월 조회용)
const QUANTITY_MAX = 1_000_000
const MEMO_MAX_LENGTH = 500
const REASON_CODE_PATTERN = /^[A-Z_]+$/
const REASON_CODE_MAX_LENGTH = 30
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const SORTABLE_FIELDS = ['sku', 'currentQuantity', 'safetyStock', 'lastMovedAt'] as const
type SortableField = (typeof SORTABLE_FIELDS)[number]

const isSortableField = (value: string): value is SortableField =>
  (SORTABLE_FIELDS as readonly string[]).includes(value)

// 재고 조정, 안전재고 설정은 ADMIN, HQ_MANAGER만 (서버와 같음)
const STOCK_MANAGER_ROLES = ['ADMIN', 'HQ_MANAGER']

type StockStatus = 'NORMAL' | 'LOW' | 'OUT'
type MovementType = 'INBOUND' | 'OUTBOUND' | 'ADJUST' | 'TRANSFER'
type MovementSourceType =
  'PURCHASE_ORDER' | 'SALES_ORDER' | 'ADJUSTMENT' | 'FIELD_OUTBOUND' | 'FIELD_INBOUND'

type MockWarehouse = {
  code: string
  name: string
  type: 'HQ' | 'BRANCH'
  address: string | null
  supplyWarehouseCode: string | null
  active: boolean
  version: number
}

// 재고 행: 부품 정보, 상태, 가용 재고는 응답할 때 붙임
type MockStock = {
  sku: string
  warehouseCode: string
  currentQuantity: number
  reservedQuantity: number
  safetyStockOverride: number | null
  lastMovedAt: string | null
  version: number
}

type MockMovement = {
  id: number
  occurredAt: string
  sku: string
  warehouseCode: string
  type: MovementType
  quantity: number // 증가는 양수, 감소는 음수
  balanceAfter: number
  sourceType: MovementSourceType
  sourceNo: string | null
  reasonCode: string | null
  memo: string | null
  performedBy: string
  recordedAt: string
}

// 권역 창고 5곳 + 지점 (사용자 mock의 지점 소속 코드와 같음), 비활성 지점 1곳
const warehouses: MockWarehouse[] = [
  ['WH-HQ-001', '서울 창고', 'HQ', '서울특별시 영등포구', null, true],
  ['WH-HQ-002', '부산 창고', 'HQ', '부산광역시 강서구 미음동', null, true],
  ['WH-HQ-003', '광주 창고', 'HQ', '광주광역시 광산구 평동', null, true],
  ['WH-HQ-004', '대전 창고', 'HQ', '대전광역시 대덕구 대화동', null, true],
  ['WH-HQ-005', '대구 창고', 'HQ', '대구광역시 달성군 논공읍', null, true],
  ['WH-BR-001', '서울 강남지점', 'BRANCH', '서울특별시 강남구 테헤란로', 'WH-HQ-001', true],
  ['WH-BR-002', '부산 광안리지점', 'BRANCH', '부산광역시 수영구 광안동', 'WH-HQ-002', true],
  ['WH-BR-003', '광주 상무지점', 'BRANCH', '광주광역시 서구 치평동', 'WH-HQ-003', true],
  ['WH-BR-016', '서울 중랑지점', 'BRANCH', '서울특별시 중랑구 면목동', 'WH-HQ-001', false],
].map(([code, name, type, address, supplyWarehouseCode, active]) => ({
  code: code as string,
  name: name as string,
  type: type as 'HQ' | 'BRANCH',
  address: address as string,
  supplyWarehouseCode: supplyWarehouseCode as string | null,
  active: active as boolean,
  version: 0,
}))

// 재고가 있는 부품: 부품 mock 앞쪽 부품들 (나머지 부품은 재고 행 없음 => 조정하면 새로 생김)
const STOCKED_SKUS = [
  'RLY-12V-30A-01',
  'BAT-12V-60',
  'BAT-12V-80',
  'BRK-PAD-FR-001',
  'BRK-PAD-RR-001',
  'BRK-FLU-DOT4-1L',
  'SPK-PLG-IRD-04',
  'AIR-FLT-001',
  'AIR-FLT-002',
  'ENG-OIL-5W30-1L',
  'ENG-OIL-5W30-4L',
  'OIL-FLT-001',
  'WPR-BLD-24',
  'WSH-FLU-2L',
  'CLT-DSC-01',
  'ENG-OIL-15W40-4L', // 비활성 부품: 재고는 남아 있음
]

const SEED_WAREHOUSE_CODES = warehouses.map((warehouse) => warehouse.code)
const SEED_BASE_TIME = dayjs().subtract(20, 'day').startOf('day').add(9, 'hour')

// 정해진 규칙으로 수량을 만듦 => 새로고침해도 같은 화면 (0, 안전재고 미만, 정상이 섞이게)
const stocks: MockStock[] = STOCKED_SKUS.flatMap((sku, skuIndex) =>
  SEED_WAREHOUSE_CODES.filter((_, warehouseIndex) => (skuIndex + warehouseIndex) % 3 !== 0).map(
    (warehouseCode, warehouseIndex) => {
      const seed = skuIndex * 7 + warehouseIndex * 13
      const currentQuantity = seed % 9 === 0 ? 0 : seed % 60
      return {
        sku,
        warehouseCode,
        currentQuantity,
        reservedQuantity: Math.min(currentQuantity, seed % 4),
        // 몇 곳만 창고별 안전재고
        safetyStockOverride: seed % 11 === 0 ? 10 : null,
        lastMovedAt: seed % 6 === 0 ? null : SEED_BASE_TIME.add(seed % 19, 'day').format(),
        version: 0,
      }
    },
  ),
)

// 이동 이력: 최근 이동 시각이 있는 재고마다 한 건 (입고, 출고, 조정이 섞이게)
const SEED_MOVEMENT_TYPES: MovementType[] = ['INBOUND', 'OUTBOUND', 'ADJUST']
// 처리자: 본사 창고는 본사 직원, 지점 창고는 그 지점 직원 (사용자 mock 사번)
const BRANCH_PERFORMER: Record<string, string> = {
  'WH-BR-001': 'BR001',
  'WH-BR-002': 'BR005',
  'WH-BR-003': 'BR006',
}

const isBranchWarehouse = (code: string) => code.startsWith('WH-BR-')
const SEED_REASONS = ['PHYSICAL_COUNT', 'DAMAGED'] as const
const SEED_REASON_MEMO: Record<(typeof SEED_REASONS)[number], string> = {
  PHYSICAL_COUNT: '월말 실사 차이',
  DAMAGED: '박스 파손 확인',
}

type SeedSource = Pick<MockMovement, 'sourceType' | 'sourceNo' | 'reasonCode' | 'memo'>

function seedSource(
  type: MovementType,
  isBranch: boolean,
  documentNo: string,
  reason: (typeof SEED_REASONS)[number],
): SeedSource {
  if (type === 'ADJUST') {
    return {
      sourceType: 'ADJUSTMENT',
      sourceNo: null,
      reasonCode: reason,
      memo: SEED_REASON_MEMO[reason],
    }
  }
  if (type === 'INBOUND' && isBranch) {
    return {
      sourceType: 'SALES_ORDER',
      sourceNo: `SO-2026-${documentNo}`,
      reasonCode: null,
      memo: '지점 주문 도착',
    }
  }
  if (type === 'INBOUND') {
    return {
      sourceType: 'PURCHASE_ORDER',
      sourceNo: `PO-2026-${documentNo}`,
      reasonCode: null,
      memo: null,
    }
  }
  if (isBranch) {
    return { sourceType: 'FIELD_OUTBOUND', sourceNo: null, reasonCode: null, memo: '정비 사용' }
  }
  return {
    sourceType: 'SALES_ORDER',
    sourceNo: `SO-2026-${documentNo}`,
    reasonCode: null,
    memo: '지점 주문 출고',
  }
}

// 유형과 창고에 맞는 원천: 본사 입고는 구매 주문, 지점 입고는 지점 주문 도착,
// 본사 출고는 지점 주문 출고, 지점 출고는 정비 사용(현장 출고), 조정은 재고 조정
function seedMovement(
  index: number,
  stock: MockStock,
  type: MovementType,
  occurredAt: string,
): Omit<MockMovement, 'id'> {
  const quantity = type === 'OUTBOUND' ? -((index % 3) + 1) : (index % 5) + 1
  const isBranch = isBranchWarehouse(stock.warehouseCode)
  const documentNo = String((index % 40) + 1).padStart(4, '0')
  const reason = SEED_REASONS[index % SEED_REASONS.length]
  const source = seedSource(type, isBranch, documentNo, reason)
  return {
    occurredAt,
    recordedAt: occurredAt,
    sku: stock.sku,
    warehouseCode: stock.warehouseCode,
    type,
    quantity,
    balanceAfter: Math.max(stock.currentQuantity - (index % 4), 0),
    ...source,
    performedBy: BRANCH_PERFORMER[stock.warehouseCode] ?? 'HQ001',
  }
}

// 최근 이동 시각이 있는 재고마다 한 건 + 한 달보다 오래된 이력 몇 건 (입고, 출고, 조정이 섞이게)
const movedStocks = stocks.filter((stock) => stock.lastMovedAt !== null)
const movements: MockMovement[] = [
  ...movedStocks.map((stock, index) =>
    seedMovement(
      index,
      stock,
      SEED_MOVEMENT_TYPES[index % SEED_MOVEMENT_TYPES.length],
      stock.lastMovedAt ?? '',
    ),
  ),
  ...movedStocks.flatMap((stock, index) =>
    Array.from({ length: OLD_MOVEMENT_COUNT }, (_, order) => {
      const seed = index * OLD_MOVEMENT_COUNT + order
      const occurredAt = SEED_BASE_TIME.subtract(15 + ((seed * 17) % 150), 'day')
        .add(seed % 8, 'hour')
        .format()
      return seedMovement(
        seed,
        stock,
        SEED_MOVEMENT_TYPES[(seed + 1) % SEED_MOVEMENT_TYPES.length],
        occurredAt,
      )
    }),
  ),
]
  .toSorted((a, b) => a.occurredAt.localeCompare(b.occurredAt))
  .map((movement, index) => ({ id: index + 1, ...movement }))

let nextMovementId = movements.length + 1

// 같은 Idempotency-Key로 다시 온 요청: 처음 본문과 응답을 기억
const idempotencyRecords = new Map<string, { body: string; movement: MockMovement }>()

const now = () => dayjs().format()

export const findWarehouse = (code: string) =>
  warehouses.find((warehouse) => warehouse.code === code)
const findStock = (sku: string, warehouseCode: string) =>
  stocks.find((stock) => stock.sku === sku && stock.warehouseCode === warehouseCode)

// 로그인한 사용자가 볼 수 있는 창고: 본사는 전부, 지점은 소속 지점 창고만
type Viewer = { tenancyType: 'HQ' | 'BRANCH'; tenancyCode: string }
const canView = (viewer: Viewer, warehouseCode: string) =>
  viewer.tenancyType === 'HQ' || viewer.tenancyCode === warehouseCode

function getSafetyStock(stock: MockStock) {
  return stock.safetyStockOverride ?? findItem(stock.sku)?.safetyStock ?? null
}

// 재고 상태: 현재고 기준 (0이면 OUT, 안전재고 미만이면 LOW)
function getStatus(stock: MockStock): StockStatus {
  const safetyStock = getSafetyStock(stock)
  if (stock.currentQuantity === 0) return 'OUT'
  if (safetyStock !== null && stock.currentQuantity < safetyStock) return 'LOW'
  return 'NORMAL'
}

// 서버 StockResponse 형식
function toStockResponse(stock: MockStock) {
  const item = findItem(stock.sku)
  const warehouse = findWarehouse(stock.warehouseCode)
  return {
    sku: stock.sku,
    itemName: item?.name ?? null,
    unit: item?.unit ?? null,
    itemActive: item?.active ?? null,
    warehouseCode: stock.warehouseCode,
    warehouseName: warehouse?.name ?? stock.warehouseCode,
    currentQuantity: stock.currentQuantity,
    reservedQuantity: stock.reservedQuantity,
    availableQuantity: stock.currentQuantity - stock.reservedQuantity,
    safetyStock: getSafetyStock(stock),
    safetyStockOverride: stock.safetyStockOverride,
    status: getStatus(stock),
    lastMovedAt: stock.lastMovedAt,
    version: stock.version,
  }
}

// 서버 StockMovementResponse 형식
function toMovementResponse(movement: MockMovement) {
  const item = findItem(movement.sku)
  return {
    ...movement,
    itemName: item?.name ?? null,
    unit: item?.unit ?? null,
    warehouseName: findWarehouse(movement.warehouseCode)?.name ?? movement.warehouseCode,
    performedByName: null, // 서버도 User 서비스 연동 전까지 null
  }
}

const MOVEMENT_TYPE_VALUES: MovementType[] = ['INBOUND', 'OUTBOUND', 'ADJUST', 'TRANSFER']

// 변동 이력 목록, 내보내기 공통 조건: 잘못된 값이면 null (=> 400)
function filterMovements(viewer: Viewer, params: URLSearchParams) {
  const keyword = params.get('keyword')?.trim().toLowerCase() ?? ''
  if (keyword.length > KEYWORD_MAX_LENGTH) return null
  const sku = params.get('sku')
  const sourceNo = params.get('sourceNo')
  const warehouseCodes = params.get('warehouseCodes')?.split(',').filter(Boolean) ?? []
  const types = params.get('types')?.split(',').filter(Boolean) ?? []
  if (types.some((type) => !MOVEMENT_TYPE_VALUES.includes(type as MovementType))) return null

  const to = params.get('to') ? dayjs(params.get('to')) : dayjs()
  const from = params.get('from')
    ? dayjs(params.get('from'))
    : to.subtract(MOVEMENT_DEFAULT_DAYS, 'day')
  if (!from.isValid() || !to.isValid() || from.isAfter(to)) return null
  if (to.diff(from, 'day') > MOVEMENT_MAX_RANGE_DAYS) return null

  const [field, direction = 'asc'] = (params.get('sort') ?? 'occurredAt,desc').split(',')
  if (field !== 'occurredAt') return null
  const sign = direction.toLowerCase() === 'desc' ? -1 : 1

  // 양 끝 날짜 포함
  const start = from.startOf('day')
  const end = to.endOf('day')
  return movements
    .filter(
      (movement) =>
        canView(viewer, movement.warehouseCode) &&
        (!keyword || movement.sku.toLowerCase().includes(keyword)) &&
        (!sku || movement.sku === sku) &&
        (!sourceNo || movement.sourceNo === sourceNo) &&
        (warehouseCodes.length === 0 || warehouseCodes.includes(movement.warehouseCode)) &&
        (types.length === 0 || types.includes(movement.type)) &&
        !dayjs(movement.occurredAt).isBefore(start) &&
        !dayjs(movement.occurredAt).isAfter(end),
    )
    .toSorted((a, b) => sign * (a.occurredAt.localeCompare(b.occurredAt) || a.id - b.id))
}

const MOVEMENT_TYPE_CSV: Record<MovementType, string> = {
  INBOUND: '입고',
  OUTBOUND: '출고',
  ADJUST: '조정',
  TRANSFER: '이동',
}

const csvCell = (value: string | number | null) => {
  const text = value === null ? '' : String(value)
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

// 재고 행이 없는 부품, 창고 조합: 수량 0, version 0 (행을 만들지는 않음)
const emptyStock = (sku: string, warehouseCode: string): MockStock => ({
  sku,
  warehouseCode,
  currentQuantity: 0,
  reservedQuantity: 0,
  safetyStockOverride: null,
  lastMovedAt: null,
  version: 0,
})

// 정렬: 값이 없는 안전재고, 최근 이동일은 방향과 관계없이 뒤로 (서버와 같음)
function compareStocks(field: SortableField, sign: number) {
  return (a: MockStock, b: MockStock) => {
    const valueOf = (stock: MockStock) => {
      if (field === 'safetyStock') return getSafetyStock(stock)
      if (field === 'lastMovedAt') return stock.lastMovedAt
      return stock[field]
    }
    const left = valueOf(a)
    const right = valueOf(b)
    if (left === null || right === null) return Number(left === null) - Number(right === null)
    if (typeof left === 'number' && typeof right === 'number') return sign * (left - right)
    return sign * String(left).localeCompare(String(right))
  }
}

const itemNotFound = () => errorResponse(404, 'ITEM_NOT_FOUND', '부품을 찾을 수 없습니다.')
// 서버와 같음: 창고 이름은 전체에서 유일 (inventory #85), 수정할 때는 자기 자신은 빼고 비교
const isWarehouseNameTaken = (name: string, exceptCode?: string) =>
  warehouses.some((warehouse) => warehouse.name === name && warehouse.code !== exceptCode)

const duplicateWarehouseName = () =>
  errorResponse(409, 'DUPLICATE_WAREHOUSE_NAME', '이미 사용 중인 창고 이름입니다.')

const warehouseNotFound = () =>
  errorResponse(404, 'WAREHOUSE_NOT_FOUND', '창고를 찾을 수 없습니다.')
const forbidden = () => errorResponse(403, 'FORBIDDEN', '접근 권한이 없습니다.')

// 재고 조정 요청 (Swagger StockAdjustmentRequest)
const adjustmentSchema = z.object({
  sku: z.string().min(1),
  warehouseCode: z.string().min(1),
  adjustmentType: z.enum(['INCREASE', 'DECREASE', 'PHYSICAL_COUNT']),
  quantity: z.number().int().min(0).max(QUANTITY_MAX),
  reasonCode: z.string().max(REASON_CODE_MAX_LENGTH).regex(REASON_CODE_PATTERN),
  memo: z.string().max(MEMO_MAX_LENGTH).optional().nullable(),
  expectedVersion: z.number().int().optional().nullable(),
})

// 안전재고 설정: 값은 필수, null이면 창고별 값 해제
const thresholdSchema = z.object({
  safetyStockOverride: z.number().int().min(0).nullable(),
})

// 창고 등록, 수정, 활성 변경 (서버 WarehouseCreateRequest 등과 같은 규칙)
const WAREHOUSE_CODE_PATTERN = /^[A-Za-z0-9-]+$/
const WAREHOUSE_CODE_MAX_LENGTH = 30
const WAREHOUSE_NAME_MAX_LENGTH = 50
const WAREHOUSE_ADDRESS_MAX_LENGTH = 200

const createWarehouseSchema = z.object({
  code: z.string().trim().min(1).max(WAREHOUSE_CODE_MAX_LENGTH).regex(WAREHOUSE_CODE_PATTERN),
  name: z.string().trim().min(1).max(WAREHOUSE_NAME_MAX_LENGTH),
  type: z.enum(['HQ', 'BRANCH']),
  address: z.string().max(WAREHOUSE_ADDRESS_MAX_LENGTH).optional(),
  supplyWarehouseCode: z.string().max(WAREHOUSE_CODE_MAX_LENGTH).nullable().optional(),
})

const updateWarehouseSchema = z.object({
  name: z.string().trim().min(1).max(WAREHOUSE_NAME_MAX_LENGTH),
  address: z.string().max(WAREHOUSE_ADDRESS_MAX_LENGTH).nullable().optional(),
  version: z.number().int(),
})

const changeWarehouseActiveSchema = z.object({
  active: z.boolean(),
  version: z.number().int(),
})

const concurrentModification = () =>
  errorResponse(409, 'CONCURRENT_MODIFICATION', '다른 사용자가 먼저 수정했습니다.')

// 대시보드 KPI (salesHandlers에서 부름): 고유 SKU 기준 부족, 없음 수 + 최근 7일 조정 건수
export function getInventoryKpi() {
  const countSkus = (list: MockStock[]) => new Set(list.map((stock) => stock.sku)).size
  const since = dayjs().subtract(6, 'day').startOf('day')
  return {
    totalSku: countSkus(stocks),
    lowStockCount: countSkus(stocks.filter((stock) => getStatus(stock) === 'LOW')),
    outOfStockCount: countSkus(stocks.filter((stock) => getStatus(stock) === 'OUT')),
    adjustmentCountLast7Days: movements.filter(
      (movement) => movement.type === 'ADJUST' && !dayjs(movement.occurredAt).isBefore(since),
    ).length,
  }
}

// 대시보드 일별 입출고 이력 건수: 오늘 포함 days일, 오래된 날부터
export function getDailyMovements(days: number) {
  return Array.from({ length: days }, (_, index) => {
    const date = dayjs().subtract(days - 1 - index, 'day')
    const onDate = movements.filter((movement) => dayjs(movement.occurredAt).isSame(date, 'day'))
    return {
      date: date.format('YYYY-MM-DD'),
      inbound: onDate.filter((movement) => movement.type === 'INBOUND').length,
      outbound: onDate.filter((movement) => movement.type === 'OUTBOUND').length,
    }
  })
}

// 지점 발주 승인 전 재고 확인 (salesHandlers에서 부름): 재고 행이 없으면 0
export function getStockLevel(sku: string, warehouseCode: string) {
  const stock = findStock(sku, warehouseCode)
  return {
    currentQuantity: stock?.currentQuantity ?? 0,
    reservedQuantity: stock?.reservedQuantity ?? 0,
  }
}

// 지점 발주 승인(+), 승인 건 취소(-): 출고 창고 예약 재고만 바꿈 (현재고는 그대로)
export function changeReservation(
  warehouseCode: string,
  lines: { sku: string; quantity: number }[],
  sign: 1 | -1,
) {
  for (const { sku, quantity } of lines) {
    const stock = findStock(sku, warehouseCode)
    if (!stock) continue
    stock.reservedQuantity = Math.max(stock.reservedQuantity + sign * quantity, 0)
    stock.version += 1
  }
}

// 구매 주문 입고: 입고 창고 재고를 늘리고 변동 이력(입고, PO 번호)을 남김 (procurementHandlers에서 부름)
// 서버는 PO 번호로 한 번만 반영함 => 이미 반영한 PO는 다시 늘리지 않음
// (예시 이력에도 PO 번호가 있어 이력으로 판단하지 않고 따로 기억함)
const receivedPurchaseOrders = new Set<string>()

export function receivePurchaseOrderStock(receipt: {
  poNumber: string
  warehouseCode: string
  lines: { sku: string; quantity: number }[]
  receivedDate: string // 물건이 실제 도착한 날 (YYYY-MM-DD)
  performedBy: string
  memo: string | null
}) {
  if (receivedPurchaseOrders.has(receipt.poNumber)) return
  receivedPurchaseOrders.add(receipt.poNumber)
  // 발생 시각(occurredAt)은 입고 일자, 기록 시각(recordedAt)은 처리한 지금
  // => 지난 날짜로 입고해도 재고 이력을 그 날짜로 조회하면 나옴 (오늘 입고는 지금 시각)
  const recordedAt = now()
  const receivedDay = dayjs(receipt.receivedDate)
  const occurredAt = receivedDay.isSame(dayjs(), 'day') ? recordedAt : receivedDay.format()
  for (const { sku, quantity } of receipt.lines) {
    const stock = findStock(sku, receipt.warehouseCode) ?? emptyStock(sku, receipt.warehouseCode)
    if (!findStock(sku, receipt.warehouseCode)) stocks.push(stock)
    const after = stock.currentQuantity + quantity
    Object.assign(stock, {
      currentQuantity: after,
      lastMovedAt: recordedAt,
      version: stock.version + 1,
    })
    movements.push({
      id: nextMovementId,
      occurredAt,
      sku,
      warehouseCode: receipt.warehouseCode,
      type: 'INBOUND',
      quantity,
      balanceAfter: after,
      sourceType: 'PURCHASE_ORDER',
      sourceNo: receipt.poNumber,
      reasonCode: null,
      memo: receipt.memo,
      performedBy: receipt.performedBy,
      recordedAt,
    })
    nextMovementId += 1
  }
}

// 지점 발주 입고 확인 (salesHandlers에서 부름)
// 출고 창고: 승인 때 잡은 예약을 풀고 받은 수량만큼 현재고를 줄임 (출고)
// 받은 창고: 받은 수량만큼 늘림 (입고), 0개 받은 줄은 이력 없음
// 입고 확인 전에 출고 창고 현재고가 받은 수량(부품별 합)을 모두 채우는지 확인
// 모자라면 입고 확인을 거절 => 예약, 재고, 이력을 하나도 바꾸지 않음 (출고 이력과 실제 감소가 어긋나지 않게)
export function canShipSalesOrderStock(
  fromWarehouseCode: string,
  lines: { sku: string; quantity: number }[],
) {
  const totals = new Map<string, number>()
  for (const { sku, quantity } of lines) totals.set(sku, (totals.get(sku) ?? 0) + quantity)
  return [...totals].every(
    ([sku, quantity]) => (findStock(sku, fromWarehouseCode)?.currentQuantity ?? 0) >= quantity,
  )
}

export function receiveSalesOrderStock(receipt: {
  soNumber: string
  fromWarehouseCode: string
  toWarehouseCode: string
  approvedLines: { sku: string; quantity: number }[]
  receivedLines: { sku: string; quantity: number }[]
  receivedDate: string
  performedBy: string
  memo: string | null
}) {
  changeReservation(receipt.fromWarehouseCode, receipt.approvedLines, -1)
  const recordedAt = now()
  const receivedDay = dayjs(receipt.receivedDate)
  const occurredAt = receivedDay.isSame(dayjs(), 'day') ? recordedAt : receivedDay.format()
  const move = (warehouseCode: string, sku: string, quantity: number) => {
    const found = findStock(sku, warehouseCode)
    const stock = found ?? emptyStock(sku, warehouseCode)
    if (!found) stocks.push(stock)
    const after = Math.max(stock.currentQuantity + quantity, 0)
    Object.assign(stock, {
      currentQuantity: after,
      lastMovedAt: recordedAt,
      version: stock.version + 1,
    })
    movements.push({
      id: nextMovementId,
      occurredAt,
      sku,
      warehouseCode,
      type: quantity < 0 ? 'OUTBOUND' : 'INBOUND',
      quantity,
      balanceAfter: after,
      sourceType: 'SALES_ORDER',
      sourceNo: receipt.soNumber,
      reasonCode: null,
      memo: receipt.memo,
      performedBy: receipt.performedBy,
      recordedAt,
    })
    nextMovementId += 1
  }
  for (const { sku, quantity } of receipt.receivedLines) {
    if (quantity === 0) continue
    move(receipt.fromWarehouseCode, sku, -quantity)
    move(receipt.toWarehouseCode, sku, quantity)
  }
}

export const inventoryHandlers = [
  // 창고 목록: 코드순 전체 (type, active로 거름)
  http.get(ENDPOINTS.inventory.warehouses, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    if (!findUserByAccessToken(request)) return unauthorized()

    const params = new URL(request.url).searchParams
    const type = params.get('type')
    const active = params.get('active')
    const result = warehouses.filter(
      (warehouse) =>
        (!type || warehouse.type === type) &&
        (active === null || String(warehouse.active) === active),
    )
    return HttpResponse.json(result.toSorted((a, b) => a.code.localeCompare(b.code)))
  }),

  // 창고 상세: 비활성 창고도 조회됨
  http.get(ENDPOINTS.warehouse.detail(':code'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    if (!findUserByAccessToken(request)) return unauthorized()
    const warehouse = findWarehouse(String(params.code))
    return warehouse ? HttpResponse.json(warehouse) : warehouseNotFound()
  }),

  // 창고 등록: 활성, version 0 / 지점은 존재하는 권역 창고가 담당 창고로 필수, 권역 창고는 null
  http.post(ENDPOINTS.warehouse.create, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const user = findUserByAccessToken(request)
    if (!user) return unauthorized()
    if (!STOCK_MANAGER_ROLES.includes(user.role)) return forbidden()

    const parsed = createWarehouseSchema.safeParse(await request.json())
    if (!parsed.success) return validationError()
    const { code, name, type, address, supplyWarehouseCode = null } = parsed.data
    const supply = supplyWarehouseCode ? findWarehouse(supplyWarehouseCode) : undefined
    const isSupplyValid = type === 'HQ' ? supplyWarehouseCode === null : supply?.type === 'HQ'
    if (!isSupplyValid) return validationError()
    if (findWarehouse(code)) {
      return errorResponse(409, 'DUPLICATE_WAREHOUSE_CODE', '이미 사용 중인 창고 코드입니다.')
    }
    if (isWarehouseNameTaken(name)) return duplicateWarehouseName()

    const warehouse: MockWarehouse = {
      code,
      name,
      type,
      address: address || null,
      supplyWarehouseCode,
      active: true,
      version: 0,
    }
    warehouses.push(warehouse)
    return HttpResponse.json(warehouse, { status: 201 })
  }),

  // 창고 수정: 이름, 주소만 (address 생략 => 유지, null => 비움)
  http.patch(ENDPOINTS.warehouse.update(':code'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const user = findUserByAccessToken(request)
    if (!user) return unauthorized()
    if (!STOCK_MANAGER_ROLES.includes(user.role)) return forbidden()

    const parsed = updateWarehouseSchema.safeParse(await request.json())
    if (!parsed.success) return validationError()
    const warehouse = findWarehouse(String(params.code))
    if (!warehouse) return warehouseNotFound()
    if (parsed.data.version !== warehouse.version) return concurrentModification()
    if (isWarehouseNameTaken(parsed.data.name, warehouse.code)) return duplicateWarehouseName()

    const nextAddress = parsed.data.address === undefined ? warehouse.address : parsed.data.address
    if (warehouse.name !== parsed.data.name || warehouse.address !== nextAddress) {
      warehouse.name = parsed.data.name
      warehouse.address = nextAddress
      warehouse.version += 1
    }
    return HttpResponse.json(warehouse)
  }),

  // 창고 비활성 / 해제: 같은 상태면 그대로, 마지막 활성 권역 창고는 비활성 불가
  http.patch(ENDPOINTS.warehouse.active(':code'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const user = findUserByAccessToken(request)
    if (!user) return unauthorized()
    if (!STOCK_MANAGER_ROLES.includes(user.role)) return forbidden()

    const parsed = changeWarehouseActiveSchema.safeParse(await request.json())
    if (!parsed.success) return validationError()
    const warehouse = findWarehouse(String(params.code))
    if (!warehouse) return warehouseNotFound()
    if (parsed.data.version !== warehouse.version) return concurrentModification()
    if (warehouse.active === parsed.data.active) return HttpResponse.json(warehouse)

    const activeHqCount = warehouses.filter((item) => item.type === 'HQ' && item.active).length
    if (!parsed.data.active && warehouse.type === 'HQ' && activeHqCount === 1) {
      return errorResponse(
        409,
        'LAST_HQ_WAREHOUSE',
        '마지막 활성 본사 창고는 비활성화할 수 없습니다.',
      )
    }
    warehouse.active = parsed.data.active
    warehouse.version += 1
    return HttpResponse.json(warehouse)
  }),

  // 재고 목록: 부품코드 검색, 창고(콤마로 여러 개), 상태로 거른 뒤 정렬 + 페이지
  http.get(ENDPOINTS.inventory.stocks, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const user = findUserByAccessToken(request)
    if (!user) return unauthorized()

    const params = new URL(request.url).searchParams
    const keyword = params.get('keyword')?.trim() ?? ''
    if (keyword.length > KEYWORD_MAX_LENGTH) return validationError()
    const warehouseCodes = params.get('warehouseCodes')?.split(',').filter(Boolean) ?? []
    const status = params.get('status')
    if (status && !['NORMAL', 'LOW', 'OUT'].includes(status)) return validationError()
    const page = Number(params.get('page') ?? 0)
    const size = Number(params.get('size') ?? DEFAULT_PAGE_SIZE)
    if (!Number.isInteger(size) || size < 1 || size > MAX_PAGE_SIZE) return validationError()
    const [field, direction] = (params.get('sort') ?? 'sku,asc').split(',')
    if (!isSortableField(field)) return validationError()
    const sign = direction?.toLowerCase() === 'desc' ? -1 : 1

    const lowerKeyword = keyword.toLowerCase()
    const filtered = stocks.filter(
      (stock) =>
        canView(user, stock.warehouseCode) &&
        (!lowerKeyword || stock.sku.toLowerCase().includes(lowerKeyword)) &&
        (warehouseCodes.length === 0 || warehouseCodes.includes(stock.warehouseCode)) &&
        (!status || getStatus(stock) === status),
    )
    // 값이 같으면 부품코드, 창고 코드순 (페이지 사이에 줄이 겹치지 않게)
    const sorted = filtered
      .toSorted(
        (a, b) => a.sku.localeCompare(b.sku) || a.warehouseCode.localeCompare(b.warehouseCode),
      )
      .toSorted(compareStocks(field, sign))

    return HttpResponse.json({
      content: sorted.slice(page * size, (page + 1) * size).map(toStockResponse),
      page,
      size,
      totalElements: filtered.length,
      totalPages: Math.ceil(filtered.length / size),
    })
  }),

  // 요약: 부품 수는 행 수가 아니라 고유 부품 수
  http.get(ENDPOINTS.inventory.summary, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const user = findUserByAccessToken(request)
    if (!user) return unauthorized()

    const visible = stocks.filter((stock) => canView(user, stock.warehouseCode))
    const countSku = (list: MockStock[]) => new Set(list.map((stock) => stock.sku)).size
    const since = dayjs().subtract(ADJUSTMENT_DAYS, 'day')

    return HttpResponse.json({
      totalSku: countSku(visible),
      lowStockCount: countSku(visible.filter((stock) => getStatus(stock) === 'LOW')),
      outOfStockCount: countSku(visible.filter((stock) => getStatus(stock) === 'OUT')),
      adjustmentCountLast7Days: movements.filter(
        (movement) =>
          movement.type === 'ADJUST' &&
          canView(user, movement.warehouseCode) &&
          dayjs(movement.occurredAt).isAfter(since),
      ).length,
    })
  }),

  // 재고 변동 이력: 기간, 부품코드, 창고, 유형으로 거른 뒤 발생 시각순 + 페이지
  http.get(ENDPOINTS.inventory.movements, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const user = findUserByAccessToken(request)
    if (!user) return unauthorized()

    const params = new URL(request.url).searchParams
    const page = Number(params.get('page') ?? 0)
    const size = Number(params.get('size') ?? MOVEMENT_DEFAULT_PAGE_SIZE)
    if (!Number.isInteger(size) || size < 1 || size > MAX_PAGE_SIZE) return validationError()
    const filtered = filterMovements(user, params)
    if (!filtered) return validationError()

    return HttpResponse.json({
      content: filtered.slice(page * size, (page + 1) * size).map(toMovementResponse),
      page,
      size,
      totalElements: filtered.length,
      totalPages: Math.ceil(filtered.length / size),
    })
  }),

  // 변동 이력 CSV: 목록과 같은 조건, 10,000행을 넘으면 거절, 한글이 깨지지 않게 BOM
  http.get(ENDPOINTS.inventory.movementsExport, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const user = findUserByAccessToken(request)
    if (!user) return unauthorized()

    const filtered = filterMovements(user, new URL(request.url).searchParams)
    if (!filtered) return validationError()
    if (filtered.length > MOVEMENT_EXPORT_MAX_ROWS) {
      return errorResponse(400, 'EXPORT_TOO_LARGE', '내보낼 행이 너무 많습니다.')
    }

    const header = '발생일시,SKU,부품명,단위,창고,유형,수량,잔량,원천,원천번호,작업자'
    const rows = filtered.map((movement) => {
      const response = toMovementResponse(movement)
      return [
        dayjs(movement.occurredAt).format('YYYY-MM-DD HH:mm'),
        movement.sku,
        response.itemName,
        response.unit,
        response.warehouseName,
        MOVEMENT_TYPE_CSV[movement.type],
        movement.quantity,
        movement.balanceAfter,
        movement.sourceType,
        movement.sourceNo,
        movement.performedBy,
      ]
        .map(csvCell)
        .join(',')
    })
    return new HttpResponse(`\uFEFF${[header, ...rows].join('\n')}`, {
      headers: { 'Content-Type': 'text/csv; charset=UTF-8' },
    })
  }),

  // 부품별 창고 재고 + 최근 이동 5건 (아래 재고 한 건보다 먼저 둠 => items가 부품코드로 잡히지 않게)
  http.get(ENDPOINTS.inventory.item(':sku'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const user = findUserByAccessToken(request)
    if (!user) return unauthorized()

    const sku = String(params.sku)
    const item = findItem(sku)
    if (!item) return itemNotFound()

    const visible = stocks
      .filter((stock) => stock.sku === sku && canView(user, stock.warehouseCode))
      .toSorted((a, b) => a.warehouseCode.localeCompare(b.warehouseCode))

    return HttpResponse.json({
      sku,
      itemName: item.name,
      category: item.category,
      unit: item.unit,
      itemActive: item.active,
      warehouses: visible.map((stock) => {
        const response = toStockResponse(stock)
        return {
          warehouseCode: response.warehouseCode,
          warehouseName: response.warehouseName,
          currentQuantity: response.currentQuantity,
          availableQuantity: response.availableQuantity,
          safetyStock: response.safetyStock,
        }
      }),
      recentMovements: movements
        .filter((movement) => movement.sku === sku && canView(user, movement.warehouseCode))
        .toSorted((a, b) => b.occurredAt.localeCompare(a.occurredAt))
        .slice(0, RECENT_MOVEMENT_COUNT)
        .map((movement) => ({
          id: movement.id,
          occurredAt: movement.occurredAt,
          type: movement.type,
          quantity: movement.quantity,
          warehouseCode: movement.warehouseCode,
          performedBy: movement.performedBy,
          performedByName: null, // 서버도 User 서비스 연동 전까지 null
        })),
    })
  }),

  // 재고 한 건: 재고 행이 없으면 수량 0, version 0
  http.get(ENDPOINTS.inventory.stock(':sku', ':warehouseCode'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const user = findUserByAccessToken(request)
    if (!user) return unauthorized()

    const sku = String(params.sku)
    const warehouseCode = String(params.warehouseCode)
    // 지점 사용자가 다른 창고를 조회하면 창고가 없는 것과 같이 404
    if (!findWarehouse(warehouseCode) || !canView(user, warehouseCode)) return warehouseNotFound()
    if (!findItem(sku)) return itemNotFound()

    return HttpResponse.json(
      toStockResponse(findStock(sku, warehouseCode) ?? emptyStock(sku, warehouseCode)),
    )
  }),

  // 창고별 안전재고: 재고 행이 없으면 수량 0 행을 만들어 기준만 저장
  http.patch(
    ENDPOINTS.inventory.threshold(':sku', ':warehouseCode'),
    async ({ request, params }) => {
      await delay(MOCK_DELAY_MS)
      const user = findUserByAccessToken(request)
      if (!user) return unauthorized()
      if (!STOCK_MANAGER_ROLES.includes(user.role)) return forbidden()

      const sku = String(params.sku)
      const warehouseCode = String(params.warehouseCode)
      if (!findWarehouse(warehouseCode)) return warehouseNotFound()
      if (!findItem(sku)) return itemNotFound()

      const parsed = thresholdSchema.safeParse(await request.json())
      if (!parsed.success) return validationError()

      let stock = findStock(sku, warehouseCode)
      if (!stock) {
        stock = emptyStock(sku, warehouseCode)
        stocks.push(stock)
      }
      if (stock.safetyStockOverride !== parsed.data.safetyStockOverride) {
        stock.safetyStockOverride = parsed.data.safetyStockOverride
        stock.version += 1
      }
      return HttpResponse.json(toStockResponse(stock))
    },
  ),

  // 재고 조정: Idempotency-Key 필수, 같은 키 + 같은 본문이면 처음 결과를 다시 줌
  http.post(ENDPOINTS.inventory.adjustments, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const user = findUserByAccessToken(request)
    if (!user) return unauthorized()
    if (!STOCK_MANAGER_ROLES.includes(user.role)) return forbidden()

    const key = request.headers.get('Idempotency-Key') ?? ''
    if (!UUID_PATTERN.test(key)) return validationError()

    const rawBody = await request.json()
    const body = JSON.stringify(rawBody)
    const record = idempotencyRecords.get(key)
    if (record) {
      if (record.body !== body) {
        return errorResponse(409, 'IDEMPOTENCY_KEY_REUSED', '같은 키로 다른 요청을 보냈습니다.')
      }
      const stock = findStock(record.movement.sku, record.movement.warehouseCode)
      return HttpResponse.json({
        stock: stock && toStockResponse(stock),
        movement: record.movement,
      })
    }

    const parsed = adjustmentSchema.safeParse(rawBody)
    if (!parsed.success) return validationError()
    const { sku, warehouseCode, adjustmentType, quantity, reasonCode, memo, expectedVersion } =
      parsed.data
    if (adjustmentType !== 'PHYSICAL_COUNT' && quantity < 1) return validationError()

    const warehouse = findWarehouse(warehouseCode)
    if (!warehouse) return warehouseNotFound()
    const item = findItem(sku)
    if (!item) return itemNotFound()
    if (!warehouse.active) return errorResponse(400, 'INACTIVE_WAREHOUSE', '비활성 창고입니다.')
    if (!item.active) return errorResponse(400, 'INACTIVE_ITEM', '비활성 부품입니다.')

    const stock = findStock(sku, warehouseCode) ?? emptyStock(sku, warehouseCode)
    if (expectedVersion != null && expectedVersion !== stock.version) {
      return errorResponse(409, 'CONCURRENT_MODIFICATION', '다른 사용자가 먼저 수정했습니다.')
    }

    const change = {
      INCREASE: quantity,
      DECREASE: -quantity,
      PHYSICAL_COUNT: quantity - stock.currentQuantity,
    }[adjustmentType]
    const after = stock.currentQuantity + change
    if (after < 0) return errorResponse(409, 'NEGATIVE_STOCK', '재고가 부족합니다.')
    if (change === 0) return errorResponse(409, 'NO_STOCK_CHANGE', '변동 수량이 없습니다.')

    const occurredAt = now()
    if (!findStock(sku, warehouseCode)) stocks.push(stock)
    Object.assign(stock, {
      currentQuantity: after,
      lastMovedAt: occurredAt,
      version: stock.version + 1,
    })

    const movement: MockMovement = {
      id: nextMovementId,
      occurredAt,
      sku,
      warehouseCode,
      type: 'ADJUST',
      quantity: change,
      balanceAfter: after,
      sourceType: 'ADJUSTMENT',
      sourceNo: null,
      reasonCode,
      memo: memo?.trim() || null,
      performedBy: user.employeeNumber,
      recordedAt: occurredAt,
    }
    nextMovementId += 1
    movements.push(movement)
    idempotencyRecords.set(key, { body, movement })

    return HttpResponse.json({ stock: toStockResponse(stock), movement })
  }),
]
