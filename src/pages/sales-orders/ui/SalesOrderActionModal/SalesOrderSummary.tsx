import { formatAmount, formatCount } from '../../model/format'
import type { SalesOrder } from '../../model/types'
import { useWarehouseNames } from '../../model/useWarehouseNames'
import * as styles from './SalesOrderActionModal.css'

// 승인, 거절, 취소 모달 위 회색 요약 상자 (무엇을 처리하는지)
export default function SalesOrderSummary({ order }: { order: SalesOrder }) {
  const { getName } = useWarehouseNames()
  const totalQuantity = order.lines.reduce((sum, line) => sum + line.quantity, 0)
  return (
    <dl className={styles.summary}>
      <dt className={styles.summaryLabel}>발주 요청</dt>
      <dd className={styles.summaryValue}>{order.soNumber}</dd>
      <dt className={styles.summaryLabel}>요청 지점</dt>
      <dd className={styles.summaryValue}>
        {getName(order.toWarehouseCode) ?? order.toWarehouseCode}
      </dd>
      <dt className={styles.summaryLabel}>품목</dt>
      <dd className={styles.summaryValue}>
        {order.lines.length}개 (총 {formatCount(totalQuantity)})
      </dd>
      <dt className={styles.summaryLabel}>총 금액</dt>
      <dd className={styles.summaryValue}>{formatAmount(order.totalAmount)}</dd>
    </dl>
  )
}
