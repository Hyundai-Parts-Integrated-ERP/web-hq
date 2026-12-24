import { style } from '@vanilla-extract/css'
import { colors, space, typography } from '@/shared/styles/tokens.css'

const COUNT_SIZE_PX = 28
const FOCUS_OUTLINE_OFFSET_PX = 2
const FOCUS_RADIUS_PX = 4 // radius 토큰에 4px이 없어서 상수로

export const list = style({
  display: 'flex',
  gap: space.s24,
})

export const trigger = style({
  ...typography.title,
  display: 'inline-flex',
  alignItems: 'center',
  gap: space.s8,
  padding: 0,
  border: 'none',
  background: 'none',
  color: colors.text3, // 고르지 않은 탭도 명암 대비 4.5:1 이상
  whiteSpace: 'nowrap',
  transition: 'color 0.15s',
  selectors: {
    '&:hover': { color: colors.text2 },
    '&[data-state="active"]': { color: colors.text1 },
    '&:focus-visible': {
      outline: `2px solid ${colors.main}`,
      outlineOffset: FOCUS_OUTLINE_OFFSET_PX,
      borderRadius: FOCUS_RADIUS_PX,
    },
  },
})

export const count = style({
  ...typography.bodyBold,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: COUNT_SIZE_PX,
  height: COUNT_SIZE_PX,
  padding: `0 ${space.s8}`,
  borderRadius: COUNT_SIZE_PX / 2,
  background: colors.gray400,
  color: colors.surface,
  transition: 'background 0.15s',
  selectors: {
    [`${trigger}:hover &`]: { background: colors.gray600 },
    [`${trigger}[data-state="active"] &`]: { background: colors.gray800 },
  },
})

export const content = style({
  marginTop: space.s20,
  outline: 'none',
})
