import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import plusIcon from '@/shared/assets/icons/line/plus.svg'
import { Button } from '@/shared/ui/button'
import { Pagination } from '@/shared/ui/pagination'
import { Select } from '@/shared/ui/select'
import { vendorDetailQueryOptions, vendorsQueryOptions } from '../../api/vendorQuery'
import { PAGE_SIZE_OPTIONS } from '../../model/constants'
import { toVendorListQuery } from '../../model/toVendorListQuery'
import { useVendorSearchParams } from '../../model/useVendorSearchParams'
import AddVendorModal from '../VendorFormModal/AddVendorModal'
import EditVendorModal from '../VendorFormModal/EditVendorModal'
import VendorActiveModal, { type ActiveAction, type VendorActiveTarget } from '../VendorActiveModal'
import VendorDetailDrawer from '../VendorDetailDrawer/VendorDetailDrawer'
import VendorFilters from '../VendorFilters'
import type { VendorRowAction } from '../VendorRowMenu/VendorRowMenu'
import VendorTable from '../VendorTable'
import VendorTableToolbar from '../VendorTableToolbar'
import * as styles from './VendorsPage.css'

const ADD_ICON_SIZE_PX = 16

type ActiveChange = { action: ActiveAction; code: string }

// 같은 공급사의 두 정보 중 version이 큰 쪽 (하나만 있으면 그것)
function pickNewer(a: VendorActiveTarget | undefined, b: VendorActiveTarget | undefined) {
  if (!a || !b) return a ?? b
  return b.version > a.version ? b : a
}

const PAGE_SIZE_SELECT_OPTIONS = PAGE_SIZE_OPTIONS.map((size) => ({
  value: String(size),
  label: `${size}개씩`,
}))

// 공급사 관리 (PO-04): ADMIN, HQ_MANAGER만 들어옴 (라우트에서 막음) => 화면 안 권한 분기 없음
export default function VendorsPage() {
  const { params, updateParams, resetParams } = useVendorSearchParams()
  // 검색, 필터, 정렬, 페이지는 서버가 처리
  const query = toVendorListQuery(params)
  const { data, isPending, isError, isFetching, isPlaceholderData, refetch } = useQuery(
    vendorsQueryOptions(query),
  )
  const totalElements = data?.totalElements ?? 0
  // 새 목록을 받는 중 => 그동안 선택, 작업, 내보내기, 페이지 이동을 막음
  const isUpdating = isPlaceholderData || isFetching

  // 지금 페이지가 결과 범위를 벗어나면 (마지막 페이지의 마지막 공급사를 비활성으로 바꾼 경우 등) 마지막 페이지로
  const lastPage = Math.max((data?.totalPages ?? 1) - 1, 0)
  // 다시 받는 중에는 기다림 => 캐시된 이전 전체 페이지 수로 맞는 페이지를 잘못 고치지 않게
  const isPageOutOfRange = !!data && !isPlaceholderData && !isFetching && params.page > lastPage
  useEffect(() => {
    // replace => 뒤로 가기를 눌렀을 때 범위 밖 페이지로 돌아가 다시 보정되는 반복을 막음
    if (isPageOutOfRange) updateParams({ page: lastPage }, { replace: true })
  }, [isPageOutOfRange, lastPage, updateParams])

  const [isAddOpen, setIsAddOpen] = useState(false)
  const [detailCode, setDetailCode] = useState<string | null>(null)

  // 수정 모달은 상세(거래 조건 포함)로 채움 => 서랍에서 이미 받아 둔 상세를 그대로 씀
  const [editCode, setEditCode] = useState<string | null>(null)
  const { data: editVendor } = useQuery({
    ...vendorDetailQueryOptions(editCode ?? ''),
    enabled: !!editCode,
  })

  // 활성 변경 모달의 공급사: 목록과 상세 중 더 최신(version이 큰) 쪽 (부품과 같음)
  const [activeChange, setActiveChange] = useState<ActiveChange | null>(null)
  const listActiveChangeVendor = data?.content.find((vendor) => vendor.code === activeChange?.code)
  const { data: detailActiveChangeVendor } = useQuery({
    ...vendorDetailQueryOptions(activeChange?.code ?? ''),
    enabled: !!activeChange,
  })
  const activeChangeVendor = pickNewer(listActiveChangeVendor, detailActiveChangeVendor)

  const handleAction = (action: VendorRowAction, vendor: VendorActiveTarget) => {
    if (action === 'detail') setDetailCode(vendor.code)
    else setActiveChange({ action, code: vendor.code })
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>공급사 관리</h1>
        <Button size="medium" className={styles.addButton} onClick={() => setIsAddOpen(true)}>
          <img src={plusIcon} alt="" width={ADD_ICON_SIZE_PX} height={ADD_ICON_SIZE_PX} />
          공급사 추가
        </Button>
      </header>

      <section className={styles.card}>
        <h2 className={styles.summary}>
          공급사
          <span className={styles.count}>{totalElements}</span>
        </h2>

        <VendorFilters
          params={params}
          onChange={updateParams}
          onReset={resetParams}
          onRefresh={() => refetch()}
          isRefreshing={isFetching}
        />

        <VendorTable
          // 페이지나 조건이 바뀌면 체크한 줄을 비움
          key={JSON.stringify(params)}
          vendors={data?.content}
          isPending={isPending}
          isError={isError}
          isUpdating={isUpdating}
          sort={params.sort}
          onSortChange={(sort) => updateParams({ sort })}
          onAction={handleAction}
          activeCode={detailCode ?? undefined}
          renderToolbar={(selectedVendors) => (
            <VendorTableToolbar
              totalElements={totalElements}
              selectedVendors={selectedVendors}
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

      {isAddOpen && <AddVendorModal onClose={() => setIsAddOpen(false)} />}
      {/* 서랍의 수정, 활성 변경 버튼은 서랍 위에 모달로 뜸 */}
      {detailCode && (
        <VendorDetailDrawer
          code={detailCode}
          onClose={() => setDetailCode(null)}
          onEdit={(vendor) => setEditCode(vendor.code)}
          onActiveAction={handleAction}
        />
      )}
      {editCode && editVendor && (
        <EditVendorModal vendor={editVendor} onClose={() => setEditCode(null)} />
      )}
      {activeChange && activeChangeVendor && (
        <VendorActiveModal
          action={activeChange.action}
          vendor={activeChangeVendor}
          onClose={() => setActiveChange(null)}
        />
      )}
    </div>
  )
}
