import { useIdempotencyKey } from '@/shared/lib'
import { useToast } from '@/shared/ui/toast'
import {
  EMPTY_LINE,
  toPurchaseOrderRequest,
  type PurchaseOrderFormValue,
} from '../../model/purchaseOrderSchema'
import { useCreatePurchaseOrder } from '../../model/useSavePurchaseOrder'
import PurchaseOrderForm from '../PurchaseOrderForm/PurchaseOrderForm'
import { useBackToList } from './useBackToList'

const DEFAULT_VALUES: PurchaseOrderFormValue = {
  vendorCode: '',
  warehouseCode: '',
  expectedDate: '',
  memo: '',
  lines: [EMPTY_LINE],
}

// 구매 주문 작성 (PO-02): 임시저장(작성 중) 또는 바로 확정(입고 대기) => 목록으로 + 알림
export default function NewPurchaseOrderPage() {
  const backToList = useBackToList()
  const { showToast } = useToast()
  const { mutateAsync, isPending } = useCreatePurchaseOrder()
  // 같은 내용을 다시 보내면 같은 키 => 응답을 못 받고 다시 눌러도 주문은 하나만 생김
  const getIdempotencyKey = useIdempotencyKey()

  const handleSave = async (value: PurchaseOrderFormValue, confirm: boolean) => {
    const request = { ...toPurchaseOrderRequest(value), confirm }
    const created = await mutateAsync({ request, idempotencyKey: getIdempotencyKey(request) })
    backToList()
    showToast({
      title: confirm ? '구매 주문을 확정했습니다.' : '구매 주문을 임시저장했습니다.',
      description: `${created.poNumber} ${created.vendorName}`,
    })
  }

  return (
    <PurchaseOrderForm
      title="구매 주문 작성"
      defaultValues={DEFAULT_VALUES}
      isSaving={isPending}
      onSave={handleSave}
      onLeave={backToList}
    />
  )
}
