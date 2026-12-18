import { formatAmount } from './format'
import type { PurchaseOrder, PurchaseOrderLine } from './types'

// 단가가 바뀐 품목 한 줄 (확인 모달에 "이전 → 지금" 으로 보여줌)
export type PriceChange = {
  sku: string
  itemName: string
  before: number
  after: number
}

// 확인 모달 한 줄: "브레이크 패드 (전륜) ₩38,500 → ₩40,000"
export const formatPriceChange = ({ itemName, before, after }: PriceChange) =>
  `${itemName} ${formatAmount(before)} → ${formatAmount(after)}`

const LINE_PRICE_FIELD = /^lines\[(\d+)\]\.unitPrice$/ // 서버 PRICE_CHANGED의 field: 상세 lines 배열 위치
const NEW_PRICE_IN_REASON = /([\d,]+)원으로/ // 사유 글 "...8,000원에서 8,500원으로 변경되었습니다."

export type ErrorDetail = { field: string; reason: string } // 오류 응답 errors 한 줄

// PRICE_CHANGED 한 줄 => 몇 번째 줄이 얼마로 바뀌었는지, 형식이 달라 못 읽으면 undefined
function parsePriceDetail({ field, reason }: ErrorDetail) {
  const index = LINE_PRICE_FIELD.exec(field)?.[1]
  const after = NEW_PRICE_IN_REASON.exec(reason)?.[1]
  if (index === undefined || after === undefined) return undefined
  return { index: Number(index), after: Number(after.replaceAll(',', '')) }
}

// 확정 409 PRICE_CHANGED => 수정 화면과 같은 "부품명 ₩이전 → ₩지금" 줄
// 이전 단가와 부품명은 주문(상세)에서, 지금 단가만 사유 글에서 읽음
// 사유 글 형식이 달라 읽지 못하면 서버 사유를 그대로 보여줌
export function toPriceChangeLines(order: PurchaseOrder, details: ErrorDetail[]) {
  return details.map((detail) => {
    const parsed = parsePriceDetail(detail)
    const line = parsed && order.lines[parsed.index]
    if (!parsed || !line) return detail.reason
    return formatPriceChange({ ...line, before: line.unitPrice, after: parsed.after })
  })
}

// 사용자가 모달에서 본 단가로 바꾼 줄들 (확인한 단가 그대로)
// 사유를 하나라도 못 읽으면 undefined => 무엇을 확인했는지 알 수 없으니 다시 확인받음
export function toApprovedLines(order: PurchaseOrder, details: ErrorDetail[]) {
  const parsed = details.map(parsePriceDetail)
  if (parsed.some((item) => item === undefined)) return undefined
  return order.lines.map((line, index) => {
    const changed = parsed.find((item) => item?.index === index)
    return changed ? { ...line, unitPrice: changed.after } : line
  })
}

type PricedLine = Pick<PurchaseOrderLine, 'sku' | 'itemName' | 'unitPrice'>

// 화면에서 보던 단가와 저장 응답(저장 시점 단가)을 부품코드로 비교
export function findPriceChanges(shown: PricedLine[], saved: PricedLine[]): PriceChange[] {
  return saved.flatMap((line) => {
    const before = shown.find((item) => item.sku === line.sku)?.unitPrice
    if (before === undefined || before === line.unitPrice) return []
    return [{ sku: line.sku, itemName: line.itemName, before, after: line.unitPrice }]
  })
}

// 주문 내용은 그대로 다시 저장하는 요청 => 서버가 지금 단가로 다시 저장함 (단가 변동 반영)
export const toResaveRequest = (order: PurchaseOrder) => ({
  poNumber: order.poNumber,
  version: order.version,
  vendorCode: order.vendorCode,
  warehouseCode: order.warehouseCode,
  expectedDate: order.expectedDate,
  memo: order.note,
  lines: order.lines.map(({ sku, quantity }) => ({ sku, quantity })),
})
