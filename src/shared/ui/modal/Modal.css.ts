import { style } from '@vanilla-extract/css'
import {
  modalIn,
  modalOut,
  fadeIn,
  fadeOut,
  noMotion,
  openCloseSelectors,
} from '@/shared/styles/motion.css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const MODAL_WIDTH_PX = 400
const OVERLAY_COLOR = `color-mix(in srgb, ${colors.gray950} 50%, transparent)`
const OVERLAY_Z_INDEX = 100
const CONTENT_Z_INDEX = 101
const MODAL_SHADOW = `0 8px 32px color-mix(in srgb, ${colors.gray950} 16%, transparent)`

export const overlay = style({
  position: 'fixed',
  inset: 0,
  backgroundColor: OVERLAY_COLOR,
  zIndex: OVERLAY_Z_INDEX,
  selectors: openCloseSelectors(fadeIn, fadeOut), // 배경은 흐려지기만
  ...noMotion,
})

export const content = style({
  position: 'fixed',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  zIndex: CONTENT_Z_INDEX,
  display: 'flex',
  flexDirection: 'column',
  gap: space.s16,
  width: MODAL_WIDTH_PX,
  maxWidth: `calc(100vw - ${space.s32})`,
  // 내용이 화면보다 길어질 경우 모달 안에서 스크롤이 가능하게 설정
  maxHeight: `calc(100dvh - ${space.s32})`,
  overflowY: 'auto',
  scrollbarWidth: 'none', // 스크롤 막대는 숨김 (휠, 터치, 키보드 스크롤은 그대로, 서랍 본문과 같음)
  padding: space.s32,
  borderRadius: radius.r16,
  background: colors.surface,
  boxShadow: MODAL_SHADOW,
  selectors: {
    '&:focus': { outline: 'none' },
    '&::-webkit-scrollbar': { display: 'none' }, // Safari, 이전 Chrome
    ...openCloseSelectors(modalIn, modalOut),
  },
  ...noMotion,
})

export const title = style({
  ...typography.title,
  margin: 0,
  color: colors.text1,
})

export const description = style({
  ...typography.body,
  margin: 0,
  color: colors.text2,
  wordBreak: 'keep-all', // 한글이 글자 중간에서 줄바꿈되지 않도록 설정
})
