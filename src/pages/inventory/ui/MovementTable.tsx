// 재고 변동 이력 표: 칸 정의만 하고 그리기, 정렬 버튼은 공통 DataTable이 담당
// 이력은 고치거나 지울 수 없는 기록이라 체크 선택, 행 메뉴 없음
import type { ReactNode } from 'react'
import dayjs from 'dayjs'
import { Badge } from '@/shared/ui/badge'
import { createDataTableColumnHelper, DataTable } from '@/shared/ui/data-table'
import {
  getReasonLabel,
  MOVEMENT_SOURCE_LABEL,
  MOVEMENT_TYPE_LABEL,
  MOVEMENT_TYPE_TONE,
} from '../model/constants'
import { formatChange, formatQuantity } from '../model/format'
import type { StockMovement } from '../model/types'
import * as historyStyles from './InventoryHistoryPage/InventoryHistoryPage.css'
import * as styles from './InventoryPage/InventoryPage.css'

const column = createDataTableColumnHelper<StockMovement>()

// 위 큰 글자 + 아래 작은 회색 글자 (창고명/코드, 부품명/코드 등)
function Stack({ main, sub, title }: { main: ReactNode; sub?: ReactNode; title?: string }) {
  return (
    <span className={styles.cellStack}>
      <span className={styles.ellipsis} title={title}>
        {main}
      </span>
      {sub && <span className={`${styles.subText} ${styles.ellipsis}`}>{sub}</span>}
    </span>
  )
}

// 사유·원천: 무엇 때문에(사유, 원천 이름) + 어떤 문서인지(문서 번호, 없으면 메모)
function describeSource(movement: StockMovement) {
  const { sourceType, sourceNo, reasonCode, memo, type } = movement
  if (sourceType === 'ADJUSTMENT') {
    return { main: reasonCode ? getReasonLabel(reasonCode) : '재고 조정', sub: memo }
  }
  // 지점 주문은 본사 창고에서는 출고, 지점 창고에서는 입고로 같은 문서가 두 번 남음
  const main =
    sourceType === 'SALES_ORDER'
      ? `${MOVEMENT_SOURCE_LABEL.SALES_ORDER} ${MOVEMENT_TYPE_LABEL[type]}`
      : MOVEMENT_SOURCE_LABEL[sourceType]
  return { main, sub: sourceNo ?? memo }
}

function Quantity({ movement }: { movement: StockMovement }) {
  const toneClass = movement.quantity > 0 ? historyStyles.quantityPlus : historyStyles.quantityMinus
  return (
    <span className={styles.numberCell}>
      <span className={toneClass}>{formatChange(movement.quantity)}</span>
      {movement.unit && <span className={historyStyles.unit}>{movement.unit}</span>}
    </span>
  )
}

// 칸 id는 서버 정렬 항목 이름과 같음 (정렬은 발생 시각만 가능)
const COLUMNS = column.columns([
  column.accessor('occurredAt', {
    header: '일시',
    // 날짜 아래 작은 시각 => 날짜와 시각을 붙여 쓰지 않아 읽기 쉽게 (이력은 시각까지 필요)
    cell: ({ getValue }) => (
      <Stack
        main={dayjs(getValue()).format('YYYY-MM-DD')}
        sub={dayjs(getValue()).format('HH:mm')}
      />
    ),
  }),
  column.accessor('itemName', {
    id: 'item',
    header: '부품',
    enableSorting: false,
    cell: ({ row }) => (
      <Stack
        main={row.original.itemName ?? row.original.sku}
        sub={row.original.itemName ? row.original.sku : undefined}
        title={row.original.itemName ?? undefined}
      />
    ),
  }),
  column.accessor('warehouseName', {
    header: '창고',
    enableSorting: false,
    cell: ({ row }) => <Stack main={row.original.warehouseName} sub={row.original.warehouseCode} />,
  }),
  column.accessor('type', {
    header: '유형',
    enableSorting: false,
    cell: ({ getValue }) => (
      <Badge tone={MOVEMENT_TYPE_TONE[getValue()]}>{MOVEMENT_TYPE_LABEL[getValue()]}</Badge>
    ),
  }),
  column.accessor('quantity', {
    header: '수량',
    enableSorting: false,
    cell: ({ row }) => <Quantity movement={row.original} />,
  }),
  column.accessor('balanceAfter', {
    header: '이동 후 재고',
    enableSorting: false,
    cell: ({ getValue }) => <span className={styles.numberCell}>{formatQuantity(getValue())}</span>,
  }),
  column.display({
    id: 'source',
    header: '사유 · 원천',
    cell: ({ row }) => {
      const { main, sub } = describeSource(row.original)
      const title = [main, sub].filter(Boolean).join(' · ')
      return (
        <span className={historyStyles.reasonCell}>
          <Stack main={main} sub={sub} title={title} />
        </span>
      )
    },
  }),
  column.accessor('performedBy', {
    header: '처리자',
    enableSorting: false,
    // 이름은 User 서비스 연동 전까지 null => 사번만
    cell: ({ row }) => (
      <Stack
        main={row.original.performedByName ?? row.original.performedBy}
        sub={row.original.performedByName ? row.original.performedBy : undefined}
      />
    ),
  }),
])

type Props = {
  movements: StockMovement[] | undefined
  isPending: boolean
  isError: boolean
  isUpdating: boolean
  emptyMessage: string
  sort: string
  onSortChange: (sort: string | undefined) => void
  renderToolbar?: () => ReactNode // 필터 줄 오른쪽 (CSV 내보내기)
}

export default function MovementTable({
  movements,
  isPending,
  isError,
  isUpdating,
  emptyMessage,
  sort,
  onSortChange,
  renderToolbar,
}: Props) {
  return (
    // 모든 칸의 제목과 값을 칸 가운데에 맞춤 (재고 현황과 같음)
    <div className={styles.centeredTable}>
      <DataTable
        columns={COLUMNS}
        data={movements}
        getRowId={(movement) => String(movement.id)}
        isPending={isPending}
        isError={isError}
        isUpdating={isUpdating}
        emptyMessage={emptyMessage}
        sort={sort}
        onSortChange={onSortChange}
        renderToolbar={renderToolbar}
      />
    </div>
  )
}
