import { globalStyle, style } from '@vanilla-extract/css'
import { colors, space, typography } from '@/shared/styles/tokens.css'

// 수량 + 작은 회색 단위 (재고 현황, 재고 변동 이력 표에서 같이 씀)
// 칸을 반으로 나눠 숫자는 가운데선 왼쪽에 오른쪽 정렬, 단위는 오른쪽에 왼쪽 정렬
// => 단위 길이(EA, SET)가 달라도 숫자 끝이 모든 행에서 같은 자리에 맞춰짐
export const quantityCell = style({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  alignItems: 'baseline',
  columnGap: space.s4,
})

export const unit = style({
  ...typography.caption,
  color: colors.text3,
  textAlign: 'left',
})

globalStyle(`${quantityCell} > :first-child`, { textAlign: 'right' })
