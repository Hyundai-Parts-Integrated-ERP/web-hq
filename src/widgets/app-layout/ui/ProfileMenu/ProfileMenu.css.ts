import { style } from '@vanilla-extract/css'
import { colors, radius, shadow, space, typography } from '@/shared/styles/tokens.css'

const MENU_Z_INDEX = 50
const MENU_ITEM_HEIGHT_PX = 44
const PROFILE_MENU_WIDTH_PX = 200 // 아이콘 + 글자가 한 줄에 들어가는 폭 (이름이 짧아도 같은 폭)

// 아바타 + 이름·역할 + 펼침 아이콘 (누르면 메뉴 열림)
export const trigger = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
  padding: `${space.s4} ${space.s8}`,
  border: 'none',
  borderRadius: radius.r8,
  background: 'none',
  color: 'inherit',
  textAlign: 'left',
  cursor: 'default',
  selectors: {
    '&:hover, &[data-state="open"]': { backgroundColor: colors.tile },
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: 2 },
  },
})

export const label = style({
  display: 'flex',
  flexDirection: 'column',
  padding: `${space.s8} ${space.s16}`,
})

export const userName = style({
  ...typography.labelMedium,
  color: colors.text1,
})

export const userRole = style({
  ...typography.caption,
  color: colors.text3,
})

export const content = style({
  zIndex: MENU_Z_INDEX,
  // Select 목록과 같은 모양
  padding: `${space.s4} 0`,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r8,
  backgroundColor: colors.surface,
  boxShadow: shadow.menu,
})

// 프로필 메뉴: 테두리 없이 그림자로 떠 있는 둥근 카드, 항목은 안쪽에 둥근 면 (알림 메뉴와 같은 톤)
// && => 알림 메뉴와 같이 쓰는 content(테두리, 작은 모서리)보다 우선
export const profileContent = style({
  width: PROFILE_MENU_WIDTH_PX,
  selectors: {
    '&&': { padding: space.s8, border: 'none', borderRadius: radius.r16 },
  },
})

// 이름·역할: 항목과 같은 왼쪽 여백
export const profileLabel = style({
  padding: `${space.s8} ${space.s12} ${space.s4}`,
})

// 메뉴 항목: 왼쪽 회색 아이콘 + 글자, 고르면 연한 파랑 둥근 면 + 파란 글자
export const profileItem = style({
  ...typography.bodyMedium,
  display: 'flex',
  alignItems: 'center',
  gap: space.s12,
  height: MENU_ITEM_HEIGHT_PX,
  padding: `0 ${space.s12}`,
  borderRadius: radius.r12,
  color: colors.text2,
  textDecoration: 'none',
  outline: 'none',
  cursor: 'default',
  transition: 'background-color 0.15s, color 0.15s',
  selectors: {
    // 고른 항목: 연한 파랑 면(tint) + 파란 글자
    '&[data-highlighted]': { backgroundColor: colors.tint, color: colors.main },
    '&[data-disabled]': { color: colors.textDisabled },
  },
})

// 아이콘: 평소 조금 흐리게, 고른 항목에서 진하게 (글자와 같이)
export const profileItemIcon = style({
  flexShrink: 0,
  opacity: 0.8,
  selectors: {
    [`${profileItem}[data-highlighted] &`]: { opacity: 1 },
    [`${profileItem}[data-disabled] &`]: { opacity: 0.4 },
  },
})

// 로그아웃 위 구분선: 카드 안쪽 여백만큼 짧게
export const profileSeparator = style({
  height: 1,
  margin: `${space.s4} ${space.s8}`,
  backgroundColor: colors.border,
})
