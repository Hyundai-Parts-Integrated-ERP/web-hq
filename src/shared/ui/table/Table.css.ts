import { createContainer, globalStyle, style } from '@vanilla-extract/css'
import { colors, space, typography } from '@/shared/styles/tokens.css'

const HEADER_HEIGHT_PX = 40 // 제목 줄 높이 (필터 Select, 검색창과 같은 40px)
const ROW_HEIGHT_PX = 48 // 내용 줄 높이 (배지, 체크박스가 들어가도 답답하지 않은 높이)
const SORT_ICON_GAP_PX = 2 // 제목 글자와 정렬 화살표 사이
const MESSAGE_PADDING_PX = 48 // 불러오는 중, 결과 없음 안내의 위아래 여백
const ACTIVE_ROW_BAR_PX = 3 // 상세를 열어 둔 줄 왼쪽 파란 선 두께
const HOVER_RADIUS_PX = 10 // 그 면의 양 끝 모서리

// 표 폭에 따라 글자와 칸 여백을 줄이는 기준 (창 폭이 아니라 표를 감싼 틀의 폭 기준)
// 칸이 좁아져도 긴 내용(지점명, 날짜, 배지)이 ...으로 잘리지 않게 단계적으로 축소
const COMPACT_WIDTH_PX = 1000 // 이하: 글자 14px, 칸 여백 10px
const DENSE_WIDTH_PX = 880 // 이하: 글자 13px, 칸 여백 8px
const COMPACT_PADDING_PX = 10
const DENSE_PADDING_PX = 8

const tableContainer = createContainer()
const compactQuery = `${tableContainer} (max-width: ${COMPACT_WIDTH_PX}px)`
const denseQuery = `${tableContainer} (max-width: ${DENSE_WIDTH_PX}px)`

// 표를 감싸는 틀: 넘치는 만큼만 가로 스크롤
export const scroll = style({
  width: '100%',
  overflowX: 'auto',
  containerName: tableContainer, // 안쪽 칸들이 이 틀의 폭을 기준으로 크기를 줄임
  containerType: 'inline-size',
})

// 표 전체
export const table = style({
  width: '100%', // 카드 폭을 꽉 채움
  // collapse로 하면 칸 테두리가 합쳐지면서 border-radius가 먹지 않아서 separate + 간격 0으로 설정
  borderCollapse: 'separate',
  borderSpacing: 0,
  // 칸 폭을 내용 길이가 아니라 제목 칸에 준 width로 고정 => 페이지를 넘겨도 칸 폭이 흔들리지 않음
  tableLayout: 'fixed',
})

// 제목 줄: 면 없이 연한 회색 글자 + 아래 선만 => 표가 가볍게 보이고 내용이 먼저 보임
export const headerCell = style({
  ...typography.labelMedium,
  height: HEADER_HEIGHT_PX,
  padding: `0 ${space.s12}`,
  color: colors.gray500, // 내용(text2)보다 한 단계 연하게
  textAlign: 'left',
  whiteSpace: 'nowrap', // 칸이 좁아도 제목이 두 줄로 꺾이지 않게
  borderBottom: `1px solid ${colors.border}`,
  // 표가 좁아지면 칸 여백을 줄여서 내용 칸과 시작선을 맞춤
  '@container': {
    [compactQuery]: { padding: `0 ${COMPACT_PADDING_PX}px` },
    [denseQuery]: { padding: `0 ${DENSE_PADDING_PX}px` },
  },
})

// 정렬 버튼: 제목 글자처럼 보이게 버튼 기본 모양(테두리, 배경, 여백)을 모두 지움
export const sortButton = style({
  ...typography.labelMedium, // 버튼은 글꼴을 물려받지 않아서 제목과 같은 글꼴을 다시 지정
  display: 'inline-flex', // 글자와 화살표를 가로로 나란히
  alignItems: 'center',
  gap: SORT_ICON_GAP_PX,
  padding: 0,
  border: 'none',
  background: 'none',
  color: 'inherit', // 글자색은 제목 칸(text3)을 그대로 따라감
  cursor: 'default', // 프로젝트 공통: 누를 수 있는 요소도 기본 화살표 커서
  selectors: {
    '&:hover': { color: colors.text1 }, // 마우스를 올리면 진하게 => 누를 수 있다는 표시
    // 키보드(Tab)로 왔을 때만 파란 테두리 (마우스 클릭 때는 안 보임)
    '&:focus-visible': { outline: `2px solid ${colors.main}`, borderRadius: 4 },
  },
})

// 정렬 화살표 아이콘: 선 굵기와 끝 모양 (색은 아래 sortArrow, sortArrowActive가 정함)
export const sortIcon = style({
  flexShrink: 0, // 제목이 길어도 화살표가 찌그러지지 않게
  strokeWidth: 1.3,
  strokeLinecap: 'round', // 선 끝을 둥글게 (다른 line 아이콘과 같은 모양)
  strokeLinejoin: 'round',
})

export const sortArrow = style({ stroke: colors.textDisabled }) // 정렬하지 않는 방향: 연한 회색
export const sortArrowActive = style({ stroke: colors.main }) // 정렬 중인 방향: 파랑

// 정렬하지 않는 칸의 화살표: 평소에는 숨기고 마우스를 올리거나 키보드로 왔을 때만 보임
// => 모든 제목에 화살표가 반복되지 않게 (자리는 남겨서 제목 위치가 흔들리지 않음)
export const sortIconIdle = style({
  opacity: 0,
  transition: 'opacity 0.15s',
  selectors: {
    [`${sortButton}:hover &, ${sortButton}:focus-visible &`]: { opacity: 1 },
  },
})

// 내용 한 줄
export const row = style({
  transition: 'background 0.15s', // 배경이 바뀔 때 살짝 부드럽게
  selectors: {
    // 체크한 줄 (TableRow의 isSelected) => hover보다 뒤에 둬서 선택 색이 우선
    '&[data-selected]': { background: colors.tint },
    // 상세를 열어 둔 줄 => 체크한 줄과 같은 색 + 왼쪽 파란 선
    '&[data-active]': {
      background: colors.tint,
      boxShadow: `inset ${ACTIVE_ROW_BAR_PX}px 0 0 ${colors.main}`,
    },
  },
})

// 마우스를 올린 줄: 줄 높이를 꽉 채운 연한 파랑 면, 양 끝만 살짝 둥글게 (프로필 메뉴 항목과 같은 톤)
// 줄(tr)에는 모서리, 여백이 안 먹어서 칸마다 뒤에 면(::before)을 깔고 이어 붙임
// 상세를 열어 둔 줄(data-active)은 이미 연한 파랑이라 깔지 않음 => 면이 왼쪽 파란 선(tr의 boxShadow)을 가리지 않게
globalStyle(`${row} > td`, {
  position: 'relative',
  zIndex: 0, // 칸 안에서 면(-1)이 글자 뒤로 가게
})

globalStyle(`${row}:hover:not([data-active]) > td::before`, {
  content: '""',
  position: 'absolute',
  inset: 0, // 줄 높이를 꽉 채움
  zIndex: -1,
  background: colors.tint,
})

globalStyle(`${row}:hover:not([data-active]) > td:first-child::before`, {
  borderTopLeftRadius: HOVER_RADIUS_PX,
  borderBottomLeftRadius: HOVER_RADIUS_PX,
})

globalStyle(`${row}:hover:not([data-active]) > td:last-child::before`, {
  borderTopRightRadius: HOVER_RADIUS_PX,
  borderBottomRightRadius: HOVER_RADIUS_PX,
})

// 내용 칸
export const cell = style({
  ...typography.body,
  height: ROW_HEIGHT_PX,
  padding: `0 ${space.s12}`, // 제목 칸과 같은 좌우 여백 => 제목과 내용의 시작선이 맞음
  color: colors.text2, // 기본 글자(text1)보다 연한 회색 => 배지와 정렬 화살표가 먼저 보이게
  borderBottom: `1px solid ${colors.border}`, // 줄 사이 구분선
  // 내용이 칸보다 길면 한 줄로 자르고 끝에 ... 표시 (세 줄이 함께 있어야 동작)
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  fontVariantNumeric: 'tabular-nums', // 사번, 날짜 숫자 폭을 맞춤
  // 표가 좁아지면 글자와 칸 여백을 줄여서 긴 내용이 ...으로 잘리지 않게 함
  '@container': {
    [compactQuery]: { fontSize: 14, lineHeight: '20px', padding: `0 ${COMPACT_PADDING_PX}px` },
    [denseQuery]: { fontSize: 13, lineHeight: '18px', padding: `0 ${DENSE_PADDING_PX}px` },
  },
})

// 불러오는 중, 실패, 결과 없음 안내 줄
export const message = style({
  ...typography.label,
  padding: `${MESSAGE_PADDING_PX}px 0`, // 표가 너무 납작해 보이지 않게 위아래로 넉넉히
  textAlign: 'center',
  color: colors.text3, // 안내 문구는 보조 글자색
  borderBottom: `1px solid ${colors.border}`, // 다른 줄과 같은 아래 구분선
})
