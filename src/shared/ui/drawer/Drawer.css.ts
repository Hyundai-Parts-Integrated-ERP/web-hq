import { style } from '@vanilla-extract/css'
import {
  drawerIn,
  drawerOut,
  fadeIn,
  fadeOut,
  noMotion,
  openCloseSelectors,
} from '@/shared/styles/motion.css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const DRAWER_WIDTH_PX = 520
const HEADER_HEIGHT_PX = 64
const CLOSE_BUTTON_SIZE_PX = 32
const OVERLAY_COLOR = `color-mix(in srgb, ${colors.gray950} 50%, transparent)`
// 공통 Modal(100, 101)보다 한 단계 아래 => 서랍에서 확인 모달을 띄우면 모달 배경이 서랍까지 덮음
const OVERLAY_Z_INDEX = 90
const CONTENT_Z_INDEX = 91
const DRAWER_SHADOW = `-8px 0 32px color-mix(in srgb, ${colors.gray950} 12%, transparent)`

export const overlay = style({
  position: 'fixed',
  inset: 0,
  backgroundColor: OVERLAY_COLOR,
  zIndex: OVERLAY_Z_INDEX,
  selectors: openCloseSelectors(fadeIn, fadeOut), // 배경은 흐려지기만
  ...noMotion,
})

// 화면 오른쪽에 붙어서 화면 높이만큼 채움 => 머리, 본문(스크롤), 아래 버튼 줄 순서
export const content = style({
  position: 'fixed',
  top: 0,
  right: 0,
  bottom: 0,
  zIndex: CONTENT_Z_INDEX,
  display: 'flex',
  flexDirection: 'column',
  width: DRAWER_WIDTH_PX,
  maxWidth: '100vw',
  background: colors.surface,
  boxShadow: DRAWER_SHADOW,
  selectors: {
    '&:focus': { outline: 'none' },
    ...openCloseSelectors(drawerIn, drawerOut),
  },
  ...noMotion,
})

export const header = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
  flexShrink: 0,
  height: HEADER_HEIGHT_PX,
  padding: `0 ${space.s16} 0 ${space.s24}`,
})

export const title = style({
  ...typography.title,
  margin: 0,
  color: colors.text1,
})

export const closeButton = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: CLOSE_BUTTON_SIZE_PX,
  height: CLOSE_BUTTON_SIZE_PX,
  marginLeft: 'auto', // 제목, 배지와 떨어져서 오른쪽 끝에 위치
  padding: 0,
  border: 'none',
  borderRadius: radius.r8,
  background: 'none',
  cursor: 'default',
  selectors: {
    '&:hover': { background: colors.tile },
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
  },
})

// 내용이 길면 본문만 스크롤 => 머리와 아래 버튼 줄은 항상 보임
// 위 여백은 작게 => 머리(64) 바로 아래 첫 줄(부품코드, 사번 등)이 제목과 떨어져 보이지 않게
// 스크롤 막대는 숨김 (휠, 터치, 키보드 스크롤은 그대로 됨)
export const body = style({
  flex: 1,
  overflowY: 'auto',
  scrollbarWidth: 'none', // Firefox, 최신 Chrome
  padding: `${space.s8} ${space.s24} ${space.s24}`,
  selectors: {
    '&::-webkit-scrollbar': { display: 'none' }, // Safari, 이전 Chrome
  },
})

export const footer = style({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: space.s8,
  flexShrink: 0,
  padding: `${space.s16} ${space.s24}`,
})
