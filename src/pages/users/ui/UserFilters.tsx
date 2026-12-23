import { ROLE_LABEL } from '@/entities/session'
import refreshIcon from '@/shared/assets/icons/line/refresh.svg'
import { useSearchKeyword } from '@/shared/lib'
import { SearchInput } from '@/shared/ui/search-input'
import { Select } from '@/shared/ui/select'
import { STATUS_LABEL, TENANCY_OPTIONS } from '../model/constants'
import type { UserSearchParams } from '../model/types'
import type { UserSearchChanges } from '../model/useUserSearchParams'
import * as styles from './UsersPage/UsersPage.css'

const ICON_SIZE_PX = 18

const ALL = 'ALL'

const ROLE_OPTIONS = [
  { value: ALL, label: '역할 전체' },
  ...Object.entries(ROLE_LABEL).map(([value, label]) => ({
    value,
    label,
  })),
]

const TENANCY_SELECT_OPTIONS = [
  { value: ALL, label: '소속 전체' },
  ...TENANCY_OPTIONS.map(({ code, name }) => ({ value: code, label: name })),
]

const STATUS_OPTIONS = [
  { value: ALL, label: '상태 전체' },
  ...Object.entries(STATUS_LABEL).map(([value, label]) => ({
    value,
    label,
  })),
]

// "전체"를 고르면 조건에서 뺌
const toParam = (value: string) => (value === ALL ? undefined : value)

type Props = {
  params: UserSearchParams
  onChange: (changes: UserSearchChanges) => void
  onReset: () => void
  onRefresh: () => void
  isRefreshing: boolean
}

export default function UserFilters({ params, onChange, onReset, onRefresh, isRefreshing }: Props) {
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
        placeholder="이름, 사번 검색"
        aria-label="이름 또는 사번 검색"
      />
      <Select
        value={params.role ?? ALL}
        onValueChange={(role) => onChange({ role: toParam(role) })}
        options={ROLE_OPTIONS}
        aria-label="역할 필터"
        className={styles.filterSelect}
      />
      <Select
        value={params.tenancyCode ?? ALL}
        onValueChange={(tenancyCode) => onChange({ tenancyCode: toParam(tenancyCode) })}
        options={TENANCY_SELECT_OPTIONS}
        aria-label="소속 필터"
        className={styles.filterSelect}
      />
      <Select
        value={params.status ?? ALL}
        onValueChange={(status) => onChange({ status: toParam(status) })}
        options={STATUS_OPTIONS}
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
