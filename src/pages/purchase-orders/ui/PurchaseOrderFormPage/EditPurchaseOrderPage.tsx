import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useParams } from 'react-router'
import { getErrorCode, getErrorReasons } from '@/shared/api'
import { Button } from '@/shared/ui/button'
import { useToast } from '@/shared/ui/toast'
import { purchaseOrderDetailQueryOptions } from '../../api/purchaseOrderQuery'
import { getPurchaseOrderErrorMessage } from '../../model/errorMessage'
import { findPriceChanges, formatPriceChange } from '../../model/priceChange'
import {
  toPurchaseOrderRequest,
  type PurchaseOrderFormValue,
} from '../../model/purchaseOrderSchema'
import type { PurchaseOrder } from '../../model/types'
import { useConfirmPurchaseOrder, useUpdatePurchaseOrder } from '../../model/useSavePurchaseOrder'
import PriceChangedModal from '../PriceChangedModal'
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
  // 확정이 실패한 경우: 폼이 새 기준으로 다시 만들어져도 안내가 남게 페이지에 둠
  // isSaved: 확정 전에 내용을 저장했는지 (고친 게 없으면 저장 없이 확정함) => 안내 문구가 다름
  const [confirmError, setConfirmError] = useState<{ error: unknown; isSaved: boolean } | null>(
    null,
  )
  // 확정하려고 저장했더니 화면에서 보던 단가와 저장된 단가가 다름 => 확인 모달 (팀 결정)
  const [priceCheck, setPriceCheck] = useState<{ changes: string[]; saved: PurchaseOrder } | null>(
    null,
  )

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

  const confirmAndLeave = async (saved: PurchaseOrder) => {
    try {
      await confirm.mutateAsync({ poNumber, version: saved.version })
    } catch (error) {
      setConfirmError({ error, isSaved: true })
      return
    }
    backToList()
    showToast({
      title: '구매 주문을 확정했습니다.',
      description: `${saved.poNumber} ${saved.vendorName}`,
    })
  }

  const handleSave = async (
    value: PurchaseOrderFormValue,
    shouldConfirm: boolean,
    isDirty: boolean,
  ) => {
    setConfirmError(null)
    // 고친 칸이 없으면 저장 없이 바로 확정 => 처리 이력에 내용이 같은 "수정"이 남지 않게
    if (shouldConfirm && !isDirty) {
      try {
        await confirm.mutateAsync({ poNumber, version: baseOrder.version })
        backToList()
        showToast({
          title: '구매 주문을 확정했습니다.',
          description: `${baseOrder.poNumber} ${baseOrder.vendorName}`,
        })
        return
      } catch (error) {
        // 작성 뒤 단가가 바뀜(PRICE_CHANGED) => 아래처럼 다시 저장해서 바뀐 단가를 보여 주고 확인받음
        if (getErrorCode(error) !== 'PRICE_CHANGED') {
          setConfirmError({ error, isSaved: false })
          return
        }
      }
    }
    const updated = await update.mutateAsync({
      ...toPurchaseOrderRequest(value),
      poNumber,
      version: baseOrder.version,
    })
    // 내가 저장한 것은 새 기준 => 확정이 실패해도 "다른 사람이 수정함"으로 보이지 않게
    setBaseOrder(updated)
    if (shouldConfirm) {
      // 저장하면 서버가 지금 단가로 다시 잡음 => 보던 단가와 다르면 확정 전에 바뀐 가격을 보여줌
      const changes = findPriceChanges(value.lines, updated.lines)
      if (changes.length > 0) {
        setPriceCheck({ changes: changes.map(formatPriceChange), saved: updated })
        return
      }
      await confirmAndLeave(updated)
      return
    }
    backToList()
    showToast({
      title: '구매 주문을 저장했습니다.',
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
    const { error, isSaved } = confirmError
    return (
      <div role="alert" className={styles.saveError}>
        {isSaved ? '내용은 저장했지만 확정하지 못했습니다.' : '확정하지 못했습니다.'}{' '}
        {getPurchaseOrderErrorMessage(error)}
        {getErrorReasons(error).length > 0 && (
          <ul className={styles.reasons}>
            {getErrorReasons(error).map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        )}
      </div>
    )
  }

  return (
    <>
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
      {/* 닫으면 확정하지 않고 새 단가로 저장된 작성 중 상태로 남음 (폼도 새 단가로 다시 채워짐) */}
      {priceCheck && (
        <PriceChangedModal
          changes={priceCheck.changes}
          isPending={confirm.isPending}
          onApply={async () => {
            await confirmAndLeave(priceCheck.saved)
            setPriceCheck(null)
          }}
          onClose={() => setPriceCheck(null)}
        />
      )}
    </>
  )
}
