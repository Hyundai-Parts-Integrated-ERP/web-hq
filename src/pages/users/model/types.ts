import type { Role, TenancyType, UserStatus, WorkContext } from '@/entities/session'

// 목록 한 줄
export type AdminUserSummary = {
  employeeNumber: string
  name: string
  email: string
  role: Role
  tenancyType: TenancyType
  tenancyCode: string
  tenancyName: string
  position: string | null
  workContext: WorkContext | null
  status: UserStatus
  lastLoginAt: string | null
  createdAt: string
}

// 상세
export type AdminUserDetail = AdminUserSummary & {
  updatedAt: string
  passwordChangedAt: string | null
}

export type SortDirection = 'asc' | 'desc'

// 목록 검색 조건, 값이 없으면 axios가 쿼리에서 빼고 보냄
export type UserSearchParams = {
  keyword?: string
  role?: Role
  tenancyCode?: string
  status?: UserStatus
  page: number
  size: number
  sort: string
}
