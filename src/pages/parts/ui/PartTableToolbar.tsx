import type { ExportFormat } from '@/shared/lib/export'
import { ExportMenu } from '@/shared/ui/export-menu'
import type { Part, PartListQuery } from '../model/types'
import { useExportParts } from '../model/useExportParts'
import * as styles from './PartsPage/PartsPage.css'

type Props = {
  totalElements: number
  selectedParts: Part[] // 표에서 체크한 부품 (DataTable이 넘겨줌)
  query: PartListQuery
  isUpdating: boolean // 새 목록을 받는 중 => 이전 조건으로 내보내지 않게
}

// 필터 줄 오른쪽: 선택한 개수, 내보내기 메뉴 (건수 "부품 N"은 카드 맨 위 PartsPage에서 표시)
// 체크 선택 상태는 표 안에 있어서 표가 이 줄을 그려 줌 (renderToolbar)
export default function PartTableToolbar({
  totalElements,
  selectedParts,
  query,
  isUpdating,
}: Props) {
  const { mutate, isPending, isError } = useExportParts()
  const selectedCount = selectedParts.length

  const handleExport = (format: ExportFormat) => mutate({ format, selectedParts, query })

  return (
    <div className={styles.toolbar}>
      <div className={styles.toolbarActions}>
        {selectedCount > 0 && <span className={styles.selected}>{selectedCount}개 선택</span>}
        {isError && (
          <p role="alert" className={styles.toolbarError}>
            내보내지 못했습니다. 잠시 후 다시 시도해 주세요.
          </p>
        )}
        <ExportMenu
          totalCount={totalElements}
          selectedCount={selectedCount}
          unit="개"
          isExporting={isPending}
          disabled={isUpdating || totalElements === 0}
          onExport={handleExport}
        />
      </div>
    </div>
  )
}
