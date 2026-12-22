import { globalStyle, style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

// 필터 줄 크기: 공통 검색창, Select 기본(높이 40, 글자 15px)보다 한 단계 작게 => 표가 먼저 보이게
const CONTROL_HEIGHT_PX = 36 // 검색창, Select, 버튼 공통 높이
const SEARCH_MAX_WIDTH_PX = 280
const FILTER_SELECT_WIDTH_PX = 140 // "유형 전체", "상태 전체"가 들어가는 폭
const SUPPLY_SELECT_WIDTH_PX = 160 // "담당 창고 전체"가 들어가는 폭
// 토큰에 14px 글자가 없어서 body(15px)와 label(13px) 사이 값을 여기서만 사용
const FILTER_TEXT = { fontSize: '14px', lineHeight: '20px' } as const
const SIZE_SELECT_WIDTH_PX = 96
const SIZE_SELECT_HEIGHT_PX = 32
const COUNT_GAP_PX = 6 // "창고"와 건수 사이

export const page = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s24,
})

export const header = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between', // 오른쪽에 "창고 추가"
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

// 필터 + 표 + 페이지를 담는 흰 카드
// 첫 줄 "창고 N", 둘째 줄 필터, 나머지 줄(표, 페이지)은 카드 폭을 꽉 채움
export const card = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  rowGap: space.s16,
  padding: space.s24,
  borderRadius: radius.r16,
  backgroundColor: colors.surface,
})

// 필터 줄
export const filters = style({
  flexWrap: 'wrap', // 화면이 좁으면 칸을 줄이다 겹치지 않고 다음 줄로 넘김
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
})

export const search = style({
  flex: 1,
  maxWidth: SEARCH_MAX_WIDTH_PX,
})

// SearchInput은 className이 바깥 틀에 붙어서 안쪽 input 크기는 globalStyle로 덮어씀
globalStyle(`${search} input`, {
  ...FILTER_TEXT,
  height: CONTROL_HEIGHT_PX,
})

// 유형, 상태 Select
export const filterSelect = style({
  ...FILTER_TEXT,
  width: FILTER_SELECT_WIDTH_PX,
  minWidth: FILTER_SELECT_WIDTH_PX, // Select 기본 최소 폭(160px)보다 좁게
  height: CONTROL_HEIGHT_PX,
  // 검색창과 같은 채움형 (공통 Select는 테두리형이라 필터 줄에서만 덮어씀)
  selectors: {
    '&&': { borderColor: 'transparent', background: colors.tile },
    '&&:hover:not(:disabled)': { borderColor: 'transparent', background: colors.secondary },
    '&&[data-state="open"], &&:focus-visible': {
      borderColor: colors.main,
      background: colors.surface,
    },
  },
})

// 초기화, 새로고침 공통 모양: 검색창과 같은 채움형 (테두리 없이 연한 회색 면)
const controlButton = {
  height: CONTROL_HEIGHT_PX,
  border: 'none',
  borderRadius: radius.r8,
  backgroundColor: colors.tile,
} as const

export const resetButton = style({
  flexShrink: 0,
  whiteSpace: 'nowrap', // 좁아져도 "초기화"가 세로로 꺾이지 않게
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
  flexShrink: 0,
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

// "부품 40"
export const summary = style({
  ...typography.section,
  display: 'flex',
  alignItems: 'center',
  gap: COUNT_GAP_PX,
  margin: 0,
  color: colors.text1,
})

export const count = style({
  color: colors.main,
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

// 긴 창고명, 주소: 한 줄 말줄임 (마우스를 올리면 전체)
export const ellipsis = style({
  display: 'block',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

// 창고 표: 모든 칸의 제목과 값을 칸 가운데에 맞춤 (부품, 재고 표와 같음)
// display: contents => 감싸는 틀 없이 표가 카드 격자에 바로 놓임
export const centeredTable = style({
  display: 'contents',
})

globalStyle(`${centeredTable} th, ${centeredTable} td`, {
  textAlign: 'center',
})

// 제목 뒤 정렬 화살표 자리(화살표 + 간격)만큼 왼쪽을 띄움
// => 화살표까지 합쳐 가운데로 가면 제목 글자가 왼쪽으로 치우침 => 글자 자체가 칸 가운데에 오게 보정
const SORT_ICON_SPACE_PX = 14

globalStyle(`${centeredTable} th button`, {
  marginLeft: SORT_ICON_SPACE_PX,
})

// 카드 격자 배치: 모든 줄이 카드 폭 전체
globalStyle(`${card} > *, ${centeredTable} > *`, {
  gridColumn: '1 / -1',
})

// 담당 창고 Select (지점의 담당 권역 창고로 거름)
export const supplySelect = style({
  selectors: {
    '&&': { width: SUPPLY_SELECT_WIDTH_PX, minWidth: SUPPLY_SELECT_WIDTH_PX },
  },
})

// 위 큰 글자 + 아래 작은 회색 글자 (권역 창고 주소 / 담당 지점 수)
export const cellStack = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  minWidth: 0,
})

export const subText = style({
  ...typography.caption,
  color: colors.text3,
})

// 창고 코드: 숫자, 하이픈 폭을 같게 => 코드끼리 비교하기 쉽게
export const code = style({
  fontVariantNumeric: 'tabular-nums',
})

// 담당 창고가 없는 권역 창고
export const empty = style({
  color: colors.textDisabled,
})
