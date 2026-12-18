import { globalStyle, style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'
import { field as fieldStyle } from '@/shared/ui/field/Field.css'

const MODAL_WIDTH_PX = 520
const LABEL_GAP_PX = 12 // 문항 이름과 입력 칸 사이 (재고 조정 모달과 같음)
const LINES_MAX_HEIGHT_PX = 220 // 품목이 많으면 상자 안에서 스크롤

// 입고 처리, 주문 취소 모달: 왼쪽 정렬 입력 폼 (재고 조정 모달과 같은 방식)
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
  gap: LABEL_GAP_PX,
})

// 입력 칸 묶음: 처리 중 한 번에 막는 용도라 모양은 없음
export const fields = style({
  display: 'contents',
  minWidth: 0,
  margin: 0,
  padding: 0,
  border: 'none',
})

// 주문 요약: "PO 번호 · 공급사" | 입고 창고 (회색 상자)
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

// 입고할 품목: 요약과 같은 회색 상자, 줄 사이 선 없이 간격으로 구분
export const linesBox = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s12,
  padding: space.s16,
  borderRadius: radius.r8,
  backgroundColor: colors.tile,
})

// "부품 | 입고 수량" 작은 회색 제목
export const linesHeader = style({
  ...typography.label,
  display: 'flex',
  justifyContent: 'space-between',
  color: colors.text3,
})

export const lines = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s12,
  maxHeight: LINES_MAX_HEIGHT_PX,
  margin: 0,
  padding: 0,
  overflowY: 'auto', // 품목이 많으면 상자 안에서 스크롤
  listStyle: 'none',
})

export const line = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: space.s12,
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

export const lineQuantity = style({
  ...typography.label,
  flexShrink: 0,
  color: colors.text1,
  fontVariantNumeric: 'tabular-nums',
})

// 단가가 바뀐 품목 목록: 요약과 같은 회색 상자, 한 줄씩
export const changeBox = style([
  summary,
  { display: 'flex', flexDirection: 'column', gap: space.s8, listStyle: 'none' },
])

// 요약 아래 안내 문단 (확정하면 수정 불가, 확정할 수 없는 이유 등)
export const note = style({
  ...typography.body,
  margin: 0,
  color: colors.text2,
  whiteSpace: 'pre-line',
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
