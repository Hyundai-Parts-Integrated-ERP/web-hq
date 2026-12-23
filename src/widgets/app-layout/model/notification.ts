import dayjs from 'dayjs'
import { createSearchParams, generatePath } from 'react-router'
import type { Role } from '@/entities/session'
import bellBlueIcon from '@/shared/assets/icons/tone/bell-blue.svg'
import bellGrayIcon from '@/shared/assets/icons/tone/bell-gray.svg'
import boxBlueIcon from '@/shared/assets/icons/tone/box-blue.svg'
import boxGrayIcon from '@/shared/assets/icons/tone/box-gray.svg'
import cartBlueIcon from '@/shared/assets/icons/tone/cart-blue.svg'
import cartGrayIcon from '@/shared/assets/icons/tone/cart-gray.svg'
import clipboardBlueIcon from '@/shared/assets/icons/tone/clipboard-blue.svg'
import clipboardGrayIcon from '@/shared/assets/icons/tone/clipboard-gray.svg'
import warningCoralIcon from '@/shared/assets/icons/tone/warning-coral.svg'
import warningGrayIcon from '@/shared/assets/icons/tone/warning-gray.svg'
import { ROUTES } from '@/shared/config'

export type NotificationType =
  | 'PO_APPROVED' // 구매 주문 확정
  | 'PO_RECEIVED' // 구매 주문 입고 완료
  | 'SO_SHIPPED' // 지점 발주 승인 (서버 이름은 출고)
  | 'STOCK_LOW' // 재고 부족
  | 'SO_REQUESTED' // 지점 발주 요청
  | 'SO_RECEIVED_WITH_DISCREPANCY' // 지점이 승인 수량과 다르게 받음

export type NotificationPriority = 'NORMAL' | 'HIGH' | 'URGENT'
export type NotificationSourceType = 'PO' | 'SALES_ORDER' | 'STOCK'

// 서버 NotificationItem: 제목, 내용은 서버가 만들어 줌 => 화면은 그대로 보여줌
export type NotificationItem = {
  id: number
  type: NotificationType
  priority: NotificationPriority
  title: string
  body: string
  sourceType: NotificationSourceType
  sourceNo: string | null // 이전 알림에는 없을 수 있음 => 이동 없이 읽음만
  sourceId: number | null
  channels: string[]
  read: boolean
  readAt: string | null
  createdAt: string
}

// 중요도 표시: 중요는 제목 앞 글자, 긴급은 글자 대신 빨간 제목 + 긴급 아이콘, 일반은 표시 없음
export const PRIORITY_LABEL: Partial<Record<NotificationPriority, string>> = {
  HIGH: '중요',
}

export const isUrgent = ({ priority }: NotificationItem) => priority === 'URGENT'

// 긴급 알림 아이콘: 종류와 상관없이 주의 아이콘 (안 읽음 코랄, 읽음 회색)
const URGENT_ICON = { unread: warningCoralIcon, read: warningGrayIcon }

// 종류별 아이콘: 안 읽음은 파랑, 읽음은 회색 (사이드바 메뉴 아이콘과 같은 쌍)
// 수량 차이 입고는 확인이 필요한 일이라 주의 아이콘
const ICONS: Record<NotificationType, { unread: string; read: string }> = {
  PO_APPROVED: { unread: cartBlueIcon, read: cartGrayIcon },
  PO_RECEIVED: { unread: cartBlueIcon, read: cartGrayIcon },
  SO_SHIPPED: { unread: clipboardBlueIcon, read: clipboardGrayIcon },
  SO_REQUESTED: { unread: clipboardBlueIcon, read: clipboardGrayIcon },
  SO_RECEIVED_WITH_DISCREPANCY: { unread: warningCoralIcon, read: warningGrayIcon },
  STOCK_LOW: { unread: boxBlueIcon, read: boxGrayIcon },
}

// 서버가 새 종류를 먼저 보내도 알림 창이 깨지지 않게 기본 종 아이콘을 씀
// => 모르는 종류에서 아이콘을 못 찾아 알림 창 전체가 오류로 멈췄음 (Sentry ALLRIGHT-WEB-6, PO_RECEIVED)
const FALLBACK_ICON = { unread: bellBlueIcon, read: bellGrayIcon }

export function getNotificationIcon(notification: NotificationItem) {
  const typeIcon: { unread: string; read: string } | undefined = ICONS[notification.type]
  const icons = isUrgent(notification) ? URGENT_ICON : (typeIcon ?? FALLBACK_ICON)
  return notification.read ? icons.read : icons.unread
}

const HQ_ROLES: Role[] = ['ADMIN', 'HQ_MANAGER', 'HQ_STAFF']

// 알림을 누르면 갈 화면: 번호가 없는 이전 알림은 종류와 상관없이 읽음만 (undefined)
// 재고 현황은 지점 계정도 자기 창고를 볼 수 있어 이동 (부품코드로 검색), 구매 주문 상세는 본사만
// 지점 발주(승인, 거절 등)는 본사 => 지점 발주 관리 상세, 지점 => 발주 내역 상세
export function getNotificationLink(
  { sourceType, sourceNo }: NotificationItem,
  role: Role | undefined,
) {
  if (!sourceNo) return undefined
  // 재고 부족: 알림의 부품코드로 검색한 재고 현황 => 그 부품의 창고별 줄만 보임
  if (sourceType === 'STOCK') {
    return `${ROUTES.inventory}?${createSearchParams({ keyword: sourceNo })}`
  }
  const isHq = !!role && HQ_ROLES.includes(role)
  if (!isHq) {
    if (sourceType === 'PO' || !role) return undefined
    return generatePath(ROUTES.myOrderDetail, { soNumber: sourceNo })
  }
  if (sourceType === 'PO') return generatePath(ROUTES.purchaseOrderDetail, { poNumber: sourceNo })
  return generatePath(ROUTES.branchOrderDetail, { soNumber: sourceNo })
}

type NotificationGroup = { label: string; items: NotificationItem[] }

// 받은 날로 묶음: 오늘 / 어제 / 이전 (목록이 최신순이라 순서는 그대로)
export function groupByDay(notifications: NotificationItem[]): NotificationGroup[] {
  const today = dayjs()
  const yesterday = today.subtract(1, 'day')
  const groups: NotificationGroup[] = [
    { label: '오늘', items: [] },
    { label: '어제', items: [] },
    { label: '이전', items: [] },
  ]
  for (const notification of notifications) {
    const createdAt = dayjs(notification.createdAt)
    if (createdAt.isSame(today, 'day')) groups[0].items.push(notification)
    else if (createdAt.isSame(yesterday, 'day')) groups[1].items.push(notification)
    else groups[2].items.push(notification)
  }
  return groups.filter((group) => group.items.length > 0)
}

const MINUTE = 60
const HOUR = 60 * MINUTE

// 알림 시각: 오늘은 방금 / N분 전 / N시간 전, 어제는 시:분, 이전은 월-일 (묶음 제목이 날을 알려줌)
export function formatNotificationTime(createdAt: string) {
  const time = dayjs(createdAt)
  const seconds = dayjs().diff(time, 'second')
  if (seconds < MINUTE) return '방금'
  if (seconds < HOUR) return `${Math.floor(seconds / MINUTE)}분 전`
  if (time.isSame(dayjs(), 'day')) return `${Math.floor(seconds / HOUR)}시간 전`
  if (time.isSame(dayjs().subtract(1, 'day'), 'day')) return time.format('HH:mm')
  return time.format('MM-DD')
}
