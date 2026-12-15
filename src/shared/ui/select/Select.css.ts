import { style } from '@vanilla-extract/css'
import { colors, radius, shadow, space, typography } from '@/shared/styles/tokens.css'

const TRIGGER_HEIGHT_PX = 40
const TRIGGER_MIN_WIDTH_PX = 160
const ITEM_HEIGHT_PX = 40
const MENU_MAX_HEIGHT_PX = 280
const MENU_Z_INDEX = 200 // 모달(배경 100, 상자 101) 안에서 열어도 위에 보이게

export const trigger = style({
  ...typography.body,
  display: 'inline-flex',
  alignItems: 'center',
  gap: space.s8,
  minWidth: TRIGGER_MIN_WIDTH_PX,
  height: TRIGGER_HEIGHT_PX,
  padding: `0 ${space.s12}`,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r8,
  background: colors.surface,
  color: colors.text1,
  cursor: 'default',
  selectors: {
    '&:hover:not(:disabled)': { borderColor: colors.divider },
    '&[data-state="open"], &:focus-visible': { outline: 'none', borderColor: colors.main },
    '&[data-placeholder]': { color: colors.text3 },
    '&[aria-invalid="true"]': { borderColor: colors.red },
    '&:disabled': { background: colors.tile, color: colors.textDisabled, cursor: 'not-allowed' },
  },
})

export const value = style({
  flex: 1,
  overflow: 'hidden',
  textAlign: 'left',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

export const chevron = style({
  display: 'flex',
  transition: 'transform 0.15s',
  selectors: {
    [`${trigger}[data-state="open"] &`]: { transform: 'rotate(180deg)' },
  },
})

export const content = style({
  zIndex: MENU_Z_INDEX,
  // 목록 폭을 버튼 폭에 맞춤
  width: 'var(--radix-select-trigger-width)',
  maxHeight: `min(${MENU_MAX_HEIGHT_PX}px, var(--radix-select-content-available-height))`,
  overflow: 'hidden',
  padding: `${space.s4} 0`,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r8,
  background: colors.surface,
  boxShadow: shadow.menu,
})

export const item = style({
  ...typography.body,
  display: 'flex',
  alignItems: 'center',
  height: ITEM_HEIGHT_PX,
  padding: `0 ${space.s16}`,
  color: colors.text2,
  outline: 'none',
  cursor: 'default',
  selectors: {
    '&[data-highlighted]': { background: colors.tint },
    '&[data-state="checked"]': { ...typography.bodyBold, color: colors.main },
    '&[data-disabled]': { color: colors.textDisabled },
  },
})
