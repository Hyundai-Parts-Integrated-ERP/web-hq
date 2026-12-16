import type { Role } from '@/entities/session'

// 기획(IM-01 권한 요약): 등록, 수정, 비활성은 본사 권한자만, 지점 직원은 조회만
// 서버의 활성 변경 API는 아직 ADMIN이 빠져 있음 (백엔드에 추가 요청함) => 화면은 기획 기준
const PART_MANAGER_ROLES: Role[] = ['ADMIN', 'HQ_MANAGER', 'HQ_STAFF']

export const canManageParts = (role: Role | undefined) =>
  !!role && PART_MANAGER_ROLES.includes(role)
