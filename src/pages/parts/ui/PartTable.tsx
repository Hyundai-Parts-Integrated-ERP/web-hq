// 부품 표: 칸 정의만 하고 그리기, 정렬 버튼, 체크 선택은 공통 DataTable이 담당
import type { ReactNode } from 'react'
import { formatDate } from '@/shared/lib'
import { Badge } from '@/shared/ui/badge'
import { createDataTableColumnHelper, DataTable } from '@/shared/ui/data-table'
import { ACTIVE_LABEL, ACTIVE_TONE } from '../model/constants'
import { formatPrice } from '../model/format'
import type { Part } from '../model/types'
import PartRowMenu, { type PartRowAction } from './PartRowMenu/PartRowMenu'
import * as styles from './PartsPage/PartsPage.css'

const SKU_COLUMN_WIDTH_PX = 176 // 가장 긴 부품코드(GEAR-OIL-75W90-1L)가 한 줄에 들어가는 폭
const NAME_COLUMN_WIDTH_PX = 200
const SHORT_COLUMN_WIDTH_PX = 72 // 단위, 상태
const DATE_COLUMN_WIDTH_PX = 112 // 날짜(2026-11-01)가 잘리지 않는 폭

const column = createDataTableColumnHelper<Part>()

// 칸 정의는 컴포넌트 밖에서 한 번만 만듦 (렌더링마다 새로 만들면 표가 칸을 다시 계산)
// 칸 id는 정렬 항목 이름과 같음 => 정렬하면 주소에 sort=name,asc로 남음
const COLUMNS = column.columns([
  column.accessor('sku', {
    header: '부품코드',
    meta: { width: SKU_COLUMN_WIDTH_PX },
    cell: ({ getValue }) => <span className={styles.skuCell}>{getValue()}</span>,
  }),
  column.accessor('name', {
    header: '부품명',
    meta: { width: NAME_COLUMN_WIDTH_PX },
    // 긴 이름은 ...으로 줄이고 마우스를 올리면 전체 이름
    cell: ({ getValue }) => (
      <span className={styles.nameCell} title={getValue()}>
        {getValue()}
      </span>
    ),
  }),
  column.accessor('category', { header: '분류' }),
  column.accessor('unit', { header: '단위', meta: { width: SHORT_COLUMN_WIDTH_PX } }),
  column.accessor('unitPrice', {
    header: '단가',
    cell: ({ getValue }) => <span className={styles.numberCell}>{formatPrice(getValue())}</span>,
  }),
  column.accessor('safetyStock', {
    header: '안전재고 기본',
    cell: ({ getValue }) => <span className={styles.numberCell}>{getValue()}</span>,
  }),
  column.accessor('active', {
    header: '상태',
    meta: { width: SHORT_COLUMN_WIDTH_PX },
    cell: ({ getValue }) => (
      <Badge tone={ACTIVE_TONE[`${getValue()}`]}>{ACTIVE_LABEL[`${getValue()}`]}</Badge>
    ),
  }),
  column.accessor('createdAt', {
    header: '등록일',
    meta: { width: DATE_COLUMN_WIDTH_PX },
    cell: ({ getValue }) => formatDate(getValue()),
  }),
])

type Props = {
  parts: Part[] | undefined
  isPending: boolean
  isError: boolean
  sort: string
  onSortChange: (sort: string | undefined) => void // undefined면 주소에서 sort를 지워 기본 정렬
  onAction: (action: PartRowAction, part: Part) => void
  canManage: boolean // 본사 권한자만 행 메뉴(⋯) 칸이 보임
  renderToolbar?: (selectedParts: Part[]) => ReactNode // 표 위 줄 (건수, 내보내기)
  activeSku?: string // 상세를 열어 둔 부품
}

// 체크한 줄은 부모가 key를 바꾸면(페이지, 조건 변경) 자동으로 비워짐
export default function PartTable({
  parts,
  isPending,
  isError,
  sort,
  onSortChange,
  onAction,
  canManage,
  renderToolbar,
  activeSku,
}: Props) {
  return (
    <DataTable
      columns={COLUMNS}
      data={parts}
      getRowId={(part) => part.sku}
      getRowLabel={(part) => part.name}
      isPending={isPending}
      isError={isError}
      emptyMessage="조건에 맞는 부품이 없습니다."
      sort={sort}
      onSortChange={onSortChange}
      enableRowSelection
      // 기획: 액션 칸은 권한자만 => 지점 직원은 칸 자체가 없음
      renderRowActions={
        canManage ? (part) => <PartRowMenu part={part} onAction={onAction} /> : undefined
      }
      renderToolbar={renderToolbar}
      // 줄 클릭 시 상세 서랍을 엶 (기획: 부품코드 클릭 시 상세)
      onRowClick={(part) => onAction('detail', part)}
      activeRowId={activeSku}
    />
  )
}
