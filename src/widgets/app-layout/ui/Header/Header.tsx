import { useAtomValue } from 'jotai'
import { userAtom } from '@/entities/session'
import NotificationMenu from '../NotificationMenu/NotificationMenu'
import ProfileMenu from '../ProfileMenu/ProfileMenu'
import * as styles from './Header.css'

export default function Header() {
  const user = useAtomValue(userAtom)
  if (!user) return null

  return (
    <header className={styles.header}>
      <NotificationMenu />
      {/* 이름 부분 영역을 누르면 마이페이지·로그아웃 메뉴가 열림 */}
      <ProfileMenu user={user} />
    </header>
  )
}
