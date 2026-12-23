import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const FIELD_HEIGHT_PX = 48 // 공통 Input 높이에 Select를 맞춤
const INFO_LABEL_WIDTH_PX = 96 // 조회 화면 라벨 칸 (가장 긴 "안전재고 기본"이 한 줄에 들어가는 폭)

// 제목 아래 "부품코드 · 분류 · 단위"
export const summaryMeta = style({
  ...typography.body,
  margin: 0,
  color: colors.text2,
})

// 부품코드는 이 부품을 찾는 기준이라 굵게, 분류는 보조 정보 (재고 서랍과 같음)
export const summarySku = style({
  fontWeight: 700,
  color: colors.text1,
})

// 등록일: 부품코드 줄 아래, 작고 연한 글자
export const summaryDate = style({
  ...typography.caption,
  margin: `${space.s4} 0 0`,
  color: colors.text3,
})

// 폼 전체: 구역(기본 정보, 상태) 사이 간격
// fieldset의 기본 테두리, 여백 제거 => 지점 직원, 저장 중일 때 disabled로 안의 칸을 한 번에 막기 위해 사용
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

// 한 줄에 두 칸 (단가 + 안전재고)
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

// 지점 직원 조회 화면: 폼과 같은 자리에서 시작
export const infoSection = style({
  marginTop: space.s24,
})

// 라벨 | 값 표 (창고 수정 모달의 고정 정보와 같은 회색 상자)
export const info = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s12,
  margin: 0,
  padding: space.s16,
  borderRadius: radius.r8,
  backgroundColor: colors.tile,
})

export const infoRow = style({
  display: 'grid',
  gridTemplateColumns: `${INFO_LABEL_WIDTH_PX}px 1fr`,
  columnGap: space.s16,
})

export const infoLabel = style({
  ...typography.label,
  color: colors.text3,
})

// 설명은 길 수 있음 => 줄바꿈 유지, 긴 단어도 칸 안에서 줄바꿈
export const infoValue = style({
  ...typography.label,
  margin: 0,
  color: colors.text1,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
})
