import { globalStyle, style } from '@vanilla-extract/css'
import { colors, radius, shadow, space, typography } from '@/shared/styles/tokens.css'

const TRIGGER_HEIGHT_PX = 36 // 테두리는 없어도 누르는 영역은 필터 줄 버튼과 같은 높이
const MENU_WIDTH_PX = 200
const MENU_ITEM_HEIGHT_PX = 40
const MENU_Z_INDEX = 50

// 내보내기 버튼: 다운로드 아이콘 + 글자 + 아래 화살표
// 테두리 없는 고스트 버튼 => 표 위 줄에서 가볍게 보이고, 마우스를 올리거나 메뉴가 열리면 연한 배경으로 버튼임을 표시
export const trigger = style({
  ...typography.labelMedium,
  display: 'inline-flex',
  alignItems: 'center',
  gap: space.s4,
  height: TRIGGER_HEIGHT_PX,
  padding: `0 ${space.s12}`,
  border: 'none',
  borderRadius: radius.r8,
  backgroundColor: 'transparent',
  color: colors.text2,
  cursor: 'default',
  selectors: {
    '&:hover:not(:disabled)': { backgroundColor: colors.tile },
    '&[data-state="open"]': { backgroundColor: colors.tile },
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
    '&:disabled': { color: colors.textDisabled, cursor: 'not-allowed' },
  },
})

// 아이콘은 색이 정해진 SVG 파일이라 글자색을 따라가지 않음 => 비활성일 때는 반투명으로
globalStyle(`${trigger}:disabled img`, {
  opacity: 0.4,
})

// 행 메뉴와 같은 모양: 둥근 흰 카드 + 옅은 그림자
export const content = style({
  zIndex: MENU_Z_INDEX,
  width: MENU_WIDTH_PX,
  padding: space.s8,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r12,
  backgroundColor: colors.surface,
  boxShadow: shadow.menu,
})

// 메뉴 맨 위 범위 안내 ("선택한 3명" / "전체 9명")
export const scope = style({
  ...typography.caption,
  padding: `${space.s4} ${space.s12} ${space.s8}`,
  color: colors.text3,
})

export const item = style({
  ...typography.body,
  display: 'flex',
  alignItems: 'center',
  gap: space.s12,
  height: MENU_ITEM_HEIGHT_PX,
  padding: `0 ${space.s12}`,
  borderRadius: radius.r8,
  color: colors.text1,
  whiteSpace: 'nowrap',
  outline: 'none',
  cursor: 'default',
  selectors: {
    '&[data-highlighted]': { backgroundColor: colors.tint },
  },
})

// 확장자: 항목 이름보다 연하게
export const extension = style({
  ...typography.label,
  color: colors.text3,
})
