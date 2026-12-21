import { globalStyle, style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const FIELD_HEIGHT_PX = 48 // 공통 Input 높이에 Select, 날짜 칸을 맞춤
const LINE_INPUT_HEIGHT_PX = 44 // 품목 줄의 부품, 수량 칸 (부품명 + 코드 두 줄이 들어가는 높이)
const QUANTITY_INPUT_WIDTH_PX = 56 // 4자리(9999)까지 한눈에, 더 긴 수는 칸 안에서 밀려 보임
const REMOVE_BUTTON_SIZE_PX = 32
const REMOVE_COLUMN_WIDTH_PX = 56 // 삭제 버튼(32) + 좌우 여백
const PART_COLUMN_WIDTH_PX = 320 // 긴 부품명(드라이브샤프트 (후륜) 등)이 한 줄에 들어가는 폭
const TOTAL_VALUE_SIZE_PX = 24
const BACK_BUTTON_SIZE_PX = 32
const ADD_MARK_SIZE_PX = 18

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

// 주문 정보, 주문 품목: 흰 카드
export const section = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s20,
  padding: space.s24,
  borderRadius: radius.r16,
  backgroundColor: colors.surface,
})

export const sectionHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
})

export const sectionTitle = style({
  ...typography.section,
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
  margin: 0,
  color: colors.text1,
})

// 줄 추가: 테두리, 면 없이 + 표시와 파란 글자만 (50줄이면 흐리게)
export const addLineButton = style({
  ...typography.label,
  display: 'inline-flex',
  alignItems: 'center',
  gap: space.s4,
  padding: 0,
  border: 'none',
  background: 'none',
  color: colors.main,
  fontWeight: 600,
  cursor: 'default',
  selectors: {
    '&:hover:not(:disabled)': { textDecoration: 'underline' },
    '&:focus-visible': { outline: `2px solid ${colors.main}`, borderRadius: radius.r8 },
    '&:disabled': { opacity: 0.4 },
  },
})

// "+" 표시: 글자보다 조금 크게
export const addLineMark = style({
  fontSize: ADD_MARK_SIZE_PX,
  lineHeight: 1,
})

// "3 / 50줄"
export const lineCount = style({
  ...typography.label,
  color: colors.text3,
  fontVariantNumeric: 'tabular-nums',
})

// 주문 정보: 왼쪽 공급사, 입고 창고 | 오른쪽 도착 예정일, 메모
export const fields = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gridTemplateRows: 'auto auto',
  gridAutoFlow: 'column',
  alignItems: 'start', // 메모가 길어져도 왼쪽 창고 칸은 늘어나지 않게
  columnGap: space.s24,
  rowGap: space.s20,
  margin: 0,
  padding: 0,
  border: 'none',
  minWidth: 0,
})

// 칸을 폭 전체로 (공통 Select, 날짜 칸은 내용 폭)
export const control = style({
  selectors: {
    '&&': { width: '100%', minWidth: 0, height: FIELD_HEIGHT_PX },
  },
})

// 메모: 다른 입력 칸과 같은 높이에서 시작, 높이는 내용에 맞춰 화면에서 늘림
globalStyle(`${fields} textarea`, {
  minHeight: FIELD_HEIGHT_PX,
  overflow: 'hidden',
  resize: 'none',
})

// 품목 표: 부품, 삭제 칸만 폭을 정하고 단위, 수량, 단가, 금액은 남는 폭을 똑같이 나눔 (공통 표의 fixed)
export const linesTable = style({
  width: '100%',
  borderCollapse: 'separate',
  borderSpacing: 0,
  tableLayout: 'fixed',
  fontVariantNumeric: 'tabular-nums',
})

globalStyle(`${linesTable} th:first-child`, {
  width: PART_COLUMN_WIDTH_PX,
})

globalStyle(`${linesTable} th:last-child`, {
  width: REMOVE_COLUMN_WIDTH_PX,
})

// 품목 한 칸: 입력 칸 아래 오류가 붙어도 줄 높이가 늘어나도록 위쪽 정렬 (공통 표 칸은 높이 고정)
export const lineCell = style({
  padding: `${space.s8} ${space.s12}`,
  borderBottom: `1px solid ${colors.border}`,
  verticalAlign: 'top',
})

// 제목: 부품 칸만 왼쪽, 나머지는 내용과 같이 가운데
globalStyle(`${linesTable} th:not(:first-child)`, {
  textAlign: 'center',
})

// 마지막 줄은 아래 선 없음 => 표 끝과 총 금액 사이에 선이 남지 않게
globalStyle(`${linesTable} tbody tr:last-child td`, {
  borderBottom: 'none',
})

// 수량, 단가, 금액 칸: 내용을 가운데에 (목록 표처럼)
export const numberCell = style({
  textAlign: 'center',
  whiteSpace: 'nowrap',
})

// 단위, 단가, 금액: 입력 칸과 같은 높이의 한 줄 글자
export const readOnlyValue = style({
  ...typography.body,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: LINE_INPUT_HEIGHT_PX,
  color: colors.text1,
})

export const unitValue = style([readOnlyValue, { color: colors.text3 }])

export const quantityInput = style({
  ...typography.body,
  width: QUANTITY_INPUT_WIDTH_PX,
  height: LINE_INPUT_HEIGHT_PX,
  padding: `0 ${space.s4}`,
  border: '1px solid transparent',
  borderRadius: radius.r8,
  background: colors.tile,
  color: colors.text1,
  textAlign: 'center',
  selectors: {
    '&:focus': { outline: 'none', borderColor: colors.main, background: colors.surface },
    // 누르면 "0" 안내 글자를 지움 => 바로 입력하는 칸으로 보임
    '&:focus::placeholder': { color: 'transparent' },
    '&[aria-invalid="true"]': { borderColor: colors.red },
    '&:disabled': { color: colors.textDisabled },
  },
})

// 줄 아래 오류 (부품, 수량)
export const lineError = style({
  ...typography.caption,
  margin: `${space.s4} 0 0`,
  color: colors.red,
  textAlign: 'left',
  whiteSpace: 'normal',
})

export const removeButton = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: REMOVE_BUTTON_SIZE_PX,
  height: REMOVE_BUTTON_SIZE_PX,
  marginTop: (LINE_INPUT_HEIGHT_PX - REMOVE_BUTTON_SIZE_PX) / 2, // 입력 칸 가운데 높이
  padding: 0,
  border: 'none',
  borderRadius: radius.r8,
  background: 'none',
  cursor: 'default',
  selectors: {
    '&:hover:not(:disabled)': { background: colors.tile },
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
    '&:disabled': { opacity: 0.4 },
  },
})

// 목록을 못 받았을 때 "다시 불러오기": 밑줄 글자 버튼
export const retryButton = style({
  ...typography.label,
  padding: 0,
  border: 'none',
  background: 'none',
  color: colors.main,
  textDecoration: 'underline',
  cursor: 'default',
})

// 품목이 하나도 없을 때 등 표 전체 오류
export const linesError = style({
  ...typography.label,
  margin: 0,
  color: colors.red,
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
  fontSize: TOTAL_VALUE_SIZE_PX,
  fontWeight: 700,
  color: colors.text1,
  fontVariantNumeric: 'tabular-nums',
})

// 맨 아래: 왼쪽 오류 | 오른쪽 임시저장, 확정 (나가기는 제목 왼쪽 ←)
export const footer = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: space.s8,
})

export const saveError = style({
  ...typography.label,
  margin: '0 auto 0 0',
  color: colors.red,
})

export const reasons = style({
  margin: `${space.s4} 0 0`,
  paddingLeft: space.s16,
})

// 수정 화면을 열 수 없을 때 (작성 중이 아니거나 불러오지 못함)
export const message = style({
  ...typography.body,
  margin: 0,
  color: colors.text2,
})
