import { atom } from 'jotai'
import type { User } from './types'

// 로그인한 사용자 정보 => 로그인 전이나 로그아웃 후에는 null
// 토큰은 여기에 두지 않음 => 메모리에 보관
export const userAtom = atom<User | null>(null)
