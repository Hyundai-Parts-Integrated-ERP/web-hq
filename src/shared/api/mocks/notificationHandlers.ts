import dayjs from 'dayjs'
import { delay, http, HttpResponse } from 'msw'
import { ENDPOINTS } from '../endpoints'
import {
  errorResponse,
  findUserByAccessToken,
  MOCK_DELAY_MS,
  unauthorized,
  validationError,
} from './handlers'

// 실제 서버(server-notification)의 내 알림 API와 같은 형식으로 흉내 냄 (개발 서버 Swagger 기준)
// 알림 발행(internal)은 서버끼리만 써서 흉내 내지 않음 => 예시 알림을 사용자마다 미리 만들어 둠
const DEFAULT_PAGE_SIZE = 20
const MAX_PAGE_SIZE = 100

type MockNotification = {
  id: number
  type: string
  priority: 'NORMAL' | 'HIGH' | 'URGENT'
  title: string
  body: string
  sourceType: 'PO' | 'SALES_ORDER' | 'STOCK'
  sourceNo: string | null
  sourceId: number | null
  channels: string[]
  readAt: string | null
  createdAt: string
}

// [종류, 중요도, 제목, 내용, 출처, 번호, 몇 분 전, 읽음 여부]
type Seed = [
  string,
  MockNotification['priority'],
  string,
  string,
  MockNotification['sourceType'],
  string | null,
  number,
  boolean,
]

const HQ_SEEDS: Seed[] = [
  [
    'SO_REQUESTED',
    'URGENT',
    '지점 발주 요청',
    'SO-2026-0014 부산 광안리지점이 배터리 12V 80Ah 500개를 요청했습니다.',
    'SALES_ORDER',
    'SO-2026-0014',
    3,
    false,
  ],
  [
    'SO_REQUESTED',
    'NORMAL',
    '지점 발주 요청',
    'SO-2026-0013 서울 강남지점이 릴레이 12V 30A 외 1건을 요청했습니다.',
    'SALES_ORDER',
    'SO-2026-0013',
    25,
    false,
  ],
  [
    'PO_APPROVED',
    'NORMAL',
    '구매 주문 확정',
    'PO-2026-0021이 확정되었습니다. 입고 예정일은 12-26입니다.',
    'PO',
    'PO-2026-0021',
    50,
    false,
  ],
  [
    'STOCK_LOW',
    'URGENT',
    '재고 부족',
    '대전 창고 브레이크 패드 (전륜) 재고가 없습니다.',
    'STOCK',
    'BRK-PAD-FR-001',
    60 * 3,
    false,
  ],
  [
    'SO_RECEIVED_WITH_DISCREPANCY',
    'NORMAL',
    '수량 차이 입고',
    'SO-2026-0011 대구 동성로지점이 와이퍼 블레이드 24인치를 1개 적게 받았습니다. 사유: 누락',
    'SALES_ORDER',
    'SO-2026-0011',
    60 * 5,
    true,
  ],
  [
    'STOCK_LOW',
    'HIGH',
    '재고 부족',
    '서울 창고 에어필터 재고가 안전재고보다 적습니다.',
    'STOCK',
    'AIR-FLT-001',
    90,
    false,
  ],
  [
    'SO_RECEIVED_WITH_DISCREPANCY',
    'HIGH',
    '수량 차이 입고',
    'SO-2026-0002 부산 광안리지점이 브레이크 패드 (전륜)를 2개 적게 받았습니다. 사유: 파손',
    'SALES_ORDER',
    'SO-2026-0002',
    60 * 20,
    true,
  ],
  [
    'PO_APPROVED',
    'NORMAL',
    '구매 주문 확정',
    'PO-2026-0008이 확정되었습니다.',
    'PO',
    'PO-2026-0008',
    60 * 30,
    true,
  ],
  [
    'SO_REQUESTED',
    'HIGH',
    '지점 발주 요청',
    'SO-2026-0012 광주 상무지점이 엔진오일 15W-40 4L 외 2건을 요청했습니다.',
    'SALES_ORDER',
    'SO-2026-0012',
    60 * 33,
    false,
  ],
  // 번호가 없는 이전 알림 => 누르면 읽음만
  [
    'STOCK_LOW',
    'NORMAL',
    '재고 부족',
    '부산 창고 워셔액 2L 재고가 안전재고보다 적습니다.',
    'STOCK',
    null,
    60 * 24 * 3,
    true,
  ],
]

// 더 보기를 확인할 수 있게 오래된 알림을 더 붙임 (20건 넘게)
const OLD_SEEDS: Seed[] = Array.from({ length: 18 }, (_, index) => [
  'PO_APPROVED',
  'NORMAL',
  '구매 주문 확정',
  `PO-2026-${String(index + 1).padStart(4, '0')}이 확정되었습니다.`,
  'PO',
  `PO-2026-${String(index + 1).padStart(4, '0')}`,
  60 * 24 * (5 + index),
  true,
])

const BRANCH_SEEDS: Seed[] = [
  [
    'SO_SHIPPED',
    'NORMAL',
    '발주 승인',
    'SO-2026-0007이 승인되었습니다. 도착하면 입고 확인을 해 주세요.',
    'SALES_ORDER',
    'SO-2026-0007',
    40,
    false,
  ],
  [
    'STOCK_LOW',
    'URGENT',
    '재고 부족',
    '서울 강남지점 브레이크 패드 (전륜) 재고가 없습니다.',
    'STOCK',
    'BRK-PAD-FR-001',
    60 * 2,
    false,
  ],
  [
    'SO_SHIPPED',
    'NORMAL',
    '발주 승인',
    'SO-2026-0005가 승인되었습니다. 도착하면 입고 확인을 해 주세요.',
    'SALES_ORDER',
    'SO-2026-0005',
    60 * 28,
    true,
  ],
  [
    'STOCK_LOW',
    'NORMAL',
    '재고 부족',
    '서울 강남지점 스파크플러그 이리듐 4P 재고가 안전재고보다 적습니다.',
    'STOCK',
    'SPK-PLG-IRD-04',
    60 * 24 * 4,
    true,
  ],
  [
    'STOCK_LOW',
    'HIGH',
    '재고 부족',
    '서울 강남지점 엔진오일 5W-30 1L 재고가 안전재고보다 적습니다.',
    'STOCK',
    'ENG-OIL-5W30-1L',
    60 * 5,
    true,
  ],
]

let nextId = 1
const toNotification = ([
  type,
  priority,
  title,
  body,
  sourceType,
  sourceNo,
  minutesAgo,
  isRead,
]: Seed): MockNotification => {
  const createdAt = dayjs().subtract(minutesAgo, 'minute')
  return {
    id: nextId++,
    type,
    priority,
    title,
    body,
    sourceType,
    sourceNo,
    sourceId: null,
    channels: ['INAPP'],
    readAt: isRead ? createdAt.add(5, 'minute').format() : null,
    createdAt: createdAt.format(),
  }
}

// 사번마다 처음 조회할 때 예시 알림을 만듦 (새로고침 전까지 읽음 상태 유지)
const byEmployee = new Map<string, MockNotification[]>()
function myNotifications(employeeNumber: string, isHq: boolean) {
  const existing = byEmployee.get(employeeNumber)
  if (existing) return existing
  const created = (isHq ? [...HQ_SEEDS, ...OLD_SEEDS] : BRANCH_SEEDS).map(toNotification)
  byEmployee.set(employeeNumber, created)
  return created
}

const toItem = (notification: MockNotification) => ({
  ...notification,
  read: notification.readAt !== null,
})

function currentList(request: Request) {
  const user = findUserByAccessToken(request)
  if (!user) return undefined
  return myNotifications(user.employeeNumber, user.tenancyType === 'HQ')
}

export const notificationHandlers = [
  // 내 알림: 최신순, page(0부터), size(1~100)
  http.get(ENDPOINTS.notification.list, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const list = currentList(request)
    if (!list) return unauthorized()
    const params = new URL(request.url).searchParams
    const page = Number(params.get('page') ?? 0)
    const size = Number(params.get('size') ?? DEFAULT_PAGE_SIZE)
    if (
      !Number.isInteger(page) ||
      page < 0 ||
      !Number.isInteger(size) ||
      size < 1 ||
      size > MAX_PAGE_SIZE
    ) {
      return validationError()
    }
    const sorted = list.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id)
    return HttpResponse.json({
      content: sorted.slice(page * size, (page + 1) * size).map(toItem),
      page,
      size,
      totalElements: sorted.length,
      totalPages: Math.ceil(sorted.length / size),
    })
  }),

  // 안 읽은 수
  http.get(ENDPOINTS.notification.unreadCount, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const list = currentList(request)
    if (!list) return unauthorized()
    return HttpResponse.json({ unreadCount: list.filter((item) => item.readAt === null).length })
  }),

  // 모두 읽음: 이미 읽은 알림의 읽은 시각은 그대로
  http.patch(ENDPOINTS.notification.readAll, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const list = currentList(request)
    if (!list) return unauthorized()
    const unread = list.filter((item) => item.readAt === null)
    const now = dayjs().format()
    for (const item of unread) item.readAt = now
    return HttpResponse.json({ updatedCount: unread.length })
  }),

  // 한 건 읽음: 다른 사람 알림이면 404
  http.patch(ENDPOINTS.notification.read(':id'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const list = currentList(request)
    if (!list) return unauthorized()
    const item = list.find((notification) => notification.id === Number(params.id))
    if (!item) return errorResponse(404, 'NOTIFICATION_NOT_FOUND', '알림을 찾을 수 없습니다.')
    item.readAt ??= dayjs().format()
    return HttpResponse.json(toItem(item))
  }),
]
