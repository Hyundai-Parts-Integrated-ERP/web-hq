import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { api, ENDPOINTS, type PageResponse } from '@/shared/api'
import type { Part, PartListQuery } from '../model/types'

// 등록, 수정, 활성 변경 후 partsKeys.all 목록과 상세를 한 번에 새로 고침
export const partsKeys = {
  all: ['parts'] as const,
  list: (query: PartListQuery) => [...partsKeys.all, 'list', query] as const,
  detail: (sku: string) => [...partsKeys.all, 'detail', sku] as const,
}

async function getParts(query: PartListQuery) {
  const { data } = await api.get<PageResponse<Part>>(ENDPOINTS.item.list, { params: query })
  return data
}

const EXPORT_PAGE_SIZE = 100 // 서버가 한 번에 주는 최대 개수

// 내보내기용: 지금 조건의 모든 부품을 100개씩 나눠 받아 모음
// 화면 캐시에는 넣지 않음 => 파일을 만들면 바로 버려짐
export async function getAllParts(query: PartListQuery) {
  const firstPage = await getParts({ ...query, page: 0, size: EXPORT_PAGE_SIZE })
  const restPages = await Promise.all(
    Array.from({ length: firstPage.totalPages - 1 }, (_, index) =>
      getParts({ ...query, page: index + 1, size: EXPORT_PAGE_SIZE }),
    ),
  )
  const pages = [firstPage, ...restPages]
  const parts = pages.flatMap((page) => page.content)

  // 나눠 받는 사이 목록이 바뀌면(등록, 비활성 등) 페이지 경계에서 빠지거나 겹치는 부품이 생김
  // => 빠진 채로 파일을 만들지 않고 실패로 처리 (다시 누르면 새로 받음)
  const isChanged =
    pages.some((page) => page.totalElements !== firstPage.totalElements) ||
    parts.length !== firstPage.totalElements ||
    new Set(parts.map((part) => part.sku)).size !== parts.length
  if (isChanged) throw new Error('내보내는 동안 부품 목록이 바뀌었습니다.')

  return parts
}

async function getPart(sku: string) {
  const { data } = await api.get<Part>(ENDPOINTS.item.detail(sku))
  return data
}

// 페이지나 필터를 바꾸는 동안 이전 목록을 그대로 보여줘서 표가 깜빡거리는 것을 방지
export const partsQueryOptions = (query: PartListQuery) =>
  queryOptions({
    queryKey: partsKeys.list(query),
    queryFn: () => getParts(query),
    placeholderData: keepPreviousData,
  })

export const partDetailQueryOptions = (sku: string) =>
  queryOptions({
    queryKey: partsKeys.detail(sku),
    queryFn: () => getPart(sku),
  })
