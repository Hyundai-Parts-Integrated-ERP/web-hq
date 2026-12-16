// 내보낼 파일 형식
export type ExportFormat = 'csv' | 'excel'

// 파일 한 칸: 머리글 이름 + 한 줄에서 값을 꺼내는 방법
// 표의 칸 정의는 배지 같은 화면 요소를 그려서 파일용 값을 따로 정의
export type ExportColumn<TRow> = {
  header: string
  value: (row: TRow) => string | number | null | undefined
  width?: number // 엑셀 칸 폭 (글자 수 기준)
}
