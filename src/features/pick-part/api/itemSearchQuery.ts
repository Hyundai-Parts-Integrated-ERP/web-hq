import { api, ENDPOINTS, type PageResponse } from '@/shared/api'
import type { ItemOption } from '../model/types'
import { queryOptions } from '@tanstack/react-query'

const ITEM_SEARCH_SIZE = 10
const ITEM_SEARCH_STALE_MS = 30_000

// 품목 줄의 부품 검색: 부품 코드, 부품 명으로 찾음(비활성 부품은 주문, 발주 요청을 할 수 없어 활성만)
async function searchItems(keyword: string, signal: AbortSignal) {
  const { data } = await api.get<PageResponse<ItemOption>>(ENDPOINTS.item.list, {
    params: { keyword, active: true, size: ITEM_SEARCH_SIZE, sort: 'name,asc' },
    signal,
  })
  return data.content
}

// 키를 부품 화면과 같은 ["parts"]로 시작 => 부품을 바꾸면 여기도 새로 받음
export const itemSearchQueryOptions = (keyword: string) =>
  queryOptions({
    queryKey: ['parts', 'part-search', keyword] as const,
    queryFn: ({ signal }) => searchItems(keyword, signal),
    staleTime: ITEM_SEARCH_STALE_MS,
  })
