import type { ExportFormat } from '@/shared/lib/export'
import { ExportMenu } from '@/shared/ui/export-menu'
import type { VendorListQuery, VendorSummary } from '../model/types'
import { useExportVendors } from '../model/useExportVendors'
import * as styles from './VendorsPage/VendorsPage.css'

type Props = {
  totalElements: number
  selectedVendors: VendorSummary[] // 표에서 체크한 공급사 (DataTable이 넘겨줌)
  query: VendorListQuery
  isUpdating: boolean // 새 목록을 받는 중 => 이전 조건으로 내보내지 않게
}

// 필터 줄 오른쪽: 선택한 개수, 내보내기 메뉴 (건수 "공급사 N"은 카드 맨 위 VendorsPage에서 표시)
// 체크 선택 상태는 표 안에 있어서 표가 이 줄을 그려 줌 (renderToolbar)
export default function VendorTableToolbar({
  totalElements,
  selectedVendors,
  query,
  isUpdating,
}: Props) {
  const { mutate, isPending, isError } = useExportVendors()
  const selectedCount = selectedVendors.length

  const handleExport = (format: ExportFormat) => mutate({ format, selectedVendors, query })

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
          unit="곳"
          isExporting={isPending}
          disabled={isUpdating || totalElements === 0}
          onExport={handleExport}
        />
      </div>
    </div>
  )
}
