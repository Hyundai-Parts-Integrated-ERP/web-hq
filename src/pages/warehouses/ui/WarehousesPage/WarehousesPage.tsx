import { useQuery } from '@tanstack/react-query'
import { useAtomValue } from 'jotai'
import { useEffect, useState } from 'react'
import { userAtom } from '@/entities/session'
import plusIcon from '@/shared/assets/icons/line/plus.svg'
import { Button } from '@/shared/ui/button'
import { Pagination } from '@/shared/ui/pagination'
import { Select } from '@/shared/ui/select'
import { warehouseQueryOptions } from '../../api/warehouseQuery'
import { PAGE_SIZE_OPTIONS } from '../../model/constants'
import { canManageWarehouses } from '../../model/permission'
import type { Warehouse } from '../../model/types'
import { useWarehouseSearchParams } from '../../model/useWarehouseSearchParams'
import { countBranchesBySupply, toWarehousePage } from '../../model/warehouseList'
import WarehouseActiveModal, { type ActiveAction } from '../WarehouseActiveModal'
import WarehouseFilters from '../WarehouseFilters'
import AddWarehouseModal from '../WarehouseFormModal/AddWarehouseModal'
import EditWarehouseModal from '../WarehouseFormModal/EditWarehouseModal'
import type { WarehouseRowAction } from '../WarehouseRowMenu/WarehouseRowMenu'
import WarehouseTable from '../WarehouseTable'
import * as styles from './WarehousesPage.css'

const ADD_ICON_SIZE_PX = 16
const EMPTY_WAREHOUSES: Warehouse[] = []

type ActiveChange = { action: ActiveAction; code: string }

const PAGE_SIZE_SELECT_OPTIONS = PAGE_SIZE_OPTIONS.map((size) => ({
  value: String(size),
  label: `${size}개씩`,
}))

// 창고·지점 관리 (WH-01): 권역 창고와 지점을 한 표에서 관리
export default function WarehousesPage() {
  const user = useAtomValue(userAtom)
  // 등록, 수정, 비활성은 ADMIN, HQ_MANAGER만 (나머지는 조회만)
  const canManage = canManageWarehouses(user?.role)

  const { params, updateParams, resetParams } = useWarehouseSearchParams()
  // 서버는 전체를 한 번에 줌 => 검색, 필터, 정렬, 페이지는 화면에서
  const { data, isPending, isError, isFetching, refetch } = useQuery(warehouseQueryOptions())
  const warehouses = data ?? EMPTY_WAREHOUSES
  const { content, totalElements, totalPages } = toWarehousePage(warehouses, params)

  // 담당 창고 이름, 담당 지점 수는 거르기 전 전체 목록으로 계산
  const hqWarehouses = warehouses.filter((warehouse) => warehouse.type === 'HQ')
  const lookup = {
    nameByCode: new Map(warehouses.map((warehouse) => [warehouse.code, warehouse.name])),
    branchCountBySupply: countBranchesBySupply(warehouses),
  }

  // 지금 페이지가 결과 범위를 벗어나면 (마지막 페이지의 마지막 창고를 비활성으로 바꾼 경우 등) 마지막 페이지로
  const lastPage = Math.max(totalPages - 1, 0)
  // 다시 받는 중에는 기다림 => 받기 전 목록으로 센 페이지 수로 맞는 페이지를 잘못 고치지 않게
  const isPageOutOfRange = !!data && !isFetching && params.page > lastPage
  useEffect(() => {
    // replace => 뒤로 가기를 눌렀을 때 범위 밖 페이지로 돌아가 다시 보정되는 반복을 막음
    if (isPageOutOfRange) updateParams({ page: lastPage }, { replace: true })
  }, [isPageOutOfRange, lastPage, updateParams])

  const [isAddOpen, setIsAddOpen] = useState(false)
  // 수정, 활성 변경 대상은 코드만 기억하고 창고는 목록에서 찾음
  // => 409 뒤 목록을 다시 받으면 모달이 새 version, 새 상태를 바로 씀
  const [editCode, setEditCode] = useState<string | null>(null)
  const [activeChange, setActiveChange] = useState<ActiveChange | null>(null)
  const findWarehouse = (code: string | null | undefined) =>
    code ? warehouses.find((warehouse) => warehouse.code === code) : undefined
  const editWarehouse = findWarehouse(editCode)
  const activeChangeWarehouse = findWarehouse(activeChange?.code)

  const handleAction = (action: WarehouseRowAction, warehouse: Warehouse) => {
    if (action === 'edit') setEditCode(warehouse.code)
    else setActiveChange({ action, code: warehouse.code })
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>창고·지점 관리</h1>
        {canManage && (
          <Button size="medium" className={styles.addButton} onClick={() => setIsAddOpen(true)}>
            <img src={plusIcon} alt="" width={ADD_ICON_SIZE_PX} height={ADD_ICON_SIZE_PX} />
            창고 추가
          </Button>
        )}
      </header>

      <section className={styles.card}>
        <h2 className={styles.summary}>
          창고
          <span className={styles.count}>{totalElements}</span>
        </h2>

        <WarehouseFilters
          params={params}
          hqWarehouses={hqWarehouses}
          onChange={updateParams}
          onReset={resetParams}
          onRefresh={() => refetch()}
          isRefreshing={isFetching}
        />

        <WarehouseTable
          warehouses={data && content}
          lookup={lookup}
          isPending={isPending}
          isError={isError}
          isUpdating={isFetching}
          sort={params.sort}
          onSortChange={(sort) => updateParams({ sort })}
          onAction={handleAction}
          canManage={canManage}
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

      {isAddOpen && (
        <AddWarehouseModal
          // 새 지점은 활성 권역 창고에만 연결
          hqWarehouses={hqWarehouses.filter((warehouse) => warehouse.active)}
          warehouseCodes={warehouses.map((warehouse) => warehouse.code)}
          onClose={() => setIsAddOpen(false)}
        />
      )}
      {editWarehouse && (
        <EditWarehouseModal
          warehouse={editWarehouse}
          supplyWarehouseName={findWarehouse(editWarehouse.supplyWarehouseCode)?.name}
          onClose={() => setEditCode(null)}
        />
      )}
      {activeChange && activeChangeWarehouse && (
        <WarehouseActiveModal
          action={activeChange.action}
          warehouse={activeChangeWarehouse}
          onClose={() => setActiveChange(null)}
        />
      )}
    </div>
  )
}
