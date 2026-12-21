import { useQueries, useQuery } from '@tanstack/react-query'
import { useAtomValue } from 'jotai'
import { useState, type ReactNode } from 'react'
import { useParams } from 'react-router'
import { userAtom } from '@/entities/session'
import leftIcon from '@/shared/assets/icons/line/left.svg'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { TableHeaderCell } from '@/shared/ui/table'
import { myOrderDetailQueryOptions, stockLevelQueryOptions } from '../../api/myOrderQuery'
import {
  DISCREPANCY_REASON_LABEL,
  PRIORITY_LABEL,
  REJECT_REASON_LABEL,
  STATUS_LABEL,
  STATUS_TONE,
} from '../../model/constants'
import { formatAmount, formatCount } from '../../model/format'
import { daysUntil } from '../../model/period'
import { canCancelMyOrder } from '../../model/permission'
import type { SalesOrder, SalesOrderLine } from '../../model/types'
import { useWarehouseNames } from '../../model/useWarehouseNames'
import CancelMyOrderModal from '../MyOrderActionModal/CancelMyOrderModal'
import ReceiveMyOrderModal from '../MyOrderActionModal/ReceiveMyOrderModal'
import * as styles from './MyOrderDetailPage.css'
import ProgressSteps from './ProgressSteps'
import { useBackToList } from './useBackToList'

const BACK_ICON_SIZE_PX = 24

// 내 지점 발주 상세 (SO-02, 지점은 조회 + 요청 취소)
// 승인 대기 : 요청 취소 (지점장은 모두, 직원은 본인 요청만)
// 도착 대기 : 입고 확인 (받은 수량 입력 => 지점 재고 증가)
export default function MyOrderDetailPage() {
  const { soNumber = '' } = useParams()
  const backToList = useBackToList()
  const user = useAtomValue(userAtom)
  const { getName } = useWarehouseNames()
  const { data: order, isError } = useQuery(myOrderDetailQueryOptions(soNumber))
  const [openModal, setOpenModal] = useState<'cancel' | 'receive' | null>(null)

  // 줄마다 내 지점 (도착 창고) 현재고 (상세를 받은 뒤에 물어봄)
  const stockResults = useQueries({
    queries: (order?.lines ?? []).map((line) => ({
      ...stockLevelQueryOptions(line.sku, order?.toWarehouseCode ?? ''),
      enabled: !!order,
    })),
  })

  const backButton = (
    <button type="button" className={styles.backButton} onClick={backToList} aria-label="목록으로">
      <img src={leftIcon} alt="" width={BACK_ICON_SIZE_PX} height={BACK_ICON_SIZE_PX} />
    </button>
  )

  if (!order) {
    return (
      <div className={styles.page}>
        <header className={styles.header}>
          <div className={styles.titleRow}>
            {backButton}
            <h1 className={styles.title}>발주 요청 상세</h1>
          </div>
        </header>
        <p className={styles.message}>
          {isError ? '발주 요청을 불러오지 못했습니다.' : '불러오는 중'}
        </p>
      </div>
    )
  }

  // 창고 이름 + 코드 (이름을 못 받았으면 코드만)
  const warehouse = (code: string) => (
    <>
      {getName(code) ?? code}
      {getName(code) && <span className={styles.subValue}>{code}</span>}
    </>
  )

  // 내 지점 현재고: 못 받았거나 받는 중이면 "-"
  const stockText = (index: number) => {
    const stock = stockResults[index]?.data
    return stock ? formatCount(stock.currentQuantity) : '-'
  }

  return (
    <div className={styles.page}>
      {/* 왼쪽 ← SO 번호 + 상태 | 오른쪽 할 수 있는 동작 */}
      <header className={styles.header}>
        <div className={styles.titleRow}>
          {backButton}
          <h1 className={styles.title}>{order.soNumber}</h1>
          <Badge tone={STATUS_TONE[order.status]}>{STATUS_LABEL[order.status]}</Badge>
        </div>
        {canCancelMyOrder(order, user) && (
          <div className={styles.actions}>
            <Button variant="hoverDanger" size="medium" onClick={() => setOpenModal('cancel')}>
              요청 취소
            </Button>
          </div>
        )}
        {order.status === 'APPROVED' && (
          <div className={styles.actions}>
            <Button size="medium" onClick={() => setOpenModal('receive')}>
              입고 확인
            </Button>
          </div>
        )}
      </header>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>진행</h2>
        <ProgressSteps status={order.status} />
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>발주 정보</h2>
        <dl className={styles.info}>
          <InfoItem label="출고 창고">{warehouse(order.fromWarehouseCode)}</InfoItem>
          <InfoItem label="요청자">{order.requestedBy}</InfoItem>
          <InfoItem label="요청일">{order.requestedAt}</InfoItem>
          <InfoItem label="도착 희망일">
            <DesiredDate order={order} />
          </InfoItem>
          <InfoItem label="긴급도">
            <span className={order.priority === 'URGENT' ? styles.urgentText : undefined}>
              {PRIORITY_LABEL[order.priority]}
            </span>
          </InfoItem>
          <InfoItem label="승인일">{order.approvedAt ?? '-'}</InfoItem>
          <InfoItem label="메모" isWide>
            {order.note || '-'}
          </InfoItem>
        </dl>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>
          요청 품목 <span className={styles.lineCount}>{order.lines.length}개</span>
        </h2>
        <table className={styles.linesTable}>
          <thead>
            <tr>
              <TableHeaderCell>부품</TableHeaderCell>
              <TableHeaderCell>단위</TableHeaderCell>
              <TableHeaderCell>요청 수량</TableHeaderCell>
              <TableHeaderCell>받은 수량</TableHeaderCell>
              <TableHeaderCell>내 지점 현재고</TableHeaderCell>
              <TableHeaderCell>단가</TableHeaderCell>
              <TableHeaderCell>금액</TableHeaderCell>
            </tr>
          </thead>
          <tbody>
            {order.lines.map((line, index) => (
              <tr key={line.lineNo}>
                <td className={`${styles.cell} ${styles.centerCell}`}>
                  <span className={styles.partName}>{line.name}</span>
                  <span className={styles.subValue}>{line.sku}</span>
                </td>
                <td className={`${styles.cell} ${styles.centerCell} ${styles.mutedCell}`}>
                  {line.unit ?? '-'}
                </td>
                <td className={`${styles.cell} ${styles.centerCell}`}>
                  {formatCount(line.quantity)}
                </td>
                <td className={`${styles.cell} ${styles.centerCell}`}>
                  <ReceivedQuantity line={line} />
                </td>
                <td className={`${styles.cell} ${styles.centerCell}`}>{stockText(index)}</td>
                <td className={`${styles.cell} ${styles.centerCell}`}>
                  {formatAmount(line.unitPrice)}
                </td>
                <td className={`${styles.cell} ${styles.centerCell}`}>
                  {formatAmount(line.unitPrice * line.quantity)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className={styles.total}>
          <span className={styles.totalLabel}>총 금액</span>
          <span className={styles.totalValue}>{formatAmount(order.totalAmount)}</span>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>처리 이력</h2>
        <History order={order} getWarehouseName={getName} />
      </section>

      {openModal === 'cancel' && (
        <CancelMyOrderModal soNumber={order.soNumber} onClose={() => setOpenModal(null)} />
      )}
      {openModal === 'receive' && (
        <ReceiveMyOrderModal soNumber={order.soNumber} onClose={() => setOpenModal(null)} />
      )}
    </div>
  )
}

type InfoItemProps = { label: string; isWide?: boolean; children: ReactNode }

// 회색 이름 칸 | 값 칸 (메모는 한 줄 전체)
function InfoItem({ label, isWide = false, children }: InfoItemProps) {
  return (
    <>
      <dt className={styles.infoLabel}>{label}</dt>
      <dd className={isWide ? `${styles.infoValue} ${styles.infoWide}` : styles.infoValue}>
        {children}
      </dd>
    </>
  )
}

// 도착 희망일: 도착 대기인데 날짜가 지났으면 코랄 + (D+N), 오늘이면 (오늘)
function DesiredDate({ order }: { order: SalesOrder }) {
  if (order.status !== 'APPROVED') return order.desiredDate
  const days = daysUntil(order.desiredDate)
  if (days > 0) return order.desiredDate
  if (days === 0) return `${order.desiredDate} (오늘)`
  return (
    <span className={styles.lateDate}>
      {order.desiredDate} (D+{-days})
    </span>
  )
}

// 받은 수량: 입고 전 "-", 요청보다 적으면 코랄 (0개 수령 포함)
function ReceivedQuantity({ line }: { line: SalesOrderLine }) {
  if (line.receivedQuantity === null) return '-'
  if (line.receivedQuantity < line.quantity) {
    return <span className={styles.shortReceived}>{formatCount(line.receivedQuantity)}</span>
  }
  return formatCount(line.receivedQuantity)
}

type HistoryEvent = { label: string; by: string | null; at: string | null; details: string[] }

// 처리 이력 표: 요청 => 승인 => 입고 / 거절 / 취소 순서로 있었던 일만
// 서버가 거절, 취소의 처리자와 일자는 주지 않음 => "-"
function History({
  order,
  getWarehouseName,
}: {
  order: SalesOrder
  getWarehouseName: (code: string) => string | undefined
}) {
  const events: HistoryEvent[] = [
    { label: '요청', by: order.requestedBy, at: order.requestedAt, details: [] },
  ]
  if (order.approvedAt) {
    events.push({ label: '승인', by: order.approvedBy, at: order.approvedAt, details: [] })
  }
  if (order.status === 'RECEIVED') {
    events.push({
      label: '입고',
      by: order.receivedBy,
      at: order.receivedAt,
      details: toReceiveDetails(order, getWarehouseName),
    })
  }
  if (order.status === 'REJECTED') {
    const reason = order.rejectReasonCode ? REJECT_REASON_LABEL[order.rejectReasonCode] : '-'
    events.push({
      label: '거절',
      by: null,
      at: null,
      details: [`사유 ${reason}`, ...(order.rejectMemo ? [`메모 ${order.rejectMemo}`] : [])],
    })
  }
  if (order.status === 'CANCELED') {
    events.push({
      label: '취소',
      by: null,
      at: null,
      details: [order.cancelReason ? `사유 ${order.cancelReason}` : '사유 없음'],
    })
  }

  return (
    <table className={styles.historyTable}>
      <thead>
        <tr>
          <TableHeaderCell>단계</TableHeaderCell>
          <TableHeaderCell>처리일</TableHeaderCell>
          <TableHeaderCell>처리자</TableHeaderCell>
          <TableHeaderCell>내용</TableHeaderCell>
        </tr>
      </thead>
      <tbody>
        {events.map((event) => (
          <tr key={event.label}>
            <td className={`${styles.cell} ${styles.historyLabel}`}>{event.label}</td>
            <td className={styles.cell}>{event.at ?? '-'}</td>
            <td className={styles.cell}>{event.by ?? '-'}</td>
            <td className={`${styles.cell} ${styles.historyDetail}`}>
              {event.details.length > 0 ? event.details.join('\n') : '-'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// 입고 내용: 덜 받은 수량, 차이 사유, 메모 / 도착 창고와 다른 창고로 받았으면 받은 창고
function toReceiveDetails(
  order: SalesOrder,
  getWarehouseName: (code: string) => string | undefined,
) {
  const details: string[] = []
  const missing = order.lines.reduce(
    (sum, line) => sum + Math.max(line.quantity - (line.receivedQuantity ?? 0), 0),
    0,
  )
  if (missing > 0) details.push(`미수령 ${formatCount(missing)}`)
  if (order.discrepancyReasonCode) {
    details.push(`차이 사유 ${DISCREPANCY_REASON_LABEL[order.discrepancyReasonCode]}`)
  }
  if (order.receiveMemo) details.push(`메모 ${order.receiveMemo}`)
  const receivingCode = order.receivingWarehouseCode
  if (receivingCode && receivingCode !== order.toWarehouseCode) {
    details.push(`받은 창고 ${getWarehouseName(receivingCode) ?? receivingCode}`)
  }
  return details
}
