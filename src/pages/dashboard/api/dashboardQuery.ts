import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { api, ENDPOINTS } from '@/shared/api'
import type {
  BranchDashboard,
  DashboardCharts,
  DashboardSummary,
  DashboardTodos,
} from '../model/types'

// 다른 화면에 다녀올 때마다 4개를 다시 부르지 않게 30초 동안은 받은 값을 씀
// (요약, 차트는 서버가 재고·구매 서비스까지 불러서 무거움). 새로고침 버튼은 바로 다시 받음
const DASHBOARD_STALE_MS = 30_000

// 새로고침 버튼은 dashboardKeys.all로 카드, 차트, 할 일을 한 번에 다시 받음
export const dashboardKeys = {
  all: ['dashboard'] as const,
  summary: () => [...dashboardKeys.all, 'summary'] as const,
  charts: (days: number) => [...dashboardKeys.all, 'charts', days] as const,
  todos: () => [...dashboardKeys.all, 'todos'] as const,
  branch: () => [...dashboardKeys.all, 'branch'] as const,
}

async function getSummary() {
  const { data } = await api.get<DashboardSummary>(ENDPOINTS.dashboard.summary)
  return data
}

async function getCharts(days: number) {
  const { data } = await api.get<DashboardCharts>(ENDPOINTS.dashboard.charts, { params: { days } })
  return data
}

async function getTodos() {
  const { data } = await api.get<DashboardTodos>(ENDPOINTS.dashboard.todos)
  return data
}

// 기간을 안 보내면 이번 달 1일부터 오늘까지 (서버 기본)
async function getBranchDashboard() {
  const { data } = await api.get<BranchDashboard>(ENDPOINTS.dashboard.branch)
  return data
}

export const dashboardSummaryQueryOptions = () =>
  queryOptions({
    queryKey: dashboardKeys.summary(),
    queryFn: getSummary,
    staleTime: DASHBOARD_STALE_MS,
  })

// 기간(7, 14, 30일)을 바꾸는 동안 이전 차트를 그대로 둠 => 깜빡이지 않게
export const dashboardChartsQueryOptions = (days: number) =>
  queryOptions({
    queryKey: dashboardKeys.charts(days),
    queryFn: () => getCharts(days),
    placeholderData: keepPreviousData,
    staleTime: DASHBOARD_STALE_MS,
  })

export const dashboardTodosQueryOptions = () =>
  queryOptions({
    queryKey: dashboardKeys.todos(),
    queryFn: getTodos,
    staleTime: DASHBOARD_STALE_MS,
  })

export const branchDashboardQueryOptions = () =>
  queryOptions({
    queryKey: dashboardKeys.branch(),
    queryFn: getBranchDashboard,
    staleTime: DASHBOARD_STALE_MS,
  })
