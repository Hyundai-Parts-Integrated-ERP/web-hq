import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const TOOLTIP_Z_INDEX = 300 // 서랍(91), 모달(101), 메뉴(200)보다 위

export const trigger = style({
  outline: 'none',
  selectors: {
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: 2, borderRadius: 4 },
  },
})

// 진한 면 + 흰 글자 작은 말풍선
export const content = style({
  ...typography.caption,
  zIndex: TOOLTIP_Z_INDEX,
  padding: `${space.s4} ${space.s8}`,
  borderRadius: radius.r8,
  backgroundColor: colors.gray900,
  color: colors.surface,
  fontVariantNumeric: 'tabular-nums',
})
