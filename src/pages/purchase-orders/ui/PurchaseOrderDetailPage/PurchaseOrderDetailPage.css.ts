import { globalStyle, style } from '@vanilla-extract/css'
import { colors, space, typography } from '@/shared/styles/tokens.css'

const PART_COLUMN_WIDTH_PX = 320 // 작성 화면 품목 표와 같은 부품 칸 폭
const HISTORY_LABEL_WIDTH_PX = 56 // "작성", "입고" 배지 칸

// 제목: PO 번호 + 상태 배지
export const title = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s12,
})

// 주문 정보: 4칸 (공급사, 입고 창고, 도착 예정일, 총 금액) + 메모는 한 줄 전체
export const info = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: `${space.s20} ${space.s16}`,
  margin: 0,
})

export const infoItem = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s8,
  minWidth: 0,
})

export const infoWide = style({
  gridColumn: '1 / -1',
})

export const infoLabel = style({
  ...typography.label,
  color: colors.text3,
})

export const infoValue = style({
  ...typography.body,
  display: 'flex',
  flexDirection: 'column',
  margin: 0,
  color: colors.text1,
  overflowWrap: 'anywhere',
  whiteSpace: 'pre-line', // 메모 줄바꿈 그대로
})

// 이름 아래 작은 회색 코드 (공급사 코드, 창고 코드, 부품코드)
export const subValue = style({
  ...typography.caption,
  color: colors.text3,
})

// 지연된 도착 예정일 (목록과 같은 코랄)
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
})

globalStyle(`${linesTable} th:first-child`, {
  width: PART_COLUMN_WIDTH_PX,
})

globalStyle(`${linesTable} th:not(:first-child)`, {
  textAlign: 'center',
})

export const cell = style({
  ...typography.body,
  padding: `${space.s12} ${space.s12}`,
  borderBottom: `1px solid ${colors.border}`,
  color: colors.text1,
  verticalAlign: 'middle',
})

globalStyle(`${linesTable} tbody tr:last-child td`, {
  borderBottom: 'none',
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

// 처리 이력: 단계 이름 | 시각 · 처리자 (+ 입고 일자, 메모, 취소 사유)
export const history = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s16,
  margin: 0,
  padding: 0,
  listStyle: 'none',
})

export const historyItem = style({
  display: 'grid',
  gridTemplateColumns: `${HISTORY_LABEL_WIDTH_PX}px minmax(0, 1fr)`,
  alignItems: 'start',
  gap: space.s12,
})

export const historyLabel = style({
  ...typography.label,
  fontWeight: 600,
  color: colors.text1,
})

export const historyBody = style({
  ...typography.label,
  display: 'flex',
  flexDirection: 'column',
  gap: space.s4,
  color: colors.text2,
  fontVariantNumeric: 'tabular-nums',
})

export const historyDetail = style({
  color: colors.text3,
  overflowWrap: 'anywhere',
  whiteSpace: 'pre-line',
})
