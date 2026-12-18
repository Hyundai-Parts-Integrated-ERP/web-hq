import {
  infiniteQueryOptions,
  queryOptions,
  useMutation,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query'
import { api, ENDPOINTS, type PageResponse } from '@/shared/api'
import type { NotificationItem } from '../model/notification'

const PAGE_SIZE = 20 // 서버 기본과 같음, 더 보기로 다음 20건
// 서버가 실시간으로 알려 주지 않음 => 안 읽은 수만 1분마다 다시 받음 (창으로 돌아오면 바로)
const UNREAD_POLL_MS = 60_000

export const notificationKeys = {
  all: ['notifications'] as const,
  list: () => [...notificationKeys.all, 'list'] as const,
  unreadCount: () => [...notificationKeys.all, 'unread-count'] as const,
}

async function getNotifications(page: number) {
  const { data } = await api.get<PageResponse<NotificationItem>>(ENDPOINTS.notification.list, {
    params: { page, size: PAGE_SIZE },
  })
  return data
}

async function getUnreadCount() {
  const { data } = await api.get<{ unreadCount: number }>(ENDPOINTS.notification.unreadCount)
  return data.unreadCount
}

async function readNotification(id: number) {
  const { data } = await api.patch<NotificationItem>(ENDPOINTS.notification.read(id))
  return data
}

async function readAllNotifications() {
  const { data } = await api.patch<{ updatedCount: number }>(ENDPOINTS.notification.readAll)
  return data
}

// 알림 목록: 메뉴를 열 때마다 새로 받음 (열려 있지 않을 때는 받지 않음)
export const notificationsQueryOptions = () =>
  infiniteQueryOptions({
    queryKey: notificationKeys.list(),
    queryFn: ({ pageParam }) => getNotifications(pageParam),
    initialPageParam: 0,
    getNextPageParam: (last) => (last.page + 1 < last.totalPages ? last.page + 1 : undefined),
  })

export const unreadCountQueryOptions = () =>
  queryOptions({
    queryKey: notificationKeys.unreadCount(),
    queryFn: getUnreadCount,
    refetchInterval: UNREAD_POLL_MS,
  })

type NotificationPages = InfiniteData<PageResponse<NotificationItem>, number>

// 읽음, 모두 읽음: 누르자마자 목록의 파란 점과 종 위 숫자를 줄임 => 목록을 다시 받는 동안(페이지 수만큼 걸림) 남아 보이지 않게
// 끝나면(실패 포함) 목록과 안 읽은 수를 서버 값으로 다시 받음
function useReadMutation<TVariables, TData>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  isTarget: (notification: NotificationItem, variables: TVariables) => boolean,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onMutate: (variables) => {
      let newlyRead = 0 // 이번에 읽음으로 바뀌는 수 => 종 위 숫자도 바로 줄임
      queryClient.setQueryData<NotificationPages>(notificationKeys.list(), (data) =>
        data
          ? {
              ...data,
              pages: data.pages.map((page) => ({
                ...page,
                content: page.content.map((notification) => {
                  if (notification.read || !isTarget(notification, variables)) return notification
                  newlyRead += 1
                  return { ...notification, read: true }
                }),
              })),
            }
          : data,
      )
      queryClient.setQueryData<number>(notificationKeys.unreadCount(), (count) =>
        count === undefined ? count : Math.max(count - newlyRead, 0),
      )
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}

export const useReadNotification = () =>
  useReadMutation(readNotification, (notification, id: number) => notification.id === id)

export const useReadAllNotifications = () => useReadMutation(readAllNotifications, () => true)
