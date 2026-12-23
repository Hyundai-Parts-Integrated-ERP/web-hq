import refreshIcon from '@/shared/assets/icons/line/refresh.svg'
import { useSearchKeyword } from '@/shared/lib'
import { SearchInput } from '@/shared/ui/search-input'
import { Select } from '@/shared/ui/select'
import { KEYWORD_MAX_LENGTH, STATUS_FILTER_LABEL } from '../model/constants'
import type { VendorSearchParams } from '../model/types'
import type { VendorSearchChanges } from '../model/useVendorSearchParams'
import * as styles from './VendorsPage/VendorsPage.css'

const ICON_SIZE_PX = 18

const STATUS_SELECT_OPTIONS = (['ALL', 'ACTIVE', 'INACTIVE'] as const).map((status) => ({
  value: status,
  label: STATUS_FILTER_LABEL[status],
}))

type Props = {
  params: VendorSearchParams
  onChange: (changes: VendorSearchChanges) => void
  onReset: () => void
  onRefresh: () => void
  isRefreshing: boolean
}

export default function VendorFilters({
  params,
  onChange,
  onReset,
  onRefresh,
  isRefreshing,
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
        placeholder="공급사명, 코드 검색"
        aria-label="공급사명 또는 공급사 코드 검색"
      />
      {/* 기본값이 "전체"라 전체를 고르면 주소에서 지움 */}
      <Select
        value={params.status}
        onValueChange={(status) => onChange({ status: status === 'ALL' ? undefined : status })}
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
