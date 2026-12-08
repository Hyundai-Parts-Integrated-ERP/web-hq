import { space } from '@/shared/styles/tokens.css'
import { style, styleVariants } from '@vanilla-extract/css'

const SYMBOL_MEDIUM_WIDTH_PX = 44
const SYMBOL_SMALL_WIDTH_PX = 26
const WORDMARK_MEDIUM_WIDTH_PX = 136
const WORDMARK_SMALL_WIDTH_PX = 80

export const logo = style({
  display: 'inline-flex',
  alignItems: 'center',
})

// medium: 로그인·비밀번호 변경 화면, small: 사이드바
export const gap = styleVariants({
  medium: { gap: space.s12 },
  small: { gap: space.s8 },
})

export const symbol = styleVariants({
  medium: { width: SYMBOL_MEDIUM_WIDTH_PX, height: 'auto' },
  small: { width: SYMBOL_SMALL_WIDTH_PX, height: 'auto' },
})

export const wordmark = styleVariants({
  medium: { width: WORDMARK_MEDIUM_WIDTH_PX, height: 'auto' },
  small: { width: WORDMARK_SMALL_WIDTH_PX, height: 'auto' },
})
