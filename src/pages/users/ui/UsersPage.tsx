import { useQuery } from '@tanstack/react-query'
import { Pagination } from '@/shared/ui/pagination'
import { Select } from '@/shared/ui/select'
import { userQueryOptions } from '../api/usersQuery'
import { PAGE_SIZE_OPTIONS } from '../model/constants'
import { useUserSearchParams } from '../model/useUserSearchParams'
import UserFilters from './UserFilters'
import UserTable from './UserTable'
import type { UserRowAction } from './UserRowMenu'
import type { AdminUserSummary } from '../model/types'
import * as styles from './UsersPage.css'

const PAGE_SIZE_SELECT_OPTIONS = PAGE_SIZE_OPTIONS.map((size) => ({
  value: String(size),
  label: `${size}개씩`,
}))

export default function UsersPage() {
  const { params, updateParams, resetParams } = useUserSearchParams()
  const { data, isPending, isError, isFetching, refetch } = useQuery(userQueryOptions(params))
  const totalElements = data?.totalElements ?? 0

  // 행 메뉴에서 고른 동작
  // TODO: detail => 상세 Drawer, suspend/activate/resetPassword => 확인 모달 + API (다음 단계)
  const handleRowAction = (action: UserRowAction, user: AdminUserSummary) => {
    console.info(action, user.employeeNumber)
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>사용자 관리</h1>
      </header>

      <section className={styles.card}>
        <UserFilters
          params={params}
          onChange={updateParams}
          onReset={resetParams}
          onRefresh={() => refetch()}
          isRefreshing={isFetching}
        />

        <h2 className={styles.summary}>
          사용자
          <span className={styles.count}>{totalElements}</span>
        </h2>

        <UserTable
          // 페이지나 조건이 바뀌면 체크한 줄을 비움
          key={JSON.stringify(params)}
          users={data?.content}
          isPending={isPending}
          isError={isError}
          sort={params.sort}
          onSortChange={(sort) => updateParams({ sort })}
          onAction={handleRowAction}
        />

        {/* 왼쪽 총 건수 | 가운데 페이지 번호 | 오른쪽 개수 선택 */}
        <footer className={styles.footer}>
          <span className={styles.total}>총 {totalElements}건</span>
          <Pagination
            page={params.page}
            totalPages={data?.totalPages ?? 0}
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
    </div>
  )
}
