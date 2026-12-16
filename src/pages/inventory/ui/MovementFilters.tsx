import refreshIcon from '@/shared/assets/icons/line/refresh.svg'
import { useSearchKeyword } from '@/shared/lib'
import { SearchInput } from '@/shared/ui/search-input'
import { Select } from '@/shared/ui/select'
import { KEYWORD_MAX_LENGTH, MOVEMENT_TYPE_LABEL, MOVEMENT_TYPES } from '../model/constants'
import type { MovementSearchParams, MovementType } from '../model/types'
import type { MovementSearchChanges } from '../model/useMovementSearchParams'
import * as historyStyles from './InventoryHistoryPage/InventoryHistoryPage.css'
import * as styles from './InventoryPage/InventoryPage.css'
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
  const { keyword, changeKeyword, clearKeyword } = useSearchKeyword(params.keyword ?? '', (value) =>
    onChange({ keyword: value }),
  )

  const handleReset = () => {
    clearKeyword()
    onReset()
  }

  return (
    <div className={styles.filters}>
      {/* 서버 이력 검색은 부품코드만 (부품명은 서버 미지원) */}
      <SearchInput
        className={`${styles.search} ${historyStyles.searchMinWidth}`}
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
      <Select
        value={params.type ?? ALL}
        onValueChange={(type) =>
          onChange({ type: type === ALL ? undefined : (type as MovementType) })
        }
        options={TYPE_OPTIONS}
        aria-label="이동 유형 필터"
        className={styles.filterSelect}
      />

      <div className={historyStyles.dateRange}>
        <input
          type="date"
          className={historyStyles.dateInput}
          value={params.from}
          // 지우기 버튼 등으로 빈 값이 오면 무시 (기간은 항상 있어야 함)
          onChange={(event) =>
            event.target.value && onRangeChange({ from: event.target.value, to: params.to })
          }
          aria-label="시작일"
          aria-invalid={isRangeReversed}
        />
        ~
        <input
          type="date"
          className={historyStyles.dateInput}
          value={params.to}
          onChange={(event) =>
            event.target.value && onRangeChange({ from: params.from, to: event.target.value })
          }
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
