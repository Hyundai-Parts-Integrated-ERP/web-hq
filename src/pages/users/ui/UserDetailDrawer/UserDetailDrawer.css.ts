import { style } from '@vanilla-extract/css'
import { colors, space, typography } from '@/shared/styles/tokens.css'

const FIELD_HEIGHT_PX = 48 // 공통 Input 높이에 Select를 맞춤

// 아바타 + 사번 · 직급 + 가입일 · 마지막 로그인
export const summary = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s16,
})

export const summaryText = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s4,
  minWidth: 0,
})

export const summaryTitle = style({
  ...typography.bodyMedium,
  margin: 0,
  color: colors.text1,
})

export const summaryMeta = style({
  ...typography.label,
  margin: 0,
  color: colors.text3,
})

// 폼 전체: 구역(기본 정보, 소속 · 역할, 계정 관리) 사이 간격
// fieldset의 기본 테두리, 여백 제거 => 관리자 계정일 때 disabled로 안의 칸을 한 번에 막기 위해 사용
export const form = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s24,
  minWidth: 0,
  margin: `${space.s24} 0 0`,
  padding: 0,
  border: 'none',
})

export const section = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s16,
})

export const sectionTitle = style({
  ...typography.bodyBold,
  margin: 0,
  color: colors.text1,
})

// 한 줄에 두 칸 (이름 + 직급, 소속 + 역할)
export const row = style({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: space.s12,
  alignItems: 'start', // 한쪽에만 안내 문구가 있어도 입력 칸 위치를 같게 맞춤
})

export const select = style({
  selectors: {
    '&&': { width: '100%', minWidth: 0, height: FIELD_HEIGHT_PX },
  },
})

// 계정 관리 버튼 줄
export const accountActions = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: space.s8,
})

export const buttonIcon = style({
  marginRight: space.s4,
  verticalAlign: 'middle',
})

// 버튼을 누를 수 없는 이유 (관리자 계정, 정지 상태)
export const notice = style({
  ...typography.caption,
  margin: 0,
  color: colors.text3,
})

export const message = style({
  ...typography.body,
  margin: 0,
  color: colors.text3,
})

export const error = style({
  ...typography.label,
  margin: 0,
  marginRight: 'auto', // 아래 버튼 줄에서 왼쪽 끝에 위치
  alignSelf: 'center',
  color: colors.red,
})
