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

// 실제 서버(server-item)와 같은 요청·응답 형식으로 흉내 냄 (개발 서버 Swagger 기준)

const DEFAULT_PAGE_SIZE = 20
const MAX_PAGE_SIZE = 100 // 서버도 100을 넘으면 100으로 줄임
const SKU_PATTERN = /^[A-Z0-9]+(-[A-Z0-9]+)*$/
// 서버 입력 길이 제한 (Swagger 기준)
const KEYWORD_MAX_LENGTH = 50
const SKU_MAX_LENGTH = 50
const NAME_MAX_LENGTH = 100
const CATEGORY_MAX_LENGTH = 50
const UNIT_MAX_LENGTH = 10
const BARCODE_MAX_LENGTH = 50
const DESCRIPTION_MAX_LENGTH = 255
const SORTABLE_FIELDS = [
  'sku',
  'name',
  'category',
  'unit',
  'unitPrice',
  'safetyStock',
  'active',
  'createdAt',
  'updatedAt',
] as const
type SortableField = (typeof SORTABLE_FIELDS)[number]

const isSortableField = (value: string): value is SortableField =>
  (SORTABLE_FIELDS as readonly string[]).includes(value)

// 등록, 수정, 활성 변경 모두 본사 권한자 (서버도 ADMIN 포함)
const MANAGER_ROLES = ['ADMIN', 'HQ_MANAGER', 'HQ_STAFF']

type MockItem = {
  sku: string
  name: string
  category: string
  unit: string
  unitPrice: number
  safetyStock: number
  description: string | null
  barcode: string | null
  active: boolean
  createdAt: string
  updatedAt: string
  version: number
}

// [부품코드, 부품명, 분류, 단위, 단가, 안전재고, 활성] => Figma IM-01 목록 (활성 40, 비활성 2)
const SEED: [string, string, string, string, number, number, boolean][] = [
  ['CV-JNT-FR-01', 'CV조인트 (전륜)', '동력전달', 'EA', 88000, 8, true],
  ['GEAR-OIL-75W90-1L', '기어오일 75W-90 1L', '엔진/오일', 'EA', 9500, 15, true],
  ['DRV-SHF-RR-01', '드라이브샤프트 (후륜)', '동력전달', 'EA', 165000, 6, true],
  ['RLY-12V-30A-01', '릴레이 12V 30A', '전장', 'EA', 8500, 30, true],
  ['MIS-OIL-ATF-4L', '미션오일 ATF 4L', '엔진/오일', 'EA', 32000, 18, true],
  ['BAT-12V-60', '배터리 12V 60Ah', '전장', 'EA', 95000, 15, true],
  ['BAT-12V-80', '배터리 12V 80Ah', '전장', 'EA', 115000, 12, true],
  ['BRK-DSC-FR-001', '브레이크 디스크 (전륜)', '제동', 'EA', 68000, 10, true],
  ['BRK-DSC-RR-001', '브레이크 디스크 (후륜)', '제동', 'EA', 58000, 10, true],
  ['BRK-FLU-DOT4-1L', '브레이크 액 DOT4 1L', '제동', 'EA', 6500, 35, true],
  ['BRK-CAL-FR-001', '브레이크 캘리퍼 (전륜)', '제동', 'EA', 145000, 6, true],
  ['BRK-PAD-FR-001', '브레이크 패드 (전륜)', '제동', 'SET', 38500, 25, true],
  ['BRK-PAD-RR-001', '브레이크 패드 (후륜)', '제동', 'SET', 35000, 25, true],
  ['O2-SNS-UP-01', '산소센서 (상류)', '전장', 'EA', 68000, 15, true],
  ['SHK-ABS-FR-11', '쇼크업소버 (전륜)', '현가·조향', 'EA', 82000, 12, true],
  ['SHK-ABS-RR-11', '쇼크업소버 (후륜)', '현가·조향', 'EA', 78000, 12, true],
  ['STB-LNK-FR-01', '스태빌라이저 링크 (전륜)', '현가·조향', 'EA', 18500, 18, true],
  ['SPK-PLG-PLT-04', '스파크플러그 백금 4P', '점화', 'SET', 22000, 15, true],
  ['SPK-PLG-IRD-04', '스파크플러그 이리듐 4P', '점화', 'SET', 28000, 20, true],
  ['SPR-COL-FR-01', '스프링 (전륜)', '현가·조향', 'EA', 45000, 10, true],
  ['AIR-FLT-001', '에어필터', '엔진/필터', 'EA', 12000, 30, true],
  ['AIR-FLT-002', '에어필터 (대형)', '엔진/필터', 'EA', 15000, 20, true],
  ['ENG-OIL-5W30-1L', '엔진오일 5W-30 1L', '엔진/오일', 'EA', 8500, 50, true],
  ['ENG-OIL-5W30-4L', '엔진오일 5W-30 4L', '엔진/오일', 'EA', 31000, 30, true],
  ['OIL-FLT-001', '오일필터', '엔진/필터', 'EA', 7500, 40, true],
  ['CBN-FLT-001', '에어컨 필터', '외장·기타', 'EA', 11000, 30, true],
  ['WPR-BLD-24', '와이퍼 블레이드 24인치', '외장·기타', 'EA', 13000, 25, true],
  ['WPR-BLD-18', '와이퍼 블레이드 18인치', '외장·기타', 'EA', 11000, 25, true],
  ['WSH-FLU-2L', '워셔액 2L', '외장·기타', 'EA', 3500, 60, true],
  ['HLP-BLB-H7', '전조등 전구 H7', '전장', 'EA', 9000, 40, true],
  ['IGN-COL-01', '점화코일', '점화', 'EA', 42000, 12, true],
  ['TIE-ROD-END-01', '타이로드 엔드', '현가·조향', 'EA', 26000, 10, true],
  ['TMB-BLT-01', '타이밍벨트', '동력전달', 'EA', 54000, 8, true],
  ['CLT-DSC-01', '클러치 디스크', '동력전달', 'EA', 98000, 6, true],
  ['CLT-PRS-01', '클러치 압력판', '동력전달', 'EA', 112000, 5, true],
  ['ALT-12V-90A', '알터네이터 12V 90A', '전장', 'EA', 185000, 4, true],
  ['STR-MTR-01', '스타터 모터', '전장', 'EA', 165000, 4, true],
  ['CLN-ANT-4L', '부동액 4L', '엔진/오일', 'EA', 18000, 20, true],
  ['BRK-SHO-RR-01', '브레이크 슈 (후륜)', '제동', 'SET', 29000, 12, true],
  ['BAL-JNT-01', '볼조인트', '현가·조향', 'EA', 24000, 10, true],
  ['ENG-OIL-15W40-4L', '엔진오일 15W-40 4L', '엔진/오일', 'EA', 26000, 0, false],
  ['WPR-BLD-22', '와이퍼 블레이드 22인치', '외장·기타', 'EA', 11000, 0, false],
]

// 등록일: 앞 부품일수록 먼저 등록한 것으로 (하루씩 차이)
const items: MockItem[] = SEED.map(
  ([sku, name, category, unit, unitPrice, safetyStock, active], index) => {
    const createdAt = dayjs('2026-11-01T10:00:00+09:00').add(index, 'day').format()
    return {
      sku,
      name,
      category,
      unit,
      unitPrice,
      safetyStock,
      description: null,
      // 바코드가 있는 부품: 수정할 때 바코드가 지워지지 않는지 확인용
      barcode: sku === 'ENG-OIL-5W30-1L' ? '8801234567890' : null,
      active,
      createdAt,
      updatedAt: createdAt,
      version: 0,
    }
  },
)

const nameRule = z.string().trim().min(1).max(NAME_MAX_LENGTH)
const categoryRule = z.string().trim().min(1).max(CATEGORY_MAX_LENGTH)
const priceRule = z.number().int().min(0)
const optionalText = (max: number) => z.string().max(max).optional().nullable()

const createItemSchema = z.object({
  sku: z.string().max(SKU_MAX_LENGTH).regex(SKU_PATTERN),
  name: nameRule,
  category: categoryRule,
  unit: z.string().trim().min(1).max(UNIT_MAX_LENGTH),
  unitPrice: priceRule,
  safetyStock: priceRule,
  barcode: optionalText(BARCODE_MAX_LENGTH),
  description: optionalText(DESCRIPTION_MAX_LENGTH),
})

const updateItemSchema = z.object({
  name: nameRule,
  category: categoryRule,
  unitPrice: priceRule,
  safetyStock: priceRule,
  barcode: optionalText(BARCODE_MAX_LENGTH),
  description: optionalText(DESCRIPTION_MAX_LENGTH),
  version: z.number().int(),
})

const changeActiveSchema = z.object({
  active: z.boolean(),
  version: z.number().int(),
})

const now = () => dayjs().format()

// 빈 문자열, 공백은 미입력 => null (서버 설명 그대로)
const toNullable = (value: string | null | undefined) => value?.trim() || null

// 재고 mock도 부품 이름, 단위, 활성 여부를 여기서 찾음 (서버도 재고 응답에 부품 정보를 붙임)
export const findItem = (sku: string) => items.find((item) => item.sku === sku)

const notFound = () => errorResponse(404, 'ITEM_NOT_FOUND', '부품을 찾을 수 없습니다.')
const concurrentModification = () =>
  errorResponse(409, 'CONCURRENT_MODIFICATION', '다른 사용자가 먼저 수정했습니다.')

// 조회: 로그인만 하면 됨
function checkLogin(request: Request) {
  return findUserByAccessToken(request) ? undefined : unauthorized()
}

// 등록, 수정, 활성 변경: 본사 권한자만
function checkManager(request: Request) {
  const user = findUserByAccessToken(request)
  if (!user) return unauthorized()
  if (!MANAGER_ROLES.includes(user.role)) {
    return errorResponse(403, 'FORBIDDEN', '접근 권한이 없습니다.')
  }
  return undefined
}

const isDuplicateBarcode = (barcode: string | null, sku?: string) =>
  !!barcode && items.some((item) => item.barcode === barcode && item.sku !== sku)

export const itemHandlers = [
  // 부품 목록: 검색어(부품코드, 부품명), 분류, 활성 여부로 거른 뒤 정렬 + 페이지
  http.get(ENDPOINTS.item.list, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const error = checkLogin(request)
    if (error) return error

    const params = new URL(request.url).searchParams
    // 길이는 원래 글자로 검사 => 소문자로 바꾸면 길어지는 글자(İ 등)도 있음
    const rawKeyword = params.get('keyword')?.trim() ?? ''
    if (rawKeyword.length > KEYWORD_MAX_LENGTH) return validationError()
    const keyword = rawKeyword.toLowerCase()
    const category = params.get('category')
    const active = params.get('active')
    const page = Number(params.get('page') ?? 0)
    const size = Math.min(Number(params.get('size') ?? DEFAULT_PAGE_SIZE), MAX_PAGE_SIZE)
    const [field, direction] = (params.get('sort') ?? 'sku,asc').split(',')
    if (!isSortableField(field)) return validationError()
    const sign = direction?.toLowerCase() === 'desc' ? -1 : 1

    const filtered = items.filter(
      (item) =>
        (!keyword ||
          item.sku.toLowerCase().includes(keyword) ||
          item.name.toLowerCase().includes(keyword)) &&
        (!category || item.category === category) &&
        (active === null || String(item.active) === active),
    )
    // 값이 같으면 등록 순서 그대로 (toSorted는 순서를 유지함) => 서버와 같음
    const sorted = filtered.toSorted(
      (a, b) => sign * String(a[field]).localeCompare(String(b[field]), 'ko', { numeric: true }),
    )

    return HttpResponse.json({
      content: sorted.slice(page * size, (page + 1) * size),
      page,
      size,
      totalElements: filtered.length,
      totalPages: Math.ceil(filtered.length / size),
    })
  }),

  // 부품 등록: 활성 상태, version 0으로 생성
  http.post(ENDPOINTS.item.create, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const error = checkManager(request)
    if (error) return error

    const parsed = createItemSchema.safeParse(await request.json())
    if (!parsed.success) return validationError()
    const body = parsed.data

    if (findItem(body.sku)) {
      return errorResponse(409, 'DUPLICATE_SKU', '이미 등록된 부품코드입니다.')
    }
    const barcode = toNullable(body.barcode)
    if (isDuplicateBarcode(barcode)) {
      return errorResponse(409, 'DUPLICATE_BARCODE', '이미 등록된 바코드입니다.')
    }

    const createdAt = now()
    const item: MockItem = {
      ...body,
      name: body.name.trim(),
      category: body.category.trim(),
      barcode,
      description: toNullable(body.description),
      active: true,
      createdAt,
      updatedAt: createdAt,
      version: 0,
    }
    items.push(item)
    return HttpResponse.json(item, { status: 201 })
  }),

  http.get(ENDPOINTS.item.detail(':sku'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const error = checkLogin(request)
    if (error) return error

    const item = findItem(String(params.sku))
    return item ? HttpResponse.json(item) : notFound()
  }),

  // 부품 수정: 보낸 값으로 전체 교체 (바코드, 설명을 비우면 삭제), version이 다르면 409
  http.patch(ENDPOINTS.item.update(':sku'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const error = checkManager(request)
    if (error) return error

    const item = findItem(String(params.sku))
    if (!item) return notFound()

    const parsed = updateItemSchema.safeParse(await request.json())
    if (!parsed.success) return validationError()
    const { version, ...body } = parsed.data
    if (version !== item.version) return concurrentModification()

    const barcode = toNullable(body.barcode)
    if (isDuplicateBarcode(barcode, item.sku)) {
      return errorResponse(409, 'DUPLICATE_BARCODE', '이미 등록된 바코드입니다.')
    }

    Object.assign(item, {
      ...body,
      name: body.name.trim(),
      category: body.category.trim(),
      barcode,
      description: toNullable(body.description),
      updatedAt: now(),
      version: item.version + 1,
    })
    return HttpResponse.json(item)
  }),

  // 활성 변경: 같은 상태면 변경 없이 현재 정보 (version 그대로)
  http.patch(ENDPOINTS.item.active(':sku'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const error = checkManager(request)
    if (error) return error

    const item = findItem(String(params.sku))
    if (!item) return notFound()

    const parsed = changeActiveSchema.safeParse(await request.json())
    if (!parsed.success) return validationError()
    if (parsed.data.version !== item.version) return concurrentModification()
    if (parsed.data.active === item.active) return HttpResponse.json(item)

    Object.assign(item, { active: parsed.data.active, updatedAt: now(), version: item.version + 1 })
    return HttpResponse.json(item)
  }),
]
