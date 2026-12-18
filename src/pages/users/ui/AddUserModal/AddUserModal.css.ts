import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const FORM_MODAL_WIDTH_PX = 560 // 두 칸씩 놓이는 입력 폼 (공통 모달 400px보다 넓게)
const FIELD_HEIGHT_PX = 48 // 공통 Input 높이에 Select를 맞춤
const ROLE_CARD_HEIGHT_PX = 64

// 입력 폼 모달: 왼쪽 정렬, 넓은 폭
export const content = style({
  // 창이 낮아 모달이 넘칠 때는 휠로 스크롤은 되지만 오른쪽 스크롤 막대는 보이지 않게
  scrollbarWidth: 'none',
  selectors: {
    // && = 공통 모달 폭보다 우선 적용 (CSS 파일 순서와 상관없이)
    '&&': { width: FORM_MODAL_WIDTH_PX },
    '&::-webkit-scrollbar': { display: 'none' },
  },
})

export const form = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s16, // 칸 사이를 줄여서 낮은 화면에서도 한 번에 보이게
  marginTop: space.s8, // 설명과 첫 줄 사이
})
// 한 줄에 두 칸 (사번 + 이름, 소속 + 직급)
export const row = style({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: space.s12,
  alignItems: 'start', // 한쪽에만 안내 문구가 있어도 입력 칸 위치는 같게
})

export const select = style({
  selectors: {
    '&&': { width: '100%', minWidth: 0, height: FIELD_HEIGHT_PX },
  },
})

// 취소, 등록 오른쪽 정렬
export const actions = style({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: space.s8,
  marginTop: space.s4,
})

// 역할: 라벨 + 카드 줄 + 오류 (라벨, *는 공통 Field 스타일을 그대로 씀)
export const roleField = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s8,
})

export const roleCards = style({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: space.s12,
})

// 역할 카드: 평소 연한 회색 면, 고르면 연한 파랑 면 + 파란 테두리 + 파란 굵은 글자
export const roleCard = style({
  ...typography.bodyMedium,
  height: ROLE_CARD_HEIGHT_PX,
  border: '1px solid transparent',
  borderRadius: radius.r12,
  backgroundColor: colors.tile,
  color: colors.text2,
  cursor: 'default',
  transition: 'background-color 0.15s, border-color 0.15s',
  selectors: {
    '&:hover:not(:disabled)': { backgroundColor: colors.secondary },
    '&[data-state="checked"]': {
      borderColor: colors.main,
      backgroundColor: colors.tint,
      color: colors.main,
      fontWeight: 700,
    },
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: 2 },
    '&:disabled': { color: colors.textDisabled },
  },
})

export const roleError = style({
  ...typography.label,
  margin: 0,
  color: colors.red,
})
