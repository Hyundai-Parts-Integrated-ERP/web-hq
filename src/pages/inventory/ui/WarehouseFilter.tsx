import { useQuery } from '@tanstack/react-query'
import { Select } from '@/shared/ui/select'
import { warehousesQueryOptions } from '../api/inventoryQuery'
import type { Warehouse } from '../model/types'
import * as styles from './InventoryPage/InventoryPage.css'

const ALL = 'ALL'

// 지점 직원의 창고: 로그인 정보의 소속 창고 하나 (기획: 자기 지점 창고만, 다른 창고는 선택 불가)
export type BranchWarehouse = { code: string; name: string }

type Props = {
  value: string | undefined
  onChange: (warehouseCode: string | undefined) => void
  branchWarehouse?: BranchWarehouse // 지점 직원이면 있음
  className?: string // 화면마다 다른 폭 (기본은 재고 현황 필터 폭)
}

// 창고 필터 (재고 현황, 재고 변동 이력 공용)
// - 본사: 전체 창고에서 하나 선택 (비활성 창고도 재고와 이력은 남아 있어 목록에 두되 맨 아래)
// - 지점: 자기 창고 하나로 고정 (서버도 자기 창고만 줌)
export default function WarehouseFilter({ value, onChange, branchWarehouse, className }: Props) {
  const selectClassName = [styles.filterSelect, className].filter(Boolean).join(' ')
  if (branchWarehouse) {
    return (
      <Select
        value={branchWarehouse.code}
        onValueChange={() => undefined}
        options={[{ value: branchWarehouse.code, label: branchWarehouse.name }]}
        aria-label="창고 필터"
        className={selectClassName}
        disabled
      />
    )
  }
  return <HqWarehouseSelect value={value} onChange={onChange} className={selectClassName} />
}

// 창고 목록 순서: 활성 먼저, 그 안에서 권역 창고 => 지점, 같은 유형은 코드순
// 서버는 순서를 정하지 않음 => 비활성 테스트 창고가 맨 위에 오거나 권역 창고가 지점 사이에 섞였음
const TYPE_ORDER: Record<Warehouse['type'], number> = { HQ: 0, BRANCH: 1 }
const compareWarehouse = (a: Warehouse, b: Warehouse) =>
  Number(b.active) - Number(a.active) ||
  TYPE_ORDER[a.type] - TYPE_ORDER[b.type] ||
  a.code.localeCompare(b.code)

function HqWarehouseSelect({
  value,
  onChange,
  className,
}: Omit<Props, 'branchWarehouse'> & { className: string }) {
  const { data: warehouses = [] } = useQuery(warehousesQueryOptions())
  const options = [
    { value: ALL, label: '창고 전체' },
    ...warehouses.toSorted(compareWarehouse).map((warehouse) => ({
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
      className={className}
    />
  )
}
