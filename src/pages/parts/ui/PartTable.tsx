// 부품 표: 칸 정의만 하고 그리기, 정렬 버튼, 체크 선택은 공통 DataTable이 담당
import { createContext, type ReactNode, use } from 'react'
import { formatDate } from '@/shared/lib'
import { Badge } from '@/shared/ui/badge'
import { createDataTableColumnHelper, DataTable } from '@/shared/ui/data-table'
import { ACTIVE_LABEL, ACTIVE_TONE } from '../model/constants'
import { formatPrice } from '../model/format'
import type { Part } from '../model/types'
import PartRowMenu, { type PartRowAction } from './PartRowMenu/PartRowMenu'
import * as styles from './PartsPage/PartsPage.css'

const column = createDataTableColumnHelper<Part>()

// 부품코드 버튼이 쓰는 값: 칸 정의는 컴포넌트 밖에 한 번만 만들어서 props 대신 context로 넘김
type PartTableActions = {
  onOpenDetail: (part: Part) => void
  isUpdating: boolean
}
const PartTableActionsContext = createContext<PartTableActions | null>(null)

// 부품코드를 누르면 상세 서랍 (기획: 부품코드 클릭 시 상세)
// 버튼이라 키보드(Tab, Enter)로도 열 수 있음 => 행 메뉴가 없는 지점 직원도 상세를 볼 수 있음
function SkuButton({ part }: { part: Part }) {
  const actions = use(PartTableActionsContext)
  return (
    <button
      type="button"
      className={`${styles.skuButton} ${styles.ellipsis}`}
      title={part.sku}
      onClick={() => actions?.onOpenDetail(part)}
      disabled={actions?.isUpdating}
    >
      {part.sku}
    </button>
  )
}

// 칸 정의는 컴포넌트 밖에서 한 번만 만듦 (렌더링마다 새로 만들면 표가 칸을 다시 계산)
// 칸 id는 정렬 항목 이름과 같음 => 정렬하면 주소에 sort=name,asc로 남음
const COLUMNS = column.columns([
  column.accessor('sku', {
    header: '부품코드',
    // 칸 폭이 모두 같아서 긴 부품코드는 ...으로 줄이고 마우스를 올리면 전체 코드
    cell: ({ row }) => <SkuButton part={row.original} />,
  }),
  column.accessor('name', {
    header: '부품명',
    // 긴 이름은 ...으로 줄이고 마우스를 올리면 전체 이름
    cell: ({ getValue }) => (
      <span className={styles.ellipsis} title={getValue()}>
        {getValue()}
      </span>
    ),
  }),
  column.accessor('category', {
    header: '분류',
  }),
  column.accessor('unit', {
    header: '단위',
  }),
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
    cell: ({ getValue }) => (
      <Badge tone={ACTIVE_TONE[`${getValue()}`]}>{ACTIVE_LABEL[`${getValue()}`]}</Badge>
    ),
  }),
  column.accessor('createdAt', {
    header: '등록일',
    cell: ({ getValue }) => formatDate(getValue()),
  }),
])

type Props = {
  parts: Part[] | undefined
  isPending: boolean
  isError: boolean
  isUpdating: boolean // 새 목록을 받는 중 => 선택, 행 메뉴 막음
  sort: string
  onSortChange: (sort: string | undefined) => void // undefined면 주소에서 sort를 지워 기본 정렬
  onAction: (action: PartRowAction, part: Part) => void
  canManage: boolean // 본사 권한자만 행 메뉴(⋯) 칸이 보임
  renderToolbar?: (selectedParts: Part[]) => ReactNode // 필터 줄 오른쪽 (선택 개수, 내보내기)
  activeSku?: string // 상세를 열어 둔 부품
}

// 체크한 줄은 부모가 key를 바꾸면(페이지, 조건 변경) 자동으로 비워짐
// 줄을 눌러도 상세는 열리지 않음 => 체크하려다 서랍이 열리지 않게, 상세는 부품코드나 행 메뉴로
export default function PartTable({
  parts,
  isPending,
  isError,
  isUpdating,
  sort,
  onSortChange,
  onAction,
  canManage,
  renderToolbar,
  activeSku,
}: Props) {
  const actions = { onOpenDetail: (part: Part) => onAction('detail', part), isUpdating }

  return (
    // 모든 칸의 제목과 값을 칸 가운데에 맞춤 (디자인 요청)
    <PartTableActionsContext value={actions}>
      <div className={styles.centeredTable}>
        <DataTable
          columns={COLUMNS}
          data={parts}
          getRowId={(part) => part.sku}
          getRowLabel={(part) => part.name}
          isPending={isPending}
          isError={isError}
          isUpdating={isUpdating}
          emptyMessage="조건에 맞는 부품이 없습니다."
          sort={sort}
          onSortChange={onSortChange}
          enableRowSelection
          // 기획: 액션 칸은 권한자만 => 지점 직원은 칸 자체가 없음
          renderRowActions={
            canManage
              ? (part) => <PartRowMenu part={part} onAction={onAction} disabled={isUpdating} />
              : undefined
          }
          renderToolbar={renderToolbar}
          onRowClick={(part) => onAction('detail', part)}
          activeRowId={activeSku}
        />
      </div>
    </PartTableActionsContext>
  )
}
