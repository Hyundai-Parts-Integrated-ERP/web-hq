import {
  type ColumnDef,
  createColumnHelper,
  type RowData,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
} from '@tanstack/react-table'

// 칸마다 붙일 수 있는 추가 정보 => width가 있으면 그 폭으로 고정, 없으면 남는 폭을 동일하게 나눔
type DataTableColumnMeta = {
  width?: number
}

// 모든 목록 표가 쓰는 기능 : 서버 정렬 + 체크 선택
// 정렬, 페이지, 필터 계산을 서버가 하고 있음 => 표의 상태만 관리
export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  rowSelectionFeature,
  columnMeta: {} as DataTableColumnMeta,
})

type DataTableFeatures = typeof dataTableFeatures

// 화면에서 칸을 정의할 때 사용
export function createDataTableColumnHelper<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>()
}

export type DataTableColumns<TData extends RowData> = ColumnDef<DataTableFeatures, TData>[]
