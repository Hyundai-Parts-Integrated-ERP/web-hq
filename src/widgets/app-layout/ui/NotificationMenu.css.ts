import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const TRIGGER_SIZE_PX = 40
const MENU_WIDTH_PX = 320
const EMPTY_PADDING_Y_PX = 32

// 아이콘만 있는 원형 버튼
export const trigger = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: TRIGGER_SIZE_PX,
  height: TRIGGER_SIZE_PX,
  padding: 0,
  border: 'none',
  borderRadius: radius.r8,
  background: 'none',
  cursor: 'pointer',
  selectors: {
    '&:hover, &[data-state="open"]': { backgroundColor: colors.tile },
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: 2 },
  },
})

export const content = style({
  width: MENU_WIDTH_PX,
})

export const title = style({
  ...typography.bodyBold,
  padding: `${space.s8} ${space.s16}`,
  color: colors.text1,
})

export const empty = style({
  ...typography.label,
  margin: 0,
  padding: `${EMPTY_PADDING_Y_PX}px ${space.s16}`,
  color: colors.text3,
  textAlign: 'center',
})
