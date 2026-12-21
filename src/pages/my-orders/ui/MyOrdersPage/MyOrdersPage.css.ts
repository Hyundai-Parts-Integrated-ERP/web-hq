import { globalStyle, style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

// 필터 줄 크기: 공통 검색창, Select 기본(높이 40, 글자 15px)보다 한 단계 작게 => 표가 먼저 보이게
const CONTROL_HEIGHT_PX = 36 // 검색창, Select, 버튼 공통 높이
const SEARCH_MAX_WIDTH_PX = 280
const FILTER_SELECT_WIDTH_PX = 160 // 지점명 ("부산 광안리지점")이 들어가는 폭
const DATE_INPUT_WIDTH_PX = 128 // "2026-12-17" + 아래 화살표가 딱 들어가는 폭
const SEARCH_MIN_WIDTH_PX = 160 // 필터가 많아 검색창이 먼저 줄어듦
// 토큰에 14px 글자가 없어서 body(15px)와 label(13px) 사이 값을 여기서만 사용
const FILTER_TEXT = { fontSize: '14px', lineHeight: '20px' } as const
const SIZE_SELECT_WIDTH_PX = 96
const SIZE_SELECT_HEIGHT_PX = 32
const COUNT_GAP_PX = 6 // 탭 이름과 건수 사이

// 표 위 상태 탭 (재고 현황과 같은 모양): 고른 탭만 파란 글자 + 아래 선
export const statusTabs = style({
  display: 'flex',
  gap: space.s4,
})

export const statusTab = style({
  ...typography.bodyMedium, // 고르지 않은 탭은 보통 굵기 => 고른 탭만 굵게
  display: 'inline-flex',
  alignItems: 'center',
  gap: COUNT_GAP_PX,
  padding: `${space.s8} ${space.s12}`,
  border: 'none',
  borderRadius: radius.r8,
  background: 'none',
  color: colors.text3,
  whiteSpace: 'nowrap',
  userSelect: 'none', // 두 번 눌러도 탭 글자가 파랗게 선택되지 않게
  cursor: 'default', // 프로젝트 공통: 기본 커서
  selectors: {
    '&:hover': { color: colors.text2 },
    // 고른 탭: 연한 회색 면 + 파란 굵은 글자 (면 대비가 낮아 색만이 아니라 굵기로도 구분)
    '&[data-state="active"]': { backgroundColor: colors.tile, color: colors.main, fontWeight: 700 },
    // 마우스로 누른 탭은 테두리 없음 (shared/lib pointerFocus)
    // 마우스로 누른 탭은 브라우저 기본 테두리도 지움 (없으면 Esc 등 키를 누를 때 기본 테두리가 생김)
    '&[data-pointer-focus]': { outline: 'none' },
    '&:focus-visible:not([data-pointer-focus])': {
      outline: `2px solid ${colors.main}`,
      outlineOffset: 2,
    },
  },
})

export const statusTabCount = style({
  fontVariantNumeric: 'tabular-nums',
})

export const page = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s24,
})

export const header = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between', // 오른쪽에 "지점 발주 작성"
})

// 아이콘 + 글자
export const addButton = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: space.s4,
})

export const title = style({
  ...typography.heading,
  margin: 0,
  color: colors.text1,
})

// 필터 + 표 + 페이지를 담는 흰 카드 ("지점 발주 N", 필터, 표, 페이지 순서)
export const card = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto',
  columnGap: space.s12,
  rowGap: space.s16,
  padding: space.s24,
  borderRadius: radius.r16,
  backgroundColor: colors.surface,
})

// 필터 줄
export const filters = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
})

export const search = style({
  flex: 1,
  minWidth: SEARCH_MIN_WIDTH_PX,
  maxWidth: SEARCH_MAX_WIDTH_PX,
})

// SearchInput은 className이 바깥 틀에 붙어서 안쪽 input 크기는 globalStyle로 덮어씀
globalStyle(`${search} input`, {
  ...FILTER_TEXT,
  height: CONTROL_HEIGHT_PX,
})

// 초기화, 새로고침 공통 모양: 검색창과 같은 채움형 (테두리 없이 연한 회색 면)
const controlButton = {
  height: CONTROL_HEIGHT_PX,
  border: 'none',
  borderRadius: radius.r8,
  backgroundColor: colors.tile,
  cursor: 'default', // 프로젝트 공통: 기본 커서
} as const

export const resetButton = style({
  ...controlButton,
  ...typography.labelMedium,
  padding: `0 ${space.s16}`,
  color: colors.text2,
  selectors: {
    '&:hover:not(:disabled)': { backgroundColor: colors.secondary },
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
    '&:disabled': { color: colors.textDisabled, cursor: 'not-allowed' },
  },
})

export const iconButton = style({
  ...controlButton,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: CONTROL_HEIGHT_PX, // 정사각형
  padding: 0,
  selectors: {
    '&:hover:not(:disabled)': { backgroundColor: colors.secondary },
    '&:focus-visible': { outline: `2px solid ${colors.main}` },
    '&:disabled': { opacity: 0.5 }, // 불러오는 중
  },
})

// 왼쪽 총 건수 | 가운데 페이지 번호 | 오른쪽 개수 선택
// 양쪽을 1fr로 같게 둬서 페이지 번호가 항상 정가운데
export const footer = style({
  display: 'grid',
  gridTemplateColumns: '1fr auto 1fr',
  alignItems: 'center',
})

export const total = style({
  ...typography.label,
  color: colors.text3,
})

// 페이지당 개수: 페이지 번호 줄 높이(32px)에 맞춘 작은 Select
export const sizeSelect = style({
  ...typography.label,
  gridColumn: 3, // 항상 오른쪽 칸
  justifySelf: 'end',
  width: SIZE_SELECT_WIDTH_PX,
  minWidth: SIZE_SELECT_WIDTH_PX, // Select 기본 최소 폭(160px)보다 좁게
  height: SIZE_SELECT_HEIGHT_PX,
  padding: `0 ${space.s8} 0 ${space.s12}`,
})

// 지점명, 부품명: 한 줄 말줄임 (마우스를 올리면 전체)
export const ellipsis = style({
  display: 'block',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

// 날짜, 수량, 금액: 숫자 폭을 같게 해서 비교하기 쉽게
export const numberCell = style({
  fontVariantNumeric: 'tabular-nums',
})

// 지점 발주 표: 모든 칸의 제목과 값을 칸 가운데에 맞춤 (공통 표는 왼쪽 정렬)
// display: contents => 감싸는 틀 없이 표가 카드 격자에 바로 놓임 (다른 목록 화면과 같은 구조)
export const centeredTable = style({
  display: 'contents',
})

globalStyle(`${centeredTable} th, ${centeredTable} td`, {
  textAlign: 'center',
})

// 제목 뒤 정렬 화살표 자리(화살표 + 간격)만큼 왼쪽을 띄움
// => 화살표까지 합쳐 가운데로 가면 제목 글자가 왼쪽으로 치우침 => 글자 자체가 칸 가운데에 오게 보정
const SORT_ICON_SPACE_PX = 14

// 전체 선택 체크박스는 제외 (정렬 버튼만)
globalStyle(`${centeredTable} th button:not([role='checkbox'])`, {
  marginLeft: SORT_ICON_SPACE_PX,
})

// 카드 격자 배치: 모든 줄이 카드 폭 전체 (내보내기가 없어 필터 줄이 한 줄 전체)
globalStyle(`${card} > *, ${centeredTable} > *`, {
  gridColumn: '1 / -1',
})

// 지점, 긴급도 Select: 검색창과 같은 채움형 (공통 Select는 테두리형이라 필터 줄에서만 덮어씀)
export const filterSelect = style({
  ...FILTER_TEXT,
  width: FILTER_SELECT_WIDTH_PX,
  minWidth: FILTER_SELECT_WIDTH_PX, // Select 기본 최소 폭(160px)보다 좁게
  height: CONTROL_HEIGHT_PX,
  selectors: {
    '&&': { borderColor: 'transparent', background: colors.tile },
    '&&:hover:not(:disabled)': { borderColor: 'transparent', background: colors.secondary },
    '&&[data-state="open"], &&:focus-visible': {
      borderColor: colors.main,
      background: colors.surface,
    },
  },
})

// 요청일 기간: 시작일 ~ 종료일
export const dateRange = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s4,
  color: colors.text3,
})

// 날짜 칸: 공통 DatePicker를 필터 줄 높이, 글자 크기에 맞춤 (&& => 공통 스타일보다 우선)
export const dateInput = style({
  selectors: {
    '&&': { ...FILTER_TEXT, width: DATE_INPUT_WIDTH_PX, height: CONTROL_HEIGHT_PX },
  },
})

// 필터 줄 아래 한 줄: 기간 오류(빨강)
export const rangeError = style({
  ...typography.label,
  margin: `-${space.s8} 0 0`, // 필터 줄 바로 아래 붙게
  color: colors.red,
})

// 365일을 넘겨 시작일을 당겼을 때 안내 (오류가 아니라 회색)
export const rangeNotice = style({
  ...typography.label,
  margin: 0,
  color: colors.text3,
})

// SO 번호: 진하게 (발주를 구분하는 값), 누르면 상세 (부품코드 버튼과 같은 모양)
export const soNumberButton = style({
  padding: 0,
  border: 'none',
  background: 'none',
  color: colors.sidebar,
  font: 'inherit',
  fontWeight: 600,
  fontVariantNumeric: 'tabular-nums',
  cursor: 'default', // 프로젝트 공통: 기본 커서
  selectors: {
    // 줄에 마우스를 올리면 번호도 파랑 (밑줄 대신, 줄의 연한 파랑 면과 같이)
    'tr:hover &:not(:disabled), &:hover:not(:disabled)': { color: colors.main },
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: 2 },
    '&:disabled': { color: colors.textDisabled },
  },
})

// 지점명, 부품명 아래 작은 회색 코드
export const subCode = style({
  ...typography.caption,
  display: 'block',
  color: colors.text3,
})

// 도착 희망일이 지난 입고 대기 발주: 코랄 날짜(지연 카드와 같은 색), D+N은 말풍선
export const lateDate = style({
  color: colors.coral,
})

// 긴급: 코랄 굵은 글자 (지연 날짜와 같은 색)
export const urgentText = style({
  color: colors.coral,
  fontWeight: 600,
})

// 일반 긴급도: 흐린 글자 (긴급만 눈에 띄게)
export const mutedText = style({
  color: colors.text3,
})

// 위에 비치 되어 있는 요약 카드 4개
export const countCards = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: space.s12,
})

export const countCard = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: space.s4,
  padding: `${space.s16} ${space.s20}`,
  border: 'none',
  borderRadius: radius.r16,
  backgroundColor: colors.surface,
  textAlign: 'left',
  cursor: 'default', // 프로젝트 공통: 기본 커서
  selectors: {
    '&:hover': { backgroundColor: colors.tint },
    // 고른 카드: 연한 파랑 면 + 파란 테두리
    '&[aria-pressed="true"]': {
      backgroundColor: colors.tint,
      boxShadow: `inset 0 0 0 1px ${colors.main}`,
    },
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: 2 },
  },
})

export const countLabel = style({
  ...typography.label,
  color: colors.text3,
})

export const countValue = style({
  ...typography.title,
  color: colors.text1,
  fontVariantNumeric: 'tabular-nums',
})

// 지연이 1건 이상: 코랄 숫자
export const countValueAlert = style({
  color: colors.coral,
})
