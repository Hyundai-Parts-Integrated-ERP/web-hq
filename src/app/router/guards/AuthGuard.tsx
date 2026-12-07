import { useAtomValue } from 'jotai'
import { userAtom } from '@/entities/session'
import { Navigate, Outlet, useLocation } from 'react-router'

const CHANGE_PASSWORD_PATH = '/change-password'

// 로그인을 해야 들어갈 수 있는 화면
// 첫 로그인(PENDING)이면 비밀번호 변경 화면에만 들어갈 수 있도록 설정
export default function AuthGuard() {
  const user = useAtomValue(userAtom)
  const { pathname } = useLocation()

  if (!user) return <Navigate to="/login" replace />

  const isPasswordChangeRequired = user.status === 'PENDING'
  const isChangePasswordPage = pathname === CHANGE_PASSWORD_PATH

  if (isPasswordChangeRequired && !isChangePasswordPage) {
    return <Navigate to={CHANGE_PASSWORD_PATH} replace />
  }
  if (!isPasswordChangeRequired && isChangePasswordPage) {
    return <Navigate to="/" replace />
  }
  return <Outlet />
}
