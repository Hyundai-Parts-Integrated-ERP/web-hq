import refreshIcon from '@/shared/assets/icons/line/refresh.svg'
import { useSearchKeyword } from '@/shared/lib'
import { DatePicker } from '@/shared/ui/date-picker'
import { Select } from '@/shared/ui/select'
import { KEYWORD_MAX_LENGTH, MOVEMENT_TYPE_LABEL, MOVEMENT_TYPES } from '../model/constants'
import { today } from '../model/movementPeriod'
import type { MovementSearchParams, MovementType } from '../model/types'
import type { MovementSearchChanges } from '../model/useMovementSearchParams'
import * as historyStyles from './InventoryHistoryPage/InventoryHistoryPage.css'
import * as styles from './InventoryPage/InventoryPage.css'
import SkuSearchInput from './SkuSearchInput/SkuSearchInput'
import WarehouseFilter, { type BranchWarehouse } from './WarehouseFilter'

const ICON_SIZE_PX = 18
const ALL = 'ALL'

const TYPE_OPTIONS = [
  { value: ALL, label: '유형 전체' },
  ...MOVEMENT_TYPES.map((type) => ({ value: type, label: MOVEMENT_TYPE_LABEL[type] })),
]

type Props = {
  params: MovementSearchParams
  onChange: (changes: MovementSearchChanges) => void
  onRangeChange: (range: { from: string; to: string }) => void
  onReset: () => void
  onRefresh: () => void
  isRefreshing: boolean
  isRangeReversed: boolean // 시작일이 종료일보다 늦음 => 두 날짜 칸을 빨강 테두리
  branchWarehouse?: BranchWarehouse
}

// 필터 줄: 부품코드 검색, 창고, 유형, 기간(시작일 ~ 종료일), 초기화, 새로고침
export default function MovementFilters({
  params,
  onChange,
  onRangeChange,
  onReset,
  onRefresh,
  isRefreshing,
  isRangeReversed,
  branchWarehouse,
}: Props) {
  // 글자는 바로 보이고, 검색은 입력이 멈춘 후
  // 검색창에는 고른 부품코드(sku) 또는 입력한 검색어(keyword)가 보임
  // 직접 입력 => 부분 일치(keyword), 목록에서 고름 => 정확 일치(sku): 서로 바꿔 끼움
  const { keyword, changeKeyword, clearKeyword } = useSearchKeyword(
    params.sku ?? params.keyword ?? '',
    (value) => onChange({ keyword: value, sku: undefined }),
  )

  const handleReset = () => {
    clearKeyword()
    onReset()
  }

  return (
    <div className={styles.filters}>
      {/* 서버 이력 검색은 부품코드만 => 부품명은 자동 완성 목록에서 찾아 부품코드로 고름 (고르면 그 부품만 정확히) */}
      <SkuSearchInput
        className={`${styles.search} ${historyStyles.searchMinWidth}`}
        value={keyword}
        onChange={changeKeyword}
        onPick={(sku) => {
          changeKeyword(sku)
          onChange({ sku, keyword: undefined })
        }}
        maxLength={KEYWORD_MAX_LENGTH}
      />
      <WarehouseFilter
        value={params.warehouseCode}
        onChange={(warehouseCode) => onChange({ warehouseCode })}
        branchWarehouse={branchWarehouse}
        className={historyStyles.warehouseSelect}
      />
      <Select
        value={params.type ?? ALL}
        onValueChange={(type) =>
          onChange({ type: type === ALL ? undefined : (type as MovementType) })
        }
        options={TYPE_OPTIONS}
        aria-label="이동 유형 필터"
        className={`${styles.filterSelect} ${historyStyles.typeSelect}`}
      />

      <div className={historyStyles.dateRange}>
        <DatePicker
          className={historyStyles.dateInput}
          value={params.from}
          onChange={(from) => onRangeChange({ from, to: params.to })}
          max={today()}
          aria-label="시작일"
          aria-invalid={isRangeReversed}
        />
        ~
        <DatePicker
          className={historyStyles.dateInput}
          value={params.to}
          onChange={(to) => onRangeChange({ from: params.from, to })}
          max={today()}
          aria-label="종료일"
          aria-invalid={isRangeReversed}
        />
      </div>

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
