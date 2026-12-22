import { style } from '@vanilla-extract/css'
import { colors, space, typography } from '@/shared/styles/tokens.css'

const CIRCLE_SIZE_PX = 20
const DOT_SIZE_PX = 10
const FOCUS_OUTLINE_OFFSET_PX = 2

export const group = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s12,
})

export const field = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: space.s8,
})

export const circle = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: CIRCLE_SIZE_PX,
  height: CIRCLE_SIZE_PX,
  padding: 0,
  border: `1px solid ${colors.divider}`,
  borderRadius: '50%',
  background: colors.surface,
  selectors: {
    '&:hover:not(:disabled)': { borderColor: colors.main },
    '&[data-state="checked"]': { borderColor: colors.main, borderWidth: 2 },
    '&:focus-visible': {
      outline: `2px solid ${colors.main}`,
      outlineOffset: FOCUS_OUTLINE_OFFSET_PX,
    },
    '&:disabled': { background: colors.tile, borderColor: colors.border, cursor: 'not-allowed' },
  },
})

export const dot = style({
  width: DOT_SIZE_PX,
  height: DOT_SIZE_PX,
  borderRadius: '50%',
  background: colors.main,
})

export const label = style({
  ...typography.body,
  color: colors.text1,
  cursor: 'pointer', // 글자를 눌러도 선택됨
  selectors: {
    [`${circle}:disabled + &`]: { color: colors.textDisabled, cursor: 'default' },
    'fieldset:disabled &': { cursor: 'default' },
  },
})
