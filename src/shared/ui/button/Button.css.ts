import { colors, radius, space, typography } from '@/shared/styles/tokens.css'
import { style } from '@vanilla-extract/css'

const BUTTON_HEIGHT_PX = 48
const HOVER_DARKEN = `color-mix(in srgb, ${colors.main} 90%, black)`
const ACTIVE_DARKEN = `color-mix(in srgb, ${colors.main} 80%, black)`
const FOCUS_OUTLINE_OFFSET_PX = 2

export const button = style({
  ...typography.bodyBold,
  width: '100%',
  height: BUTTON_HEIGHT_PX,
  padding: `0 ${space.s20}`,
  border: 'none',
  borderRadius: radius.r8,
  background: colors.main,
  color: colors.surface,
  cursor: 'default',
  transition: 'background 0.15s',
  selectors: {
    '&:hover:not(:disabled)': { background: HOVER_DARKEN },
    '&:active:not(:disabled)': { background: ACTIVE_DARKEN },
    '&:focus-visible': {
      outline: `2px solid ${colors.main}`,
      outlineOffset: FOCUS_OUTLINE_OFFSET_PX,
    },
    '&:disabled': { background: colors.mainDisabled, cursor: 'not-allowed' },
  },
})
