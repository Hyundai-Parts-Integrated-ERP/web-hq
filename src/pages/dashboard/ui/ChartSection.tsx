import { useQuery } from '@tanstack/react-query'
import { Tabs as RadixTabs } from 'radix-ui'
import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { ROUTES } from '@/shared/config'
import { pointerFocusProps } from '@/shared/lib'
import { dashboardChartsQueryOptions } from '../api/dashboardQuery'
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
import * as styles from './DashboardPage.css'
import MovementChart from './MovementChart'
import StatusBars from './StatusBars'
import StatusDonut from './StatusDonut'

// 입출고 막대 + 발주·구매 상태 차트: 같은 기간(7, 14, 30일)의 한 응답을 씀
// 기간 상태를 여기 둠 => 기간을 바꿔도 위 요약, 아래 할 일은 다시 그리지 않음
export default function ChartSection() {
  const navigate = useNavigate()
  const [days, setDays] = useState<number>(DEFAULT_CHART_DAYS)
  const charts = useQuery(dashboardChartsQueryOptions(days))

  return (
    <>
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
          {/* 고른 기간의 패널만 그림 (탭과 패널을 이어 화면 읽기 프로그램이 따라감) */}
          <RadixTabs.Content value={String(days)} className={styles.chartPanel}>
            <ChartBody
              charts={charts.data}
              isPending={charts.isPending}
              isError={charts.isError}
              placeholder="movement"
            >
              {(data) =>
                data.dailyMovements ? (
                  <MovementChart movements={data.dailyMovements} />
                ) : (
                  <p className={styles.message}>입출고 현황을 불러오지 못했습니다.</p>
                )
              }
            </ChartBody>
          </RadixTabs.Content>
        </RadixTabs.Root>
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
          <ChartBody
            charts={charts.data}
            isPending={charts.isPending}
            isError={charts.isError}
            placeholder="status"
          >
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
          <ChartBody
            charts={charts.data}
            isPending={charts.isPending}
            isError={charts.isError}
            placeholder="status"
          >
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
    </>
  )
}

type ChartBodyProps = {
  charts: DashboardCharts | undefined
  isPending: boolean
  isError: boolean
  placeholder: keyof typeof styles.chartPlaceholder // 불러오는 중에도 다 그린 차트 높이를 차지
  children: (charts: DashboardCharts) => ReactNode
}

// 차트 3개가 같은 응답을 씀: 불러오는 중, 전체 실패 안내를 한곳에서
function ChartBody({ charts, isPending, isError, placeholder, children }: ChartBodyProps) {
  if (charts) return children(charts)
  const className = styles.chartPlaceholder[placeholder]
  if (isPending) return <p className={className}>불러오는 중</p>
  if (isError) return <p className={className}>차트를 불러오지 못했습니다.</p>
  return null
}
