import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const INPUT_HEIGHT_PX = 40
const ICON_LEFT_PX = 12
const INPUT_PADDING_LEFT_PX = 38 // 아이콘 자리

export const wrapper = style({
  position: 'relative',
  display: 'inline-flex',
})

export const icon = style({
  position: 'absolute',
  top: '50%',
  left: ICON_LEFT_PX,
  transform: 'translateY(-50%)',
  pointerEvents: 'none',
})

export const input = style({
  ...typography.body,
  width: '100%',
  height: INPUT_HEIGHT_PX,
  padding: `0 ${space.s12} 0 ${INPUT_PADDING_LEFT_PX}px`,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r8,
  background: colors.surface,
  color: colors.text1,
  selectors: {
    '&::placeholder': { color: colors.text3 },
    '&:hover:not(:focus)': { borderColor: colors.divider },
    '&:focus': {
      outline: 'none',
      borderColor: colors.main,
    },
    //브라우저 기본 X 버튼 가리기
    '&::-webkit-search-cancel-button': { appearance: 'none' },
  },
})
