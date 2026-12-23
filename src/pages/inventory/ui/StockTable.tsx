// 재고 표: 칸 정의만 하고 그리기, 정렬 버튼, 체크 선택은 공통 DataTable이 담당
import { createContext, type ReactNode, use } from 'react'
import { formatDate, formatDateTime } from '@/shared/lib'
import { Badge } from '@/shared/ui/badge'
import { createDataTableColumnHelper, DataTable } from '@/shared/ui/data-table'
import { Tooltip } from '@/shared/ui/tooltip'
import { STOCK_STATUS_LABEL, STOCK_STATUS_TONE } from '../model/constants'
import { formatQuantity, formatSafetyStock } from '../model/format'
import { getStockRowId } from '../model/stockRowId'
import type { Stock } from '../model/types'
import * as styles from './InventoryPage/InventoryPage.css'
import QuantityWithUnit from './QuantityWithUnit'

const column = createDataTableColumnHelper<Stock>()

// 부품코드 버튼이 쓰는 값: 칸 정의는 컴포넌트 밖에 한 번만 만들어서 props 대신 context로 넘김
type StockTableActions = {
  onOpenDetail: (stock: Stock) => void
  isUpdating: boolean
}
const StockTableActionsContext = createContext<StockTableActions | null>(null)

// 부품코드를 누르면 부품별 창고 재고 서랍 (부품 마스터와 같은 방식)
function SkuButton({ stock }: { stock: Stock }) {
  const actions = use(StockTableActionsContext)
  return (
    <button
      type="button"
      className={`${styles.skuButton} ${styles.ellipsis}`}
      title={stock.sku}
      // 새 목록을 받는 동안 누르지 않게만 막음 (disabled면 글자가 회색으로 깜빡임)
      onClick={() => !actions?.isUpdating && actions?.onOpenDetail(stock)}
      aria-disabled={actions?.isUpdating}
    >
      {stock.sku}
    </button>
  )
}

// 현재고: 0이면 빨강, 안전재고 미만이면 주황 (상태 배지와 같은 기준)
function CurrentQuantity({ stock }: { stock: Stock }) {
  const toneClass = {
    OUT: styles.quantityOut,
    LOW: styles.quantityLow,
    NORMAL: undefined,
  }[stock.status]
  return (
    <QuantityWithUnit unit={stock.unit}>
      <span className={toneClass ? `${styles.numberCell} ${toneClass}` : styles.numberCell}>
        {formatQuantity(stock.currentQuantity)}
      </span>
    </QuantityWithUnit>
  )
}

// 칸 id는 서버 정렬 항목 이름과 같음 => 정렬하면 주소에 sort=currentQuantity,asc로 남음
// 서버가 정렬할 수 없는 칸(부품명, 창고, 가용, 상태)은 정렬 버튼을 끔
const COLUMNS = column.columns([
  column.accessor('sku', {
    header: '부품코드',
    cell: ({ row }) => <SkuButton stock={row.original} />,
  }),
  column.accessor('itemName', {
    header: '부품명',
    enableSorting: false,
    // 부품 정보가 없으면 "-", 긴 이름은 ...으로 줄이고 마우스를 올리면 전체 이름 (기획: 한 줄 말줄임)
    cell: ({ getValue }) => (
      <span className={styles.ellipsis} title={getValue() ?? undefined}>
        {getValue() ?? '-'}
      </span>
    ),
  }),
  column.accessor('warehouseName', {
    header: '창고',
    enableSorting: false,
    cell: ({ row }) => (
      <span className={styles.cellStack}>
        <span className={styles.ellipsis} title={row.original.warehouseName}>
          {row.original.warehouseName}
        </span>
        <span className={styles.subText}>{row.original.warehouseCode}</span>
      </span>
    ),
  }),
  column.accessor('currentQuantity', {
    header: '현재고',
    cell: ({ row }) => <CurrentQuantity stock={row.original} />,
  }),
  column.accessor('availableQuantity', {
    header: '가용',
    enableSorting: false,
    cell: ({ row, getValue }) => (
      <QuantityWithUnit unit={row.original.unit}>
        <span className={styles.numberCell}>{formatQuantity(getValue())}</span>
      </QuantityWithUnit>
    ),
  }),
  column.accessor('safetyStock', {
    header: '안전재고',
    // 안전재고가 없으면 "-"만 (단위 없이)
    cell: ({ row, getValue }) => (
      <QuantityWithUnit unit={getValue() === null ? null : row.original.unit}>
        <span className={styles.numberCell}>{formatSafetyStock(getValue())}</span>
      </QuantityWithUnit>
    ),
  }),
  column.accessor('status', {
    header: '상태',
    enableSorting: false,
    cell: ({ getValue }) => (
      <Badge tone={STOCK_STATUS_TONE[getValue()]}>{STOCK_STATUS_LABEL[getValue()]}</Badge>
    ),
  }),
  column.accessor('lastMovedAt', {
    header: '최근 이동일',
    // 목록은 날짜만, 마우스를 올리면 시각까지 (상세 서랍의 최근 이동도 같음)
    cell: ({ getValue }) => {
      const movedAt = getValue()
      if (!movedAt) return '-'
      return <Tooltip content={formatDateTime(movedAt)}>{formatDate(movedAt)}</Tooltip>
    },
  }),
])

type Props = {
  stocks: Stock[] | undefined
  isPending: boolean
  isError: boolean
  isUpdating: boolean // 새 목록을 받는 중 => 선택, 상세 열기 막음
  emptyMessage: string
  sort: string
  onSortChange: (sort: string | undefined) => void // undefined면 주소에서 sort를 지워 기본 정렬
  onOpenDetail: (stock: Stock) => void
  renderToolbar?: (selectedStocks: Stock[]) => ReactNode // 필터 줄 오른쪽 (선택 개수, 내보내기)
  onSelectionChange?: (selectedStocks: Stock[]) => void // 상단 재고 조정 버튼이 체크한 줄을 씀
  activeRowId?: string // 상세를 열어 둔 줄
}

// 줄을 눌러도 상세는 열리지 않음 => 체크하려다 서랍이 열리지 않게, 상세는 부품코드로
export default function StockTable({
  stocks,
  isPending,
  isError,
  isUpdating,
  emptyMessage,
  sort,
  onSortChange,
  onOpenDetail,
  renderToolbar,
  onSelectionChange,
  activeRowId,
}: Props) {
  return (
    // 모든 칸의 제목과 값을 칸 가운데에 맞춤 (부품 마스터와 같음)
    <StockTableActionsContext value={{ onOpenDetail, isUpdating }}>
      <div className={styles.centeredTable}>
        <DataTable
          columns={COLUMNS}
          data={stocks}
          getRowId={getStockRowId}
          getRowLabel={(stock) => `${stock.itemName ?? stock.sku} ${stock.warehouseName}`}
          isPending={isPending}
          isError={isError}
          isUpdating={isUpdating}
          emptyMessage={emptyMessage}
          sort={sort}
          onSortChange={onSortChange}
          enableRowSelection
          renderToolbar={renderToolbar}
          onSelectionChange={onSelectionChange}
          onRowClick={onOpenDetail}
          activeRowId={activeRowId}
        />
      </div>
    </StockTableActionsContext>
  )
}
