import { useAtomValue } from 'jotai'
import { ROLE_LABEL, userAtom } from '@/entities/session'
import { Link, useLocation } from 'react-router'
import { getPageTitle } from '../model/menu'
import { ROUTES } from '@/shared/config'
import { Avatar } from '@/shared/ui/avatar'
import { LogoutButton } from '@/features/auth/logout'
import * as styles from './Header.css'

export default function Header() {
  const user = useAtomValue(userAtom)
  const { pathname } = useLocation()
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
      <LogoutButton />
    </header>
  )
}
