import { useEffect, useState } from 'react'
import plusIcon from '@/shared/assets/icons/line/plus.svg'
import { Button } from '@/shared/ui/button'
import AddUserModal from '../AddUserModal/AddUserModal'
import ResetPasswordModal, { type ResetPasswordTarget } from '../ResetPasswordModal'
import UserStatusModal, { type StatusAction } from '../UserStatusModal'
import { useQuery } from '@tanstack/react-query'
import { Pagination } from '@/shared/ui/pagination'
import { Select } from '@/shared/ui/select'
import { userDetailQueryOptions, userQueryOptions } from '../../api/usersQuery'
import { PAGE_SIZE_OPTIONS } from '../../model/constants'
import { useUserSearchParams } from '../../model/useUserSearchParams'
import UserFilters from '../UserFilters'
import UserTable from '../UserTable'
import UserTableToolbar from '../UserTableToolbar'
import UserDetailDrawer from '../UserDetailDrawer/UserDetailDrawer'
import type { UserRowAction } from '../UserRowMenu/UserRowMenu'
import type { AdminUserSummary } from '../../model/types'
import * as styles from './UsersPage.css'

const ADD_ICON_SIZE_PX = 16

type StatusChange = { action: StatusAction; employeeNumber: string }

const PAGE_SIZE_SELECT_OPTIONS = PAGE_SIZE_OPTIONS.map((size) => ({
  value: String(size),
  label: `${size}개씩`,
}))

export default function UsersPage() {
  const { params, updateParams, resetParams } = useUserSearchParams()
  const { data, isPending, isError, isFetching, isPlaceholderData, refetch } = useQuery(
    userQueryOptions(params),
  )
  const totalElements = data?.totalElements ?? 0
  // 조건을 바꾼 뒤 새 목록이 오기 전까지는 이전 목록이 보임 => 그동안 선택, 작업, 내보내기, 페이지 이동을 막음
  const isUpdating = isPlaceholderData

  // 지금 페이지가 결과 범위를 벗어나면 (마지막 페이지의 마지막 사용자를 정지한 경우 등) 마지막 페이지로
  const lastPage = Math.max((data?.totalPages ?? 1) - 1, 0)
  // 다시 받는 중에는 기다림 => 캐시된 이전 전체 페이지 수로 맞는 페이지를 잘못 고치지 않게
  const isPageOutOfRange = !!data && !isPlaceholderData && !isFetching && params.page > lastPage
  useEffect(() => {
    // replace => 뒤로 가기를 눌렀을 때 범위 밖 페이지로 돌아가 다시 보정되는 반복을 막음
    if (isPageOutOfRange) updateParams({ page: lastPage }, { replace: true })
  }, [isPageOutOfRange, lastPage, updateParams])

  const [statusChange, setStatusChange] = useState<StatusChange | null>(null)
  // 모달에 보여줄 사용자는 지금 목록에서 먼저 찾음 => 목록이 새로 고쳐지면 최신 정보가 보임
  const listStatusChangeUser = data?.content.find(
    (user) => user.employeeNumber === statusChange?.employeeNumber,
  )
  // 목록에 없으면 상세에서 찾음 => 서랍에서 정지한 뒤 필터 때문에 목록에서 빠져도 정지 해제 모달이 열림
  // 서랍이 이미 상세를 받아 둬서 보통은 다시 요청하지 않음
  const { data: detailStatusChangeUser } = useQuery({
    ...userDetailQueryOptions(statusChange?.employeeNumber ?? ''),
    enabled: !!statusChange && !listStatusChangeUser,
  })
  const statusChangeUser = listStatusChangeUser ?? detailStatusChangeUser

  const [isAddOpen, setIsAddOpen] = useState(false)

  // 행 메뉴에서 고른 동작
  const [resetTarget, setResetTarget] = useState<ResetPasswordTarget | null>(null)

  // 상세 서랍을 열어 둔 사용자
  const [detailEmployeeNumber, setDetailEmployeeNumber] = useState<string | null>(null)

  const handleRowAction = (action: UserRowAction, user: AdminUserSummary) => {
    if (action === 'detail') {
      setDetailEmployeeNumber(user.employeeNumber)
    }
    if (action === 'suspend' || action === 'activate') {
      setStatusChange({ action, employeeNumber: user.employeeNumber })
    }
    if (action === 'resetPassword') {
      setResetTarget({ employeeNumber: user.employeeNumber, name: user.name })
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>사용자 관리</h1>
        <Button size="medium" className={styles.addButton} onClick={() => setIsAddOpen(true)}>
          <img src={plusIcon} alt="" width={ADD_ICON_SIZE_PX} height={ADD_ICON_SIZE_PX} />
          사용자 추가
        </Button>
      </header>

      <section className={styles.card}>
        <h2 className={styles.summary}>
          사용자
          <span className={styles.count}>{totalElements}</span>
        </h2>

        <UserFilters
          params={params}
          onChange={updateParams}
          onReset={resetParams}
          onRefresh={() => refetch()}
          isRefreshing={isFetching}
        />

        <UserTable
          // 페이지나 조건이 바뀌면 체크한 줄을 비움
          key={JSON.stringify(params)}
          users={data?.content}
          isPending={isPending}
          isError={isError}
          isUpdating={isUpdating}
          sort={params.sort}
          onSortChange={(sort) => updateParams({ sort })}
          onAction={handleRowAction}
          activeEmployeeNumber={detailEmployeeNumber ?? undefined}
          renderToolbar={(selectedUsers) => (
            <UserTableToolbar
              totalElements={totalElements}
              selectedUsers={selectedUsers}
              params={params}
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
      {statusChange && statusChangeUser && (
        <UserStatusModal
          action={statusChange.action}
          user={statusChangeUser}
          onClose={() => setStatusChange(null)}
        />
      )}
      {isAddOpen && <AddUserModal onClose={() => setIsAddOpen(false)} />}
      {/* 서랍의 계정 관리 버튼도 행 메뉴와 같은 모달을 사용 => 모달이 서랍 위에 뜸 */}
      {detailEmployeeNumber && (
        <UserDetailDrawer
          employeeNumber={detailEmployeeNumber}
          onClose={() => setDetailEmployeeNumber(null)}
          onAccountAction={handleRowAction}
        />
      )}
      {resetTarget && (
        <ResetPasswordModal user={resetTarget} onClose={() => setResetTarget(null)} />
      )}
    </div>
  )
}
