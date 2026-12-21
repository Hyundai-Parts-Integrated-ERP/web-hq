import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { generatePath, useLocation, useNavigate } from 'react-router'
import plusIcon from '@/shared/assets/icons/line/plus.svg'
import { ROUTES } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { Pagination } from '@/shared/ui/pagination'
import { Select } from '@/shared/ui/select'
import { myOrderKeys, myOrdersQueryOptions } from '../../api/myOrderQuery'
import { PAGE_SIZE_OPTIONS } from '../../model/constants'
import { isReversedRange } from '../../model/period'
import { toMyOrderListQuery } from '../../model/toMyOrderListQuery'
import { useMyOrderSearchParams } from '../../model/useMyOrderSearchParams'
import CancelMyOrderModal from '../MyOrderActionModal/CancelMyOrderModal'
import ReceiveMyOrderModal from '../MyOrderActionModal/ReceiveMyOrderModal'
import MyOrderCountCards from '../MyOrderCountCards'
import MyOrderFilters from '../MyOrderFilters'
import type { MyOrderRowAction } from '../MyOrderRowMenu/rowMenuItems'
import MyOrderStatusTabs from '../MyOrderStatusTabs'
import MyOrderTable from '../MyOrderTable'
import * as styles from './MyOrdersPage.css'

const ADD_ICON_SIZE_PX = 16

const PAGE_SIZE_SELECT_OPTIONS = PAGE_SIZE_OPTIONS.map((size) => ({
  value: String(size),
  label: `${size}개씩`,
}))

// 내 지점 발주 : 지점 계정이 자기 지점 발주를 보고, 요청하고, 도착하면 입고 확인
// 서버가 자기 지점 발주만 줌
export default function MyOrdersPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { params, updateParams, resetParams } = useMyOrderSearchParams()

  // 시작일이 종료일보다 늦으면 조회하지 않음
  const isRangeReversed = isReversedRange(params.from, params.to)
  const query = toMyOrderListQuery(params)
  const isClamped = !isRangeReversed && query.from !== params.from
  const { data, isPending, isError, isFetching, isPlaceholderData } = useQuery({
    ...myOrdersQueryOptions(query),
    enabled: !isRangeReversed,
  })
  const totalElements = data?.totalElements ?? 0
  const isUpdating = isPlaceholderData || isFetching

  // 지금 페이지가 결과 범위를 벗어나면 마지막 페이지로
  const lastPage = Math.max((data?.totalPages ?? 1) - 1, 0)
  const isPageOutOfRange = !!data && !isPlaceholderData && !isFetching && params.page > lastPage
  useEffect(() => {
    if (isPageOutOfRange) updateParams({ page: lastPage }, { replace: true })
  }, [isPageOutOfRange, lastPage, updateParams])

  // 행 메뉴에서 연 모달 (입고 확인, 요청 취소) + 대상 SO 번호
  const [modal, setModal] = useState<{ action: MyOrderRowAction; soNumber: string } | null>(null)

  // 새로고침 : 목록, 상태별 건수, 요약 카드를 함께 다시 받음
  const queryClient = useQueryClient()
  const refresh = () => {
    if (isRangeReversed) return
    void queryClient.refetchQueries({ queryKey: myOrderKeys.all, type: 'active' })
  }

  // 상세, 작성에 지금 검색 조건을 넘김 => 목록으로 돌아오면 같은 목록
  const listState = { listSearch: location.search }
  const goToDetail = (soNumber: string) =>
    navigate(generatePath(ROUTES.myOrderDetail, { soNumber }), { state: listState })

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>내 지점 발주</h1>

        <Button
          size="medium"
          className={styles.addButton}
          onClick={() => navigate(ROUTES.myOrderNew, { state: listState })}
        >
          <img src={plusIcon} alt="" width={ADD_ICON_SIZE_PX} height={ADD_ICON_SIZE_PX} />
          발주 요청
        </Button>
      </header>

      <MyOrderCountCards status={params.status} onSelect={(status) => updateParams({ status })} />

      <section className={styles.card}>
        <MyOrderStatusTabs
          params={params}
          enabled={!isRangeReversed}
          onStatusChange={(status) => updateParams({ status })}
        />

        <MyOrderFilters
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

        <MyOrderTable
          orders={isRangeReversed ? [] : data?.content}
          isPending={isPending && !isRangeReversed}
          isError={isError}
          isUpdating={isUpdating}
          sort={params.sort}
          onSortChange={(sort) => updateParams({ sort })}
          onAction={(action, order) => setModal({ action, soNumber: order.soNumber })}
          onOpenDetail={(order) => goToDetail(order.soNumber)}
        />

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

      {modal?.action === 'receive' && (
        <ReceiveMyOrderModal soNumber={modal.soNumber} onClose={() => setModal(null)} />
      )}
      {modal?.action === 'cancel' && (
        <CancelMyOrderModal soNumber={modal.soNumber} onClose={() => setModal(null)} />
      )}
    </div>
  )
}
