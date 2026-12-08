import { colors, typography } from '@/shared/styles/tokens.css'
import { style, styleVariants } from '@vanilla-extract/css'

const SMALL_SIZE_PX = 32
const LARGE_SIZE_PX = 64
const CIRCLE_RADIUS_PERCENT = '50%' // 크기와 상관없이 원형

const base = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  borderRadius: CIRCLE_RADIUS_PERCENT,
  backgroundColor: colors.tint,
  color: colors.main,
})

export const avatar = styleVariants({
  small: [base, { ...typography.labelMedium, width: SMALL_SIZE_PX, height: SMALL_SIZE_PX }],
  large: [base, { ...typography.heading, width: LARGE_SIZE_PX, height: LARGE_SIZE_PX }],
})
