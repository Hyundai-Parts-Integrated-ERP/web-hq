import type { AdminUserSummary, UserSearchParams } from '../model/types'
import { type ExportFormat, useExportUsers } from '../model/useExportUsers'
import * as styles from './UsersPage/UsersPage.css'

type Props = {
  totalElements: number
  selectedUsers: AdminUserSummary[] // 표에서 체크한 사용자 (DataTable이 넘겨줌)
  params: UserSearchParams
  isUpdating: boolean // 새 목록을 받는 중 => 이전 조건으로 내보내지 않게
}

// 표 위 줄: 왼쪽 건수 | 오른쪽 내보내기 버튼
// 체크 선택 상태는 표 안에 있어서 표가 이 줄을 그려 줌 (renderToolbar)
export default function UserTableToolbar({
  totalElements,
  selectedUsers,
  params,
  isUpdating,
}: Props) {
  const { mutate, isPending, variables, isError } = useExportUsers()
  const selectedCount = selectedUsers.length

  const handleExport = (format: ExportFormat) => mutate({ format, selectedUsers, params })
  // 누른 버튼에만 "내보내는 중" 표시
  const getLabel = (format: ExportFormat, label: string) =>
    isPending && variables?.format === format ? '내보내는 중...' : label

  return (
    <div className={styles.toolbar}>
      <h2 className={styles.summary}>
        사용자
        <span className={styles.count}>{totalElements}</span>
        {selectedCount > 0 && <span className={styles.selected}>{selectedCount}명 선택</span>}
      </h2>

      <div className={styles.toolbarActions}>
        {isError && (
          <p role="alert" className={styles.toolbarError}>
            내보내지 못했습니다. 잠시 후 다시 시도해 주세요.
          </p>
        )}
        <button
          type="button"
          className={styles.resetButton}
          onClick={() => handleExport('csv')}
          disabled={isPending || isUpdating || totalElements === 0}
        >
          {getLabel('csv', 'CSV 내보내기')}
        </button>
        <button
          type="button"
          className={styles.resetButton}
          onClick={() => handleExport('excel')}
          disabled={isPending || isUpdating || totalElements === 0}
        >
          {getLabel('excel', '엑셀 다운로드')}
        </button>
      </div>
    </div>
  )
}
