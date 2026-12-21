// 내 지점 발주 표: 칸 정의만 하고 그리기, 정렬 버튼은 공통 DataTable이 담당
import { useAtomValue } from 'jotai'
import { createContext, use } from 'react'
import { userAtom } from '@/entities/session'
import { Badge } from '@/shared/ui/badge'
import { createDataTableColumnHelper, DataTable } from '@/shared/ui/data-table'
import { Tooltip } from '@/shared/ui/tooltip'
import { PRIORITY_LABEL, STATUS_LABEL, STATUS_TONE } from '../model/constants'
import { formatAmount, formatCount } from '../model/format'
import { daysUntil } from '../model/period'
import type { SalesOrderSummary } from '../model/types'
import MyOrderRowMenu from './MyOrderRowMenu/MyOrderRowMenu'
import { getRowMenuItems, type MyOrderRowAction } from './MyOrderRowMenu/rowMenuItems'
import * as styles from './MyOrdersPage/MyOrdersPage.css'

const column = createDataTableColumnHelper<SalesOrderSummary>()
const SO_NUMBER_COLUMN_WIDTH_PX = 150
const PRIORITY_COLUMN_WIDTH_PX = 72
const ITEM_COLUMN_WIDTH_PX = 160
const DATE_COLUMN_WIDTH_PX = 110
const DESIRED_DATE_COLUMN_WIDTH_PX = 120
const COUNT_COLUMN_WIDTH_PX = 90
const AMOUNT_COLUMN_WIDTH_PX = 120
const REQUESTED_COLUMN_WIDTH_PX = 90
const STATUS_COLUMN_WIDTH_PX = 90

type MyOrderTableActions = {
  onOpenDetail: (order: SalesOrderSummary) => void
  isUpdating: boolean
}
const MyOrderTableActionsContext = createContext<MyOrderTableActions | null>(null)

// SO 번호를 누르면 상세
function SoNumberButton({ order }: { order: SalesOrderSummary }) {
  const actions = use(MyOrderTableActionsContext)
  return (
    <button
      type="button"
      className={styles.soNumberButton}
      onClick={() => actions?.onOpenDetail(order)}
      disabled={actions?.isUpdating}
    >
      {order.soNumber}
    </button>
  )
}

// 도착 희망일 : 지연이면 코랄색 표기 + 말풍선 D + N, 도착 대기인데 오늘이면 오늘
function DesiredDate({ order }: { order: SalesOrderSummary }) {
  const { desiredDate, status, delayed } = order
  const days = daysUntil(desiredDate)
  if (delayed) {
    return (
      <Tooltip content={`D+${Math.max(-days, 1)}`}>
        <span className={styles.lateDate}>{desiredDate}</span>
      </Tooltip>
    )
  }
  if (status === 'APPROVED' && days === 0) {
    return <Tooltip content="오늘">{desiredDate}</Tooltip>
  }
  return desiredDate
}

// 칸 ID는 정렬 항목 이름과 같음 => 정렬하면 주소에 sort = desiredDate, asc로 남음
const COLUMNS = column.columns([
  column.accessor('soNumber', {
    header: 'SO 번호',
    enableSorting: false,
    meta: { width: SO_NUMBER_COLUMN_WIDTH_PX },
    cell: ({ row }) => <SoNumberButton order={row.original} />,
  }),
  column.accessor('priority', {
    header: '긴급도',
    enableSorting: false,
    meta: { width: PRIORITY_COLUMN_WIDTH_PX },
    cell: ({ getValue }) => (
      <span className={getValue() === 'URGENT' ? styles.urgentText : styles.mutedText}>
        {PRIORITY_LABEL[getValue()]}
      </span>
    ),
  }),
  // 첫 부품명만 한 줄로, 마우스를 올리면 전체 이름 + 그 외 N 건
  column.accessor('name', {
    header: '품목',
    enableSorting: false,
    meta: { width: ITEM_COLUMN_WIDTH_PX },
    cell: ({ row }) => {
      const { name, lineCount } = row.original
      const label = lineCount > 1 ? `${name} 외 ${formatCount(lineCount - 1)}건` : name

      return (
        <Tooltip content={label}>
          <span className={styles.ellipsis}>{name}</span>
        </Tooltip>
      )
    },
  }),
  column.accessor('requestedAt', {
    header: '요청일',
    meta: { width: DATE_COLUMN_WIDTH_PX },
    cell: ({ getValue }) => <span className={styles.numberCell}>{getValue()}</span>,
  }),
  column.accessor('desiredDate', {
    header: '도착 희망일',
    meta: { width: DESIRED_DATE_COLUMN_WIDTH_PX },
    cell: ({ row }) => (
      <span className={styles.numberCell}>
        <DesiredDate order={row.original} />
      </span>
    ),
  }),
  column.accessor('totalQuantity', {
    header: '총 수량',
    meta: { width: COUNT_COLUMN_WIDTH_PX },
    cell: ({ getValue }) => <span className={styles.numberCell}>{formatCount(getValue())}</span>,
  }),
  column.accessor('totalAmount', {
    header: '총 금액',
    enableSorting: false,
    meta: { width: AMOUNT_COLUMN_WIDTH_PX },
    cell: ({ getValue }) => <span className={styles.numberCell}>{formatAmount(getValue())}</span>,
  }),

  // 같은 지점 안에서 누가 요청했는지 확인 (직원은 본인 요청만 취소할 수 있어서 필요)
  column.accessor('requestedBy', {
    header: '요청자',
    enableSorting: false,
    meta: { width: REQUESTED_COLUMN_WIDTH_PX },
    cell: ({ getValue }) => <span className={styles.mutedText}>{getValue()}</span>,
  }),
  column.accessor('status', {
    header: '상태',
    enableSorting: false,
    meta: { width: STATUS_COLUMN_WIDTH_PX },
    cell: ({ getValue }) => (
      <Badge tone={STATUS_TONE[getValue()]}>{STATUS_LABEL[getValue()]}</Badge>
    ),
  }),
])

type Props = {
  orders: SalesOrderSummary[] | undefined
  isPending: boolean
  isError: boolean
  isUpdating: boolean // 새 목록을 받는 중 => 행 메뉴 막음
  sort: string
  onSortChange: (sort: string | undefined) => void
  onAction: (action: MyOrderRowAction, order: SalesOrderSummary) => void
  onOpenDetail: (order: SalesOrderSummary) => void
}

export default function MyOrderTable({
  orders,
  isPending,
  isError,
  isUpdating,
  sort,
  onSortChange,
  onAction,
  onOpenDetail,
}: Props) {
  const user = useAtomValue(userAtom)

  return (
    <MyOrderTableActionsContext value={{ onOpenDetail, isUpdating }}>
      <div className={styles.centeredTable}>
        <DataTable
          columns={COLUMNS}
          data={orders}
          getRowId={(order) => order.soNumber}
          isPending={isPending}
          isError={isError}
          isUpdating={isUpdating}
          emptyMessage="조건에 맞는 발주 요청이 없습니다."
          sort={sort}
          onSortChange={onSortChange}
          onRowClick={onOpenDetail}
          renderRowActions={(order) => {
            const items = getRowMenuItems(order, user)
            return (
              items && (
                <MyOrderRowMenu
                  order={order}
                  items={items}
                  onAction={onAction}
                  disabled={isUpdating}
                />
              )
            )
          }}
        />
      </div>
    </MyOrderTableActionsContext>
  )
}
