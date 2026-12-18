import dayjs from 'dayjs'
import { delay, http, HttpResponse } from 'msw'
import { z } from 'zod'
import { ENDPOINTS } from '../endpoints'
import { findWarehouse, receivePurchaseOrderStock } from './inventoryHandlers'
import { findItem } from './itemHandlers'
import {
  errorResponse,
  findUserByAccessToken,
  MOCK_DELAY_MS,
  unauthorized,
  validationError,
} from './handlers'

// 실제 서버(server-procurement)와 같은 요청·응답 형식으로 흉내 냄 (개발 서버 Swagger 기준)
const DEFAULT_PAGE_SIZE = 20
const MAX_PAGE_SIZE = 100 // 서버도 100을 넘으면 100으로 줄임
const KEYWORD_MAX_LENGTH = 20

// 조회는 본사 3역할, 등록·수정·활성 변경은 ADMIN, HQ_MANAGER만
const VIEWER_ROLES = ['ADMIN', 'HQ_MANAGER', 'HQ_STAFF']
const MANAGER_ROLES = ['ADMIN', 'HQ_MANAGER']

const VENDOR_SORTABLE_FIELDS = ['code', 'name', 'active', 'createdAt'] as const
type VendorSortField = (typeof VENDOR_SORTABLE_FIELDS)[number]
const isVendorSortField = (value: string): value is VendorSortField =>
  VENDOR_SORTABLE_FIELDS.some((field) => field === value)

type MockVendor = {
  code: string
  name: string
  address: string
  contactPerson: string | null
  phone: string
  paymentTerms: string | null
  active: boolean
  version: number
  createdAt: string
}

type PurchaseOrderStatus = 'DRAFT' | 'CONFIRMED' | 'RECEIVED' | 'CANCELED'

type MockPurchaseOrderLine = {
  lineNo: number
  sku: string
  quantity: number
  receivedQuantity: number
  unitPrice: number // 저장 시점의 부품 단가 (확정할 때 지금 단가와 비교)
  createdAt: string
  updatedAt: string
}

type MockPurchaseOrder = {
  poNumber: string
  vendorCode: string
  warehouseCode: string
  status: PurchaseOrderStatus
  expectedDate: string | null
  note: string | null
  createdBy: string
  createdAt: string
  confirmedBy: string | null
  confirmedAt: string | null
  receivedDate: string | null
  receivedBy: string | null
  receivedAt: string | null
  receiveNote: string | null
  canceledBy: string | null
  canceledAt: string | null
  cancelReason: string | null
  lines: MockPurchaseOrderLine[]
  updatedAt: string
  version: number
}

// Figma PO-04 목록과 같은 6곳 (VD-006은 비활성)
const vendors: MockVendor[] = [
  ['VD-001', '모비스코리아', '서울특별시 강남구 역삼동', '김태훈', '02-1234-5678', true],
  ['VD-002', '만도오토', '경기도 평택시 청북읍', '이수진', '031-555-1212', true],
  ['VD-003', '한라엔진부품', '부산광역시 사상구', '박정호', '051-777-3300', true],
  ['VD-004', '동방전장', '대구광역시 달서구', '최영미', '053-444-9900', true],
  ['VD-005', '코리아타이어', '전라남도 광양시', '정민호', '061-222-5500', true],
  ['VD-006', '동남자동차부품', '인천광역시 부평구', '한승호', '032-111-2200', false],
].map(([code, name, address, contactPerson, phone, active], index) => ({
  code: String(code),
  name: String(name),
  address: String(address),
  contactPerson: String(contactPerson),
  phone: String(phone),
  paymentTerms: index === 0 ? '월말 마감 익월 30일' : null,
  active: Boolean(active),
  version: 0,
  createdAt: dayjs('2026-11-01').add(index, 'day').toISOString(),
}))

// [PO 번호, 공급사, 창고, 상태, 작성일, 도착 예정일, 품목 [부품, 수량, 단가 차이]]
// 단가 차이: 저장 뒤 부품 단가가 바뀐 경우 => 확정하면 PRICE_CHANGED
// VD-003, VD-004에 입고 대기 2건씩 (Figma PO-04), PO-0008은 도착 예정일이 지난 지연 건
type PurchaseOrderSeed = [
  string,
  string,
  string,
  PurchaseOrderStatus,
  string,
  string | null,
  [string, number, number?][],
]
const PURCHASE_ORDER_SEED: PurchaseOrderSeed[] = [
  [
    'PO-2026-0001',
    'VD-001',
    'WH-HQ-001',
    'RECEIVED',
    '2026-11-06',
    '2026-11-20',
    [
      ['ENG-OIL-5W30-1L', 200],
      ['OIL-FLT-001', 150],
    ],
  ],
  [
    'PO-2026-0002',
    'VD-002',
    'WH-HQ-002',
    'DRAFT',
    '2026-12-14',
    '2026-12-28',
    [
      ['BRK-PAD-FR-001', 40],
      ['BRK-PAD-RR-001', 40],
      ['BRK-FLU-DOT4-1L', 60],
    ],
  ],
  [
    'PO-2026-0003',
    'VD-003',
    'WH-HQ-003',
    'CONFIRMED',
    '2026-12-14',
    '2026-12-28',
    [['TMB-BLT-01', 20]],
  ],
  [
    'PO-2026-0004',
    'VD-004',
    'WH-HQ-001',
    'CONFIRMED',
    '2026-12-08',
    '2026-12-22',
    [
      ['BAT-12V-60', 30],
      ['BAT-12V-80', 20],
    ],
  ],
  [
    'PO-2026-0005',
    'VD-004',
    'WH-HQ-004',
    'CONFIRMED',
    '2026-12-12',
    '2026-12-26',
    [
      ['HLP-BLB-H7', 100],
      ['RLY-12V-30A-01', 80],
    ],
  ],
  [
    'PO-2026-0006',
    'VD-003',
    'WH-HQ-005',
    'CONFIRMED',
    '2026-12-16',
    '2026-12-30',
    [
      ['IGN-COL-01', 24],
      ['SPK-PLG-IRD-04', 40],
    ],
  ],
  [
    'PO-2026-0007',
    'VD-001',
    'WH-HQ-002',
    'CANCELED',
    '2026-11-26',
    '2026-12-10',
    [['AIR-FLT-001', 80]],
  ],
  [
    'PO-2026-0008',
    'VD-005',
    'WH-HQ-001',
    'CONFIRMED',
    '2026-12-01',
    '2026-12-15',
    [
      ['WPR-BLD-24', 60],
      ['WSH-FLU-2L', 120],
    ],
  ],
  ['PO-2026-0009', 'VD-001', 'WH-HQ-001', 'DRAFT', '2026-12-16', null, [['ENG-OIL-5W30-4L', 50]]],
  [
    'PO-2026-0010',
    'VD-002',
    'WH-HQ-003',
    'DRAFT',
    '2026-12-15',
    '2026-12-31',
    [
      ['ENG-OIL-5W30-1L', 300, -500],
      ['CBN-FLT-001', 50],
    ],
  ],
  [
    'PO-2026-0011',
    'VD-006',
    'WH-HQ-002',
    'DRAFT',
    '2026-12-02',
    '2026-12-24',
    [['SHK-ABS-FR-11', 16]],
  ],
  ...Array.from({ length: 14 }, (_, index): PurchaseOrderSeed => {
    const createdAt = dayjs('2026-10-01').add(index * 4, 'day')
    return [
      `PO-2026-${String(index + 12).padStart(4, '0')}`,
      `VD-00${(index % 5) + 1}`,
      `WH-HQ-00${(index % 5) + 1}`,
      index % 4 === 3 ? 'CANCELED' : 'RECEIVED',
      createdAt.format('YYYY-MM-DD'),
      createdAt.add(10, 'day').format('YYYY-MM-DD'),
      [
        ['GEAR-OIL-75W90-1L', 20 + index * 5],
        ['CLN-ANT-4L', 10 + index],
      ],
    ]
  }),
]

const purchaseOrders: MockPurchaseOrder[] = PURCHASE_ORDER_SEED.map(
  ([poNumber, vendorCode, warehouseCode, status, created, expectedDate, lines]) => {
    const createdAt = dayjs(`${created}T10:00:00+09:00`).format()
    const isConfirmed =
      status !== 'DRAFT' && !(status === 'CANCELED' && poNumber === 'PO-2026-0007')
    const isReceived = status === 'RECEIVED'
    const isCanceled = status === 'CANCELED'
    return {
      poNumber,
      vendorCode,
      warehouseCode,
      status,
      expectedDate,
      note: null,
      createdBy: 'HQ001',
      createdAt,
      confirmedBy: isConfirmed ? 'HQ001' : null,
      confirmedAt: isConfirmed ? createdAt : null,
      receivedDate: isReceived ? expectedDate : null,
      receivedBy: isReceived ? 'HQ002' : null,
      receivedAt: isReceived ? dayjs(expectedDate).format() : null,
      receiveNote: isReceived ? '외관 이상 없음' : null,
      canceledBy: isCanceled ? 'HQ001' : null,
      canceledAt: isCanceled ? createdAt : null,
      cancelReason: isCanceled ? '공급사 재고 부족' : null,
      lines: lines.map(([sku, quantity, priceDiff = 0], index) => ({
        lineNo: index + 1,
        sku,
        quantity,
        receivedQuantity: isReceived ? quantity : 0,
        unitPrice: (findItem(sku)?.unitPrice ?? 0) + priceDiff,
        createdAt,
        updatedAt: createdAt,
      })),
      updatedAt: createdAt,
      version: 0,
    }
  },
)

const findVendor = (code: string) => vendors.find((vendor) => vendor.code === code)

const confirmedCount = (code: string) =>
  purchaseOrders.filter((order) => order.vendorCode === code && order.status === 'CONFIRMED').length

// 목록 한 줄 (서버 VendorSummaryResponse: 거래 조건 없음, 입고 대기 수 있음)
const toSummary = ({
  paymentTerms: _paymentTerms,
  createdAt: _createdAt,
  ...vendor
}: MockVendor) => ({
  ...vendor,
  statusConfirmedCount: confirmedCount(vendor.code),
})

// 상세 (서버 VendorResponse)
const toDetail = ({ createdAt: _createdAt, ...vendor }: MockVendor) => vendor

const forbidden = () => errorResponse(403, 'FORBIDDEN', '접근 권한이 없습니다.')
const vendorNotFound = () => errorResponse(404, 'VENDOR_NOT_FOUND', '공급사를 찾을 수 없습니다.')
const concurrentModification = () =>
  errorResponse(409, 'CONCURRENT_MODIFICATION', '다른 사용자가 먼저 수정했습니다.')

function checkRole(request: Request, roles: string[]) {
  const user = findUserByAccessToken(request)
  if (!user) return unauthorized()
  if (!roles.includes(user.role)) return forbidden()
  return undefined
}

// page는 0 이상, size는 1 이상 정수만 (아니면 서버처럼 400), size는 100까지
function readPaging(params: URLSearchParams) {
  const page = Number(params.get('page') ?? 0)
  const size = Number(params.get('size') ?? DEFAULT_PAGE_SIZE)
  if (!Number.isInteger(page) || page < 0 || !Number.isInteger(size) || size < 1) return null
  return { page, size: Math.min(size, MAX_PAGE_SIZE) }
}

function toPage<T>(items: T[], { page, size }: { page: number; size: number }) {
  return {
    content: items.slice(page * size, (page + 1) * size),
    page,
    size,
    totalElements: items.length,
    totalPages: Math.ceil(items.length / size),
  }
}

// 서버 CreateVendorRequest, UpdateVendorRequest 규칙
const vendorInfoShape = {
  name: z.string().trim().min(1).max(50),
  address: z.string().trim().min(1).max(255),
  contactPerson: z.string().max(50).nullable().optional(),
  phone: z.string().trim().min(1).max(50),
  paymentTerms: z.string().max(255).nullable().optional(),
}
const createVendorSchema = z.object({ code: z.string().trim().min(1).max(10), ...vendorInfoShape })
const updateVendorSchema = z.object({ ...vendorInfoShape, version: z.number().int() })
const changeVendorActiveSchema = z.object({ active: z.boolean(), version: z.number().int() })

// ---- 구매 주문 ----
const PERIOD_MAX_DAYS = 365 // 작성일 기간 최대 (시작일, 종료일 포함)
const IDEMPOTENCY_KEY_MAX_LENGTH = 100
const MEMO_MAX_LENGTH = 500
const CANCEL_REASON_MAX_LENGTH = 255

const PURCHASE_ORDER_SORTABLE_FIELDS = [
  'createdAt',
  'expectedDate',
  'totalAmount',
  'poNumber',
] as const
type PurchaseOrderSortField = (typeof PURCHASE_ORDER_SORTABLE_FIELDS)[number]
const isPurchaseOrderSortField = (value: string): value is PurchaseOrderSortField =>
  PURCHASE_ORDER_SORTABLE_FIELDS.some((field) => field === value)

// 같은 키로 다시 보낸 작성 요청 => 처음 만든 주문을 돌려줌
// 처음 201 응답을 그대로 저장 => 그 뒤 수정돼도 같은 키로 다시 보내면 처음 결과를 돌려줌
const purchaseOrderIdempotency = new Map<
  string,
  { body: string; response: ReturnType<typeof toPurchaseOrderDetail> }
>()

// 본문 JSON 읽기: 문법이 틀리면 undefined => 스키마 검사에서 400 (서버처럼 입력 오류)
async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.clone().json()
  } catch {
    return undefined
  }
}

const findPurchaseOrder = (poNumber: string) =>
  purchaseOrders.find((order) => order.poNumber === poNumber)

const lineAmount = (line: MockPurchaseOrderLine) => line.quantity * line.unitPrice
const totalAmount = (order: MockPurchaseOrder) =>
  order.lines.reduce((sum, line) => sum + lineAmount(line), 0)

// 목록 한 줄 (서버 PurchaseOrderSummaryResponse)
const toPurchaseOrderSummary = (order: MockPurchaseOrder) => ({
  poNumber: order.poNumber,
  vendorCode: order.vendorCode,
  vendorName: findVendor(order.vendorCode)?.name ?? order.vendorCode,
  warehouseCode: order.warehouseCode,
  warehouseName: findWarehouse(order.warehouseCode)?.name ?? order.warehouseCode,
  status: order.status,
  createdAt: order.createdAt,
  expectedDate: order.expectedDate,
  lineCount: order.lines.length,
  totalQuantity: order.lines.reduce((sum, line) => sum + line.quantity, 0),
  totalAmount: totalAmount(order),
})

// 상세 (서버 PurchaseOrderResponse): 품목에 부품명, 단위, 금액을 붙임
const toPurchaseOrderDetail = (order: MockPurchaseOrder) => ({
  ...order,
  ...toPurchaseOrderSummary(order),
  lines: order.lines.map((line) => ({
    ...line,
    itemName: findItem(line.sku)?.name ?? line.sku,
    unit: findItem(line.sku)?.unit ?? 'EA',
    lineAmount: lineAmount(line),
  })),
})

const toMockLines = (lines: { sku: string; quantity: number }[], now: string) =>
  lines.map(({ sku, quantity }, index) => ({
    lineNo: index + 1,
    sku,
    quantity,
    receivedQuantity: 0,
    unitPrice: findItem(sku)?.unitPrice ?? 0, // 저장 시점 단가 (보낸 단가는 받지 않음)
    createdAt: now,
    updatedAt: now,
  }))

const purchaseOrderNotFound = () =>
  errorResponse(404, 'PURCHASE_ORDER_NOT_FOUND', '구매 주문을 찾을 수 없습니다.')
const invalidStatusTransition = () =>
  errorResponse(409, 'INVALID_STATUS_TRANSITION', '현재 상태에서는 처리할 수 없습니다.')

// 서버 CreatePurchaseOrderRequest, UpdatePurchaseOrderRequest 규칙
const purchaseOrderShape = {
  vendorCode: z.string().trim().min(1).max(10),
  warehouseCode: z.string().trim().min(1),
  expectedDate: z.string().nullable().optional(),
  memo: z.string().max(MEMO_MAX_LENGTH).nullable().optional(),
  lines: z
    .array(z.object({ sku: z.string().trim().min(1), quantity: z.number().int().positive() }))
    .min(1),
}
const createPurchaseOrderSchema = z.object({
  ...purchaseOrderShape,
  confirm: z.boolean().optional(),
})
const updatePurchaseOrderSchema = z.object({ ...purchaseOrderShape, version: z.number().int() })
const versionSchema = z.object({ version: z.number().int() })
// 서버 ReceivePurchaseOrderRequest, CancelPurchaseOrderRequest
const receiveSchema = z.object({
  receivedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  memo: z.string().max(MEMO_MAX_LENGTH).nullable().optional(),
  lines: z.array(z.object({ lineNo: z.number().int(), quantity: z.number().int() })).min(1),
  version: z.number().int(),
})
const cancelSchema = z.object({
  reason: z.string().trim().min(1).max(CANCEL_REASON_MAX_LENGTH),
  version: z.number().int(),
})

// 공급사 활성, 권역 창고 활성, 부품 중복, 부품 활성 확인 (서버와 같은 순서)
function checkPurchaseOrderRequest(
  request: z.infer<typeof updatePurchaseOrderSchema> | z.infer<typeof createPurchaseOrderSchema>,
) {
  const vendor = findVendor(request.vendorCode)
  if (!vendor) return vendorNotFound()
  if (!vendor.active) return errorResponse(422, 'INACTIVE_VENDOR', '비활성 공급사입니다.')
  const invalidWarehouse = checkHqWarehouse(request.warehouseCode)
  if (invalidWarehouse) return invalidWarehouse
  const skus = request.lines.map((line) => line.sku)
  if (new Set(skus).size !== skus.length) {
    return errorResponse(409, 'DUPLICATE_SKU', '같은 부품이 두 번 들어 있습니다.')
  }
  for (const sku of skus) {
    const invalidItem = checkActiveItem(sku)
    if (invalidItem) return invalidItem
  }
  return undefined
}

// 서버 requireHqWarehouse와 같은 순서: 없음 → 비활성 → 권역 창고 아님
function checkHqWarehouse(code: string) {
  const warehouse = findWarehouse(code)
  if (!warehouse) return errorResponse(404, 'WAREHOUSE_NOT_FOUND', '창고를 찾을 수 없습니다.')
  if (!warehouse.active) return errorResponse(422, 'INACTIVE_WAREHOUSE', '비활성 창고입니다.')
  if (warehouse.type !== 'HQ') {
    return errorResponse(422, 'NOT_HQ_WAREHOUSE', '권역 창고가 아닙니다.')
  }
  return undefined
}

function checkActiveItem(sku: string) {
  const item = findItem(sku)
  if (!item) return errorResponse(404, 'ITEM_NOT_FOUND', '부품을 찾을 수 없습니다.')
  if (!item.active) return errorResponse(422, 'INACTIVE_ITEM', '비활성 부품입니다.')
  return undefined
}

// 대시보드(salesHandlers에서 부름): 도착 예정(확정, 미입고) 수와 그중 도착 예정일이 지난 수
const isLate = (order: MockPurchaseOrder) =>
  order.status === 'CONFIRMED' &&
  !!order.expectedDate &&
  dayjs(order.expectedDate).isBefore(dayjs(), 'day')

export function getPurchaseOrderKpi() {
  const inTransit = purchaseOrders.filter((order) => order.status === 'CONFIRMED')
  return { inTransitCount: inTransit.length, delayedCount: inTransit.filter(isLate).length }
}

// 작성일이 최근 days일 안인 구매 주문 상태별 건수
export function getPurchaseOrderStatusCounts(days: number) {
  const since = dayjs()
    .subtract(days - 1, 'day')
    .startOf('day')
  const recent = purchaseOrders.filter((order) => !dayjs(order.createdAt).isBefore(since))
  const statuses: PurchaseOrderStatus[] = ['DRAFT', 'CONFIRMED', 'RECEIVED', 'CANCELED']
  return Object.fromEntries(
    statuses.map((status) => [status, recent.filter((order) => order.status === status).length]),
  )
}

// 도착 예정일이 지난 확정 구매 주문 (공급사 이름, 지난 일수)
export function getDelayedPurchaseOrders() {
  return purchaseOrders.filter(isLate).map((order) => ({
    no: order.poNumber,
    counterpart: findVendor(order.vendorCode)?.name ?? order.vendorCode,
    delayDays: dayjs().startOf('day').diff(dayjs(order.expectedDate), 'day'),
  }))
}

export const procurementHandlers = [
  // 공급사 목록: 코드, 이름 부분 일치 + 활성 여부 + 정렬 + 페이지
  http.get(ENDPOINTS.vendor.list, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const error = checkRole(request, VIEWER_ROLES)
    if (error) return error

    const params = new URL(request.url).searchParams
    const rawKeyword = params.get('keyword')?.trim() ?? ''
    if (rawKeyword.length > KEYWORD_MAX_LENGTH) return validationError()
    const keyword = rawKeyword.toLowerCase()
    const active = params.get('active')
    const [field, direction] = (params.get('sort') ?? 'createdAt,desc').split(',')
    if (!isVendorSortField(field)) return validationError()
    const sign = direction?.toLowerCase() === 'desc' ? -1 : 1

    const filtered = vendors.filter(
      (vendor) =>
        (!keyword ||
          vendor.code.toLowerCase().includes(keyword) ||
          vendor.name.toLowerCase().includes(keyword)) &&
        (active === null || String(vendor.active) === active),
    )
    const sorted = filtered.toSorted(
      (a, b) => sign * String(a[field]).localeCompare(String(b[field]), 'ko', { numeric: true }),
    )
    const paging = readPaging(params)
    if (!paging) return validationError()
    return HttpResponse.json(toPage(sorted.map(toSummary), paging))
  }),

  // 공급사 상세: 비활성도 조회됨
  http.get(ENDPOINTS.vendor.detail(':code'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const error = checkRole(request, VIEWER_ROLES)
    if (error) return error
    const vendor = findVendor(String(params.code))
    return vendor ? HttpResponse.json(toDetail(vendor)) : vendorNotFound()
  }),

  // 공급사 등록: 활성, version 0 / 코드 중복(비활성 포함)은 409
  http.post(ENDPOINTS.vendor.create, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const error = checkRole(request, MANAGER_ROLES)
    if (error) return error

    const parsed = createVendorSchema.safeParse(await request.json())
    if (!parsed.success) return validationError()
    if (findVendor(parsed.data.code)) {
      return errorResponse(409, 'DUPLICATE_VENDOR_CODE', '이미 존재하는 공급사입니다.')
    }
    const vendor: MockVendor = {
      ...parsed.data,
      contactPerson: parsed.data.contactPerson || null,
      paymentTerms: parsed.data.paymentTerms || null,
      active: true,
      version: 0,
      createdAt: new Date().toISOString(),
    }
    vendors.push(vendor)
    return HttpResponse.json(toDetail(vendor), { status: 201 })
  }),

  // 공급사 수정: 보낸 값으로 통째로 바꿈 (안 보낸 담당자, 거래 조건은 비워짐)
  http.put(ENDPOINTS.vendor.update(':code'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const error = checkRole(request, MANAGER_ROLES)
    if (error) return error

    const parsed = updateVendorSchema.safeParse(await request.json())
    if (!parsed.success) return validationError()
    const vendor = findVendor(String(params.code))
    if (!vendor) return vendorNotFound()
    if (parsed.data.version !== vendor.version) return concurrentModification()

    vendor.name = parsed.data.name
    vendor.address = parsed.data.address
    vendor.phone = parsed.data.phone
    vendor.contactPerson = parsed.data.contactPerson || null
    vendor.paymentTerms = parsed.data.paymentTerms || null
    vendor.version += 1
    return HttpResponse.json(toDetail(vendor))
  }),

  // 공급사 활성 변경: 같은 상태면 version 확인 없이 그대로 돌려줌
  http.patch(ENDPOINTS.vendor.active(':code'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const error = checkRole(request, MANAGER_ROLES)
    if (error) return error

    const parsed = changeVendorActiveSchema.safeParse(await request.json())
    if (!parsed.success) return validationError()
    const vendor = findVendor(String(params.code))
    if (!vendor) return vendorNotFound()
    if (vendor.active === parsed.data.active) return HttpResponse.json(toDetail(vendor))
    if (parsed.data.version !== vendor.version) return concurrentModification()

    vendor.active = parsed.data.active
    vendor.version += 1
    return HttpResponse.json(toDetail(vendor))
  }),

  // 구매 주문 목록: PO 번호 부분 일치, 여러 상태, 공급사, 작성일 기간, 정렬, 페이지
  // 상태를 안 보내면 취소 제외, 기간을 안 보내면 오늘 기준 최근 90일
  http.get(ENDPOINTS.purchaseOrder.list, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const error = checkRole(request, VIEWER_ROLES)
    if (error) return error

    const params = new URL(request.url).searchParams
    const rawKeyword = params.get('keyword')?.trim() ?? ''
    if (rawKeyword.length > KEYWORD_MAX_LENGTH) return validationError()
    // 길이는 원래 글자로 검사한 뒤 대문자로 (ß처럼 대문자가 되며 길어지는 글자가 있음)
    const keyword = rawKeyword.toUpperCase()
    const vendorCode = params.get('vendorCode')
    const statuses = params.getAll('statuses').flatMap((value) => value.split(','))
    const to = params.get('to') ? dayjs(params.get('to')) : dayjs().startOf('day')
    const from = params.get('from') ? dayjs(params.get('from')) : to.subtract(90, 'day')
    if (from.isAfter(to) || to.diff(from, 'day') + 1 > PERIOD_MAX_DAYS) return validationError()
    const [field, direction] = (params.get('sort') ?? 'createdAt,desc').split(',')
    if (!isPurchaseOrderSortField(field)) return validationError()
    const sign = direction?.toLowerCase() === 'asc' ? 1 : -1

    const filtered = purchaseOrders.filter((order) => {
      const createdDate = dayjs(order.createdAt).startOf('day')
      return (
        (!keyword || order.poNumber.includes(keyword)) &&
        (!vendorCode || order.vendorCode === vendorCode) &&
        (statuses.length === 0 ? order.status !== 'CANCELED' : statuses.includes(order.status)) &&
        !createdDate.isBefore(from) &&
        !createdDate.isAfter(to)
      )
    })
    // 총 금액은 숫자로, 나머지는 글자로 비교 (같으면 PO 번호 최신순)
    const compare = (a: MockPurchaseOrder, b: MockPurchaseOrder) =>
      field === 'totalAmount'
        ? totalAmount(a) - totalAmount(b)
        : (a[field] ?? '').localeCompare(b[field] ?? '')
    const sorted = filtered.toSorted(
      (a, b) => sign * compare(a, b) || b.poNumber.localeCompare(a.poNumber),
    )
    const paging = readPaging(params)
    if (!paging) return validationError()
    return HttpResponse.json(toPage(sorted.map(toPurchaseOrderSummary), paging))
  }),

  // 구매 주문 상세: 취소된 주문도 조회됨
  http.get(ENDPOINTS.purchaseOrder.detail(':poNumber'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const error = checkRole(request, VIEWER_ROLES)
    if (error) return error
    const order = findPurchaseOrder(String(params.poNumber))
    return order ? HttpResponse.json(toPurchaseOrderDetail(order)) : purchaseOrderNotFound()
  }),

  // 구매 주문 작성: Idempotency-Key 필수, confirm이면 바로 입고 대기
  // 같은 키 + 같은 본문은 처음 만든 주문을 그대로 돌려줌, 다른 본문은 409
  http.post(ENDPOINTS.purchaseOrder.create, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const user = findUserByAccessToken(request)
    const error = checkRole(request, VIEWER_ROLES)
    if (error || !user) return error ?? unauthorized()

    const key = request.headers.get('Idempotency-Key')?.trim()
    if (!key || key.length > IDEMPOTENCY_KEY_MAX_LENGTH) return validationError()
    const body = await request.clone().text() // 키 비교용 원문 (본문은 아래 readJson이 다시 읽음)
    const record = purchaseOrderIdempotency.get(key)
    if (record) {
      if (record.body !== body) {
        return errorResponse(409, 'IDEMPOTENCY_KEY_REUSED', '같은 키로 다른 요청을 보냈습니다.')
      }
      return HttpResponse.json(record.response, { status: 201 })
    }

    const parsed = createPurchaseOrderSchema.safeParse(await readJson(request))
    if (!parsed.success) return validationError()
    const invalid = checkPurchaseOrderRequest(parsed.data)
    if (invalid) return invalid

    const now = dayjs().format()
    const order: MockPurchaseOrder = {
      poNumber: `PO-${dayjs().year()}-${String(purchaseOrders.length + 1).padStart(4, '0')}`,
      vendorCode: parsed.data.vendorCode,
      warehouseCode: parsed.data.warehouseCode,
      status: parsed.data.confirm ? 'CONFIRMED' : 'DRAFT',
      expectedDate: parsed.data.expectedDate ?? null,
      note: parsed.data.memo?.trim() || null,
      createdBy: user.employeeNumber,
      createdAt: now,
      confirmedBy: parsed.data.confirm ? user.employeeNumber : null,
      confirmedAt: parsed.data.confirm ? now : null,
      receivedDate: null,
      receivedBy: null,
      receivedAt: null,
      receiveNote: null,
      canceledBy: null,
      canceledAt: null,
      cancelReason: null,
      lines: toMockLines(parsed.data.lines, now),
      updatedAt: now,
      version: 0,
    }
    purchaseOrders.push(order)
    const response = toPurchaseOrderDetail(order)
    purchaseOrderIdempotency.set(key, { body, response })
    return HttpResponse.json(response, { status: 201 })
  }),

  // 구매 주문 수정: 작성 중만, 보낸 내용으로 통째로 바뀌고 단가는 지금 단가로 다시 저장
  http.put(ENDPOINTS.purchaseOrder.update(':poNumber'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const error = checkRole(request, VIEWER_ROLES)
    if (error) return error

    const parsed = updatePurchaseOrderSchema.safeParse(await readJson(request))
    if (!parsed.success) return validationError()
    const order = findPurchaseOrder(String(params.poNumber))
    if (!order) return purchaseOrderNotFound()
    if (order.status !== 'DRAFT') return invalidStatusTransition()
    if (parsed.data.version !== order.version) return concurrentModification()
    const invalid = checkPurchaseOrderRequest(parsed.data)
    if (invalid) return invalid

    const now = dayjs().format()
    order.vendorCode = parsed.data.vendorCode
    order.warehouseCode = parsed.data.warehouseCode
    order.expectedDate = parsed.data.expectedDate ?? null
    order.note = parsed.data.memo?.trim() || null
    order.lines = toMockLines(parsed.data.lines, now)
    order.updatedAt = now
    order.version += 1
    return HttpResponse.json(toPurchaseOrderDetail(order))
  }),

  // 구매 주문 확정: 작성 중만, 저장 뒤 단가가 바뀐 품목이 있으면 409 PRICE_CHANGED (바뀐 품목 안내)
  http.post(ENDPOINTS.purchaseOrder.confirm(':poNumber'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const user = findUserByAccessToken(request)
    const error = checkRole(request, VIEWER_ROLES)
    if (error || !user) return error ?? unauthorized()

    const parsed = versionSchema.safeParse(await readJson(request))
    if (!parsed.success) return validationError()
    const order = findPurchaseOrder(String(params.poNumber))
    if (!order) return purchaseOrderNotFound()
    if (order.status !== 'DRAFT') return invalidStatusTransition()
    if (parsed.data.version !== order.version) return concurrentModification()

    // 서버와 같이 확정 시점에 공급사 → 창고 → 부품(활성, 단가) 순서로 다시 확인
    const vendor = findVendor(order.vendorCode)
    if (!vendor) return vendorNotFound()
    if (!vendor.active) return errorResponse(422, 'INACTIVE_VENDOR', '비활성 공급사입니다.')
    const invalidWarehouse = checkHqWarehouse(order.warehouseCode)
    if (invalidWarehouse) return invalidWarehouse
    for (const line of order.lines) {
      const invalidItem = checkActiveItem(line.sku)
      if (invalidItem) return invalidItem
    }
    const changed = order.lines.flatMap((line, index) => {
      const price = findItem(line.sku)?.unitPrice ?? line.unitPrice
      if (price === line.unitPrice) return []
      return [
        {
          field: `lines[${index}].unitPrice`,
          reason: `${line.sku} 단가가 ${line.unitPrice.toLocaleString()}원에서 ${price.toLocaleString()}원으로 변경되었습니다.`,
        },
      ]
    })
    if (changed.length > 0) {
      return HttpResponse.json(
        {
          code: 'PRICE_CHANGED',
          message: '단가가 변경된 품목이 있습니다. 주문을 다시 저장해 주세요.',
          traceId: crypto.randomUUID(),
          errors: changed,
        },
        { status: 409 },
      )
    }

    const now = dayjs().format()
    order.status = 'CONFIRMED'
    order.confirmedBy = user.employeeNumber
    order.confirmedAt = now
    order.updatedAt = now
    order.version += 1
    return HttpResponse.json(toPurchaseOrderDetail(order))
  }),

  // 구매 주문 입고: 입고 대기만, 모든 줄을 남은 수량 그대로 (전량 입고), 입고 일자는 오늘까지
  // 입고 창고 재고가 늘어나고 재고 변동 이력에 PO 번호로 남음
  http.post(ENDPOINTS.purchaseOrder.receive(':poNumber'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const user = findUserByAccessToken(request)
    const error = checkRole(request, VIEWER_ROLES)
    if (error || !user) return error ?? unauthorized()

    const parsed = receiveSchema.safeParse(await readJson(request))
    if (!parsed.success) return validationError()
    const order = findPurchaseOrder(String(params.poNumber))
    if (!order) return purchaseOrderNotFound()
    if (order.status !== 'CONFIRMED') return invalidStatusTransition()
    if (parsed.data.version !== order.version) return concurrentModification()
    if (dayjs(parsed.data.receivedDate).isAfter(dayjs(), 'day')) return validationError()

    const sent = new Map(parsed.data.lines.map((line) => [line.lineNo, line.quantity]))
    const isFullReceipt =
      sent.size === parsed.data.lines.length &&
      sent.size === order.lines.length &&
      order.lines.every((line) => sent.get(line.lineNo) === line.quantity - line.receivedQuantity)
    if (!isFullReceipt) {
      return errorResponse(400, 'PARTIAL_RECEIPT_NOT_SUPPORTED', '전량 입고만 지원합니다.')
    }
    const warehouse = findWarehouse(order.warehouseCode)
    if (!warehouse?.active) return errorResponse(422, 'INACTIVE_WAREHOUSE', '비활성 창고입니다.')

    const now = dayjs().format()
    const memo = parsed.data.memo?.trim() || null
    receivePurchaseOrderStock({
      poNumber: order.poNumber,
      warehouseCode: order.warehouseCode,
      lines: order.lines.map((line) => ({
        sku: line.sku,
        quantity: line.quantity - line.receivedQuantity,
      })),
      receivedDate: parsed.data.receivedDate,
      performedBy: user.employeeNumber,
      memo,
    })
    order.status = 'RECEIVED'
    order.receivedDate = parsed.data.receivedDate
    order.receivedBy = user.employeeNumber
    order.receivedAt = now
    order.receiveNote = memo
    order.lines = order.lines.map((line) => ({
      ...line,
      receivedQuantity: line.quantity,
      updatedAt: now,
    }))
    order.updatedAt = now
    order.version += 1
    return HttpResponse.json(toPurchaseOrderDetail(order))
  }),

  // 구매 주문 취소: ADMIN, HQ_MANAGER만, 작성 중과 입고 대기만, 사유 필수
  http.post(ENDPOINTS.purchaseOrder.cancel(':poNumber'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const user = findUserByAccessToken(request)
    const error = checkRole(request, MANAGER_ROLES)
    if (error || !user) return error ?? unauthorized()

    const parsed = cancelSchema.safeParse(await readJson(request))
    if (!parsed.success) return validationError()
    const order = findPurchaseOrder(String(params.poNumber))
    if (!order) return purchaseOrderNotFound()
    if (order.status !== 'DRAFT' && order.status !== 'CONFIRMED') return invalidStatusTransition()
    if (parsed.data.version !== order.version) return concurrentModification()

    const now = dayjs().format()
    order.status = 'CANCELED'
    order.canceledBy = user.employeeNumber
    order.canceledAt = now
    order.cancelReason = parsed.data.reason.trim()
    order.updatedAt = now
    order.version += 1
    return HttpResponse.json(toPurchaseOrderDetail(order))
  }),
]
