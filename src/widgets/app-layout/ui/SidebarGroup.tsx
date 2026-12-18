import { useId, useState, type MouseEvent } from 'react'
import { NavLink, useLocation } from 'react-router'
import downIcon from '@/shared/assets/icons/line/down.svg'
import { isExactMatchMenu, isMenuActive, type MenuGroup } from '../model/menu'
import * as styles from './Sidebar/Sidebar.css'

const MENU_ICON_SIZE_PX = 20
const CHEVRON_SIZE_PX = 16

type Props = {
  group: MenuGroup
}

// 메뉴 그룹 하나 = 제목(접기·펴기 버튼) + 메뉴 목록. 제목 없는 그룹(대시보드)은 항상 펼침
export default function SidebarGroup({ group }: Props) {
  const [isOpen, setIsOpen] = useState(true)
  const listId = useId()
  const { pathname } = useLocation()
  const hasActiveMenu = group.items.some((item) => isMenuActive(item.path, pathname))

  // 다른 화면에서 이 그룹의 화면으로 이동하면(뒤로 가기 포함) 접혀 있던 그룹을 다시 펼침
  // 지금 화면에서 사용자가 직접 접은 상태는 유지 (useEffect 대신 렌더링 중에 이전 경로와 비교)
  const [prevPathname, setPrevPathname] = useState(pathname)
  if (pathname !== prevPathname) {
    setPrevPathname(pathname)
    if (hasActiveMenu) setIsOpen(true)
  }

  if (!group.title) return <MenuList group={group} />

  // 접을 때 목록 안 메뉴에 포커스가 있으면 제목 버튼으로 옮김
  // => 마우스로 누르면 제목이 포커스를 가져가지 않아서, 포커스된 메뉴가 사라지면 포커스가 화면 맨 처음으로 빠짐
  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const list = document.getElementById(listId)
    if (isOpen && list?.contains(document.activeElement)) {
      event.currentTarget.focus({ focusVisible: false })
    }
    setIsOpen((prev) => !prev)
  }

  // 그룹을 접어도 지금 화면이 이 그룹 안에 있으면 제목으로 알려줌
  const buttonClassName =
    !isOpen && hasActiveMenu
      ? `${styles.groupButton} ${styles.groupButtonActive}`
      : styles.groupButton

  return (
    <div>
      <button
        type="button"
        className={buttonClassName}
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={toggle}
        onMouseDown={keepFocusOnMouseDown}
      >
        {group.title}
        <img
          src={downIcon}
          alt=""
          width={CHEVRON_SIZE_PX}
          height={CHEVRON_SIZE_PX}
          className={isOpen ? `${styles.chevron} ${styles.chevronOpen}` : styles.chevron}
        />
      </button>
      {isOpen && <MenuList group={group} id={listId} />}
    </div>
  )
}

// 마우스로 누를 때는 메뉴로 포커스를 옮기지 않음 (이동, 접고 펴기는 그대로)
// => 누른 뒤 Esc 등 키를 누르면 브라우저가 흰 테두리(:focus-visible)를 그리던 문제
// 키보드(Tab)로 온 경우는 테두리 그대로
const keepFocusOnMouseDown = (event: MouseEvent) => event.preventDefault()

function MenuList({ group, id }: { group: MenuGroup; id?: string }) {
  return (
    <div id={id}>
      {group.items.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          // 대시보드('/')가 모든 경로에서 선택된 것처럼 보이지 않게 정확히 일치할 때만 선택
          // 재고 현황('/inventory')도 재고 변동 이력('/inventory/history')에서 같이 선택되지 않게 같은 처리
          end={isExactMatchMenu(item.path)}
          onMouseDown={keepFocusOnMouseDown}
          className={({ isActive }) =>
            isActive ? `${styles.menuItem} ${styles.menuItemActive}` : styles.menuItem
          }
        >
          <img
            src={item.icon}
            alt=""
            width={MENU_ICON_SIZE_PX}
            height={MENU_ICON_SIZE_PX}
            className={styles.menuIcon}
          />
          {item.label}
        </NavLink>
      ))}
    </div>
  )
}
