import { useLocation, useNavigate } from 'react-router'
import { ROUTES } from '@/shared/config'

// 목록에서 넘겨준 검색 조건으로 돌아감 => 저장하거나 취소해도 보던 목록 그대로
// 주소를 직접 열었으면(넘겨받은 값 없음) 기본 목록으로
export function useBackToList() {
  const navigate = useNavigate()
  const state: unknown = useLocation().state
  const listSearch =
    typeof state === 'object' && state !== null && 'listSearch' in state
      ? String(state.listSearch)
      : ''
  return () => navigate(`${ROUTES.purchaseOrders}${listSearch}`)
}
