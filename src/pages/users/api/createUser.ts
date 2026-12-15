// 사용자 등록: 응답의 임시 비밀번호는 이때 한 번만 받음
import type { Role, WorkContext } from '@/entities/session'
import { api, ENDPOINTS } from '@/shared/api'
import type { AdminUserSummary } from '../model/types'

// ADMIN은 등록할 수 없음 (서버가 403)
export type CreatableRole = Exclude<Role, 'ADMIN'>

// 소속 구분(tenancyType)은 서버가 역할로 정해서 보내지 않음
export type CreateUserRequest = {
  employeeNumber: string
  name: string
  email: string
  role: CreatableRole
  tenancyCode: string
  tenancyName: string
  position?: string
  workContext: WorkContext
}

export type CreateUserResponse = Pick<
  AdminUserSummary,
  'employeeNumber' | 'name' | 'role' | 'tenancyType' | 'tenancyCode' | 'tenancyName' | 'status'
> & {
  temporaryPassword: string
}

export async function createUser(request: CreateUserRequest) {
  const { data } = await api.post<CreateUserResponse>(ENDPOINTS.adminUser.create, request)
  return data
}
