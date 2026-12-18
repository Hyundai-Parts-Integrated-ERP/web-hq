import { style } from '@vanilla-extract/css'
import { colors, radius, space, typography } from '@/shared/styles/tokens.css'

const SUMMARY_MODAL_WIDTH_PX = 520
const NOTE_ICON_OFFSET_PX = 1 // 구매 주문 확정·입고·취소 모달과 같은 폭

// 요약 상자를 쓰는 확인 모달: 제목까지 왼쪽 정렬, 구매 주문 모달과 같은 폭·여백
// (확인 모달 공통 모양은 가운데 정렬 + 넓은 위아래 여백 => && 로 그보다 우선)
export const content = style({
  selectors: {
    '&&': {
      width: SUMMARY_MODAL_WIDTH_PX,
      textAlign: 'left',
      paddingTop: space.s32,
      paddingBottom: space.s32,
      gap: space.s16,
    },
  },
})

// 버튼 줄 오른쪽 정렬 (구매 주문 모달과 같음)
export const actions = style({
  justifyContent: 'flex-end',
})

// 확인 모달 본문: 대상 요약(회색 상자) + 안내 문단 (구매 주문 확정·입고·취소 모달과 같은 모양)
export const body = style({
  display: 'flex',
  flexDirection: 'column',
  gap: space.s16,
  marginTop: space.s4,
})

export const summary = style({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  columnGap: space.s16,
  rowGap: space.s8,
  margin: 0,
  padding: space.s16,
  borderRadius: radius.r8,
  backgroundColor: colors.tile,
})

export const label = style({
  ...typography.label,
  color: colors.text3,
})

export const value = style({
  ...typography.label,
  margin: 0,
  color: colors.text1,
  overflowWrap: 'anywhere',
})

// 안내 문단: 아이콘 + 글자 (글자가 두 줄이어도 아이콘은 첫 줄 옆)
export const note = style({
  ...typography.label, // 요약 상자 글자와 같은 크기 (본문보다 한 단계 작게)
  display: 'flex',
  alignItems: 'flex-start',
  gap: space.s8,
  margin: 0,
  color: colors.text2,
  whiteSpace: 'pre-line',
})

// 진행할 수 없는 이유: 연한 코랄 상자 + 코랄 아이콘, 글자는 회색
// 코랄 글자는 눈이 피로해서 뺌 (연한 코랄 위 코랄 글자 대비 2.9:1)
export const warningNote = style([
  note,
  {
    padding: `${space.s12} ${space.s16}`,
    borderRadius: radius.r8,
    backgroundColor: colors.redTint,
    color: colors.text2,
  },
])

// 아이콘을 글자 첫 줄 가운데에 맞춤 (줄 높이 18, 아이콘 16 => 1px 내림)
export const noteIcon = style({
  flexShrink: 0,
  marginTop: NOTE_ICON_OFFSET_PX,
})
