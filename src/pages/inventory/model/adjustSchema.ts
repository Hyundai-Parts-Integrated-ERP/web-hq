import { z } from 'zod'
import {
  ADJUSTMENT_QUANTITY_MAX,
  isReasonAllowed,
  MEMO_MAX_LENGTH,
  OTHER_REASON,
} from './constants'
import type { AdjustmentType } from './types'

const QUANTITY_PATTERN = /^[\d,]+$/ // 입력 칸은 쉼표가 들어간 글자 ("1,200")

// "1,200" => 1200
export const toQuantity = (text: string) => Number(text.replaceAll(',', ''))

// 입력 칸: 숫자만 남기고 세 자리마다 쉼표, 빈 칸은 그대로
export function toQuantityText(value: string) {
  const digits = value.replace(/\D/g, '')
  return digits ? Number(digits).toLocaleString('ko-KR') : ''
}

// 재고 조정 폼 (기획 IV-02 입력 필드, 서버 StockAdjustmentRequest 규칙)
// 음수 재고, 변동 없음은 현재 재고를 알아야 해서 모달에서 따로 막음
export const adjustSchema = z
  .object({
    sku: z.string().min(1, '부품을 선택해 주세요.'),
    warehouseCode: z.string().min(1, '창고를 선택해 주세요.'),
    adjustmentType: z.enum(['INCREASE', 'DECREASE', 'PHYSICAL_COUNT']),
    quantity: z
      .string()
      .trim()
      .min(1, '수량을 입력해 주세요.')
      .regex(QUANTITY_PATTERN, '0 이상의 정수로 입력해 주세요.')
      .refine(
        (text) => toQuantity(text) <= ADJUSTMENT_QUANTITY_MAX,
        `${ADJUSTMENT_QUANTITY_MAX.toLocaleString('ko-KR')}까지 입력할 수 있습니다.`,
      ),
    reasonCode: z.string().min(1, '사유를 선택해 주세요.'),
    memo: z.string().trim().max(MEMO_MAX_LENGTH, `${MEMO_MAX_LENGTH}자까지 입력할 수 있습니다.`),
  })
  // 증가, 감소는 1 이상 (실사는 0도 가능: 실제로 하나도 없는 경우)
  .refine((value) => value.adjustmentType === 'PHYSICAL_COUNT' || toQuantity(value.quantity) >= 1, {
    path: ['quantity'],
    message: '1 이상 입력해 주세요.',
  })
  // 유형에 맞지 않는 사유는 막음 (화면은 맞는 사유만 보여 줌)
  .refine((value) => isReasonAllowed(value.adjustmentType, value.reasonCode), {
    path: ['reasonCode'],
    message: '사유를 선택해 주세요.',
  })
  // 기획: 사유가 기타면 메모 필수
  .refine((value) => value.reasonCode !== OTHER_REASON || value.memo.length > 0, {
    path: ['memo'],
    message: '사유가 기타면 메모를 입력해 주세요.',
  })

export type AdjustFormValue = z.infer<typeof adjustSchema>

// 조정 후 예상 재고 (기획: 증가 현재+수량, 감소 현재-수량, 실사 입력값 그대로)
export function getExpectedQuantity(
  type: AdjustmentType,
  currentQuantity: number,
  quantity: number,
) {
  if (type === 'INCREASE') return currentQuantity + quantity
  if (type === 'DECREASE') return currentQuantity - quantity
  return quantity
}
