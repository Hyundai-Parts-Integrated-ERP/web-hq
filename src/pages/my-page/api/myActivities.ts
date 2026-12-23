import { queryOptions } from '@tanstack/react-query'
import { api, ENDPOINTS } from '@/shared/api'
import type { MyActivitiesResponse } from '../model/types'

// 서버가 최신 5건까지 줌 => 화면 제목은 받은 건수를 그대로 보여 줌
async function getMyActivities() {
  const { data } = await api.get<MyActivitiesResponse>(ENDPOINTS.user.myActivities)
  return data
}

export const myActivitiesQueryOptions = queryOptions({
  queryKey: ['session', 'myActivities'],
  queryFn: getMyActivities,
})
