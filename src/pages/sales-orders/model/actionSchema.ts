import { z } from 'zod'
import { CANCEL_REASON_MAX_LENGTH, REJECT_MEMO_MAX_LENGTH, REJECT_REASON_CODES } from './constants'

// 거절: 사유 필수, 기타면 메모 필수 (서버도 400)
export const rejectSchema = z
  .object({
    reasonCode: z.enum(REJECT_REASON_CODES, { error: '거절 사유를 골라 주세요.' }),
    memo: z
      .string()
      .trim()
      .max(REJECT_MEMO_MAX_LENGTH, `${REJECT_MEMO_MAX_LENGTH}자까지 입력할 수 있습니다.`),
  })
  .refine((value) => value.reasonCode !== 'OTHER' || value.memo.length > 0, {
    path: ['memo'],
    message: '기타 사유를 입력해 주세요.',
  })

export type RejectFormInput = z.input<typeof rejectSchema>
export type RejectFormValue = z.output<typeof rejectSchema>

// 취소: 사유 필수 (지점이 상세에서 봄)
export const cancelSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, '취소 사유를 입력해 주세요.')
    .max(CANCEL_REASON_MAX_LENGTH, `${CANCEL_REASON_MAX_LENGTH}자까지 입력할 수 있습니다.`),
})

export type CancelFormValue = z.infer<typeof cancelSchema>
