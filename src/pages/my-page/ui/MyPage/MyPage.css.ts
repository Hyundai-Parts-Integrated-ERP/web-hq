import { colors, radius, space, typography } from '@/shared/styles/tokens.css'
import { style } from '@vanilla-extract/css'

const PROFILE_SIDE_WIDTH_PX = 200
const INFO_COLUMN_COUNT = 2
const INFO_LABEL_WIDTH_PX = 96
const ACTIVITY_TIME_WIDTH_PX = 56 // 시간(HH:mm)만 들어감
const ACTIVITY_TYPE_WIDTH_PX = 88
const ACTIVITY_ROW_HEIGHT_PX = 52
const TEXT_STACK_GAP_PX = 6 // 제목·설명처럼 위아래로 붙은 글자 사이
const SECURITY_TEXT_GAP_PX = 2

export const page = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s32, // 영역(제목 + 카드) 사이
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

// 영역 공통: 카드 밖 위쪽에 제목, 아래에 흰 카드
export const section = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s12,
})

export const sectionHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: `0 ${space.s4}`,
})

export const sectionTitle = style({
  ...typography.section,
  margin: 0,
  color: colors.text1,
})

export const sectionSub = style({
  ...typography.label,
  color: colors.text3,
})

export const card = style({
  display: 'flex',
  flexDirection: 'column',
  borderRadius: radius.r16,
  backgroundColor: colors.surface,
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
// 행 사이 줄은 카드 양옆 여백만큼 안쪽에서 끝나게
// 날짜 묶음들을 담는 영역
export const activityBody = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s8,
  padding: `${space.s8} ${space.s24} ${space.s12}`,
})

export const activityGroup = style({
  display: 'flex',
  flexDirection: 'column',
})

// 날짜 제목: 12월 10일 (수). 아래 줄보다 진한 회색으로 묶음 구분
export const activityDate = style({
  ...typography.labelMedium,
  margin: 0,
  padding: `${space.s12} 0 ${space.s4}`,
  color: colors.text2,
})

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
  selectors: {
    '&:not(:last-child)': { borderBottom: `1px solid ${colors.border}` },
  },
})

export const activityTime = style({
  ...typography.label,
  flexShrink: 0,
  width: ACTIVITY_TIME_WIDTH_PX,
  color: colors.text3, // 날짜 제목보다 연하게 해서 묶음과 구분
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

// 주문 번호: 누르면 상세로 (글자색만 파랑, 밑줄 없음)
export const activityLink = style({
  color: colors.main,
  fontWeight: 600,
  textDecoration: 'none',
  selectors: {
    '&:focus-visible': { outline: `2px solid ${colors.main}`, borderRadius: 4 },
  },
})

// 일부 서비스 조회 실패 안내
export const activityNotice = style({
  ...typography.caption,
  margin: 0,
  padding: `0 ${space.s24} ${space.s16}`,
  color: colors.text3,
})

export const empty = style({
  ...typography.label,
  margin: 0,
  padding: `${space.s32} ${space.s24}`,
  textAlign: 'center',
  color: colors.text3,
})
