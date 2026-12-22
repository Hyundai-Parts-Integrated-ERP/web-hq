import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const TOGGLE_SPACE_PX = 48 // 비밀번호 보기 버튼 자리
const SUFFIX_SPACE_PX = 56 // 단위 글자(원, BOX 등) 자리

export const inputWrapper = style({
  position: 'relative',
})

export const input = style({
  width: '100%',
  height: 48,
  padding: `0 ${space.s16}`,
  // 채움형: 테두리 없이 연한 회색 면 => 마우스를 올리거나 누르면 면만 한 단계 진하게, 오류일 때만 빨강 테두리
  border: '1px solid transparent',
  borderRadius: radius.r8,
  backgroundColor: colors.tile,
  color: colors.text1,
  selectors: {
    '&::placeholder': { color: colors.text3 },
    '&:hover:not(:disabled), &:focus': { outline: 'none', backgroundColor: colors.secondary },
    '&[aria-invalid="true"]': { borderColor: colors.red },
    '&:disabled': { color: colors.textDisabled },

    //비밀번호 보기 버튼과 글자가 겹치지 않도록 설정
    [`${inputWrapper}:has(button) &`]: { paddingRight: TOGGLE_SPACE_PX },
    // 단위 글자와 숫자가 겹치지 않도록 설정
    [`${inputWrapper}:has(span) &`]: { paddingRight: SUFFIX_SPACE_PX },
  },
})

// 입력 칸 안 오른쪽 단위 (원, EA 등): 누르면 입력 칸이 눌리도록 마우스 이벤트를 넘김
export const suffix = style({
  ...typography.body,
  position: 'absolute',
  top: '50%',
  right: space.s16,
  transform: 'translateY(-50%)',
  color: colors.text3,
  pointerEvents: 'none',
})

export const toggle = style({
  position: 'absolute',
  top: '50%',
  right: space.s12,
  transform: 'translateY(-50%)',
  display: 'flex',
  padding: 4,
  border: 'none',
  background: 'none',
  opacity: 0.5,
  selectors: {
    '&[aria-pressed="true"]': { opacity: 1 },
    '&:focus-visible': {
      outline: `2px solid ${colors.main}`,
      borderRadius: 4,
    },
  },
})

// 고정 앞글자가 있는 칸: 앞글자와 입력 칸을 한 면으로 묶음 (채움형, 오류 테두리는 기본 칸과 같음)
export const prefixWrapper = style({
  display: 'flex',
  alignItems: 'center',
  height: 48,
  paddingLeft: space.s16,
  border: '1px solid transparent',
  borderRadius: radius.r8,
  backgroundColor: colors.tile,
  selectors: {
    '&:hover:has(input:not(:disabled)), &:focus-within': { backgroundColor: colors.secondary },
    '&:has(input[aria-invalid="true"])': { borderColor: colors.red },
  },
})

export const prefix = style({
  ...typography.body,
  flexShrink: 0,
  color: colors.text3,
  cursor: 'text',
})

export const prefixedInput = style({
  flex: 1,
  minWidth: 0,
  height: '100%',
  padding: `0 ${space.s16} 0 ${space.s4}`,
  border: 'none',
  background: 'none',
  color: colors.text1,
  outline: 'none',
  selectors: {
    '&::placeholder': { color: colors.text3 },
    '&:disabled': { color: colors.textDisabled },
  },
})
