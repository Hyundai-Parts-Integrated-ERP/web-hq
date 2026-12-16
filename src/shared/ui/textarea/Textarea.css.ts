import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const MIN_HEIGHT_PX = 88 // 세 줄 정도 보이는 높이

// 테두리, 색, 상태는 Input과 같음
export const textarea = style({
  ...typography.body,
  display: 'block',
  width: '100%',
  minHeight: MIN_HEIGHT_PX,
  padding: `${space.s12} ${space.s16}`,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r8,
  backgroundColor: colors.surface,
  color: colors.text1,
  fontFamily: 'inherit',
  resize: 'vertical',
  selectors: {
    '&::placeholder': { color: colors.textDisabled },
    '&:hover:not(:focus):not(:disabled)': { backgroundColor: colors.tile },
    '&:focus': { outline: 'none', borderColor: colors.main },
    '&[aria-invalid="true"]': { borderColor: colors.red },
    '&:disabled': { background: colors.tile, color: colors.textDisabled },
  },
})
