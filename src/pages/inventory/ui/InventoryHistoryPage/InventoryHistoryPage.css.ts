import { globalStyle, style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

// 재고 변동 이력 화면만의 모양 (카드, 필터 줄, 표 칸 공통 모양은 InventoryPage.css를 같이 씀)
const CONTROL_HEIGHT_PX = 36 // 재고 현황 필터 줄과 같은 높이
const DATE_INPUT_WIDTH_PX = 128 // "2026-12-17" + 아래 화살표가 딱 들어가는 폭
const SEARCH_MIN_WIDTH_PX = 140 // 필터가 많아 검색창이 먼저 줄어듦
// 필터가 많아 재고 현황(160px)보다 좁게: 창고는 "서울 강남지점", 유형은 "유형 전체"가 들어가는 폭
const WAREHOUSE_SELECT_WIDTH_PX = 136
const TYPE_SELECT_WIDTH_PX = 116
const FILTER_TEXT = { fontSize: '14px', lineHeight: '20px' } as const // 재고 현황 필터 줄과 같음

export const searchMinWidth = style({
  minWidth: SEARCH_MIN_WIDTH_PX,
})

// 창고, 유형 Select 폭 (&& => 재고 현황 공통 폭보다 우선)
export const warehouseSelect = style({
  selectors: {
    '&&': { width: WAREHOUSE_SELECT_WIDTH_PX, minWidth: WAREHOUSE_SELECT_WIDTH_PX },
  },
})

export const typeSelect = style({
  selectors: {
    '&&': { width: TYPE_SELECT_WIDTH_PX, minWidth: TYPE_SELECT_WIDTH_PX },
  },
})

// 시작일 ~ 종료일
export const dateRange = style({
  flexShrink: 0, // 시작일 ~ 종료일은 한 덩어리로 줄바꿈
  display: 'flex',
  alignItems: 'center',
  gap: space.s4,
  color: colors.text3,
})

// 날짜 칸: 공통 DatePicker를 필터 줄 높이, 글자 크기에 맞춤 (&& => 공통 스타일보다 우선)
export const dateInput = style({
  selectors: {
    '&&': { ...FILTER_TEXT, width: DATE_INPUT_WIDTH_PX, height: CONTROL_HEIGHT_PX },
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

// 수량: 칸을 반으로 나눠 숫자는 가운데선 왼쪽에 오른쪽 정렬, 단위는 오른쪽에 왼쪽 정렬
// => 단위 길이(EA, SET)가 달라도 숫자 끝이 모든 행에서 같은 자리에 맞춰짐
export const quantityCell = style({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  alignItems: 'baseline',
  columnGap: space.s4,
})

export const unit = style({
  ...typography.caption,
  color: colors.text3,
  textAlign: 'left',
})

globalStyle(`${quantityCell} > :first-child`, { textAlign: 'right' })

// 사유·원천: 두 줄을 칸 폭 안에 (길면 ...으로 줄임)
export const reasonCell = style({
  maxWidth: '100%',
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
