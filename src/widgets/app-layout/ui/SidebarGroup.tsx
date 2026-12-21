import { useId, useState, type MouseEvent } from 'react'
import { Link, useLocation } from 'react-router'
import downIcon from '@/shared/assets/icons/line/down.svg'
import { isMenuActive, type MenuGroup } from '../model/menu'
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
  const { pathname } = useLocation()
  return (
    <div id={id}>
      {group.items.map((item) => {
        const isActive = isMenuActive(item.path, pathname)
        return (
          <Link
            key={item.path}
            to={item.path}
            // 선택 표시는 그룹 펼침과 같은 기준 (가장 길게 맞는 메뉴 하나만)
            // => 발주 요청(/my-orders/new)에서 내 지점 발주(/my-orders)가 같이 선택되지 않음
            // NavLink는 자체 기준으로 aria-current를 붙여서 Link로 직접 정함
            onMouseDown={keepFocusOnMouseDown}
            className={isActive ? `${styles.menuItem} ${styles.menuItemActive}` : styles.menuItem}
            aria-current={isActive ? 'page' : undefined}
          >
            <img
              src={item.icon}
              alt=""
              width={MENU_ICON_SIZE_PX}
              height={MENU_ICON_SIZE_PX}
              className={styles.menuIcon}
            />
            {item.label}
          </Link>
        )
      })}
    </div>
  )
}
