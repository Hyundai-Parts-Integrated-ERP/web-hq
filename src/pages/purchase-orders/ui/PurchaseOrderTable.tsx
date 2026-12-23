// 구매 주문 표: 칸 정의만 하고 그리기, 정렬 버튼은 공통 DataTable이 담당
import { createContext, use } from 'react'
import { formatDate } from '@/shared/lib'
import { Badge } from '@/shared/ui/badge'
import { createDataTableColumnHelper, DataTable } from '@/shared/ui/data-table'
import { STATUS_LABEL, STATUS_TONE } from '../model/constants'
import { formatAmount, formatCount } from '../model/format'
import { daysUntil } from '../model/period'
import type { PurchaseOrderSummary } from '../model/types'
import PurchaseOrderRowMenu from './PurchaseOrderRowMenu/PurchaseOrderRowMenu'
import { getRowMenuItems, type PurchaseOrderRowAction } from './PurchaseOrderRowMenu/rowMenuItems'
import * as styles from './PurchaseOrdersPage/PurchaseOrdersPage.css'

const column = createDataTableColumnHelper<PurchaseOrderSummary>()
const PO_NUMBER_COLUMN_WIDTH_PX = 140 // PO-2026-0001
const VENDOR_COLUMN_WIDTH_PX = 130 // 공급사명 + 코드 두 줄
const DATE_COLUMN_WIDTH_PX = 120 // 2026-12-17 + 정렬 아이콘
const EXPECTED_DATE_COLUMN_WIDTH_PX = 170 // 날짜 + (D+12): 숨겨 있어도 자리는 둠 => 마우스를 올렸을 때 잘리지 않게
const COUNT_COLUMN_WIDTH_PX = 82 // 품목 수, 총 수량: 제목 사이가 붙어 보이지 않게
const WAREHOUSE_COLUMN_WIDTH_PX = 90 // "서울 창고"처럼 짧은 창고명
const AMOUNT_COLUMN_WIDTH_PX = 120
const STATUS_COLUMN_WIDTH_PX = 90

type PurchaseOrderTableActions = {
  onOpenDetail: (order: PurchaseOrderSummary) => void
  isUpdating: boolean
}
const PurchaseOrderTableActionsContext = createContext<PurchaseOrderTableActions | null>(null)

// PO 번호를 누르면 상세 (줄 아무 곳을 눌러도 열림)
// 버튼이라 키보드(Tab, Enter)로도 열 수 있음 => 메뉴가 없는 입고 완료, 취소 주문도 상세를 볼 수 있음
function PoNumberButton({ order }: { order: PurchaseOrderSummary }) {
  const actions = use(PurchaseOrderTableActionsContext)
  return (
    <button
      type="button"
      className={styles.poNumberButton}
      onClick={() => actions?.onOpenDetail(order)}
      disabled={actions?.isUpdating}
    >
      {order.poNumber}
    </button>
  )
}

// 도착 예정일: 입고 대기인데 날짜가 지났으면 빨간 날짜 + (D+N), 오늘이면 (오늘)
// 작성 중, 입고 완료, 취소는 늦어도 표시하지 않음 (서버 지연 건수와 같은 기준)
function ExpectedDate({ order }: { order: PurchaseOrderSummary }) {
  const { expectedDate, status } = order
  if (!expectedDate) return '-'
  if (status !== 'CONFIRMED') return expectedDate

  const days = daysUntil(expectedDate)
  if (days > 0) return expectedDate
  if (days === 0) {
    return (
      <span className={styles.dateWithNote}>
        {expectedDate}
        <span className={styles.dateNote}>(오늘)</span>
      </span>
    )
  }
  return (
    <span className={`${styles.dateWithNote} ${styles.lateDate}`}>
      {expectedDate}
      <span className={styles.dateNote}>(D+{-days})</span>
    </span>
  )
}

// 칸 id는 정렬 항목 이름과 같음 => 정렬하면 주소에 sort=totalAmount,desc로 남음
// 서버 정렬이 PO 번호, 작성일, 도착 예정일, 총 금액뿐이라 나머지 칸은 정렬 버튼 없음
const COLUMNS = column.columns([
  column.accessor('poNumber', {
    header: 'PO 번호',
    meta: { width: PO_NUMBER_COLUMN_WIDTH_PX },
    cell: ({ row }) => <PoNumberButton order={row.original} />,
  }),
  column.accessor('vendorName', {
    header: '공급사',
    enableSorting: false,
    meta: { width: VENDOR_COLUMN_WIDTH_PX },
    cell: ({ row }) => (
      <span className={styles.ellipsis} title={row.original.vendorName}>
        {row.original.vendorName}
        <span className={styles.subCode}>{row.original.vendorCode}</span>
      </span>
    ),
  }),
  column.accessor('warehouseName', {
    header: '입고 창고',
    meta: { width: WAREHOUSE_COLUMN_WIDTH_PX },
    enableSorting: false,
    cell: ({ getValue }) => (
      <span className={styles.ellipsis} title={getValue()}>
        {getValue()}
      </span>
    ),
  }),
  column.accessor('createdAt', {
    header: '작성일',
    meta: { width: DATE_COLUMN_WIDTH_PX },
    cell: ({ getValue }) => <span className={styles.numberCell}>{formatDate(getValue())}</span>,
  }),
  column.accessor('expectedDate', {
    header: '도착 예정일',
    meta: { width: EXPECTED_DATE_COLUMN_WIDTH_PX },
    cell: ({ row }) => (
      <span className={styles.numberCell}>
        <ExpectedDate order={row.original} />
      </span>
    ),
  }),
  column.accessor('lineCount', {
    header: '품목 수',
    meta: { width: COUNT_COLUMN_WIDTH_PX },
    enableSorting: false,
    cell: ({ getValue }) => <span className={styles.numberCell}>{formatCount(getValue())}</span>,
  }),
  // 한 주문에 단위(EA, SET 등)가 섞일 수 있고 목록에 단위가 없어 숫자만
  column.accessor('totalQuantity', {
    header: '총 수량',
    meta: { width: COUNT_COLUMN_WIDTH_PX },
    enableSorting: false,
    cell: ({ getValue }) => <span className={styles.numberCell}>{formatCount(getValue())}</span>,
  }),
  column.accessor('totalAmount', {
    header: '총 금액',
    meta: { width: AMOUNT_COLUMN_WIDTH_PX },
    cell: ({ getValue }) => <span className={styles.numberCell}>{formatAmount(getValue())}</span>,
  }),
  column.accessor('status', {
    header: '상태',
    meta: { width: STATUS_COLUMN_WIDTH_PX },
    enableSorting: false,
    cell: ({ getValue }) => (
      <Badge tone={STATUS_TONE[getValue()]}>{STATUS_LABEL[getValue()]}</Badge>
    ),
  }),
])

type Props = {
  orders: PurchaseOrderSummary[] | undefined
  isPending: boolean
  isError: boolean
  isUpdating: boolean // 새 목록을 받는 중 => 행 메뉴 막음
  sort: string
  onSortChange: (sort: string | undefined) => void // undefined면 주소에서 sort를 지워 기본 정렬
  onAction: (action: PurchaseOrderRowAction, order: PurchaseOrderSummary) => void
  onOpenDetail: (order: PurchaseOrderSummary) => void
  canCancel: boolean // ADMIN, HQ_MANAGER만 메뉴에 취소가 있음
}

export default function PurchaseOrderTable({
  orders,
  isPending,
  isError,
  isUpdating,
  sort,
  onSortChange,
  onAction,
  onOpenDetail,
  canCancel,
}: Props) {
  return (
    <PurchaseOrderTableActionsContext value={{ onOpenDetail, isUpdating }}>
      <div className={styles.centeredTable}>
        <DataTable
          columns={COLUMNS}
          data={orders}
          getRowId={(order) => order.poNumber}
          isPending={isPending}
          isError={isError}
          isUpdating={isUpdating}
          emptyMessage="조건에 맞는 구매 주문이 없습니다."
          sort={sort}
          onSortChange={onSortChange}
          onRowClick={onOpenDetail}
          // 상태별 메뉴 (입고 완료, 취소 주문은 메뉴 없음)
          renderRowActions={(order) => {
            const items = getRowMenuItems(order.status, canCancel)
            return (
              items && (
                <PurchaseOrderRowMenu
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
    </PurchaseOrderTableActionsContext>
  )
}
