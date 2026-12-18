import refreshIcon from '@/shared/assets/icons/line/refresh.svg'
import { useSearchKeyword } from '@/shared/lib'
import { DatePicker } from '@/shared/ui/date-picker'
import { SearchInput } from '@/shared/ui/search-input'
import { Select } from '@/shared/ui/select'
import { KEYWORD_MAX_LENGTH, PRIORITY_LABEL } from '../model/constants'
import { today } from '../model/period'
import type { SalesOrderSearchParams, WarehouseOption } from '../model/types'
import type { SalesOrderSearchChanges } from '../model/useSalesOrderSearchParams'
import * as styles from './SalesOrdersPage/SalesOrdersPage.css'

const ICON_SIZE_PX = 18
// 창고 코드, 긴급도 값과 겹치지 않는 값 (구매 주문 공급사 필터와 같은 방식)
const ALL = '__ALL__'

const PRIORITY_OPTIONS = [
  { value: ALL, label: '긴급도 전체' },
  { value: 'URGENT', label: PRIORITY_LABEL.URGENT },
  { value: 'NORMAL', label: PRIORITY_LABEL.NORMAL },
]

type Props = {
  params: SalesOrderSearchParams
  branches: WarehouseOption[] // 지점 창고 (문 닫은 지점 포함)
  shownFrom: string // 날짜 칸에 보이는 시작일 (365일을 넘으면 당긴 날짜)
  onChange: (changes: SalesOrderSearchChanges) => void
  onReset: () => void
  onRefresh: () => void
  isRefreshing: boolean
  isRangeReversed: boolean
}

export default function SalesOrderFilters({
  params,
  branches,
  shownFrom,
  onChange,
  onReset,
  onRefresh,
  isRefreshing,
  isRangeReversed,
}: Props) {
  // 글자는 바로 보이고, 검색은 입력이 멈춘 후
  const { keyword, changeKeyword, clearKeyword } = useSearchKeyword(params.keyword ?? '', (value) =>
    onChange({ keyword: value }),
  )

  const branchOptions = [
    { value: ALL, label: '지점 전체' },
    ...branches.map((branch) => ({ value: branch.code, label: branch.name })),
  ]

  const handleReset = () => {
    clearKeyword()
    onReset()
  }

  return (
    <div className={styles.filters}>
      <SearchInput
        className={styles.search}
        value={keyword}
        onChange={(event) => changeKeyword(event.target.value)}
        maxLength={KEYWORD_MAX_LENGTH}
        placeholder="SO 번호, 지점 코드 검색"
        aria-label="SO 번호, 지점 코드 검색"
      />
      <Select
        value={params.branchCode ?? ALL}
        onValueChange={(branchCode) =>
          onChange({ branchCode: branchCode === ALL ? undefined : branchCode })
        }
        options={branchOptions}
        aria-label="지점 필터"
        className={styles.filterSelect}
      />
      <Select
        value={params.priority ?? ALL}
        onValueChange={(priority) =>
          onChange({ priority: priority === ALL ? undefined : priority })
        }
        options={PRIORITY_OPTIONS}
        aria-label="긴급도 필터"
        className={styles.filterSelect}
      />
      {/* 지연만: 도착 희망일이 지난 입고 대기만 (서버 delayed=true)
          다른 필터 칸과 같은 회색 면 버튼, 켜면 연한 파랑 면 + 파란 글자 */}
      <button
        type="button"
        className={styles.delayedToggle}
        aria-pressed={params.delayed === true}
        onClick={() => onChange({ delayed: params.delayed ? undefined : 'true' })}
      >
        지연만
      </button>

      <div className={styles.dateRange}>
        <DatePicker
          className={styles.dateInput}
          value={shownFrom}
          onChange={(from) => onChange({ from })}
          max={today()}
          aria-label="요청일 시작"
          aria-invalid={isRangeReversed}
        />
        ~
        <DatePicker
          className={styles.dateInput}
          value={params.to}
          onChange={(to) => onChange({ to })}
          max={today()}
          aria-label="요청일 끝"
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
        disabled={isRefreshing || isRangeReversed}
        aria-label="목록 새로고침"
      >
        <img src={refreshIcon} alt="" width={ICON_SIZE_PX} height={ICON_SIZE_PX} />
      </button>
    </div>
  )
}
