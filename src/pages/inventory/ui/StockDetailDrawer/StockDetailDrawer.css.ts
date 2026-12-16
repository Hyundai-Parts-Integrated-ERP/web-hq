import { globalStyle, style } from '@vanilla-extract/css'
import { colors, space, typography } from '@/shared/styles/tokens.css'

// 제목 아래 "부품코드 · 분류 · 단위"
export const summaryMeta = style({
  ...typography.label,
  margin: 0,
  color: colors.text3,
})

export const section = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s12,
  marginTop: space.s24,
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

// 서랍 안 작은 표: 목록 표와 같이 칸 가운데 정렬, 숫자 폭을 같게
// 칸 폭은 내용에 맞춤 (서랍이 좁아 칸을 똑같이 나누면 창고 이름, 일시가 잘림)
export const table = style({
  fontVariantNumeric: 'tabular-nums',
  selectors: {
    '&&': { tableLayout: 'auto' }, // 공통 표(fixed)보다 우선
  },
})

globalStyle(`${table} th, ${table} td`, {
  textAlign: 'center',
})

// 전체 합계 줄 (공통 TableRow는 className을 받으면 기본 모양이 사라져 data 속성으로 구분)
globalStyle(`${table} tr[data-total] td`, {
  fontWeight: 700,
})

export const quantityOut = style({ color: colors.red })
export const quantityLow = style({ color: colors.amber })

// 표 안 작업 버튼 (조정, 안전재고): 글자 버튼
export const rowActions = style({
  display: 'inline-flex',
  gap: space.s8,
})

export const textButton = style({
  ...typography.labelMedium,
  padding: 0,
  border: 'none',
  background: 'none',
  color: colors.main,
  cursor: 'default', // 프로젝트 공통: 기본 커서
  selectors: {
    '&:hover': { textDecoration: 'underline' },
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: 2 },
  },
})

// 창고별 값으로 정한 안전재고 옆 표시
export const overrideMark = style({
  ...typography.caption,
  marginLeft: space.s4,
  color: colors.text3,
})

export const message = style({
  ...typography.body,
  margin: 0,
  color: colors.text3,
})

export const hint = style({
  ...typography.caption,
  margin: 0,
  color: colors.text3,
})

// 아래 버튼 줄 왼쪽: 다른 화면으로 가는 글자 링크
export const links = style({
  display: 'flex',
  gap: space.s16,
  marginRight: 'auto',
  alignSelf: 'center',
})

export const link = style({
  ...typography.labelMedium,
  color: colors.main,
  textDecoration: 'none',
  selectors: {
    '&:hover': { textDecoration: 'underline' },
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: 2 },
  },
})
