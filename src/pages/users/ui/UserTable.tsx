// 사용자 표: 칸 정의만 하고 그리기, 정렬, 체크 선택은 공통 DataTable이 담당
import type { ReactNode } from 'react'
import { ROLE_LABEL } from '@/entities/session'
import { formatDate } from '@/shared/lib'
import { Badge } from '@/shared/ui/badge'
import { createDataTableColumnHelper, DataTable } from '@/shared/ui/data-table'
import { ROLE_TONE, STATUS_LABEL, STATUS_TONE } from '../model/constants'
import type { AdminUserSummary } from '../model/types'
import UserRowMenu, { type UserRowAction } from './UserRowMenu/UserRowMenu'
import * as styles from './UsersPage/UsersPage.css'

const EMPTY_TEXT = '-'

const column = createDataTableColumnHelper<AdminUserSummary>()

// 칸 정의는 컴포넌트 밖에서 한 번만 만듦 (렌더링마다 새로 만들면 표가 칸을 다시 계산)
// 칸 id는 서버 정렬 항목 이름과 같음 => 정렬하면 그대로 sort=name,asc로 보냄
// 서버가 정렬을 지원하지 않는 칸(직급, 소속)은 enableSorting: false => 버튼 없이 제목만
const COLUMNS = column.columns([
  column.accessor('employeeNumber', { header: '사번' }),
  column.accessor('name', { header: '이름' }),
  column.accessor('position', {
    header: '직급',
    enableSorting: false,
    cell: ({ getValue }) => getValue() ?? EMPTY_TEXT,
  }),
  column.accessor('tenancyName', {
    header: '소속',
    enableSorting: false,
    // 좁은 화면에서 긴 지점명이 ...으로 잘리면 마우스를 올려 전체 이름 확인
    cell: ({ getValue }) => <span title={getValue()}>{getValue()}</span>,
  }),
  column.accessor('role', {
    header: '역할',
    cell: ({ getValue }) => <Badge tone={ROLE_TONE[getValue()]}>{ROLE_LABEL[getValue()]}</Badge>,
  }),
  column.accessor('status', {
    header: '상태',
    cell: ({ getValue }) => (
      <Badge tone={STATUS_TONE[getValue()]}>{STATUS_LABEL[getValue()]}</Badge>
    ),
  }),
  column.accessor('createdAt', {
    header: '가입일',
    cell: ({ getValue }) => formatDate(getValue()),
  }),
])

type Props = {
  users: AdminUserSummary[] | undefined
  isPending: boolean
  isError: boolean
  isUpdating: boolean // 새 목록을 받는 중 => 선택, 행 메뉴 막음
  sort: string
  onSortChange: (sort: string | undefined) => void // undefined면 주소에서 sort를 지워 기본 정렬
  onAction: (action: UserRowAction, user: AdminUserSummary) => void
  renderToolbar?: (selectedUsers: AdminUserSummary[]) => ReactNode // 표 위 줄 (건수, 내보내기)
  activeEmployeeNumber?: string // 상세를 열어 둔 사용자
}

// 체크한 줄은 부모가 key를 바꾸면(페이지, 조건 변경) 자동으로 비워짐
export default function UserTable({
  users,
  isPending,
  isError,
  isUpdating,
  sort,
  onSortChange,
  onAction,
  renderToolbar,
  activeEmployeeNumber,
}: Props) {
  return (
    // 감싸는 틀 없이 내보내기 줄, 표가 카드 격자에 바로 놓임 (내보내기를 필터 줄 오른쪽에 두기 위해)
    <div className={styles.tableArea}>
      <DataTable
        columns={COLUMNS}
        data={users}
        getRowId={(user) => user.employeeNumber}
        getRowLabel={(user) => user.name}
        isPending={isPending}
        isError={isError}
        isUpdating={isUpdating}
        emptyMessage="조건에 맞는 사용자가 없습니다."
        sort={sort}
        onSortChange={onSortChange}
        enableRowSelection
        renderRowActions={(user) => (
          <UserRowMenu user={user} onAction={onAction} disabled={isUpdating} />
        )}
        renderToolbar={renderToolbar}
        // 줄 클릭 시 상세 서랍을 엶 (행 메뉴의 상세와 같은 동작)
        onRowClick={(user) => onAction('detail', user)}
        activeRowId={activeEmployeeNumber}
      />
    </div>
  )
}
