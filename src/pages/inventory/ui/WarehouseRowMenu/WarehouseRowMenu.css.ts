import { style } from '@vanilla-extract/css'
import { colors, radius, shadow, space, typography } from '@/shared/styles/tokens.css'

// 부품 마스터 행 메뉴와 같은 크기, 모양
const TRIGGER_SIZE_PX = 32
const MENU_WIDTH_PX = 160
const MENU_ITEM_HEIGHT_PX = 40
const MENU_Z_INDEX = 95 // 서랍(91)보다 위, 모달(100)보다 아래

// ⋯ 버튼: 아이콘만
export const trigger = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: TRIGGER_SIZE_PX,
  height: TRIGGER_SIZE_PX,
  padding: 0,
  border: 'none',
  borderRadius: radius.r8,
  background: 'none',
  cursor: 'default',
  verticalAlign: 'middle', // 표 칸 안에서 위로 뜨지 않게
  selectors: {
    '&:hover': { background: colors.tile },
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
  },
})

export const content = style({
  zIndex: MENU_Z_INDEX,
  width: MENU_WIDTH_PX,
  padding: space.s8,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r12,
  backgroundColor: colors.surface,
  boxShadow: shadow.menu,
})

export const item = style({
  ...typography.body,
  display: 'flex',
  alignItems: 'center',
  height: MENU_ITEM_HEIGHT_PX,
  padding: `0 ${space.s12}`,
  borderRadius: radius.r8,
  color: colors.text1,
  whiteSpace: 'nowrap',
  outline: 'none',
  cursor: 'default',
  selectors: {
    '&[data-highlighted]': { backgroundColor: colors.tint },
    '&[data-disabled]': { color: colors.textDisabled },
  },
})
