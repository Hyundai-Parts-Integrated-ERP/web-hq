import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const FORM_MODAL_WIDTH_PX = 560 // Figma IV-02 모달 폭
const FIELD_HEIGHT_PX = 48 // 공통 Input 높이에 Select를 맞춤
const RESULT_MAX_HEIGHT_PX = 240 // 부품 검색 결과 목록 최대 높이

// 입력 폼 모달: 왼쪽 정렬, 넓은 폭 (부품 추가 모달과 같은 방식)
export const content = style({
  scrollbarWidth: 'none',
  selectors: {
    '&&': { width: FORM_MODAL_WIDTH_PX },
    '&::-webkit-scrollbar': { display: 'none' },
  },
})

export const form = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s16,
  marginTop: space.s8,
})

// 입력 칸 묶음: 저장 중 한 번에 막는 용도라 모양은 없음
export const fields = style({
  display: 'contents',
  minWidth: 0,
  margin: 0,
  padding: 0,
  border: 'none',
})

// 한 줄에 두 칸 (부품 + 창고, 수량 + 사유)
export const row = style({
  display: 'grid',
  gridTemplateColumns: '3fr 2fr',
  gap: space.s12,
  alignItems: 'start',
})

export const select = style({
  selectors: {
    '&&': { width: '100%', minWidth: 0, height: FIELD_HEIGHT_PX },
  },
})

// 조정 유형: 가로로 나란히
export const radioRow = style({
  flexDirection: 'row',
  gap: space.s20,
})

// "현재 재고 | 값" 회색 상자
export const currentBox = style({
  ...typography.label,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: space.s12,
  padding: `${space.s12} ${space.s16}`,
  borderRadius: radius.r8,
  backgroundColor: colors.tile,
  color: colors.text2,
  fontVariantNumeric: 'tabular-nums',
})

export const currentSub = style({
  ...typography.label,
  color: colors.text3,
})

// 조정 전 => 변동 => 조정 후 예상
export const preview = style({
  display: 'grid',
  gridTemplateColumns: '1fr auto 1fr auto 1fr',
  alignItems: 'center',
  padding: space.s16,
  borderRadius: radius.r12,
  backgroundColor: colors.tile,
  textAlign: 'center',
  fontVariantNumeric: 'tabular-nums',
})

export const previewItem = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s4,
})

export const previewLabel = style({
  ...typography.label,
  color: colors.text3,
})

export const previewValue = style({
  ...typography.bodyBold,
  color: colors.text1,
})

export const previewArrow = style({
  ...typography.body,
  color: colors.text3,
})

export const increase = style({ color: colors.main })
export const decrease = style({ color: colors.red })

export const hint = style({
  ...typography.caption,
  margin: 0,
  color: colors.text3,
})

export const fieldError = style({
  ...typography.label,
  margin: 0,
  color: colors.red,
})

export const message = style({
  ...typography.body,
  margin: `${space.s16} 0 0`,
  color: colors.text3,
})

// 부품 선택 칸
export const picker = style({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  gap: space.s8,
})

export const pickerLabel = style({
  ...typography.labelMedium,
  color: colors.text2,
})

export const required = style({
  marginLeft: 2,
  color: colors.red,
})

// 고른 부품: 이름 + 코드 | 변경
export const picked = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: space.s8,
  height: FIELD_HEIGHT_PX,
  padding: `0 ${space.s12} 0 ${space.s16}`,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r8,
  minWidth: 0,
})

export const pickedText = style({
  ...typography.body,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  color: colors.text1,
})

export const pickerSearch = style({
  selectors: {
    '&&': { width: '100%' },
  },
})

// 검색 결과 목록 (검색창 바로 아래)
export const results = style({
  position: 'absolute',
  top: '100%',
  left: 0,
  right: 0,
  zIndex: 1,
  maxHeight: RESULT_MAX_HEIGHT_PX,
  overflowY: 'auto',
  margin: `${space.s4} 0 0`,
  padding: space.s4,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r8,
  backgroundColor: colors.surface,
  listStyle: 'none',
})

export const resultButton = style({
  ...typography.body,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  width: '100%',
  padding: `${space.s8} ${space.s12}`,
  border: 'none',
  borderRadius: radius.r8,
  background: 'none',
  textAlign: 'left',
  color: colors.text1,
  cursor: 'default',
  selectors: {
    '&:hover, &:focus-visible': { backgroundColor: colors.tile, outline: 'none' },
  },
})

export const resultMessage = style({
  ...typography.label,
  padding: `${space.s8} ${space.s12}`,
  color: colors.text3,
})

export const resultSub = style({
  ...typography.caption,
  color: colors.text3,
})

export const textButton = style({
  ...typography.labelMedium,
  flexShrink: 0,
  padding: 0,
  border: 'none',
  background: 'none',
  color: colors.main,
  cursor: 'default',
  selectors: {
    '&:hover:not(:disabled)': { textDecoration: 'underline' },
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: 2 },
    '&:disabled': { color: colors.textDisabled },
  },
})

// 취소, 저장 오른쪽 정렬
export const actions = style({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: space.s8,
  marginTop: space.s4,
})
