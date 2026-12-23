import { globalStyle, style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'
import { field as fieldStyle } from '@/shared/ui/field/Field.css'

const MODAL_WIDTH_PX = 520
const LINES_MAX_HEIGHT_PX = 220 // 품목이 많으면 상자 안에서 스크롤
const STOCK_NUMBER_WIDTH_PX = 72 // 요청, 가용, 부족 칸 (6자리 + 좌우 여백)

// 승인, 거절, 취소 모달: 왼쪽 정렬 (구매 주문 입고, 취소 모달과 같은 방식)
export const content = style({
  selectors: {
    '&&': { width: MODAL_WIDTH_PX },
  },
})

export const form = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s20,
  marginTop: space.s8,
})

globalStyle(`${form} ${fieldStyle}`, {
  gap: space.s12, // 문항 이름과 입력 칸 사이 (재고 조정 모달과 같음)
})

// 입력 칸 묶음: 처리 중 한 번에 막는 용도라 모양은 없음
export const fields = style({
  display: 'contents',
  minWidth: 0,
  margin: 0,
  padding: 0,
  border: 'none',
})

// 발주 요약: 이름 | 값 줄 (회색 상자)
export const summary = style({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  columnGap: space.s16,
  rowGap: space.s8,
  margin: 0,
  padding: space.s16,
  borderRadius: radius.r8,
  backgroundColor: colors.tile,
})

export const summaryLabel = style({
  ...typography.label,
  color: colors.text3,
})

export const summaryValue = style({
  ...typography.label,
  margin: 0,
  color: colors.text1,
  overflowWrap: 'anywhere',
})

export const lineName = style({
  ...typography.label,
  display: 'flex',
  flexDirection: 'column',
  minWidth: 0,
  color: colors.text1,
})

export const lineSku = style({
  ...typography.caption,
  color: colors.text3,
})

export const error = style({
  ...typography.label,
  margin: 0,
  color: colors.red,
  whiteSpace: 'pre-line',
})

export const actions = style({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: space.s8,
  marginTop: space.s4,
})

// 불러오는 중, 불러오지 못함
export const message = style({
  ...typography.body,
  margin: 0,
  color: colors.text2,
})

// 승인 재고 표: 부품이 많으면 표 안에서 스크롤 (제목 줄은 위에 고정)
export const stockTableWrap = style({
  maxHeight: LINES_MAX_HEIGHT_PX,
  overflowY: 'auto',
  borderTop: `1px solid ${colors.tile}`,
})

export const stockTable = style({
  width: '100%',
  borderCollapse: 'separate',
  borderSpacing: 0,
  tableLayout: 'fixed',
  fontVariantNumeric: 'tabular-nums',
})

// 제목 줄: 상세 품목 표와 같은 회색 면 + 진한 회색 굵은 글자
globalStyle(`${stockTable} th`, {
  ...typography.label,
  position: 'sticky',
  top: 0,
  padding: `${space.s8} ${space.s12}`,
  backgroundColor: colors.tile,
  color: colors.text2,
  whiteSpace: 'nowrap', // 승인 수량, 받은 수량 제목이 두 줄로 끊기지 않게
  fontWeight: 600,
  textAlign: 'center',
})

globalStyle(`${stockTable} td`, {
  ...typography.label,
  padding: `${space.s8} ${space.s12}`,
  borderBottom: `1px solid ${colors.tile}`,
  color: colors.text1,
  textAlign: 'center',
  verticalAlign: 'middle',
})

// 부품 칸은 왼쪽 정렬, 숫자 칸은 같은 폭
globalStyle(`${stockTable} th:first-child, ${stockTable} td:first-child`, {
  textAlign: 'left',
})

globalStyle(`${stockTable} th:not(:first-child)`, {
  width: STOCK_NUMBER_WIDTH_PX,
})

// 부족 수량: 취소 배지와 같은 코랄 (표 글자색보다 우선하도록 표 안 선택자로)
export const shortage = style({
  selectors: {
    [`${stockTable} &`]: { color: colors.coral, fontWeight: 600 },
  },
})

// 거절 사유 Select: 모달 폭 전체
export const reasonSelect = style({
  width: '100%',
})

const QUANTITY_INPUT_HEIGHT_PX = 32

// 입고 확인 받은 수량 칸: 평소엔 테두리 없이 숫자만 (승인 수량과 같은 모양)
// 마우스를 올리면 연한 면, 누르면 파란 테두리 => 고칠 수 있는 칸인 걸 알 수 있음
export const quantityInput = style({
  ...typography.label,
  width: '100%',
  height: QUANTITY_INPUT_HEIGHT_PX,
  padding: `0 ${space.s8}`,
  border: '1px solid transparent',
  borderRadius: radius.r8,
  backgroundColor: 'transparent',
  color: colors.text1,
  textAlign: 'center',
  fontVariantNumeric: 'tabular-nums',
  selectors: {
    '&:hover:not(:disabled)': { backgroundColor: colors.tile },
    '&:focus': { outline: 'none', borderColor: colors.main, backgroundColor: colors.surface },
    '&[aria-invalid="true"]': { borderColor: colors.red },
    '&:disabled': { color: colors.textDisabled },
  },
})

// 승인 수량과 다르게 받은 줄의 받은 수량: 코랄 글자 (상세의 덜 받은 수량과 같은 색)
export const differentQuantity = style({
  selectors: {
    [`${stockTable} &`]: { color: colors.coral, fontWeight: 600 },
  },
})
