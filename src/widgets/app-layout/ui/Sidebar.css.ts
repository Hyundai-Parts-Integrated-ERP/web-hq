import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const SIDEBAR_WIDTH_PX = 240
const LOGO_ROW_HEIGHT_PX = 56 // 헤더와 같은 높이
const MENU_ITEM_HEIGHT_PX = 42
const MENU_ITEM_GAP_PX = 10
const GROUP_TITLE_TOP_PX = 18
const GROUP_TITLE_BOTTOM_PX = 6
const TENANCY_PADDING_Y_PX = 10
const NAV_ITEM_GAP_PX = 2
const FOOTER_GAP_PX = 10
// 회색 아이콘 SVG의 밝고 어두운 부분을 뒤집어 네이비 배경 위에서 보이게 함 (아이콘 파일을 따로 두지 않음)
// invert: 진한 회색 → 밝게, 연한 면 → 어둡게 / hue-rotate: 뒤집으며 누렇게 변한 색을 다시 푸른 회색으로
const DARK_BG_ICON_FILTER = 'invert(1) hue-rotate(180deg)'
const ICON_OPACITY = 0.8
// 펼침 아이콘은 한 가지 색 선이라 흰색으로 칠함
const WHITE_ICON_FILTER = 'brightness(0) invert(1)'
const CHEVRON_OPACITY = 0.6
// 선택된 메뉴 아이콘: 밝기를 뒤집은 뒤 파란색으로 물들임
// 한 가지 색으로 칠하면 아이콘 안의 연한 면까지 덮여 모양이 뭉개져서 필터로 처리
const ACTIVE_ICON_FILTER = 'invert(1) sepia(1) saturate(6) hue-rotate(185deg)'

export const sidebar = style({
  position: 'sticky', // 스크롤을 해도 사이드 바는 고정될 수 있도록 설정
  top: 0,
  display: 'flex',
  flexDirection: 'column',
  flexShrink: 0,
  width: SIDEBAR_WIDTH_PX,
  height: '100dvh',
  paddingTop: space.s8, // 로고부터 메뉴까지 전체를 살짝 아래로
  backgroundColor: colors.sidebar,
  overflowY: 'auto',
  // 메뉴가 길면 스크롤은 되지만 스크롤바는 숨김
  scrollbarWidth: 'none',
  selectors: {
    '&::-webkit-scrollbar': { display: 'none' },
  },
})

export const logoRow = style({
  display: 'flex',
  alignItems: 'center',
  height: LOGO_ROW_HEIGHT_PX,
  padding: `0 ${space.s20}`,
  flexShrink: 0,
})

export const tenancy = style({
  display: 'flex',
  alignItems: 'center',
  gap: MENU_ITEM_GAP_PX,
  margin: `${space.s4} ${space.s16} ${space.s8}`,
  padding: `${TENANCY_PADDING_Y_PX}px ${space.s12}`,
  borderRadius: radius.r12,
  backgroundColor: colors.sidebarHover,
})

export const tenancyText = style({
  display: 'flex',
  flexDirection: 'column',
  minWidth: 0,
})

export const tenancyName = style({
  ...typography.labelMedium,
  color: colors.surface,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

export const tenancyScope = style({
  ...typography.caption,
  color: colors.sidebarTextMuted,
})

export const nav = style({
  display: 'flex',
  flexDirection: 'column',
  gap: NAV_ITEM_GAP_PX,
  padding: `${space.s8} ${space.s12}`,
})

// 그룹 제목 = 누르면 그룹 메뉴를 접고 펴는 버튼
export const groupButton = style({
  ...typography.caption,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  width: '100%',
  margin: 0,
  padding: `${GROUP_TITLE_TOP_PX}px ${space.s12} ${GROUP_TITLE_BOTTOM_PX}px`,
  border: 'none',
  borderRadius: radius.r8,
  background: 'none',
  color: colors.sidebarTextMuted,
  textAlign: 'left',
  cursor: 'pointer',
  selectors: {
    '&:hover': { color: colors.surface },
    '&:focus-visible': { outline: `2px solid ${colors.surface}`, outlineOffset: -2 },
  },
})

export const menuItem = style({
  ...typography.body,
  display: 'flex',
  alignItems: 'center',
  gap: MENU_ITEM_GAP_PX,
  height: MENU_ITEM_HEIGHT_PX,
  padding: `0 ${space.s12}`,
  borderRadius: radius.r8,
  color: colors.sidebarText,
  textDecoration: 'none',
  selectors: {
    '&:hover': { backgroundColor: colors.sidebarHover },
    '&:focus-visible': { outline: `2px solid ${colors.surface}`, outlineOffset: -2 },
  },
})

// 접힌 그룹 안에 지금 화면이 있으면 그룹 제목을 강조
export const groupButtonActive = style({
  color: colors.surface,
})

export const chevron = style({
  flexShrink: 0,
  filter: WHITE_ICON_FILTER,
  opacity: CHEVRON_OPACITY,
  transition: 'transform 0.15s',
})

export const chevronOpen = style({
  transform: 'rotate(180deg)',
})

// 지금 보고 있는 화면의 메뉴
export const menuItemActive = style({
  ...typography.bodyBold,
  backgroundColor: colors.sidebarActive,
  color: colors.surface,
  selectors: {
    '&:hover': { backgroundColor: colors.sidebarActive },
  },
})

export const menuIcon = style({
  flexShrink: 0,
  filter: DARK_BG_ICON_FILTER,
  opacity: ICON_OPACITY,
  selectors: {
    // 선택된 메뉴의 아이콘은 main 계열 파란색으로 (두 톤 모양은 유지)
    [`${menuItemActive} &`]: { filter: ACTIVE_ICON_FILTER, opacity: 1 },
  },
})

export const footer = style({
  ...typography.caption,
  display: 'flex',
  flexDirection: 'column',
  gap: FOOTER_GAP_PX,
  marginTop: 'auto', // 고객센터 관련 문구는 사이드 바 아래에 비치되도록 설정
  padding: `${space.s12} ${space.s24} ${space.s20}`,
  color: colors.sidebarTextMuted,
})
