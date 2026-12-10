import dayjs from 'dayjs'
import type { Activity } from './types'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

export type ActivityGroup = {
  /** 묶음 기준 날짜 (YYYY-MM-DD) */
  date: string
  /** 화면에 보일 날짜 제목. 예: 12월 10일 (수) */
  label: string
  activities: Activity[]
}

// 날짜 제목. 예: 12월 10일 (수)
function toDateLabel(value: dayjs.Dayjs) {
  return `${value.month() + 1}월 ${value.date()}일 (${WEEKDAYS[value.day()]})`
}

// 최근 활동을 날짜별로 묶음 (협업 도구처럼 날짜는 제목, 각 줄은 시간만)
// 서버가 최신순으로 주므로 순서는 그대로 유지
export function groupByDate(activities: Activity[]): ActivityGroup[] {
  const groups: ActivityGroup[] = []
  for (const activity of activities) {
    const day = dayjs(activity.occurredAt)
    const date = day.format('YYYY-MM-DD')
    const last = groups.at(-1)
    if (last?.date === date) {
      last.activities.push(activity)
    } else {
      groups.push({ date, label: toDateLabel(day), activities: [activity] })
    }
  }
  return groups
}
