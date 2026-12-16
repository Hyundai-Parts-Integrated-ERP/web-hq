import refreshIcon from '@/shared/assets/icons/line/refresh.svg'
import { useSearchKeyword } from '@/shared/lib'
import { SearchInput } from '@/shared/ui/search-input'
import { Select } from '@/shared/ui/select'
import { CATEGORY_OPTIONS, KEYWORD_MAX_LENGTH, STATUS_FILTER_LABEL } from '../model/constants'
import type { PartSearchParams } from '../model/types'
import type { PartSearchChanges } from '../model/usePartSearchParams'
import * as styles from './PartsPage/PartsPage.css'

const ICON_SIZE_PX = 18
const ALL = 'ALL'

const CATEGORY_SELECT_OPTIONS = [
  { value: ALL, label: '분류 전체' },
  ...CATEGORY_OPTIONS.map((category) => ({ value: category, label: category })),
]

// 상태는 "전체"도 주소에 남김 => 기본값(활성)과 구분
const STATUS_SELECT_OPTIONS = (['ACTIVE', 'INACTIVE', 'ALL'] as const).map((status) => ({
  value: status,
  label: STATUS_FILTER_LABEL[status],
}))

type Props = {
  params: PartSearchParams
  onChange: (changes: PartSearchChanges) => void
  onReset: () => void
  onRefresh: () => void
  isRefreshing: boolean
}

export default function PartFilters({ params, onChange, onReset, onRefresh, isRefreshing }: Props) {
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
        placeholder="부품명, 부품코드 검색"
        aria-label="부품명 또는 부품코드 검색"
      />
      <Select
        value={params.category ?? ALL}
        onValueChange={(category) =>
          onChange({ category: category === ALL ? undefined : category })
        }
        options={CATEGORY_SELECT_OPTIONS}
        aria-label="분류 필터"
        className={styles.filterSelect}
      />
      <Select
        value={params.status}
        onValueChange={(status) => onChange({ status })}
        options={STATUS_SELECT_OPTIONS}
        aria-label="상태 필터"
        className={styles.filterSelect}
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
