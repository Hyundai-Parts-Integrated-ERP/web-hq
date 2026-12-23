import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { api, ENDPOINTS, type PageResponse } from '@/shared/api'
import type { AdminUserDetail, AdminUserSummary, UserSearchParams } from '../model/types'

// 등록, 수정, 정지 후 userKeys.all 목록과 상세를 한 번에 새로 고침
export const usersKeys = {
  all: ['adminUsers'] as const,
  list: (params: UserSearchParams) => [...usersKeys.all, 'list', params] as const,
  detail: (employeeNumber: string) => [...usersKeys.all, 'detail', employeeNumber] as const,
}

async function getUsers(params: UserSearchParams) {
  const { data } = await api.get<PageResponse<AdminUserSummary>>(ENDPOINTS.adminUser.list, {
    params,
  })
  return data
}

const EXPORT_PAGE_SIZE = 100 // 서버가 한 번에 주는 최대 개수

// 내보내기용: 현재 조건의 모든 사용자를 100명씩 나눠 받아 모음
// 화면 캐시에는 넣지 않음 => 파일을 만들면 바로 버려짐
export async function getAllUsers(params: UserSearchParams) {
  const firstPage = await getUsers({ ...params, page: 0, size: EXPORT_PAGE_SIZE })
  const restPages = await Promise.all(
    Array.from({ length: firstPage.totalPages - 1 }, (_, index) =>
      getUsers({ ...params, page: index + 1, size: EXPORT_PAGE_SIZE }),
    ),
  )
  return [firstPage, ...restPages].flatMap((page) => page.content)
}

async function getUser(employeeNumber: string) {
  const { data } = await api.get<AdminUserDetail>(ENDPOINTS.adminUser.detail(employeeNumber))
  return data
}

// 페이지나 필터를 바꾸는 동안 이전 목록을 그대로 보여줘서 표가 깜빡거리는 것을 방지
export const userQueryOptions = (params: UserSearchParams) =>
  queryOptions({
    queryKey: usersKeys.list(params),
    queryFn: () => getUsers(params),
    placeholderData: keepPreviousData,
  })

export const userDetailQueryOptions = (employeeNumber: string) =>
  queryOptions({
    queryKey: usersKeys.detail(employeeNumber),
    queryFn: () => getUser(employeeNumber),
  })
