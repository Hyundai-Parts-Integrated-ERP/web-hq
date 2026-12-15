import { downloadBlob } from './downloadBlob'
import type { ExportColumn } from './types'

// 엑셀이 UTF-8로 읽게 하는 표시 => 없으면 한글이 깨짐
const UTF8_BOM = '﻿'
const NEEDS_QUOTES = /[",\r\n]/
// 엑셀이 수식으로 읽는 첫 글자 => 이름에 "=HYPERLINK(...)" 같은 값을 넣으면 파일을 열 때 실행됨 (CSV Injection)
// - 전각 ＝＋－＠도 일부 환경(일본어 입력기 등)에서 수식으로 바뀜
// - 앞에 공백을 두고 쓴 " =1+1"도 수식으로 읽힘
const FORMULA_START = /^(\s*[=+\-@＝＋－＠]|[\t\r])/

// 쉼표, 따옴표, 줄바꿈이 들어간 값은 따옴표로 감싸고 안의 따옴표는 두 번 씀 (CSV 규칙)
function toCsvCell(value: string | number | null | undefined) {
  const raw = value == null ? '' : String(value)
  // 수식 첫 글자로 시작하면 앞에 '를 붙여 글자로 읽게 함 (빈 값 표시 "-" 한 글자는 수식이 아니라 그대로)
  const text = raw.length > 1 && FORMULA_START.test(raw) ? `'${raw}` : raw
  return NEEDS_QUOTES.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export function downloadCsv<TRow>(fileName: string, columns: ExportColumn<TRow>[], rows: TRow[]) {
  const lines = [
    columns.map((column) => toCsvCell(column.header)).join(','),
    ...rows.map((row) => columns.map((column) => toCsvCell(column.value(row))).join(',')),
  ]
  // 줄바꿈은 \r\n => 윈도우 엑셀에서도 줄이 정확히 나뉨
  const blob = new Blob([UTF8_BOM + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' })
  downloadBlob(blob, `${fileName}.csv`)
}
