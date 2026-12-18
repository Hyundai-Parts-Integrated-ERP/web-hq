import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const TRIGGER_SIZE_PX = 40
const MENU_WIDTH_PX = 380
const LIST_MAX_HEIGHT_PX = 440 // 알림이 많으면 목록 안에서 스크롤
const BADGE_SIZE_PX = 16 // 흰 테두리 포함 지름
const BADGE_BORDER_PX = 2
const BADGE_PADDING_PX = 3 // 두 자리 이상일 때 양옆 여백
const BADGE_FONT_SIZE_PX = 10
const BADGE_OFFSET_PX = 4 // 종 오른쪽 위로 살짝 걸치게
const ICON_WRAP_SIZE_PX = 36
const UNREAD_DOT_SIZE_PX = 6
const BODY_LINES = 2 // 내용은 두 줄까지 (넘으면 말줄임)
const FILTER_PADDING_PX = 3 // 회색 틀과 안쪽 알약 사이
const PILL_RADIUS = '999px'

// 아이콘만 있는 버튼 (면 없음)
export const trigger = style({
  position: 'relative',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: TRIGGER_SIZE_PX,
  height: TRIGGER_SIZE_PX,
  padding: 0,
  border: 'none',
  borderRadius: radius.r8,
  background: 'none',
  cursor: 'default',
  selectors: {
    // 마우스를 올리거나 열어도 뒤에 면은 깔지 않음 => 열림은 파란 종으로만 표시
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: 2 },
  },
})

// 안 읽은 수: 종 오른쪽 위 코랄 알약 (흰 테두리로 종과 떨어져 보이게)
export const badge = style({
  ...typography.badge,
  position: 'absolute',
  top: BADGE_OFFSET_PX,
  right: BADGE_OFFSET_PX,
  boxSizing: 'border-box', // 흰 테두리까지 포함한 크기 => 한 자리는 정확히 원
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: BADGE_SIZE_PX, // 한 자리: 폭 = 높이 => 원, 두 자리부터 옆으로 늘어난 알약
  height: BADGE_SIZE_PX,
  padding: 0, // 한 자리는 여백 없이 => 폭이 지름보다 커지지 않음
  border: `${BADGE_BORDER_PX}px solid ${colors.surface}`,
  borderRadius: BADGE_SIZE_PX,
  backgroundColor: colors.coral,
  color: colors.surface,
  fontSize: BADGE_FONT_SIZE_PX,
  lineHeight: 1,
  fontVariantNumeric: 'tabular-nums',
  transform: 'translate(40%, -30%)',
})

// 두 자리 이상(12, 99+): 양옆 여백을 줘 알약 모양으로
export const badgeWide = style({
  padding: `0 ${BADGE_PADDING_PX}px`,
})

// 프로필 메뉴(8px)보다 조금 더 둥글게, 안쪽 내용도 모서리를 넘지 않게
// && => 같이 붙는 프로필 메뉴 모양보다 우선
export const content = style({
  width: MENU_WIDTH_PX,
  overflow: 'hidden',
  selectors: {
    '&&': { borderRadius: radius.r12 },
  },
})

// 제목 | 모두 읽음
export const header = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingRight: space.s8,
})

// 메뉴 맨 위 "알림": 카드 제목과 같은 크기 (17px)
export const title = style({
  ...typography.section,
  padding: `${space.s8} ${space.s16}`,
  color: colors.text1,
})

// 안 읽음 | 전체: 대시보드 입고·출고 토글과 같은 알약
export const filter = style({
  display: 'inline-flex',
  gap: FILTER_PADDING_PX,
  margin: `0 ${space.s16} ${space.s8}`,
  padding: FILTER_PADDING_PX,
  borderRadius: PILL_RADIUS,
  backgroundColor: colors.tile,
})

export const filterItem = style({
  ...typography.label,
  padding: '5px 12px',
  borderRadius: PILL_RADIUS,
  color: colors.text3,
  outline: 'none',
  cursor: 'default',
  selectors: {
    '&[data-highlighted]:not([data-state="checked"])': { color: colors.text2 },
    '&[data-state="checked"]': {
      backgroundColor: colors.main,
      color: colors.surface,
      fontWeight: 700,
    },
    '&[data-highlighted]': { boxShadow: `0 0 0 2px ${colors.tint}` },
  },
})

// 모두 읽음: 회색 글자만, 마우스를 올리면 파랑 (상세 화면 "수정" 글자와 같은 모양)
export const readAll = style({
  ...typography.label,
  padding: `${space.s4} ${space.s8}`,
  borderRadius: radius.r8,
  color: colors.text3,
  outline: 'none',
  cursor: 'default',
  selectors: {
    '&[data-highlighted]': { color: colors.main, backgroundColor: colors.tint },
    '&[data-disabled]': { color: colors.textDisabled },
  },
})

// 스크롤 막대는 숨김 (휠, 터치, 키보드 스크롤은 그대로, 모달과 같음)
export const list = style({
  maxHeight: LIST_MAX_HEIGHT_PX,
  overflowY: 'auto',
  scrollbarWidth: 'none',
  selectors: {
    '&::-webkit-scrollbar': { display: 'none' }, // Safari, 이전 Chrome
  },
})

// 알림 한 줄: 아이콘 | 글자
export const item = style({
  display: 'flex',
  alignItems: 'flex-start',
  gap: space.s12,
  padding: `${space.s12} ${space.s16}`,
  outline: 'none',
  cursor: 'default',
  selectors: {
    '&[data-highlighted]': { backgroundColor: colors.tint },
  },
})

// 읽은 알림: 제목, 내용 모두 한 단계 흐리게
export const itemRead = style({})

// 종류 아이콘: 연한 회색 원 안
export const iconWrap = style({
  display: 'flex',
  flexShrink: 0,
  alignItems: 'center',
  justifyContent: 'center',
  width: ICON_WRAP_SIZE_PX,
  height: ICON_WRAP_SIZE_PX,
  borderRadius: '50%',
  backgroundColor: colors.tile,
})

export const text = style({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  gap: space.s4,
  minWidth: 0,
})

export const itemHeader = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
})

export const itemTitle = style({
  ...typography.labelMedium,
  flex: 1,
  minWidth: 0,
  overflow: 'hidden',
  color: colors.text1,
  fontWeight: 700,
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  selectors: {
    [`${itemRead} &`]: { color: colors.text2, fontWeight: 500 },
  },
})

// 긴급: 제목 전체를 코랄로 (지점 발주 긴급도와 같은 색), 읽은 뒤에도 긴급은 그대로 보임
export const urgentTitle = style({
  selectors: {
    '&&': { color: colors.coral },
  },
})

// 화면에는 안 보이고 화면 읽기 프로그램만 읽는 글자
export const srOnly = style({
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
})

// 중요: 제목 앞 코랄 글자 (배지 없이)
export const priority = style({
  marginRight: space.s4,
  color: colors.coral,
  fontWeight: 700,
})

export const time = style({
  ...typography.caption,
  flexShrink: 0,
  color: colors.text3,
})

// 안 읽음 표시: 시각 옆 작은 파란 점
export const unreadDot = style({
  flexShrink: 0,
  width: UNREAD_DOT_SIZE_PX,
  height: UNREAD_DOT_SIZE_PX,
  borderRadius: '50%',
  backgroundColor: colors.main,
})

export const body = style({
  ...typography.label,
  display: '-webkit-box',
  overflow: 'hidden',
  color: colors.text2,
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: BODY_LINES,
  selectors: {
    [`${itemRead} &`]: { color: colors.text3 },
  },
})

// 더 보기: 목록 맨 아래 가운데 회색 글자
export const more = style({
  ...typography.label,
  padding: `${space.s12} ${space.s16}`,
  color: colors.text3,
  textAlign: 'center',
  outline: 'none',
  cursor: 'default',
  selectors: {
    '&[data-highlighted]': { color: colors.main, backgroundColor: colors.tint },
    '&[data-disabled]': { color: colors.textDisabled },
  },
})

// 조회, 읽음 처리 실패: 필터 아래 한 줄 빨간 글자
export const error = style({
  ...typography.label,
  margin: `0 ${space.s16} ${space.s8}`,
  color: colors.red,
})

// 불러오는 중, 불러오지 못함, 없음
export const message = style({
  ...typography.label,
  margin: 0,
  padding: `${space.s32} ${space.s16}`,
  color: colors.text3,
  textAlign: 'center',
})
