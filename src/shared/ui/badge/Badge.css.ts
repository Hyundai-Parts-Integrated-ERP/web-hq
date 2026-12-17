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
  // 연두 면 + 진한 초록 글자 (재고 정상)
  lime: [base, { backgroundColor: colors.limeTint, color: colors.lime }],
  warning: [base, { backgroundColor: colors.amberTint, color: colors.amber }],
  danger: [base, { backgroundColor: colors.redTint, color: colors.red }],
  coral: [base, { backgroundColor: colors.redTint, color: colors.coral }],
  // 크림색 면 + 주황 글자 (변경 대기)
  orange: [base, { backgroundColor: colors.cream, color: colors.orange }],
  // 연보라 면 + 진한 보라 글자 (재고 조정처럼 파랑 계열과 구분해야 하는 종류)
  purple: [base, { backgroundColor: colors.purple300, color: colors.purple700 }],
  neutral: [base, { backgroundColor: colors.tile, color: colors.text2 }],
  // 연한 회색: 표처럼 배지가 많은 곳에서 덜 눈에 띄어야 할 때 (지점 역할, 정지 상태)
  muted: [
    base,
    {
      backgroundColor: colors.gray50,
      color: colors.text3,
    },
  ],
  // 파랑 단계: 같은 계열에서 종류만 나눌 때 (연한 면은 진한 파랑 글자, 진한 면은 흰 글자)
  blue50: [base, { backgroundColor: colors.blue50, color: colors.blue900 }],
  blue100: [base, { backgroundColor: colors.blue100, color: colors.blue900 }],
  blue700: [base, { backgroundColor: colors.blue700, color: colors.surface }],
})
