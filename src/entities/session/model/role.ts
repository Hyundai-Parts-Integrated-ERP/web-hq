// 화면에 보여줄 역할 이름
import type { Role } from './types'

export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: '시스템 관리자',
  HQ_MANAGER: '본사 매니저',
  HQ_STAFF: '본사 담당자',
  BRANCH_MANAGER: '지점장',
  BRANCH_STAFF: '지점 직원',
}
