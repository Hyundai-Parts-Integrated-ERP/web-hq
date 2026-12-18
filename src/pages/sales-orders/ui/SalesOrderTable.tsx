// 지점 발주 표: 칸 정의만 하고 그리기, 정렬 버튼은 공통 DataTable이 담당
import { createContext, use } from 'react'
import { Badge } from '@/shared/ui/badge'
import { createDataTableColumnHelper, DataTable } from '@/shared/ui/data-table'
import { Tooltip } from '@/shared/ui/tooltip'
import { PRIORITY_LABEL, STATUS_LABEL, STATUS_TONE } from '../model/constants'
import { formatAmount, formatCount } from '../model/format'
import { daysUntil } from '../model/period'
import type { SalesOrderSummary } from '../model/types'
import SalesOrderRowMenu from './SalesOrderRowMenu/SalesOrderRowMenu'
import { getRowMenuItems, type SalesOrderRowAction } from './SalesOrderRowMenu/rowMenuItems'
import * as styles from './SalesOrdersPage/SalesOrdersPage.css'

const column = createDataTableColumnHelper<SalesOrderSummary>()
// 칸 폭 합(1,012) + 메뉴 칸이 카드 안에 들어가게 (넘치면 표가 옆으로 밀림, 좁으면 값이 "…"로 잘림)
const SO_NUMBER_COLUMN_WIDTH_PX = 150 // SO-2026-0001 (굵은 글자)
const PRIORITY_COLUMN_WIDTH_PX = 72 // 긴급, 일반 (정렬 없음 => 위 긴급도 필터로)
const BRANCH_COLUMN_WIDTH_PX = 120 // 지점명 + 코드 두 줄
const ITEM_COLUMN_WIDTH_PX = 140 // 첫 부품명 + 외 N건 (길면 말줄임)
const DATE_COLUMN_WIDTH_PX = 110 // 2026-12-17 + 정렬 아이콘
const DESIRED_DATE_COLUMN_WIDTH_PX = 120
const COUNT_COLUMN_WIDTH_PX = 90 // 총 수량 + 정렬 아이콘
const AMOUNT_COLUMN_WIDTH_PX = 120 // ₩57,500,000
const STATUS_COLUMN_WIDTH_PX = 90 // 승인 대기 배지

type SalesOrderTableActions = {
  onOpenDetail: (order: SalesOrderSummary) => void
  getWarehouseName: (code: string) => string | undefined
  isUpdating: boolean
}
const SalesOrderTableActionsContext = createContext<SalesOrderTableActions | null>(null)

// SO 번호를 누르면 상세 (줄 아무 곳을 눌러도 열림)
// 버튼이라 키보드(Tab, Enter)로도 열 수 있음 => 메뉴가 없는 발주도 상세를 볼 수 있음
function SoNumberButton({ order }: { order: SalesOrderSummary }) {
  const actions = use(SalesOrderTableActionsContext)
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

// 지점명 + 코드 (이름을 못 받았으면 코드만)
function Branch({ code }: { code: string }) {
  const name = use(SalesOrderTableActionsContext)?.getWarehouseName(code)
  if (!name) return code
  return (
    <span className={styles.ellipsis} title={name}>
      {name}
      <span className={styles.subCode}>{code}</span>
    </span>
  )
}

// 도착 희망일: 서버가 지연(희망일이 지난 입고 대기)이라고 하면 코랄 날짜, 입고 대기인데 오늘이면 그냥 날짜
// 지난 일수(D+N), 오늘은 마우스를 올리면 말풍선 (품목 칸과 같은 방식) => 칸이 한 줄로 맞춰짐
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

// 칸 id는 정렬 항목 이름과 같음 => 정렬하면 주소에 sort=desiredDate,asc로 남음
// 서버 정렬이 요청일, 도착 희망일, 총 수량, 긴급도뿐 => 긴급도는 칸이 좁아 필터로 대신하고 나머지 칸은 정렬 버튼 없음
const COLUMNS = column.columns([
  column.accessor('soNumber', {
    header: 'SO 번호',
    enableSorting: false,
    meta: { width: SO_NUMBER_COLUMN_WIDTH_PX },
    cell: ({ row }) => <SoNumberButton order={row.original} />,
  }),
  // 긴급은 코랄 굵은 글자, 일반은 흐린 글자 (배지 없이 => 상태 배지와 섞여 보이지 않게)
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
  column.accessor('toWarehouseCode', {
    header: '요청 지점',
    enableSorting: false,
    meta: { width: BRANCH_COLUMN_WIDTH_PX },
    cell: ({ getValue }) => <Branch code={getValue()} />,
  }),
  // 목록에는 첫 줄 부품명과 줄 수만 옴 => 표에는 첫 부품명만 한 줄로 (길면 말줄임)
  // 마우스를 올리거나 키보드로 오면 바로 말풍선: 전체 이름 + 외 N건 (줄 수 기준, 같은 부품 여러 줄도 1건씩)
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
  // 한 발주에 단위(EA, SET 등)가 섞일 수 있고 목록에 단위가 없어 숫자만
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
  orders: SalesOrderSummary[] | undefined
  isPending: boolean
  isError: boolean
  isUpdating: boolean // 새 목록을 받는 중 => 행 메뉴 막음
  sort: string
  onSortChange: (sort: string | undefined) => void // undefined면 주소에서 sort를 지워 기본 정렬
  onAction: (action: SalesOrderRowAction, order: SalesOrderSummary) => void
  onOpenDetail: (order: SalesOrderSummary) => void
  getWarehouseName: (code: string) => string | undefined
  canDecide: boolean // ADMIN, HQ_MANAGER만 메뉴가 있음
}

export default function SalesOrderTable({
  orders,
  isPending,
  isError,
  isUpdating,
  sort,
  onSortChange,
  onAction,
  onOpenDetail,
  getWarehouseName,
  canDecide,
}: Props) {
  return (
    <SalesOrderTableActionsContext value={{ onOpenDetail, getWarehouseName, isUpdating }}>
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
          // 상태별 메뉴 (입고 완료, 거절, 취소는 메뉴 없음, HQ_STAFF는 메뉴 없음)
          renderRowActions={(order) => {
            const items = getRowMenuItems(order.status, canDecide)
            return (
              items && (
                <SalesOrderRowMenu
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
    </SalesOrderTableActionsContext>
  )
}
