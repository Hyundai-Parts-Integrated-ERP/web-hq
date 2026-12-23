import { useQuery } from '@tanstack/react-query'
import { useAtomValue } from 'jotai'
import { useState, type ReactNode } from 'react'
import { useParams } from 'react-router'
import { userAtom } from '@/entities/session'
import leftIcon from '@/shared/assets/icons/line/left.svg'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { TableHeaderCell } from '@/shared/ui/table'
import { salesOrderDetailQueryOptions } from '../../api/salesOrderQuery'
import {
  DISCREPANCY_REASON_LABEL,
  PRIORITY_LABEL,
  REJECT_REASON_LABEL,
  STATUS_LABEL,
  STATUS_TONE,
} from '../../model/constants'
import { formatAmount, formatCount } from '../../model/format'
import { daysUntil } from '../../model/period'
import { canDecideSalesOrder } from '../../model/permission'
import type { SalesOrder, SalesOrderLine } from '../../model/types'
import { useWarehouseNames } from '../../model/useWarehouseNames'
import SalesOrderActionModals from '../SalesOrderActionModal/SalesOrderActionModals'
import type { SalesOrderRowAction } from '../SalesOrderRowMenu/rowMenuItems'
import * as styles from './SalesOrderDetailPage.css'
import { useBackToList } from './useBackToList'

const BACK_ICON_SIZE_PX = 24

// 지점 발주 상세 (SO-02): 발주 정보, 품목, 처리 이력 + 상태별 버튼
// - 승인 대기: 거절, 승인 / 입고 대기: 발주 취소 / 입고 완료, 거절, 취소: 버튼 없음
// - 버튼은 ADMIN, HQ_MANAGER만 (HQ_STAFF는 조회만)
export default function SalesOrderDetailPage() {
  const { soNumber = '' } = useParams()
  const backToList = useBackToList()
  const user = useAtomValue(userAtom)
  const canDecide = canDecideSalesOrder(user?.role)
  const { getName } = useWarehouseNames()
  const { data: order, isError } = useQuery(salesOrderDetailQueryOptions(soNumber))
  const [openModal, setOpenModal] = useState<SalesOrderRowAction | null>(null)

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
            <h1 className={styles.title}>지점 발주 상세</h1>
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

  return (
    <div className={styles.page}>
      {/* 왼쪽 ← SO 번호 + 상태 | 오른쪽 상태별 버튼 (구매 주문 상세와 같은 배치, 버튼은 둘까지) */}
      <header className={styles.header}>
        <div className={styles.titleRow}>
          {backButton}
          <h1 className={styles.title}>{order.soNumber}</h1>
          <Badge tone={STATUS_TONE[order.status]}>{STATUS_LABEL[order.status]}</Badge>
        </div>
        {canDecide && <HeaderActions order={order} onOpen={setOpenModal} />}
      </header>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>발주 정보</h2>
        {/* 회색 이름 칸 | 값 칸을 두 쌍씩 한 줄에 (메모는 한 줄 전체) */}
        <dl className={styles.info}>
          <InfoItem label="요청 지점">{warehouse(order.toWarehouseCode)}</InfoItem>
          <InfoItem label="출고 창고">{warehouse(order.fromWarehouseCode)}</InfoItem>
          <InfoItem label="요청일">{order.requestedAt}</InfoItem>
          <InfoItem label="도착 희망일">
            <DesiredDate order={order} />
          </InfoItem>
          <InfoItem label="긴급도">
            {/* 목록과 같이 긴급은 코랄 굵은 글자 */}
            <span className={order.priority === 'URGENT' ? styles.urgentText : undefined}>
              {PRIORITY_LABEL[order.priority]}
            </span>
          </InfoItem>
          <InfoItem label="요청자">{order.requestedBy}</InfoItem>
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
              <TableHeaderCell>단가</TableHeaderCell>
              <TableHeaderCell>금액</TableHeaderCell>
            </tr>
          </thead>
          <tbody>
            {order.lines.map((line) => (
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

      {openModal && (
        <SalesOrderActionModals
          action={openModal}
          soNumber={order.soNumber}
          onClose={() => setOpenModal(null)}
        />
      )}
    </div>
  )
}

// 승인 대기: 거절 + 승인 / 입고 대기: 발주 취소 (승인 대기 취소는 두지 않음 => 거절로)
function HeaderActions({
  order,
  onOpen,
}: {
  order: SalesOrder
  onOpen: (action: SalesOrderRowAction) => void
}) {
  if (order.status === 'REQUESTED') {
    return (
      <div className={styles.actions}>
        <Button variant="hoverNavy" size="medium" onClick={() => onOpen('reject')}>
          거절
        </Button>
        <Button size="medium" onClick={() => onOpen('approve')}>
          승인
        </Button>
      </div>
    )
  }
  if (order.status === 'APPROVED') {
    return (
      <div className={styles.actions}>
        <Button variant="hoverNavy" size="medium" onClick={() => onOpen('cancel')}>
          발주 취소
        </Button>
      </div>
    )
  }
  return null
}

type InfoItemProps = { label: string; isWide?: boolean; children: ReactNode }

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

// 도착 희망일: 입고 대기인데 날짜가 지났으면 코랄 날짜 + (D+N), 오늘이면 (오늘) (목록과 같은 기준)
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

// 받은 수량: 입고 전 "-", 요청보다 적으면 코랄 (0개 수령 포함, 이후 추가 입고는 없음)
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
      by: order.rejectedBy,
      at: order.rejectedAt,
      details: [`사유 ${reason}`, ...(order.rejectMemo ? [`메모 ${order.rejectMemo}`] : [])],
    })
  }
  if (order.status === 'CANCELED') {
    events.push({
      label: '취소',
      by: order.canceledBy,
      at: order.canceledAt,
      details: [order.cancelReason ? `사유 ${order.cancelReason}` : '사유 없음 (지점 취소)'],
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

// 입고 내용: 요청보다 적게 받았으면 덜 받은 수량과 차이 사유, 메모 / 도착 창고와 다른 창고로 받았으면 받은 창고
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
