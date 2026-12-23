import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import axios from 'axios'
import { api, ENDPOINTS, type PageResponse } from '@/shared/api'
import type { MovementListQuery, StockMovement } from '../model/types'
import { inventoryKeys } from './inventoryQuery'

// 재고 조정 후 inventoryKeys.all로 함께 새로 고침 => 이력에도 바로 보임
const movementKeys = {
  list: (query: MovementListQuery) => [...inventoryKeys.all, 'movements', query] as const,
}

async function getMovements(query: MovementListQuery) {
  const { data } = await api.get<PageResponse<StockMovement>>(ENDPOINTS.inventory.movements, {
    params: query,
  })
  return data
}

// 조건을 바꾸는 동안 이전 목록을 그대로 보여줘서 표가 깜빡이지 않게
export const movementsQueryOptions = (query: MovementListQuery) =>
  queryOptions({
    queryKey: movementKeys.list(query),
    queryFn: () => getMovements(query),
    placeholderData: keepPreviousData,
  })

// 서버가 만든 CSV를 그대로 받음 (목록과 같은 조건, 페이지 없이 최대 10,000행)
export async function exportMovements({ page: _page, size: _size, ...query }: MovementListQuery) {
  try {
    const { data } = await api.get<Blob>(ENDPOINTS.inventory.movementsExport, {
      params: query,
      responseType: 'blob',
    })
    return data
  } catch (error) {
    // 파일로 받으려 해서 에러 본문도 Blob으로 옴 => JSON으로 바꿔야 에러 코드(EXPORT_TOO_LARGE 등)를 읽을 수 있음
    if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
      try {
        error.response.data = JSON.parse(await error.response.data.text())
      } catch {
        // JSON이 아니면 상태 코드로만 판단
      }
    }
    throw error
  }
}
