import { useAtomValue } from 'jotai'
import { NavLink } from 'react-router'
import { userAtom } from '@/entities/session'
import officeIcon from '@/shared/assets/icons/menu/office-blue.svg'
import { Logo } from '@/shared/ui/logo'
import { getVisibleMenuGroups, isExactMatchMenu } from '../model/menu'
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
        <Logo size="small" />
      </div>

      <div className={styles.tenancy}>
        <img src={officeIcon} alt="" width={MENU_ICON_SIZE_PX} height={MENU_ICON_SIZE_PX} />
        <div className={styles.tenancyText}>
          <span className={styles.tenancyName}>{user.tenancyName}</span>
          <span className={styles.tenancyScope}>전사 조회</span>
        </div>
      </div>

      <nav className={styles.nav} aria-label="주 메뉴">
        {menuGroups.map((group) => (
          <div key={group.title ?? 'main'}>
            {group.title && <p className={styles.groupTitle}>{group.title}</p>}
            {group.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                // 대시보드('/')가 모든 경로에서 선택된 것처럼 보이지 않게 정확히 일치할 때만 선택
                // 재고 현황('/inventory')도 재고 변동 이력('/inventory/history')에서 같이 선택되지 않게 같은 처리
                end={isExactMatchMenu(item.path)}
                className={({ isActive }) =>
                  isActive ? `${styles.menuItem} ${styles.menuItemActive}` : styles.menuItem
                }
              >
                <img src={item.icon} alt="" width={MENU_ICON_SIZE_PX} height={MENU_ICON_SIZE_PX} />
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className={styles.footer}>
        <span>이용 가이드</span>
        <span>고객센터 02-1234-5678</span>
      </div>
    </aside>
  )
}
