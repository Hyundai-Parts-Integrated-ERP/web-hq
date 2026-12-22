// 공급사 표: 칸 정의만 하고 그리기, 정렬 버튼, 체크 선택은 공통 DataTable이 담당
import { createContext, type ReactNode, use } from 'react'
import { Badge } from '@/shared/ui/badge'
import { createDataTableColumnHelper, DataTable } from '@/shared/ui/data-table'
import { ACTIVE_LABEL, ACTIVE_TONE } from '../model/constants'
import type { VendorSummary } from '../model/types'
import VendorRowMenu, { type VendorRowAction } from './VendorRowMenu/VendorRowMenu'
import * as styles from './VendorsPage/VendorsPage.css'

const column = createDataTableColumnHelper<VendorSummary>()
const ADDRESS_COLUMN_WIDTH_PX = 240 // 주소가 가장 길어서 다른 칸보다 넓게
const PHONE_COLUMN_WIDTH_PX = 150 // 지역번호가 긴 번호(031-555-1212)도 줄이지 않게

// 코드 버튼이 쓰는 값: 칸 정의는 컴포넌트 밖에 한 번만 만들어서 props 대신 context로 넘김
type VendorTableActions = {
  onOpenDetail: (vendor: VendorSummary) => void
  isUpdating: boolean
}
const VendorTableActionsContext = createContext<VendorTableActions | null>(null)

// 공급사 코드를 누르면 상세 서랍 (Figma: 파란 코드)
// 버튼이라 키보드(Tab, Enter)로도 열 수 있음
function CodeButton({ vendor }: { vendor: VendorSummary }) {
  const actions = use(VendorTableActionsContext)
  return (
    <button
      type="button"
      className={`${styles.codeButton} ${styles.ellipsis}`}
      title={vendor.code}
      onClick={() => actions?.onOpenDetail(vendor)}
      disabled={actions?.isUpdating}
    >
      {vendor.code}
    </button>
  )
}

// 긴 글자는 ...으로 줄이고 마우스를 올리면 전체
function EllipsisText({ value }: { value: string }) {
  return (
    <span className={styles.ellipsis} title={value}>
      {value}
    </span>
  )
}

// 칸 id는 정렬 항목 이름과 같음 => 정렬하면 주소에 sort=name,asc로 남음
// 서버 정렬 가능 항목은 코드, 이름, 상태뿐 => 나머지 칸은 정렬 버튼 없음
const COLUMNS = column.columns([
  column.accessor('code', {
    header: '코드',
    cell: ({ row }) => <CodeButton vendor={row.original} />,
  }),
  column.accessor('name', {
    header: '공급사명',
    cell: ({ getValue }) => <EllipsisText value={getValue()} />,
  }),
  column.accessor('contactPerson', {
    header: '담당자',
    enableSorting: false,
    cell: ({ getValue }) => getValue() ?? '-',
  }),
  column.accessor('phone', {
    header: '연락처',
    enableSorting: false,
    meta: { width: PHONE_COLUMN_WIDTH_PX },
    cell: ({ getValue }) => <span className={styles.numberCell}>{getValue()}</span>,
  }),
  column.accessor('address', {
    header: '주소',
    enableSorting: false,
    meta: { width: ADDRESS_COLUMN_WIDTH_PX },
    cell: ({ getValue }) => <EllipsisText value={getValue()} />,
  }),
  // 확정되어 입고를 기다리는 구매 주문 수 => 있으면 파랗게 (비활성으로 바꾸기 전에 확인)
  column.accessor('statusConfirmedCount', {
    header: '입고 대기',
    enableSorting: false,
    cell: ({ getValue }) => (
      <span className={getValue() > 0 ? styles.pendingCount : undefined}>{getValue()}건</span>
    ),
  }),
  column.accessor('active', {
    header: '상태',
    cell: ({ getValue }) => (
      <Badge tone={ACTIVE_TONE[`${getValue()}`]}>{ACTIVE_LABEL[`${getValue()}`]}</Badge>
    ),
  }),
])

type Props = {
  vendors: VendorSummary[] | undefined
  isPending: boolean
  isError: boolean
  isUpdating: boolean // 새 목록을 받는 중 => 선택, 행 메뉴 막음
  sort: string
  onSortChange: (sort: string | undefined) => void // undefined면 주소에서 sort를 지워 기본 정렬
  onAction: (action: VendorRowAction, vendor: VendorSummary) => void
  renderToolbar?: (selectedVendors: VendorSummary[]) => ReactNode // 필터 줄 오른쪽 (선택 개수, 내보내기)
  activeCode?: string // 상세를 열어 둔 공급사
}

// 체크한 줄은 부모가 key를 바꾸면(페이지, 조건 변경) 자동으로 비워짐
export default function VendorTable({
  vendors,
  isPending,
  isError,
  isUpdating,
  sort,
  onSortChange,
  onAction,
  renderToolbar,
  activeCode,
}: Props) {
  const actions = {
    onOpenDetail: (vendor: VendorSummary) => onAction('detail', vendor),
    isUpdating,
  }

  return (
    <VendorTableActionsContext value={actions}>
      <div className={styles.centeredTable}>
        <DataTable
          columns={COLUMNS}
          data={vendors}
          getRowId={(vendor) => vendor.code}
          getRowLabel={(vendor) => vendor.name}
          isPending={isPending}
          isError={isError}
          isUpdating={isUpdating}
          emptyMessage="조건에 맞는 공급사가 없습니다."
          sort={sort}
          onSortChange={onSortChange}
          enableRowSelection
          renderRowActions={(vendor) => (
            <VendorRowMenu vendor={vendor} onAction={onAction} disabled={isUpdating} />
          )}
          renderToolbar={renderToolbar}
          onRowClick={(vendor) => onAction('detail', vendor)}
          activeRowId={activeCode}
        />
      </div>
    </VendorTableActionsContext>
  )
}
