import { useQuery } from '@tanstack/react-query'
import { useAtomValue } from 'jotai'
import { useEffect, useState } from 'react'
import { userAtom } from '@/entities/session'
import plusIcon from '@/shared/assets/icons/line/plus.svg'
import { Button } from '@/shared/ui/button'
import { Pagination } from '@/shared/ui/pagination'
import { Select } from '@/shared/ui/select'
import { allPartsQueryOptions } from '../../api/partsQuery'
import { PAGE_SIZE_OPTIONS } from '../../model/constants'
import { filterParts } from '../../model/filterParts'
import { canManageParts } from '../../model/permission'
import type { Part } from '../../model/types'
import { usePartSearchParams } from '../../model/usePartSearchParams'
import AddPartModal from '../AddPartModal/AddPartModal'
import PartActiveModal, { type ActiveAction } from '../PartActiveModal'
import PartDetailDrawer from '../PartDetailDrawer/PartDetailDrawer'
import PartFilters from '../PartFilters'
import type { PartRowAction } from '../PartRowMenu/PartRowMenu'
import PartTable from '../PartTable'
import PartTableToolbar from '../PartTableToolbar'
import * as styles from './PartsPage.css'

const ADD_ICON_SIZE_PX = 16

type ActiveChange = { action: ActiveAction; sku: string }

const PAGE_SIZE_SELECT_OPTIONS = PAGE_SIZE_OPTIONS.map((size) => ({
  value: String(size),
  label: `${size}개씩`,
}))

export default function PartsPage() {
  const user = useAtomValue(userAtom)
  // 지점 직원은 조회만 (기획 IM-01 권한 요약)
  const canManage = canManageParts(user?.role)

  const { params, updateParams, resetParams } = usePartSearchParams()
  // 목록 API에 검색, 필터가 없어서 전체를 한 번 받은 뒤 조건은 화면에서 계산 => 조건을 바꿔도 다시 요청하지 않음
  const { data: allParts, isPending, isError, isFetching, refetch } = useQuery(allPartsQueryOptions)
  const { content, filtered, totalElements, totalPages } = filterParts(allParts ?? [], params)

  // 지금 페이지가 결과 범위를 벗어나면 (마지막 페이지의 마지막 부품을 비활성으로 바꾼 경우 등) 마지막 페이지로
  const lastPage = Math.max(totalPages - 1, 0)
  const isPageOutOfRange = !!allParts && params.page > lastPage
  useEffect(() => {
    // replace => 뒤로 가기를 눌렀을 때 범위 밖 페이지로 돌아가 다시 보정되는 반복을 막음
    if (isPageOutOfRange) updateParams({ page: lastPage }, { replace: true })
  }, [isPageOutOfRange, lastPage, updateParams])

  const [isAddOpen, setIsAddOpen] = useState(false)
  // 상세 서랍을 열어 둔 부품
  const [detailSku, setDetailSku] = useState<string | null>(null)

  // 활성 변경 모달: 부품은 전체 목록에서 찾음 => 목록이 새로 고쳐지면 최신 정보(version)가 보임
  // 전체를 받아 두므로 필터 때문에 화면에서 빠진 부품도 찾을 수 있음
  const [activeChange, setActiveChange] = useState<ActiveChange | null>(null)
  const activeChangePart = allParts?.find((part) => part.sku === activeChange?.sku)

  const handleAction = (action: PartRowAction, part: Part) => {
    if (action === 'detail') setDetailSku(part.sku)
    else setActiveChange({ action, sku: part.sku })
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{canManage ? '부품 마스터' : '부품 조회'}</h1>
        {canManage && (
          <Button size="medium" className={styles.addButton} onClick={() => setIsAddOpen(true)}>
            <img src={plusIcon} alt="" width={ADD_ICON_SIZE_PX} height={ADD_ICON_SIZE_PX} />
            부품 추가
          </Button>
        )}
      </header>

      <section className={styles.card}>
        <PartFilters
          params={params}
          onChange={updateParams}
          onReset={resetParams}
          onRefresh={() => refetch()}
          isRefreshing={isFetching}
        />

        <PartTable
          // 페이지나 조건이 바뀌면 체크한 줄을 비움
          key={JSON.stringify(params)}
          parts={allParts ? content : undefined}
          isPending={isPending}
          isError={isError}
          sort={params.sort}
          onSortChange={(sort) => updateParams({ sort })}
          onAction={handleAction}
          canManage={canManage}
          activeSku={detailSku ?? undefined}
          renderToolbar={(selectedParts) => (
            <PartTableToolbar filteredParts={filtered} selectedParts={selectedParts} />
          )}
        />

        {/* 왼쪽 총 건수 | 가운데 페이지 번호 | 오른쪽 개수 선택 */}
        <footer className={styles.footer}>
          <span className={styles.total}>총 {totalElements}건</span>
          <Pagination
            page={params.page}
            totalPages={totalPages}
            onPageChange={(page) => updateParams({ page })}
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
      {isAddOpen && <AddPartModal onClose={() => setIsAddOpen(false)} />}
      {/* 서랍의 활성 변경 버튼도 행 메뉴와 같은 모달을 사용 => 모달이 서랍 위에 뜸 */}
      {detailSku && (
        <PartDetailDrawer
          sku={detailSku}
          canManage={canManage}
          onClose={() => setDetailSku(null)}
          onActiveAction={handleAction}
        />
      )}
      {activeChange && activeChangePart && (
        <PartActiveModal
          action={activeChange.action}
          part={activeChangePart}
          onClose={() => setActiveChange(null)}
        />
      )}
    </div>
  )
}
