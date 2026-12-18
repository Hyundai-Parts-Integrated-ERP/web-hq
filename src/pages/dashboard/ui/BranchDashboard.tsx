import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { ROUTES } from '@/shared/config'
import { branchDashboardQueryOptions } from '../api/dashboardQuery'
import { formatAmount } from '../model/format'
import DashboardHeader from './DashboardHeader'
import * as styles from './DashboardPage.css'
import { KpiGroup } from './KpiGroup'

// 지점 대시보드: 자기 지점 재고 부족·없음, 입고 대기, 이번 달 입고 실적 (서버 기본 기간)
// 재고 조회에 실패하면 재고 카드만 "불러오지 못했습니다"
export default function BranchDashboard() {
  const navigate = useNavigate()
  const { data, isPending, isError } = useQuery(branchDashboardQueryOptions())

  return (
    <div className={styles.page}>
      <DashboardHeader generatedAt={data?.asOf} />
      {isPending && <p className={styles.message}>불러오는 중</p>}
      {isError && <p className={styles.message}>현황을 불러오지 못했습니다.</p>}
      {data && (
        <section className={styles.kpiGrid} aria-label="지점 현황 요약">
          <KpiGroup
            title="재고"
            rows={
              data.lowStockSkuCount === null || data.outOfStockSkuCount === null
                ? null
                : [
                    { label: '부족', value: data.lowStockSkuCount, isAlert: true },
                    { label: '없음', value: data.outOfStockSkuCount, isAlert: true },
                  ]
            }
            onOpen={() => navigate(`${ROUTES.inventory}?status=LOW`)}
          />
          <KpiGroup
            title="입고 대기"
            rows={[{ label: '도착 확인 전 발주', value: data.awaitingReceiptCount }]}
          />
          <KpiGroup
            title="이번 달 입고"
            rows={[{ label: '발주', value: data.receivedOrderCount, isPlain: true }]}
          />
          {/* 금액은 "건"이 아니라 따로 */}
          <div className={styles.kpiCard}>
            <span className={styles.kpiTitle}>이번 달 공급가액</span>
            <p className={styles.kpiAmount}>{formatAmount(data.receivedSupplyAmount)}</p>
          </div>
        </section>
      )}
    </div>
  )
}
