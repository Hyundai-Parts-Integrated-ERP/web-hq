import { globalStyle, style } from '@vanilla-extract/css'
import { colors, radius, shadow, space, typography } from '@/shared/styles/tokens.css'

const TRIGGER_SIZE_PX = 32
const MENU_WIDTH_PX = 220
const MENU_ITEM_HEIGHT_PX = 40
const MENU_Z_INDEX = 50
const TRIGGER_SHIFT_LEFT_PX = 12 // 표 오른쪽 끝에 붙어 보이지 않게 왼쪽으로 조금 당김

// ⋯ 버튼: 아이콘만 (누르거나 메뉴가 열려 있어도 배경 면 없음)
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
  position: 'relative',
  left: -TRIGGER_SHIFT_LEFT_PX,
  selectors: {
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
  },
})

// 둥근 흰 카드 + 옅은 그림자, 항목은 안쪽에서 둥근 사각으로 강조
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
  justifyContent: 'space-between',
  gap: space.s8,
  height: MENU_ITEM_HEIGHT_PX,
  padding: `0 ${space.s12}`,
  borderRadius: radius.r8,
  color: colors.text1,
  whiteSpace: 'nowrap', // 항목과 이유가 두 줄로 꺾이지 않게
  outline: 'none',
  cursor: 'default',
  selectors: {
    '&[data-highlighted]': { backgroundColor: colors.tint },
    '&[data-disabled]': { color: colors.textDisabled },
  },
})

// 아이콘 + 글자
export const label = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: space.s12,
})

// 아이콘은 색이 정해진 SVG 파일이라 글자색을 따라가지 않음 => 비활성 항목은 반투명으로
globalStyle(`${item}[data-disabled] img`, {
  opacity: 0.4,
})

// 정지처럼 되돌리기 어려운 동작은 빨간 글자
export const dangerItem = style({
  color: colors.coral,
})
