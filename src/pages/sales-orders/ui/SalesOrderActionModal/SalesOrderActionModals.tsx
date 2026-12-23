import type { SalesOrderRowAction } from '../SalesOrderRowMenu/rowMenuItems'
import ApproveSalesOrderModal from './ApproveSalesOrderModal'
import CancelSalesOrderModal from './CancelSalesOrderModal'
import RejectSalesOrderModal from './RejectSalesOrderModal'

type Props = {
  action: SalesOrderRowAction
  soNumber: string
  onClose: () => void
}

// 목록 줄 메뉴와 상세 버튼이 같이 쓰는 승인, 거절, 취소 모달 (열려 있을 때만 그려짐)
export default function SalesOrderActionModals({ action, soNumber, onClose }: Props) {
  if (action === 'approve') return <ApproveSalesOrderModal soNumber={soNumber} onClose={onClose} />
  if (action === 'reject') return <RejectSalesOrderModal soNumber={soNumber} onClose={onClose} />
  return <CancelSalesOrderModal soNumber={soNumber} onClose={onClose} />
}
