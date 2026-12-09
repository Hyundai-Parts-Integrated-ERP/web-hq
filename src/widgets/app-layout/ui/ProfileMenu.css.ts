import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const MENU_MIN_WIDTH_PX = 180
const MENU_Z_INDEX = 50
const MENU_SHADOW = `0 8px 24px color-mix(in srgb, ${colors.gray950} 12%, transparent)`

// 아바타 + 이름·역할 + 펼침 아이콘 (누르면 메뉴 열림)
export const trigger = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
  padding: `${space.s4} ${space.s8}`,
  border: 'none',
  borderRadius: radius.r8,
  background: 'none',
  color: 'inherit',
  textAlign: 'left',
  cursor: 'pointer',
  selectors: {
    '&:hover, &[data-state="open"]': { backgroundColor: colors.tile },
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: 2 },
  },
})

export const label = style({
  display: 'flex',
  flexDirection: 'column',
  padding: `${space.s8} ${space.s12}`,
})

export const userName = style({
  ...typography.labelMedium,
  color: colors.text1,
})

export const userRole = style({
  ...typography.caption,
  color: colors.text3,
})

export const content = style({
  zIndex: MENU_Z_INDEX,
  minWidth: MENU_MIN_WIDTH_PX,
  padding: space.s4,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r12,
  backgroundColor: colors.surface,
  boxShadow: MENU_SHADOW,
})

export const item = style({
  ...typography.body,
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
  padding: `${space.s8} ${space.s12}`,
  borderRadius: radius.r8,
  color: colors.text1,
  textDecoration: 'none',
  outline: 'none',
  cursor: 'pointer',
  selectors: {
    // 마우스를 올리거나 키보드로 고른 항목
    '&[data-highlighted]': { backgroundColor: colors.tile },
    '&[data-disabled]': { color: colors.textDisabled, cursor: 'default' },
  },
})

export const separator = style({
  height: 1,
  margin: `${space.s4} 0`,
  backgroundColor: colors.border,
})
