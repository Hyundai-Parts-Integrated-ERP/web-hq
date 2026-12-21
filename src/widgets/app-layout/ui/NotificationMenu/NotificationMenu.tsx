import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useAtomValue } from 'jotai'
import { DropdownMenu } from 'radix-ui'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { userAtom } from '@/entities/session'
import bellBlueIcon from '@/shared/assets/icons/tone/bell-blue.svg'
import bellIcon from '@/shared/assets/icons/tone/bell-gray.svg'
import { useMenuCloseFocus } from '@/shared/lib'
import {
  notificationsQueryOptions,
  unreadCountQueryOptions,
  useReadAllNotifications,
  useReadNotification,
} from '../../api/notificationQuery'
import { getNotificationLink, groupByDay, type NotificationItem } from '../../model/notification'
import * as profileStyles from '../ProfileMenu/ProfileMenu.css'
import * as styles from './NotificationMenu.css'
import NotificationRow from './NotificationRow'

const BELL_ICON_SIZE_PX = 24
const MENU_OFFSET_PX = 0 // 메뉴를 버튼 바로 아래에 붙임
const MAX_BADGE_COUNT = 99 // 넘으면 "99+"

type Filter = 'unread' | 'all'
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'unread', label: '안 읽음' },
  { value: 'all', label: '전체' },
]

// 헤더 알림 버튼 => 누르면 내 알림 목록 (최신순, 20건씩 더 보기)
// 안 읽은 알림이 있으면 종 위에 코랄 숫자, 알림을 누르면 읽음 처리 후 해당 화면으로
// 기본은 안 읽은 알림만, "전체"를 고르면 읽은 알림까지 (지우지 않고 읽음 여부로 거름)
export default function NotificationMenu() {
  const navigate = useNavigate()
  const role = useAtomValue(userAtom)?.role
  // 마우스로 열고 닫으면 버튼에 포커스 테두리가 남지 않게
  const { triggerProps, onCloseAutoFocus } = useMenuCloseFocus()
  const [isOpen, setIsOpen] = useState(false)
  const [filter, setFilter] = useState<Filter>('unread')

  // 안 읽은 수를 처음부터 못 받았으면 0으로 숨기지 않고 실패로 표시 (모두 읽음도 막지 않음)
  const unread = useQuery(unreadCountQueryOptions())
  const unreadCount = unread.data ?? 0
  const isCountUnknown = unread.isError && unread.data === undefined
  // 목록은 메뉴가 열려 있을 때만 받음 (열 때마다 새로)
  const list = useInfiniteQuery({ ...notificationsQueryOptions(), enabled: isOpen })
  // 서버 목록은 읽음 여부로 거르지 못함 => 받은 알림에서 화면이 거름 (안 읽은 게 많으면 더 보기로 다음 20건)
  const notifications = (list.data?.pages.flatMap((page) => page.content) ?? []).filter(
    (notification) => filter === 'all' || !notification.read,
  )
  // 다음 페이지가 있으면 더 보기 유지 (숫자와 목록은 받은 시점이 달라 숫자로 막지 않음)
  // 단, 안 읽음 보기에서 서버가 안 읽은 알림이 0건이라고 하면 뒤 페이지는 읽은 알림뿐이라 숨김
  const isUnreadEmpty = filter === 'unread' && unread.isSuccess && unreadCount === 0
  const canLoadMore = list.hasNextPage && !isUnreadEmpty
  const { mutate: read, isError: isReadError } = useReadNotification()
  const {
    mutate: readAll,
    isPending: isReadingAll,
    isError: isReadAllError,
  } = useReadAllNotifications()

  const open = (notification: NotificationItem) => {
    if (!notification.read) read(notification.id)
    const link = getNotificationLink(notification, role)
    if (link) navigate(link)
  }

  const badge = unreadCount > MAX_BADGE_COUNT ? `${MAX_BADGE_COUNT}+` : String(unreadCount)

  return (
    <DropdownMenu.Root open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenu.Trigger
        className={styles.trigger}
        aria-label={unreadCount > 0 ? `알림, 안 읽은 알림 ${unreadCount}건` : '알림'}
        {...triggerProps}
      >
        {/* 메뉴가 열려 있으면 파란 종 (뒤에 면 없이 아이콘 색으로만 열림 표시) */}
        <img
          src={isOpen ? bellBlueIcon : bellIcon}
          alt=""
          width={BELL_ICON_SIZE_PX}
          height={BELL_ICON_SIZE_PX}
        />
        {unreadCount > 0 && (
          <span
            className={badge.length > 1 ? `${styles.badge} ${styles.badgeWide}` : styles.badge}
            aria-hidden
          >
            {badge}
          </span>
        )}
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className={`${profileStyles.content} ${styles.content}`}
          align="end"
          sideOffset={MENU_OFFSET_PX}
          onCloseAutoFocus={onCloseAutoFocus}
        >
          {/* 제목 | 오른쪽 "모두 읽음" (누르고도 메뉴는 열어 둠), 아래 구분선 없이 바로 목록 */}
          <div className={styles.header}>
            <DropdownMenu.Label className={styles.title}>알림</DropdownMenu.Label>
            <DropdownMenu.Item
              className={styles.readAll}
              disabled={(unreadCount === 0 && !isCountUnknown) || isReadingAll}
              onSelect={(event) => {
                event.preventDefault()
                readAll()
              }}
            >
              모두 읽음
            </DropdownMenu.Item>
          </div>

          {/* 안 읽음 | 전체: 회색 틀 안 알약, 고른 쪽만 파랑 (누르고도 메뉴는 열어 둠) */}
          <DropdownMenu.RadioGroup
            className={styles.filter}
            value={filter}
            onValueChange={(value) => setFilter(value as Filter)}
          >
            {FILTERS.map(({ value, label }) => (
              <DropdownMenu.RadioItem
                key={value}
                value={value}
                className={styles.filterItem}
                onSelect={(event) => event.preventDefault()}
              >
                {label}
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>

          {/* 실패는 말없이 넘기지 않음: 안 읽은 수 조회, 읽음 처리 (다시 누르면 다시 시도) */}
          {isCountUnknown && (
            <p role="alert" className={styles.error}>
              안 읽은 알림 수를 불러오지 못했습니다.
            </p>
          )}
          {(isReadError || isReadAllError) && (
            <p role="alert" className={styles.error}>
              읽음 처리를 하지 못했습니다. 다시 시도해 주세요.
            </p>
          )}

          <div className={styles.list}>
            {list.isPending && <p className={styles.message}>불러오는 중</p>}
            {list.isError && <p className={styles.message}>알림을 불러오지 못했습니다.</p>}
            {list.isSuccess && notifications.length === 0 && (
              <p className={styles.message}>
                <EmptyMessage filter={filter} canLoadMore={canLoadMore} />
              </p>
            )}
            {/* 오늘 / 어제 / 이전으로 묶어 카드로 */}
            {groupByDay(notifications).map((group) => (
              <DropdownMenu.Group key={group.label} className={styles.group}>
                <DropdownMenu.Label className={styles.groupLabel}>{group.label}</DropdownMenu.Label>
                {group.items.map((notification) => (
                  <NotificationRow
                    key={notification.id}
                    notification={notification}
                    onSelect={() => open(notification)}
                  />
                ))}
              </DropdownMenu.Group>
            ))}
            {canLoadMore && (
              <DropdownMenu.Item
                className={styles.more}
                disabled={list.isFetchingNextPage}
                onSelect={(event) => {
                  event.preventDefault()
                  void list.fetchNextPage()
                }}
              >
                {list.isFetchingNextPage ? '불러오는 중' : '더 보기'}
              </DropdownMenu.Item>
            )}
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

// 빈 목록 문구: 안 읽음 보기에서 아직 안 불러온 페이지가 있으면 "없다"고 단정하지 않음
function EmptyMessage({ filter, canLoadMore }: { filter: Filter; canLoadMore: boolean }) {
  if (filter === 'all') return '알림이 없습니다.'
  if (canLoadMore) return '불러온 알림에는 안 읽은 알림이 없습니다.' // 아래 더 보기로 이어서
  return '안 읽은 알림이 없습니다.'
}
