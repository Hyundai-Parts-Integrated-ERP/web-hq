import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useParams } from 'react-router'
import { getErrorReasons } from '@/shared/api'
import { Button } from '@/shared/ui/button'
import { useToast } from '@/shared/ui/toast'
import { purchaseOrderDetailQueryOptions } from '../../api/purchaseOrderQuery'
import { getPurchaseOrderErrorMessage } from '../../model/errorMessage'
import {
  toPurchaseOrderRequest,
  type PurchaseOrderFormValue,
} from '../../model/purchaseOrderSchema'
import type { PurchaseOrder } from '../../model/types'
import { useConfirmPurchaseOrder, useUpdatePurchaseOrder } from '../../model/useSavePurchaseOrder'
import PurchaseOrderForm from '../PurchaseOrderForm/PurchaseOrderForm'
import * as styles from '../PurchaseOrderForm/PurchaseOrderForm.css'
import { useBackToList } from './useBackToList'

function toFormValue(order: PurchaseOrder): PurchaseOrderFormValue {
  return {
    vendorCode: order.vendorCode,
    warehouseCode: order.warehouseCode,
    expectedDate: order.expectedDate ?? '',
    memo: order.note ?? '',
    lines: order.lines.map(({ sku, itemName, unit, unitPrice, quantity }) => ({
      sku,
      itemName,
      unit,
      unitPrice,
      quantity: String(quantity),
    })),
  }
}

// 작성 중(DRAFT) 주문 수정: 작성 화면과 같은 폼, 상세로 채움
// 저장하면 보낸 내용으로 통째로 바뀌고 단가는 저장 시점 값으로 다시 저장됨
// 확정은 저장한 뒤 바로 확정 => 그 사이 단가가 바뀌어도 새 단가로 확정됨
export default function EditPurchaseOrderPage() {
  const { poNumber = '' } = useParams()
  // 주소의 PO 번호가 바뀌면(뒤로 가기 등) 이전 주문의 폼과 기준을 버리고 새로 읽음
  // => A 주문 화면 값이 B 주문에 저장되지 않게
  return <EditPurchaseOrder key={poNumber} poNumber={poNumber} />
}

function EditPurchaseOrder({ poNumber }: { poNumber: string }) {
  const backToList = useBackToList()
  const { showToast } = useToast()
  const { data: latest, isError } = useQuery(purchaseOrderDetailQueryOptions(poNumber))
  const update = useUpdatePurchaseOrder()
  const confirm = useConfirmPurchaseOrder()

  // 폼을 채운 기준 주문: 저장 요청의 version은 화면 값과 같은 시점의 것을 씀
  // => 최신 version에 예전 화면 값을 붙여 보내 다른 사람의 수정을 덮어쓰지 않게 (창고, 공급사와 같음)
  const [baseOrder, setBaseOrder] = useState<PurchaseOrder | null>(null)
  if (!baseOrder && latest) setBaseOrder(latest)
  // 저장은 됐는데 확정이 실패한 경우: 폼이 새 기준으로 다시 만들어져도 안내가 남게 페이지에 둠
  const [confirmError, setConfirmError] = useState<unknown>(null)

  if (!baseOrder) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>구매 주문 수정</h1>
        <p className={styles.message}>
          {isError ? '구매 주문을 불러오지 못했습니다.' : '불러오는 중'}
        </p>
        <div>
          <Button variant="secondary" size="medium" onClick={backToList}>
            목록으로
          </Button>
        </div>
      </div>
    )
  }

  // 다른 사람이 수정, 확정, 취소함 => 최신 정보를 불러오기 전까지 저장을 막음
  const hasNewerContent = !!latest && latest.version !== baseOrder.version
  const isNotDraft = (latest ?? baseOrder).status !== 'DRAFT'

  const handleSave = async (value: PurchaseOrderFormValue, shouldConfirm: boolean) => {
    setConfirmError(null)
    const updated = await update.mutateAsync({
      ...toPurchaseOrderRequest(value),
      poNumber,
      version: baseOrder.version,
    })
    // 내가 저장한 것은 새 기준 => 확정이 실패해도 "다른 사람이 수정함"으로 보이지 않게
    setBaseOrder(updated)
    if (shouldConfirm) {
      try {
        await confirm.mutateAsync({ poNumber, version: updated.version })
      } catch (error) {
        setConfirmError(error)
        return
      }
    }
    backToList()
    showToast({
      title: shouldConfirm ? '구매 주문을 확정했습니다.' : '구매 주문을 저장했습니다.',
      description: `${updated.poNumber} ${updated.vendorName}`,
    })
  }

  const renderNotice = () => {
    if (isNotDraft) {
      return (
        <p role="alert" className={styles.saveError}>
          이미 확정되었거나 취소된 주문이라 수정할 수 없습니다.
        </p>
      )
    }
    if (hasNewerContent && latest) {
      return (
        <p role="alert" className={styles.saveError}>
          다른 사용자가 이 주문을 수정했습니다. 최신 정보를 불러온 뒤 다시 수정해 주세요.{' '}
          <Button
            type="button"
            variant="outline"
            size="medium"
            onClick={() => setBaseOrder(latest)}
          >
            최신 정보 불러오기
          </Button>
        </p>
      )
    }
    if (!confirmError) return undefined
    return (
      <div role="alert" className={styles.saveError}>
        내용은 저장했지만 확정하지 못했습니다. {getPurchaseOrderErrorMessage(confirmError)}
        {getErrorReasons(confirmError).length > 0 && (
          <ul className={styles.reasons}>
            {getErrorReasons(confirmError).map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        )}
      </div>
    )
  }

  return (
    <PurchaseOrderForm
      // 최신 정보를 불러오면 폼을 새로 만들어 그 값으로 다시 채움
      key={baseOrder.version}
      title={`${baseOrder.poNumber} 수정`}
      defaultValues={toFormValue(baseOrder)}
      fallbackVendor={{ code: baseOrder.vendorCode, name: baseOrder.vendorName }}
      fallbackWarehouse={{ code: baseOrder.warehouseCode, name: baseOrder.warehouseName }}
      isSaving={update.isPending || confirm.isPending}
      onSave={handleSave}
      onLeave={backToList}
      notice={renderNotice()}
      isSaveBlocked={isNotDraft || hasNewerContent}
    />
  )
}
