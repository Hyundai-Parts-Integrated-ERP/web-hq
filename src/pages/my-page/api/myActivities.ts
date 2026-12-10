import { queryOptions } from '@tanstack/react-query'
import { api, ENDPOINTS } from '@/shared/api'
import type { Activity } from '../model/types'

export const RECENT_ACTIVITY_COUNT = 5

async function getMyActivities() {
  const { data } = await api.get<Activity[]>(ENDPOINTS.user.myActivities, {
    params: { size: RECENT_ACTIVITY_COUNT },
  })
  return data
}

// 실제 서버에는 아직 없는 API라 목업 모드에서만 목록이 나오고, 실제 서버에서는 실패 안내가 보임
export const myActivitiesQueryOptions = queryOptions({
  queryKey: ['session', 'myActivities'],
  queryFn: getMyActivities,
  retry: false,
})
