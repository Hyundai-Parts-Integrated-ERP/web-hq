import { colors, space, typography } from '@/shared/styles/tokens.css.ts'
import { style } from '@vanilla-extract/css'

export const form = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s20,
})

export const serverError = style({
  ...typography.label,
  margin: 0,
  color: colors.red,
})
