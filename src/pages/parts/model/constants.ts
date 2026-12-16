import type { BadgeTone } from '@/shared/ui/badge'
import type { PartStatusFilter } from './types'

export const PAGE_SIZE_OPTIONS = [10, 20, 50]
export const DEFAULT_PAGE_SIZE = 20
export const DEFAULT_SORT = 'name,asc' // 기획: 부품명 오름차순
export const DEFAULT_STATUS: PartStatusFilter = 'ACTIVE' // 기획: 활성만 먼저 보임

// 분류: 서버가 정한 8종, 서버가 주는 순서 그대로 (Swagger category enum과 같음)
// 서버에 분류 목록 API(GET /items/categories)도 있지만 값이 고정이라 상수로 둠 => 화면을 열 때 요청 한 번 줄임
export const CATEGORY_OPTIONS = [
  '엔진/오일',
  '엔진/필터',
  '점화',
  '제동',
  '현가·조향',
  '동력전달',
  '전장',
  '외장·기타',
]

export const KEYWORD_MAX_LENGTH = 50 // 서버 검색어 최대 길이 (넘으면 400)

// 단위: 서버는 10자 이내 자유 입력 => 자주 쓰는 단위만 고정
export const UNIT_OPTIONS = ['EA', 'SET', 'L', 'BOX']

export const STATUS_FILTER_LABEL: Record<PartStatusFilter, string> = {
  ACTIVE: '활성',
  INACTIVE: '비활성',
  ALL: '상태 전체',
}

export const ACTIVE_LABEL = { true: '활성', false: '비활성' } as const

// 상태 배지: 활성은 주 색(사용자 활성과 같음), 비활성은 연한 회색 (표에서 덜 눈에 띄게)
export const ACTIVE_TONE: Record<'true' | 'false', BadgeTone> = {
  true: 'primary',
  false: 'muted',
}
