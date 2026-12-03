//웹 전용 인증 경로

const AUTH_BASE = '/api/v1/user/auth/web'
const USER_BASE = '/api/v1/user/users'

// API 경로 모음 = 경로가 수정 될 경우 해당 파일만 수정하는 방향
export const ENDPOINTS = {
  auth: {
    login: `${AUTH_BASE}/login`,
    refresh: `${AUTH_BASE}/refresh`,
    logout: `${AUTH_BASE}/logout`,
  },
  user: {
    me: `${USER_BASE}/me`,
    changePassword: `${USER_BASE}/me/password`,
  },
} as const
