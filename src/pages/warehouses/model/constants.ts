import type { BadgeTone } from '@/shared/ui/badge'
import type { WarehouseStatusFilter, WarehouseType } from './types'

export const PAGE_SIZE_OPTIONS = [20, 50, 100]
export const DEFAULT_PAGE_SIZE = 50 // 기획: 창고 수가 많지 않아 50개씩
export const DEFAULT_SORT = 'type,asc' // Figma: 권역 창고 먼저, 같은 유형은 코드순
export const DEFAULT_STATUS: WarehouseStatusFilter = 'ACTIVE' // 활성만 먼저 보임 (부품 마스터와 같음)
export const KEYWORD_MAX_LENGTH = 50

// 서버 WarehouseCreateRequest, WarehouseUpdateRequest 길이 제한 (개발 서버 Swagger 기준)
export const CODE_MAX_LENGTH = 30
export const NAME_MAX_LENGTH = 50
export const ADDRESS_MAX_LENGTH = 200

// 유형 이름: 기획서는 HQ/DEALER, Figma는 권역 창고/지점 => 최신 Figma 이름
export const WAREHOUSE_TYPES: WarehouseType[] = ['HQ', 'BRANCH']

export const WAREHOUSE_TYPE_LABEL: Record<WarehouseType, string> = {
  HQ: '권역 창고',
  BRANCH: '지점',
}

// 유형 배지: 종류라서 상태 색 대신 파랑(권역 창고) / 회색(지점)
export const WAREHOUSE_TYPE_TONE: Record<WarehouseType, BadgeTone> = {
  HQ: 'primary',
  BRANCH: 'neutral',
}

export const STATUS_FILTER_LABEL: Record<WarehouseStatusFilter, string> = {
  ACTIVE: '활성',
  INACTIVE: '비활성',
  ALL: '상태 전체',
}

export const ACTIVE_LABEL = { true: '활성', false: '비활성' } as const

// 상태 배지: 부품 마스터, 사용자 관리와 같음
export const ACTIVE_TONE: Record<'true' | 'false', BadgeTone> = {
  true: 'primary',
  false: 'muted',
}
