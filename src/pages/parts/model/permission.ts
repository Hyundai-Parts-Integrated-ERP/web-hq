import type { Role } from '@/entities/session'

// 기획(IM-01 권한 요약): 등록, 수정, 비활성은 본사 권한자만, 지점 직원은 조회만
// 서버도 등록, 수정, 활성 변경 모두 같은 기준 (본사 3역할)
const PART_MANAGER_ROLES: Role[] = ['ADMIN', 'HQ_MANAGER', 'HQ_STAFF']

export const canManageParts = (role: Role | undefined) =>
  !!role && PART_MANAGER_ROLES.includes(role)
