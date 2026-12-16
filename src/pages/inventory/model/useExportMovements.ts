import { useMutation } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { downloadBlob } from '@/shared/lib/export'
import { exportMovements } from '../api/movementQuery'
import type { MovementListQuery } from './types'

// 지금 조건의 변동 이력을 서버 CSV로 내려받음 (엑셀에서 열어도 한글이 깨지지 않게 서버가 BOM을 붙임)
export function useExportMovements() {
  return useMutation({
    mutationFn: async (query: MovementListQuery) => {
      const blob = await exportMovements(query)
      downloadBlob(blob, `재고변동이력_${dayjs().format('YYYYMMDD')}.csv`)
    },
  })
}
