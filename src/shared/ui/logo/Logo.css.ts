import { space } from '@/shared/styles/tokens.css'
import { style } from '@vanilla-extract/css'

export const logo = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: space.s12,
})

export const symbol = style({
  width: 44,
  height: 'auto',
})

export const wordmark = style({
  width: 136,
  height: 'auto',
})
