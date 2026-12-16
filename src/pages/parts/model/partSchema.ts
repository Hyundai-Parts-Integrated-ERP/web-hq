import { z } from 'zod'
import { toNumber } from './format'

// 서버 ItemCreateRequest, ItemUpdateRequest와 같은 길이 제한 (개발 서버 Swagger 기준)
const SKU_MAX_LENGTH = 50
const NAME_MAX_LENGTH = 100
const DESCRIPTION_MAX_LENGTH = 255 // 기획은 500자, 서버는 255자 => 서버 기준 (백엔드에 확인 요청함)
const INT_MAX = 2_147_483_647 // 서버 int32 최대값
const SKU_PATTERN = /^[A-Z0-9]+(-[A-Z0-9]+)*$/ // 대문자, 숫자, 하이픈 (예: ENG-OIL-5W30-1L)
const NUMBER_TEXT_PATTERN = /^[\d,]+$/ // 입력 칸은 쉼표가 들어간 글자 ("42,000")

// 단가, 안전재고: 입력 칸에서는 글자, 서버에는 숫자로 보냄 (toRequest에서 변환)
const numberText = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label}를 입력해 주세요.`)
    .regex(NUMBER_TEXT_PATTERN, '0 이상의 정수로 입력해 주세요.')
    .refine((text) => toNumber(text) <= INT_MAX, '입력할 수 있는 범위를 넘었습니다.')

// 등록, 수정에서 같이 쓰는 칸
const partInfoShape = {
  name: z
    .string()
    .trim()
    .min(1, '부품명을 입력해 주세요.')
    .max(NAME_MAX_LENGTH, `${NAME_MAX_LENGTH}자까지 입력할 수 있습니다.`),
  category: z.string({ error: '분류를 선택해 주세요.' }).min(1, '분류를 선택해 주세요.'),
  unitPrice: numberText('단가'),
  safetyStock: numberText('안전재고'),
  description: z
    .string()
    .trim()
    .max(DESCRIPTION_MAX_LENGTH, `${DESCRIPTION_MAX_LENGTH}자까지 입력할 수 있습니다.`),
}

// 등록: SKU, 단위는 등록 때만 정함 (등록 후 바꿀 수 없음)
export const createPartSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(1, '부품코드를 입력해 주세요.')
    .max(SKU_MAX_LENGTH, `${SKU_MAX_LENGTH}자까지 입력할 수 있습니다.`)
    .regex(SKU_PATTERN, '영문 대문자, 숫자, 하이픈(-)만 입력할 수 있습니다.'),
  unit: z.string({ error: '단위를 선택해 주세요.' }).min(1, '단위를 선택해 주세요.'),
  ...partInfoShape,
})

export const updatePartSchema = z.object(partInfoShape)

export type CreatePartFormValue = z.infer<typeof createPartSchema>
export type UpdatePartFormValue = z.infer<typeof updatePartSchema>
