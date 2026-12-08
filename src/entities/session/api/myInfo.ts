import { api, ENDPOINTS } from '@/shared/api'
import type { MyInfo } from '../model/types'
import { queryOptions } from '@tanstack/react-query'

async function getMyInfo() {
  const { data } = await api.get<MyInfo>(ENDPOINTS.user.me)
  return data
}

//queryKey와 요청 함수를 한 곳에 둠 => 어느 화면에 사용해도 같은 캐시를 중복해 사용하지 않음
export const myInfoQueryOptions = queryOptions({
  queryKey: ['session', 'myInfo'],
  queryFn: getMyInfo,
})
