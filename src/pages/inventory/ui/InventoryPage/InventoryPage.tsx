import { useQuery } from '@tanstack/react-query'
import { useAtomValue } from 'jotai'
import { useEffect, useState } from 'react'
import { userAtom } from '@/entities/session'
import { warehousesQueryOptions } from '@/entities/warehouse'
import { Button } from '@/shared/ui/button'
import { Pagination } from '@/shared/ui/pagination'
import { Select } from '@/shared/ui/select'
import { stocksQueryOptions } from '../../api/inventoryQuery'
import { PAGE_SIZE_OPTIONS } from '../../model/constants'
import { canManageStock } from '../../model/permission'
import { getStockRowId } from '../../model/stockRowId'
import { toStockListQuery } from '../../model/toStockListQuery'
import type { Stock } from '../../model/types'
import { useStockSearchParams } from '../../model/useStockSearchParams'
import AdjustStockModal, { type AdjustTarget } from '../AdjustStockModal/AdjustStockModal'
import StockDetailDrawer from '../StockDetailDrawer/StockDetailDrawer'
import StockFilters from '../StockFilters'
import RecentAdjustmentLink from '../RecentAdjustmentLink'
import StockStatusTabs from '../StockStatusTabs'
import StockTable from '../StockTable'
import StockTableToolbar from '../StockTableToolbar'
import ThresholdModal, { type ThresholdTarget } from '../ThresholdModal'
import * as styles from './InventoryPage.css'

const PAGE_SIZE_SELECT_OPTIONS = PAGE_SIZE_OPTIONS.map((size) => ({
  value: String(size),
  label: `${size}개씩`,
}))

// 재고 현황 (기획 IV-01): 본사, 지점 공용
// - 본사: 전체 창고, 지점: 자기 지점 창고만 (서버가 소속으로 거름)
// - 재고 조정, 안전재고 설정은 ADMIN, HQ_MANAGER만
export default function InventoryPage() {
  const user = useAtomValue(userAtom)
  const canManage = canManageStock(user?.role)
  const branchWarehouse =
    user?.tenancyType === 'BRANCH' ? { code: user.tenancyCode, name: user.tenancyName } : undefined

  const { params, updateParams, resetParams } = useStockSearchParams()
  // 검색, 필터, 정렬, 페이지는 서버가 처리
  const query = toStockListQuery(params)
  const { data, isPending, isError, isFetching, isPlaceholderData, refetch } = useQuery(
    stocksQueryOptions(query),
  )
  const totalElements = data?.totalElements ?? 0
  // 조건이 바뀌어 새 목록을 받는 중 => 그동안 선택, 상세 열기, 내보내기, 페이지 이동을 막음
  // 같은 조건을 다시 받는 중(저장 후, 창 복귀 등)은 표가 그대로라 막지 않음 => 버튼이 회색으로 깜빡이지 않게
  const isUpdating = isPlaceholderData

  // 지금 페이지가 결과 범위를 벗어나면 (조정 후 상태 필터에서 빠진 경우 등) 마지막 페이지로
  const lastPage = Math.max((data?.totalPages ?? 1) - 1, 0)
  // 다시 받는 중에는 기다림 => 캐시된 이전 전체 페이지 수로 맞는 페이지를 잘못 고치지 않게
  const isPageOutOfRange = !!data && !isPlaceholderData && !isFetching && params.page > lastPage
  useEffect(() => {
    // replace => 뒤로 가기를 눌렀을 때 범위 밖 페이지로 돌아가 다시 보정되는 반복을 막음
    if (isPageOutOfRange) updateParams({ page: lastPage }, { replace: true })
  }, [isPageOutOfRange, lastPage, updateParams])

  // 상세 서랍을 열어 둔 줄 (서랍은 부품 단위, 표 강조는 누른 줄)
  const [detailStock, setDetailStock] = useState<Stock | null>(null)
  // 재고 조정 모달: 상단 버튼은 빈 모달, 서랍에서 열면 부품, 창고를 미리 채움 (기획 IV-02)
  const [adjustTarget, setAdjustTarget] = useState<AdjustTarget | null>(null)

  // 체크한 줄: 표는 조건이 바뀌면 체크를 비움 => 그때 받은 조건과 같을 때만 씀
  const paramsKey = JSON.stringify(params)
  const [selection, setSelection] = useState<{ key: string; stocks: Stock[] }>({
    key: paramsKey,
    stocks: [],
  })
  const selectedStocks = selection.key === paramsKey ? selection.stocks : []

  // 조정할 수 있는 창고 (비활성 창고는 서버가 막음, 조정 모달과 같은 목록이라 다시 받지 않음)
  const { data: activeWarehouses = [] } = useQuery({
    ...warehousesQueryOptions({ active: true }),
    enabled: canManage,
  })

  // QA 의견: 한 줄을 체크하고 누르면 그 부품, 창고로 고정해서 엶
  // 두 줄 이상, 없음, 비활성 부품이나 창고는 지금처럼 빈 모달 => 조정은 한 번에 부품 하나, 창고 하나
  const handleAdjustClick = () => {
    const [stock] = selectedStocks
    const canFix =
      selectedStocks.length === 1 &&
      stock.itemActive === true &&
      activeWarehouses.some((warehouse) => warehouse.code === stock.warehouseCode)
    setAdjustTarget(
      canFix
        ? {
            item: { sku: stock.sku, name: stock.itemName ?? stock.sku, unit: stock.unit ?? '' },
            warehouseCode: stock.warehouseCode,
            warehouseName: stock.warehouseName,
            isFixed: true,
          }
        : {},
    )
  }
  const [thresholdTarget, setThresholdTarget] = useState<ThresholdTarget | null>(null)

  const hasFilter = !!(params.keyword || params.warehouseCode || params.status)

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        {/* 제목 아래 작은 링크: 최근 7일 조정 N건 > */}
        <div className={styles.titleGroup}>
          <h1 className={styles.title}>재고 현황</h1>
          <RecentAdjustmentLink />
        </div>
        {canManage && (
          // 아이콘 모음에 연필 아이콘이 없어 글자만 (Figma는 연필 + 글자)
          <Button size="medium" onClick={handleAdjustClick}>
            재고 조정
          </Button>
        )}
      </header>

      <section className={styles.card}>
        {/* 첫 줄: 상태 탭 (숫자는 지금 검색어, 창고 조건 기준) */}
        <StockStatusTabs
          query={query}
          status={params.status}
          onStatusChange={(status) => updateParams({ status })}
        />

        <StockFilters
          params={params}
          onChange={updateParams}
          onReset={resetParams}
          onRefresh={() => refetch()}
          isRefreshing={isFetching && !isPlaceholderData} // 새로고침 버튼을 누른 경우만
          branchWarehouse={branchWarehouse}
        />

        <StockTable
          // 페이지나 조건이 바뀌면 체크한 줄을 비움
          key={paramsKey}
          stocks={data?.content}
          isPending={isPending}
          isError={isError}
          isUpdating={isUpdating}
          // 기획: 검색 결과 0건이면 "검색 결과가 없습니다" + 필터 초기화 (초기화는 필터 줄에 있음)
          emptyMessage={
            hasFilter
              ? '검색 결과가 없습니다. 조건을 바꾸거나 초기화해 주세요.'
              : '재고가 없습니다.'
          }
          sort={params.sort}
          onSortChange={(sort) => updateParams({ sort })}
          onOpenDetail={setDetailStock}
          activeRowId={detailStock ? getStockRowId(detailStock) : undefined}
          onSelectionChange={(stocks) => setSelection({ key: paramsKey, stocks })}
          renderToolbar={(selectedStocks) => (
            <StockTableToolbar
              totalElements={totalElements}
              selectedStocks={selectedStocks}
              query={query}
              isUpdating={isUpdating}
            />
          )}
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

      {/* 조정, 안전재고 모달은 서랍 위에 겹쳐 뜸 */}
      {detailStock && (
        <StockDetailDrawer
          sku={detailStock.sku}
          canManage={canManage}
          onClose={() => setDetailStock(null)}
          onAdjust={setAdjustTarget}
          onEditThreshold={setThresholdTarget}
        />
      )}
      {adjustTarget && (
        <AdjustStockModal target={adjustTarget} onClose={() => setAdjustTarget(null)} />
      )}
      {thresholdTarget && (
        <ThresholdModal target={thresholdTarget} onClose={() => setThresholdTarget(null)} />
      )}
    </div>
  )
}
