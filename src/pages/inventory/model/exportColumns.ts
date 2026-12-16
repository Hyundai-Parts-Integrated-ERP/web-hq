import { formatDateTime } from '@/shared/lib'
import type { ExportColumn } from '@/shared/lib/export'
import { STOCK_STATUS_LABEL } from './constants'
import type { Stock } from './types'

// 내보내기 파일의 칸 순서와 값 (수량은 계산할 수 있게 숫자 그대로, 화면 표보다 예약 재고, 단위가 더 있음)
export const STOCK_EXPORT_COLUMNS: ExportColumn<Stock>[] = [
  { header: '부품코드', value: (stock) => stock.sku, width: 20 },
  { header: '부품명', value: (stock) => stock.itemName ?? '', width: 28 },
  { header: '단위', value: (stock) => stock.unit ?? '', width: 8 },
  { header: '창고코드', value: (stock) => stock.warehouseCode, width: 14 },
  { header: '창고명', value: (stock) => stock.warehouseName, width: 16 },
  { header: '현재고', value: (stock) => stock.currentQuantity, width: 10 },
  { header: '예약', value: (stock) => stock.reservedQuantity, width: 10 },
  { header: '가용', value: (stock) => stock.availableQuantity, width: 10 },
  { header: '안전재고', value: (stock) => stock.safetyStock ?? '', width: 10 },
  { header: '상태', value: (stock) => STOCK_STATUS_LABEL[stock.status], width: 8 },
  { header: '최근 이동일', value: (stock) => formatDateTime(stock.lastMovedAt), width: 18 },
]
