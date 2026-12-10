import { useQuery } from '@tanstack/react-query'
import { formatDateTime } from '@/shared/lib'
import { Badge } from '@/shared/ui/badge'
import { myActivitiesQueryOptions, RECENT_ACTIVITY_COUNT } from '../api/myActivities'
import type { Activity, ActivityType } from '../model/types'
import * as styles from './MyPage.css'

const ACTIVITY_LABEL: Record<ActivityType, string> = {
  LOGIN: '로그인',
  STOCK_ADJUST: '재고 조정',
  STOCK_TRANSFER: '재고 이동',
  VIEW: '조회',
}

// 최근 활동: 시각 | 종류 | 내용
export default function RecentActivityCard() {
  const { data: activities, isPending, isError } = useQuery(myActivitiesQueryOptions)

  return (
    <section className={styles.card}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>최근 활동</h2>
        <span className={styles.cardHeaderSub}>최근 {RECENT_ACTIVITY_COUNT}건</span>
      </div>

      <ActivityContent activities={activities} isPending={isPending} isError={isError} />
    </section>
  )
}

type ContentProps = {
  activities: Activity[] | undefined
  isPending: boolean
  isError: boolean
}

function ActivityContent({ activities, isPending, isError }: ContentProps) {
  if (isPending) return <p className={styles.empty}>최근 활동을 불러오는 중입니다.</p>
  if (isError || !activities) {
    return <p className={styles.empty}>최근 활동을 불러오지 못했습니다.</p>
  }
  if (activities.length === 0) return <p className={styles.empty}>최근 활동 내역이 없습니다.</p>

  return (
    <ul className={styles.activityList}>
      {activities.map((activity) => (
        <li key={activity.id} className={styles.activityRow}>
          <time className={styles.activityTime} dateTime={activity.occurredAt}>
            {formatDateTime(activity.occurredAt)}
          </time>
          <span className={styles.activityType}>
            <Badge tone="neutral">{ACTIVITY_LABEL[activity.type]}</Badge>
          </span>
          <span className={styles.activityText}>
            {activity.description}
            {activity.detail && <span className={styles.activityDetail}>{activity.detail}</span>}
          </span>
        </li>
      ))}
    </ul>
  )
}
