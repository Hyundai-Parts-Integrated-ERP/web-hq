import refreshIcon from '@/shared/assets/icons/line/refresh.svg'
import { useSearchKeyword } from '@/shared/lib'
import { SearchInput } from '@/shared/ui/search-input'
import { KEYWORD_MAX_LENGTH } from '../model/constants'
import type { StockSearchParams } from '../model/types'
import type { StockSearchChanges } from '../model/useStockSearchParams'
import * as styles from './InventoryPage/InventoryPage.css'
import WarehouseFilter, { type BranchWarehouse } from './WarehouseFilter'

const ICON_SIZE_PX = 18
type Props = {
  params: StockSearchParams
  onChange: (changes: StockSearchChanges) => void
  onReset: () => void
  onRefresh: () => void
  isRefreshing: boolean
  branchWarehouse?: BranchWarehouse // 지점 직원이면 있음
}

export default function StockFilters({
  params,
  onChange,
  onReset,
  onRefresh,
  isRefreshing,
  branchWarehouse,
}: Props) {
  // 글자는 바로 보이고, 검색은 입력이 멈춘 후
  const { keyword, changeKeyword, clearKeyword } = useSearchKeyword(params.keyword ?? '', (value) =>
    onChange({ keyword: value }),
  )

  const handleReset = () => {
    clearKeyword()
    onReset()
  }

  return (
    <div className={styles.filters}>
      {/* 서버 재고 검색은 부품코드만 (부품명은 서버 미지원) */}
      <SearchInput
        className={styles.search}
        value={keyword}
        onChange={(event) => changeKeyword(event.target.value)}
        maxLength={KEYWORD_MAX_LENGTH}
        placeholder="부품코드 검색"
        aria-label="부품코드 검색"
      />
      <WarehouseFilter
        value={params.warehouseCode}
        onChange={(warehouseCode) => onChange({ warehouseCode })}
        branchWarehouse={branchWarehouse}
      />
      <button type="button" className={styles.resetButton} onClick={handleReset}>
        초기화
      </button>

      <button
        type="button"
        className={styles.iconButton}
        onClick={onRefresh}
        disabled={isRefreshing}
        aria-label="목록 새로고침"
      >
        <img src={refreshIcon} alt="" width={ICON_SIZE_PX} height={ICON_SIZE_PX} />
      </button>
    </div>
  )
}
