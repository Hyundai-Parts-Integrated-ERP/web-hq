import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

export const field = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s8,
})

export const label = style({
  ...typography.labelMedium,
  color: colors.text2,
})

export const inputWrapper = style({
  position: 'relative',
})

export const input = style({
  width: '100%',
  height: 48,
  padding: `0 ${space.s16}`,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r8,
  backgroundColor: colors.surface,
  color: colors.text1,
  selectors: {
    '&::placeholder': { color: colors.textDisabled },
    '&:hover:not(:focus):not(:disabled)': { backgroundColor: colors.tile },
    '&:focus': { outline: 'none', borderColor: colors.main },
    '&[aria-invalid="true"]': { borderColor: colors.red },
    '&:disabled': { background: colors.tile, color: colors.textDisabled },

    //비밀번호 보기 버튼과 글자가 겹치지 않도록 설정
    [`${inputWrapper}:has(button) &`]: { paddingRight: 48 },
  },
})

export const toggle = style({
  position: 'absolute',
  top: '50%',
  right: space.s12,
  transform: 'translateY(-50%)',
  display: 'flex',
  padding: 4,
  border: 'none',
  background: 'none',
  cursor: 'default',
  opacity: 0.5,
  selectors: {
    '&[aria-pressed="true"]': { opacity: 1 },
    '&:focus-visible': {
      outline: `2px solid ${colors.main}`,
      borderRadius: 4,
    },
  },
})

export const error = style({
  ...typography.caption,
  margin: 0,
  color: colors.red,
})
