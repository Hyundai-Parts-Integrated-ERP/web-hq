import {
  type RowData,
  type RowSelectionState,
  type SortingState,
  type Updater,
  useTable,
} from '@tanstack/react-table'
import { type MouseEvent, type ReactNode, useState } from 'react'
import { Checkbox } from '../checkbox'
import { Table, TableCell, TableHeaderCell, TableMessageRow, TableRow } from '../table'
import { type DataTableColumns, dataTableFeatures } from './columns'

const CHECKBOX_COLUMN_WIDTH_PX = 44
const ACTION_COLUMN_WIDTH_PX = 48
const COLUMN_MIN_WIDTH_PX = 100 // 가장 작은 글자 크기에서 지점명, 날짜가 들어가는 폭
const EMPTY_ROWS: never[] = [] // 매번 새 배열을 만들면 표가 행을 다시 계산해서 고정된 빈 배열을 사용

type Props<TData extends RowData> = {
  columns: DataTableColumns<TData> // 화면 밖(모듈)에서 한 번만 만든 칸 정의
  data: TData[] | undefined
  getRowId: (row: TData) => string // 체크 선택 기준(사번처럼 바뀌지 않는 값)
  getRowLabel?: (row: TData) => string // 체크박스를 화면 읽기 프로그램이 읽을 이름 (없으면 id)
  isPending: boolean
  isError: boolean
  // 조건을 바꾼 뒤 새 목록을 받는 중 (이전 목록을 보여주는 동안) => 체크 선택을 막음
  isUpdating?: boolean
  emptyMessage: string
  // 정렬: 서버 형식 문자열 "name,asc" => 없으면 정렬 버튼 없음
  sort?: string
  onSortChange?: (sort: string | undefined) => void // undefined면 기본 정렬로
  enableRowSelection?: boolean // 왼쪽 체크박스 칸
  renderRowActions?: (row: TData) => ReactNode // 오른쪽 끝 칸(행 메뉴 등)
  renderToolbar?: (selectedRows: TData[]) => ReactNode // 표 위의 줄(건수, 내보내기 등)
  onSelectionChange?: (selectedRows: TData[]) => void // 체크가 바뀔 때 (표 밖 버튼이 체크한 줄을 써야 할 때)
  onRowClick?: (row: TData) => void // 줄 클릭 시 호출 (상세 열기 등)
  activeRowId?: string // 지금 상세를 열어 둔 줄
}

// 줄 안의 버튼, 체크박스 등을 누른 경우는 줄 클릭으로 보지 않음
const INTERACTIVE_SELECTOR = 'button, a, input, select, textarea, label, [role="checkbox"]'

// 줄을 눌렀을 때 상세를 열지 판단
// - 행 메뉴 항목처럼 줄 밖(Portal)에 그려진 요소를 누른 경우는 열지 않음
//   => React는 Portal 안의 클릭도 컴포넌트 기준으로 줄까지 전달해서, 화면상 줄 밖이어도 줄 클릭으로 들어옴
// - 체크박스, 행 메뉴 버튼을 누른 경우는 해당 버튼의 동작만 실행
// - 글자를 드래그해서 선택한 경우(사번 복사 등)는 열지 않음
function isRowClick(event: MouseEvent<HTMLTableRowElement>) {
  const target = event.target
  if (!(target instanceof Element) || !event.currentTarget.contains(target)) return false
  if (target.closest(INTERACTIVE_SELECTOR)) return false
  return !window.getSelection()?.toString()
}

// "name,desc" => [{ id: "name", desc: true }]
function toSortingState(sort: string | undefined): SortingState {
  if (!sort) return []
  const [id, direction] = sort.split(',')
  return [{ id, desc: direction === 'desc' }]
}

// [{ id: "name", desc: true }] => "name,desc", 정렬이 풀리면 undefined
function toSortString(sorting: SortingState) {
  const [first] = sorting
  if (!first) return undefined
  return `${first.id},${first.desc ? 'desc' : 'asc'}`
}

// 머리줄 체크박스 : 모두, 일부, 없음
function getAllCheckedState(isAll: boolean, isSome: boolean) {
  if (isAll) return true
  if (isSome) return 'indeterminate'
  return false
}

// 목록 화면 공통 표
// 체크한 줄은 부모가 key를 바꾸면(페이지, 조건 변경) 자동으로 비워짐
export default function DataTable<TData extends RowData>({
  columns,
  data,
  getRowId,
  getRowLabel,
  isPending,
  isError,
  isUpdating = false,
  emptyMessage,
  sort,
  onSortChange,
  enableRowSelection = false,
  renderRowActions,
  renderToolbar,
  onSelectionChange,
  onRowClick,
  activeRowId,
}: Props<TData>) {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const sorting = toSortingState(sort)

  // 머리글을 누르면 표가 다음 정렬 상태를 계산 => 서버 형식 문자열로 변경하여 화면에 알림
  const handleSortingChange = (updater: Updater<SortingState>) => {
    const next = typeof updater === 'function' ? updater(sorting) : updater
    onSortChange?.(toSortString(next))
  }

  // 체크가 바뀌면 표 밖에도 체크한 줄을 알림
  const handleRowSelectionChange = (updater: Updater<RowSelectionState>) => {
    const next = typeof updater === 'function' ? updater(rowSelection) : updater
    setRowSelection(next)
    onSelectionChange?.((data ?? EMPTY_ROWS).filter((row) => next[getRowId(row)]))
  }

  const table = useTable({
    features: dataTableFeatures,
    columns,
    data: data ?? EMPTY_ROWS,
    getRowId,
    state: { sorting, rowSelection },
    onSortingChange: handleSortingChange,
    onRowSelectionChange: handleRowSelectionChange,
    manualSorting: true, // 서버가 정렬한 순서 그대로 보여줌
    enableSorting: !!onSortChange,
    enableMultiSort: false,
    sortDescFirst: false, // 처음 누르면 오름차순 => 내림차순 => 기본 정렬
  })

  const leafColumns = table.getAllLeafColumns()
  const hasActions = !!renderRowActions
  const columnCount = leafColumns.length + Number(enableRowSelection) + Number(hasActions)

  // 창이 이보다 좁으면 칸이 찌그러지지 않고 카드 안에서 가로로 스크롤
  const tableMinWidth =
    leafColumns.reduce(
      (sum, column) => sum + (column.columnDef.meta?.width ?? COLUMN_MIN_WIDTH_PX),
      0,
    ) +
    (enableRowSelection ? CHECKBOX_COLUMN_WIDTH_PX : 0) +
    (hasActions ? ACTION_COLUMN_WIDTH_PX : 0)
  const rows = table.getRowModel().rows

  // 본문 => 불러오는 중 => 실패 => 결과 없음 => 목록 순서로 확인
  const renderBody = () => {
    if (isPending) return <TableMessageRow colSpan={columnCount}>불러오는 중</TableMessageRow>
    if (isError)
      return <TableMessageRow colSpan={columnCount}>목록을 불러오지 못했습니다.</TableMessageRow>
    if (rows.length === 0)
      return <TableMessageRow colSpan={columnCount}>{emptyMessage}</TableMessageRow>

    return rows.map((row) => (
      <TableRow
        key={row.id}
        isSelected={row.getIsSelected()}
        isActive={row.id === activeRowId}
        // 새 목록을 받는 중에는 이전 목록의 줄을 열지 않음
        onClick={
          onRowClick && !isUpdating
            ? (event) => isRowClick(event) && onRowClick(row.original)
            : undefined
        }
      >
        {enableRowSelection && (
          <TableCell>
            <Checkbox
              checked={row.getIsSelected()}
              onCheckedChange={(checked) => row.toggleSelected(checked === true)}
              disabled={isUpdating}
              aria-label={`${getRowLabel?.(row.original) ?? row.id} 선택`}
            />
          </TableCell>
        )}
        {row.getAllCells().map((cell) => (
          <TableCell key={cell.id}>
            <table.FlexRender cell={cell} />
          </TableCell>
        ))}
        {renderRowActions && (
          <TableCell style={{ padding: 0, textAlign: 'center' }}>
            {renderRowActions(row.original)}
          </TableCell>
        )}
      </TableRow>
    ))
  }

  return (
    <>
      {renderToolbar?.(table.getSelectedRowModel().rows.map((row) => row.original))}
      <Table style={{ minWidth: tableMinWidth }} aria-busy={isUpdating}>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {enableRowSelection && (
                <TableHeaderCell style={{ width: CHECKBOX_COLUMN_WIDTH_PX }}>
                  <Checkbox
                    checked={getAllCheckedState(
                      table.getIsAllRowsSelected(),
                      table.getIsSomeRowsSelected(),
                    )}
                    onCheckedChange={(checked) => table.toggleAllRowsSelected(checked === true)}
                    disabled={rows.length === 0 || isUpdating}
                    aria-label="전체 선택"
                  />
                </TableHeaderCell>
              )}
              {headerGroup.headers.map((header) => {
                const { column } = header
                const sortDirection = column.getIsSorted()
                const canSort = column.getCanSort() // 칸 정의에 enableSorting: false면 false
                return (
                  <TableHeaderCell
                    key={header.id}
                    style={{ width: column.columnDef.meta?.width }}
                    // 지금 정렬 중인 칸만 화살표 표시
                    sortDirection={sortDirection || undefined}
                    // 누를 때마다 오름차순 => 내림차순 => 기본 정렬
                    onSort={canSort ? () => column.toggleSorting() : undefined}
                  >
                    <table.FlexRender header={header} />
                  </TableHeaderCell>
                )
              })}
              {/* 화면에는 비워 두고 화면 읽기 프로그램에만 이름을 알려줌 */}
              {hasActions && (
                <TableHeaderCell style={{ width: ACTION_COLUMN_WIDTH_PX }} aria-label="행 메뉴" />
              )}
            </tr>
          ))}
        </thead>
        <tbody>{renderBody()}</tbody>
      </Table>
    </>
  )
}
