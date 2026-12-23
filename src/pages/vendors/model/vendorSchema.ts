import { z } from 'zod'
import {
  ADDRESS_MAX_LENGTH,
  CODE_MAX_LENGTH,
  CONTACT_MAX_LENGTH,
  NAME_MAX_LENGTH,
} from './constants'

const maxMessage = (max: number) => `${max}자까지 입력할 수 있습니다.`

// 등록, 수정에서 같이 쓰는 칸 (서버 CreateVendorRequest, UpdateVendorRequest와 같은 규칙)
const vendorInfoShape = {
  name: z
    .string()
    .trim()
    .min(1, '공급사명을 입력해 주세요.')
    .max(NAME_MAX_LENGTH, maxMessage(NAME_MAX_LENGTH)),
  contactPerson: z.string().trim().max(CONTACT_MAX_LENGTH, maxMessage(CONTACT_MAX_LENGTH)),
  phone: z
    .string()
    .trim()
    .min(1, '연락처를 입력해 주세요.')
    .max(CONTACT_MAX_LENGTH, maxMessage(CONTACT_MAX_LENGTH)),
  address: z
    .string()
    .trim()
    .min(1, '주소를 입력해 주세요.')
    .max(ADDRESS_MAX_LENGTH, maxMessage(ADDRESS_MAX_LENGTH)),
}

// 등록: 코드는 등록 때만 정함 (등록 후 바꿀 수 없음), 서버는 길이만 검사
export const createVendorSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, '공급사 코드를 입력해 주세요.')
    .max(CODE_MAX_LENGTH, maxMessage(CODE_MAX_LENGTH)),
  ...vendorInfoShape,
})

export const updateVendorSchema = z.object(vendorInfoShape)

export type CreateVendorFormValue = z.infer<typeof createVendorSchema>
export type UpdateVendorFormValue = z.infer<typeof updateVendorSchema>
