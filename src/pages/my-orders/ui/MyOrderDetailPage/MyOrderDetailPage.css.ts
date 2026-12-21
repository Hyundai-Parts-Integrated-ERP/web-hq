import { globalStyle, style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const BACK_BUTTON_SIZE_PX = 32
const PART_COLUMN_WIDTH_PX = 240 // 부품명 + SKU 두 줄 (넓으면 짧은 이름 뒤가 비어 보임)
const INFO_LABEL_WIDTH_PX = 120
const INFO_ROW_HEIGHT_PX = 52
const HISTORY_COLUMN_WIDTH_PX = 200 // 단계, 일자, 처리자 칸 (내용은 남는 폭)
const STEP_DOT_SIZE_PX = 24
const STEP_LINE_WIDTH_PX = 40

// 지점 발주 상세: 구매 주문 상세와 같은 모양 (페이지끼리 import하지 않아서 이 화면에 따로 둠)
export const page = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s24,
})

// 왼쪽 ← 제목 | 오른쪽 동작 버튼 (상세 화면)
export const header = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
})

// 왼쪽 ← + 제목 (+ 상세 화면은 상태 배지)
export const titleRow = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
  minWidth: 0,
})

// ← 목록으로: 아이콘만, 마우스를 올리면 연한 면
export const backButton = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: BACK_BUTTON_SIZE_PX,
  height: BACK_BUTTON_SIZE_PX,
  marginLeft: `-${space.s4}`, // 아이콘 선이 카드 왼쪽 끝과 맞게
  padding: 0,
  border: 'none',
  borderRadius: radius.r8,
  background: 'none',
  cursor: 'default',
  selectors: {
    '&:hover': { background: colors.secondary },
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
  },
})

export const title = style({
  ...typography.heading,
  margin: 0,
  color: colors.text1,
})

// 발주 정보, 품목, 처리 이력: 흰 카드
export const section = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s20,
  padding: space.s24,
  borderRadius: radius.r16,
  backgroundColor: colors.surface,
})

export const sectionTitle = style({
  ...typography.section,
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
  margin: 0,
  color: colors.text1,
})

// "3 / 50줄"
export const lineCount = style({
  ...typography.label,
  color: colors.text3,
  fontVariantNumeric: 'tabular-nums',
})

// 총 금액: 오른쪽 아래 크게
export const total = style({
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'flex-end',
  gap: space.s12,
  paddingTop: space.s16,
})

export const totalLabel = style({
  ...typography.label,
  color: colors.text3,
})

export const totalValue = style({
  fontSize: typography.heading.fontSize, // 제목과 같은 24px
  fontWeight: 700,
  color: colors.text1,
  fontVariantNumeric: 'tabular-nums',
})

// 수정 화면을 열 수 없을 때 (작성 중이 아니거나 불러오지 못함)
export const message = style({
  ...typography.body,
  margin: 0,
  color: colors.text2,
})

// 제목 줄 오른쪽 상태별 버튼
export const actions = style({
  display: 'flex',
  gap: space.s8,
})

// 발주 정보: 회색 이름 칸 | 값 칸 두 쌍씩 (이름 | 값 | 이름 | 값), 위아래 선으로 표처럼
export const info = style({
  display: 'grid',
  gridTemplateColumns: `${INFO_LABEL_WIDTH_PX}px minmax(0, 1fr) ${INFO_LABEL_WIDTH_PX}px minmax(0, 1fr)`,
  margin: 0,
  borderTop: `1px solid ${colors.tile}`, // 연한 선 (이름 칸 면과 같은 색 => 값 칸만 줄이 보임)
})

const infoCell = {
  minHeight: INFO_ROW_HEIGHT_PX,
  padding: `${space.s12} ${space.s16}`,
  borderBottom: `1px solid ${colors.tile}`,
  display: 'flex',
  alignItems: 'center',
} as const

export const infoLabel = style({
  ...typography.label,
  ...infoCell,
  backgroundColor: colors.tile,
  color: colors.text2,
  fontWeight: 600,
})

export const infoValue = style({
  ...typography.body,
  ...infoCell,
  gap: space.s8,
  margin: 0,
  color: colors.text1,
  overflowWrap: 'anywhere',
  whiteSpace: 'pre-line', // 메모 줄바꿈 그대로
})

// 메모: 이름 칸 뒤 값 칸이 줄 끝까지
export const infoWide = style({
  gridColumn: '2 / -1',
})

// 이름 아래 작은 회색 코드 (창고 코드, 부품코드)
export const subValue = style({
  ...typography.caption,
  color: colors.text3,
})

// 지연된 도착 희망일 (목록과 같은 코랄)
export const lateDate = style({
  color: colors.coral,
})

// 품목 표: 읽기 전용 (작성 화면 표와 같은 칸 나눔, 삭제 칸 없음)
export const linesTable = style({
  width: '100%',
  borderCollapse: 'separate',
  borderSpacing: 0,
  tableLayout: 'fixed',
  fontVariantNumeric: 'tabular-nums',
  borderTop: `1px solid ${colors.tile}`,
})

// 제목 줄: 발주 정보 표의 이름 칸과 같은 회색 면 + 진한 회색 굵은 글자
globalStyle(`${linesTable} th`, {
  ...typography.label,
  backgroundColor: colors.tile,
  color: colors.text2,
  fontWeight: 600,
  borderBottom: 'none',
})

globalStyle(`${linesTable} th:first-child`, {
  width: PART_COLUMN_WIDTH_PX,
})

// 부품 뒤 칸들은 남는 폭을 똑같이 나눔 (table-layout: fixed) => 간격이 고름
// 제목은 모두 칸 가운데 => 아래 값(부품명 + SKU 포함) 바로 위에 옴
globalStyle(`${linesTable} th`, {
  textAlign: 'center',
})

export const cell = style({
  ...typography.body,
  padding: `${space.s12} ${space.s12}`,
  borderBottom: `1px solid ${colors.tile}`, // 발주 정보 표와 같은 연한 선
  color: colors.text1,
  verticalAlign: 'middle',
})

export const partName = style({
  display: 'block',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

export const centerCell = style({
  textAlign: 'center',
  whiteSpace: 'nowrap',
})

export const mutedCell = style({
  color: colors.text3,
})

// 처리 이력 표: 단계 | 일시 | 처리자 | 내용 (품목 표와 같은 선, 글자)
// 앞 세 칸은 같은 폭, 제목과 값 모두 가운데 => 제목이 값 바로 위에 옴 (내용은 남는 폭)
export const historyTable = style([linesTable, {}])

globalStyle(`${historyTable} th, ${historyTable} td`, {
  textAlign: 'center',
})

globalStyle(`${historyTable} th:not(:last-child)`, {
  width: HISTORY_COLUMN_WIDTH_PX,
})

export const historyLabel = style({
  fontWeight: 600,
})

// 거절·취소 사유, 차이 사유, 메모: 여러 줄이면 줄바꿈
export const historyDetail = style({
  color: colors.text2,
  overflowWrap: 'anywhere',
  whiteSpace: 'pre-line',
})

// 승인 수량보다 적게 받은 수량 (코랄)
export const shortReceived = style({
  color: colors.coral,
  fontWeight: 600,
})

// 긴급: 목록과 같은 코랄 굵은 글자
export const urgentText = style({
  color: colors.coral,
  fontWeight: 600,
})

// 진행 단계: 요청 => 승인 => 입고 확인 (거절, 취소는 두번째 단계에서 멈춤)
export const steps = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
  margin: 0,
  padding: 0,
  listStyle: 'none',
})

export const step = style({
  ...typography.labelMedium,
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
  color: colors.text3,
})

// 단계 번호는 동그라미 : 지난 단계는 파랑, 멈춘 단계(거절, 취소)는 코랄, 아직은 회색으로
export const stepDot = style({
  ...typography.badge,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: STEP_DOT_SIZE_PX,
  height: STEP_DOT_SIZE_PX,
  borderRadius: '50%',
  backgroundColor: colors.tile,
  color: colors.text3,
})

// 단계 사이 선: 지난 구간만 파랑
export const stepLine = style({
  width: STEP_LINE_WIDTH_PX,
  height: 2,
  borderRadius: 1,
  backgroundColor: colors.tile,
  selectors: {
    '&[data-done="true"]': { backgroundColor: colors.main },
  },
})

globalStyle(`${step}[data-state="done"]`, { color: colors.text1 })
globalStyle(`${step}[data-state="done"] ${stepDot}`, {
  backgroundColor: colors.main,
  color: colors.surface,
})
globalStyle(`${step}[data-state="stopped"]`, { color: colors.coral })
globalStyle(`${step}[data-state="stopped"] ${stepDot}`, {
  backgroundColor: colors.coral,
  color: colors.surface,
})
