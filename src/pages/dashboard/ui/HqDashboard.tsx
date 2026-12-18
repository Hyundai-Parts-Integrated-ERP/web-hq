import { useQuery } from '@tanstack/react-query'
import { Tabs as RadixTabs } from 'radix-ui'
import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { ROUTES } from '@/shared/config'
import { pointerFocusProps } from '@/shared/lib'
import { dashboardChartsQueryOptions, dashboardSummaryQueryOptions } from '../api/dashboardQuery'
import {
  CHART_DAYS_OPTIONS,
  DEFAULT_CHART_DAYS,
  PURCHASE_ORDER_STATUS_COLOR,
  PURCHASE_ORDER_STATUS_LABEL,
  PURCHASE_ORDER_STATUSES,
  SALES_ORDER_STATUS_COLOR,
  SALES_ORDER_STATUS_LABEL,
  SALES_ORDER_STATUSES,
} from '../model/constants'
import type { DashboardCharts } from '../model/types'
import DashboardHeader from './DashboardHeader'
import * as styles from './DashboardPage.css'
import KpiCards from './KpiCards'
import MovementChart from './MovementChart'
import StatusBars from './StatusBars'
import StatusDonut from './StatusDonut'
import TodoCard from './TodoCard'

// 본사 대시보드 (본사 3역할): 위 KPI 카드 => 입출고 차트 => 발주·구매 상태 => 할 일
// 다른 서비스 조회에 실패한 카드, 차트만 "불러오지 못했습니다" (0건과 구분, 나머지는 그대로)
export default function HqDashboard() {
  const navigate = useNavigate()
  const summary = useQuery(dashboardSummaryQueryOptions())
  const [days, setDays] = useState<number>(DEFAULT_CHART_DAYS)
  const charts = useQuery(dashboardChartsQueryOptions(days))

  return (
    <div className={styles.page}>
      <DashboardHeader generatedAt={summary.data?.generatedAt} />

      {summary.data && <KpiCards summary={summary.data} />}
      {summary.isPending && <p className={styles.message}>불러오는 중</p>}
      {summary.isError && <p className={styles.message}>현황을 불러오지 못했습니다.</p>}

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>입출고 현황</h2>
        </div>
        {/* 기간: 오늘 포함 7, 14, 30일 (아래 발주·구매 상태 카드도 같은 기간) */}
        <RadixTabs.Root value={String(days)} onValueChange={(value) => setDays(Number(value))}>
          <RadixTabs.List className={styles.tabs} aria-label="기간">
            {CHART_DAYS_OPTIONS.map((value) => (
              <RadixTabs.Trigger
                key={value}
                value={String(value)}
                className={styles.tab}
                {...pointerFocusProps}
              >
                {value}일
              </RadixTabs.Trigger>
            ))}
          </RadixTabs.List>
        </RadixTabs.Root>
        <ChartBody charts={charts.data} isPending={charts.isPending} isError={charts.isError}>
          {(data) =>
            data.dailyMovements ? (
              <MovementChart movements={data.dailyMovements} />
            ) : (
              <p className={styles.message}>입출고 현황을 불러오지 못했습니다.</p>
            )
          }
        </ChartBody>
      </section>

      <div className={styles.statusGrid}>
        <section className={styles.tileCard}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>
              지점 발주 상태 <span className={styles.cardPeriod}>최근 {days}일</span>
            </h2>
            <button
              type="button"
              className={styles.moreLink}
              onClick={() => navigate(ROUTES.branchOrders)}
            >
              더보기 ›
            </button>
          </div>
          <ChartBody charts={charts.data} isPending={charts.isPending} isError={charts.isError}>
            {(data) => (
              <StatusDonut
                items={SALES_ORDER_STATUSES.map((status) => ({
                  key: status,
                  label: SALES_ORDER_STATUS_LABEL[status],
                  value: data.salesOrderStatus[status] ?? 0,
                  color: SALES_ORDER_STATUS_COLOR[status],
                }))}
              />
            )}
          </ChartBody>
        </section>
        <section className={styles.tileCard}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>
              구매 주문 상태 <span className={styles.cardPeriod}>최근 {days}일</span>
            </h2>
            <button
              type="button"
              className={styles.moreLink}
              onClick={() => navigate(ROUTES.purchaseOrders)}
            >
              더보기 ›
            </button>
          </div>
          <ChartBody charts={charts.data} isPending={charts.isPending} isError={charts.isError}>
            {(data) =>
              data.purchaseOrderStatus ? (
                <StatusBars
                  items={PURCHASE_ORDER_STATUSES.map((status) => ({
                    key: status,
                    label: PURCHASE_ORDER_STATUS_LABEL[status],
                    value: data.purchaseOrderStatus?.[status] ?? 0,
                    color: PURCHASE_ORDER_STATUS_COLOR[status],
                  }))}
                />
              ) : (
                <p className={styles.message}>구매 주문 상태를 불러오지 못했습니다.</p>
              )
            }
          </ChartBody>
        </section>
      </div>

      <TodoCard />
    </div>
  )
}

type ChartBodyProps = {
  charts: DashboardCharts | undefined
  isPending: boolean
  isError: boolean
  children: (charts: DashboardCharts) => ReactNode
}

// 차트 3개가 같은 응답을 씀: 불러오는 중, 전체 실패 안내를 한곳에서
function ChartBody({ charts, isPending, isError, children }: ChartBodyProps) {
  if (charts) return children(charts)
  if (isPending) return <p className={styles.message}>불러오는 중</p>
  if (isError) return <p className={styles.message}>차트를 불러오지 못했습니다.</p>
  return null
}
