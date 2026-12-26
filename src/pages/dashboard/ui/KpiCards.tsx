import dayjs from 'dayjs'
import { useNavigate } from 'react-router'
import { ROUTES } from '@/shared/config'
import type { DashboardSummary } from '../model/types'
import { KpiGroup } from './KpiGroup'
import * as styles from './DashboardPage.css'

const RECENT_ADJUSTMENT_DAYS = 7 // 서버 adjustmentCountLast7Days와 같은 기간

// 재고 변동 이력(조정, 최근 7일): 기간을 넘기지 않으면 기본 30일로 열려 카드의 건수와 달라짐
const toRecentAdjustmentsPath = () => {
  const from = dayjs().subtract(RECENT_ADJUSTMENT_DAYS, 'day').format('YYYY-MM-DD')
  return `${ROUTES.inventoryHistory}?types=ADJUST&from=${from}`
}

// 상단 요약 4묶음: 지점 발주, 구매 주문, 재고, 재고 조정 (제목을 누르면 목록 화면 상태 필터로)
export default function KpiCards({ summary }: { summary: DashboardSummary }) {
  const navigate = useNavigate()
  const { sales, procurement, inventory } = summary

  return (
    <section className={styles.kpiGrid} aria-label="현황 요약">
      <KpiGroup
        title="지점 발주"
        rows={[
          { label: '승인 대기', value: sales.requestedCount },
          { label: '입고 대기', value: sales.approvedCount },
        ]}
        onOpen={() => navigate(`${ROUTES.branchOrders}?status=REQUESTED`)}
      />
      <KpiGroup
        title="구매 주문"
        rows={
          procurement && [
            { label: '입고 대기', value: procurement.inTransitCount },
            { label: '지연', value: procurement.delayedCount, isAlert: true },
          ]
        }
        onOpen={() => navigate(`${ROUTES.purchaseOrders}?status=CONFIRMED`)}
      />
      <KpiGroup
        title="재고"
        rows={
          inventory && [
            { label: '부족', value: inventory.lowStockCount, isAlert: true },
            { label: '없음', value: inventory.outOfStockCount, isAlert: true },
          ]
        }
        onOpen={() => navigate(`${ROUTES.inventory}?status=LOW`)}
      />
      <KpiGroup
        title="재고 조정"
        rows={
          inventory && [
            { label: '최근 7일', value: inventory.adjustmentCountLast7Days },
            // 관리 부품 수는 처리할 일이 아니라 늘 회색
            { label: '관리 부품', value: inventory.totalSku, isPlain: true },
          ]
        }
        onOpen={() => navigate(toRecentAdjustmentsPath())}
      />
    </section>
  )
}
