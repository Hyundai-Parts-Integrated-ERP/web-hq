import { useQuery } from '@tanstack/react-query'
import { Button } from '@/shared/ui/button'
import { Modal, ModalNote } from '@/shared/ui/modal'
import { useToast } from '@/shared/ui/toast'
import {
  salesOrderAvailabilityQueryOptions,
  salesOrderDetailQueryOptions,
} from '../../api/salesOrderQuery'
import { STATUS_LABEL } from '../../model/constants'
import { getSalesOrderErrorMessage, getShortageSkus } from '../../model/errorMessage'
import { formatCount } from '../../model/format'
import { hasShortage, toPartShortages, type PartShortage } from '../../model/shortage'
import type { SalesOrder } from '../../model/types'
import { useApproveSalesOrder } from '../../model/useSalesOrderActions'
import ModalCloseButton from './ModalCloseButton'
import * as styles from './SalesOrderActionModal.css'
import SalesOrderSummary from './SalesOrderSummary'

type Props = {
  soNumber: string
  onClose: () => void
}

// 발주 승인 (SO-02): 출고 창고 재고를 요청 수량만큼 예약함
// 열 때 부품별 가용 재고를 받아 보여 주고, 모자라면 승인 버튼을 막음 (서버도 409 INSUFFICIENT_STOCK)
export default function ApproveSalesOrderModal({ soNumber, onClose }: Props) {
  const { data: order, isError: isLoadError } = useQuery(salesOrderDetailQueryOptions(soNumber))
  const availability = useQuery(salesOrderAvailabilityQueryOptions(soNumber))
  const { mutate, isPending, error } = useApproveSalesOrder()
  const { showToast } = useToast()

  const handleOpenChange = (open: boolean) => {
    if (open || isPending) return
    onClose()
  }

  const approve = () =>
    mutate(soNumber, {
      onSuccess: (approved) => {
        onClose()
        showToast({ title: '발주를 승인했습니다.', description: approved.soNumber })
      },
    })

  // 다시 받기가 실패하면 이전 재고 결과는 쓰지 않음 => 안내("서버가 다시 확인")와 버튼 상태를 같게 (서버 판단에 맡김)
  const shortages =
    availability.data && !availability.isError ? toPartShortages(availability.data) : undefined
  const isShort = !!shortages && hasShortage(shortages)
  const isBlocked = !!order && order.status !== 'REQUESTED'

  return (
    <Modal open onOpenChange={handleOpenChange} title="발주 승인" className={styles.content}>
      <ModalCloseButton disabled={isPending} />

      {order ? (
        <div className={styles.form}>
          <SalesOrderSummary order={order} />
          <StockBox
            order={order}
            shortages={shortages}
            isError={availability.isError}
            failedSkus={getShortageSkus(error)}
          />
          <ApproveNote isBlocked={isBlocked} isShort={isShort} order={order} />
          {error && (
            <p role="alert" className={styles.error}>
              {getSalesOrderErrorMessage(error)}
            </p>
          )}
          <div className={styles.actions}>
            {/* 닫기는 오른쪽 위 X로 => 버튼은 할 일 하나만 (구매 주문 확정 모달과 같음) */}
            <Button
              size="medium"
              onClick={approve}
              isLoading={isPending || availability.isPending}
              disabled={isBlocked || isShort}
            >
              승인
            </Button>
          </div>
        </div>
      ) : (
        <p className={styles.message}>
          {isLoadError ? '발주 요청을 불러오지 못했습니다.' : '불러오는 중'}
        </p>
      )}
    </Modal>
  )
}

// 막히는 이유가 있으면 코랄 상자, 없으면 승인하면 어떻게 되는지
function ApproveNote({
  isBlocked,
  isShort,
  order,
}: {
  isBlocked: boolean
  isShort: boolean
  order: SalesOrder
}) {
  if (isBlocked) {
    return (
      <ModalNote tone="warning">{`${STATUS_LABEL[order.status]} 발주는 승인할 수 없습니다.`}</ModalNote>
    )
  }
  if (isShort) {
    return <ModalNote tone="warning">가용 재고가 부족한 부품이 있어 승인할 수 없습니다.</ModalNote>
  }
  return <ModalNote>승인하면 출고 창고 재고를 요청 수량만큼 예약합니다.</ModalNote>
}

type StockBoxProps = {
  order: SalesOrder
  shortages: PartShortage[] | undefined
  isError: boolean
  failedSkus: string[] // 승인 409에서 서버가 부족하다고 알려 준 부품
}

// 부품별 요청 / 가용 (같은 부품 여러 줄은 합친 수량), 모자라면 "부족 N"
function StockBox({ order, shortages, isError, failedSkus }: StockBoxProps) {
  if (isError) {
    return (
      <p className={styles.message}>
        재고를 확인하지 못했습니다. 승인할 때 서버가 다시 확인합니다.
      </p>
    )
  }
  if (!shortages) return <p className={styles.message}>재고 확인 중</p>

  const lineOf = (sku: string) => order.lines.find((line) => line.sku === sku)
  const nameOf = (sku: string) => lineOf(sku)?.name ?? sku
  // 수량 옆 단위 (EA, SET 등): 상세 화면 품목 표와 같은 값, 없으면 숫자만
  const withUnit = (sku: string, quantity: number) => {
    const unit = lineOf(sku)?.unit
    return unit ? `${formatCount(quantity)} ${unit}` : formatCount(quantity)
  }
  // 부품 | 요청 | 가용 | 부족 표 (상세 화면 품목 표와 같은 회색 제목 줄, 연한 줄 선)
  return (
    <div className={styles.stockTableWrap}>
      <table className={styles.stockTable}>
        <thead>
          <tr>
            <th>부품</th>
            <th>요청</th>
            <th>가용</th>
            <th>부족</th>
          </tr>
        </thead>
        <tbody>
          {shortages.map((part) => {
            // 그사이 재고가 줄어 서버가 막은 부품도 표시 (수량은 다시 받은 재고로)
            const isShort = part.shortageQuantity > 0 || failedSkus.includes(part.sku)
            return (
              <tr key={part.sku}>
                <td>
                  <span className={styles.lineName}>
                    {nameOf(part.sku)}
                    <span className={styles.lineSku}>{part.sku}</span>
                  </span>
                </td>
                <td>{withUnit(part.sku, part.requestedQuantity)}</td>
                <td>{withUnit(part.sku, part.availableQuantity)}</td>
                <td className={isShort ? styles.shortage : undefined}>
                  {isShort ? withUnit(part.sku, part.shortageQuantity) : '-'}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
