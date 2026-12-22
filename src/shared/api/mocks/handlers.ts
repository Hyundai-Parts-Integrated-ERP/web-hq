import dayjs from 'dayjs'
import { delay, http, HttpResponse } from 'msw'
import { z } from 'zod'
import { ENDPOINTS } from '../endpoints'
import manAvatar from './avatars/man.webp'
import man2Avatar from './avatars/man2.webp'
import personAvatar from './avatars/person.webp'
import womanAvatar from './avatars/woman.webp'
import woman2Avatar from './avatars/woman2.webp'

// 실제 서버(server-user)와 같은 요청·응답 형식으로 흉내 냄

export const MOCK_DELAY_MS = 500
const ACCESS_TOKEN_EXPIRES_IN_SEC = 1800
const REFRESH_TOKEN_EXPIRES_IN_SEC = 1_209_600
const PASSWORD_MIN_LENGTH = 8
const PASSWORD_MAX_LENGTH = 64
const DEFAULT_ACTIVITY_SIZE = 5
const DEFAULT_ADMIN_PAGE_SIZE = 10
// 서버와 같은 정렬 가능 항목
const SORTABLE_FIELDS = [
  'employeeNumber',
  'name',
  'role',
  'status',
  'createdAt',
  'lastLoginAt',
] as const
type SortableField = (typeof SORTABLE_FIELDS)[number]

const isSortableField = (value: string): value is SortableField =>
  (SORTABLE_FIELDS as readonly string[]).includes(value)

const ACCESS_TOKEN_PREFIX = 'mock-access-'
const REFRESH_TOKEN_PREFIX = 'mock-refresh-'
const REFRESH_TOKEN_COOKIE = 'refreshToken'

type MockUser = {
  employeeNumber: string
  name: string
  role: 'ADMIN' | 'HQ_MANAGER' | 'HQ_STAFF' | 'BRANCH_MANAGER' | 'BRANCH_STAFF'
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED'
  workContext: 'DESK' | 'MOBILE' | null
  tenancyType: 'HQ' | 'BRANCH'
  tenancyCode: string
  tenancyName: string
  password: string
  passwordChangeRequired: boolean
  email: string
  position: string | null
  createdAt: string
  lastLoginAt: string | null
  passwordChangedAt: string | null
  profileImageUrl: string | null
}

const HQ = { tenancyType: 'HQ', tenancyCode: 'HQ', tenancyName: '본사' } as const
const GANGNAM = {
  tenancyType: 'BRANCH',
  tenancyCode: 'WH-BR-001',
  tenancyName: '서울 강남지점',
} as const
const GWANGALLI = {
  tenancyType: 'BRANCH',
  tenancyCode: 'WH-BR-002',
  tenancyName: '부산 광안리지점',
} as const
const SANGMU = {
  tenancyType: 'BRANCH',
  tenancyCode: 'WH-BR-003',
  tenancyName: '광주 상무지점',
} as const

// 테스트 계정 (Figma 사번 형식) => 새로고침하면 처음 상태로 돌아감
const users: MockUser[] = [
  // 관리자: DB에 미리 등록, 비밀번호 변경 불필요
  {
    employeeNumber: 'ADMIN',
    name: '관리자',
    role: 'ADMIN',
    status: 'ACTIVE',
    workContext: 'DESK',
    ...HQ,
    password: 'Admin1234!',
    passwordChangeRequired: false,
    email: 'admin@allright.com',
    position: null,
    createdAt: '2026-01-01T09:00:00',
    lastLoginAt: '2026-05-27T09:00:00',
    passwordChangedAt: '2026-01-01T09:00:00',
    profileImageUrl: womanAvatar,
  },
  {
    employeeNumber: 'HQ001',
    name: '김영희',
    role: 'HQ_MANAGER',
    status: 'ACTIVE',
    workContext: 'DESK',
    ...HQ,
    password: 'Password1!',
    passwordChangeRequired: false,
    email: 'hq001@allright.com',
    position: '과장',
    createdAt: '2026-02-02T09:00:00',
    lastLoginAt: '2026-05-26T18:20:00',
    passwordChangedAt: '2026-02-02T09:30:00',
    profileImageUrl: womanAvatar,
  },
  {
    employeeNumber: 'HQ002',
    name: '박철수',
    role: 'HQ_STAFF',
    status: 'ACTIVE',
    workContext: 'DESK',
    ...HQ,
    password: 'Password1!',
    passwordChangeRequired: false,
    email: 'hq002@allright.com',
    position: '사원',
    createdAt: '2026-03-03T09:00:00',
    lastLoginAt: '2026-05-25T08:45:00',
    passwordChangedAt: '2026-03-03T09:10:00',
    profileImageUrl: personAvatar,
  },
  {
    employeeNumber: 'BR001',
    name: '이상철',
    role: 'BRANCH_MANAGER',
    status: 'ACTIVE',
    workContext: 'DESK',
    ...GANGNAM,
    password: 'Password1!',
    passwordChangeRequired: false,
    email: 'br001@allright.com',
    position: '지점장',
    createdAt: '2026-02-10T09:00:00',
    lastLoginAt: '2026-05-24T10:00:00',
    passwordChangedAt: '2026-02-10T09:20:00',
    profileImageUrl: manAvatar,
  },
  // 첫 로그인: 임시 비밀번호로 로그인하면 비밀번호 변경 화면으로 가야 함
  {
    employeeNumber: 'BR003',
    name: '한미영',
    role: 'BRANCH_STAFF',
    status: 'PENDING',
    workContext: 'DESK',
    ...GANGNAM,
    password: 'Temp1234!',
    passwordChangeRequired: true,
    email: 'br003@allright.com',
    position: '사원',
    createdAt: '2026-05-20T09:00:00',
    lastLoginAt: null,
    passwordChangedAt: null,
    profileImageUrl: woman2Avatar,
  },
  // 정지 계정: 로그인 시 ACCOUNT_SUSPENDED
  {
    employeeNumber: 'BR004',
    name: '최준호',
    role: 'BRANCH_STAFF',
    status: 'SUSPENDED',
    workContext: 'DESK',
    ...GANGNAM,
    password: 'Password1!',
    passwordChangeRequired: false,
    email: 'br004@allright.com',
    position: '사원',
    createdAt: '2026-01-15T09:00:00',
    lastLoginAt: '2026-03-01T09:00:00',
    passwordChangedAt: '2026-01-15T09:30:00',
    profileImageUrl: man2Avatar,
  },
  // 사용자 관리 목록용 (다른 지점, 페이지 확인)
  {
    employeeNumber: 'BR002',
    name: '정민수',
    role: 'BRANCH_STAFF',
    status: 'ACTIVE',
    workContext: 'MOBILE',
    ...GANGNAM,
    password: 'Password1!',
    passwordChangeRequired: false,
    email: 'br002@allright.com',
    position: '정비사',
    createdAt: '2026-04-10T09:00:00',
    lastLoginAt: '2026-05-26T08:40:00',
    passwordChangedAt: '2026-04-10T09:20:00',
    profileImageUrl: personAvatar,
  },
  {
    employeeNumber: 'BR005',
    name: '윤서연',
    role: 'BRANCH_MANAGER',
    status: 'ACTIVE',
    workContext: 'MOBILE',
    ...GWANGALLI,
    password: 'Password1!',
    passwordChangeRequired: false,
    email: 'br005@allright.com',
    position: '점장',
    createdAt: '2026-03-15T09:00:00',
    lastLoginAt: '2026-05-27T07:50:00',
    passwordChangedAt: '2026-03-15T09:10:00',
    profileImageUrl: womanAvatar,
  },
  {
    employeeNumber: 'BR006',
    name: '오지훈',
    role: 'BRANCH_STAFF',
    status: 'ACTIVE',
    workContext: 'MOBILE',
    ...SANGMU,
    password: 'Password1!',
    passwordChangeRequired: false,
    email: 'br006@allright.com',
    position: '주임',
    createdAt: '2026-04-01T09:00:00',
    lastLoginAt: '2026-05-25T13:10:00',
    passwordChangedAt: '2026-04-01T09:30:00',
    profileImageUrl: manAvatar,
  },
]

const loginSchema = z.object({
  employeeNumber: z.string().min(1),
  password: z.string().min(1),
})

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
})

// 첫 로그인 비밀번호 변경: 토큰이 없어서 사번을 같이 받음
const initialPasswordSchema = changePasswordSchema.extend({
  employeeNumber: z.string().min(1),
})

// 서버와 같음: PENDING은 보낼 수 없음
// 서버 CreateUserRequest와 같은 검사
const createUserSchema = z.object({
  employeeNumber: z
    .string()
    .trim()
    .min(1)
    .max(10)
    .regex(/^[A-Z0-9]+$/),
  name: z.string().trim().min(1).max(10),
  email: z.string().trim().max(50).pipe(z.email()),
  role: z.enum(['ADMIN', 'HQ_MANAGER', 'HQ_STAFF', 'BRANCH_MANAGER', 'BRANCH_STAFF']),
  tenancyCode: z.string().min(1).max(30),
  tenancyName: z.string().max(50).optional(),
  position: z.string().max(20).optional(),
  workContext: z.enum(['DESK', 'MOBILE']),
})

// 정보 수정: 사번 없이 모든 항목을 함께 보냄 (서버 AdminUserUpdateRequest)
const updateUserSchema = createUserSchema.omit({ employeeNumber: true })

const changeUserStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'SUSPENDED']),
})

const TEMPORARY_PASSWORD_LENGTH = 12
// 헷갈리는 글자(0, O, 1, l, I)를 빼서 전달할 때 잘못 읽지 않게 함
const TEMPORARY_PASSWORD_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%'

function createTemporaryPassword() {
  const values = crypto.getRandomValues(new Uint32Array(TEMPORARY_PASSWORD_LENGTH))
  return Array.from(
    values,
    (value) => TEMPORARY_PASSWORD_CHARS[value % TEMPORARY_PASSWORD_CHARS.length],
  ).join('')
}

/** 서버 ErrorResponse 형식: { code, message, traceId, errors? } */
export function errorResponse(status: number, code: string, message: string) {
  return HttpResponse.json({ code, message, traceId: crypto.randomUUID() }, { status })
}

export const validationError = () =>
  errorResponse(400, 'VALIDATION_ERROR', '입력값을 확인해 주세요.')

function findUser(employeeNumber: string) {
  return users.find((user) => user.employeeNumber === employeeNumber)
}

/** Authorization: Bearer 토큰으로 사용자 찾기 (게이트웨이 인증 흉내) */
export function findUserByAccessToken(request: Request) {
  const header = request.headers.get('Authorization') ?? ''
  const employeeNumber = header.replace(`Bearer ${ACCESS_TOKEN_PREFIX}`, '')
  return findUser(employeeNumber)
}

// 게이트웨이 인증 실패: 본문 없는 401
export const unauthorized = () => new HttpResponse(null, { status: 401 })

// 웹은 refresh token을 본문이 아니라 쿠키로 받음 (실제 서버는 HttpOnly 쿠키)
// MSW는 브라우저 안에서 동작해서 HttpOnly를 흉내 낼 수 없으므로 일반 쿠키로 대체
function issueAccessToken(employeeNumber: string) {
  return {
    accessToken: `${ACCESS_TOKEN_PREFIX}${employeeNumber}`,
    tokenType: 'Bearer',
    expiresIn: ACCESS_TOKEN_EXPIRES_IN_SEC,
  }
}

function refreshCookie(employeeNumber: string) {
  return `${REFRESH_TOKEN_COOKIE}=${REFRESH_TOKEN_PREFIX}${employeeNumber}; Path=/; Max-Age=${REFRESH_TOKEN_EXPIRES_IN_SEC}; SameSite=Lax`
}

const expiredRefreshCookie = `${REFRESH_TOKEN_COOKIE}=; Path=/; Max-Age=0`

function toUserResponse(user: MockUser) {
  return {
    employeeNumber: user.employeeNumber,
    name: user.name,
    role: user.role,
    tenancyType: user.tenancyType,
    tenancyCode: user.tenancyCode,
    tenancyName: user.tenancyName,
    status: user.status,
    profileImageUrl: user.profileImageUrl,
  }
}

// 내 정보 조회 응답 (서버 MyInfoResponse)
function toMyInfoResponse(user: MockUser) {
  return {
    ...toUserResponse(user),
    email: user.email,
    position: user.position,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
    passwordChangedAt: user.passwordChangedAt,
    workContext: user.workContext,
  }
}

// 서버 OffsetDateTime 형식 (시간대 포함, 예: 2026-12-09T15:30:00+09:00)
const now = () => dayjs().format()

// 내 활동 목업 (server-user #96 형식). 지금 시각 기준으로 거꾸로 계산해서 언제 열어도 최근 기록처럼 보임
// 본사는 PO·SO, 지점은 자기 지점 SO만 (서버와 같음)
// 번호는 목업에 있는 주문이고, 지점은 그 지점이 받는 주문만 => 상세 목업의 지점 제한과 같아서 누르면 상세가 열림
// 처리 종류도 역할에 맞춤: 본사는 승인·거절, 지점은 요청·취소·입고 확인
type MockActivitySeed = [
  orderNumber: string,
  action: string,
  daysAgo: number,
  hour: number,
  minute: number,
]

const HQ_SALES_ACTIVITIES: MockActivitySeed[] = [
  ['SO-2026-0007', 'APPROVED', 0, 10, 5],
  ['SO-2026-0009', 'REJECTED', 1, 11, 0],
  ['SO-2026-0006', 'APPROVED', 2, 15, 50],
]

const HQ_PURCHASE_ACTIVITIES: MockActivitySeed[] = [
  ['PO-2026-0009', 'CREATED', 0, 14, 30],
  ['PO-2026-0006', 'CONFIRMED', 1, 16, 12],
]

// 창고 코드(지점) => 그 지점 주문
const BRANCH_SALES_ACTIVITIES: Record<string, MockActivitySeed[]> = {
  'WH-BR-001': [
    ['SO-2026-0013', 'REQUESTED', 0, 10, 5],
    ['SO-2026-0004', 'CANCELED', 1, 11, 0],
    ['SO-2026-0015', 'RECEIVED', 2, 15, 50],
  ],
  'WH-BR-002': [
    ['SO-2026-0014', 'REQUESTED', 0, 9, 40],
    ['SO-2026-0011', 'REQUESTED', 1, 13, 20],
    ['SO-2026-0005', 'RECEIVED', 3, 16, 0],
  ],
  'WH-BR-003': [
    ['SO-2026-0012', 'REQUESTED', 0, 11, 15],
    ['SO-2026-0006', 'REQUESTED', 2, 10, 30],
    ['SO-2026-0003', 'REQUESTED', 4, 14, 0],
  ],
}

function toActivities(user: MockUser) {
  const toActivity =
    (orderType: 'PO' | 'SO') =>
    ([orderNumber, action, daysAgo, hour, minute]: MockActivitySeed) => ({
      orderType,
      orderNumber,
      action,
      occurredAt: dayjs().subtract(daysAgo, 'day').hour(hour).minute(minute).second(0).format(),
    })

  if (user.tenancyType === 'BRANCH') {
    return (BRANCH_SALES_ACTIVITIES[user.tenancyCode] ?? []).map(toActivity('SO'))
  }
  // 서버처럼 최신순
  return [
    ...HQ_PURCHASE_ACTIVITIES.map(toActivity('PO')),
    ...HQ_SALES_ACTIVITIES.map(toActivity('SO')),
  ].sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
}

//관리자 API: 로그인 했고 ADMIN이어야 함
function findAdmin(request: Request) {
  const user = findUserByAccessToken(request)
  if (!user) return { error: unauthorized() }
  if (user.role !== 'ADMIN') {
    return { error: errorResponse(403, 'FORBIDDEN', '접근 권한이 없습니다.') }
  }
  return { admin: user }
}

function toAdminUserSummary(user: MockUser) {
  return {
    employeeNumber: user.employeeNumber,
    name: user.name,
    email: user.email,
    role: user.role,
    tenancyType: user.tenancyType,
    tenancyCode: user.tenancyCode,
    tenancyName: user.tenancyName,
    position: user.position,
    workContext: user.workContext,
    status: user.status,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
  }
}

function toAdminUserDetail(user: MockUser) {
  return {
    ...toAdminUserSummary(user),
    updatedAt: user.createdAt,
    passwordChangedAt: user.passwordChangedAt,
  }
}

export const handlers = [
  http.post(ENDPOINTS.auth.login, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const body = loginSchema.safeParse(await request.json())
    if (!body.success) return validationError()

    const user = findUser(body.data.employeeNumber)
    const isPasswordValid = user?.password === body.data.password
    if (!user || !isPasswordValid) {
      return errorResponse(401, 'INVALID_CREDENTIALS', '사번 또는 비밀번호가 올바르지 않습니다.')
    }
    if (user.status === 'SUSPENDED') {
      return errorResponse(403, 'ACCOUNT_SUSPENDED', '정지된 계정입니다. 관리자에게 문의해주세요.')
    }
    user.lastLoginAt = now()

    // 서버와 같음: 첫 로그인(PENDING)은 토큰을 주지 않고 남아 있던 쿠키도 지움
    if (user.passwordChangeRequired) {
      return HttpResponse.json(
        {
          accessToken: null,
          tokenType: null,
          expiresIn: 0,
          passwordChangeRequired: true,
          user: toUserResponse(user),
        },
        { headers: { 'Set-Cookie': expiredRefreshCookie } },
      )
    }

    return HttpResponse.json(
      {
        ...issueAccessToken(user.employeeNumber),
        passwordChangeRequired: user.passwordChangeRequired,
        user: toUserResponse(user),
      },
      { headers: { 'Set-Cookie': refreshCookie(user.employeeNumber) } },
    )
  }),

  http.post(ENDPOINTS.auth.refresh, async ({ cookies }) => {
    await delay(MOCK_DELAY_MS)
    // 본문 없이 쿠키의 refresh token으로 재발급
    const refreshToken = cookies[REFRESH_TOKEN_COOKIE] ?? ''
    const employeeNumber = refreshToken.replace(REFRESH_TOKEN_PREFIX, '')
    if (!refreshToken || !findUser(employeeNumber)) {
      return errorResponse(401, 'REFRESH_TOKEN_INVALID', '유효하지 않은 리프레시 토큰입니다.')
    }
    return HttpResponse.json(issueAccessToken(employeeNumber), {
      headers: { 'Set-Cookie': refreshCookie(employeeNumber) },
    })
  }),

  http.post(ENDPOINTS.auth.logout, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    // 실제 게이트웨이는 access token이 없거나 틀리면 본문 없이 401
    if (!findUserByAccessToken(request)) return unauthorized()

    // 쿠키 삭제
    return new HttpResponse(null, { status: 204, headers: { 'Set-Cookie': expiredRefreshCookie } })
  }),

  // 새로고침을 해도 로그인이 풀리지 않게 설정(사용자가 새로고침을 한 후 다시 사용자의 정보를 받음 )
  http.get(ENDPOINTS.user.me, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const user = findUserByAccessToken(request)
    if (!user) return unauthorized()
    return HttpResponse.json(toMyInfoResponse(user))
  }),

  // 첫 로그인 비밀번호 변경: 서버 AuthService.changeInitialPassword와 같은 순서로 검사
  http.post(ENDPOINTS.auth.initialPassword, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const body = initialPasswordSchema.safeParse(await request.json())
    if (!body.success) return validationError()

    const user = findUser(body.data.employeeNumber)
    if (!user || user.password !== body.data.currentPassword) {
      return errorResponse(401, 'INVALID_CREDENTIALS', '사번 또는 비밀번호가 올바르지 않습니다.')
    }
    if (user.status === 'SUSPENDED') {
      return errorResponse(403, 'ACCOUNT_SUSPENDED', '정지된 계정입니다. 관리자에게 문의해주세요.')
    }
    if (!user.passwordChangeRequired) {
      return errorResponse(
        409,
        'PASSWORD_CHANGE_NOT_REQUIRED',
        '초기 비밀번호 변경 대상이 아닙니다.',
      )
    }
    if (body.data.currentPassword === body.data.newPassword) {
      return errorResponse(
        400,
        'SAME_AS_CURRENT_PASSWORD',
        '새 비밀번호가 현재 비밀번호와 같습니다.',
      )
    }

    user.password = body.data.newPassword
    user.passwordChangeRequired = false
    user.status = 'ACTIVE'
    user.passwordChangedAt = now()
    return new HttpResponse(null, { status: 204 })
  }),

  http.patch(ENDPOINTS.user.changePassword, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    // 실제 서버는 게이트웨이가 토큰에서 사번을 꺼내 X-Employee-Number로 넘김
    const user = findUserByAccessToken(request)
    if (!user) return unauthorized()

    const body = changePasswordSchema.safeParse(await request.json())
    if (!body.success) return validationError()

    if (user.password !== body.data.currentPassword) {
      return errorResponse(400, 'INVALID_CURRENT_PASSWORD', '현재 비밀번호가 올바르지 않습니다.')
    }
    if (body.data.currentPassword === body.data.newPassword) {
      return errorResponse(
        400,
        'SAME_AS_CURRENT_PASSWORD',
        '새 비밀번호가 현재 비밀번호와 같습니다.',
      )
    }

    user.password = body.data.newPassword
    user.passwordChangeRequired = false
    user.status = 'ACTIVE'
    user.passwordChangedAt = now()
    // 실제 서버도 비밀번호를 바꾸면 refresh token을 모두 폐기함
    return new HttpResponse(null, {
      status: 204,
      headers: { 'Set-Cookie': expiredRefreshCookie },
    })
  }),

  // 내 활동: 최신 5건 고정, 조회에 실패한 서비스는 unavailableServices로
  http.get(ENDPOINTS.user.myActivities, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const user = findUserByAccessToken(request)
    if (!user) return unauthorized()
    return HttpResponse.json({
      activities: toActivities(user).slice(0, DEFAULT_ACTIVITY_SIZE),
      unavailableServices: [],
    })
  }),
  // 사용자 목록: 검색어, 역할, 소속, 상태 필터 정렬 + 페이지
  http.get(ENDPOINTS.adminUser.list, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const { error } = findAdmin(request)
    if (error) return error

    const params = new URL(request.url).searchParams
    const keyword = params.get('keyword')?.trim() ?? ''
    const role = params.get('role')
    const tenancyCode = params.get('tenancyCode')
    const status = params.get('status')
    const page = Number(params.get('page') ?? 0)
    const size = Number(params.get('size') ?? DEFAULT_ADMIN_PAGE_SIZE)
    const [field, direction] = (params.get('sort') ?? 'employeeNumber,asc').split(',')
    // 서버처럼 정렬할 수 없는 항목이면 400 => 목업에서도 잘못된 정렬을 바로 잡을 수 있도록
    if (!isSortableField(field)) return validationError()
    const sign = direction === 'desc' ? -1 : 1

    const filtered = users.filter(
      (user) =>
        (!keyword ||
          user.name.includes(keyword) ||
          user.employeeNumber.includes(keyword.toUpperCase())) &&
        (!role || user.role === role) &&
        (!tenancyCode || user.tenancyCode === tenancyCode) &&
        (!status || user.status === status),
    )
    const sorted = [...filtered].sort(
      (a, b) => sign * String(a[field] ?? '').localeCompare(String(b[field] ?? ''), 'ko'),
    )

    return HttpResponse.json({
      content: sorted.slice(page * size, (page + 1) * size).map(toAdminUserSummary),
      page,
      size,
      totalElements: filtered.length,
      totalPages: Math.ceil(filtered.length / size),
    })
  }),

  // 사용자 등록: 변경 대기 상태로 만들고 임시 비밀번호를 한 번만 돌려줌
  http.post(ENDPOINTS.adminUser.create, async ({ request }) => {
    await delay(MOCK_DELAY_MS)
    const { error } = findAdmin(request)
    if (error) return error

    const body = createUserSchema.safeParse(await request.json())
    if (!body.success) return validationError()
    const { role, tenancyCode, tenancyName, position, ...rest } = body.data

    // 서버 규칙: ADMIN 등록 불가, 본사 역할은 본사만, 지점 역할은 지점만
    if (role === 'ADMIN') return errorResponse(403, 'FORBIDDEN', '접근 권한이 없습니다.')
    const isHqRole = role === 'HQ_MANAGER' || role === 'HQ_STAFF'
    if (isHqRole !== (tenancyCode === 'HQ')) {
      return errorResponse(400, 'ROLE_TENANCY_MISMATCH', '역할과 소속이 일치하지 않습니다.')
    }
    if (!isHqRole && !tenancyName) return validationError()

    // 이메일은 소문자로 저장하고 대소문자 구분 없이 중복 확인
    const email = rest.email.toLowerCase()
    if (findUser(rest.employeeNumber)) {
      return errorResponse(409, 'DUPLICATE_EMPLOYEE_NUMBER', '이미 사용중인 사번입니다.')
    }
    if (users.some((user) => user.email.toLowerCase() === email)) {
      return errorResponse(409, 'DUPLICATE_EMAIL', '이미 존재하는 이메일입니다.')
    }

    const temporaryPassword = createTemporaryPassword()
    const user: MockUser = {
      ...rest,
      email,
      role,
      status: 'PENDING',
      ...(isHqRole ? HQ : { tenancyType: 'BRANCH', tenancyCode, tenancyName: tenancyName ?? '' }),
      password: temporaryPassword,
      passwordChangeRequired: true,
      position: position ?? null,
      createdAt: now(),
      lastLoginAt: null,
      passwordChangedAt: null,
      profileImageUrl: null,
    }
    users.push(user)

    return HttpResponse.json(
      {
        employeeNumber: user.employeeNumber,
        name: user.name,
        role: user.role,
        tenancyType: user.tenancyType,
        tenancyCode: user.tenancyCode,
        tenancyName: user.tenancyName,
        status: user.status,
        temporaryPassword,
      },
      // 임시 비밀번호가 담긴 응답을 브라우저, 프록시가 저장하지 않게
      { status: 201, headers: { 'Cache-Control': 'no-store' } },
    )
  }),

  // 사용자 상세
  http.get(ENDPOINTS.adminUser.detail(':employeeNumber'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const { error } = findAdmin(request)
    if (error) return error

    const user = findUser(String(params.employeeNumber))
    if (!user) return errorResponse(404, 'USER_NOT_FOUND', '사용자를 찾을 수 없습니다.')
    return HttpResponse.json(toAdminUserDetail(user))
  }),

  // 정보 수정: 보낸 값으로 전체를 바꿈 (서버 규칙과 같음)
  http.patch(ENDPOINTS.adminUser.update(':employeeNumber'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const { error } = findAdmin(request)
    if (error) return error

    const body = updateUserSchema.safeParse(await request.json())
    if (!body.success) return validationError()
    const { role, tenancyCode, tenancyName, position, workContext, name } = body.data

    const user = findUser(String(params.employeeNumber))
    if (!user) return errorResponse(404, 'USER_NOT_FOUND', '사용자를 찾을 수 없습니다.')
    if (user.role === 'ADMIN') {
      return errorResponse(403, 'ADMIN_NOT_MODIFIABLE', '관리자 계정은 변경할 수 없습니다.')
    }
    if (role === 'ADMIN') return errorResponse(403, 'FORBIDDEN', '접근 권한이 없습니다.')
    const isHqRole = role === 'HQ_MANAGER' || role === 'HQ_STAFF'
    if (isHqRole !== (tenancyCode === 'HQ')) {
      return errorResponse(400, 'ROLE_TENANCY_MISMATCH', '역할과 소속이 일치하지 않습니다.')
    }

    // 이메일은 소문자로 저장, 나를 뺀 다른 사용자와 대소문자 구분 없이 중복 확인
    const email = body.data.email.toLowerCase()
    const isDuplicateEmail = users.some(
      (other) => other !== user && other.email.toLowerCase() === email,
    )
    if (isDuplicateEmail)
      return errorResponse(409, 'DUPLICATE_EMAIL', '이미 존재하는 이메일입니다.')

    Object.assign(user, {
      name,
      email,
      role,
      workContext,
      position: position || null,
      ...(isHqRole ? HQ : { tenancyType: 'BRANCH', tenancyCode, tenancyName: tenancyName ?? '' }),
    })
    return HttpResponse.json(toAdminUserDetail(user))
  }),

  // 상태 변경: 같은 상태여도 오류 없이 처리 (서버와 같음)
  http.patch(ENDPOINTS.adminUser.status(':employeeNumber'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const { error } = findAdmin(request)
    if (error) return error

    const body = changeUserStatusSchema.safeParse(await request.json())
    if (!body.success) return errorResponse(400, 'VALIDATION_ERROR', '입력값이 올바르지 않습니다.')

    const user = findUser(String(params.employeeNumber))
    if (!user) return errorResponse(404, 'USER_NOT_FOUND', '사용자를 찾을 수 없습니다.')
    if (user.role === 'ADMIN') {
      return errorResponse(403, 'ADMIN_NOT_MODIFIABLE', '관리자 계정은 변경할 수 없습니다.')
    }

    // 정지 해제 때 임시 비밀번호를 아직 안 바꿨으면 변경 대기로 돌아감
    const isPasswordPending = body.data.status === 'ACTIVE' && user.passwordChangeRequired
    user.status = isPasswordPending ? 'PENDING' : body.data.status
    return HttpResponse.json(toAdminUserDetail(user))
  }),

  // 임시 비밀번호 재발급: 호출할 때마다 새로 발급, 이전 임시 비밀번호는 못 씀
  http.post(ENDPOINTS.adminUser.resetPassword(':employeeNumber'), async ({ request, params }) => {
    await delay(MOCK_DELAY_MS)
    const { error } = findAdmin(request)
    if (error) return error

    const user = findUser(String(params.employeeNumber))
    if (!user) return errorResponse(404, 'USER_NOT_FOUND', '사용자를 찾을 수 없습니다.')
    if (user.role === 'ADMIN') {
      return errorResponse(403, 'ADMIN_NOT_MODIFIABLE', '관리자 계정은 변경할 수 없습니다.')
    }
    if (user.status === 'SUSPENDED') {
      return errorResponse(
        409,
        'SUSPENDED_USER_PASSWORD_RESET',
        '정지된 사용자는 비밀번호를 재발급할 수 없습니다.',
      )
    }

    const temporaryPassword = createTemporaryPassword()
    user.password = temporaryPassword
    user.passwordChangeRequired = true
    user.status = 'PENDING'

    return HttpResponse.json(
      { temporaryPassword },
      // 임시 비밀번호가 담긴 응답을 브라우저, 프록시가 저장하지 않게
      { headers: { 'Cache-Control': 'no-store' } },
    )
  }),
]
