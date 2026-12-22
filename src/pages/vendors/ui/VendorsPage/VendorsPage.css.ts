import { globalStyle, style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

// 필터 줄 크기: 공통 검색창, Select 기본(높이 40, 글자 15px)보다 한 단계 작게 => 표가 먼저 보이게
const CONTROL_HEIGHT_PX = 36 // 검색창, Select, 버튼 공통 높이
const SEARCH_MAX_WIDTH_PX = 280
const FILTER_SELECT_WIDTH_PX = 140 // "상태 전체"가 들어가는 폭
// 토큰에 14px 글자가 없어서 body(15px)와 label(13px) 사이 값을 여기서만 사용
const FILTER_TEXT = { fontSize: '14px', lineHeight: '20px' } as const
const SIZE_SELECT_WIDTH_PX = 96
const SIZE_SELECT_HEIGHT_PX = 32
const COUNT_GAP_PX = 6 // "공급사"와 건수 사이

export const page = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s24,
})

export const header = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between', // 오른쪽에 "공급사 추가"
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
// 첫 줄 "공급사 N", 둘째 줄 왼쪽 필터 | 오른쪽 내보내기, 나머지 줄(표, 페이지)은 카드 폭을 꽉 채움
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

// 분류, 상태 Select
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

// 표 위 줄: 왼쪽 건수 | 오른쪽 내보내기
// 필터 줄 오른쪽 (선택 개수, 내보내기)
export const toolbar = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: space.s12,
})

export const toolbarActions = style({
  display: 'flex',
  alignItems: 'center',
  gap: space.s8,
})

export const toolbarError = style({
  ...typography.label,
  margin: 0,
  color: colors.red,
})

// "공급사 6"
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

// 체크한 공급사 수 => 이 수만큼만 내보냄
export const selected = style({
  ...typography.label,
  marginLeft: space.s4,
  color: colors.text3,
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

// 공급사 코드: 상세를 여는 버튼 (사이드바 색 글자, 마우스를 올리면 밑줄)
export const codeButton = style({
  maxWidth: '100%',
  margin: '0 auto', // 칸 가운데
  padding: 0,
  border: 'none',
  background: 'none',
  color: colors.sidebar,
  font: 'inherit',
  selectors: {
    // 줄에 마우스를 올리면 번호도 파랑 (밑줄 대신, 줄의 연한 파랑 면과 같이)
    'tr:hover &:not(:disabled), &:hover:not(:disabled)': { color: colors.main },
    '&:focus-visible': { outline: `2px solid ${colors.main}`, outlineOffset: 2 },
    '&:disabled': { color: colors.textDisabled },
  },
})

// 공급사 코드, 공급사명: 한 줄 말줄임 (마우스를 올리면 전체)
export const ellipsis = style({
  display: 'block',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

// 연락처, 입고 대기: 숫자 폭을 같게 해서 비교하기 쉽게
export const numberCell = style({
  fontVariantNumeric: 'tabular-nums',
})

// 공급사 표: 모든 칸의 제목과 값을 칸 가운데에 맞춤 (공통 표는 왼쪽 정렬)
// display: contents => 감싸는 틀 없이 내보내기 줄, 표가 카드 격자에 바로 놓임 (내보내기를 필터 줄 오른쪽에 두기 위해)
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

// 카드 격자 배치: 기본은 한 줄 전체 => 필터는 둘째 줄 왼쪽, 내보내기는 둘째 줄 오른쪽
globalStyle(`${card} > *, ${centeredTable} > *`, {
  gridColumn: '1 / -1',
})

globalStyle(`${card} ${filters}`, {
  gridColumn: '1',
  gridRow: '2',
})

globalStyle(`${card} ${toolbar}`, {
  gridColumn: '2',
  gridRow: '2',
})

// 입고 대기 PO가 있는 공급사: 파란 글자 (Figma) => 비활성으로 바꾸기 전에 눈에 띄게
export const pendingCount = style({
  color: colors.main,
  fontWeight: 600,
})
