// 칸 순서와 폭
import { useState } from 'react'
import { useAtomValue } from 'jotai'
import { getNextSort, parseSort, type SortableField } from '@/pages/users/model/sort.ts'
import type { AdminUserSummary } from '@/pages/users/model/types.ts'
import { ROLE_TONE, STATUS_LABEL, STATUS_TONE } from '@/pages/users/model/constants.ts'
import { ROLE_LABEL, userAtom } from '@/entities/session'
import { formatDate } from '@/shared/lib'
import { Badge } from '@/shared/ui/badge'
import { Checkbox } from '@/shared/ui/checkbox'
import { Table, TableCell, TableHeaderCell, TableMessageRow, TableRow } from '@/shared/ui/table'
import UserRowMenu, { type UserRowAction } from './UserRowMenu'

// 폭이 없는 칸(이름)이 남는 공간을 차지 => 창 폭이 바뀌어도 표가 카드 폭에 맞춰짐
const COLUMNS: { field: SortableField; label: string; width?: number }[] = [
  { field: 'employeeNumber', label: '사번', width: 88 },
  { field: 'name', label: '이름' },
  { field: 'position', label: '직급', width: 72 },
  { field: 'tenancyName', label: '소속', width: 124 },
  { field: 'role', label: '역할', width: 112 },
  { field: 'status', label: '상태', width: 88 },
  { field: 'createdAt', label: '가입일', width: 116 },
]

const CHECKBOX_COLUMN_WIDTH_PX = 44
const ACTION_COLUMN_WIDTH_PX = 48
const COLUMN_COUNT = COLUMNS.length + 2 // 체크박스 + 내용 칸 + 행 메뉴
const NAME_MIN_WIDTH_PX = 100
// 고정 칸 폭 합 + 이름 최소 폭 => 창이 이보다 좁으면 이름이 찌그러지지 않고 가로 스크롤
const TABLE_MIN_WIDTH_PX =
  COLUMNS.reduce((sum, { width = NAME_MIN_WIDTH_PX }) => sum + width, 0) +
  CHECKBOX_COLUMN_WIDTH_PX +
  ACTION_COLUMN_WIDTH_PX
const EMPTY_TEXT = '-'

type Props = {
  users: AdminUserSummary[] | undefined
  isPending: boolean
  isError: boolean
  sort: string
  onSortChange: (sort: string) => void
  onAction: (action: UserRowAction, user: AdminUserSummary) => void
}

// 체크한 줄은 부모가 key를 바꾸면(페이지, 조건 변경) 자동으로 비워짐
export default function UserTable({
  users = [],
  isPending,
  isError,
  sort,
  onSortChange,
  onAction,
}: Props) {
  const me = useAtomValue(userAtom)
  const [selected, setSelected] = useState<Set<string>>(() => new Set())
  const current = parseSort(sort)

  const isAllSelected = users.length > 0 && selected.size === users.length
  const isSomeSelected = selected.size > 0 && !isAllSelected

  // 하나라도 빠져 있으면 전체 선택, 모두 골랐으면 전체 해제
  const toggleAll = (checked: boolean) => {
    setSelected(checked ? new Set(users.map((user) => user.employeeNumber)) : new Set())
  }

  const toggleOne = (employeeNumber: string, checked: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (checked) next.add(employeeNumber)
      else next.delete(employeeNumber)
      return next
    })
  }
  // 본문: 불러오는 중 => 실패 => 결과 없음 => 목록 순서로 확인
  // 중첩 삼항 연산자는 lint(no-nested-ternary)에서 막혀서 if로 나눔
  const renderBody = () => {
    if (isPending) {
      return <TableMessageRow colSpan={COLUMN_COUNT}>불러오는 중</TableMessageRow>
    }
    if (isError) {
      return <TableMessageRow colSpan={COLUMN_COUNT}>목록을 불러오지 못했습니다.</TableMessageRow>
    }
    if (users.length === 0) {
      return (
        <TableMessageRow colSpan={COLUMN_COUNT}>조건에 맞는 사용자가 없습니다.</TableMessageRow>
      )
    }
    return users.map((user) => (
      <TableRow key={user.employeeNumber} isSelected={selected.has(user.employeeNumber)}>
        <TableCell>
          <Checkbox
            checked={selected.has(user.employeeNumber)}
            onCheckedChange={(checked) => toggleOne(user.employeeNumber, checked === true)}
            aria-label={`${user.name} 선택`}
          />
        </TableCell>
        <TableCell>{user.employeeNumber}</TableCell>
        <TableCell>{user.name}</TableCell>
        <TableCell>{user.position ?? EMPTY_TEXT}</TableCell>
        <TableCell>{user.tenancyName}</TableCell>
        <TableCell>
          <Badge tone={ROLE_TONE[user.role]}>{ROLE_LABEL[user.role]}</Badge>
        </TableCell>
        <TableCell>
          <Badge tone={STATUS_TONE[user.status]}>{STATUS_LABEL[user.status]}</Badge>
        </TableCell>
        <TableCell>{formatDate(user.createdAt)}</TableCell>
        <TableCell style={{ padding: 0, textAlign: 'center' }}>
          <UserRowMenu
            user={user}
            isMe={user.employeeNumber === me?.employeeNumber}
            onAction={onAction}
          />
        </TableCell>
      </TableRow>
    ))
  }

  return (
    <Table style={{ minWidth: TABLE_MIN_WIDTH_PX }}>
      <thead>
        <tr>
          <TableHeaderCell style={{ width: CHECKBOX_COLUMN_WIDTH_PX }}>
            <Checkbox
              checked={isSomeSelected ? 'indeterminate' : isAllSelected}
              onCheckedChange={(checked) => toggleAll(checked === true)}
              disabled={users.length === 0}
              aria-label="전체 선택"
            />
          </TableHeaderCell>
          {COLUMNS.map(({ field, label, width }) => (
            <TableHeaderCell
              key={field}
              style={{ width }}
              // 지금 정렬 중인 칸만 화살표 방향 표시
              sortDirection={current.field === field ? current.direction : undefined}
              onSort={() => onSortChange(getNextSort(sort, field))}
            >
              {label}
            </TableHeaderCell>
          ))}
          {/* 화면에는 비워 두고 화면 읽기 프로그램에만 이름을 알려줌 */}
          <TableHeaderCell style={{ width: ACTION_COLUMN_WIDTH_PX }} aria-label="행 메뉴" />
        </tr>
      </thead>

      <tbody>{renderBody()}</tbody>
    </Table>
  )
}
