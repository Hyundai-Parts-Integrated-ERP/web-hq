import type { ExportFormat } from '@/shared/lib/export'
import { ExportMenu } from '@/shared/ui/export-menu'
import type { Stock, StockListQuery } from '../model/types'
import { useExportStocks } from '../model/useExportStocks'
import * as styles from './InventoryPage/InventoryPage.css'

type Props = {
  totalElements: number
  selectedStocks: Stock[] // 표에서 체크한 줄 (DataTable이 넘겨줌)
  query: StockListQuery
  isUpdating: boolean // 새 목록을 받는 중 => 이전 조건으로 내보내지 않게
}

// 필터 줄 오른쪽: 선택한 개수, 내보내기 메뉴 (부품 마스터와 같은 자리)
export default function StockTableToolbar({
  totalElements,
  selectedStocks,
  query,
  isUpdating,
}: Props) {
  const { mutate, isPending, isError } = useExportStocks()
  const selectedCount = selectedStocks.length

  const handleExport = (format: ExportFormat) => mutate({ format, selectedStocks, query })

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
