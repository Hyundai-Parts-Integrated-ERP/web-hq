import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { api, ENDPOINTS, type PageResponse } from '@/shared/api'
import type { Vendor, VendorListQuery, VendorPurchaseOrder, VendorSummary } from '../model/types'

// 등록, 수정, 활성 변경 후 vendorKeys.all로 목록, 상세, 구매 주문을 한 번에 새로 고침
export const vendorKeys = {
  all: ['vendors'] as const,
  list: (query: VendorListQuery) => [...vendorKeys.all, 'list', query] as const,
  detail: (code: string) => [...vendorKeys.all, 'detail', code] as const,
  purchase: (code: string) => [...vendorKeys.all, 'purchaseOrders', code] as const,
}

async function getVendors(query: VendorListQuery) {
  const { data } = await api.get<PageResponse<VendorSummary>>(ENDPOINTS.vendor.list, {
    params: query,
  })
  return data
}

const EXPORT_PAGE_SIZE = 100 // 서버가 한 번에 주는 최대 개수

// 엑셀(CSV) 내보내기용: 지금 조건의 모든 공급사를 100개씩 나눠 받아 모음 (부품과 같은 방식)
export async function getAllVendors(query: VendorListQuery) {
  const firstPage = await getVendors({ ...query, page: 0, size: EXPORT_PAGE_SIZE })
  const restPages = await Promise.all(
    Array.from({ length: firstPage.totalPages - 1 }, (_, index) =>
      getVendors({ ...query, page: index + 1, size: EXPORT_PAGE_SIZE }),
    ),
  )
  const pages = [firstPage, ...restPages]
  const vendors = pages.flatMap((page) => page.content)

  // 나눠 받는 사이 목록이 바뀌면 빠지거나 겹치는 공급사가 생김 => 실패로 처리 (다시 누르면 새로 받음)
  const isChanged =
    pages.some((page) => page.totalElements !== firstPage.totalElements) ||
    vendors.length !== firstPage.totalElements ||
    new Set(vendors.map((vendor) => vendor.code)).size !== vendors.length
  if (isChanged) throw new Error('내보내는 동안 공급사 목록이 바뀌었습니다.')

  return vendors
}

async function getVendor(code: string) {
  const { data } = await api.get<Vendor>(ENDPOINTS.vendor.detail(code))
  return data
}

// 서버 PO 목록 조회 기간: 최대 365일 (양 끝 날짜 포함)
const PURCHASE_ORDER_PERIOD_DAYS = 365
const PURCHASE_ORDER_PAGE_SIZE = 100

// 상세 서랍: 이 공급사의 입고 대기(CONFIRMED) 구매 주문
// statuses는 배열 대신 문자열 하나로 보냄 => axios 기본 방식이면 statuses[]=로 나가 서버가 못 읽음
// 기간을 안 보내면 최근 90일만 오므로 최대 기간(365일)으로 보냄
async function getVendorPurchaseOrders(code: string) {
  const today = dayjs()
  const { data } = await api.get<PageResponse<VendorPurchaseOrder>>(ENDPOINTS.purchaseOrder.list, {
    params: {
      vendorCode: code,
      statuses: 'CONFIRMED',
      from: today.subtract(PURCHASE_ORDER_PERIOD_DAYS - 1, 'day').format('YYYY-MM-DD'),
      to: today.format('YYYY-MM-DD'),
      size: PURCHASE_ORDER_PAGE_SIZE,
      sort: 'expectedDate,asc', // 도착 예정일이 가까운 순
    },
  })
  return data
}

// 페이지나 필터를 바꾸는 동안 이전 목록을 그대로 보여줘서 표가 깜빡거리지 않게
export const vendorsQueryOptions = (query: VendorListQuery) =>
  queryOptions({
    queryKey: vendorKeys.list(query),
    queryFn: () => getVendors(query),
    placeholderData: keepPreviousData,
  })

export const vendorDetailQueryOptions = (code: string) =>
  queryOptions({
    queryKey: vendorKeys.detail(code),
    queryFn: () => getVendor(code),
  })

export const vendorPurchaseOrdersQueryOptions = (code: string) =>
  queryOptions({
    queryKey: vendorKeys.purchase(code),
    queryFn: () => getVendorPurchaseOrders(code),
  })
