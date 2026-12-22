import { z } from 'zod'
import { ADDRESS_MAX_LENGTH, NAME_MAX_LENGTH } from './constants'
import { CODE_PATTERN, CODE_PREFIX } from './warehouseCode'

const TEXT_MIN_LENGTH = 2 // 창고명, 주소: 한 글자짜리 장난 입력을 막음
const JAMO_PATTERN = /[ㄱ-ㅎㅏ-ㅣ]/ // 자음, 모음만 따로 쓴 글자 (ㅁㅁㅁ, 서울ㅋ)
const LETTER_PATTERN = /[가-힣A-Za-z]/ // 숫자, 기호만으로는 이름, 주소가 될 수 없음
// 창고명에 쓸 수 있는 글자: 한글, 영문, 숫자, 공백, 괄호, 하이픈 (예: 서울 강남지점, 인천 창고(2))
const NAME_PATTERN = /^[가-힣A-Za-z0-9\s()-]+$/

const MESSAGE = {
  tooShort: `${TEXT_MIN_LENGTH}자 이상 입력해 주세요.`,
  jamo: '자음이나 모음만 따로 입력할 수 없습니다.',
  noLetter: '한글이나 영문을 포함해 주세요.',
} as const

// 등록, 수정에서 같이 쓰는 칸
// 검사 순서: 빈 칸 => 길이 => 자음·모음 => 쓸 수 없는 글자 => 글자 포함 (먼저 걸린 문구 하나만 보임)
const warehouseInfoShape = {
  name: z
    .string()
    .trim()
    .min(1, '창고명을 입력해 주세요.')
    .min(TEXT_MIN_LENGTH, MESSAGE.tooShort)
    .max(NAME_MAX_LENGTH, `${NAME_MAX_LENGTH}자까지 입력할 수 있습니다.`)
    .refine((value) => !JAMO_PATTERN.test(value), MESSAGE.jamo)
    .refine(
      (value) => NAME_PATTERN.test(value),
      '한글, 영문, 숫자, 괄호, 하이픈만 입력할 수 있습니다.',
    )
    .refine((value) => LETTER_PATTERN.test(value), MESSAGE.noLetter),
  // 주소는 선택: 비워 두면 검사하지 않음, 쓰면 창고명과 같은 기준 (쉼표, 마침표 등 기호는 허용)
  address: z
    .string()
    .trim()
    .max(ADDRESS_MAX_LENGTH, `${ADDRESS_MAX_LENGTH}자까지 입력할 수 있습니다.`)
    .refine((value) => value === '' || value.length >= TEXT_MIN_LENGTH, MESSAGE.tooShort)
    .refine((value) => !JAMO_PATTERN.test(value), MESSAGE.jamo)
    .refine((value) => value === '' || LETTER_PATTERN.test(value), MESSAGE.noLetter),
}

// 등록: 코드, 유형, 담당 창고는 등록 때만 정함 (등록 후 바꿀 수 없음)
// 코드는 유형에 맞는 접두어여야 하고, 지점이면 담당 권역 창고가 필수 => 칸끼리 의존해서 폼 단위로 검사
export const createWarehouseSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase() // wh-br-017로 써도 WH-BR-017로 보냄
      .min(1, '창고 코드를 입력해 주세요.')
      .regex(CODE_PATTERN, 'WH-HQ-001, WH-BR-001 형식으로 입력해 주세요.'),
    type: z.enum(['HQ', 'BRANCH'], { error: '유형을 선택해 주세요.' }),
    supplyWarehouseCode: z.string(),
    ...warehouseInfoShape,
  })
  .refine(
    (value) => !CODE_PATTERN.test(value.code) || value.code.startsWith(CODE_PREFIX[value.type]),
    {
      path: ['code'],
      message: '유형에 맞는 코드가 아닙니다. 권역 창고는 WH-HQ-, 지점은 WH-BR-로 시작합니다.',
    },
  )
  .refine((value) => value.type !== 'BRANCH' || value.supplyWarehouseCode !== '', {
    path: ['supplyWarehouseCode'],
    message: '담당 권역 창고를 선택해 주세요.',
  })

export const updateWarehouseSchema = z.object(warehouseInfoShape)

export type CreateWarehouseFormValue = z.infer<typeof createWarehouseSchema>
export type UpdateWarehouseFormValue = z.infer<typeof updateWarehouseSchema>
