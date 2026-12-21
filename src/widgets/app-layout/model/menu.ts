import type { Role } from '@/entities/session'
import boxIcon from '@/shared/assets/icons/menu/box.svg'
import cartIcon from '@/shared/assets/icons/menu/cart.svg'
import chartIcon from '@/shared/assets/icons/menu/chart.svg'
import clipboardIcon from '@/shared/assets/icons/menu/clipboard.svg'
import clockIcon from '@/shared/assets/icons/menu/clock.svg'
import factoryIcon from '@/shared/assets/icons/menu/factory.svg'
import officeIcon from '@/shared/assets/icons/menu/office.svg'
import partIcon from '@/shared/assets/icons/menu/part.svg'
import usersIcon from '@/shared/assets/icons/menu/users.svg'
import { ROUTES } from '@/shared/config'

export type MenuItem = {
  label: string
  path: string
  icon: string
  // 없으면 모든 역할에 보임
  allowedRoles?: Role[]
  // 지점 직원에게 다르게 보일 이름 (같은 화면을 조회만 할 때)
  branchLabel?: string
}

export type MenuGroup = {
  //없으면 그룹 제목 없이 표시 (대시보드)
  title?: string
  items: MenuItem[]
}

const MENU_GROUPS: MenuGroup[] = [
  { items: [{ label: '대시보드', path: ROUTES.home, icon: chartIcon }] },
  {
    title: '재고/창고',
    items: [
      { label: '재고 현황', path: ROUTES.inventory, icon: boxIcon },
      { label: '재고 변동 이력', path: ROUTES.inventoryHistory, icon: clockIcon },
      { label: '창고·지점 관리', path: ROUTES.warehouses, icon: factoryIcon },
      // 기획: 지점 직원은 조회만 => 메뉴 이름도 "부품 조회"
      { label: '부품 마스터', branchLabel: '부품 조회', path: ROUTES.parts, icon: partIcon },
    ],
  },
  {
    title: '발주·구매',
    items: [
      // 기획 SO-04: 지점 전용 (본사는 지점 발주 관리 SO-01을 씀)
      {
        label: '내 지점 발주',
        path: ROUTES.myOrders,
        icon: clipboardIcon,
        allowedRoles: ['BRANCH_MANAGER', 'BRANCH_STAFF'],
      },
      // 기획 SO-01: 본사 전용 (지점은 자기 지점 발주 화면 SO-04를 씀) => 지점 계정은 메뉴 숨김
      {
        label: '지점 발주 관리',
        path: ROUTES.branchOrders,
        icon: clipboardIcon,
        allowedRoles: ['ADMIN', 'HQ_MANAGER', 'HQ_STAFF'],
      },
      // 기획 PO-01: 구매는 본사 전용 => 지점 계정은 메뉴 숨김 (라우트도 막음)
      {
        label: '구매 주문 관리',
        path: ROUTES.purchaseOrders,
        icon: cartIcon,
        allowedRoles: ['ADMIN', 'HQ_MANAGER', 'HQ_STAFF'],
      },
      {
        label: '공급사 관리',
        path: ROUTES.suppliers,
        icon: officeIcon,
        allowedRoles: ['ADMIN', 'HQ_MANAGER'],
      },
    ],
  },
  {
    title: '시스템',
    items: [{ label: '사용자 관리', path: ROUTES.users, icon: usersIcon, allowedRoles: ['ADMIN'] }],
  },
]

const BRANCH_ROLES: Role[] = ['BRANCH_MANAGER', 'BRANCH_STAFF']

// 역할에 맞는 메뉴 이름 (지점 직원은 branchLabel이 있으면 그 이름)
function getMenuLabel(item: MenuItem, role: Role) {
  return BRANCH_ROLES.includes(role) && item.branchLabel ? item.branchLabel : item.label
}

// 역할에 맞게 화면을 보이게 구성
export function getVisibleMenuGroups(role: Role) {
  return MENU_GROUPS.map((group) => ({
    ...group,
    items: group.items
      .filter((item) => !item.allowedRoles || item.allowedRoles.includes(role))
      .map((item) => ({ ...item, label: getMenuLabel(item, role) })),
  })).filter((group) => group.items.length > 0)
}

const MENU_PATHS = MENU_GROUPS.flatMap((group) => group.items).map((item) => item.path)

// 다른 메뉴 경로의 앞부분인 메뉴(/, /inventory)는 정확히 일치할 때만 선택
// 나머지는 하위 경로(상세 화면)에서도 선택 유지
export function isExactMatchMenu(path: string) {
  const prefix = path.endsWith('/') ? path : `${path}/`
  return MENU_PATHS.some((other) => other !== path && other.startsWith(prefix))
}

// 지금 주소가 이 메뉴의 화면인지
// NavLink의 선택 기준과 같게 대소문자는 무시함 (라우터도 /INVENTORY를 같은 화면으로 보여 줌)
export function isMenuActive(path: string, pathname: string) {
  const current = pathname.toLowerCase()
  const target = path.toLowerCase()
  if (current === target) return true
  return !isExactMatchMenu(path) && current.startsWith(`${target}/`)
}
