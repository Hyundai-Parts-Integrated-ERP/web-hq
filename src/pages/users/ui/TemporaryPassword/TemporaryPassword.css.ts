import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const RESULT_MODAL_WIDTH_PX = 440
const PASSWORD_BOX_HEIGHT_PX = 48
const PASSWORD_LETTER_SPACING = '0.04em' // 글자 사이를 살짝 띄워서 한 글자씩 읽기 쉽게
const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'

// 발급 결과 모달: 가운데 정렬 확인 모달과 달리 왼쪽 정렬 (제목, 라벨, 칸, 안내, 꽉 찬 버튼 순서)
// && => 공통 확인 모달 스타일보다 우선
export const resultContent = style({
  selectors: {
    '&&': { width: RESULT_MODAL_WIDTH_PX, textAlign: 'left' },
  },
})

export const body = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s20,
  marginTop: space.s8,
})

// 라벨 + 칸
export const field = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s8,
})

export const label = style({
  ...typography.labelMedium,
  color: colors.text2,
})

// 입력칸과 같은 모양 (테두리 + 흰 면), 오른쪽 끝에 복사 => 값을 옮겨 쓰는 칸임을 알 수 있게
export const passwordBox = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
  height: PASSWORD_BOX_HEIGHT_PX,
  padding: `0 ${space.s16}`,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r8,
  background: colors.surface,
})

export const password = style({
  ...typography.bodyBold,
  flex: 1,
  color: colors.text1,
  fontFamily: MONO_FONT,
  letterSpacing: PASSWORD_LETTER_SPACING,
  userSelect: 'all', // 한번 클릭하면 전체 선택
})

// 복사: 칸 오른쪽 끝 파란 글자 (참고 화면의 글자 수 자리)
export const copyButton = style({
  ...typography.labelMedium,
  flexShrink: 0,
  padding: `${space.s4} ${space.s8}`,
  border: 'none',
  borderRadius: radius.r8,
  background: 'none',
  color: colors.main,
  cursor: 'default',
  selectors: {
    '&:hover': { backgroundColor: colors.tint },
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
  },
})

// 복사됨: 회색 (이미 끝난 동작)
export const copied = style({
  color: colors.text3,
})

// 첫 로그인 안내: 칸 아래 회색 문단
export const notice = style({
  ...typography.label,
  margin: 0,
  color: colors.text3,
})

export const error = style({
  ...typography.label,
  margin: 0,
  color: colors.red,
})
