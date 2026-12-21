import { style } from '@vanilla-extract/css'
import { colors, radius, shadow, space, typography } from '@/shared/styles/tokens.css'

const FIELD_HEIGHT_PX = 44 // 두 줄(부품명 + 코드)이 들어가는 높이
const LIST_GAP_PX = 4
const LIST_Z_INDEX = 200 // Select 목록과 같음
const LIST_MIN_WIDTH_PX = 360 // 부품명, 코드, 단위, 단가가 한 줄에 읽히는 폭
const LIST_MAX_HEIGHT_PX = 268 // 부품 5개 남짓 (한 줄 약 50) => 더 많으면 목록 안에서 스크롤, 화면 아래로 길게 늘어나지 않음

// 검색창 + 아래 목록의 기준 틀
export const root = style({
  position: 'relative',
})

// 고른 부품: 부품명(진하게) + 코드(회색) 두 줄, 누르면 다시 검색
export const picked = style({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  width: '100%',
  height: FIELD_HEIGHT_PX,
  padding: `0 ${space.s12}`,
  border: '1px solid transparent',
  borderRadius: radius.r8,
  background: colors.tile,
  textAlign: 'left',
  cursor: 'default',
  selectors: {
    '&:hover:not(:disabled)': { background: colors.secondary },
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
    '&[aria-invalid="true"]': { borderColor: colors.red },
    '&:disabled': { opacity: 0.6 }, // 저장 중
  },
})

export const pickedName = style({
  ...typography.labelMedium,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  color: colors.text1,
})

export const pickedSku = style({
  ...typography.caption,
  color: colors.text3,
})

// 검색 입력 칸: 고른 부품 칸과 같은 높이
export const input = style({
  ...typography.label,
  width: '100%',
  height: FIELD_HEIGHT_PX,
  padding: `0 ${space.s12}`,
  border: '1px solid transparent',
  borderRadius: radius.r8,
  background: colors.tile,
  color: colors.text1,
  selectors: {
    '&::placeholder': { color: colors.text3 },
    '&:focus': { outline: 'none', borderColor: colors.main, background: colors.surface },
    '&[aria-invalid="true"]': { borderColor: colors.red },
    '&:disabled': { opacity: 0.6 }, // 저장 중
  },
})

// 검색 결과 목록: Select 목록과 같은 흰 카드
export const list = style({
  position: 'absolute',
  top: `calc(100% + ${LIST_GAP_PX}px)`,
  left: 0,
  zIndex: LIST_Z_INDEX,
  width: '100%',
  minWidth: LIST_MIN_WIDTH_PX,
  margin: 0,
  padding: `${space.s4} 0`,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r8,
  background: colors.surface,
  boxShadow: shadow.menu,
  listStyle: 'none',
  maxHeight: LIST_MAX_HEIGHT_PX,
  overflowY: 'auto',
  overscrollBehavior: 'contain', // 목록 끝까지 굴려도 뒤 화면은 같이 스크롤되지 않음
})

// 한 줄: 왼쪽 부품명 + 코드, 오른쪽 단위 · 단가
export const option = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s12,
  padding: `${space.s8} ${space.s12}`,
  cursor: 'default',
  selectors: {
    '&[aria-selected="true"]': { background: colors.tint },
    '&[aria-disabled="true"]': { opacity: 0.5 },
  },
})

export const optionText = style({
  display: 'flex',
  flexDirection: 'column',
  minWidth: 0,
})

export const optionMeta = style({
  ...typography.caption,
  flexShrink: 0,
  marginLeft: 'auto',
  color: colors.text3,
  fontVariantNumeric: 'tabular-nums',
})

// 조회 실패 줄의 "다시 찾기": 밑줄 글자 버튼
export const retryButton = style({
  ...typography.label,
  padding: 0,
  border: 'none',
  background: 'none',
  color: colors.main,
  textDecoration: 'underline',
  cursor: 'default',
})

// 검색 결과가 없을 때, 불러오는 중일 때 한 줄
export const message = style({
  ...typography.label,
  padding: `${space.s8} ${space.s12}`,
  color: colors.text3,
})
