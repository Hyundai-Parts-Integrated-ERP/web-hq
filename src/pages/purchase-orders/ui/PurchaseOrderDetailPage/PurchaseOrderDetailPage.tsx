import { useQuery } from '@tanstack/react-query'
import { useAtomValue } from 'jotai'
import { useState, type ReactNode } from 'react'
import { generatePath, useLocation, useNavigate, useParams } from 'react-router'
import { userAtom } from '@/entities/session'
import leftIcon from '@/shared/assets/icons/line/left.svg'
import { ROUTES } from '@/shared/config'
import { formatDateTime } from '@/shared/lib'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { TableHeaderCell } from '@/shared/ui/table'
import { purchaseOrderDetailQueryOptions } from '../../api/purchaseOrderQuery'
import { STATUS_LABEL, STATUS_TONE } from '../../model/constants'
import { formatAmount, formatCount } from '../../model/format'
import { daysUntil } from '../../model/period'
import { canCancelPurchaseOrder } from '../../model/permission'
import type { PurchaseOrder } from '../../model/types'
import ConfirmPurchaseOrderModal from '../ConfirmPurchaseOrderModal'
import CancelPurchaseOrderModal from '../PurchaseOrderActionModal/CancelPurchaseOrderModal'
import ReceivePurchaseOrderModal from '../PurchaseOrderActionModal/ReceivePurchaseOrderModal'
import * as formStyles from '../PurchaseOrderForm/PurchaseOrderForm.css'
import { useBackToList } from '../PurchaseOrderFormPage/useBackToList'
import * as styles from './PurchaseOrderDetailPage.css'

const BACK_ICON_SIZE_PX = 16

type ModalKind = 'confirm' | 'receive' | 'cancel'

// 구매 주문 상세 (PO-03): 주문 정보, 품목, 처리 이력 + 상태별 버튼
// - 작성 중: 수정, 확정, 취소 / 입고 대기: 입고 처리, 취소 / 입고 완료, 취소: 버튼 없음
// - 취소는 ADMIN, HQ_MANAGER만 (나머지는 본사 3역할 모두)
export default function PurchaseOrderDetailPage() {
  const { poNumber = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const backToList = useBackToList()
  const user = useAtomValue(userAtom)
  const canCancel = canCancelPurchaseOrder(user?.role)
  const { data: order, isError } = useQuery(purchaseOrderDetailQueryOptions(poNumber))
  const [openModal, setOpenModal] = useState<ModalKind | null>(null)

  // 수정 화면에도 목록 검색 조건을 그대로 넘김 => 저장하고 돌아가면 보던 목록
  const goToEdit = () =>
    navigate(generatePath(ROUTES.purchaseOrderEdit, { poNumber }), { state: location.state })

  const backLink = (
    <button type="button" className={formStyles.backLink} onClick={backToList}>
      <img src={leftIcon} alt="" width={BACK_ICON_SIZE_PX} height={BACK_ICON_SIZE_PX} />
      목록으로
    </button>
  )

  if (!order) {
    return (
      <div className={formStyles.page}>
        <header className={formStyles.header}>
          <h1 className={formStyles.title}>구매 주문 상세</h1>
          {backLink}
        </header>
        <p className={formStyles.message}>
          {isError ? '구매 주문을 불러오지 못했습니다.' : '불러오는 중'}
        </p>
      </div>
    )
  }

  const isDraft = order.status === 'DRAFT'
  const isConfirmed = order.status === 'CONFIRMED'
  const hasActions = isDraft || isConfirmed

  return (
    <div className={formStyles.page}>
      <header className={formStyles.header}>
        <h1 className={`${formStyles.title} ${styles.title}`}>
          {order.poNumber}
          <Badge tone={STATUS_TONE[order.status]}>{STATUS_LABEL[order.status]}</Badge>
        </h1>
        {backLink}
      </header>

      <section className={formStyles.section}>
        <h2 className={formStyles.sectionTitle}>주문 정보</h2>
        <dl className={styles.info}>
          <InfoItem label="공급사">
            {order.vendorName}
            <span className={styles.subValue}>{order.vendorCode}</span>
          </InfoItem>
          <InfoItem label="입고 창고">
            {order.warehouseName}
            <span className={styles.subValue}>{order.warehouseCode}</span>
          </InfoItem>
          <InfoItem label="도착 예정일">
            <ExpectedDate order={order} />
          </InfoItem>
          <InfoItem label="총 금액">{formatAmount(order.totalAmount)}</InfoItem>
          <InfoItem label="메모" isWide>
            {order.note || '-'}
          </InfoItem>
        </dl>
      </section>

      <section className={formStyles.section}>
        <h2 className={formStyles.sectionTitle}>
          주문 품목 <span className={formStyles.lineCount}>{order.lines.length}개</span>
        </h2>
        <table className={styles.linesTable}>
          <thead>
            <tr>
              <TableHeaderCell>부품</TableHeaderCell>
              <TableHeaderCell>단위</TableHeaderCell>
              <TableHeaderCell>수량</TableHeaderCell>
              <TableHeaderCell>입고 수량</TableHeaderCell>
              <TableHeaderCell>단가</TableHeaderCell>
              <TableHeaderCell>금액</TableHeaderCell>
            </tr>
          </thead>
          <tbody>
            {order.lines.map((line) => (
              <tr key={line.lineNo}>
                <td className={styles.cell}>
                  <span className={styles.partName}>{line.itemName}</span>
                  <span className={styles.subValue}>{line.sku}</span>
                </td>
                <td className={`${styles.cell} ${styles.centerCell} ${styles.mutedCell}`}>
                  {line.unit}
                </td>
                <td className={`${styles.cell} ${styles.centerCell}`}>
                  {formatCount(line.quantity)}
                </td>
                <td className={`${styles.cell} ${styles.centerCell}`}>
                  {formatCount(line.receivedQuantity)}
                </td>
                <td className={`${styles.cell} ${styles.centerCell}`}>
                  {formatAmount(line.unitPrice)}
                </td>
                <td className={`${styles.cell} ${styles.centerCell}`}>
                  {formatAmount(line.lineAmount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className={formStyles.total}>
          <span className={formStyles.totalLabel}>총 금액</span>
          <span className={formStyles.totalValue}>{formatAmount(order.totalAmount)}</span>
        </div>
      </section>

      <section className={formStyles.section}>
        <h2 className={formStyles.sectionTitle}>처리 이력</h2>
        <History order={order} />
      </section>

      {hasActions && (
        <footer className={formStyles.footer}>
          {canCancel && (
            <Button variant="dangerWeak" size="medium" onClick={() => setOpenModal('cancel')}>
              주문 취소
            </Button>
          )}
          {isDraft && (
            <>
              <Button variant="outline" size="medium" onClick={goToEdit}>
                수정
              </Button>
              <Button size="medium" onClick={() => setOpenModal('confirm')}>
                확정
              </Button>
            </>
          )}
          {isConfirmed && (
            <Button size="medium" onClick={() => setOpenModal('receive')}>
              입고 처리
            </Button>
          )}
        </footer>
      )}

      {openModal === 'confirm' && (
        <ConfirmPurchaseOrderModal
          poNumber={order.poNumber}
          onClose={() => setOpenModal(null)}
          onEdit={goToEdit}
        />
      )}
      {openModal === 'receive' && (
        <ReceivePurchaseOrderModal poNumber={order.poNumber} onClose={() => setOpenModal(null)} />
      )}
      {openModal === 'cancel' && (
        <CancelPurchaseOrderModal poNumber={order.poNumber} onClose={() => setOpenModal(null)} />
      )}
    </div>
  )
}

type InfoItemProps = { label: string; isWide?: boolean; children: ReactNode }

function InfoItem({ label, isWide = false, children }: InfoItemProps) {
  return (
    <div className={isWide ? `${styles.infoItem} ${styles.infoWide}` : styles.infoItem}>
      <dt className={styles.infoLabel}>{label}</dt>
      <dd className={styles.infoValue}>{children}</dd>
    </div>
  )
}

// 도착 예정일: 입고 대기인데 날짜가 지났으면 코랄 날짜 + (D+N), 오늘이면 (오늘) (목록과 같은 기준)
// 상세는 한 건만 보여서 마우스를 올리지 않아도 항상 보임
function ExpectedDate({ order }: { order: PurchaseOrder }) {
  if (!order.expectedDate) return '-'
  if (order.status !== 'CONFIRMED') return order.expectedDate
  const days = daysUntil(order.expectedDate)
  if (days > 0) return order.expectedDate
  if (days === 0) return `${order.expectedDate} (오늘)`
  return (
    <span className={styles.lateDate}>
      {order.expectedDate} (D+{-days})
    </span>
  )
}

// 처리 이력: 작성 => 확정 => 입고 / 취소 순서로 있었던 일만
function History({ order }: { order: PurchaseOrder }) {
  const events = [
    { label: '작성', by: order.createdBy, at: order.createdAt, details: [] },
    order.confirmedAt && {
      label: '확정',
      by: order.confirmedBy,
      at: order.confirmedAt,
      details: [],
    },
    order.receivedAt && {
      label: '입고',
      by: order.receivedBy,
      at: order.receivedAt,
      details: [
        `입고 일자 ${order.receivedDate ?? '-'}`,
        order.receiveNote && `메모 ${order.receiveNote}`,
      ],
    },
    order.canceledAt && {
      label: '취소',
      by: order.canceledBy,
      at: order.canceledAt,
      details: [order.cancelReason && `사유 ${order.cancelReason}`],
    },
  ].filter((event) => !!event)

  return (
    <ol className={styles.history}>
      {events.map((event) => (
        <li key={event.label} className={styles.historyItem}>
          <span className={styles.historyLabel}>{event.label}</span>
          <span className={styles.historyBody}>
            <span>
              {formatDateTime(event.at)} · {event.by ?? '-'}
            </span>
            {event.details.filter(Boolean).map((detail) => (
              <span key={detail} className={styles.historyDetail}>
                {detail}
              </span>
            ))}
          </span>
        </li>
      ))}
    </ol>
  )
}
