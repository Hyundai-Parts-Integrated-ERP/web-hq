// 수량: 1234 => "1,234" (기획: 천 단위 구분)
export const formatQuantity = (quantity: number) => quantity.toLocaleString('ko-KR')

// 변동량: 부호를 붙임 (+5, -2, 0)
export const formatChange = (quantity: number) =>
  quantity > 0 ? `+${formatQuantity(quantity)}` : formatQuantity(quantity)

// 안전재고가 없는 재고(부품 정보 없음 등)는 "-"
export const formatSafetyStock = (safetyStock: number | null) =>
  safetyStock === null ? '-' : formatQuantity(safetyStock)
