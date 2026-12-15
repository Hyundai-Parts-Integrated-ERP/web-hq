import type { Role, TenancyType, UserStatus, WorkContext } from '@/entities/session'
import type { BadgeTone } from '@/shared/ui/badge'
import type { CreatableRole } from '../api/createUser'

export const PAGE_SIZE_OPTIONS = [10, 20, 50]
export const DEFAULT_PAGE_SIZE = 20
export const DEFAULT_SORT = 'employeeNumber,asc'

// 역할 배지: 마이페이지 최근 활동과 같은 파랑 단계 (권한이 클수록 진하게)
export const ROLE_TONE: Record<Role, BadgeTone> = {
  ADMIN: 'blue700',
  HQ_MANAGER: 'blue100',
  HQ_STAFF: 'blue50',
  BRANCH_MANAGER: 'muted',
  BRANCH_STAFF: 'muted',
}

export const STATUS_LABEL: Record<UserStatus, string> = {
  ACTIVE: '활성',
  PENDING: '변경 대기',
  SUSPENDED: '정지',
}

// 상태 배지: 활성은 주 색(연파랑), 변경 대기는 주황(#F6AB53), 정지는 코랄 빨강(#EC6344)
export const STATUS_TONE: Record<UserStatus, BadgeTone> = {
  ACTIVE: 'primary',
  PENDING: 'orange',
  SUSPENDED: 'coral',
}

// 소속 목록: API 가 나오기 전까지 고정값으로 사용
export const TENANCY_OPTIONS: { code: string; name: string; type: TenancyType }[] = [
  { code: 'HQ', name: '본사', type: 'HQ' },
  { code: 'WH-BR-001', name: '서울 강남지점', type: 'BRANCH' },
  { code: 'WH-BR-002', name: '부산 광안리지점', type: 'BRANCH' },
  { code: 'WH-BR-003', name: '광주 상무지점', type: 'BRANCH' },
]

// 직급: 화면 표시용
export const POSITION_OPTIONS = ['사원', '주임', '대리', '과장', '차장', '부장', '정비사', '점장']

// 소속 구분으로 자동 지정
export const WORK_CONTEXT_BY_TENANCY: Record<TenancyType, WorkContext> = {
  HQ: 'DESK',
  BRANCH: 'MOBILE',
}

// 소속 구분별로 고를 수 있는 역할 (서버 규칙: 본사 역할은 본사만, 지점 역할은 지점만)
// ADMIN은 등록할 수 없어서 뺌
export const CREATABLE_ROLES_BY_TENANCY: Record<TenancyType, CreatableRole[]> = {
  HQ: ['HQ_MANAGER', 'HQ_STAFF'],
  BRANCH: ['BRANCH_MANAGER', 'BRANCH_STAFF'],
}
