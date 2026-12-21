import { DropdownMenu } from 'radix-ui'
import {
  formatNotificationTime,
  getNotificationIcon,
  isUrgent,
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
// 안 읽음은 굵은 제목 + 파란 점, 읽음은 흐린 글자 / 긴급은 빨간 제목 + 주의 아이콘
export default function NotificationRow({ notification, onSelect }: Props) {
  const { title, body, priority, read, createdAt } = notification
  const priorityLabel = PRIORITY_LABEL[priority]
  const urgent = isUrgent(notification)
  return (
    <DropdownMenu.Item className={getItemClassName(read, urgent)} onSelect={onSelect}>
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
          <span className={urgent ? `${styles.itemTitle} ${styles.urgentTitle}` : styles.itemTitle}>
            {/* 글자 "긴급"은 보이지 않게 두고 화면 읽기 프로그램만 읽음 (색으로만 알리지 않게) */}
            {urgent && <span className={styles.srOnly}>긴급 </span>}
            {priorityLabel && <span className={styles.priority}>{priorityLabel}</span>}
            {title}
          </span>
          <span className={styles.time}>{formatNotificationTime(createdAt)}</span>
          {!read && <span className={styles.unreadDot} aria-label="안 읽음" />}
        </span>
        <span className={styles.body}>{breakSentences(body)}</span>
      </span>
    </DropdownMenu.Item>
  )
}

// 카드 면: 읽음 회색 > 안 읽은 긴급 연코랄 > 안 읽음 연파랑
function getItemClassName(read: boolean, urgent: boolean) {
  if (read) return `${styles.item} ${styles.itemRead}`
  if (urgent) return `${styles.item} ${styles.itemUrgent}`
  return styles.item
}

// 문장이 끝나면 (. ! ? 뒤 띄어쓰기) 줄을 바꿈 => "승인되었습니다." 다음 문장은 새 줄에서 시작
function breakSentences(body: string) {
  return body.replace(/([.!?])\s+/g, '$1\n')
}
