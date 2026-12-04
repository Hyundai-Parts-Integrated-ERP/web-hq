// 백엔드 Role enum과 같은 값
export type Role = 'ADMIN' | 'HQ_MANAGER' | 'HQ_STAFF' | 'BRANCH_MANAGER' | 'BRANCH_STAFF'

//소속 구분 HQ = 본사, BRANCH = 지점
export type TenancyType = 'HQ' | 'BRANCH'

// PENDING = 첫 로그인 후 비밀번호 변경 대기
export type UserStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED'

// 로그인 응답의 user (백엔드 UserResponse와 같은 형식)
export type User = {
  employeeNumber: string
  name: string
  role: Role
  tenancyType: TenancyType
  tenancyCode: string
  tenancyName: string
  status: UserStatus
}
