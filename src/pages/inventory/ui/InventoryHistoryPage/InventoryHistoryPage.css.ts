import { globalStyle, style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

// 재고 변동 이력 화면만의 모양 (카드, 필터 줄, 표 칸 공통 모양은 InventoryPage.css를 같이 씀)
const CONTROL_HEIGHT_PX = 36 // 재고 현황 필터 줄과 같은 높이
const DATE_INPUT_WIDTH_PX = 140
const SEARCH_MIN_WIDTH_PX = 140 // 필터가 많아 검색창이 먼저 줄어듦
const REASON_MAX_WIDTH_PX = 200
const FILTER_TEXT = { fontSize: '14px', lineHeight: '20px' } as const // 재고 현황 필터 줄과 같음

// 제목 아래 한 줄 설명
export const description = style({
  ...typography.label,
  margin: 0,
  color: colors.text3,
})

export const searchMinWidth = style({
  minWidth: SEARCH_MIN_WIDTH_PX,
})

// 시작일 ~ 종료일
export const dateRange = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s4,
  color: colors.text3,
})

// 검색창과 같은 채움형 날짜 칸 (브라우저 기본 달력 사용)
export const dateInput = style({
  ...FILTER_TEXT,
  width: DATE_INPUT_WIDTH_PX,
  height: CONTROL_HEIGHT_PX,
  padding: `0 ${space.s12}`,
  border: '1px solid transparent',
  borderRadius: radius.r8,
  backgroundColor: colors.tile,
  color: colors.text1,
  fontFamily: 'inherit',
  fontVariantNumeric: 'tabular-nums',
  selectors: {
    '&:hover, &:focus': { outline: 'none', backgroundColor: colors.secondary },
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
    '&[aria-invalid="true"]': { borderColor: colors.red },
  },
})

// 필터 줄 아래 한 줄 안내: 기간 오류(빨강), 365일 자동 보정(회색)
export const rangeError = style({
  ...typography.label,
  margin: 0,
  color: colors.red,
})

export const rangeNotice = style({
  ...typography.label,
  margin: 0,
  color: colors.text3,
})

// 수량: 늘어나면 초록, 줄어들면 빨강 + 작은 회색 단위
export const quantityPlus = style({ color: colors.green })
export const quantityMinus = style({ color: colors.coral })

export const unit = style({
  ...typography.caption,
  marginLeft: 2,
  color: colors.text3,
})

// 사유·원천: 길면 ...으로 줄이고 마우스를 올리면 전체
export const reasonCell = style({
  maxWidth: REASON_MAX_WIDTH_PX,
  margin: '0 auto',
})

// CSV 내보내기 버튼: 재고 현황 내보내기와 같은 자리, 같은 글자 버튼 모양
export const exportButton = style({
  ...typography.labelMedium,
  display: 'inline-flex',
  alignItems: 'center',
  gap: space.s4,
  height: CONTROL_HEIGHT_PX,
  padding: `0 ${space.s12}`,
  border: 'none',
  borderRadius: radius.r8,
  background: 'none',
  color: colors.text2,
  whiteSpace: 'nowrap',
  cursor: 'default',
  selectors: {
    '&:hover:not(:disabled)': { backgroundColor: colors.tile },
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
    '&:disabled': { color: colors.textDisabled, cursor: 'not-allowed' },
  },
})

// 아이콘은 색이 정해진 SVG라 비활성일 때 반투명으로 (공통 내보내기 버튼과 같음)
globalStyle(`${exportButton}:disabled img`, {
  opacity: 0.4,
})
