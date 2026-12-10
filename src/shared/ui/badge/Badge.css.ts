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
  // 파랑 단계: 같은 계열에서 종류만 나눌 때 (연한 면은 진한 파랑 글자, 진한 면은 흰 글자)
  blue50: [base, { backgroundColor: colors.blue50, color: colors.blue900 }],
  blue100: [base, { backgroundColor: colors.blue100, color: colors.blue900 }],
  blue700: [base, { backgroundColor: colors.blue700, color: colors.surface }],
})
