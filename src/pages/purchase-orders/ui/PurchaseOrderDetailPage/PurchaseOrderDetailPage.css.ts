import { globalStyle, style } from '@vanilla-extract/css'
import { colors, space, typography } from '@/shared/styles/tokens.css'

const PART_COLUMN_WIDTH_PX = 240 // 부품명 + SKU 두 줄 (넓으면 짧은 이름 뒤가 비어 보임)
const INFO_LABEL_WIDTH_PX = 120
const INFO_ROW_HEIGHT_PX = 52
const HISTORY_COLUMN_WIDTH_PX = 200 // 단계, 일시, 처리자 칸 (내용은 남는 폭)

// 주문 정보 제목 오른쪽 "수정": 버튼 대신 회색 글자만
export const editLink = style({
  ...typography.label,
  display: 'inline-flex',
  alignItems: 'center',
  gap: space.s4,
  padding: 0,
  border: 'none',
  background: 'none',
  color: colors.text3,
  cursor: 'pointer',
  selectors: {
    '&:hover': { color: colors.main },
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: 2 },
  },
})

// 제목 줄 오른쪽 상태별 버튼
export const actions = style({
  display: 'flex',
  gap: space.s8,
})

// 주문 정보: 회색 이름 칸 | 값 칸 두 쌍씩 (이름 | 값 | 이름 | 값), 위아래 선으로 표처럼
export const info = style({
  display: 'grid',
  gridTemplateColumns: `${INFO_LABEL_WIDTH_PX}px minmax(0, 1fr) ${INFO_LABEL_WIDTH_PX}px minmax(0, 1fr)`,
  margin: 0,
  borderTop: `1px solid ${colors.tile}`, // 연한 선 (이름 칸 면과 같은 색 => 값 칸만 줄이 보임)
})

const infoCell = {
  minHeight: INFO_ROW_HEIGHT_PX,
  padding: `${space.s12} ${space.s16}`,
  borderBottom: `1px solid ${colors.tile}`,
  display: 'flex',
  alignItems: 'center',
} as const

export const infoLabel = style({
  ...typography.label,
  ...infoCell,
  backgroundColor: colors.tile,
  color: colors.text2,
  fontWeight: 600,
})

export const infoValue = style({
  ...typography.body,
  ...infoCell,
  gap: space.s8,
  margin: 0,
  color: colors.text1,
  overflowWrap: 'anywhere',
  whiteSpace: 'pre-line', // 메모 줄바꿈 그대로
})

// 메모: 이름 칸 뒤 값 칸이 줄 끝까지
export const infoWide = style({
  gridColumn: '2 / -1',
})

// 이름 아래 작은 회색 코드 (공급사 코드, 창고 코드, 부품코드)
export const subValue = style({
  ...typography.caption,
  color: colors.text3,
})

// 지연된 도착 예정일 (목록과 같은 코랄)
export const lateDate = style({
  color: colors.coral,
})

// 품목 표: 읽기 전용 (작성 화면 표와 같은 칸 나눔, 삭제 칸 없음)
export const linesTable = style({
  width: '100%',
  borderCollapse: 'separate',
  borderSpacing: 0,
  tableLayout: 'fixed',
  fontVariantNumeric: 'tabular-nums',
  borderTop: `1px solid ${colors.tile}`,
})

// 제목 줄: 주문 정보 표의 이름 칸과 같은 회색 면 + 진한 회색 굵은 글자
globalStyle(`${linesTable} th`, {
  ...typography.label,
  backgroundColor: colors.tile,
  color: colors.text2,
  fontWeight: 600,
  borderBottom: 'none',
})

globalStyle(`${linesTable} th:first-child`, {
  width: PART_COLUMN_WIDTH_PX,
})

// 부품 뒤 칸들은 남는 폭을 똑같이 나눔 (table-layout: fixed) => 간격이 고름
// 제목은 모두 칸 가운데 => 아래 값(부품명 + SKU 포함) 바로 위에 옴
globalStyle(`${linesTable} th`, {
  textAlign: 'center',
})

export const cell = style({
  ...typography.body,
  padding: `${space.s12} ${space.s12}`,
  borderBottom: `1px solid ${colors.tile}`, // 주문 정보 표와 같은 연한 선
  color: colors.text1,
  verticalAlign: 'middle',
})

export const partName = style({
  display: 'block',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

export const centerCell = style({
  textAlign: 'center',
  whiteSpace: 'nowrap',
})

export const mutedCell = style({
  color: colors.text3,
})

// 처리 이력 표: 단계 | 일시 | 처리자 | 내용 (품목 표와 같은 선, 글자)
// 앞 세 칸은 같은 폭, 제목과 값 모두 가운데 => 제목이 값 바로 위에 옴 (내용은 남는 폭)
export const historyTable = style([linesTable, {}])

globalStyle(`${historyTable} th, ${historyTable} td`, {
  textAlign: 'center',
})

globalStyle(`${historyTable} th:not(:last-child)`, {
  width: HISTORY_COLUMN_WIDTH_PX,
})

export const historyLabel = style({
  fontWeight: 600,
})

// 처리 일시의 시각: 날짜 뒤에 띄워서 작은 회색 글씨
export const historyTime = style({
  ...typography.caption,
  marginLeft: space.s8,
  color: colors.text3,
})

// 입고 일자, 메모, 취소 사유: 여러 줄이면 줄바꿈
export const historyDetail = style({
  color: colors.text2,
  overflowWrap: 'anywhere',
  whiteSpace: 'pre-line',
})
