import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { api, ENDPOINTS } from '@/shared/api'
import type {
  BranchDashboard,
  BranchMonthlyReceipt,
  BranchOrderCounts,
  BranchStockStatusCounts,
  BranchReceiptTodo,
  BranchShortStock,
  DashboardCharts,
  DashboardSummary,
  DashboardTodos,
} from '../model/types'

// 다른 화면에 다녀올 때마다 4개를 다시 부르지 않게 30초 동안은 받은 값을 씀
// (요약, 차트는 서버가 재고·구매 서비스까지 불러서 무거움). 새로고침 버튼은 바로 다시 받음
const DASHBOARD_STALE_MS = 30_000
// 지지난 달 이전 입고 실적은 거의 바뀌지 않음 => 길게 캐시 (입고 확인, 새로고침 버튼은 바로 다시 받음)
// 이번 달, 지난 달은 짧게 => 늦게 입고 확인한 발주가 바로 보이게
const RECENT_MONTH_COUNT = 2
const PAST_MONTH_STALE_MS = 10 * 60_000

const DATE_FORMAT = 'YYYY-MM-DD'
const MONTH_FORMAT = 'YYYY-MM'
export const BRANCH_MONTH_COUNT = 6

// 지점 요약 기간 (도착 확인일 기준, 양 끝 포함)
type BranchPeriod = { from: string; to: string }

// 한 달의 기간: 1일 ~ 말일, 이번 달은 1일 ~ 오늘 (서버 기본 기간과 같음)
function toBranchPeriod(month: string): BranchPeriod {
  const start = dayjs(`${month}-01`)
  const isThisMonth = start.isSame(dayjs(), 'month')
  return {
    from: start.format(DATE_FORMAT),
    to: (isThisMonth ? dayjs() : start.endOf('month')).format(DATE_FORMAT),
  }
}

// 최근 N개월 (오래된 달부터, 마지막이 이번 달)
export const branchMonths = () =>
  Array.from({ length: BRANCH_MONTH_COUNT }, (_, index) =>
    dayjs()
      .subtract(BRANCH_MONTH_COUNT - 1 - index, 'month')
      .format(MONTH_FORMAT),
  )

const thisMonth = () => dayjs().format(MONTH_FORMAT)

// 새로고침 버튼은 dashboardKeys.all로 카드, 차트, 할 일을 한 번에 다시 받음
export const dashboardKeys = {
  all: ['dashboard'] as const,
  summary: () => [...dashboardKeys.all, 'summary'] as const,
  charts: (days: number) => [...dashboardKeys.all, 'charts', days] as const,
  todos: () => [...dashboardKeys.all, 'todos'] as const,
  // 지점 요약은 기간별로 캐시 => 위 카드(이번 달)와 월별 막대의 이번 달이 같은 요청을 씀
  branch: (period: BranchPeriod) => [...dashboardKeys.all, 'branch', 'summary', period] as const,
  branchReceipts: () => [...dashboardKeys.all, 'branch', 'receipts'] as const,
  branchShortStocks: () => [...dashboardKeys.all, 'branch', 'short-stocks'] as const,
  branchOrderCounts: () => [...dashboardKeys.all, 'branch', 'order-counts'] as const,
  branchStockStatus: () => [...dashboardKeys.all, 'branch', 'stock-status'] as const,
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

// from·to는 도착 확인일 기준 (생략하면 서버가 이번 달 1일 ~ 오늘)
async function getBranchDashboard(period: BranchPeriod) {
  const { data } = await api.get<BranchDashboard>(ENDPOINTS.dashboard.branch, { params: period })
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
    queryKey: dashboardKeys.branch(toBranchPeriod(thisMonth())),
    queryFn: () => getBranchDashboard(toBranchPeriod(thisMonth())),
    staleTime: DASHBOARD_STALE_MS,
  })

// 월별 입고 한 달: 지점 요약을 그 달 기간으로 (지점용 월별 API가 없어 달마다 부름)
// 이번 달은 위 카드와 같은 키 => 요청 하나, 이번 달·지난 달은 30초, 그 전 달은 10분 캐시
export const branchMonthQueryOptions = (month: string) => {
  const period = toBranchPeriod(month)
  const isRecent = dayjs(`${month}-01`).isAfter(
    dayjs().subtract(RECENT_MONTH_COUNT, 'month').endOf('month'),
  )
  return queryOptions({
    queryKey: dashboardKeys.branch(period),
    queryFn: () => getBranchDashboard(period),
    staleTime: isRecent ? DASHBOARD_STALE_MS : PAST_MONTH_STALE_MS,
    select: (data): BranchMonthlyReceipt => ({
      month,
      receivedOrderCount: data.receivedOrderCount,
      receivedSupplyAmount: data.receivedSupplyAmount,
    }),
  })
}

// 지점 대시보드 아래 목록은 몇 줄만 => 더 보려면 목록 화면으로
const BRANCH_LIST_SIZE = 5
// 발주 목록은 요청일 기간이 필수(최대 365일) => 오래전에 요청한 도착 대기도 빠지지 않게 1년
const RECEIPT_PERIOD_DAYS = 364

// 도착 대기 조회 시작일 => 도착 대기, 입고 완료 목록으로 이동할 때도 같은 기간을 넘김 (목록 기본은 90일)
export const receiptPeriodFrom = () =>
  dayjs().subtract(RECEIPT_PERIOD_DAYS, 'day').format(DATE_FORMAT)

type Page<T> = { content: T[]; totalElements: number }

// 입고 확인할 발주: 도착 대기(승인)만, 도착 희망일이 이른 순 => 지연된 발주가 맨 위
// 지점 계정은 서버가 자기 지점 발주만 줌
async function getBranchReceipts() {
  const { data } = await api.get<Page<BranchReceiptTodo>>(ENDPOINTS.salesOrder.list, {
    params: {
      statuses: 'APPROVED',
      from: receiptPeriodFrom(),
      to: dayjs().format(DATE_FORMAT),
      sort: 'desiredDate,asc',
      page: 0,
      size: BRANCH_LIST_SIZE,
    },
  })
  return data
}

// 부족한 재고: 없음(OUT) 먼저, 남은 자리는 부족(LOW) => 현재고가 적은 순
// 서버 상태 필터는 하나만 받아서 두 번 물어봄. 지점 계정은 서버가 자기 지점 창고만 줌
async function getBranchShortStocks() {
  const getByStatus = async (status: 'OUT' | 'LOW') => {
    const { data } = await api.get<Page<BranchShortStock>>(ENDPOINTS.inventory.stocks, {
      params: { status, sort: 'currentQuantity,asc', page: 0, size: BRANCH_LIST_SIZE },
    })
    return data
  }
  const [out, low] = await Promise.all([getByStatus('OUT'), getByStatus('LOW')])
  return {
    stocks: [...out.content, ...low.content].slice(0, BRANCH_LIST_SIZE),
    totalCount: out.totalElements + low.totalElements,
  }
}

export const branchReceiptsQueryOptions = () =>
  queryOptions({
    queryKey: dashboardKeys.branchReceipts(),
    queryFn: getBranchReceipts,
    staleTime: DASHBOARD_STALE_MS,
  })

export const branchShortStocksQueryOptions = () =>
  queryOptions({
    queryKey: dashboardKeys.branchShortStocks(),
    queryFn: getBranchShortStocks,
    staleTime: DASHBOARD_STALE_MS,
  })

// 발주 상태별 건수 (기간 제한 없음, 지점은 자기 지점만)
async function getBranchOrderCounts() {
  const { data } = await api.get<BranchOrderCounts>(ENDPOINTS.salesOrder.summary)
  return data
}

// 재고 상태별 부품 수: 상태마다 1건만 받아 전체 개수(totalElements)만 씀
async function getBranchStockStatus(): Promise<BranchStockStatusCounts> {
  const count = async (status: keyof BranchStockStatusCounts) => {
    const { data } = await api.get<Page<unknown>>(ENDPOINTS.inventory.stocks, {
      params: { status, page: 0, size: 1, sort: 'sku,asc' },
    })
    return data.totalElements
  }
  const [normal, low, out] = await Promise.all([count('NORMAL'), count('LOW'), count('OUT')])
  return { NORMAL: normal, LOW: low, OUT: out }
}

export const branchOrderCountsQueryOptions = () =>
  queryOptions({
    queryKey: dashboardKeys.branchOrderCounts(),
    queryFn: getBranchOrderCounts,
    staleTime: DASHBOARD_STALE_MS,
  })

export const branchStockStatusQueryOptions = () =>
  queryOptions({
    queryKey: dashboardKeys.branchStockStatus(),
    queryFn: getBranchStockStatus,
    staleTime: DASHBOARD_STALE_MS,
  })
