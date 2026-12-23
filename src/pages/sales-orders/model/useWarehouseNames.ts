import { useQuery } from '@tanstack/react-query'
import { warehousesQueryOptions } from '../api/salesOrderQuery'

// 창고 코드 => 이름 (발주 응답에 코드만 옴). 못 받았거나 없는 코드면 undefined => 화면은 코드만
export function useWarehouseNames() {
  const { data: warehouses = [] } = useQuery(warehousesQueryOptions())
  const names = new Map(warehouses.map((warehouse) => [warehouse.code, warehouse.name]))
  const branches = warehouses.filter((warehouse) => warehouse.type === 'BRANCH')
  return { getName: (code: string) => names.get(code), branches }
}
