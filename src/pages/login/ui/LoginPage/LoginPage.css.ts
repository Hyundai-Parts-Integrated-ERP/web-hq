import { style } from '@vanilla-extract/css'
import { colors, space, typography } from '@/shared/styles/tokens.css'

const BRAND_PANEL_WIDTH_PX = 480
const FORM_WIDTH_PX = 400
// 이 너비보다 좁아지면 왼쪽 파란 패널을 숨기고 폼만 보여주는 방향으로
const HIDE_BRAND_PANEL_MAX_WIDTH = '1024px'

export const page = style({
  display: 'flex',
  minHeight: '100dvh',
  background: colors.surface,
})

export const brandPanel = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: BRAND_PANEL_WIDTH_PX,
  backgroundColor: colors.sidebar,
  '@media': {
    [`(max-width: ${HIDE_BRAND_PANEL_MAX_WIDTH})`]: { display: 'none' },
  },
})

export const formArea = style({
  display: 'flex',
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
  padding: space.s32,
})

export const formBox = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s20,
  width: '100%',
  maxWidth: FORM_WIDTH_PX,
})

export const header = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s8,
})

export const title = style({
  margin: 0,
  fontSize: 26,
  lineHeight: '34px',
  fontWeight: 700,
  color: colors.text1,
})

export const description = style({
  ...typography.body,
  margin: 0,
  color: colors.text3,
})

export const help = style({
  ...typography.label,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  margin: 0,
  color: colors.text3,
})
