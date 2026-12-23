import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAtomValue } from 'jotai'
import { useEffect, useState } from 'react'
import { generatePath, useLocation, useNavigate } from 'react-router'
import { userAtom } from '@/entities/session'
import plusIcon from '@/shared/assets/icons/line/plus.svg'
import { ROUTES } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { Pagination } from '@/shared/ui/pagination'
import { Select } from '@/shared/ui/select'
import { purchaseOrderKeys, purchaseOrdersQueryOptions } from '../../api/purchaseOrderQuery'
import { PAGE_SIZE_OPTIONS } from '../../model/constants'
import { isReversedRange } from '../../model/period'
import { canCancelPurchaseOrder } from '../../model/permission'
import { toPurchaseOrderListQuery } from '../../model/toPurchaseOrderListQuery'
import { usePurchaseOrderSearchParams } from '../../model/usePurchaseOrderSearchParams'
import ConfirmPurchaseOrderModal from '../ConfirmPurchaseOrderModal'
import PurchaseOrderFilters from '../PurchaseOrderFilters'
import CancelPurchaseOrderModal from '../PurchaseOrderActionModal/CancelPurchaseOrderModal'
import ReceivePurchaseOrderModal from '../PurchaseOrderActionModal/ReceivePurchaseOrderModal'
import type { PurchaseOrderRowAction } from '../PurchaseOrderRowMenu/rowMenuItems'
import PurchaseOrderStatusTabs from '../PurchaseOrderStatusTabs'
import PurchaseOrderTable from '../PurchaseOrderTable'
import * as styles from './PurchaseOrdersPage.css'

const ADD_ICON_SIZE_PX = 16

const PAGE_SIZE_SELECT_OPTIONS = PAGE_SIZE_OPTIONS.map((size) => ({
  value: String(size),
  label: `${size}개씩`,
}))

// 구매 주문 관리 (PO-01): 본사 3역할 모두 조회, 작성, 수정, 확정, 입고 가능
// 취소만 ADMIN, HQ_MANAGER => 행 메뉴의 취소를 역할로 나눔
export default function PurchaseOrdersPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { params, updateParams, resetParams } = usePurchaseOrderSearchParams()
  const user = useAtomValue(userAtom)
  const canCancel = canCancelPurchaseOrder(user?.role)

  // 시작일이 종료일보다 늦으면 조회하지 않음 (재고 변동 이력과 같음)
  const isRangeReversed = isReversedRange(params.from, params.to)
  const query = toPurchaseOrderListQuery(params)
  // 365일을 넘긴 기간은 시작일을 당겨 조회하고, 날짜 칸에도 당긴 날짜를 보여 줌 (재고 변동 이력과 같음)
  const isClamped = !isRangeReversed && query.from !== params.from
  const { data, isPending, isError, isFetching, isPlaceholderData } = useQuery({
    ...purchaseOrdersQueryOptions(query),
    enabled: !isRangeReversed,
  })
  const totalElements = data?.totalElements ?? 0
  // 새 목록을 받는 중 => 그동안 행 메뉴, 페이지 이동을 막음
  const isUpdating = isPlaceholderData || isFetching

  // 지금 페이지가 결과 범위를 벗어나면 마지막 페이지로
  const lastPage = Math.max((data?.totalPages ?? 1) - 1, 0)
  // 다시 받는 중에는 기다림 => 캐시된 이전 전체 페이지 수로 맞는 페이지를 잘못 고치지 않게
  const isPageOutOfRange = !!data && !isPlaceholderData && !isFetching && params.page > lastPage
  useEffect(() => {
    // replace => 뒤로 가기를 눌렀을 때 범위 밖 페이지로 돌아가 다시 보정되는 반복을 막음
    if (isPageOutOfRange) updateParams({ page: lastPage }, { replace: true })
  }, [isPageOutOfRange, lastPage, updateParams])

  // 행 메뉴에서 연 모달 (확정, 입고, 취소) + 대상 PO 번호
  const [modal, setModal] = useState<{
    action: Exclude<PurchaseOrderRowAction, 'edit'>
    poNumber: string
  } | null>(null)
  const closeModal = () => setModal(null)

  // 새로고침: 목록과 상태별 건수를 함께 다시 받음 (건수는 별도 쿼리라 목록만 받으면 숫자가 남음)
  // 기간이 거꾸로면 버튼이 막혀 있음 => 잘못된 기간으로 요청하지 않음
  const queryClient = useQueryClient()
  const refresh = () => {
    if (isRangeReversed) return
    void queryClient.refetchQueries({ queryKey: purchaseOrderKeys.all, type: 'active' })
  }

  // 작성, 수정 화면에 지금 검색 조건을 넘김 => 저장하거나 취소하고 돌아오면 같은 목록
  const listState = { listSearch: location.search }
  const goToEdit = (poNumber: string) =>
    navigate(generatePath(ROUTES.purchaseOrderEdit, { poNumber }), { state: listState })

  const goToDetail = (poNumber: string) =>
    navigate(generatePath(ROUTES.purchaseOrderDetail, { poNumber }), { state: listState })

  const handleAction = (action: PurchaseOrderRowAction, poNumber: string) => {
    if (action === 'edit') goToEdit(poNumber)
    else setModal({ action, poNumber })
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>구매 주문 관리</h1>
        <Button
          size="medium"
          className={styles.addButton}
          onClick={() => navigate(ROUTES.purchaseOrderNew, { state: listState })}
        >
          <img src={plusIcon} alt="" width={ADD_ICON_SIZE_PX} height={ADD_ICON_SIZE_PX} />
          구매 주문 작성
        </Button>
      </header>

      <section className={styles.card}>
        {/* 첫 줄: 상태 탭 (숫자는 지금 검색어, 공급사, 기간 기준) */}
        <PurchaseOrderStatusTabs
          params={params}
          enabled={!isRangeReversed}
          onStatusChange={(status) => updateParams({ status })}
        />

        <PurchaseOrderFilters
          params={params}
          onChange={updateParams}
          onReset={resetParams}
          shownFrom={query.from}
          onRefresh={refresh}
          isRefreshing={isFetching}
          isRangeReversed={isRangeReversed}
        />
        {isRangeReversed && (
          <p role="alert" className={styles.rangeError}>
            시작일이 종료일보다 늦습니다. 기간을 다시 골라 주세요.
          </p>
        )}
        {isClamped && (
          <p role="status" className={styles.rangeNotice}>
            조회 기간은 최대 365일입니다. 시작일을 {query.from}로 맞춰 조회했습니다.
          </p>
        )}

        <PurchaseOrderTable
          orders={isRangeReversed ? [] : data?.content}
          isPending={isPending && !isRangeReversed}
          isError={isError}
          isUpdating={isUpdating}
          sort={params.sort}
          onSortChange={(sort) => updateParams({ sort })}
          onAction={(action, order) => handleAction(action, order.poNumber)}
          onOpenDetail={(order) => goToDetail(order.poNumber)}
          canCancel={canCancel}
        />

        {/* 왼쪽 총 건수 | 가운데 페이지 번호 | 오른쪽 개수 선택 */}
        <footer className={styles.footer}>
          <span className={styles.total}>총 {totalElements}건</span>
          <Pagination
            page={params.page}
            totalPages={data?.totalPages ?? 0}
            onPageChange={(page) => updateParams({ page })}
            disabled={isUpdating}
          />
          <Select
            className={styles.sizeSelect}
            value={String(params.size)}
            onValueChange={(size) => updateParams({ size })}
            options={PAGE_SIZE_SELECT_OPTIONS}
            aria-label="한 페이지에 보일 개수"
          />
        </footer>
      </section>

      {modal?.action === 'confirm' && (
        <ConfirmPurchaseOrderModal
          poNumber={modal.poNumber}
          onClose={closeModal}
          onEdit={(poNumber) => {
            closeModal()
            goToEdit(poNumber)
          }}
        />
      )}
      {modal?.action === 'receive' && (
        <ReceivePurchaseOrderModal poNumber={modal.poNumber} onClose={closeModal} />
      )}
      {modal?.action === 'cancel' && (
        <CancelPurchaseOrderModal poNumber={modal.poNumber} onClose={closeModal} />
      )}
    </div>
  )
}
