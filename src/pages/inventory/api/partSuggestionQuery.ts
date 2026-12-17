import { queryOptions } from '@tanstack/react-query'
import { api, ENDPOINTS, type PageResponse } from '@/shared/api'
import type { PartSuggestion } from '../model/types'

const SUGGESTION_SIZE = 8
const SUGGESTION_STALE_MS = 60_000 // 부품 목록은 자주 안 바뀜 => 같은 검색어는 1분 동안 다시 묻지 않음

// 부품코드 검색 자동 완성: 부품 마스터에서 부품코드, 부품명으로 찾음
// 비활성 부품도 재고와 이력은 남아 있어서 같이 보여줌 (active 생략)
async function getPartSuggestions(keyword: string, signal: AbortSignal) {
  const { data } = await api.get<PageResponse<PartSuggestion>>(ENDPOINTS.item.list, {
    params: { keyword, page: 0, size: SUGGESTION_SIZE, sort: 'sku,asc' },
    signal, // 다음 글자를 치면 이전 요청은 취소
  })
  return data.content
}

export const partSuggestionsQueryOptions = (keyword: string) =>
  queryOptions({
    queryKey: ['parts', 'suggestions', keyword] as const,
    queryFn: ({ signal }) => getPartSuggestions(keyword, signal),
    staleTime: SUGGESTION_STALE_MS,
    // 권한이 없거나(지점 계정 등) 실패하면 다시 시도하지 않고 목록만 안 보여줌 => 검색은 그대로 됨
    retry: false,
  })
