import { style } from '@vanilla-extract/css'
import { space } from '@/shared/styles/tokens.css'

const FORM_MODAL_WIDTH_PX = 600 // Figma IM-02 모달 폭
const FIELD_HEIGHT_PX = 48 // 공통 Input 높이에 Select를 맞춤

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
  gap: space.s16,
  marginTop: space.s8, // 설명과 첫 줄 사이
})

// 입력 칸 묶음: 등록 중 한 번에 막는 용도라 모양은 없음 (폼의 세로 배치를 그대로 따름)
export const fields = style({
  display: 'contents',
  minWidth: 0,
  margin: 0,
  padding: 0,
  border: 'none',
})

// 한 줄에 두 칸 (분류 + 단위, 단가 + 안전재고)
export const row = style({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: space.s12,
  alignItems: 'start', // 한쪽에만 오류 문구가 있어도 입력 칸 위치는 같게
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
