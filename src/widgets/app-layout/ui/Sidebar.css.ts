import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const SIDEBAR_WIDTH_PX = 240
const LOGO_ROW_HEIGHT_PX = 64
const MENU_ITEM_HEIGHT_PX = 42
const MENU_ITEM_GAP_PX = 10
const GROUP_TITLE_TOP_PX = 18
const GROUP_TITLE_BOTTOM_PX = 6
const TENANCY_PADDING_Y_PX = 10
const NAV_ITEM_GAP_PX = 2
const FOOTER_GAP_PX = 10

export const sidebar = style({
  position: 'sticky', // 스크롤을 해도 사이드 바는 고정될 수 있도록 설정
  top: 0,
  display: 'flex',
  flexDirection: 'column',
  flexShrink: 0,
  width: SIDEBAR_WIDTH_PX,
  height: '100dvh',
  borderRight: `1px solid ${colors.border}`,
  backgroundColor: colors.surface,
  overflowY: 'auto',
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
  backgroundColor: colors.tile,
})

export const tenancyText = style({
  display: 'flex',
  flexDirection: 'column',
  minWidth: 0,
})

export const tenancyName = style({
  ...typography.labelMedium,
  color: colors.text1,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

export const tenancyScope = style({
  ...typography.caption,
  color: colors.text3,
})

export const nav = style({
  display: 'flex',
  flexDirection: 'column',
  gap: NAV_ITEM_GAP_PX,
  padding: `${space.s8} ${space.s12}`,
})

export const groupTitle = style({
  ...typography.caption,
  margin: 0,
  padding: `${GROUP_TITLE_TOP_PX}px ${space.s12} ${GROUP_TITLE_BOTTOM_PX}px`,
  color: colors.text3,
})

export const menuItem = style({
  ...typography.body,
  display: 'flex',
  alignItems: 'center',
  gap: MENU_ITEM_GAP_PX,
  height: MENU_ITEM_HEIGHT_PX,
  padding: `0 ${space.s12}`,
  borderRadius: radius.r8,
  color: colors.text2,
  textDecoration: 'none',
  selectors: {
    '&:hover': { backgroundColor: colors.tile },
  },
})

// 지금 보고 있는 화면의 메뉴
export const menuItemActive = style({
  ...typography.bodyBold,
  backgroundColor: colors.tint,
  color: colors.main,
  selectors: {
    '&:hover': { backgroundColor: colors.tint },
  },
})

export const footer = style({
  ...typography.caption,
  display: 'flex',
  flexDirection: 'column',
  gap: FOOTER_GAP_PX,
  marginTop: 'auto', // 고객센터 관련 문구는 사이드 바 아래에 비치되도록 설정
  padding: `${space.s12} ${space.s24} ${space.s20}`,
  color: colors.text3,
})
