import { globalStyle, style } from '@vanilla-extract/css'
import { colors, space, typography } from '@/shared/styles/tokens.css'

// 제목 아래 "부품코드 · 분류 · 단위"
export const summaryMeta = style({
  ...typography.body,
  margin: 0,
  color: colors.text2,
})

// 부품코드는 이 부품을 찾는 기준이라 굵게, 분류와 단위는 보조 정보라 회색
export const summarySku = style({
  fontWeight: 700,
  color: colors.text1,
})

// 섹션 제목 줄: 왼쪽 제목, 오른쪽 "부품 마스터 >", "전체 이력 >"
export const sectionHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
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

// 제목 줄: 구매 주문 상세 표와 같은 회색 면 + 진한 회색 굵은 글자, 줄 사이 선은 연하게
globalStyle(`${table} thead tr`, {
  backgroundColor: colors.tile,
})

globalStyle(`${table} th`, {
  ...typography.label,
  color: colors.text2,
  fontWeight: 600,
  borderBottom: 'none',
})

globalStyle(`${table} td`, {
  borderBottom: `1px solid ${colors.tile}`,
})

// 전체 합계 줄 (공통 TableRow는 className을 받으면 기본 모양이 사라져 data 속성으로 구분)
globalStyle(`${table} tr[data-total] td`, {
  fontWeight: 700,
})

// 상태 배지 글자와 같은 색 (부족: 주황, 없음: 코랄)
export const quantityOut = style({ color: colors.coral })
export const quantityLow = style({ color: colors.orange })

export const message = style({
  ...typography.body,
  margin: 0,
  color: colors.text3,
})

// "부품 마스터 >", "전체 이력 >": 작은 회색 글자 링크 (마우스를 올리면 파랑)
export const moreLink = style({
  ...typography.label,
  display: 'inline-flex',
  alignItems: 'center',
  gap: space.s4,
  flexShrink: 0,
  color: colors.text3,
  textDecoration: 'none',
  selectors: {
    '&:hover': { color: colors.main },
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: 2 },
  },
})
