import { style } from '@vanilla-extract/css'
import { colors, space, typography } from '@/shared/styles/tokens.css'

const BOX_SIZE_PX = 16
const BOX_RADIUS_PX = 3
const FOCUS_OUTLINE_OFFSET_PX = 2
const DASH_WIDTH_PX = 8
const DASH_HEIGHT_PX = 2

export const field = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: space.s8,
  // inline 요소라 기본은 글자 기준선(baseline)에 맞춰져 표 칸 안에서 위로 떠 보임 => 가운데로
  verticalAlign: 'middle',
})

export const box = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: BOX_SIZE_PX,
  height: BOX_SIZE_PX,
  padding: 0,
  border: `1px solid ${colors.divider}`,
  borderRadius: BOX_RADIUS_PX,
  background: colors.surface,
  transition: 'background 0.15s, border-color 0.15s',
  selectors: {
    '&:hover:not(:disabled)': { borderColor: colors.main },
    // 부분 선택도 선택과 같은 파란 박스 (안의 표시만 다름)
    '&[data-state="checked"], &[data-state="indeterminate"]': {
      background: colors.main,
      borderColor: colors.main,
    },
    '&:focus-visible': {
      outline: `2px solid ${colors.main}`,
      outlineOffset: FOCUS_OUTLINE_OFFSET_PX,
    },
    // 선택할 수 없음 / 선택된 채로 해제할 수 없음 모두 회색으로 보임
    '&:disabled': { background: colors.tile, borderColor: colors.border, cursor: 'not-allowed' },
    '&:disabled[data-state="checked"], &:disabled[data-state="indeterminate"]': {
      background: colors.border,
    },
  },
})

export const indicator = style({
  display: 'flex',
})

export const checkMark = style({
  selectors: {
    [`${indicator}[data-state="indeterminate"] &`]: { display: 'none' },
  },
})

// 부분 선택 표시 (흰 가로 막대)
export const dash = style({
  width: DASH_WIDTH_PX,
  height: DASH_HEIGHT_PX,
  borderRadius: DASH_HEIGHT_PX / 2,
  background: colors.surface,
  selectors: {
    [`${indicator}[data-state="checked"] &`]: { display: 'none' },
  },
})

export const label = style({
  ...typography.body,
  color: colors.text1,
  cursor: 'pointer', // 글자를 눌러도 선택됨
  selectors: {
    [`${box}:disabled + &`]: { color: colors.textDisabled, cursor: 'default' },
    'fieldset:disabled &': { cursor: 'default' },
  },
})
