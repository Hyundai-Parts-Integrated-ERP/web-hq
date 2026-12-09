import { style, styleVariants } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const BADGE_HEIGHT_PX = 22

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
  success: [base, { backgroundColor: colors.greenTint, color: colors.green }],
  warning: [base, { backgroundColor: colors.amberTint, color: colors.amber }],
  danger: [base, { backgroundColor: colors.redTint, color: colors.red }],
  neutral: [base, { backgroundColor: colors.tile, color: colors.text2 }],
})
