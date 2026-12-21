import { z } from 'zod'
import { CANCEL_REASON_MAX_LENGTH, DISCREPANCY_REASON_CODES, NOTE_MAX_LENGTH } from './constants'
import { today } from './period'

// 요청 취소: 지점은 사유 선택(서버도 생략 가능, 500자), 본사가 상세에서 봄
export const cancelSchema = z.object({
  reason: z
    .string()
    .trim()
    .max(CANCEL_REASON_MAX_LENGTH, `${CANCEL_REASON_MAX_LENGTH}자까지 입력할 수 있습니다.`),
})

export type CancelFormValue = z.infer<typeof cancelSchema>

const QUANTITY_PATTERN = /^\d+$/

// 받은 수량이 승인 수량과 다른 줄이 있는지 (숫자가 아닌 칸은 아직 입력 중이라 빼고 봄)
export const hasQuantityDifference = (lines: { approved: number; received: string }[]) =>
  lines.some(
    ({ approved, received }) =>
      QUANTITY_PATTERN.test(received.trim()) && Number(received) !== approved,
  )

// 도착 입고 확인 (SO-06): 서버 규칙과 같게 미리 확인 (서버도 400)
// - 줄마다 받은 수량 0 ~ 승인 수량 (0개도 받을 수 있음)
// - 도착일은 승인일 ~ 오늘
// - 승인 수량과 다른 줄이 있으면 차이 사유 필수, 기타면 메모 필수
export const createReceiveSchema = (approvedAt: string) =>
  z
    .object({
      receivedDate: z
        .string()
        .min(1, '도착일을 골라 주세요.')
        .refine(
          (date) => date >= approvedAt && date <= today(),
          `도착일은 승인일(${approvedAt})부터 오늘까지 고를 수 있습니다.`,
        ),
      // 입력 칸 값 그대로(문자) 두고 보낼 때 숫자로 바꿈 => 지우는 중에 0이 끼어들지 않게
      lines: z.array(z.object({ lineNo: z.number(), approved: z.number(), received: z.string() })),
      discrepancyReasonCode: z.union([z.enum(DISCREPANCY_REASON_CODES), z.literal('')]),
      memo: z.string().trim().max(NOTE_MAX_LENGTH, `${NOTE_MAX_LENGTH}자까지 입력할 수 있습니다.`),
    })
    .superRefine((value, context) => {
      value.lines.forEach(({ approved, received }, index) => {
        const isValid = QUANTITY_PATTERN.test(received.trim()) && Number(received) <= approved
        if (!isValid) {
          context.addIssue({
            code: 'custom',
            path: ['lines', index, 'received'],
            message: `받은 수량은 0부터 승인 수량(${approved})까지 입력할 수 있습니다.`,
          })
        }
      })
      if (hasQuantityDifference(value.lines) && !value.discrepancyReasonCode) {
        context.addIssue({
          code: 'custom',
          path: ['discrepancyReasonCode'],
          message: '승인 수량과 다르게 받았으면 차이 사유를 골라 주세요.',
        })
      }
      // 차이가 없으면 사유 칸이 숨음 => 남아 있는 "그 외" 값으로 메모를 요구하지 않음
      const isOtherReason =
        hasQuantityDifference(value.lines) && value.discrepancyReasonCode === 'OTHER'
      if (isOtherReason && !value.memo) {
        context.addIssue({ code: 'custom', path: ['memo'], message: '기타 사유를 입력해 주세요.' })
      }
    })

export type ReceiveFormValue = z.infer<ReturnType<typeof createReceiveSchema>>
