import { useQueries, useQuery } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { generatePath, useNavigate } from 'react-router'
import { ROUTES } from '@/shared/config'
import {
  branchDashboardQueryOptions,
  branchMonthQueryOptions,
  branchMonths,
  branchOrderCountsQueryOptions,
  branchReceiptsQueryOptions,
  branchShortStocksQueryOptions,
  branchStockStatusQueryOptions,
  BRANCH_MONTH_COUNT,
  receiptPeriodFrom,
} from '../api/dashboardQuery'
import {
  BRANCH_ORDER_STATUS_LABEL,
  BRANCH_ORDER_STATUS_COLOR,
  SALES_ORDER_STATUSES,
  STOCK_STATUS_COLOR,
  STOCK_STATUS_LABEL,
  STOCK_STATUSES,
} from '../model/constants'
import { formatCount } from '../model/format'
import type { BranchOrderCounts, BranchReceiptTodo, BranchShortStock } from '../model/types'
import DashboardHeader from './DashboardHeader'
import * as styles from './DashboardPage.css'
import { KpiGroup } from './KpiGroup'
import MonthlyReceiptChart from './MonthlyReceiptChart'
import StatusDonut from './StatusDonut'

// 지점 대시보드 (본사 대시보드와 같은 순서): 위 요약 => 월별 입고 막대 => 발주·재고 상태 도넛 => 할 일 두 목록
// 지점은 본사 차트 API(일별 입출고)를 쓸 수 없음 => 지점 요약, 발주 건수, 재고 목록으로 만듦
// - 입고 확인할 발주: 도착 대기 발주를 도착 희망일 순으로 => 누르면 내 지점 발주 상세
// - 부족한 재고: 없음, 부족 부품 => 누르면 재고 현황, 바로 발주 요청
// 재고 조회에 실패하면 재고 카드, 재고 목록만 "불러오지 못했습니다"
export default function BranchDashboard() {
  const navigate = useNavigate()
  const { data, isPending, isError } = useQuery(branchDashboardQueryOptions())
  // 목록 기본 기간(요청일 90일) 대신 최근 1년 => 오래전에 요청한 도착 대기, 이번 달 입고도 목록에 보임
  // 목록은 요청일로만 거름 => 1년보다 전에 요청한 발주는 빠질 수 있음 (서버에 입고일 조건 없음)
  const toMyOrders = (status: 'APPROVED' | 'RECEIVED') =>
    navigate(`${ROUTES.myOrders}?status=${status}&from=${receiptPeriodFrom()}`)

  return (
    <div className={styles.page}>
      <DashboardHeader title="지점 현황" generatedAt={data?.asOf} />
      {isPending && <p className={styles.message}>불러오는 중</p>}
      {isError && <p className={styles.message}>현황을 불러오지 못했습니다.</p>}
      {data && (
        <section className={styles.kpiGrid} aria-label="지점 현황 요약">
          {/* 본사 요약과 같은 묶음 모양: 제목(>) + "이름 … 숫자" 줄 */}
          {/* 재고는 부품 수 => "개", 조회 실패면 null */}
          <KpiGroup
            title="재고"
            rows={
              data.lowStockSkuCount === null || data.outOfStockSkuCount === null
                ? null
                : [
                    { label: '부족', value: data.lowStockSkuCount, isAlert: true, unit: '개' },
                    { label: '없음', value: data.outOfStockSkuCount, isAlert: true, unit: '개' },
                  ]
            }
            onOpen={() => navigate(`${ROUTES.inventory}?status=LOW`)}
          />
          <KpiGroup
            title="입고 대기"
            rows={[{ label: '도착 대기', value: data.awaitingReceiptCount }]}
            onOpen={() => toMyOrders('APPROVED')}
          />
          <KpiGroup
            title="이번 달 입고"
            rows={[{ label: '입고 완료', value: data.receivedOrderCount, isPlain: true }]}
            onOpen={() => toMyOrders('RECEIVED')}
          />
          <KpiGroup
            title="이번 달 공급가액"
            rows={[
              {
                label: '입고 완료',
                value: data.receivedSupplyAmount,
                isPlain: true,
                isAmount: true,
              },
            ]}
          />
        </section>
      )}

      <MonthlyCard />

      <div className={styles.statusGrid}>
        <OrderStatusCard onMore={() => navigate(ROUTES.myOrders)} />
        <StockStatusCard onMore={() => navigate(ROUTES.inventory)} />
      </div>

      <div className={styles.statusGrid}>
        <ReceiptCard onMore={() => toMyOrders('APPROVED')} />
        <ShortStockCard
          onSelect={(status) => navigate(`${ROUTES.inventory}?status=${status}`)}
          onOrder={() => navigate(ROUTES.myOrderNew)}
        />
      </div>
    </div>
  )
}

// 월별 입고: 최근 6개월 공급가액 / 입고 건수 막대 (달마다 따로 받아 온 달부터 그림)
function MonthlyCard() {
  const months = branchMonths()
  const results = useQueries({ queries: months.map(branchMonthQueryOptions) })
  const bars = months.map((month, index) => ({ month, data: results[index]?.data }))
  const isError = results.some((result) => result.isError)
  return (
    <section className={styles.card}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>
          월별 입고 <span className={styles.cardPeriod}>최근 {BRANCH_MONTH_COUNT}개월</span>
        </h2>
      </div>
      <div className={styles.chartPanel}>
        <MonthlyReceiptChart months={bars} />
        {isError && <p className={styles.messageVariant.compact}>일부 달을 불러오지 못했습니다.</p>}
      </div>
    </section>
  )
}

const ORDER_COUNT_KEY: Record<(typeof SALES_ORDER_STATUSES)[number], keyof BranchOrderCounts> = {
  REQUESTED: 'requestedCount',
  APPROVED: 'approvedCount',
  RECEIVED: 'receivedCount',
  REJECTED: 'rejectedCount',
  CANCELED: 'canceledCount',
}

// 발주 상태 도넛: 내 지점 발주 전체 (기간 없음)
function OrderStatusCard({ onMore }: { onMore: () => void }) {
  const { data, isPending, isError } = useQuery(branchOrderCountsQueryOptions())
  return (
    <section className={styles.tileCard}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>발주 상태</h2>
        <button type="button" className={styles.moreLink} onClick={onMore}>
          더보기 ›
        </button>
      </div>
      {data && (
        <StatusDonut
          items={SALES_ORDER_STATUSES.map((status) => ({
            key: status,
            label: BRANCH_ORDER_STATUS_LABEL[status],
            value: data[ORDER_COUNT_KEY[status]],
            color: BRANCH_ORDER_STATUS_COLOR[status],
          }))}
        />
      )}
      {isPending && <p className={styles.message}>불러오는 중</p>}
      {isError && <p className={styles.message}>발주 상태를 불러오지 못했습니다.</p>}
    </section>
  )
}

// 재고 상태 도넛: 내 지점 창고의 부품 수 (정상, 부족, 없음)
function StockStatusCard({ onMore }: { onMore: () => void }) {
  const { data, isPending, isError } = useQuery(branchStockStatusQueryOptions())
  return (
    <section className={styles.tileCard}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>재고 상태</h2>
        <button type="button" className={styles.moreLink} onClick={onMore}>
          더보기 ›
        </button>
      </div>
      {data && (
        <StatusDonut
          unit="개"
          totalLabel="전체 부품"
          items={STOCK_STATUSES.map((status) => ({
            key: status,
            label: STOCK_STATUS_LABEL[status],
            value: data[status],
            color: STOCK_STATUS_COLOR[status],
          }))}
        />
      )}
      {isPending && <p className={styles.message}>불러오는 중</p>}
      {isError && <p className={styles.message}>재고 상태를 불러오지 못했습니다.</p>}
    </section>
  )
}

// 입고 확인할 발주: SO 번호 | 품목 요약 | 도착 희망일 (지났으면 코랄 D+N)
function ReceiptCard({ onMore }: { onMore: () => void }) {
  const navigate = useNavigate()
  const { data, isPending, isError } = useQuery(branchReceiptsQueryOptions())

  return (
    <section className={styles.card}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>입고 확인할 발주</h2>
        <button type="button" className={styles.moreLink} onClick={onMore}>
          더보기 ›
        </button>
      </div>
      {isPending && <p className={styles.message}>불러오는 중</p>}
      {isError && <p className={styles.message}>발주를 불러오지 못했습니다.</p>}
      {data && data.content.length === 0 && (
        <p className={styles.message}>도착을 기다리는 발주가 없습니다.</p>
      )}
      {data && data.content.length > 0 && (
        <ul className={styles.todoList}>
          {data.content.map((order) => (
            <li key={order.soNumber}>
              <button
                type="button"
                className={`${styles.todoRow} ${styles.branchTodoRow}`}
                onClick={() =>
                  navigate(generatePath(ROUTES.myOrderDetail, { soNumber: order.soNumber }))
                }
              >
                <span className={styles.todoNumber}>{order.soNumber}</span>
                <span className={styles.todoMuted}>{toSummary(order)}</span>
                <DesiredDate order={order} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

// 부족한 재고: 부품명 + 코드 | 현재고 / 안전재고 (없음은 코랄)
// 줄을 누르면 그 부품의 상태(부족, 없음) 목록으로 => 없음 부품이 부족 목록에서 빠지지 않게
function ShortStockCard({
  onSelect,
  onOrder,
}: {
  onSelect: (status: BranchShortStock['status']) => void
  onOrder: () => void
}) {
  const { data, isPending, isError } = useQuery(branchShortStocksQueryOptions())

  return (
    <section className={styles.card}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>부족한 재고</h2>
        <button type="button" className={styles.moreLink} onClick={onOrder}>
          발주 요청 ›
        </button>
      </div>
      {isPending && <p className={styles.message}>불러오는 중</p>}
      {isError && <p className={styles.message}>재고를 불러오지 못했습니다.</p>}
      {data && data.stocks.length === 0 && (
        <p className={styles.message}>부족한 재고가 없습니다.</p>
      )}
      {data && data.stocks.length > 0 && (
        <ul className={styles.todoList}>
          {data.stocks.map((stock) => (
            <li key={stock.sku}>
              <button
                type="button"
                className={`${styles.todoRow} ${styles.stockRow}`}
                onClick={() => onSelect(stock.status)}
              >
                <span className={styles.stockName}>
                  <span className={styles.todoNumber}>{stock.itemName ?? stock.sku}</span>
                  <span className={styles.stockSku}>{stock.sku}</span>
                </span>
                <StockQuantity stock={stock} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

// 품목 요약: 첫 부품명 외 N건
const toSummary = ({ name, lineCount }: BranchReceiptTodo) =>
  lineCount > 1 ? `${name} 외 ${lineCount - 1}건` : name

// 도착 희망일: 지났으면 코랄 + D+N, 아니면 날짜
function DesiredDate({ order }: { order: BranchReceiptTodo }) {
  if (!order.delayed) return <span className={styles.todoEnd}>{order.desiredDate}</span>
  const days = dayjs().startOf('day').diff(dayjs(order.desiredDate), 'day')
  return <span className={styles.todoDelay}>D+{days}</span>
}

// 현재고 / 안전재고: 없음(0)은 코랄
function StockQuantity({ stock }: { stock: BranchShortStock }) {
  const unit = stock.unit ?? ''
  const safety = stock.safetyStock === null ? '' : ` / ${formatCount(stock.safetyStock)}`
  const className = stock.status === 'OUT' ? styles.todoDelay : styles.todoEnd
  return (
    <span className={className}>
      {formatCount(stock.currentQuantity)}
      {safety} {unit}
    </span>
  )
}
