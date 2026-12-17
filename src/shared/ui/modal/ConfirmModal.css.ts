import { colors, radius, space, typography } from '@/shared/styles/tokens.css'
import { style } from '@vanilla-extract/css'

const CONTENT_PADDING_Y_PX = 55 // 위아래 여백 (공통 모달 32px보다 넓게 => 세로로 여유 있게)
const CLOSE_BUTTON_SIZE_PX = 32
const CLOSE_BUTTON_OFFSET_PX = 12 // 모달 오른쪽 위 모서리에서 떨어진 거리

// 제목, 설명 가운데 정렬 + 설명의 \n에서 줄바꿈
export const content = style({
  textAlign: 'center',
  whiteSpace: 'pre-line',
  selectors: {
    // && = 같은 상자를 두 번 지정해서 공통 모달의 여백·간격보다 우선 적용 (CSS 파일 순서와 상관없이)
    '&&': {
      paddingTop: CONTENT_PADDING_Y_PX,
      paddingBottom: CONTENT_PADDING_Y_PX,
      gap: space.s12, // 제목, 설명, 버튼 사이
    },
  },
})

// 확인 버튼 가운데 배치
export const actions = style({
  marginTop: space.s4, // 설명과 버튼 사이를 조금 더 띄움
  display: 'flex',
  justifyContent: 'center',
  gap: space.s8,
})

export const error = style({
  ...typography.label,
  margin: 0,
  color: colors.coral,
})
// 오른쪽 위 X 닫기 버튼 (모달 상자가 기준 => absolute)
export const closeButton = style({
  position: 'absolute',
  top: CLOSE_BUTTON_OFFSET_PX,
  right: CLOSE_BUTTON_OFFSET_PX,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: CLOSE_BUTTON_SIZE_PX,
  height: CLOSE_BUTTON_SIZE_PX,
  padding: 0,
  border: 'none',
  borderRadius: radius.r8,
  background: 'none',
  cursor: 'default',
  selectors: {
    '&:focus-visible': { outline: `2px solid ${colors.main}` }, // 키보드(Tab)로 왔을 때만 표시
    '&:disabled': { opacity: 0.5 }, // 요청 중에는 닫지 않음
  },
})
