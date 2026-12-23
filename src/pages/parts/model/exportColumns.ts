import { formatDate } from '@/shared/lib'
import type { ExportColumn } from '@/shared/lib/export'
import { ACTIVE_LABEL } from './constants'
import type { Part } from './types'

// 내보내기 파일의 칸 순서와 값 (화면 표보다 설명이 더 있음, 단가는 계산할 수 있게 숫자 그대로)
export const PART_EXPORT_COLUMNS: ExportColumn<Part>[] = [
  { header: '부품코드', value: (part) => part.sku, width: 20 },
  { header: '부품명', value: (part) => part.name, width: 28 },
  { header: '분류', value: (part) => part.category, width: 12 },
  { header: '단위', value: (part) => part.unit, width: 8 },
  { header: '단가', value: (part) => part.unitPrice, width: 12 },
  { header: '안전재고 기본', value: (part) => part.safetyStock, width: 12 },
  { header: '상태', value: (part) => ACTIVE_LABEL[`${part.active}`], width: 8 },
  { header: '등록일', value: (part) => formatDate(part.createdAt), width: 12 },
  { header: '설명', value: (part) => part.description ?? '', width: 32 },
]
