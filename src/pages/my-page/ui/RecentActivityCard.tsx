import { useQuery } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { formatDateTime } from '@/shared/lib'
import { Badge, type BadgeTone } from '@/shared/ui/badge'
import { myActivitiesQueryOptions, RECENT_ACTIVITY_COUNT } from '../api/myActivities'
import { groupByDate } from '../model/groupByDate'
import type { Activity, ActivityType } from '../model/types'
import * as styles from './MyPage/MyPage.css'

const ACTIVITY_LABEL: Record<ActivityType, string> = {
  LOGIN: '로그인',
  STOCK_ADJUST: '재고 조정',
  STOCK_TRANSFER: '재고 이동',
  VIEW: '조회',
}

// 종류별 배지 색: 파랑 한 계열에서 진하기만 다르게 (재고를 바꾸는 활동일수록 진하게)
const ACTIVITY_TONE: Record<ActivityType, BadgeTone> = {
  LOGIN: 'primary',
  VIEW: 'blue50',
  STOCK_TRANSFER: 'blue100',
  STOCK_ADJUST: 'blue700',
}

// 최근 활동: 날짜별 묶음, 각 줄은 시간 | 종류 | 내용
export default function RecentActivityCard() {
  const { data: activities, isPending, isError } = useQuery(myActivitiesQueryOptions)

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>최근 활동</h2>
        <span className={styles.sectionSub}>최근 {RECENT_ACTIVITY_COUNT}건</span>
      </div>
      <div className={styles.card}>
        <ActivityContent activities={activities} isPending={isPending} isError={isError} />
      </div>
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
    <div className={styles.activityBody}>
      {groupByDate(activities).map((group) => (
        <div key={group.date} className={styles.activityGroup}>
          <p className={styles.activityDate}>{group.label}</p>
          <ul className={styles.activityList}>
            {group.activities.map((activity) => (
              <li key={activity.id} className={styles.activityRow}>
                {/* 시간만 보여 주고, 마우스를 올리면 전체 날짜와 시간 */}
                <time
                  className={styles.activityTime}
                  dateTime={activity.occurredAt}
                  title={formatDateTime(activity.occurredAt)}
                >
                  {dayjs(activity.occurredAt).format('HH:mm')}
                </time>
                <span className={styles.activityType}>
                  <Badge tone={ACTIVITY_TONE[activity.type]}>{ACTIVITY_LABEL[activity.type]}</Badge>
                </span>
                <span className={styles.activityText}>
                  {activity.description}
                  {activity.detail && (
                    <span className={styles.activityDetail}>{activity.detail}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
