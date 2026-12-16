import type { ExportFormat } from '@/shared/lib/export'
import { ExportMenu } from '@/shared/ui/export-menu'
import type { AdminUserSummary, UserSearchParams } from '../model/types'
import { useExportUsers } from '../model/useExportUsers'
import * as styles from './UsersPage/UsersPage.css'

type Props = {
  totalElements: number
  selectedUsers: AdminUserSummary[] // 표에서 체크한 사용자 (DataTable이 넘겨줌)
  params: UserSearchParams
  isUpdating: boolean // 새 목록을 받는 중 => 이전 조건으로 내보내지 않게
}

// 필터 줄 오른쪽: 선택한 인원, 내보내기 메뉴 (건수 "사용자 N"은 카드 맨 위 UsersPage에서 표시)
// 체크 선택 상태는 표 안에 있어서 표가 이 줄을 그려 줌 (renderToolbar)
export default function UserTableToolbar({
  totalElements,
  selectedUsers,
  params,
  isUpdating,
}: Props) {
  const { mutate, isPending, isError } = useExportUsers()
  const selectedCount = selectedUsers.length

  const handleExport = (format: ExportFormat) => mutate({ format, selectedUsers, params })

  return (
    <div className={styles.toolbar}>
      <div className={styles.toolbarActions}>
        {selectedCount > 0 && <span className={styles.selected}>{selectedCount}명 선택</span>}
        {isError && (
          <p role="alert" className={styles.toolbarError}>
            내보내지 못했습니다. 잠시 후 다시 시도해 주세요.
          </p>
        )}
        <ExportMenu
          totalCount={totalElements}
          selectedCount={selectedCount}
          unit="명"
          isExporting={isPending}
          disabled={isUpdating || totalElements === 0}
          onExport={handleExport}
        />
      </div>
    </div>
  )
}
