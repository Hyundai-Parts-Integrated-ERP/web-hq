import { z } from 'zod'
import { CANCEL_REASON_MAX_LENGTH, MEMO_MAX_LENGTH } from './constants'
import { today } from './period'

// 입고 처리: 입고 일자는 물건이 실제로 도착한 날 => 오늘 이후는 안 됨 (서버도 400)
export const receiveSchema = z.object({
  receivedDate: z
    .string()
    .min(1, '입고 일자를 골라 주세요.')
    .refine((date) => date <= today(), '입고 일자는 오늘 이후일 수 없습니다.'),
  memo: z.string().trim().max(MEMO_MAX_LENGTH, `${MEMO_MAX_LENGTH}자까지 입력할 수 있습니다.`),
})

export type ReceiveFormValue = z.infer<typeof receiveSchema>

// 취소: 사유 필수 (서버 cancelReason으로 남음)
export const cancelSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, '취소 사유를 입력해 주세요.')
    .max(CANCEL_REASON_MAX_LENGTH, `${CANCEL_REASON_MAX_LENGTH}자까지 입력할 수 있습니다.`),
})

export type CancelFormValue = z.infer<typeof cancelSchema>
