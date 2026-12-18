import type { SalesOrderAvailability } from './types'

export type PartShortage = {
  sku: string
  requestedQuantity: number // 같은 부품 여러 줄은 합친 수량
  availableQuantity: number
  shortageQuantity: number
}

// 부품별 부족 수량: 같은 부품이 여러 줄이면 요청 수량을 합쳐서 봄
// => 서버는 줄마다 가용 재고와 비교해 줘서, 두 줄 각각은 충분해도 합치면 모자랄 수 있음 (승인은 합친 수량을 예약)
export function toPartShortages(availability: SalesOrderAvailability): PartShortage[] {
  const bySku = new Map<string, { requested: number; available: number }>()
  for (const line of availability.lines) {
    const part = bySku.get(line.sku)
    bySku.set(line.sku, {
      requested: (part?.requested ?? 0) + line.requestedQuantity,
      available: line.availableQuantity,
    })
  }
  return [...bySku].map(([sku, { requested, available }]) => ({
    sku,
    requestedQuantity: requested,
    availableQuantity: available,
    shortageQuantity: Math.max(requested - available, 0),
  }))
}

export const hasShortage = (shortages: PartShortage[]) =>
  shortages.some((part) => part.shortageQuantity > 0)
