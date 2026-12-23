import { type Role, userAtom } from '@/entities/session'
import { useAtomValue } from 'jotai'
import { Navigate, Outlet } from 'react-router'
import { ROUTES } from '@/shared/config'

type Props = {
  allowedRoles: Role[]
}

// 역할이 맞아야 들어갈 수 있는 화면
// 메뉴를 숨겨도 주소를 직접 입력하면 들어 올 수 있는 경우를 막
export default function RoleGuard({ allowedRoles }: Props) {
  const user = useAtomValue(userAtom)

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.home} replace />
  }
  return <Outlet />
}
