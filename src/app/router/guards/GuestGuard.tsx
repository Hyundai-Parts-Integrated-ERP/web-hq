// 로그인을 안 한 사람만 들어갈 수 있는 화면
// 로그인을 했으면 첫 화면으로

import { useAtomValue } from 'jotai'
import { userAtom } from '@/entities/session'
import { Navigate, Outlet } from 'react-router'
import { ROUTES } from '@/shared/config'

export default function GuestGuard() {
  const user = useAtomValue(userAtom)

  if (user) return <Navigate to={ROUTES.home} replace />

  return <Outlet />
}
