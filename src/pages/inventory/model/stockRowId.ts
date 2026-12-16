import type { Stock } from './types'

// 재고 한 줄의 id: 같은 부품이 창고마다 한 줄씩 있어 부품코드만으로는 겹침
export const getStockRowId = (stock: Stock) => `${stock.sku}:${stock.warehouseCode}`
