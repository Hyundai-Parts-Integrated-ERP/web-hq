// 사용자 등록, 수정 폼에서 같이 쓰는 선택 목록
import { ROLE_LABEL } from '@/entities/session'
import { CREATABLE_ROLES_BY_TENANCY, POSITION_OPTIONS, TENANCY_OPTIONS } from './constants'
import { findTenancy } from './createUserSchema'

export const TENANCY_SELECT_OPTIONS = TENANCY_OPTIONS.map(({ code, name }) => ({
  value: code,
  label: `${name} (${code})`,
}))

export const POSITION_SELECT_OPTIONS = POSITION_OPTIONS.map((position) => ({
  value: position,
  label: position,
}))

export type RoleOption = { value: string; label: string }

// 소속을 고르면 그 소속에서 가능한 역할만 보여줌 => 서버의 소속, 역할 불일치 오류를 막음
export function getRoleOptions(tenancyCode: string | undefined): RoleOption[] {
  const tenancy = tenancyCode ? findTenancy(tenancyCode) : undefined
  if (!tenancy) return []
  return CREATABLE_ROLES_BY_TENANCY[tenancy.type].map((role) => ({
    value: role,
    label: ROLE_LABEL[role],
  }))
}
