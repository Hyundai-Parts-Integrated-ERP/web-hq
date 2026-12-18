import { DropdownMenu } from 'radix-ui'
import {
  formatNotificationTime,
  getNotificationIcon,
  PRIORITY_LABEL,
  type NotificationItem,
} from '../../model/notification'
import * as styles from './NotificationMenu.css'

const TYPE_ICON_SIZE_PX = 20

type Props = {
  notification: NotificationItem
  onSelect: () => void
}

// 알림 한 줄: 왼쪽 종류 아이콘 | 제목(중요도) + 시각, 아래 내용 두 줄까지
// 안 읽음은 굵은 제목 + 파란 점, 읽음은 흐린 글자
export default function NotificationRow({ notification, onSelect }: Props) {
  const { title, body, priority, read, createdAt } = notification
  const priorityLabel = PRIORITY_LABEL[priority]
  return (
    <DropdownMenu.Item
      className={read ? `${styles.item} ${styles.itemRead}` : styles.item}
      onSelect={onSelect}
    >
      <span className={styles.iconWrap}>
        <img
          src={getNotificationIcon(notification)}
          alt=""
          width={TYPE_ICON_SIZE_PX}
          height={TYPE_ICON_SIZE_PX}
        />
      </span>
      <span className={styles.text}>
        <span className={styles.itemHeader}>
          <span className={styles.itemTitle}>
            {priorityLabel && <span className={styles.priority}>{priorityLabel}</span>}
            {title}
          </span>
          <span className={styles.time}>{formatNotificationTime(createdAt)}</span>
          {!read && <span className={styles.unreadDot} aria-label="안 읽음" />}
        </span>
        <span className={styles.body}>{body}</span>
      </span>
    </DropdownMenu.Item>
  )
}
