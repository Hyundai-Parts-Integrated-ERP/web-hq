import { ROLE_LABEL } from '@/entities/session'
import { formatDate, formatDateTime } from '@/shared/lib'
import type { ExportColumn } from '@/shared/lib/export'
import { STATUS_LABEL } from './constants'
import type { AdminUserSummary } from './types'

// 내보내기 파일의 칸 순서와 값 (화면 표보다 이메일, 마지막 로그인이 더 있음)
export const USER_EXPORT_COLUMNS: ExportColumn<AdminUserSummary>[] = [
  { header: '사번', value: (user) => user.employeeNumber, width: 10 },
  { header: '이름', value: (user) => user.name, width: 10 },
  { header: '이메일', value: (user) => user.email, width: 28 },
  { header: '직급', value: (user) => user.position ?? '-', width: 10 },
  { header: '소속', value: (user) => user.tenancyName, width: 16 },
  { header: '역할', value: (user) => ROLE_LABEL[user.role], width: 14 },
  { header: '상태', value: (user) => STATUS_LABEL[user.status], width: 10 },
  { header: '가입일', value: (user) => formatDate(user.createdAt), width: 12 },
  { header: '마지막 로그인', value: (user) => formatDateTime(user.lastLoginAt), width: 18 },
]
