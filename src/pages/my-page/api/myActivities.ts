import { queryOptions } from '@tanstack/react-query'
import { api, ENDPOINTS } from '@/shared/api'
import type { MyActivitiesResponse } from '../model/types'

// 서버가 최신 5건 고정으로 줌 (화면 제목 "최근 5건"에만 씀)
export const RECENT_ACTIVITY_COUNT = 5

async function getMyActivities() {
  const { data } = await api.get<MyActivitiesResponse>(ENDPOINTS.user.myActivities)
  return data
}

export const myActivitiesQueryOptions = queryOptions({
  queryKey: ['session', 'myActivities'],
  queryFn: getMyActivities,
})
