import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAtomValue } from 'jotai'
import { useEffect, useState } from 'react'
import { generatePath, useLocation, useNavigate } from 'react-router'
import { userAtom } from '@/entities/session'
import { ROUTES } from '@/shared/config'
import { Pagination } from '@/shared/ui/pagination'
import { Select } from '@/shared/ui/select'
import { salesOrderKeys, salesOrdersQueryOptions } from '../../api/salesOrderQuery'
import { PAGE_SIZE_OPTIONS } from '../../model/constants'
import { isReversedRange } from '../../model/period'
import { canDecideSalesOrder } from '../../model/permission'
import { toSalesOrderListQuery } from '../../model/toSalesOrderListQuery'
import { useSalesOrderSearchParams } from '../../model/useSalesOrderSearchParams'
import { useWarehouseNames } from '../../model/useWarehouseNames'
import SalesOrderActionModals from '../SalesOrderActionModal/SalesOrderActionModals'
import SalesOrderFilters from '../SalesOrderFilters'
import type { SalesOrderRowAction } from '../SalesOrderRowMenu/rowMenuItems'
import SalesOrderStatusTabs from '../SalesOrderStatusTabs'
import SalesOrderTable from '../SalesOrderTable'
import * as styles from './SalesOrdersPage.css'

const PAGE_SIZE_SELECT_OPTIONS = PAGE_SIZE_OPTIONS.map((size) => ({
  value: String(size),
  label: `${size}개씩`,
}))

// 지점 발주 관리 (SO-01): 본사 3역할 모두 전체 지점 발주 조회
// 승인, 거절, 취소는 ADMIN, HQ_MANAGER만 => 행 메뉴를 역할로 나눔 (HQ_STAFF는 메뉴 없음)
export default function SalesOrdersPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { params, updateParams, resetParams } = useSalesOrderSearchParams()
  const user = useAtomValue(userAtom)
  const canDecide = canDecideSalesOrder(user?.role)
  const { getName, branches } = useWarehouseNames()

  // 시작일이 종료일보다 늦으면 조회하지 않음 (구매 주문과 같음)
  const isRangeReversed = isReversedRange(params.from, params.to)
  const query = toSalesOrderListQuery(params)
  // 365일을 넘긴 기간은 시작일을 당겨 조회하고, 날짜 칸에도 당긴 날짜를 보여 줌
  const isClamped = !isRangeReversed && query.from !== params.from
  const { data, isPending, isError, isFetching, isPlaceholderData } = useQuery({
    ...salesOrdersQueryOptions(query),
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

  // 행 메뉴에서 연 모달 (승인, 거절, 취소) + 대상 SO 번호
  const [modal, setModal] = useState<{ action: SalesOrderRowAction; soNumber: string } | null>(null)

  // 새로고침: 목록과 상태별 건수를 함께 다시 받음 (건수는 별도 쿼리라 목록만 받으면 숫자가 남음)
  const queryClient = useQueryClient()
  const refresh = () => {
    if (isRangeReversed) return
    void queryClient.refetchQueries({ queryKey: salesOrderKeys.all, type: 'active' })
  }

  // 상세에 지금 검색 조건을 넘김 => 목록으로 돌아오면 같은 목록
  const goToDetail = (soNumber: string) =>
    navigate(generatePath(ROUTES.branchOrderDetail, { soNumber }), {
      state: { listSearch: location.search },
    })

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>지점 발주 관리</h1>
      </header>

      <section className={styles.card}>
        {/* 첫 줄: 상태 탭 (숫자는 지금 검색어, 지점, 긴급도, 기간 기준) */}
        <SalesOrderStatusTabs
          params={params}
          enabled={!isRangeReversed}
          onStatusChange={(status) => updateParams({ status })}
        />

        <SalesOrderFilters
          params={params}
          branches={branches}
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

        <SalesOrderTable
          orders={isRangeReversed ? [] : data?.content}
          isPending={isPending && !isRangeReversed}
          isError={isError}
          isUpdating={isUpdating}
          sort={params.sort}
          onSortChange={(sort) => updateParams({ sort })}
          onAction={(action, order) => setModal({ action, soNumber: order.soNumber })}
          onOpenDetail={(order) => goToDetail(order.soNumber)}
          getWarehouseName={getName}
          canDecide={canDecide}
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

      {modal && (
        <SalesOrderActionModals
          action={modal.action}
          soNumber={modal.soNumber}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  )
}
