import type { ExportFormat } from '@/shared/lib/export'
import { ExportMenu } from '@/shared/ui/export-menu'
import type { Part } from '../model/types'
import { useExportParts } from '../model/useExportParts'
import * as styles from './PartsPage/PartsPage.css'

type Props = {
  filteredParts: Part[] // 지금 조건에 맞는 전체 부품 (페이지와 상관없음)
  selectedParts: Part[] // 표에서 체크한 부품 (DataTable이 넘겨줌)
}

// 표 위 줄: 왼쪽 건수 | 오른쪽 내보내기 메뉴
export default function PartTableToolbar({ filteredParts, selectedParts }: Props) {
  const { mutate, isPending, isError } = useExportParts()
  const totalCount = filteredParts.length
  const selectedCount = selectedParts.length

  // 체크한 부품이 있으면 그 부품만, 없으면 조건에 맞는 전체
  const handleExport = (format: ExportFormat) =>
    mutate({ format, parts: selectedCount > 0 ? selectedParts : filteredParts })

  return (
    <div className={styles.toolbar}>
      <h2 className={styles.summary}>
        부품
        <span className={styles.count}>{totalCount}</span>
        {selectedCount > 0 && <span className={styles.selected}>{selectedCount}개 선택</span>}
      </h2>

      <div className={styles.toolbarActions}>
        {isError && (
          <p role="alert" className={styles.toolbarError}>
            내보내지 못했습니다. 잠시 후 다시 시도해 주세요.
          </p>
        )}
        <ExportMenu
          totalCount={totalCount}
          selectedCount={selectedCount}
          unit="개"
          isExporting={isPending}
          disabled={totalCount === 0}
          onExport={handleExport}
        />
      </div>
    </div>
  )
}
