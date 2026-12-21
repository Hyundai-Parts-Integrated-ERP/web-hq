import { keyframes, style } from '@vanilla-extract/css'
import { colors, radius, shadow, space, typography } from '@/shared/styles/tokens.css'

const TOAST_WIDTH_PX = 400
const VIEWPORT_TOP_PX = 80 // 머리줄(64px) 바로 아래
const CHECK_CIRCLE_SIZE_PX = 18
const SLIDE_OFFSET_PX = 16
// 공통 Modal(100, 101)보다 위 => 모달이 떠 있어도 알림이 가려지지 않음
const VIEWPORT_Z_INDEX = 110

// 오른쪽 위에 세로로 쌓임
export const viewport = style({
  position: 'fixed',
  top: VIEWPORT_TOP_PX,
  right: space.s24,
  zIndex: VIEWPORT_Z_INDEX,
  display: 'flex',
  flexDirection: 'column',
  gap: space.s8,
  width: TOAST_WIDTH_PX,
  maxWidth: `calc(100vw - ${space.s24} * 2)`,
  margin: 0,
  padding: 0,
  listStyle: 'none',
  outline: 'none',
})

const slideIn = keyframes({
  from: { opacity: 0, transform: `translateX(${SLIDE_OFFSET_PX}px)` },
  to: { opacity: 1, transform: 'translateX(0)' },
})

const fadeOut = keyframes({
  from: { opacity: 1 },
  to: { opacity: 0 },
})

// 화면 카드와 같은 톤: 테두리 없는 흰 카드, 큰 둥근 모서리 + 메뉴와 같은 그림자
export const root = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s4,
  padding: `${space.s16} ${space.s20}`,
  borderRadius: radius.r16,
  backgroundColor: colors.surface,
  boxShadow: shadow.menu,
  selectors: {
    '&[data-state="open"]': { animation: `${slideIn} 150ms ease-out` },
    '&[data-state="closed"]': { animation: `${fadeOut} 100ms ease-in` },
  },
  '@media': {
    // 위 data-state 선택자가 더 구체적이라 같은 선택자로 덮어써야 꺼짐
    '(prefers-reduced-motion: reduce)': {
      selectors: {
        '&[data-state="open"], &[data-state="closed"]': { animation: 'none' },
      },
    },
  },
})

// 체크 + 결과 한 줄
export const title = style({
  ...typography.bodyBold,
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
  color: colors.text1,
})

// 성공 표시: 주 색(파랑) 원 안의 흰 체크 => 화면 강조 색과 같음
export const checkCircle = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: CHECK_CIRCLE_SIZE_PX,
  height: CHECK_CIRCLE_SIZE_PX,
  borderRadius: '50%',
  backgroundColor: colors.main,
})

// 대상 (부품코드 등): 체크 아이콘 뒤 글자와 시작 위치를 맞춤
export const description = style({
  ...typography.label,
  paddingLeft: `calc(${CHECK_CIRCLE_SIZE_PX}px + ${space.s8})`,
  color: colors.text3,
})
