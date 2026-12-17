import { style } from '@vanilla-extract/css'
import { colors, radius, shadow, space, typography } from '@/shared/styles/tokens.css'

const LIST_GAP_PX = 4
const LIST_Z_INDEX = 200 // Select 목록과 같음
const LIST_MIN_WIDTH_PX = 280 // 검색창이 좁아져도 "부품코드 · 부품명"이 읽히는 폭

// 검색창 + 아래 목록의 기준 틀 (필터 줄의 검색창 폭은 바깥 className이 정함)
export const root = style({
  position: 'relative',
  display: 'flex',
})

export const input = style({
  flex: 1,
  minWidth: 0,
})

// 자동 완성 목록: Select 목록과 같은 흰 카드
export const list = style({
  position: 'absolute',
  top: `calc(100% + ${LIST_GAP_PX}px)`,
  left: 0,
  zIndex: LIST_Z_INDEX,
  width: '100%',
  minWidth: LIST_MIN_WIDTH_PX,
  margin: 0,
  padding: `${space.s4} 0`,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r8,
  background: colors.surface,
  boxShadow: shadow.menu,
  listStyle: 'none',
})

// 한 줄: 부품코드(진하게) · 부품명(회색), 길면 ...으로 줄임
export const option = style({
  ...typography.label,
  display: 'flex',
  alignItems: 'baseline',
  gap: space.s8,
  padding: `${space.s8} ${space.s12}`,
  color: colors.text3,
  cursor: 'default',
  selectors: {
    '&[aria-selected="true"]': { background: colors.tint },
  },
})

export const sku = style({
  ...typography.labelMedium,
  flexShrink: 0,
  color: colors.text1,
})

export const name = style({
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

export const inactive = style({
  flexShrink: 0,
  marginLeft: 'auto',
  color: colors.textDisabled,
})
