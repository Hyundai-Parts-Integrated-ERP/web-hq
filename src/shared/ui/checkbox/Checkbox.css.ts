import { style } from '@vanilla-extract/css'
import { colors, space, typography } from '@/shared/styles/tokens.css'

const BOX_SIZE_PX = 20
const BOX_RADIUS_PX = 4
const FOCUS_OUTLINE_OFFSET_PX = 2

export const field = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: space.s8,
})

export const box = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: BOX_SIZE_PX,
  height: BOX_SIZE_PX,
  padding: 0,
  border: `1px solid ${colors.divider}`,
  borderRadius: BOX_RADIUS_PX,
  background: colors.surface,
  cursor: 'default',
  transition: 'background 0.15s, border-color 0.15s',
  selectors: {
    '&:hover:not(:disabled)': { borderColor: colors.main },
    '&[data-state="checked"]': { background: colors.main, borderColor: colors.main },
    '&:focus-visible': {
      outline: `2px solid ${colors.main}`,
      outlineOffset: FOCUS_OUTLINE_OFFSET_PX,
    },
    // 선택할 수 없음 / 선택된 채로 해제할 수 없음 모두 회색으로 보임
    '&:disabled': { background: colors.tile, borderColor: colors.border, cursor: 'not-allowed' },
    '&:disabled[data-state="checked"]': { background: colors.border },
  },
})

export const indicator = style({
  display: 'flex',
})

export const label = style({
  ...typography.body,
  color: colors.text1,
  selectors: {
    [`${box}:disabled + &`]: { color: colors.textDisabled },
  },
})
