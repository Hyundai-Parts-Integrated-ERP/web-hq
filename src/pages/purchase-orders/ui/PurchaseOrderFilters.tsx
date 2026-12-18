import { useQuery } from '@tanstack/react-query'
import refreshIcon from '@/shared/assets/icons/line/refresh.svg'
import { useSearchKeyword } from '@/shared/lib'
import { DatePicker } from '@/shared/ui/date-picker'
import { SearchInput } from '@/shared/ui/search-input'
import { Select } from '@/shared/ui/select'
import { vendorOptionsQueryOptions } from '../api/purchaseOrderQuery'
import { KEYWORD_MAX_LENGTH } from '../model/constants'
import { today } from '../model/period'
import type { PurchaseOrderSearchParams } from '../model/types'
import type { PurchaseOrderSearchChanges } from '../model/usePurchaseOrderSearchParams'
import * as styles from './PurchaseOrdersPage/PurchaseOrdersPage.css'

const ICON_SIZE_PX = 18
// 공급사 코드와 겹치지 않는 값 (코드가 ALL인 공급사가 있어도 "전체"와 구분, 창고 필터와 같은 방식)
const ALL_VENDORS = '__ALL__'

type Props = {
  params: PurchaseOrderSearchParams
  shownFrom: string // 날짜 칸에 보이는 시작일 (365일을 넘으면 당긴 날짜)
  onChange: (changes: PurchaseOrderSearchChanges) => void
  onReset: () => void
  onRefresh: () => void
  isRefreshing: boolean
  isRangeReversed: boolean
}

export default function PurchaseOrderFilters({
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

  // 거래를 멈춘 공급사의 지난 주문도 찾을 수 있게 비활성 공급사까지
  const { data: vendors = [] } = useQuery(vendorOptionsQueryOptions())
  const vendorSelectOptions = [
    { value: ALL_VENDORS, label: '공급사 전체' },
    ...vendors.map((vendor) => ({ value: vendor.code, label: vendor.name })),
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
        placeholder="PO 번호 검색"
        aria-label="PO 번호 검색"
      />
      <Select
        value={params.vendorCode ?? ALL_VENDORS}
        onValueChange={(vendorCode) =>
          onChange({ vendorCode: vendorCode === ALL_VENDORS ? undefined : vendorCode })
        }
        options={vendorSelectOptions}
        aria-label="공급사 필터"
        className={styles.vendorSelect}
      />

      <div className={styles.dateRange}>
        <DatePicker
          className={styles.dateInput}
          value={shownFrom}
          onChange={(from) => onChange({ from })}
          max={today()}
          aria-label="작성일 시작"
          aria-invalid={isRangeReversed}
        />
        ~
        <DatePicker
          className={styles.dateInput}
          value={params.to}
          onChange={(to) => onChange({ to })}
          max={today()}
          aria-label="작성일 끝"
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
