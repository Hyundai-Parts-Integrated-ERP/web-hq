import { colors, radius, space, typography } from '@/shared/styles/tokens.css'
import { style, styleVariants } from '@vanilla-extract/css'

const BUTTON_HEIGHT_PX = 48
const MEDIUM_BUTTON_HEIGHT_PX = 40
const FOCUS_OUTLINE_OFFSET_PX = 2
const DARK_BUTTON_COLOR = colors.gray800

const darken = (color: string, percent: number) =>
  `color-mix(in srgb, ${color} ${100 - percent}%, black)`

const base = style({
  border: '1px solid transparent',
  borderRadius: radius.r8,
  cursor: 'default',
  transition: 'background 0.15s, border-color 0.15s, color 0.15s',
  selectors: {
    '&:focus-visible': {
      outline: `2px solid ${colors.main}`,
      outlineOffset: FOCUS_OUTLINE_OFFSET_PX,
    },
    // 비활성은 종류와 상관없이 같은 회색 버튼으로 보임
    '&:disabled': {
      background: colors.tile,
      borderColor: colors.border,
      color: colors.textDisabled,
      cursor: 'not-allowed',
    },
  },
})

// primary: 주 행동 / dark: 강조 / navy: 로그인 / outline: 보조 행동 / secondary: 취소, 닫기
// dangerWeak: 되돌리기 어려운 동작 (계정 정지 등) => 연한 빨강 면 + 빨간 글자
// primaryWeak: 되돌리는 동작 (정지 해제 등) => dangerWeak와 같은 모양에 연한 파랑 면 + 파란 글자
export const button = styleVariants({
  primary: [
    base,
    {
      background: colors.main,
      color: colors.surface,
      selectors: {
        '&:hover:not(:disabled)': { background: darken(colors.main, 10) },
        '&:active:not(:disabled)': { background: darken(colors.main, 20) },
      },
    },
  ],
  dark: [
    base,
    {
      background: DARK_BUTTON_COLOR,
      color: colors.surface,
      selectors: {
        '&:hover:not(:disabled)': { background: darken(DARK_BUTTON_COLOR, 15) },
        '&:active:not(:disabled)': { background: darken(DARK_BUTTON_COLOR, 30) },
      },
    },
  ],
  // 사이드바와 같은 남색 (로그인 화면)
  navy: [
    base,
    {
      background: colors.sidebar,
      color: colors.surface,
      selectors: {
        '&:hover:not(:disabled)': { background: colors.sidebarHover },
        '&:active:not(:disabled)': { background: colors.sidebarActive },
      },
    },
  ],
  outline: [
    base,
    {
      background: colors.surface,
      borderColor: colors.main,
      color: colors.main,
      selectors: {
        '&:hover:not(:disabled)': { background: colors.tint },
      },
    },
  ],
  // 테두리 없이 회색 면 (주 버튼 옆에서 덜 눈에 띄게)
  secondary: [
    base,
    {
      background: colors.tile,
      color: colors.text2,
      selectors: {
        '&:hover:not(:disabled)': { background: darken(colors.tile, 5) },
        '&:active:not(:disabled)': { background: darken(colors.tile, 10) },
      },
    },
  ],
  primaryWeak: [
    base,
    {
      background: colors.tint,
      color: colors.main,
      selectors: {
        '&:hover:not(:disabled)': { background: darken(colors.tint, 5) },
      },
    },
  ],
  dangerWeak: [
    base,
    {
      background: colors.redTint,
      color: colors.red,
      selectors: {
        '&:hover:not(:disabled)': { background: darken(colors.redTint, 5) },
      },
    },
  ],
  // 평소엔 회색 면, 마우스를 올리면 마이페이지 버튼(navy)과 같은 남색 면 + 흰 글자
  // 취소, 거절처럼 되돌리기 어려운 동작 => 다른 버튼 옆에서 튀지 않게 평소엔 회색
  hoverNavy: [
    base,
    {
      background: colors.tile,
      color: colors.text2,
      selectors: {
        '&:hover:not(:disabled)': { background: colors.sidebarHover, color: colors.surface },
        '&:active:not(:disabled)': { background: colors.sidebarActive, color: colors.surface },
      },
    },
  ],
})

// large: 폼 아래 꽉 찬 버튼 (기본) / medium: 카드 안 글자 길이만큼의 버튼
export const size = styleVariants({
  large: {
    ...typography.bodyBold,
    width: '100%',
    height: BUTTON_HEIGHT_PX,
    padding: `0 ${space.s20}`,
  },
  medium: {
    ...typography.labelMedium,
    fontWeight: 700,
    flexShrink: 0,
    width: 'auto',
    height: MEDIUM_BUTTON_HEIGHT_PX,
    padding: `0 ${space.s16}`,
  },
})
