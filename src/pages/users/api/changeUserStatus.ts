// 관리자가 바꿀 수 있는 상태 : 정지, 정지 해제
// PENDING(변경 대기)은 본인이 비밀번호를 바꿔야 풀려서 관리자 요청 값에 없음
import { api, ENDPOINTS } from '@/shared/api'

export type ChangeUserStatusRequest = {
  employeeNumber: string
  status: 'ACTIVE' | 'SUSPENDED'
}

// 성공하면 본문 없이 204
export async function changeUserStatus({ employeeNumber, status }: ChangeUserStatusRequest) {
  await api.patch(ENDPOINTS.adminUser.status(employeeNumber), { status })
}
