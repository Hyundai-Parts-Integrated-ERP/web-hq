import { useQuery } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { useAtomValue } from 'jotai'
import { generatePath, Link } from 'react-router'
import { userAtom } from '@/entities/session'
import { ROUTES } from '@/shared/config'
import { formatDateTime } from '@/shared/lib'
import { Badge, type BadgeTone } from '@/shared/ui/badge'
import { myActivitiesQueryOptions } from '../api/myActivities'
import { groupByDate } from '../model/groupByDate'
import type { Activity, MyActivitiesResponse, OrderType } from '../model/types'
import * as styles from './MyPage/MyPage.css'

const ORDER_TYPE_LABEL: Record<OrderType, string> = {
  PO: '구매 주문',
  SO: '지점 발주',
}

// 주문 종류별 배지 색: 파랑 한 계열에서 진하기만 다르게
const ORDER_TYPE_TONE: Record<OrderType, BadgeTone> = {
  PO: 'blue700',
  SO: 'primary',
}

// 처리 종류: 주문 종류마다 뜻이 달라서 종류별로 나눔 (모르는 값이 오면 그대로 보여 줌)
const ACTION_LABEL: Record<OrderType, Record<string, string>> = {
  PO: {
    CREATED: '작성',
    MODIFIED: '주문 수정', // "수정"만으로는 무엇을 고쳤는지 알기 어려움 => 주문을 고쳤다고 밝힘
    CONFIRMED: '확정',
    RECEIVED: '입고 완료',
    CANCELED: '취소',
  },
  SO: {
    REQUESTED: '요청',
    APPROVED: '승인',
    REJECTED: '거절',
    CANCELED: '취소',
    RECEIVED: '입고 확인',
  },
}

// 본사: PO 상세, SO는 지점 발주 관리 상세 / 지점: SO는 발주 내역 상세
function toDetailPath(activity: Activity, isBranch: boolean) {
  if (activity.orderType === 'PO') {
    return generatePath(ROUTES.purchaseOrderDetail, { poNumber: activity.orderNumber })
  }
  const route = isBranch ? ROUTES.myOrderDetail : ROUTES.branchOrderDetail
  return generatePath(route, { soNumber: activity.orderNumber })
}

// 같은 주문을 여러 번 처리할 수 있어서 처리 종류와 시각까지 묶어 구분
const toActivityKey = (activity: Activity) =>
  `${activity.orderType}-${activity.orderNumber}-${activity.action}-${activity.occurredAt}`

// 최근 활동: 날짜별 묶음, 각 줄은 시간 | 주문 종류 | 주문 번호, 처리 종류
export default function RecentActivityCard() {
  const { data, isPending, isError } = useQuery(myActivitiesQueryOptions)
  const user = useAtomValue(userAtom)
  const isBranch = user?.tenancyType === 'BRANCH'
  // 받은 건수를 그대로 보여 줌 (서버는 최대 5건)
  // => 내역이 없거나 3건뿐인데 "최근 5건"이 보이면 내용과 맞지 않음, 없으면 건수를 숨김
  const activityCount = data?.activities.length ?? 0

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>최근 활동</h2>
        {activityCount > 0 && <span className={styles.sectionSub}>최근 {activityCount}건</span>}
      </div>
      <div className={styles.card}>
        <ActivityContent data={data} isPending={isPending} isError={isError} isBranch={isBranch} />
      </div>
    </section>
  )
}

type ContentProps = {
  data: MyActivitiesResponse | undefined
  isPending: boolean
  isError: boolean
  isBranch: boolean
}

function ActivityContent({ data, isPending, isError, isBranch }: ContentProps) {
  if (isPending) return <p className={styles.empty}>최근 활동을 불러오는 중입니다.</p>
  if (isError || !data) {
    return <p className={styles.empty}>최근 활동을 불러오지 못했습니다.</p>
  }

  const { activities, unavailableServices } = data
  // 일부 서비스만 실패: 받은 활동은 보여 주고 아래에 안내
  const partialNotice =
    unavailableServices.length > 0 ? (
      <p className={styles.activityNotice}>일부 활동을 불러오지 못했습니다.</p>
    ) : null

  if (activities.length === 0) {
    return (
      <>
        <p className={styles.empty}>최근 활동 내역이 없습니다.</p>
        {partialNotice}
      </>
    )
  }

  return (
    <>
      <div className={styles.activityBody}>
        {groupByDate(activities).map((group) => (
          <div key={group.date} className={styles.activityGroup}>
            <p className={styles.activityDate}>{group.label}</p>
            <ul className={styles.activityList}>
              {group.activities.map((activity) => (
                <li key={toActivityKey(activity)} className={styles.activityRow}>
                  {/* 시간만 보여 주고, 마우스를 올리면 전체 날짜와 시간 */}
                  <time
                    className={styles.activityTime}
                    dateTime={activity.occurredAt}
                    title={formatDateTime(activity.occurredAt)}
                  >
                    {dayjs(activity.occurredAt).format('HH:mm')}
                  </time>
                  <span className={styles.activityType}>
                    <Badge tone={ORDER_TYPE_TONE[activity.orderType]}>
                      {ORDER_TYPE_LABEL[activity.orderType]}
                    </Badge>
                  </span>
                  <span className={styles.activityText}>
                    <Link to={toDetailPath(activity, isBranch)} className={styles.activityLink}>
                      {activity.orderNumber}
                    </Link>
                    <span className={styles.activityDetail}>
                      {ACTION_LABEL[activity.orderType][activity.action] ?? activity.action}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {partialNotice}
    </>
  )
}
