import { z } from 'zod'
import { ADDRESS_MAX_LENGTH, CODE_MAX_LENGTH, NAME_MAX_LENGTH } from './constants'

// 서버 규칙: 영문, 숫자, 하이픈 (예: WH-BR-017)
const CODE_PATTERN = /^[A-Za-z0-9-]+$/

// 등록, 수정에서 같이 쓰는 칸
const warehouseInfoShape = {
  name: z
    .string()
    .trim()
    .min(1, '창고명을 입력해 주세요.')
    .max(NAME_MAX_LENGTH, `${NAME_MAX_LENGTH}자까지 입력할 수 있습니다.`),
  address: z
    .string()
    .trim()
    .max(ADDRESS_MAX_LENGTH, `${ADDRESS_MAX_LENGTH}자까지 입력할 수 있습니다.`),
}

// 등록: 코드, 유형, 담당 창고는 등록 때만 정함 (등록 후 바꿀 수 없음)
// 지점이면 담당 권역 창고가 필수 => 두 칸이 서로 의존해서 폼 단위로 검사
export const createWarehouseSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(1, '창고 코드를 입력해 주세요.')
      .max(CODE_MAX_LENGTH, `${CODE_MAX_LENGTH}자까지 입력할 수 있습니다.`)
      .regex(CODE_PATTERN, '영문, 숫자, 하이픈(-)만 입력할 수 있습니다.'),
    type: z.enum(['HQ', 'BRANCH'], { error: '유형을 선택해 주세요.' }),
    supplyWarehouseCode: z.string(),
    ...warehouseInfoShape,
  })
  .refine((value) => value.type !== 'BRANCH' || value.supplyWarehouseCode !== '', {
    path: ['supplyWarehouseCode'],
    message: '담당 권역 창고를 선택해 주세요.',
  })

export const updateWarehouseSchema = z.object(warehouseInfoShape)

export type CreateWarehouseFormValue = z.infer<typeof createWarehouseSchema>
export type UpdateWarehouseFormValue = z.infer<typeof updateWarehouseSchema>
