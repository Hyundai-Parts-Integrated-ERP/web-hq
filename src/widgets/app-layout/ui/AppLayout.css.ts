import { style } from '@vanilla-extract/css'
import { space } from '@/shared/styles/tokens.css'

const CONTENT_PADDING_X_PX = 40
const CONTENT_PADDING_BOTTOM_PX = 48

export const layout = style({
  display: 'flex',
  minHeight: '100dvh',
})

export const main = style({
  display: 'flex',
  flexDirection: 'column',
  flex: 1,
  minWidth: 0,
})

export const content = style({
  padding: `${space.s32} ${CONTENT_PADDING_X_PX}px ${CONTENT_PADDING_BOTTOM_PX}px`,
})
