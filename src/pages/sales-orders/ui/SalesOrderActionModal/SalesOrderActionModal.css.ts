import { globalStyle, style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'
import { field as fieldStyle } from '@/shared/ui/field/Field.css'

const MODAL_WIDTH_PX = 520
const LINES_MAX_HEIGHT_PX = 220 // 품목이 많으면 상자 안에서 스크롤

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

// 승인할 부품의 재고: 요약과 같은 회색 상자, 줄 사이 선 없이 간격으로 구분
export const linesBox = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s12,
  padding: space.s16,
  borderRadius: radius.r8,
  backgroundColor: colors.tile,
})

// "부품 | 요청 / 가용" 작은 회색 제목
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

// 부족한 부품: 요청 / 가용 옆 "부족 N" (취소 배지와 같은 코랄)
export const shortage = style({
  marginLeft: space.s8,
  color: colors.coral,
  fontWeight: 600,
})

// 거절 사유 Select: 모달 폭 전체
export const reasonSelect = style({
  width: '100%',
})
