import { style } from '@vanilla-extract/css'
import { space } from '@/shared/styles/tokens.css'

const CONTENT_PADDING_X_PX = 40
const CONTENT_PADDING_BOTTOM_PX = 48
// 큰 모니터에서 표·카드가 너무 길어지지 않게 본문 폭 제한 (여백 제외)
const CONTENT_MAX_WIDTH_PX = 1248
// 지원하는 가장 좁은 창 폭 (사이드바 포함) => 더 좁으면 줄이지 않고 화면 전체를 가로로 스크롤
const LAYOUT_MIN_WIDTH_PX = 1024

export const layout = style({
  display: 'flex',
  minWidth: LAYOUT_MIN_WIDTH_PX,
  minHeight: '100dvh',
})

export const main = style({
  display: 'flex',
  flexDirection: 'column',
  flex: 1,
  minWidth: 0,
})

export const content = style({
  width: '100%',
  maxWidth: CONTENT_MAX_WIDTH_PX + CONTENT_PADDING_X_PX * 2,
  margin: '0 auto', // 남는 공간을 양쪽에 똑같이 → 가운데 정렬
  padding: `${space.s32} ${CONTENT_PADDING_X_PX}px ${CONTENT_PADDING_BOTTOM_PX}px`,
})
