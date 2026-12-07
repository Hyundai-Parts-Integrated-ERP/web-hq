import { useAtomValue } from 'jotai'
import { userAtom } from '@/entities/session'
import { Navigate, Outlet, useLocation } from 'react-router'
import { ROUTES } from '@/shared/config'

// 로그인을 해야 들어갈 수 있는 화면
// 첫 로그인(PENDING)이면 비밀번호 변경 화면에만 들어갈 수 있도록 설정
export default function AuthGuard() {
  const user = useAtomValue(userAtom)
  const { pathname } = useLocation()

  if (!user) return <Navigate to={ROUTES.login} replace />

  const isPasswordChangeRequired = user.status === 'PENDING'
  const isChangePasswordPage = pathname === ROUTES.changePassword

  if (isPasswordChangeRequired && !isChangePasswordPage) {
    return <Navigate to={ROUTES.changePassword} replace />
  }
  if (!isPasswordChangeRequired && isChangePasswordPage) {
    return <Navigate to={ROUTES.home} replace />
  }
  return <Outlet />
}
