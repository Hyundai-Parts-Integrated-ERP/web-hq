import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const PASSWORD_BOX_HEIGHT_PX = 48
const COPY_BUTTON_HEIGHT_PX = 32
const PASSWORD_LETTER_SPACING = '0.04em' // 글자 사이를 살짝 띄워서 한 글자씩 읽기 쉽게
const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'

// 임시 비밀번호 + 복사 버튼 한 줄
export const passwordBox = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
  height: PASSWORD_BOX_HEIGHT_PX,
  padding: `0 ${space.s8} 0 ${space.s16}`,
  borderRadius: radius.r8,
  background: colors.sheet, // 테두리 없이 연한 면으로만 구분
})

export const password = style({
  ...typography.bodyBold,
  flex: 1,
  fontFamily: MONO_FONT,
  letterSpacing: PASSWORD_LETTER_SPACING,
  textAlign: 'left',
  userSelect: 'all', // 한번 클릭하면 전체 선택
})

export const copyButton = style({
  ...typography.labelMedium,
  flexShrink: 0,
  height: COPY_BUTTON_HEIGHT_PX,
  border: 'none',
  borderRadius: radius.r8,
  background: colors.surface, // 연한 칸 위의 흰 면으로 버튼임을 구분
  color: colors.text2,
  cursor: 'default',
  selectors: {
    '&:hover': { backgroundColor: colors.tile },
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
  },
})

// 첫 로그인 안내
export const notice = style({
  ...typography.label,
  margin: 0,
  color: colors.text3,
})
