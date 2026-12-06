import { style } from '@vanilla-extract/css'
import { colors, radius, shadow, space, typography } from '@/shared/styles/tokens.css.ts'

const CARD_WIDTH_PX = 480

export const page = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '100dvh',
  padding: space.s32,
  backgroundColor: colors.background,
})

export const card = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s24,
  width: '100%',
  maxWidth: CARD_WIDTH_PX,
  padding: space.s32,
  borderRadius: radius.r16,
  backgroundColor: colors.surface,
  boxShadow: shadow.card,
})

export const header = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s8,
})

export const title = style({
  ...typography.title,
  margin: 0,
  color: colors.text1,
})

export const description = style({
  ...typography.label,
  margin: 0,
  color: colors.text3,
  wordBreak: 'keep-all',
})
