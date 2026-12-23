import { style } from '@vanilla-extract/css'
import { colors, radius, shadow, space, typography } from '@/shared/styles/tokens.css'

const TRIGGER_HEIGHT_PX = 40
const TRIGGER_MIN_WIDTH_PX = 160
const ITEM_HEIGHT_PX = 40
const MENU_VISIBLE_ITEMS = 8 // 직급(8개)처럼 짧은 목록은 잘리지 않고 다 보이게, 더 길면 스크롤
const MENU_PADDING_PX = 8 // 위아래 안쪽 여백 4 + 4
const MENU_MAX_HEIGHT_PX = ITEM_HEIGHT_PX * MENU_VISIBLE_ITEMS + MENU_PADDING_PX + 2 // + 위아래 테두리
const MENU_Z_INDEX = 200 // 모달(배경 100, 상자 101) 안에서 열어도 위에 보이게

export const trigger = style({
  ...typography.body,
  display: 'inline-flex',
  alignItems: 'center',
  gap: space.s8,
  minWidth: TRIGGER_MIN_WIDTH_PX,
  height: TRIGGER_HEIGHT_PX,
  padding: `0 ${space.s12}`,
  // 채움형 (Input과 같음): 테두리 없이 회색 면, 오류일 때만 빨강 테두리
  border: '1px solid transparent',
  borderRadius: radius.r8,
  background: colors.tile,
  color: colors.text1,
  selectors: {
    '&:hover:not(:disabled), &[data-state="open"], &:focus-visible': {
      outline: 'none',
      background: colors.secondary,
    },
    '&[data-placeholder]': { color: colors.text3 },
    '&[aria-invalid="true"]': { borderColor: colors.red },
    '&:disabled': { color: colors.textDisabled, cursor: 'not-allowed' },
  },
})

export const value = style({
  flex: 1,
  overflow: 'hidden',
  textAlign: 'left',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

export const chevron = style({
  display: 'flex',
  transition: 'transform 0.15s',
  selectors: {
    [`${trigger}[data-state="open"] &`]: { transform: 'rotate(180deg)' },
  },
})

export const content = style({
  zIndex: MENU_Z_INDEX,
  // 목록 폭을 버튼 폭에 맞춤
  width: 'var(--radix-select-trigger-width)',
  maxHeight: `min(${MENU_MAX_HEIGHT_PX}px, var(--radix-select-content-available-height))`,
  overflow: 'hidden',
  padding: `${space.s4} 0`,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r8,
  background: colors.surface,
  boxShadow: shadow.menu,
})

export const item = style({
  ...typography.body,
  display: 'flex',
  alignItems: 'center',
  height: ITEM_HEIGHT_PX,
  padding: `0 ${space.s16}`,
  color: colors.text2,
  outline: 'none',
  selectors: {
    '&[data-highlighted]': { background: colors.tint },
    '&[data-state="checked"]': { ...typography.bodyBold, color: colors.main },
    '&[data-disabled]': { color: colors.textDisabled },
  },
})
