import type { ExportColumn } from './types'

const DEFAULT_COLUMN_WIDTH = 14

export async function downloadExcel<TRow>(
  fileName: string,
  columns: ExportColumn<TRow>[],
  rows: TRow[],
) {
  // 엑셀 라이브러리는 크기가 커서 버튼을 누를 때만 불러옴 => 첫 화면 로딩에 영향 없음
  const { default: writeExcelFile } = await import('write-excel-file/browser')

  const headerRow = columns.map((column) => ({
    value: column.header,
    fontWeight: 'bold' as const,
  }))
  // 모든 값을 글자로 넣음 => 사번 "0012"가 숫자 12로 바뀌거나 날짜 모양이 바뀌지 않음
  const dataRows = rows.map((row) =>
    columns.map((column) => ({ type: String, value: String(column.value(row) ?? '') })),
  )

  await writeExcelFile([headerRow, ...dataRows], {
    columns: columns.map((column) => ({ width: column.width ?? DEFAULT_COLUMN_WIDTH })),
    stickyRowsCount: 1, // 아래로 내려도 머리글이 보이게
  }).toFile(`${fileName}.xlsx`)
}
