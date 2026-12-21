import dayjs from 'dayjs'
import { delay, http, HttpResponse } from 'msw'
import { z } from 'zod'
import { ENDPOINTS } from '../endpoints'
import {
  changeReservation,
  findWarehouse,
  getDailyMovements,
  getInventoryKpi,
  getStockLevel,
  canShipSalesOrderStock,
  receiveSalesOrderStock,
} from './inventoryHandlers'
import { findItem } from './itemHandlers'
import {
  getDelayedPurchaseOrders,
  getPurchaseOrderKpi,
  getPurchaseOrderStatusCounts,
} from './procurementHandlers'
import {
  errorResponse,
  findUserByAccessToken,
  MOCK_DELAY_MS,
  unauthorized,
  validationError,
} from './handlers'

// 실제 서버(server-sales)의 발주 요청(SO)과 같은 요청·응답 형식으로 흉내 냄 (개발 서버 Swagger 기준)
// 본사(지점 발주 관리)와 지점(내 지점 발주) 둘 다 씀 => 지점 계정은 자기 지점(창고 = tenancyCode) 발주만 보임
const DEFAULT_PAGE_SIZE = 20
const MAX_PAGE_SIZE = 100
const MAX_PERIOD_DAYS = 365
const DEFAULT_PERIOD_DAYS = 90
const DATE_FORMAT = 'YYYY-MM-DD'

type SalesOrderStatus = 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'RECEIVED' | 'CANCELED'
type Priority = 'NORMAL' | 'URGENT'

const STATUSES: SalesOrderStatus[] = ['REQUESTED', 'APPROVED', 'REJECTED', 'RECEIVED', 'CANCELED']
const SORTABLE_FIELDS = ['requestedAt', 'desiredDate', 'totalQuantity', 'priority'] as const
type SortField = (typeof SORTABLE_FIELDS)[number]
const isSortField = (value: string): value is SortField =>
  SORTABLE_FIELDS.some((field) => field === value)

type MockLine = {
  lineNo: number
  sku: string
  name: string
  unit: string | null
  unitPrice: number
  quantity: number
  receivedQuantity: number | null
}

type MockSalesOrder = {
  soNumber: string
  status: SalesOrderStatus
  priority: Priority
  requestedBy: string
  requestedAt: string
  desiredDate: string
  fromWarehouseCode: string
  toWarehouseCode: string
  approvedBy: string | null
  approvedAt: string | null
  note: string | null
  rejectReasonCode: string | null
  rejectMemo: string | null
  cancelReason: string | null
  rejectedAt: string | null
  rejectedBy: string | null
  canceledAt: string | null
  canceledBy: string | null
  receivedBy: string | null
  receivedAt: string | null
  receivingWarehouseCode: string | null
  discrepancyReasonCode: string | null
  receiveMemo: string | null
  lines: MockLine[]
}

const day = (offset: number) => dayjs().add(offset, 'day').format(DATE_FORMAT)

// [SO 번호, 지점, 상태, 긴급도, 요청일(오늘 기준 며칠 전), 도착 희망일(오늘 기준), 품목 [부품, 수량, 받은 수량?], 추가 값]
// 승인 대기 중 SO-0014는 수량이 많아 출고 창고 재고 부족, SO-0013은 같은 부품 두 줄 (합치면 모자람)
// 입고 대기 중 SO-0006은 도착 희망일이 지난 지연 건
type Seed = [
  string,
  string,
  SalesOrderStatus,
  Priority,
  number,
  number,
  [string, number, number?][],
  Partial<MockSalesOrder>?,
]
const SEEDS: Seed[] = [
  [
    'SO-2026-0001',
    'WH-BR-001',
    'RECEIVED',
    'NORMAL',
    -30,
    -20,
    [
      ['ENG-OIL-5W30-1L', 20, 20],
      ['OIL-FLT-001', 10, 10],
    ],
  ],
  [
    'SO-2026-0002',
    'WH-BR-002',
    'RECEIVED',
    'URGENT',
    -25,
    -18,
    [
      ['BRK-PAD-FR-001', 8, 6],
      ['BRK-FLU-DOT4-1L', 12, 12],
    ],
    { discrepancyReasonCode: 'DAMAGED', receiveMemo: '박스 1개 파손' },
  ],
  [
    'SO-2026-0003',
    'WH-BR-003',
    'REJECTED',
    'NORMAL',
    -20,
    -10,
    [['BAT-12V-80', 30]],
    { rejectReasonCode: 'OUT_OF_STOCK', rejectMemo: '본사 재고 없음' },
  ],
  [
    'SO-2026-0004',
    'WH-BR-001',
    'CANCELED',
    'NORMAL',
    -18,
    -8,
    [['WPR-BLD-24', 5]],
    { cancelReason: '중복 작성' },
  ],
  [
    'SO-2026-0005',
    'WH-BR-002',
    'RECEIVED',
    'NORMAL',
    -15,
    -9,
    [['AIR-FLT-001', 6, 0]],
    { discrepancyReasonCode: 'MISSING', receiveMemo: '물건이 오지 않음' },
  ],
  [
    'SO-2026-0006',
    'WH-BR-003',
    'APPROVED',
    'URGENT',
    -12,
    -3,
    [
      ['SPK-PLG-IRD-04', 4],
      ['RLY-12V-30A-01', 6],
    ],
  ],
  ['SO-2026-0007', 'WH-BR-001', 'APPROVED', 'NORMAL', -6, 3, [['WSH-FLU-2L', 10]]],
  ['SO-2026-0008', 'WH-BR-016', 'RECEIVED', 'NORMAL', -40, -33, [['CLT-DSC-01', 2, 2]]],
  [
    'SO-2026-0009',
    'WH-BR-002',
    'REJECTED',
    'URGENT',
    -9,
    -2,
    [['BAT-12V-60', 3]],
    { rejectReasonCode: 'OTHER', rejectMemo: '다음 주 정기 발주에 합쳐서 요청해 주세요.' },
  ],
  [
    'SO-2026-0010',
    'WH-BR-001',
    'REQUESTED',
    'URGENT',
    -2,
    5,
    [
      ['ENG-OIL-5W30-4L', 3],
      ['OIL-FLT-001', 2],
    ],
  ],
  ['SO-2026-0011', 'WH-BR-002', 'REQUESTED', 'NORMAL', -1, 10, [['BRK-PAD-RR-001', 2]]],
  [
    'SO-2026-0012',
    'WH-BR-003',
    'REQUESTED',
    'NORMAL',
    -1,
    14,
    [
      ['AIR-FLT-002', 1],
      ['WSH-FLU-2L', 2],
    ],
  ],
  [
    'SO-2026-0013',
    'WH-BR-001',
    'REQUESTED',
    'NORMAL',
    0,
    7,
    [
      ['RLY-12V-30A-01', 40],
      ['RLY-12V-30A-01', 40],
    ],
    // 지점장(BR001)이 직원(BR003) 요청을 취소하는 경우를 볼 수 있게
    { requestedBy: 'BR003' },
  ],
  ['SO-2026-0014', 'WH-BR-002', 'REQUESTED', 'URGENT', 0, 4, [['BAT-12V-80', 500]]],
  // 지점 대시보드 월별 입고 막대용: WH-BR-001이 지난 몇 달 받은 발주
  ['SO-2026-0015', 'WH-BR-001', 'RECEIVED', 'NORMAL', -45, -38, [['BRK-PAD-FR-001', 6, 6]]],
  [
    'SO-2026-0016',
    'WH-BR-001',
    'RECEIVED',
    'URGENT',
    -75,
    -70,
    [
      ['ENG-OIL-5W30-4L', 10, 10],
      ['AIR-FLT-001', 8, 8],
    ],
  ],
  ['SO-2026-0017', 'WH-BR-001', 'RECEIVED', 'NORMAL', -105, -98, [['BAT-12V-60', 4, 4]]],
  ['SO-2026-0018', 'WH-BR-001', 'RECEIVED', 'NORMAL', -160, -152, [['WPR-BLD-24', 12, 12]]],
]

const salesOrders: MockSalesOrder[] = SEEDS.map(
  ([soNumber, branch, status, priority, requestedOffset, desiredOffset, lines, extra]) => {
    const isApproved = status === 'APPROVED' || status === 'RECEIVED'
    const isReceived = status === 'RECEIVED'
    return {
      soNumber,
      status,
      priority,
      requestedBy: 'BR001',
      requestedAt: day(requestedOffset),
      desiredDate: day(desiredOffset),
      fromWarehouseCode: findWarehouse(branch)?.supplyWarehouseCode ?? 'WH-HQ-001',
      toWarehouseCode: branch,
      approvedBy: isApproved ? 'HQ002' : null,
      approvedAt: isApproved ? day(requestedOffset + 1) : null,
      note: priority === 'URGENT' ? '재고가 바닥나 급히 필요합니다.' : null,
      rejectReasonCode: null,
      rejectMemo: null,
      cancelReason: null,
      // 거절은 본사 HQ002, 취소는 요청한 지점이 요청 다음 날 처리한 것으로
      rejectedAt: status === 'REJECTED' ? day(requestedOffset + 1) : null,
      rejectedBy: status === 'REJECTED' ? 'HQ002' : null,
      canceledAt: status === 'CANCELED' ? day(requestedOffset + 1) : null,
      canceledBy: status === 'CANCELED' ? 'BR001' : null,
      receivedBy: isReceived ? 'BR001' : null,
      receivedAt: isReceived ? day(desiredOffset) : null,
      receivingWarehouseCode: isReceived ? branch : null,
      discrepancyReasonCode: null,
      receiveMemo: null,
      lines: lines.map(([sku, quantity, receivedQuantity], index) => {
        const item = findItem(sku)
        return {
          lineNo: index + 1,
          sku,
          name: item?.name ?? sku,
          unit: item?.unit ?? null,
          unitPrice: item?.unitPrice ?? 0,
          quantity,
          receivedQuantity: isReceived ? (receivedQuantity ?? quantity) : null,
        }
      }),
      ...extra,
    }
  },
)

// 줄을 부품별로 합침 (같은 부품 여러 줄은 합친 수량을 예약)
function toPartQuantities(order: MockSalesOrder) {
  const bySku = new Map<string, number>()
  for (const line of order.lines) bySku.set(line.sku, (bySku.get(line.sku) ?? 0) + line.quantity)
  return [...bySku].map(([sku, quantity]) => ({ sku, quantity }))
}

// 예시의 입고 대기 발주는 승인 때 예약한 재고를 출고 창고에 미리 반영 => 취소하면 그만큼 풀림 (새로 승인한 발주와 같게)
// 입고 완료 발주는 예약이 이미 풀려서 제외
for (const order of salesOrders) {
  if (order.status === 'APPROVED')
    changeReservation(order.fromWarehouseCode, toPartQuantities(order), 1)
}

const findSalesOrder = (soNumber: string) =>
  salesOrders.find((order) => order.soNumber === soNumber)

const totalAmount = (order: MockSalesOrder) =>
  order.lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0)

const receivedAmount = (order: MockSalesOrder) =>
  order.lines.reduce(
    (sum, line) => sum + line.unitPrice * (line.receivedQuantity ?? line.quantity),
    0,
  )

const isDelayed = (order: MockSalesOrder) =>
  order.status === 'APPROVED' && dayjs(order.desiredDate).isBefore(dayjs(), 'day')

const toResponse = (order: MockSalesOrder) => ({ ...order, totalAmount: totalAmount(order) })

const toSummary = (order: MockSalesOrder) => ({
  soNumber: order.soNumber,
  name: order.lines[0]?.name ?? '',
  toWarehouseCode: order.toWarehouseCode,
  requestedBy: order.requestedBy,
  status: order.status,
  priority: order.priority,
  requestedAt: order.requestedAt,
  desiredDate: order.desiredDate,
  delayed: isDelayed(order),
  lineCount: order.lines.length,
  totalQuantity: order.lines.reduce((sum, line) => sum + line.quantity, 0),
  totalAmount: totalAmount(order),
  approvedAt: order.approvedAt,
  receivedAt: order.receivedAt,
})

const available = (sku: string, warehouseCode: string) => {
  const { currentQuantity, reservedQuantity } = getStockLevel(sku, warehouseCode)
  return currentQuantity - reservedQuantity
}

// 본사만 (지점 화면은 이 웹에 없음), 승인·거절·취소 역할은 서버가 보지 않음 => 화면에서 막음
function checkHq(request: Request) {
  const user = findUserByAccessToken(request)
  if (!user) return { error: unauthorized() }
  if (user.tenancyType !== 'HQ') {
    return { error: errorResponse(403, 'FORBIDDEN', '접근 권한이 없습니다.') }
  }
  return { user }
}

// 로그인만 확인: 목록, 상세, 건수, 취소는 본사와 지점이 같이 씀
function checkUser(request: Request) {
  const user = findUserByAccessToken(request)
  if (!user) return { error: unauthorized() }
  return { user }
}

type MockUser = NonNullable<ReturnType<typeof findUserByAccessToken>>
const isBranchUser = (user: MockUser) => user.tenancyType === 'BRANCH'

// 지점 계정은 자기 지점으로 오는 발주만 (다른 지점 발주는 없는 것처럼 404)
const isVisible = (user: MockUser, order: MockSalesOrder) =>
  !isBranchUser(user) || order.toWarehouseCode === user.tenancyCode

// 지점 계정만: 작성, 입고 확인
function checkBranch(request: Request) {
  const user = findUserByAccessToken(request)
  if (!user) return { error: unauthorized() }
  if (!isBranchUser(user)) {
    return { error: errorResponse(403, 'FORBIDDEN', '접근 권한이 없습니다.') }
  }
  return { user }
}

const notFound = () => errorResponse(404, 'SALES_ORDER_NOT_FOUND', '발주 요청을 찾을 수 없습니다.')
const invalidTransition = () =>
  errorResponse(409, 'INVALID_STATUS_TRANSITION', '현재 상태에서는 처리할 수 없습니다.')

const rejectSchema = z
  .object({
    reasonCode: z.enum(['OUT_OF_STOCK', 'POLICY_VIOLATION', 'DUPLICATE_REQUEST', 'OTHER']),
    memo: z.string().max(200).nullable().optional(),
  })
  .refine((body) => body.reasonCode !== 'OTHER' || !!body.memo?.trim())

// 본사 취소는 사유 필수, 지점 취소는 사유 선택
const cancelSchema = z.object({ reason: z.string().trim().max(500).nullable().optional() })

const createSchema = z.object({
  desiredDate: z.string(),
  priority: z.enum(['NORMAL', 'URGENT']).optional(),
  note: z.string().max(200).nullable().optional(),
  lines: z
    .array(z.object({ sku: z.string().min(1), quantity: z.number().int().min(1).max(999_999) }))
    .min(1)
    .max(50),
})

const receiveSchema = z.object({
  receivingWarehouseCode: z.string().nullable().optional(),
  receivedDate: z.string().nullable().optional(),
  discrepancyReasonCode: z.enum(['MISSING', 'DAMAGED', 'OTHER']).nullable().optional(),
  memo: z.string().max(200).nullable().optional(),
  lines: z.array(z.object({ lineNo: z.number().int(), receivedQuantity: z.number().int().min(0) })),
})

// 작성 중복 방지: 같은 키 + 같은 본문이면 처음 만든 발주를 그대로 돌려줌, 다른 본문이면 409
const createdByKey = new Map<string, { body: string; soNumber: string }>()
let nextSoSeq = SEEDS.length + 1

export const salesHandlers = [
  // 발주 요청 목록: 상태(없으면 거절·취소 제외), 지점, 긴급도, 지연, 검색어, 요청일 기간 + 정렬 + 페이지
  http.get(ENDPOINTS.salesOrder.list, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const { error, user } = checkUser(request)
    if (error) return error

    const params = new URL(request.url).searchParams
    const keyword = params.get('keyword')?.trim().toLowerCase() ?? ''
    const statusParam = params.get('statuses')
    const statuses = statusParam
      ? statusParam.split(',')
      : STATUSES.filter((status) => status !== 'REJECTED' && status !== 'CANCELED')
    if (statuses.some((status) => !STATUSES.some((value) => value === status))) {
      return validationError()
    }
    // 지점 계정은 branchCode를 보내도 자기 지점으로 고정 (서버와 같음)
    const branchCode = isBranchUser(user) ? user.tenancyCode : params.get('branchCode')
    const priority = params.get('priority')
    const delayed = params.get('delayed')
    const to = params.get('to') ?? day(0)
    const from =
      params.get('from') ?? dayjs(to).subtract(DEFAULT_PERIOD_DAYS, 'day').format(DATE_FORMAT)
    if (dayjs(from).isAfter(dayjs(to))) return validationError()
    if (dayjs(to).diff(dayjs(from), 'day') + 1 > MAX_PERIOD_DAYS) {
      return errorResponse(400, 'PERIOD_TOO_LONG', '조회 기간은 최대 365일입니다.')
    }
    const [field, direction] = (params.get('sort') ?? 'requestedAt,desc').split(',')
    if (!isSortField(field)) return validationError()
    const sign = direction?.toLowerCase() === 'desc' ? -1 : 1

    const page = Number(params.get('page') ?? 0)
    const size = Math.min(Number(params.get('size') ?? DEFAULT_PAGE_SIZE), MAX_PAGE_SIZE)
    if (!Number.isInteger(page) || page < 0 || !Number.isInteger(size) || size < 1) {
      return validationError()
    }

    const rows = salesOrders
      .filter(
        (order) =>
          statuses.includes(order.status) &&
          (!keyword ||
            order.soNumber.toLowerCase().includes(keyword) ||
            order.toWarehouseCode.toLowerCase().includes(keyword)) &&
          (!branchCode || order.toWarehouseCode === branchCode) &&
          (!priority || order.priority === priority) &&
          (delayed === null || String(isDelayed(order)) === delayed) &&
          order.requestedAt >= from &&
          order.requestedAt <= to,
      )
      .map(toSummary)
      .toSorted((a, b) => {
        const diff = String(a[field]).localeCompare(String(b[field]), 'ko', { numeric: true })
        return sign * diff || b.soNumber.localeCompare(a.soNumber)
      })

    return HttpResponse.json({
      content: rows.slice(page * size, (page + 1) * size),
      page,
      size,
      totalElements: rows.length,
      totalPages: Math.ceil(rows.length / size),
    })
  }),

  // 상태별 건수 (기간 제한 없음, 지점은 자기 지점만): 진행 중 = 승인 대기 + 도착 대기
  http.get(ENDPOINTS.salesOrder.summary, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const { error, user } = checkUser(request)
    if (error) return error
    const mine = salesOrders.filter((order) => isVisible(user, order))
    const count = (status: SalesOrderStatus) =>
      mine.filter((order) => order.status === status).length
    return HttpResponse.json({
      activeCount: count('REQUESTED') + count('APPROVED'),
      requestedCount: count('REQUESTED'),
      approvedCount: count('APPROVED'),
      delayedCount: mine.filter(isDelayed).length,
      receivedCount: count('RECEIVED'),
      canceledCount: count('CANCELED'),
      rejectedCount: count('REJECTED'),
    })
  }),

  // 발주 요청 작성 (지점): 항상 승인 대기, 출고 창고는 지점 담당 창고, 단가는 부품 마스터 값
  http.post(ENDPOINTS.salesOrder.list, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const { error, user } = checkBranch(request)
    if (error) return error
    const idempotencyKey = request.headers.get('Idempotency-Key')
    if (!idempotencyKey) return validationError()
    const raw: unknown = await request.json()
    const body = JSON.stringify(raw)
    // 키는 사용자별 => 다른 지점이 같은 키를 보내도 남의 발주가 응답되지 않음
    const savedKey = `${user.employeeNumber}:${idempotencyKey}`
    const saved = createdByKey.get(savedKey)
    if (saved) {
      if (saved.body !== body) {
        return errorResponse(409, 'IDEMPOTENCY_KEY_REUSED', '이미 다른 요청에 쓴 키입니다.')
      }
      const order = findSalesOrder(saved.soNumber)
      return order ? HttpResponse.json(toResponse(order), { status: 201 }) : notFound()
    }

    const parsed = createSchema.safeParse(raw)
    if (!parsed.success) return validationError()
    const { desiredDate, priority = 'NORMAL', note, lines } = parsed.data
    if (desiredDate < day(0) || desiredDate > day(60)) return validationError()
    const items = lines.map((line) => ({ ...line, item: findItem(line.sku) }))
    if (items.some(({ item }) => !item || !item.active)) {
      return errorResponse(404, 'ITEM_NOT_FOUND', '없거나 비활성인 부품입니다.')
    }
    const supplyWarehouseCode = findWarehouse(user.tenancyCode)?.supplyWarehouseCode
    if (!supplyWarehouseCode) {
      return errorResponse(404, 'SUPPLY_WAREHOUSE_NOT_FOUND', '담당 출고 창고가 없습니다.')
    }

    const order: MockSalesOrder = {
      soNumber: `SO-${dayjs().year()}-${String(nextSoSeq).padStart(4, '0')}`,
      status: 'REQUESTED',
      priority,
      requestedBy: user.employeeNumber,
      requestedAt: day(0),
      desiredDate,
      fromWarehouseCode: supplyWarehouseCode,
      toWarehouseCode: user.tenancyCode,
      approvedBy: null,
      approvedAt: null,
      note: note?.trim() || null,
      rejectReasonCode: null,
      rejectMemo: null,
      cancelReason: null,
      rejectedAt: null,
      rejectedBy: null,
      canceledAt: null,
      canceledBy: null,
      receivedBy: null,
      receivedAt: null,
      receivingWarehouseCode: null,
      discrepancyReasonCode: null,
      receiveMemo: null,
      lines: items.map(({ sku, quantity, item }, index) => ({
        lineNo: index + 1,
        sku,
        name: item?.name ?? sku,
        unit: item?.unit ?? null,
        unitPrice: item?.unitPrice ?? 0,
        quantity,
        receivedQuantity: null,
      })),
    }
    nextSoSeq += 1
    salesOrders.push(order)
    createdByKey.set(savedKey, { body, soNumber: order.soNumber })
    return HttpResponse.json(toResponse(order), { status: 201 })
  }),

  // 발주 요청 상세 (지점은 자기 지점 발주만)
  http.get(ENDPOINTS.salesOrder.detail(':soNumber'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const { error, user } = checkUser(request)
    if (error) return error
    const order = findSalesOrder(String(params.soNumber))
    return order && isVisible(user, order) ? HttpResponse.json(toResponse(order)) : notFound()
  }),

  // 도착 입고 확인 (지점): 도착 대기만, 받은 수량 0 ~ 승인 수량, 수량이 다르면 차이 사유, 기타면 메모
  // 출고 창고 예약을 풀고 받은 수량만큼 옮김 (부분 입고 뒤 추가 입고 없음)
  http.post(ENDPOINTS.salesOrder.receive(':soNumber'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const { error, user } = checkBranch(request)
    if (error) return error
    const parsed = receiveSchema.safeParse(await request.json())
    if (!parsed.success) return validationError()
    const order = findSalesOrder(String(params.soNumber))
    if (!order || !isVisible(user, order)) return notFound()
    if (order.status === 'RECEIVED') {
      return errorResponse(409, 'ALREADY_RECEIVED', '이미 입고 확인한 발주입니다.')
    }
    if (order.status !== 'APPROVED') return invalidTransition()

    const { receivedDate = day(0), discrepancyReasonCode, memo, lines } = parsed.data
    const date = receivedDate ?? day(0)
    if (date < (order.approvedAt ?? order.requestedAt) || date > day(0)) return validationError()
    const received = order.lines.map((line) => ({
      line,
      quantity: lines.find((input) => input.lineNo === line.lineNo)?.receivedQuantity,
    }))
    if (
      lines.length !== order.lines.length ||
      received.some(({ quantity }) => quantity === undefined)
    ) {
      return validationError()
    }
    if (received.some(({ line, quantity = 0 }) => quantity > line.quantity)) {
      return errorResponse(400, 'QUANTITY_EXCEEDS_APPROVED', '받은 수량이 승인 수량보다 많습니다.')
    }
    const hasDifference = received.some(({ line, quantity }) => quantity !== line.quantity)
    if (hasDifference && !discrepancyReasonCode) {
      return errorResponse(400, 'DISCREPANCY_REASON_REQUIRED', '수량 차이 사유가 필요합니다.')
    }
    if (discrepancyReasonCode === 'OTHER' && !memo?.trim()) return validationError()
    const receivedLines = received.map(({ line, quantity = 0 }) => ({ sku: line.sku, quantity }))
    if (!canShipSalesOrderStock(order.fromWarehouseCode, receivedLines)) {
      return errorResponse(409, 'INSUFFICIENT_STOCK', '출고 창고 재고가 부족합니다.')
    }

    receiveSalesOrderStock({
      soNumber: order.soNumber,
      fromWarehouseCode: order.fromWarehouseCode,
      toWarehouseCode: order.toWarehouseCode,
      approvedLines: toPartQuantities(order),
      receivedLines,
      receivedDate: date,
      performedBy: user.employeeNumber,
      memo: memo?.trim() || null,
    })
    for (const { line, quantity = 0 } of received) line.receivedQuantity = quantity
    Object.assign(order, {
      status: 'RECEIVED',
      receivedBy: user.employeeNumber,
      receivedAt: date,
      receivingWarehouseCode: order.toWarehouseCode,
      discrepancyReasonCode: hasDifference ? discrepancyReasonCode : null,
      receiveMemo: memo?.trim() || null,
    })
    return HttpResponse.json(toResponse(order))
  }),

  // 승인 전 가용 재고: 줄마다 출고 창고 재고 (상태는 보지 않음)
  http.get(ENDPOINTS.salesOrder.availability(':soNumber'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const { error } = checkHq(request)
    if (error) return error
    const order = findSalesOrder(String(params.soNumber))
    if (!order) return notFound()
    const warehouseCode =
      new URL(request.url).searchParams.get('warehouseCode') ?? order.fromWarehouseCode
    return HttpResponse.json({
      warehouseCode,
      asOf: dayjs().format(),
      lines: order.lines.map((line) => {
        const { currentQuantity, reservedQuantity } = getStockLevel(line.sku, warehouseCode)
        const availableQuantity = currentQuantity - reservedQuantity
        return {
          lineNo: line.lineNo,
          sku: line.sku,
          requestedQuantity: line.quantity,
          currentQuantity,
          reservedQuantity,
          availableQuantity,
          shortageQuantity: Math.max(line.quantity - availableQuantity, 0),
        }
      }),
    })
  }),

  // 승인: 승인 대기만, 부품별(합친 수량) 가용 재고가 모자라면 409 INSUFFICIENT_STOCK
  http.post(ENDPOINTS.salesOrder.approve(':soNumber'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const { error, user } = checkHq(request)
    if (error) return error
    const order = findSalesOrder(String(params.soNumber))
    if (!order) return notFound()
    if (order.status !== 'REQUESTED') return invalidTransition()

    const parts = toPartQuantities(order)
    const short = parts.filter(
      ({ sku, quantity }) => quantity > available(sku, order.fromWarehouseCode),
    )
    if (short.length > 0) {
      return HttpResponse.json(
        {
          code: 'INSUFFICIENT_STOCK',
          message: '가용 재고가 부족합니다.',
          traceId: crypto.randomUUID(),
          errors: short.map(({ sku }) => ({
            field: `${sku}@${order.fromWarehouseCode}`,
            reason: '가용 재고가 부족합니다.',
          })),
        },
        { status: 409 },
      )
    }
    changeReservation(order.fromWarehouseCode, parts, 1)
    Object.assign(order, {
      status: 'APPROVED',
      approvedBy: user.employeeNumber,
      approvedAt: day(0),
    })
    return HttpResponse.json(toResponse(order))
  }),

  // 거절: 승인 대기만, 기타면 메모 필수
  http.post(ENDPOINTS.salesOrder.reject(':soNumber'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const { error, user } = checkHq(request)
    if (error) return error
    const parsed = rejectSchema.safeParse(await request.json())
    if (!parsed.success) return validationError()
    const order = findSalesOrder(String(params.soNumber))
    if (!order) return notFound()
    if (order.status !== 'REQUESTED') return invalidTransition()
    Object.assign(order, {
      status: 'REJECTED',
      rejectReasonCode: parsed.data.reasonCode,
      rejectMemo: parsed.data.memo?.trim() || null,
      rejectedAt: day(0),
      rejectedBy: user.employeeNumber,
    })
    return HttpResponse.json(toResponse(order))
  }),

  // 취소: 본사는 승인 대기, 입고 대기 모두 가능 (사유 필수), 승인 건은 예약을 풀어 줌
  // 지점은 승인 대기만 (사유 선택): 지점장은 지점 요청 모두, 직원은 본인 요청만 (기획서 기준)
  http.post(ENDPOINTS.salesOrder.cancel(':soNumber'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const { error, user } = checkUser(request)
    if (error) return error
    const parsed = cancelSchema.safeParse(await request.json())
    if (!parsed.success) return validationError()
    const reason = parsed.data.reason?.trim() || null
    const order = findSalesOrder(String(params.soNumber))
    if (!order || !isVisible(user, order)) return notFound()
    if (isBranchUser(user)) {
      if (order.status !== 'REQUESTED') return invalidTransition()
      if (user.role !== 'BRANCH_MANAGER' && order.requestedBy !== user.employeeNumber) {
        return errorResponse(403, 'FORBIDDEN', '본인이 작성한 요청만 취소할 수 있습니다.')
      }
    } else if (!reason) {
      return validationError()
    }
    if (order.status !== 'REQUESTED' && order.status !== 'APPROVED') return invalidTransition()
    if (order.status === 'APPROVED') {
      changeReservation(order.fromWarehouseCode, toPartQuantities(order), -1)
    }
    Object.assign(order, {
      status: 'CANCELED',
      cancelReason: reason,
      canceledAt: day(0),
      canceledBy: user.employeeNumber,
    })
    return HttpResponse.json(toResponse(order))
  }),

  // 대시보드 KPI: 재고, 구매는 다른 서비스 값, 발주는 Sales 자체 값
  http.get(ENDPOINTS.dashboard.summary, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const { error } = checkHq(request)
    if (error) return error
    return HttpResponse.json({
      inventory: getInventoryKpi(),
      procurement: getPurchaseOrderKpi(),
      sales: {
        requestedCount: salesOrders.filter((order) => order.status === 'REQUESTED').length,
        approvedCount: salesOrders.filter((order) => order.status === 'APPROVED').length,
      },
      generatedAt: dayjs().format(),
      unavailableServices: [],
    })
  }),

  // 대시보드 차트: days(1~30, 기본 7) 동안 일별 입출고 + 발주·구매 상태별 건수
  http.get(ENDPOINTS.dashboard.charts, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const { error } = checkHq(request)
    if (error) return error
    const days = Number(new URL(request.url).searchParams.get('days') ?? 7)
    if (!Number.isInteger(days) || days < 1 || days > 30) return validationError()
    const since = day(-(days - 1))
    const recent = salesOrders.filter((order) => order.requestedAt >= since)
    return HttpResponse.json({
      dailyMovements: getDailyMovements(days),
      salesOrderStatus: Object.fromEntries(
        STATUSES.map((status) => [
          status,
          recent.filter((order) => order.status === status).length,
        ]),
      ),
      purchaseOrderStatus: getPurchaseOrderStatusCounts(days),
      unavailableServices: [],
    })
  }),

  // 대시보드 할 일: 승인 대기(요청일 최신순), 입고 대기(승인일 최신순), 지연(지난 일수 큰 순) 각 7건
  http.get(ENDPOINTS.dashboard.todos, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const { error } = checkHq(request)
    if (error) return error
    const TODO_LIMIT = 7
    const toTodo = (order: MockSalesOrder, date: string) => ({
      soNumber: order.soNumber,
      toWarehouseCode: order.toWarehouseCode,
      branchName: findWarehouse(order.toWarehouseCode)?.name ?? null,
      summary:
        order.lines.length > 1
          ? `${order.lines[0].name} 외 ${order.lines.length - 1}건`
          : (order.lines[0]?.name ?? ''),
      date,
    })
    const byStatus = (status: SalesOrderStatus) =>
      salesOrders.filter((order) => order.status === status)
    const delayedSales = salesOrders.filter(isDelayed).map((order) => ({
      type: 'SALES_ORDER',
      no: order.soNumber,
      counterpart: findWarehouse(order.toWarehouseCode)?.name ?? null,
      delayDays: dayjs().startOf('day').diff(dayjs(order.desiredDate), 'day'),
    }))
    const delayedPurchases = getDelayedPurchaseOrders().map((order) => ({
      type: 'PURCHASE_ORDER',
      ...order,
    }))
    return HttpResponse.json({
      approvalPending: byStatus('REQUESTED')
        .toSorted((a, b) => b.requestedAt.localeCompare(a.requestedAt))
        .slice(0, TODO_LIMIT)
        .map((order) => toTodo(order, order.requestedAt)),
      receiptPending: byStatus('APPROVED')
        .toSorted((a, b) => (b.approvedAt ?? '').localeCompare(a.approvedAt ?? ''))
        .slice(0, TODO_LIMIT)
        .map((order) => toTodo(order, order.approvedAt ?? order.requestedAt)),
      delayed: [...delayedSales, ...delayedPurchases]
        .toSorted((a, b) => b.delayDays - a.delayDays)
        .slice(0, TODO_LIMIT),
      unavailableServices: [],
    })
  }),

  // 지점 운영 요약: 지점 계정만 (자기 지점 창고 기준)
  http.get(ENDPOINTS.dashboard.branch, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const user = findUserByAccessToken(request)
    if (!user) return unauthorized()
    if (user.tenancyType !== 'BRANCH') {
      return errorResponse(403, 'FORBIDDEN', '접근 권한이 없습니다.')
    }
    const params = new URL(request.url).searchParams
    const from = params.get('from') ?? dayjs().startOf('month').format(DATE_FORMAT)
    const to = params.get('to') ?? day(0)
    const mine = salesOrders.filter((order) => order.toWarehouseCode === user.tenancyCode)
    const received = mine.filter(
      (order) =>
        order.status === 'RECEIVED' &&
        !!order.receivedAt &&
        order.receivedAt >= from &&
        order.receivedAt <= to,
    )
    return HttpResponse.json({
      // 재고 부족, 없음 수는 예시 값 (지점 창고별 상태 계산은 재고 mock에만 있어서 고정)
      lowStockSkuCount: 3,
      outOfStockSkuCount: 1,
      awaitingReceiptCount: mine.filter((order) => order.status === 'APPROVED').length,
      receivedOrderCount: received.length,
      // 공급가액은 받은 수량 기준 (서버와 같음) => 덜 받은 발주는 받은 만큼만
      receivedSupplyAmount: received.reduce((sum, order) => sum + receivedAmount(order), 0),
      asOf: dayjs().format(),
      unavailableServices: [],
    })
  }),
]
