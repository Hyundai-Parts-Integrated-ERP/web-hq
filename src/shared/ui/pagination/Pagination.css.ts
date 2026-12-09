import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const BUTTON_SIZE_PX = 36
const DISABLED_OPACITY = 0.4
const FOCUS_OUTLINE_OFFSET_PX = 2

export const pagination = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  gap: space.s4,
})

const buttonBase = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: BUTTON_SIZE_PX,
  height: BUTTON_SIZE_PX,
  padding: 0,
  cursor: 'default',
  transition: 'background 0.15s',
} as const

const focusRing = {
  outline: `2px solid ${colors.main}`,
  outlineOffset: FOCUS_OUTLINE_OFFSET_PX,
}

// 이전/다음: 테두리 있는 원형 버튼, 마우스를 올리면 회색 면
export const arrow = style({
  ...buttonBase,
  border: `1px solid ${colors.border}`,
  borderRadius: '50%',
  background: colors.surface,
  selectors: {
    '&:hover:not(:disabled)': { background: colors.tile },
    '&:focus-visible': focusRing,
    '&:disabled': { opacity: DISABLED_OPACITY, cursor: 'not-allowed' },
  },
})

export const pageNumber = style({
  ...buttonBase,
  ...typography.bodyMedium,
  border: 'none',
  borderRadius: radius.r8,
  background: 'none',
  color: colors.text3,
  selectors: {
    '&:hover:not([aria-current])': { background: colors.tile },
    '&[aria-current="page"]': {
      ...typography.bodyBold,
      background: colors.tint,
      color: colors.main,
    },
    '&:focus-visible': focusRing,
  },
})
