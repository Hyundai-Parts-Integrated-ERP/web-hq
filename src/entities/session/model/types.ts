// 백엔드 Role enum과 같은 값
export type Role = 'ADMIN' | 'HQ_MANAGER' | 'HQ_STAFF' | 'BRANCH_MANAGER' | 'BRANCH_STAFF'

//소속 구분 HQ = 본사, BRANCH = 지점
export type TenancyType = 'HQ' | 'BRANCH'

// PENDING = 첫 로그인 후 비밀번호 변경 대기
export type UserStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED'

// DESK = PC 업무 MOBILE = 현장 앱 업무(시드 계정은 아직 null)
export type WorkContext = 'DESK' | 'MOBILE'

// 로그인 응답의 user (백엔드 UserResponse와 같은 형식)
export type User = {
  employeeNumber: string
  name: string
  role: Role
  tenancyType: TenancyType
  tenancyCode: string
  tenancyName: string
  status: UserStatus
  // 프로필 사진 주소. 백엔드 응답에는 아직 없는 값이라 MSW 목 데이터에서만 내려옴
  profileImageUrl?: string | null
}

// 내 정보 조회 응답 => 백엔드 MyInfoResponse와 같은 형식
// 값이 아직 없을 수 있는 항목은 null
export type MyInfo = User & {
  email: string
  position: string | null
  createdAt: string
  lastLoginAt: string | null
  passwordChangedAt: string | null
  workContext: WorkContext | null
}
