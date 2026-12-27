import { style, styleVariants } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const KPI_VALUE_SIZE_PX = 20 // 요약 숫자 ("건"보다 크게)
const CHART_HEIGHT_PX = 200 // 막대와 값 글자를 합친 높이
const BAR_VALUE_SPACE_PX = 20 // 값 글자 자리 (글자 16 + 간격 4)
const BAR_MAX_WIDTH_PX = 48
const BAR_RADIUS_PX = 6
const DONUT_SIZE_PX = 160
const LEGEND_MARK_SIZE_PX = 12
const STATUS_BAR_WIDTH_PX = 40
const STATUS_CHART_HEIGHT_PX = 140 // 가장 큰 막대 높이 (StatusBars와 같음)
const STATUS_LABEL_SPACE_PX = 48 // 막대 위 값 + 아래 이름 글자 자리
const TODO_ROW_HEIGHT_PX = 48
const ICON_BUTTON_SIZE_PX = 36
const TOGGLE_PADDING_PX = 3 // 회색 틀과 안쪽 버튼 사이
const PILL_RADIUS = '999px' // 양 끝이 완전히 둥근 알약 모양
// 불러오는 중에도 다 그린 뒤와 같은 높이를 차지 => 데이터가 와도 아래 카드가 밀리지 않음 (CLS)
// 1350px 화면에서 다 그린 높이를 잰 값
const KPI_GRID_HEIGHT_PX = 130
const MOVEMENT_PANEL_HEIGHT_PX = 379
const STATUS_BODY_HEIGHT_PX = 192
const TOGGLE_BUTTON_MIN_WIDTH_PX = 52 // 입고, 출고 버튼 폭을 같게
const TOGGLE_BUTTON_PADDING = '6px 14px' // 작은 알약 (토큰에 6px 없음)

export const page = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s24,
})

// 제목 | 오른쪽 기준 시각 + 새로고침
export const header = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
})

export const title = style({
  ...typography.heading,
  margin: 0,
  color: colors.text1,
})

export const headerRight = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s12,
})

export const generatedAt = style({
  ...typography.label,
  color: colors.text3,
})

// 새로고침: 목록 화면 필터 줄과 같은 회색 정사각형 버튼
export const iconButton = style({
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: ICON_BUTTON_SIZE_PX,
  height: ICON_BUTTON_SIZE_PX,
  padding: 0,
  border: 'none',
  borderRadius: radius.r8,
  backgroundColor: colors.surface,
  selectors: {
    '&:hover:not(:disabled)': { backgroundColor: colors.secondary },
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
    '&:disabled': { opacity: 0.5 },
  },
})

// 상단 요약: 흰 카드 하나 안에 4묶음, 묶음 사이 세로 구분선 (네이버 판매자 대시보드 요약처럼)
export const kpiGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  padding: `${space.s20} 0`,
  borderRadius: radius.r16,
  backgroundColor: colors.surface,
})

// 한 묶음: 제목 줄(누르면 목록) + "이름 … N건" 줄들
export const kpiCard = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s12,
  padding: `0 ${space.s24}`,
  selectors: {
    '& + &': { borderLeft: `1px solid ${colors.border}` },
  },
})

// 묶음 제목: 누르면 해당 목록으로 (버튼), 오른쪽 ">"
export const kpiTitle = style({
  ...typography.bodyBold,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: 0,
  border: 'none',
  background: 'none',
  color: colors.text1,
  fontFamily: 'inherit', // 버튼 기본 글꼴 대신 (굵기, 크기는 bodyBold 그대로)
  textAlign: 'left',
  selectors: {
    '&:where(button):hover': { color: colors.main },
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: 2 },
  },
})

export const kpiArrow = style({
  color: colors.text3,
})

export const kpiRows = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s8,
  margin: 0,
})

// 한 줄: 이름 | N건
export const kpiRow = style({
  display: 'flex',
  flexWrap: 'wrap', // 카드가 좁으면 금액을 다음 줄로 (이름이 세로로 꺾이지 않게)
  alignItems: 'baseline',
  justifyContent: 'space-between',
  columnGap: space.s8,
})

export const kpiLabel = style({
  ...typography.body,
  color: colors.text2,
  whiteSpace: 'nowrap',
})

// 숫자 + "건": 0이면 회색, 처리할 게 있으면 남색, 지연·부족·없음은 코랄
export const kpiValue = style({
  ...typography.body,
  margin: 0,
  marginLeft: 'auto', // 다음 줄로 넘어가도 오른쪽 끝에 붙음
  whiteSpace: 'nowrap',
  color: colors.text3,
  fontVariantNumeric: 'tabular-nums',
})

export const kpiNumber = style({
  fontSize: KPI_VALUE_SIZE_PX,
  fontWeight: 700,
})

// 처리할 게 있는 숫자: 사이드바와 같은 짙은 남색 (파랑은 버튼, 선택 표시에만)
export const kpiValueActive = style({
  color: colors.sidebar,
})

export const kpiValueAlert = style({
  color: colors.coral,
})

// 지점 공급가액: 금액이라 "건" 없이 숫자만
// 실패한 서비스 묶음 안내
export const kpiMessage = style({
  ...typography.label,
  margin: 0,
  color: colors.text3,
})

// 흰 카드 (차트, 할 일)
export const card = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s20,
  padding: space.s24,
  borderRadius: radius.r16,
  backgroundColor: colors.surface,
})

export const cardHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: space.s16,
})

export const cardTitle = style({
  ...typography.section,
  display: 'flex',
  alignItems: 'baseline',
  gap: space.s8,
  margin: 0,
  color: colors.text1,
})

// 제목 옆 기간 "최근 7일": 작은 회색 (입출고 카드에서 고른 기간)
export const cardPeriod = style({
  ...typography.label,
  color: colors.text3,
})

// 카드 오른쪽 위 "더보기 >": 회색 글자만
export const moreLink = style({
  ...typography.label,
  padding: 0,
  border: 'none',
  background: 'none',
  color: colors.text3,
  selectors: {
    '&:hover': { color: colors.main },
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: 2 },
  },
})

// 밑줄 탭 (기간 7일 | 14일 | 30일, 할 일): 고른 탭만 파란 글자 + 아래 선 (목록 상태 탭과 같은 모양)
// 기간 탭 아래 차트 패널: 탭과 떨어지게 (카드 안 다른 줄 간격과 같은 20)
export const chartPanel = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s20,
  marginTop: space.s20,
})

// 회색 바탕선 없이 고른 탭에만 파란 밑줄 (기간 탭, 할 일 탭 공통)
export const tabs = style({
  display: 'flex',
  gap: space.s4,
})

export const tab = style({
  ...typography.bodyMedium, // 고르지 않은 탭은 보통 굵기 => 고른 탭만 굵게
  display: 'inline-flex',
  alignItems: 'center',
  gap: space.s4,
  padding: `${space.s8} ${space.s12}`,
  border: 'none',
  borderRadius: radius.r8,
  background: 'none',
  color: colors.text3,
  whiteSpace: 'nowrap',
  userSelect: 'none',
  selectors: {
    '&:hover': { color: colors.text2 },
    // 고른 탭: 연한 회색 면 + 파란 굵은 글자 (면 대비가 낮아 색만이 아니라 굵기로도 구분)
    '&[data-state="active"]': { backgroundColor: colors.tile, color: colors.main, fontWeight: 700 },
    // 마우스로 누른 탭은 브라우저 기본 테두리도 지움 (없으면 Esc 등 키를 누를 때 기본 테두리가 생김)
    '&[data-pointer-focus]': { outline: 'none' },
    '&:focus-visible:not([data-pointer-focus])': {
      outline: `2px solid ${colors.main}`,
      outlineOffset: 2,
    },
  },
})

export const tabCount = style({
  fontVariantNumeric: 'tabular-nums',
})

// 입고 | 출고 토글: 회색 알약 틀 안에 두 버튼, 고른 쪽만 파란 알약 + 흰 글자
export const toggle = style({
  display: 'inline-flex',
  gap: TOGGLE_PADDING_PX,
  width: 'fit-content',
  padding: TOGGLE_PADDING_PX,
  borderRadius: PILL_RADIUS,
  backgroundColor: colors.tile,
})

export const toggleButton = style({
  ...typography.label,
  minWidth: TOGGLE_BUTTON_MIN_WIDTH_PX,
  padding: TOGGLE_BUTTON_PADDING,
  border: 'none',
  borderRadius: PILL_RADIUS,
  background: 'none',
  color: colors.text3,
  transition: 'background-color 0.15s, color 0.15s',
  selectors: {
    '&:hover:not([aria-pressed="true"])': { color: colors.text2 },
    '&[aria-pressed="true"]': {
      backgroundColor: colors.main,
      color: colors.surface,
      fontWeight: 700,
    },
    // 마우스로 누른 버튼은 테두리 없음 (탭과 같은 방식), 키보드로 오면 테두리
    '&[data-pointer-focus]': { outline: 'none' },
    '&:focus-visible:not([data-pointer-focus])': {
      outline: `2px solid ${colors.main}`,
      outlineOffset: 2,
    },
  },
})

// 차트 위 줄: 왼쪽 토글 + 단위 | 오른쪽 오늘·어제 비교 상자
export const chartTop = style({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: space.s16,
  marginBottom: space.s24, // 카드 간격(20)에 더해 막대와 떨어지게 => 토글, 비교 상자가 차트에 붙어 보이지 않게
})

export const chartTopLeft = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s16, // 토글과 단위 "(건)" 사이
})

export const unit = style({
  ...typography.caption,
  color: colors.text3,
})

// 오늘 / 어제 비교: 상자 없이 글자만 (이름 | N건 두 줄)
export const compareBox = style({
  display: 'grid',
  gridTemplateColumns: 'auto auto',
  columnGap: space.s16,
  rowGap: space.s4,
  margin: 0,
})

export const compareLabel = style({
  ...typography.label,
  color: colors.text3,
})

// 숫자: 작게, 0건은 보조 글자 / 1건 이상만 진하고 굵게 (0건도 명암 대비 4.5:1 이상)
export const compareValue = style({
  ...typography.labelMedium,
  margin: 0,
  textAlign: 'right',
  color: colors.text3,
  fontVariantNumeric: 'tabular-nums',
})

export const compareValueFilled = style({
  color: colors.text2,
  fontWeight: 600,
})

// 막대 차트: 막대마다 위 값 글자 + 막대 + 아래 날짜, 바닥 선
export const barChart = style({
  display: 'flex',
  alignItems: 'flex-end',
  gap: space.s8,
  margin: 0,
  padding: 0,
  borderBottom: `1px solid ${colors.border}`,
  listStyle: 'none',
})

export const barItem = style({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: space.s4,
  minWidth: 0,
  height: CHART_HEIGHT_PX,
  paddingTop: BAR_VALUE_SPACE_PX, // 막대 높이를 글자 자리를 뺀 곳에서 계산
})

export const barValue = style({
  ...typography.caption,
  color: colors.text3,
  fontVariantNumeric: 'tabular-nums',
})

// 오늘 값은 파란 글자 (오늘 막대와 같은 색)
export const barValueToday = style({
  color: colors.main,
  fontWeight: 600,
})

export const bar = style({
  flexShrink: 0, // 값 글자 때문에 줄지 않게 => 줄면 큰 값끼리 높이가 같아짐
  width: '100%',
  maxWidth: BAR_MAX_WIDTH_PX,
  borderRadius: `${BAR_RADIUS_PX}px ${BAR_RADIUS_PX}px 0 0`,
  backgroundColor: colors.gray200,
})

// 오늘 막대만 파랑, 나머지는 연한 회색 (참고 디자인과 같은 강조)
export const barToday = style({
  backgroundColor: colors.main,
})

export const barLabels = style({
  display: 'flex',
  gap: space.s8,
  margin: `-${space.s12} 0 0`,
  padding: 0,
  listStyle: 'none',
})

export const barLabel = style({
  ...typography.caption,
  flex: 1,
  minWidth: 0,
  textAlign: 'center',
  color: colors.text3,
  whiteSpace: 'nowrap',
})

// 아래 두 칸: 회색 면 카드 (발주 상태 도넛 | 구매 주문 상태 막대)
export const statusGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: space.s16,
})

export const tileCard = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s16,
  padding: space.s24,
  borderRadius: radius.r16,
  backgroundColor: colors.tile,
})

// 도넛 카드: 왼쪽 범례 | 오른쪽 도넛
export const donutBody = style({
  display: 'flex',
  flex: 1, // 옆 카드와 높이를 맞춘 만큼 가운데에 오게
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: space.s24,
})

export const legend = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s12,
  margin: 0,
  padding: 0,
  listStyle: 'none',
})

export const legendItem = style({
  ...typography.body,
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
  color: colors.text1,
  fontVariantNumeric: 'tabular-nums',
})

export const legendMark = style({
  flexShrink: 0,
  width: LEGEND_MARK_SIZE_PX,
  height: LEGEND_MARK_SIZE_PX,
  borderRadius: 3,
})

export const legendDetail = style({
  color: colors.text3,
})

export const donut = style({
  position: 'relative',
  flexShrink: 0,
  width: DONUT_SIZE_PX,
  height: DONUT_SIZE_PX,
})

// 도넛 가운데 합계
export const donutCenter = style({
  position: 'absolute',
  inset: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
})

export const donutTotal = style({
  ...typography.title,
  color: colors.text1,
  fontVariantNumeric: 'tabular-nums',
})

export const donutTotalLabel = style({
  ...typography.caption,
  color: colors.text3,
})

// 구매 주문 상태 막대: 상태마다 색이 다른 굵은 막대 + 위 값 + 아래 이름
export const statusBars = style({
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'space-around',
  minHeight: STATUS_CHART_HEIGHT_PX + STATUS_LABEL_SPACE_PX,
  margin: 0,
  padding: 0,
  listStyle: 'none',
})

export const statusBarItem = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: space.s8,
})

export const statusBarValue = style({
  ...typography.labelMedium,
  color: colors.text2,
  fontVariantNumeric: 'tabular-nums',
})

export const statusBar = style({
  width: STATUS_BAR_WIDTH_PX,
  borderRadius: `${BAR_RADIUS_PX}px ${BAR_RADIUS_PX}px 0 0`,
})

export const statusBarLabel = style({
  ...typography.label,
  color: colors.text2,
})

// 할 일 목록 한 줄: 누르면 상세로 (버튼)
// 탭 밑줄과 첫 줄이 붙어 보이지 않게 위를 띄움
export const todoList = style({
  display: 'flex',
  flexDirection: 'column',
  margin: `${space.s20} 0 0`,
  padding: 0,
  listStyle: 'none',
})

export const todoRow = style({
  ...typography.body,
  display: 'grid',
  gridTemplateColumns: '140px 160px minmax(0, 1fr) 110px',
  alignItems: 'center',
  gap: space.s16,
  width: '100%',
  minHeight: TODO_ROW_HEIGHT_PX,
  padding: `0 ${space.s12}`,
  border: 'none',
  borderBottom: `1px solid ${colors.tile}`,
  background: 'none',
  color: colors.text1,
  textAlign: 'left',
  font: 'inherit',
  selectors: {
    '&:hover': { backgroundColor: colors.sheet },
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: -2 },
  },
})

export const todoNumber = style({
  fontWeight: 600,
  fontVariantNumeric: 'tabular-nums',
})

export const todoMuted = style({
  overflow: 'hidden',
  color: colors.text2,
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

export const todoEnd = style({
  textAlign: 'right',
  color: colors.text3,
  fontVariantNumeric: 'tabular-nums',
})

export const todoDelay = style({
  textAlign: 'right',
  color: colors.coral,
  fontWeight: 600,
  fontVariantNumeric: 'tabular-nums',
})

// 불러오는 중, 불러오지 못함, 할 일 없음: 카드 안 회색 글자
export const message = style({
  ...typography.body,
  margin: 0,
  padding: `${space.s24} 0`,
  textAlign: 'center',
  color: colors.text3,
})

export const messageVariant = styleVariants({
  default: [message],
  compact: [message, { padding: 0, textAlign: 'left' }],
})

// 불러오는 중, 불러오지 못함 글자를 다 그린 뒤 높이의 가운데에
const placeholder = style([
  message,
  { display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 },
])

// 요약 카드 자리: 다 그린 요약과 같은 흰 면
export const kpiPlaceholder = style([
  placeholder,
  { minHeight: KPI_GRID_HEIGHT_PX, borderRadius: radius.r16, backgroundColor: colors.surface },
])

// 차트 자리: 입출고 막대 패널 | 발주·구매 상태 카드 본문
export const chartPlaceholder = styleVariants({
  movement: [placeholder, { minHeight: MOVEMENT_PANEL_HEIGHT_PX }],
  status: [placeholder, { minHeight: STATUS_BODY_HEIGHT_PX }],
})

// 지점 대시보드 아래 목록 줄: 번호 | 품목 | 오른쪽 값 (본사 할 일보다 칸이 적음)
export const branchTodoRow = style({
  gridTemplateColumns: '130px minmax(0, 1fr) 120px',
  cursor: 'pointer',
})

// 지점 재고 줄: 부품명 + 코드 | 현재고 / 안전재고 (부품명이 길어 두 칸만)
export const stockRow = style({
  gridTemplateColumns: 'minmax(0, 1fr) 140px',
  cursor: 'pointer',
})

export const stockName = style({
  display: 'flex',
  flexDirection: 'column',
  minWidth: 0,
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
})

export const stockSku = style({
  ...typography.caption,
  color: colors.text3,
})
