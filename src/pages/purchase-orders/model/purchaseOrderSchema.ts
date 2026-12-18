import { z } from 'zod'
import { MAX_LINE_COUNT, MAX_QUANTITY, MEMO_MAX_LENGTH } from './constants'

const QUANTITY_PATTERN = /^\d+$/

// 품목 한 줄: 부품을 고르면 이름, 단위, 단가는 부품 마스터 값으로 채움 (화면 표시용, 서버로는 부품코드와 수량만 보냄)
const lineSchema = z.object({
  sku: z.string().min(1, '부품을 골라 주세요.'),
  itemName: z.string(),
  unit: z.string(),
  unitPrice: z.number(),
  // 입력 칸 값 그대로(문자) 두고 보낼 때 숫자로 바꿈 => 지우는 중에 0이 끼어들지 않게
  quantity: z
    .string()
    .trim()
    .min(1, '수량을 입력해 주세요.')
    .regex(QUANTITY_PATTERN, '숫자만 입력해 주세요.')
    .refine((value) => Number(value) >= 1, '1 이상 입력해 주세요.')
    .refine(
      (value) => Number(value) <= MAX_QUANTITY,
      `${MAX_QUANTITY.toLocaleString()}까지 입력할 수 있습니다.`,
    ),
})

// 도착 예정일은 서버에서 선택값 => 임시저장은 비워도 되고, 확정할 때만 화면에서 따로 확인
export const purchaseOrderSchema = z
  .object({
    vendorCode: z.string().min(1, '공급사를 골라 주세요.'),
    warehouseCode: z.string().min(1, '입고 창고를 골라 주세요.'),
    expectedDate: z.string(),
    memo: z.string().max(MEMO_MAX_LENGTH, `${MEMO_MAX_LENGTH}자까지 입력할 수 있습니다.`),
    lines: z
      .array(lineSchema)
      .min(1, '품목을 한 줄 이상 넣어 주세요.')
      .max(MAX_LINE_COUNT, `품목은 ${MAX_LINE_COUNT}줄까지 넣을 수 있습니다.`),
  })
  // 같은 부품은 한 줄에만 (서버 DUPLICATE_SKU를 미리 막음)
  .superRefine(({ lines }, context) => {
    const seen = new Set<string>()
    lines.forEach(({ sku }, index) => {
      if (!sku) return
      if (seen.has(sku)) {
        context.addIssue({
          code: 'custom',
          path: ['lines', index, 'sku'],
          message: '이미 넣은 부품입니다.',
        })
      }
      seen.add(sku)
    })
  })

export type PurchaseOrderFormValue = z.infer<typeof purchaseOrderSchema>
export type PurchaseOrderLineFormValue = PurchaseOrderFormValue['lines'][number]

// 새 줄: 부품을 고르기 전 (줄 추가, 새 주문의 첫 줄)
export const EMPTY_LINE: PurchaseOrderLineFormValue = {
  sku: '',
  itemName: '',
  unit: '',
  unitPrice: 0,
  quantity: '',
}

// 폼 값 => 서버 요청의 공통 부분 (작성, 수정)
export function toPurchaseOrderRequest({
  vendorCode,
  warehouseCode,
  expectedDate,
  memo,
  lines,
}: PurchaseOrderFormValue) {
  return {
    vendorCode,
    warehouseCode,
    expectedDate: expectedDate || null,
    memo: memo.trim() || null,
    lines: lines.map(({ sku, quantity }) => ({ sku, quantity: Number(quantity) })),
  }
}
