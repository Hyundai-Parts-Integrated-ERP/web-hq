import { space } from '@/shared/styles/tokens.css'
import { style, styleVariants } from '@vanilla-extract/css'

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
  medium: { width: 44, height: 'auto' },
  small: { width: 26, height: 'auto' },
})

export const wordmark = styleVariants({
  medium: { width: 136, height: 'auto' },
  small: { width: 80, height: 'auto' },
})
