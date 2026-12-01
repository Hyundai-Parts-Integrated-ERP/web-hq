import { globalStyle } from '@vanilla-extract/css'
import { colors, fontFamily, typography } from '../../shared/styles/tokens.css.ts'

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
