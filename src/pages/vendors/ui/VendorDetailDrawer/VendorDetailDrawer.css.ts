import { globalStyle, style } from '@vanilla-extract/css'
import { colors, space, typography } from '@/shared/styles/tokens.css'

const INFO_LABEL_WIDTH_PX = 100
const INFO_ROW_HEIGHT_PX = 48

// 기본 정보: 회색 이름 칸 | 값 칸을 한 줄에 하나씩 (구매 주문 상세의 주문 정보와 같은 표 모양)
export const info = style({
  display: 'grid',
  gridTemplateColumns: `${INFO_LABEL_WIDTH_PX}px minmax(0, 1fr)`,
  margin: `${space.s8} 0 0`,
  borderTop: `1px solid ${colors.tile}`, // 연한 선 (이름 칸 면과 같은 색 => 값 칸만 줄이 보임)
})

const infoCell = {
  display: 'flex',
  alignItems: 'center',
  minHeight: INFO_ROW_HEIGHT_PX,
  padding: `${space.s12} ${space.s16}`,
  borderBottom: `1px solid ${colors.tile}`,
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
  margin: 0,
  color: colors.text1,
  overflowWrap: 'anywhere',
})

export const section = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s12,
  marginTop: space.s32,
})

export const sectionTitle = style({
  ...typography.bodyBold,
  margin: 0,
  color: colors.text1,
})

export const sectionCount = style({
  ...typography.label,
  marginLeft: space.s4,
  color: colors.text3,
})

// 서랍 안 작은 표: 칸 폭은 내용에 맞춤, 숫자 폭을 같게
export const table = style({
  fontVariantNumeric: 'tabular-nums',
  selectors: {
    '&&': { tableLayout: 'auto' }, // 공통 표(fixed)보다 우선
  },
})

globalStyle(`${table} th, ${table} td`, {
  textAlign: 'center',
})

export const message = style({
  ...typography.body,
  margin: 0,
  color: colors.text3,
})
