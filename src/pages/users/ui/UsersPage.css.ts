import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const CONTROL_HEIGHT_PX = 40 // 검색창, Select와 같은 높이
const SEARCH_MAX_WIDTH_PX = 320
const SIZE_SELECT_WIDTH_PX = 96
const SIZE_SELECT_HEIGHT_PX = 32
const COUNT_GAP_PX = 6 // "사용자"와 건수 사이

export const page = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s24,
})

export const header = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between', // 오른쪽에 나중에 "사용자 추가", "내보내기" 버튼
})

export const title = style({
  ...typography.heading,
  margin: 0,
  color: colors.text1,
})

// 필터 + 표 + 페이지를 담는 흰 카드
export const card = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s16,
  padding: space.s24,
  borderRadius: radius.r16,
  backgroundColor: colors.surface,
})

// 필터 줄
export const filters = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
})

export const search = style({
  flex: 1,
  maxWidth: SEARCH_MAX_WIDTH_PX,
})

// 초기화, 새로고침 공통 모양
const controlButton = {
  height: CONTROL_HEIGHT_PX,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r8,
  backgroundColor: colors.surface,
  cursor: 'default', // 프로젝트 공통: 기본 커서
} as const

export const resetButton = style({
  ...controlButton,
  ...typography.labelMedium,
  padding: `0 ${space.s16}`,
  color: colors.text2,
  selectors: {
    '&:hover': { backgroundColor: colors.sheet },
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
  },
})

export const iconButton = style({
  ...controlButton,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: CONTROL_HEIGHT_PX, // 정사각형
  padding: 0,
  selectors: {
    '&:hover:not(:disabled)': { backgroundColor: colors.sheet },
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
    '&:disabled': { opacity: 0.5 }, // 불러오는 중
  },
})

// "사용자 12"
export const summary = style({
  ...typography.section,
  display: 'flex',
  alignItems: 'center',
  gap: COUNT_GAP_PX,
  margin: 0,
  color: colors.text1,
})

export const count = style({
  color: colors.main,
})

// 왼쪽 총 건수 | 가운데 페이지 번호 | 오른쪽 개수 선택
// 양쪽을 1fr로 같게 둬서 페이지 번호가 항상 정가운데
export const footer = style({
  display: 'grid',
  gridTemplateColumns: '1fr auto 1fr',
  alignItems: 'center',
})

export const total = style({
  ...typography.label,
  color: colors.text3,
})

// 페이지당 개수: 페이지 번호 줄 높이(32px)에 맞춘 작은 Select
export const sizeSelect = style({
  ...typography.label,
  gridColumn: 3, // 항상 오른쪽 칸
  justifySelf: 'end',
  width: SIZE_SELECT_WIDTH_PX,
  minWidth: SIZE_SELECT_WIDTH_PX, // Select 기본 최소 폭(160px)보다 좁게
  height: SIZE_SELECT_HEIGHT_PX,
  padding: `0 ${space.s8} 0 ${space.s12}`,
})
