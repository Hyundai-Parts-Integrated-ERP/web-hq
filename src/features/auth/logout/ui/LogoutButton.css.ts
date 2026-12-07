import { style } from '@vanilla-extract/css'
import { colors, space, typography } from '@/shared/styles/tokens.css'

export const button = style({
  ...typography.labelMedium,
  display: 'inline-flex',
  alignItems: 'center',
  alignSelf: 'center',
  gap: space.s4,
  padding: space.s8,
  border: 'none',
  background: 'none',
  color: colors.main,
  cursor: 'pointer',
  selectors: {
    '&:disabled': { color: colors.textDisabled, cursor: 'default' },
  },
})
