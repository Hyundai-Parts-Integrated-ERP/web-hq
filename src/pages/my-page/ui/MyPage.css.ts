import { colors, radius, space, typography } from '@/shared/styles/tokens.css'
import { style } from '@vanilla-extract/css'

const SIDE_COLUMN_WIDTH_PX = 400
const INFO_COLUMN_COUNT = 3
const SECURITY_BUTTON_HEIGHT_PX = 36
const TEXT_STACK_GAP_PX = 6 // 제목·설명처럼 위아래로 붙은 글자 사이
const NOTICE_GAP_PX = 10
const NOTICE_PADDING_Y_PX = 14
const SECURITY_TEXT_GAP_PX = 2

export const page = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s24,
})

export const pageHeader = style({
  display: 'flex',
  flexDirection: 'column',
  gap: TEXT_STACK_GAP_PX,
})

export const title = style({
  ...typography.heading,
  margin: 0,
  color: colors.text1,
})

export const description = style({
  ...typography.label,
  margin: 0,
  color: colors.text3,
})

export const columns = style({
  display: 'flex',
  alignItems: 'flex-start',
  gap: space.s24,
})

export const mainColumn = style({
  flex: 1,
  minWidth: 0,
})

export const sideColumn = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s24,
  width: SIDE_COLUMN_WIDTH_PX,
  flexShrink: 0,
})

export const card = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s24,
  padding: space.s24,
  borderRadius: radius.r16,
  backgroundColor: colors.surface,
})

export const cardTitle = style({
  ...typography.section,
  margin: 0,
  color: colors.text1,
})

export const profile = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s16,
})

export const profileText = style({
  display: 'flex',
  flexDirection: 'column',
  gap: TEXT_STACK_GAP_PX,
})

export const profileName = style({
  ...typography.title,
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
  margin: 0,
  color: colors.text1,
})

export const profileSub = style({
  ...typography.label,
  margin: 0,
  color: colors.text3,
})

export const infoGrid = style({
  display: 'grid',
  gridTemplateColumns: `repeat(${INFO_COLUMN_COUNT}, 1fr)`,
  rowGap: space.s16,
  columnGap: space.s24,
  margin: 0,
})

export const infoItem = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: space.s4,
})

export const infoLabel = style({
  ...typography.label,
  color: colors.text3,
})

export const infoValue = style({
  ...typography.body,
  margin: 0,
  color: colors.text1,
})

export const notice = style({
  ...typography.label,
  display: 'flex',
  alignItems: 'flex-start',
  gap: NOTICE_GAP_PX,
  margin: 0,
  padding: `${NOTICE_PADDING_Y_PX}px ${space.s16}`,
  borderRadius: radius.r12,
  backgroundColor: colors.tint,
  color: colors.text2,
})

export const security = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s12,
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

export const message = style({
  ...typography.body,
  margin: 0,
  color: colors.text3,
})

export const securityButton = style({
  ...typography.labelMedium,
  flexShrink: 0,
  height: SECURITY_BUTTON_HEIGHT_PX,
  padding: `0 ${space.s12}`,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.r8,
  backgroundColor: colors.surface,
  color: colors.text1,
  selectors: {
    '&:hover': { backgroundColor: colors.tile },
  },
})
