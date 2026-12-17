import { globalStyle, style } from '@vanilla-extract/css'
import { colors, radius, shadow, space, typography } from '@/shared/styles/tokens.css'

const TRIGGER_HEIGHT_PX = 40 // 공통 Input, Select와 같은 높이 (필터 줄은 className으로 줄임)
const PANEL_WIDTH_PX = 280
const DAY_SIZE_PX = 34
const WEEKDAY_HEIGHT_PX = 28 // 요일 줄은 날짜보다 낮게
const ROW_GAP_PX = 6 // 날짜 줄 사이를 넉넉히 => 세로로 덜 빽빽하게
const NAV_BUTTON_SIZE_PX = 28
const PANEL_Z_INDEX = 200 // Select 목록과 같음 => 모달 안에서 열어도 위에

// 날짜 칸: 공통 Select와 같은 채움형 (회색 면, 열리면 한 단계 진하게, 오류일 때만 코랄 테두리)
export const trigger = style({
  ...typography.body,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: space.s8,
  height: TRIGGER_HEIGHT_PX,
  padding: `0 ${space.s12}`,
  border: '1px solid transparent',
  borderRadius: radius.r8,
  background: colors.tile,
  color: colors.text1,
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
  cursor: 'default',
  selectors: {
    '&:hover:not(:disabled), &[data-state="open"]': { background: colors.secondary },
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
    '&[aria-invalid="true"]': { borderColor: colors.coral },
    '&:disabled': { color: colors.textDisabled, cursor: 'not-allowed' },
  },
})

export const placeholder = style({
  color: colors.text3,
})

// 아래 화살표: 열리면 위로 (공통 Select와 같음)
export const chevron = style({
  display: 'flex',
  transition: 'transform 0.15s',
  selectors: {
    [`${trigger}[data-state="open"] &`]: { transform: 'rotate(180deg)' },
  },
})

// 달력 판: 흰 카드 + 메뉴 그림자 (Select 목록, 행 메뉴와 같은 모양)
export const panel = style({
  zIndex: PANEL_Z_INDEX,
  display: 'flex',
  flexDirection: 'column',
  gap: space.s12,
  width: PANEL_WIDTH_PX,
  padding: `${space.s16} ${space.s12}`,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r16,
  background: colors.surface,
  boxShadow: shadow.menu,
})

// 윗줄: ‹ 2026년 5월 ›
export const header = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
})

export const month = style({
  ...typography.bodyBold,
  margin: 0,
  color: colors.text1,
})

export const navButton = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: NAV_BUTTON_SIZE_PX,
  height: NAV_BUTTON_SIZE_PX,
  padding: 0,
  border: 'none',
  borderRadius: radius.r8,
  background: 'none',
  cursor: 'default',
  selectors: {
    '&:hover:not(:disabled)': { background: colors.tile },
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
    '&:disabled': { opacity: 0.3 },
  },
})

// 요일 + 날짜 7칸 격자
export const grid = style({
  display: 'grid',
  // 7칸이 판 폭을 똑같이 나눠 가짐 => 양옆 여백 없이 넓게
  gridTemplateColumns: 'repeat(7, 1fr)',
  justifyItems: 'center',
  rowGap: ROW_GAP_PX,
})

export const weekday = style({
  ...typography.label,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: WEEKDAY_HEIGHT_PX,
  color: colors.text3,
})

// 날짜: 동그라미, 고르면 파란 면 + 흰 글자, 고를 수 없는 날은 연한 회색
export const day = style({
  ...typography.body,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: DAY_SIZE_PX,
  height: DAY_SIZE_PX,
  padding: 0,
  border: 'none',
  borderRadius: '50%',
  background: 'none',
  color: colors.text1,
  fontVariantNumeric: 'tabular-nums',
  cursor: 'default',
  selectors: {
    '&:hover:not(:disabled):not([aria-pressed="true"])': { background: colors.tint },
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: 1 },
    '&:disabled': { color: colors.textDisabled, cursor: 'not-allowed' },
    '&[aria-pressed="true"]': {
      ...typography.bodyBold,
      background: colors.main,
      color: colors.surface,
    },
  },
})

// 오늘: 파란 글자 (고른 날이면 흰 글자가 우선)
export const today = style({
  selectors: {
    '&:not([aria-pressed="true"])': { color: colors.main, fontWeight: 700 },
  },
})

globalStyle(`${navButton} img`, { display: 'block' })
