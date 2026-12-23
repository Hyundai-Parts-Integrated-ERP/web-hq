import type { ComponentProps, ReactNode } from 'react'
import * as styles from './Table.css'

export type SortDirection = 'asc' | 'desc'

// 화면이 좁아 칸 폭 합보다 좁아지면 카드 밖으로 넘치지 않고 이 안에서 가로 스크롤
export function Table({ className, ...props }: ComponentProps<'table'>) {
  return (
    <div className={styles.scroll}>
      <table className={className ? `${styles.table} ${className}` : styles.table} {...props} />
    </div>
  )
}

type HeaderCellProps = ComponentProps<'th'> & {
  // 정렬 중인 방향
  sortDirection?: SortDirection // 이 칸으로 정렬하지 않으면 생략
  onSort?: () => void //  넘겼을 때 제목이 정렬 버튼이 됨
}

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const

// 제목 칸: onSort가 있으면 누를 수 있는 정렬 버튼 표시
export function TableHeaderCell({ sortDirection, onSort, children, ...props }: HeaderCellProps) {
  return (
    <th
      className={styles.headerCell}
      aria-sort={sortDirection ? ARIA_SORT[sortDirection] : undefined}
      {...props}
    >
      {onSort ? (
        <button type="button" className={styles.sortButton} onClick={onSort}>
          {children}
          <SortIcon direction={sortDirection} />
        </button>
      ) : (
        children
      )}
    </th>
  )
}

// 위 아래 화살표: 정렬 중인 방향만 파랗게, 정렬하지 않는 칸은 마우스를 올렸을 때만 보임
function SortIcon({ direction }: { direction?: SortDirection }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden
      className={direction ? styles.sortIcon : `${styles.sortIcon} ${styles.sortIconIdle}`}
    >
      {/* 위 화살표 = 오름차순 */}
      <path
        d="M3.5 4.5L6 2L8.5 4.5"
        className={direction === 'asc' ? styles.sortArrowActive : styles.sortArrow}
      />
      {/* 아래 화살표 = 내림차순 */}
      <path
        d="M3.5 7.5L6 10L8.5 7.5"
        className={direction === 'desc' ? styles.sortArrowActive : styles.sortArrow}
      />
    </svg>
  )
}

type RowProps = ComponentProps<'tr'> & {
  isSelected?: boolean // 체크박스로 고른 줄은 연파랑 배경
  isActive?: boolean // 지금 상세를 열어 둔 줄 => 어떤 줄을 보고 있는지 표시
}

// 고른 줄, 열어 둔 줄이면 data 속성을 붙여서 CSS가 배경색을 바꿈
export function TableRow({ isSelected = false, isActive = false, ...props }: RowProps) {
  return (
    <tr
      className={styles.row}
      data-selected={isSelected || undefined}
      data-active={isActive || undefined}
      data-clickable={props.onClick ? true : undefined} // 줄을 누르면 상세가 열림 => 손가락 커서
      {...props}
    />
  )
}

// 내용 칸
export function TableCell(props: ComponentProps<'td'>) {
  return <td className={styles.cell} {...props} />
}

type MessageRowProps = {
  colSpan: number // 표 전체 칸 수 (한 줄을 꽉 채우도록)
  children: ReactNode
}

// 불러오는 중, 실패, 결과 없음 안내를 표 가운데에 한 줄로 표시
export function TableMessageRow({ colSpan, children }: MessageRowProps) {
  return (
    <tr>
      <td colSpan={colSpan} className={styles.message}>
        {children}
      </td>
    </tr>
  )
}
