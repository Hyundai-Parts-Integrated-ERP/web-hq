import { api, ENDPOINTS, type PageResponse } from '@/shared/api'
import type { Part } from '../model/types'
import { queryOptions } from '@tanstack/react-query'

export const partsKeys = {
  all: ['parts'] as const,
  list: () => [...partsKeys.all, 'list'] as const,
  detail: (sku: string) => [...partsKeys.all, 'detail', sku] as const,
}

// 서버 최대 페이지 크기 => 검색, 필터가 없어서 일단 전체를 받아서 화면에서 거름
// 추후에 추가 되면 반영 할 예정
const PAGE_SIZE = 100

async function getPartsPage(page: number) {
  const { data } = await api.get<PageResponse<Part>>(ENDPOINTS.item.list, {
    params: { page, size: PAGE_SIZE, sort: 'sku,asc' },
  })
  return data
}

// 첫 페이지로 전체 페이지 수를 알고, 나머지 페이지는 한 번만 요청
export async function getAllParts() {
  const firstPage = await getPartsPage(0)
  const restPages = await Promise.all(
    Array.from({ length: firstPage.totalPages - 1 }, (_, index) => getPartsPage(index + 1)),
  )
  return [firstPage, ...restPages].flatMap((page) => page.content)
}

async function getPart(sku: string) {
  const { data } = await api.get<Part>(ENDPOINTS.item.detail(sku))
  return data
}

export const allPartsQueryOptions = queryOptions({
  queryKey: partsKeys.list(),
  queryFn: getAllParts,
})

export const partDetailQueryOptions = (sku: string) =>
  queryOptions({
    queryKey: partsKeys.detail(sku),
    queryFn: () => getPart(sku),
  })
