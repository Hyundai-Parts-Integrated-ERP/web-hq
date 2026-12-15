import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import { ROLE_LABEL } from '@/entities/session'
import refreshIcon from '@/shared/assets/icons/line/refresh.svg'
import { SearchInput } from '@/shared/ui/search-input'
import { Select } from '@/shared/ui/select'
import { STATUS_LABEL, TENANCY_OPTIONS } from '../model/constants'
import type { UserSearchParams } from '../model/types'
import type { UserSearchChanges } from '../model/useUserSearchParams'
import * as styles from './UsersPage/UsersPage.css'

const SEARCH_DELAY_MS = 300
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
  const urlKeyword = params.keyword ?? ''
  const [keyword, setKeyword] = useState(urlKeyword)
  const timeRef = useRef<number | undefined>(undefined)

  // 뒤로 앞으로 가기(POP)를 하면 검색어가 같은 기록끼리 이동해도 입력창을 주소에 맞춤
  // => 입력창 값이 바뀌므로 남아 있던 검색 예약도 아래 검사에서 버려짐
  const { key: locationKey } = useLocation()
  const navigationType = useNavigationType()
  const [prevLocationKey, setPrevLocationKey] = useState(locationKey)
  const isHistoryMove = locationKey !== prevLocationKey && navigationType === 'POP'
  if (locationKey !== prevLocationKey) setPrevLocationKey(locationKey)

  // 그 밖의 방법으로 주소의 검색어가 바뀌어도 입력창을 맞춤 (메뉴 다시 누르기 등)
  // 직접 입력해서 바뀐 경우(앞뒤 공백만 다름)는 입력 중인 글자를 그대로 둠
  const [prevUrlKeyword, setPrevUrlKeyword] = useState(urlKeyword)
  const isUrlKeywordChanged = urlKeyword !== prevUrlKeyword
  if (isUrlKeywordChanged) setPrevUrlKeyword(urlKeyword)
  if ((isHistoryMove || isUrlKeywordChanged) && urlKeyword !== keyword.trim()) {
    setKeyword(urlKeyword)
  }

  // 검색 예약이 실행될 때 쓸 최신 값
  // => 예약한 뒤 고른 필터를 되돌리지 않고, 입력창이 바뀌었으면(뒤로 가기 등) 예약을 버림
  const latestRef = useRef({ onChange, urlKeyword, keyword })
  useEffect(() => {
    latestRef.current = { onChange, urlKeyword, keyword }
  })

  // 화면을 떠날 때 남은 검색 예약 취소
  useEffect(() => () => window.clearTimeout(timeRef.current), [])

  // 뒤로/앞으로 가기를 하면 남은 검색 예약 취소 => 돌아간 주소를 덮어쓰거나 앞으로 가기 기록을 지우지 않게
  useEffect(() => {
    if (navigationType === 'POP') window.clearTimeout(timeRef.current)
  }, [locationKey, navigationType])

  const handleKeywordChange = (value: string) => {
    setKeyword(value)
    window.clearTimeout(timeRef.current)
    timeRef.current = window.setTimeout(() => {
      const latest = latestRef.current
      if (value !== latest.keyword) return
      const nextKeyword = value.trim()
      // 앞뒤 공백만 바뀐 경우는 검색어가 같으므로 다시 검색하지 않음 (1페이지로 돌아가는 것 방지)
      if (nextKeyword === latest.urlKeyword) return
      latest.onChange({ keyword: nextKeyword })
    }, SEARCH_DELAY_MS)
  }
  const handleReset = () => {
    window.clearTimeout(timeRef.current)
    setKeyword('')
    onReset()
  }

  return (
    <div className={styles.filters}>
      <SearchInput
        className={styles.search}
        value={keyword}
        onChange={(event) => handleKeywordChange(event.target.value)}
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
