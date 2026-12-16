import { useQuery } from '@tanstack/react-query'
import { useAtomValue } from 'jotai'
import { useEffect } from 'react'
import { userAtom } from '@/entities/session'
import downloadIcon from '@/shared/assets/icons/line/download.svg'
import { Pagination } from '@/shared/ui/pagination'
import { Select } from '@/shared/ui/select'
import { movementsQueryOptions } from '../../api/movementQuery'
import { MOVEMENT_DEFAULT_SORT, MOVEMENT_PAGE_SIZE_OPTIONS } from '../../model/constants'
import { getMovementExportErrorMessage } from '../../model/errorMessage'
import {
  findPeriod,
  getPeriodRange,
  isReversedRange,
  MOVEMENT_PERIODS,
  type MovementPeriod,
} from '../../model/movementPeriod'
import { useExportMovements } from '../../model/useExportMovements'
import { toMovementListQuery, useMovementSearchParams } from '../../model/useMovementSearchParams'
import MovementFilters from '../MovementFilters'
import MovementTable from '../MovementTable'
import * as styles from '../InventoryPage/InventoryPage.css'
import * as historyStyles from './InventoryHistoryPage.css'

const EXPORT_ICON_SIZE_PX = 16

const PAGE_SIZE_SELECT_OPTIONS = MOVEMENT_PAGE_SIZE_OPTIONS.map((size) => ({
  value: String(size),
  label: `${size}개씩`,
}))

// 기획: 검색 결과 0건이면 빈 상태 + 필터 초기화 (초기화는 필터 줄에 있음)
function getEmptyMessage(isRangeReversed: boolean, hasFilter: boolean) {
  if (isRangeReversed) return '기간을 다시 고르면 이력이 보입니다.'
  if (hasFilter) return '검색 결과가 없습니다. 조건을 바꾸거나 초기화해 주세요.'
  return '이 기간에 재고 변동이 없습니다.'
}

// 재고 변동 이력 (기획 IV-03): 입고, 출고, 조정을 한 화면에서 (본사는 전사, 지점은 자기 지점만)
// 이력은 고치거나 지울 수 없는 기록이라 조회와 내보내기만 있음
export default function InventoryHistoryPage() {
  const user = useAtomValue(userAtom)
  const branchWarehouse =
    user?.tenancyType === 'BRANCH' ? { code: user.tenancyCode, name: user.tenancyName } : undefined

  const { params, updateParams, resetParams } = useMovementSearchParams()
  const isRangeReversed = isReversedRange(params.from, params.to)
  const query = toMovementListQuery(params)
  // 시작일이 종료일보다 늦으면 조회하지 않음 (기획: 인라인 경고, 조회 차단)
  const { data, isPending, isError, isFetching, isPlaceholderData, refetch } = useQuery({
    ...movementsQueryOptions(query),
    enabled: !isRangeReversed,
  })
  const totalElements = isRangeReversed ? 0 : (data?.totalElements ?? 0)
  const isUpdating = isPlaceholderData

  // 365일을 넘긴 기간은 시작일을 365일 전으로 당겨 조회하고, 날짜 칸에도 당긴 날짜를 보여 줌 (기획: 자동 보정)
  const isClamped = !isRangeReversed && query.from !== params.from
  const shownParams = { ...params, from: query.from }

  // 빠른 기간: 최근 30일은 기본값이라 주소에서 지움
  const activePeriod = findPeriod(params.from, params.to)
  const changePeriod = (period: MovementPeriod) => {
    if (period === '30d') updateParams({ from: undefined, to: undefined })
    else updateParams(getPeriodRange(period))
  }

  // 지금 페이지가 결과 범위를 벗어나면 마지막 페이지로
  const lastPage = Math.max((data?.totalPages ?? 1) - 1, 0)
  const isPageOutOfRange = !!data && !isPlaceholderData && params.page > lastPage
  useEffect(() => {
    if (isPageOutOfRange) updateParams({ page: lastPage }, { replace: true })
  }, [isPageOutOfRange, lastPage, updateParams])

  const exportMutation = useExportMovements()
  const hasFilter = !!(params.keyword || params.warehouseCode || params.type)

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.titleGroup}>
          <h1 className={styles.title}>재고 변동 이력</h1>
          <p className={historyStyles.description}>
            모든 재고 변동은 고치거나 지울 수 없는 기록입니다.
          </p>
        </div>
      </header>

      <section className={styles.card}>
        {/* 첫 줄: 빠른 기간 (재고 현황 상태 탭과 같은 모양) */}
        <div className={styles.statusTabs} role="group" aria-label="빠른 기간">
          {MOVEMENT_PERIODS.map((period) => (
            <button
              key={period.value}
              type="button"
              className={styles.statusTab}
              data-state={activePeriod === period.value ? 'active' : undefined}
              aria-pressed={activePeriod === period.value}
              onClick={() => changePeriod(period.value)}
            >
              {period.label}
            </button>
          ))}
        </div>

        <MovementFilters
          params={shownParams}
          onChange={updateParams}
          onRangeChange={updateParams}
          onReset={resetParams}
          onRefresh={() => refetch()}
          isRefreshing={isFetching && !isPlaceholderData}
          isRangeReversed={isRangeReversed}
          branchWarehouse={branchWarehouse}
        />

        {isRangeReversed && (
          <p role="alert" className={historyStyles.rangeError}>
            시작일이 종료일보다 늦습니다. 기간을 다시 골라 주세요.
          </p>
        )}
        {isClamped && (
          <p role="status" className={historyStyles.rangeNotice}>
            조회 기간은 최대 365일입니다. 시작일을 {query.from}로 맞춰 조회했습니다.
          </p>
        )}

        <MovementTable
          movements={isRangeReversed ? [] : data?.content}
          isPending={isPending && !isRangeReversed}
          isError={isError}
          isUpdating={isUpdating}
          emptyMessage={getEmptyMessage(isRangeReversed, hasFilter)}
          sort={params.sort}
          // 기본이 최신순이라 정렬을 풀면 그대로 최신순 => 정렬이 풀리는 대신 오래된순으로 바꿈
          onSortChange={(sort) =>
            updateParams({
              sort: sort ?? (params.sort === MOVEMENT_DEFAULT_SORT ? 'occurredAt,asc' : undefined),
            })
          }
          renderToolbar={() => (
            <div className={styles.toolbar}>
              <div className={styles.toolbarActions}>
                {exportMutation.isError && (
                  <p role="alert" className={styles.toolbarError}>
                    {getMovementExportErrorMessage(exportMutation.error)}
                  </p>
                )}
                <button
                  type="button"
                  className={historyStyles.exportButton}
                  onClick={() => exportMutation.mutate(query)}
                  disabled={
                    isUpdating || isRangeReversed || totalElements === 0 || exportMutation.isPending
                  }
                >
                  <img
                    src={downloadIcon}
                    alt=""
                    width={EXPORT_ICON_SIZE_PX}
                    height={EXPORT_ICON_SIZE_PX}
                  />
                  {exportMutation.isPending ? '내보내는 중' : 'CSV 내보내기'}
                </button>
              </div>
            </div>
          )}
        />

        {/* 왼쪽 총 건수와 기간 | 가운데 페이지 번호 | 오른쪽 개수 선택 */}
        <footer className={styles.footer}>
          <span className={styles.total}>
            총 {totalElements}건 · {query.from} ~ {query.to}
          </span>
          <Pagination
            page={params.page}
            totalPages={isRangeReversed ? 0 : (data?.totalPages ?? 0)}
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
    </div>
  )
}
