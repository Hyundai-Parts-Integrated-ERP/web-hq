import { colors, radius, space, typography } from '@/shared/styles/tokens.css'
import { style } from '@vanilla-extract/css'

const PROFILE_SIDE_WIDTH_PX = 200
const INFO_COLUMN_COUNT = 2
const INFO_LABEL_WIDTH_PX = 96
const ACTIVITY_TIME_WIDTH_PX = 160
const ACTIVITY_TYPE_WIDTH_PX = 88
const ACTIVITY_ROW_HEIGHT_PX = 52
const TEXT_STACK_GAP_PX = 6 // 제목·설명처럼 위아래로 붙은 글자 사이
const SECURITY_TEXT_GAP_PX = 2

export const page = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s20,
})

export const title = style({
  ...typography.heading,
  margin: 0,
  color: colors.text1,
})

export const message = style({
  ...typography.body,
  margin: 0,
  color: colors.text3,
})

// 카드 공통: 위에 제목 줄(아래 구분선), 아래 내용
export const card = style({
  display: 'flex',
  flexDirection: 'column',
  borderRadius: radius.r16,
  backgroundColor: colors.surface,
})

export const cardHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: `${space.s16} ${space.s24}`,
  borderBottom: `1px solid ${colors.border}`,
})

export const cardTitle = style({
  ...typography.bodyBold,
  margin: 0,
  color: colors.text1,
})

export const cardHeaderSub = style({
  ...typography.label,
  color: colors.text3,
})

// 본인 정보
export const profileBody = style({
  display: 'flex',
  alignItems: 'stretch',
  gap: space.s32,
  padding: space.s24,
})

export const profileSide = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: TEXT_STACK_GAP_PX,
  flexShrink: 0,
  width: PROFILE_SIDE_WIDTH_PX,
  paddingRight: space.s32,
  borderRight: `1px solid ${colors.border}`,
})

export const profileName = style({
  ...typography.title,
  margin: `${space.s8} 0 0`,
  color: colors.text1,
})

export const profileNumber = style({
  ...typography.label,
  margin: `0 0 ${space.s4}`,
  color: colors.text3,
})

export const profileMain = style({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  gap: space.s20,
  flex: 1,
  minWidth: 0,
})

export const infoGrid = style({
  display: 'grid',
  gridTemplateColumns: `repeat(${INFO_COLUMN_COUNT}, 1fr)`,
  rowGap: space.s20,
  columnGap: space.s32,
  margin: 0,
})

export const infoItem = style({
  display: 'flex',
  alignItems: 'baseline',
  gap: space.s12,
})

export const infoLabel = style({
  ...typography.label,
  flexShrink: 0,
  width: INFO_LABEL_WIDTH_PX,
  color: colors.text3,
})

export const infoValue = style({
  ...typography.bodyMedium,
  margin: 0,
  color: colors.text1,
  wordBreak: 'break-all',
})

export const notice = style({
  ...typography.caption,
  display: 'flex',
  alignItems: 'center',
  gap: TEXT_STACK_GAP_PX,
  margin: 0,
  color: colors.text3,
})

// 보안
export const security = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s12,
  padding: `${space.s20} ${space.s24}`,
})

export const securityText = style({
  ...typography.label,
  display: 'flex',
  flexDirection: 'column',
  gap: SECURITY_TEXT_GAP_PX,
  flex: 1,
  color: colors.text3,
})

export const securityLabel = style({
  ...typography.labelMedium,
  color: colors.text1,
})

// 최근 활동: 시각 | 종류 | 내용
// 줄은 카드 제목 아래 구분선과 같은 색·두께로, 카드 폭 끝까지 이어지게
export const activityList = style({
  margin: 0,
  padding: 0,
  listStyle: 'none',
})

export const activityRow = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s16,
  minHeight: ACTIVITY_ROW_HEIGHT_PX,
  padding: `0 ${space.s24}`,
  selectors: {
    '&:not(:last-child)': { borderBottom: `1px solid ${colors.border}` },
  },
})

export const activityTime = style({
  ...typography.label,
  flexShrink: 0,
  width: ACTIVITY_TIME_WIDTH_PX,
  color: colors.text2,
  fontVariantNumeric: 'tabular-nums', // 숫자 폭을 맞춰 시각이 세로로 가지런하게
})

// 배지 길이가 달라도 내용이 같은 위치에서 시작하도록 칸 폭을 고정
export const activityType = style({
  display: 'flex',
  flexShrink: 0,
  width: ACTIVITY_TYPE_WIDTH_PX,
})

export const activityText = style({
  ...typography.body,
  display: 'flex',
  alignItems: 'baseline',
  gap: space.s8,
  minWidth: 0,
  color: colors.text1,
})

export const activityDetail = style({
  ...typography.label,
  color: colors.text3,
})

export const empty = style({
  ...typography.label,
  margin: 0,
  padding: `${space.s32} ${space.s24}`,
  textAlign: 'center',
  color: colors.text3,
})
