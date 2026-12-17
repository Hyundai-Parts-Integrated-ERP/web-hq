// 재고 변동 이력 표: 칸 정의만 하고 그리기, 정렬 버튼은 공통 DataTable이 담당
// 이력은 고치거나 지울 수 없는 기록이라 체크 선택, 행 메뉴 없음
import type { ReactNode } from 'react'
import { formatDate, formatDateTime } from '@/shared/lib'
import { Badge } from '@/shared/ui/badge'
import { createDataTableColumnHelper, DataTable } from '@/shared/ui/data-table'
import { Tooltip } from '@/shared/ui/tooltip'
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

// 칸 폭: 모든 칸을 고정해서 넓은 화면에서는 같은 비율로 늘어남
// 제목 글자 사이 간격이 비슷하게 보이도록, 글자가 짧은 칸(유형, 수량)도 너무 좁지 않게 나눔
// 긴 부품코드, 부품명, 사유·원천은 ...으로 줄이고 마우스를 올리면 전체
const COLUMN_WIDTH_PX = {
  DATE: 112,
  SKU: 148,
  ITEM_NAME: 128,
  WAREHOUSE: 116,
  TYPE: 80,
  QUANTITY: 100,
  BALANCE: 116,
  REASON: 152,
  PERFORMER: 88,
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
    <span className={historyStyles.quantityCell}>
      <span className={`${styles.numberCell} ${toneClass}`}>{formatChange(movement.quantity)}</span>
      <span className={historyStyles.unit}>{movement.unit}</span>
    </span>
  )
}

// 칸 id는 서버 정렬 항목 이름과 같음 (정렬은 발생 시각만 가능)
const COLUMNS = column.columns([
  column.accessor('occurredAt', {
    meta: { width: COLUMN_WIDTH_PX.DATE },
    header: '일시',
    // 날짜만, 마우스를 올리면 시각까지 (재고 현황 최근 이동일과 같음)
    cell: ({ getValue }) => (
      <Tooltip content={formatDateTime(getValue())}>{formatDate(getValue())}</Tooltip>
    ),
  }),
  // 부품코드 | 부품명 두 칸 (재고 현황 표와 같음, 검색도 부품코드 기준)
  column.accessor('sku', {
    meta: { width: COLUMN_WIDTH_PX.SKU },
    header: '부품코드',
    enableSorting: false,
    cell: ({ getValue }) => (
      <span className={styles.ellipsis} title={getValue()}>
        {getValue()}
      </span>
    ),
  }),
  column.accessor('itemName', {
    meta: { width: COLUMN_WIDTH_PX.ITEM_NAME },
    header: '부품명',
    enableSorting: false,
    // 부품 정보가 없으면 "-", 길면 ...으로 줄이고 마우스를 올리면 전체 이름
    cell: ({ getValue }) => (
      <span className={styles.ellipsis} title={getValue() ?? undefined}>
        {getValue() ?? '-'}
      </span>
    ),
  }),
  column.accessor('warehouseName', {
    meta: { width: COLUMN_WIDTH_PX.WAREHOUSE },
    header: '창고',
    enableSorting: false,
    // 창고명만, 마우스를 올리면 창고 코드 (필터도 창고명으로 고름)
    cell: ({ row }) => (
      <Tooltip content={row.original.warehouseCode}>{row.original.warehouseName}</Tooltip>
    ),
  }),
  column.accessor('type', {
    meta: { width: COLUMN_WIDTH_PX.TYPE },
    header: '유형',
    enableSorting: false,
    cell: ({ getValue }) => (
      <Badge tone={MOVEMENT_TYPE_TONE[getValue()]}>{MOVEMENT_TYPE_LABEL[getValue()]}</Badge>
    ),
  }),
  column.accessor('quantity', {
    meta: { width: COLUMN_WIDTH_PX.QUANTITY },
    header: '수량',
    enableSorting: false,
    cell: ({ row }) => <Quantity movement={row.original} />,
  }),
  column.accessor('balanceAfter', {
    meta: { width: COLUMN_WIDTH_PX.BALANCE },
    header: '이동 후 재고',
    enableSorting: false,
    cell: ({ getValue }) => <span className={styles.numberCell}>{formatQuantity(getValue())}</span>,
  }),
  column.display({
    id: 'source',
    meta: { width: COLUMN_WIDTH_PX.REASON },
    header: '사유 · 원천',
    // 위: 사유(원천 이름), 아래: 문서 번호, 메모 (작은 회색), 각 줄 길면 ...으로 줄이고 마우스를 올리면 전체
    cell: ({ row }) => {
      const { main, sub } = describeSource(row.original)
      return (
        <span className={`${styles.cellStack} ${historyStyles.reasonCell}`}>
          <span className={styles.ellipsis} title={main}>
            {main}
          </span>
          {sub && (
            <span className={`${styles.subText} ${styles.ellipsis}`} title={sub}>
              {sub}
            </span>
          )}
        </span>
      )
    },
  }),
  column.accessor('performedBy', {
    meta: { width: COLUMN_WIDTH_PX.PERFORMER },
    header: '처리자',
    enableSorting: false,
    // 이름은 User 서비스 연동 전까지 null => 사번만
    cell: ({ row }) => {
      const { performedBy, performedByName } = row.original
      return performedByName ? (
        <Tooltip content={performedBy}>{performedByName}</Tooltip>
      ) : (
        performedBy
      )
    },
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
