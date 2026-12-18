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
  color: colors.coral, // 정지 배지 글자와 같은 코랄 빨강 => 오류 문구(red)보다 덜 강하게 보임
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
