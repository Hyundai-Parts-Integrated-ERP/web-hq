import type { z } from 'zod'
import { isRoleInTenancy, ROLE_TENANCY_ERROR, userInfoSchema } from './createUserSchema'

// 사용자 정보 수정: 등록과 같은 규칙, 사번은 바꿀 수 없어서 칸이 없음
export const updateUserSchema = userInfoSchema.refine(isRoleInTenancy, ROLE_TENANCY_ERROR)

export type UpdateUserFormValue = z.infer<typeof updateUserSchema>
