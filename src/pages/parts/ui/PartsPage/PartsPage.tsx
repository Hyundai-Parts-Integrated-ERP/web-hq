import { useQuery } from '@tanstack/react-query'
import { useAtomValue } from 'jotai'
import { useEffect, useState } from 'react'
import { userAtom } from '@/entities/session'
import plusIcon from '@/shared/assets/icons/line/plus.svg'
import { Button } from '@/shared/ui/button'
import { Pagination } from '@/shared/ui/pagination'
import { Select } from '@/shared/ui/select'
import { partDetailQueryOptions, partsQueryOptions } from '../../api/partsQuery'
import { PAGE_SIZE_OPTIONS } from '../../model/constants'
import { canManageParts } from '../../model/permission'
import type { Part } from '../../model/types'
import { toPartListQuery } from '../../model/toPartListQuery'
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

// 같은 부품의 두 정보 중 version이 큰 쪽 (하나만 있으면 그것)
function pickNewer(a: Part | undefined, b: Part | undefined) {
  if (!a || !b) return a ?? b
  return b.version > a.version ? b : a
}

const PAGE_SIZE_SELECT_OPTIONS = PAGE_SIZE_OPTIONS.map((size) => ({
  value: String(size),
  label: `${size}개씩`,
}))

export default function PartsPage() {
  const user = useAtomValue(userAtom)
  // 지점 직원은 조회만 (기획 IM-01 권한 요약)
  const canManage = canManageParts(user?.role)

  const { params, updateParams, resetParams } = usePartSearchParams()
  // 검색, 필터, 정렬, 페이지는 서버가 처리
  const query = toPartListQuery(params)
  const { data, isPending, isError, isFetching, isPlaceholderData, refetch } = useQuery(
    partsQueryOptions(query),
  )
  const totalElements = data?.totalElements ?? 0
  // 새 목록을 받는 중 => 그동안 선택, 작업, 내보내기, 페이지 이동을 막음
  // - 조건을 바꾼 뒤: 새 목록이 오기 전까지 이전 목록이 보임 (isPlaceholderData)
  // - 새로고침, 저장 후 다시 받기: 같은 조건이라도 받는 동안은 지금 목록이 곧 바뀜 (isFetching)
  const isUpdating = isPlaceholderData || isFetching

  // 지금 페이지가 결과 범위를 벗어나면 (마지막 페이지의 마지막 부품을 비활성으로 바꾼 경우 등) 마지막 페이지로
  const lastPage = Math.max((data?.totalPages ?? 1) - 1, 0)
  // 다시 받는 중에는 기다림 => 캐시된 이전 전체 페이지 수로 맞는 페이지를 잘못 고치지 않게
  const isPageOutOfRange = !!data && !isPlaceholderData && !isFetching && params.page > lastPage
  useEffect(() => {
    // replace => 뒤로 가기를 눌렀을 때 범위 밖 페이지로 돌아가 다시 보정되는 반복을 막음
    if (isPageOutOfRange) updateParams({ page: lastPage }, { replace: true })
  }, [isPageOutOfRange, lastPage, updateParams])

  const [isAddOpen, setIsAddOpen] = useState(false)
  // 상세 서랍을 열어 둔 부품
  const [detailSku, setDetailSku] = useState<string | null>(null)

  // 활성 변경 모달의 부품: 목록과 상세 중 더 최신(version이 큰) 쪽
  // - 목록에 없으면 상세 => 서랍에서 비활성으로 바꾼 뒤 필터 때문에 목록에서 빠져도 다시 활성 모달이 열림
  // - 상세가 더 최신이면 상세 => 다른 사람이 바꾼 상태를 서랍에서 보고 연 경우 오래된 목록 값으로 판단하지 않음
  // 서랍이 이미 상세를 받아 둔 경우가 많아 보통은 다시 요청하지 않음
  const [activeChange, setActiveChange] = useState<ActiveChange | null>(null)
  const listActiveChangePart = data?.content.find((part) => part.sku === activeChange?.sku)
  const { data: detailActiveChangePart } = useQuery({
    ...partDetailQueryOptions(activeChange?.sku ?? ''),
    enabled: !!activeChange,
  })
  const activeChangePart = pickNewer(listActiveChangePart, detailActiveChangePart)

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
        <h2 className={styles.summary}>
          부품
          <span className={styles.count}>{totalElements}</span>
        </h2>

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
          parts={data?.content}
          isPending={isPending}
          isError={isError}
          isUpdating={isUpdating}
          sort={params.sort}
          onSortChange={(sort) => updateParams({ sort })}
          onAction={handleAction}
          canManage={canManage}
          activeSku={detailSku ?? undefined}
          renderToolbar={(selectedParts) => (
            <PartTableToolbar
              totalElements={totalElements}
              selectedParts={selectedParts}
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
