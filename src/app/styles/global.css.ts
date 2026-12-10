import { globalStyle } from '@vanilla-extract/css'
import { colors, fontFamily, typography } from '@/shared/styles/tokens.css'

globalStyle('*, *::before, *::after', {
  boxSizing: 'border-box',
})

globalStyle('body', {
  margin: 0,
  backgroundColor: colors.background,
  color: colors.text1,
  fontFamily: fontFamily.base,
  ...typography.body,
})

globalStyle('button, input, textarea, select', {
  font: 'inherit',
})

// 링크도 버튼과 같이 기본 화살표 커서 (사이드바 메뉴, 프로필 메뉴의 마이페이지 등)
globalStyle('a', {
  cursor: 'default',
})
