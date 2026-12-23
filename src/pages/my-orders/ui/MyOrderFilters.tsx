import refreshIcon from '@/shared/assets/icons/line/refresh.svg'
import { useSearchKeyword } from '@/shared/lib'
import { DatePicker } from '@/shared/ui/date-picker'
import { SearchInput } from '@/shared/ui/search-input'
import { Select } from '@/shared/ui/select'
import { KEYWORD_MAX_LENGTH, PRIORITY_LABEL } from '../model/constants'
import { today } from '../model/period'
import type { SalesOrderSearchParams } from '../model/types'
import type { MyOrderSearchChanges } from '../model/useMyOrderSearchParams'
import * as styles from './MyOrdersPage/MyOrdersPage.css'

const ICON_SIZE_PX = 18
const ALL = '__ALL__' // 긴급도 값과 겹치지 않는 전체 값

const PRIORITY_OPTIONS = [
  { value: ALL, label: '긴급도 전체' },
  { value: 'URGENT', label: PRIORITY_LABEL.URGENT },
  { value: 'NORMAL', label: PRIORITY_LABEL.NORMAL },
]

type Props = {
  params: SalesOrderSearchParams
  shownFrom: string // 날짜 칸에 보이는 시작일
  onChange: (changes: MyOrderSearchChanges) => void
  onReset: () => void
  onRefresh: () => void
  isRefreshing: boolean
  isRangeReversed: boolean
}

// 검색(SO 번호), 긴급도, 요청일 기간, 초기화, 새로고침 (지점 필터는 없도록 구성: 서버가 자기 지점만 보여줌)
export default function MyOrderFilters({
  params,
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
        placeholder="SO 번호 검색"
        aria-label="SO 번호 검색"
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

      <div className={styles.dateRange}>
        <DatePicker
          className={styles.dateInput}
          value={shownFrom}
          onChange={(from) => onChange({ from: from })}
          max={today()}
          aria-label="요청일 시작"
          aria-invalid={isRangeReversed}
        />
        ~
        <DatePicker
          className={styles.dateInput}
          value={params.to}
          onChange={(to) => onChange({ to: to })}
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
