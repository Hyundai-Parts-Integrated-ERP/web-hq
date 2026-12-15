import { useAtomValue } from 'jotai'
import { userAtom } from '@/entities/session'
import officeIcon from '@/shared/assets/icons/menu/office-blue.svg'
import { Logo } from '@/shared/ui/logo'
import { getVisibleMenuGroups } from '../../model/menu'
import SidebarGroup from '../SidebarGroup'
import * as styles from './Sidebar.css'

const MENU_ICON_SIZE_PX = 20

export default function Sidebar() {
  const user = useAtomValue(userAtom)

  // AuthGuard 안에서만 그려지므로 user가 없는 경우는 없음
  if (!user) return null

  const menuGroups = getVisibleMenuGroups(user.role)

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logoRow}>
        <Logo color="white" size="small" />
      </div>

      <div className={styles.tenancy}>
        <img
          src={officeIcon}
          alt=""
          width={MENU_ICON_SIZE_PX}
          height={MENU_ICON_SIZE_PX}
          className={styles.menuIcon}
        />
        <div className={styles.tenancyText}>
          <span className={styles.tenancyName}>{user.tenancyName}</span>
          <span className={styles.tenancyScope}>전사 조회</span>
        </div>
      </div>

      <nav className={styles.nav} aria-label="주 메뉴">
        {menuGroups.map((group) => (
          <SidebarGroup key={group.title ?? 'main'} group={group} />
        ))}
      </nav>

      <div className={styles.footer}>
        <span>이용 가이드</span>
        <span>고객센터 02-1234-5678</span>
      </div>
    </aside>
  )
}
