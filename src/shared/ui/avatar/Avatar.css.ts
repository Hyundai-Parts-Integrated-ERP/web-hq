import { colors, typography } from '@/shared/styles/tokens.css'
import { style, styleVariants } from '@vanilla-extract/css'

const SMALL_SIZE_PX = 32
const LARGE_SIZE_PX = 64
const XLARGE_SIZE_PX = 112 // 마이페이지 프로필 카드
const XLARGE_FONT_SIZE_PX = 40
const CIRCLE_RADIUS_PERCENT = '50%' // 크기와 상관없이 원형
const ICON_SIZE_PERCENT = '60%' // 사람 아이콘은 동그라미의 60% 크기

const base = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  overflow: 'hidden', // 사진을 원 밖으로 넘치지 않게
  borderRadius: CIRCLE_RADIUS_PERCENT,
  backgroundColor: colors.tint,
  color: colors.main,
})

export const avatar = styleVariants({
  small: [base, { ...typography.labelMedium, width: SMALL_SIZE_PX, height: SMALL_SIZE_PX }],
  large: [base, { ...typography.heading, width: LARGE_SIZE_PX, height: LARGE_SIZE_PX }],
  xlarge: [
    base,
    {
      fontSize: XLARGE_FONT_SIZE_PX,
      fontWeight: 700,
      width: XLARGE_SIZE_PX,
      height: XLARGE_SIZE_PX,
    },
  ],
})

// 사진을 원 크기에 맞춰 채우고 넘치는 부분은 잘라 냄
export const image = style({
  width: '100%',
  height: '100%',
  objectFit: 'cover',
})

// 동그라미 크기에 비례 => 크기가 달라져도 같은 비율로 보임
export const icon = style({
  width: ICON_SIZE_PERCENT,
  height: ICON_SIZE_PERCENT,
})
