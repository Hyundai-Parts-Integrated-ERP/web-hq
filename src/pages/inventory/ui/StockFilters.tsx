import { useQuery } from '@tanstack/react-query'
import refreshIcon from '@/shared/assets/icons/line/refresh.svg'
import { useSearchKeyword } from '@/shared/lib'
import { SearchInput } from '@/shared/ui/search-input'
import { Select } from '@/shared/ui/select'
import { warehousesQueryOptions } from '../api/inventoryQuery'
import { KEYWORD_MAX_LENGTH, STOCK_STATUS_LABEL, STOCK_STATUSES } from '../model/constants'
import type { StockSearchParams } from '../model/types'
import type { StockSearchChanges } from '../model/useStockSearchParams'
import * as styles from './InventoryPage/InventoryPage.css'

const ICON_SIZE_PX = 18
const ALL = 'ALL'

const STATUS_SELECT_OPTIONS = [
  { value: ALL, label: '상태 전체' },
  ...STOCK_STATUSES.map((status) => ({ value: status, label: STOCK_STATUS_LABEL[status] })),
]

// 지점 직원의 창고: 로그인 정보의 소속 창고 하나 (기획: 자기 지점 창고만, 다른 창고는 선택 불가)
type BranchWarehouse = { code: string; name: string }

type Props = {
  params: StockSearchParams
  onChange: (changes: StockSearchChanges) => void
  onReset: () => void
  onRefresh: () => void
  isRefreshing: boolean
  branchWarehouse?: BranchWarehouse // 지점 직원이면 있음
}

export default function StockFilters({
  params,
  onChange,
  onReset,
  onRefresh,
  isRefreshing,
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
      {/* 서버 재고 검색은 부품코드만 (부품명은 서버 미지원) */}
      <SearchInput
        className={styles.search}
        value={keyword}
        onChange={(event) => changeKeyword(event.target.value)}
        maxLength={KEYWORD_MAX_LENGTH}
        placeholder="부품코드 검색"
        aria-label="부품코드 검색"
      />
      {branchWarehouse ? (
        // 지점: 자기 창고 하나로 고정 (서버도 자기 창고만 줌)
        <Select
          value={branchWarehouse.code}
          onValueChange={() => undefined}
          options={[{ value: branchWarehouse.code, label: branchWarehouse.name }]}
          aria-label="창고 필터"
          className={styles.filterSelect}
          disabled
        />
      ) : (
        <WarehouseSelect
          value={params.warehouseCode}
          onChange={(warehouseCode) => onChange({ warehouseCode })}
        />
      )}
      <Select
        value={params.status ?? ALL}
        onValueChange={(status) => onChange({ status: status === ALL ? undefined : status })}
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

type WarehouseSelectProps = {
  value: string | undefined
  onChange: (warehouseCode: string | undefined) => void
}

// 본사: 전체 창고에서 하나 선택 (비활성 창고도 재고는 남아 있어 목록에 둠)
function WarehouseSelect({ value, onChange }: WarehouseSelectProps) {
  const { data: warehouses = [] } = useQuery(warehousesQueryOptions())
  const options = [
    { value: ALL, label: '창고 전체' },
    ...warehouses.map((warehouse) => ({
      value: warehouse.code,
      label: warehouse.active ? warehouse.name : `${warehouse.name} (비활성)`,
    })),
  ]

  return (
    <Select
      // 창고 목록을 받기 전에도 주소의 창고가 빈칸으로 보이지 않게 목록에 없으면 "창고 전체"
      value={value && warehouses.some((warehouse) => warehouse.code === value) ? value : ALL}
      onValueChange={(code) => onChange(code === ALL ? undefined : code)}
      options={options}
      aria-label="창고 필터"
      className={styles.filterSelect}
    />
  )
}
