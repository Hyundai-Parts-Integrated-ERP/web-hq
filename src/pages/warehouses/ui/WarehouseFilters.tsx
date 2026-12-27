import refreshIcon from '@/shared/assets/icons/line/refresh.svg'
import { useSearchKeyword } from '@/shared/lib'
import { SearchInput } from '@/shared/ui/search-input'
import { Select } from '@/shared/ui/select'
import {
  KEYWORD_MAX_LENGTH,
  STATUS_FILTER_LABEL,
  WAREHOUSE_TYPE_LABEL,
  WAREHOUSE_TYPES,
} from '../model/constants'
import type { Warehouse } from '@/entities/warehouse'
import type { WarehouseSearchParams } from '../model/types'
import type { WarehouseSearchChanges } from '../model/useWarehouseSearchParams'
import * as styles from './WarehousesPage/WarehousesPage.css'

const ICON_SIZE_PX = 18
// 전체 선택값: 창고 코드 규칙(영문, 숫자, 하이픈)에 맞지 않는 값 => 코드가 ALL인 창고와 겹치지 않게
const ALL = '__ALL__'

const TYPE_SELECT_OPTIONS = [
  { value: ALL, label: '유형 전체' },
  ...WAREHOUSE_TYPES.map((type) => ({ value: type, label: WAREHOUSE_TYPE_LABEL[type] })),
]

// 상태는 "전체"도 주소에 남김 => 기본값(활성)과 구분
const STATUS_SELECT_OPTIONS = (['ACTIVE', 'INACTIVE', 'ALL'] as const).map((status) => ({
  value: status,
  label: STATUS_FILTER_LABEL[status],
}))

type Props = {
  params: WarehouseSearchParams
  hqWarehouses: Warehouse[] // 담당 창고 필터 목록 (비활성 권역 창고도 지점이 남아 있을 수 있어 포함)
  onChange: (changes: WarehouseSearchChanges) => void
  onReset: () => void
  onRefresh: () => void
  isRefreshing: boolean
}

export default function WarehouseFilters({
  params,
  hqWarehouses,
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

  const supplyOptions = [
    { value: ALL, label: '담당 창고 전체' },
    ...hqWarehouses.map((warehouse) => ({ value: warehouse.code, label: warehouse.name })),
  ]

  return (
    <div className={styles.filters}>
      <SearchInput
        className={styles.search}
        value={keyword}
        onChange={(event) => changeKeyword(event.target.value)}
        maxLength={KEYWORD_MAX_LENGTH}
        placeholder="창고명, 코드 검색"
        aria-label="창고명 또는 창고 코드 검색"
      />
      <Select
        value={params.type ?? ALL}
        onValueChange={(type) => onChange({ type: type === ALL ? undefined : type })}
        options={TYPE_SELECT_OPTIONS}
        aria-label="유형 필터"
        className={styles.filterSelect}
      />
      <Select
        value={params.status}
        onValueChange={(status) => onChange({ status })}
        options={STATUS_SELECT_OPTIONS}
        aria-label="상태 필터"
        className={styles.filterSelect}
      />
      <Select
        value={params.supplyWarehouseCode ?? ALL}
        onValueChange={(code) => onChange({ supplyWarehouseCode: code === ALL ? undefined : code })}
        options={supplyOptions}
        aria-label="담당 창고 필터"
        className={`${styles.filterSelect} ${styles.supplySelect}`}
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
