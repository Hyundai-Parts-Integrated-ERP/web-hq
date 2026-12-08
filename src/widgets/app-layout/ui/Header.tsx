import { useAtomValue } from 'jotai'
import { ROLE_LABEL, userAtom } from '@/entities/session'
import { Link, useLocation } from 'react-router'
import { getPageTitle } from '../model/menu'
import { ROUTES } from '@/shared/config'
import { Avatar } from '@/shared/ui/avatar'
import { useIsChangingPassword } from '@/features/auth/change-password'
import { LogoutButton } from '@/features/auth/logout'
import * as styles from './Header.css'

export default function Header() {
  const user = useAtomValue(userAtom)
  const { pathname } = useLocation()
  // 비밀번호 변경 모달에서 뒤로 가기로 빠져나와도 변경·자동 로그인은 계속 진행됨
  // 그동안 로그아웃하면 늦게 온 자동 로그인 응답이 세션을 되살릴 수 있어서 막음
  const isChangingPassword = useIsChangingPassword()
  if (!user) return null

  return (
    <header className={styles.header}>
      <p className={styles.title}>{getPageTitle(pathname)}</p>
      {/* 이름 부분 영역을 누르면 마이페이지로 이동 */}
      <Link to={ROUTES.myPage} className={styles.userChip}>
        <Avatar name={user.name} />
        <span className={styles.userText}>
          <span className={styles.userName}>{user.name}</span>
          <span className={styles.userRole}>{ROLE_LABEL[user.role]}</span>
        </span>
      </Link>
      <LogoutButton disabled={isChangingPassword} />
    </header>
  )
}
