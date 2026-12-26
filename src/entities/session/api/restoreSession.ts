import { getDefaultStore } from 'jotai'
import { api, ENDPOINTS, refreshAccessToken, setAccessToken } from '@/shared/api'
import { userAtom } from '../model/session'
import type { User } from '../model/types'

// 새로고침을 하면 메모리의 토큰과 사용자의 정보가 사라짐
// 쿠키의 refresh token으로 토큰을 다시 받고, 사용자의 정보도 다시 채움
export async function restoreSession() {
  try {
    await refreshAccessToken()

    const { data: user } = await api.get<User>(ENDPOINTS.user.me)
    getDefaultStore().set(userAtom, user)
  } catch {
    //쿠키가 없거나 만료됨 -> 로그인이 안된 상태로 시작
    setAccessToken(null)
  }
}
