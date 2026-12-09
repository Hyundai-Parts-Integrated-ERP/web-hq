import { colors, space } from '@/shared/styles/tokens.css'
import { style } from '@vanilla-extract/css'

const HEADER_HEIGHT_PX = 56 // 사이드바 로고 줄과 같은 높이
const HEADER_PADDING_X_PX = 40

export const header = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end', // 화면 제목 없이 오른쪽에 프로필만
  gap: space.s8,
  height: HEADER_HEIGHT_PX,
  padding: `0 ${HEADER_PADDING_X_PX}px`,
  backgroundColor: colors.surface,
})
