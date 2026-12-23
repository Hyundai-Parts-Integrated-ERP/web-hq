import { z } from 'zod'
import { MAX_LINE_COUNT, MAX_QUANTITY, NOTE_MAX_LENGTH } from './constants'
import { maxDesiredDate, today } from './period'
import type { CreateSalesOrderRequest } from './types'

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

// 발주 요청 작성 (SO-05): 서버 규칙과 같게 미리 확인 (서버도 400)
// - 도착 희망일 필수, 오늘 ~ 60일 후
// - 품목 1 ~ 50줄, 같은 부품은 한 줄에만
export const myOrderSchema = z
  .object({
    desiredDate: z
      .string()
      .min(1, '도착 희망일을 골라 주세요.')
      .refine(
        (date) => date >= today() && date <= maxDesiredDate(),
        '도착 희망일은 오늘부터 60일 안에서 고를 수 있습니다.',
      ),
    priority: z.enum(['NORMAL', 'URGENT']),
    note: z.string().max(NOTE_MAX_LENGTH, `${NOTE_MAX_LENGTH}자까지 입력할 수 있습니다.`),
    lines: z
      .array(lineSchema)
      .min(1, '품목을 한 줄 이상 넣어 주세요.')
      .max(MAX_LINE_COUNT, `품목은 ${MAX_LINE_COUNT}줄까지 넣을 수 있습니다.`),
  })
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

export type MyOrderFormValue = z.infer<typeof myOrderSchema>
export type MyOrderLineFormValue = MyOrderFormValue['lines'][number]

// 새 줄: 부품을 고르기 전 (줄 추가, 새 요청의 첫 줄)
export const EMPTY_LINE: MyOrderLineFormValue = {
  sku: '',
  itemName: '',
  unit: '',
  unitPrice: 0,
  quantity: '',
}

// 폼 값 => 서버 요청 (메모는 비우면 null)
export function toCreateRequest({
  desiredDate,
  priority,
  note,
  lines,
}: MyOrderFormValue): CreateSalesOrderRequest {
  return {
    desiredDate,
    priority,
    note: note.trim() || null,
    lines: lines.map(({ sku, quantity }) => ({ sku, quantity: Number(quantity) })),
  }
}
