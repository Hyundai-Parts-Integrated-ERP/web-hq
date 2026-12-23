// 사용자 정보 수정: 보낸 값으로 전체를 바꿈 (사번, 상태, 비밀번호는 바꿀 수 없음)
import type { WorkContext } from '@/entities/session'
import { api, ENDPOINTS } from '@/shared/api'
import type { AdminUserDetail } from '../model/types'
import type { CreatableRole } from './createUser'

// 소속 구분(tenancyType)은 서버가 역할로 정해서 보내지 않음
// 직급은 비우면 보내지 않음 => 서버가 null로 저장
export type UpdateUserRequest = {
  name: string
  email: string
  role: CreatableRole
  tenancyCode: string
  tenancyName: string
  position?: string
  workContext: WorkContext
}

export async function updateUser({
  employeeNumber,
  ...request
}: UpdateUserRequest & { employeeNumber: string }) {
  const { data } = await api.patch<AdminUserDetail>(
    ENDPOINTS.adminUser.update(employeeNumber),
    request,
  )
  return data
}
