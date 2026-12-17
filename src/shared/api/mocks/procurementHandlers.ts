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

type MockPurchaseOrder = {
  poNumber: string
  vendorCode: string
  status: 'DRAFT' | 'CONFIRMED' | 'RECEIVED' | 'CANCELED'
  createdAt: string
  expectedDate: string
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

// VD-003, VD-004에 입고 대기 2건씩 (Figma), 그 외 상태는 입고 대기 수에 안 들어감
const purchaseOrders: MockPurchaseOrder[] = [
  ['PO-2026-0001', 'VD-001', 'RECEIVED', '2026-11-20'],
  ['PO-2026-0002', 'VD-002', 'DRAFT', '2026-12-28'],
  ['PO-2026-0003', 'VD-003', 'CONFIRMED', '2026-12-28'],
  ['PO-2026-0004', 'VD-004', 'CONFIRMED', '2026-12-22'],
  ['PO-2026-0005', 'VD-004', 'CONFIRMED', '2026-12-26'],
  ['PO-2026-0006', 'VD-003', 'CONFIRMED', '2026-12-30'],
  ['PO-2026-0007', 'VD-001', 'CANCELED', '2026-12-10'],
].map(([poNumber, vendorCode, status, expectedDate]) => ({
  poNumber,
  vendorCode,
  status: status as MockPurchaseOrder['status'],
  createdAt: dayjs(expectedDate).subtract(14, 'day').toISOString(),
  expectedDate,
}))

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

function toPage<T>(items: T[], params: URLSearchParams) {
  const page = Number(params.get('page') ?? 0)
  const size = Math.min(Number(params.get('size') ?? DEFAULT_PAGE_SIZE), MAX_PAGE_SIZE)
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
    return HttpResponse.json(toPage(sorted.map(toSummary), params))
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

  // 구매 주문 목록 (공급사 상세 서랍에서 쓰는 조건만): 공급사, 상태, 작성일 기간, 정렬, 페이지
  // 구매 주문 화면을 만들 때 나머지 조건(keyword, 여러 상태 등)을 채움
  http.get(ENDPOINTS.purchaseOrder.list, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const error = checkRole(request, VIEWER_ROLES)
    if (error) return error

    const params = new URL(request.url).searchParams
    const vendorCode = params.get('vendorCode')
    const statuses = params.getAll('statuses').flatMap((value) => value.split(','))
    const to = dayjs(params.get('to') ?? undefined).endOf('day')
    const from = params.get('from') ? dayjs(params.get('from')) : to.subtract(90, 'day')

    const filtered = purchaseOrders.filter(
      (order) =>
        (!vendorCode || order.vendorCode === vendorCode) &&
        (statuses.length === 0 ? order.status !== 'CANCELED' : statuses.includes(order.status)) &&
        !dayjs(order.createdAt).isBefore(from.startOf('day')) &&
        !dayjs(order.createdAt).isAfter(to),
    )
    const sorted = filtered.toSorted((a, b) => a.expectedDate.localeCompare(b.expectedDate))
    return HttpResponse.json(toPage(sorted, params))
  }),
]
