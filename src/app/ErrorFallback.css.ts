import { style } from '@vanilla-extract/css'
import { colors, space, typography } from '@/shared/styles/tokens.css'

// 화면 가운데에 제목 + 새로고침
export const page = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: space.s20,
  minHeight: '100dvh',
  backgroundColor: colors.background,
})

export const title = style({
  ...typography.title,
  margin: 0,
  color: colors.text1,
})
