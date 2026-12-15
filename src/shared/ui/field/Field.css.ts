import { style } from '@vanilla-extract/css'
import { colors, space, typography } from '@/shared/styles/tokens.css'

export const field = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s8,
})

export const label = style({
  ...typography.labelMedium,
  color: colors.text2,
})

export const required = style({
  marginLeft: space.s4,
  color: colors.red,
})

// 입력 규칙 안내 (예: 사번 형식)
export const hint = style({
  ...typography.caption,
  margin: 0,
  color: colors.text3,
})

export const error = style({
  ...typography.caption,
  margin: 0,
  color: colors.red,
})
