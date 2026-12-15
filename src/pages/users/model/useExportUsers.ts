import { useMutation } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { downloadCsv, downloadExcel } from '@/shared/lib/export'
import { getAllUsers } from '../api/usersQuery'
import { USER_EXPORT_COLUMNS } from './exportColumns'
import type { AdminUserSummary, UserSearchParams } from './types'

export type ExportFormat = 'csv' | 'excel'

type ExportUsersRequest = {
  format: ExportFormat
  selectedUsers: AdminUserSummary[]
  params: UserSearchParams
}

// 체크한 사용자가 있으면 그 사용자만, 없으면 지금 검색 조건의 전체 결과를 파일로 내려받음
// 받은 목록은 상태나 캐시에 저장하지 않고 파일을 만든 뒤 버림
export function useExportUsers() {
  return useMutation({
    mutationFn: async ({ format, selectedUsers, params }: ExportUsersRequest) => {
      const users = selectedUsers.length > 0 ? selectedUsers : await getAllUsers(params)
      const fileName = `사용자목록_${dayjs().format('YYYYMMDD')}`

      if (format === 'csv') downloadCsv(fileName, USER_EXPORT_COLUMNS, users)
      else await downloadExcel(fileName, USER_EXPORT_COLUMNS, users)
    },
  })
}
