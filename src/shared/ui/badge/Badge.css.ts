import { style, styleVariants } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const BADGE_HEIGHT_PX = 22

const SUCCESS_TEXT = '#256A4D'
const SUCCESS_BACKGROUND = '#EEF5F1'

const base = style({
  ...typography.badge,
  display: 'inline-flex',
  alignItems: 'center',
  height: BADGE_HEIGHT_PX,
  padding: `0 ${space.s8}`,
  borderRadius: radius.r8,
  whiteSpace: 'nowrap',
})

export const badge = styleVariants({
  primary: [base, { backgroundColor: colors.tint, color: colors.main }],
  success: [base, { backgroundColor: SUCCESS_BACKGROUND, color: SUCCESS_TEXT }],
  warning: [base, { backgroundColor: colors.amberTint, color: colors.amber }],
  danger: [base, { backgroundColor: colors.redTint, color: colors.red }],
})
