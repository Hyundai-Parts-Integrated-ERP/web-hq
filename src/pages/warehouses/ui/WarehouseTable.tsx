// 창고 표: 칸 정의만 하고 그리기, 정렬 버튼은 공통 DataTable이 담당
import { createContext, use } from 'react'
import { Badge } from '@/shared/ui/badge'
import { createDataTableColumnHelper, DataTable } from '@/shared/ui/data-table'
import {
  ACTIVE_LABEL,
  ACTIVE_TONE,
  WAREHOUSE_TYPE_LABEL,
  WAREHOUSE_TYPE_TONE,
} from '../model/constants'
import type { Warehouse } from '@/entities/warehouse'
import WarehouseRowMenu, { type WarehouseRowAction } from './WarehouseRowMenu/WarehouseRowMenu'
import * as styles from './WarehousesPage/WarehousesPage.css'

const column = createDataTableColumnHelper<Warehouse>()
const ADDRESS_COLUMN_WIDTH_PX = 280 // 주소가 가장 길어서 다른 칸보다 넓게

// 담당 창고 이름, 담당 지점 수: 전체 창고 목록에서 계산한 값
// 칸 정의는 컴포넌트 밖에 한 번만 만들어서 props 대신 context로 넘김
type WarehouseLookup = {
  nameByCode: Map<string, string>
  branchCountBySupply: Map<string, number>
}
const WarehouseLookupContext = createContext<WarehouseLookup | null>(null)

function SupplyWarehouseCell({ warehouse }: { warehouse: Warehouse }) {
  const lookup = use(WarehouseLookupContext)
  const code = warehouse.supplyWarehouseCode
  if (!code) return <span className={styles.empty}>-</span>
  return <span title={code}>{lookup?.nameByCode.get(code) ?? code}</span>
}

// 권역 창고는 주소 아래에 담당 지점 수 (Figma)
function AddressCell({ warehouse }: { warehouse: Warehouse }) {
  const lookup = use(WarehouseLookupContext)
  const address = warehouse.address ?? '-'
  const branchCount = lookup?.branchCountBySupply.get(warehouse.code) ?? 0
  return (
    <span className={styles.cellStack}>
      <span className={styles.ellipsis} title={address}>
        {address}
      </span>
      {warehouse.type === 'HQ' && <span className={styles.subText}>담당 지점 {branchCount}곳</span>}
    </span>
  )
}

// 칸 id는 정렬 항목 이름과 같음 => 정렬하면 주소에 sort=name,asc로 남음
const COLUMNS = column.columns([
  column.accessor('code', {
    header: '창고코드',
    cell: ({ getValue }) => <span className={styles.code}>{getValue()}</span>,
  }),
  column.accessor('name', {
    header: '창고명',
    cell: ({ getValue }) => (
      <span className={styles.ellipsis} title={getValue()}>
        {getValue()}
      </span>
    ),
  }),
  column.accessor('type', {
    header: '유형',
    cell: ({ getValue }) => (
      <Badge tone={WAREHOUSE_TYPE_TONE[getValue()]}>{WAREHOUSE_TYPE_LABEL[getValue()]}</Badge>
    ),
  }),
  column.accessor('supplyWarehouseCode', {
    header: '담당 창고',
    cell: ({ row }) => <SupplyWarehouseCell warehouse={row.original} />,
  }),
  column.accessor('address', {
    header: '주소',
    enableSorting: false,
    meta: { width: ADDRESS_COLUMN_WIDTH_PX },
    cell: ({ row }) => <AddressCell warehouse={row.original} />,
  }),
  column.accessor('active', {
    header: '상태',
    cell: ({ getValue }) => (
      <Badge tone={ACTIVE_TONE[`${getValue()}`]}>{ACTIVE_LABEL[`${getValue()}`]}</Badge>
    ),
  }),
])

type Props = {
  warehouses: Warehouse[] | undefined // 지금 페이지 창고
  lookup: WarehouseLookup
  isPending: boolean
  isError: boolean
  isUpdating: boolean // 새 목록을 받는 중 => 행 메뉴 막음
  sort: string
  onSortChange: (sort: string | undefined) => void // undefined면 주소에서 sort를 지워 기본 정렬
  onAction: (action: WarehouseRowAction, warehouse: Warehouse) => void
  canManage: boolean // ADMIN, HQ_MANAGER만 행 메뉴(⋯) 칸이 보임
}

// 창고는 체크 선택, 내보내기가 없음 (기획) => 행 메뉴로만 작업
export default function WarehouseTable({
  warehouses,
  lookup,
  isPending,
  isError,
  isUpdating,
  sort,
  onSortChange,
  onAction,
  canManage,
}: Props) {
  return (
    <WarehouseLookupContext value={lookup}>
      <div className={styles.centeredTable}>
        <DataTable
          columns={COLUMNS}
          data={warehouses}
          getRowId={(warehouse) => warehouse.code}
          getRowLabel={(warehouse) => warehouse.name}
          isPending={isPending}
          isError={isError}
          isUpdating={isUpdating}
          emptyMessage="조건에 맞는 창고가 없습니다."
          sort={sort}
          onSortChange={onSortChange}
          renderRowActions={
            canManage
              ? (warehouse) => (
                  <WarehouseRowMenu
                    warehouse={warehouse}
                    onAction={onAction}
                    disabled={isUpdating}
                  />
                )
              : undefined
          }
        />
      </div>
    </WarehouseLookupContext>
  )
}
