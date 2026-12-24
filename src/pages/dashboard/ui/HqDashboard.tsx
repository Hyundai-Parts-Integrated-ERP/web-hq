import { useQuery } from '@tanstack/react-query'
import { dashboardSummaryQueryOptions } from '../api/dashboardQuery'
import ChartSection from './ChartSection'
import DashboardHeader from './DashboardHeader'
import * as styles from './DashboardPage.css'
import KpiCards from './KpiCards'
import TodoCard from './TodoCard'

// 본사 대시보드 (본사 3역할): 위 KPI 카드 => 입출고 차트 => 발주·구매 상태 => 할 일
// 다른 서비스 조회에 실패한 카드, 차트만 "불러오지 못했습니다" (0건과 구분, 나머지는 그대로)
export default function HqDashboard() {
  const summary = useQuery(dashboardSummaryQueryOptions())

  return (
    <div className={styles.page}>
      <DashboardHeader title="대시보드" generatedAt={summary.data?.generatedAt} />

      {summary.data && <KpiCards summary={summary.data} />}
      {summary.isPending && <p className={styles.kpiPlaceholder}>불러오는 중</p>}
      {summary.isError && <p className={styles.kpiPlaceholder}>현황을 불러오지 못했습니다.</p>}

      <ChartSection />

      <TodoCard />
    </div>
  )
}
