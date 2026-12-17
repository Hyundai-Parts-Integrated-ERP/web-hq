import { globalStyle, style } from '@vanilla-extract/css'
import { colors, space, typography } from '@/shared/styles/tokens.css'

// 기본 정보: 두 칸씩 (Figma: 코드 | 담당자, 연락처 | 거래 조건, 주소)
export const info = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  columnGap: space.s16,
  rowGap: space.s20,
  margin: `${space.s8} 0 0`,
})

export const infoItem = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s4,
  minWidth: 0,
})

// 주소는 길어서 두 칸 전체
export const infoItemWide = style({
  gridColumn: '1 / -1',
})

export const infoLabel = style({
  ...typography.label,
  color: colors.text3,
})

export const infoValue = style({
  ...typography.body,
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
