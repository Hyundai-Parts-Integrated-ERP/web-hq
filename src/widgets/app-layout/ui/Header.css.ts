import { colors, space, typography } from '@/shared/styles/tokens.css'
import { style } from '@vanilla-extract/css'

const HEADER_HEIGHT_PX = 64
const HEADER_PADDING_X_PX = 40

export const header = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
  height: HEADER_HEIGHT_PX,
  padding: `0 ${HEADER_PADDING_X_PX}px`,
  borderBottom: `1px solid ${colors.border}`,
  backgroundColor: colors.surface,
})

export const title = style({
  ...typography.labelMedium,
  margin: 0,
  marginRight: 'auto',
  color: colors.text1,
})

export const userChip = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
  paddingLeft: space.s8,
  color: 'inherit',
  textDecoration: 'none',
})

export const userText = style({
  display: 'flex',
  flexDirection: 'column',
})

export const userName = style({
  ...typography.labelMedium,
  color: colors.text1,
})

export const userRole = style({
  ...typography.caption,
  color: colors.text3,
})
