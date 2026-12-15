import { style } from '@vanilla-extract/css'
import { colors, radius, shadow, space, typography } from '@/shared/styles/tokens.css'

const MENU_Z_INDEX = 50
const MENU_ITEM_HEIGHT_PX = 40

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

// 프로필 메뉴 폭을 위의 프로필 버튼 폭과 같게 맞춤 (Radix가 버튼 폭을 변수로 알려 줌)
export const profileContent = style({
  width: 'var(--radix-dropdown-menu-trigger-width)',
})

export const item = style({
  ...typography.body,
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
  height: MENU_ITEM_HEIGHT_PX,
  padding: `0 ${space.s16}`,
  color: colors.text2,
  textDecoration: 'none',
  outline: 'none',
  cursor: 'default',
  selectors: {
    // 마우스를 올리거나 키보드로 고른 항목
    '&[data-highlighted]': { backgroundColor: colors.tint },
    '&[data-disabled]': { color: colors.textDisabled, cursor: 'default' },
  },
})

export const separator = style({
  height: 1,
  margin: `${space.s4} 0`,
  backgroundColor: colors.border,
})
