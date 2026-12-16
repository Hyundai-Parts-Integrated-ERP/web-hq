import { useMutation } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { downloadCsv, downloadExcel, type ExportFormat } from '@/shared/lib/export'
import { PART_EXPORT_COLUMNS } from './exportColumns'
import type { Part } from './types'

type ExportPartsRequest = {
  format: ExportFormat
  parts: Part[] // 체크한 부품, 없으면 지금 조건에 맞는 전체 (이미 받아 둔 목록이라 다시 요청하지 않음)
}

export function useExportParts() {
  return useMutation({
    mutationFn: async ({ format, parts }: ExportPartsRequest) => {
      const fileName = `부품목록_${dayjs().format('YYYYMMDD')}`
      if (format === 'csv') downloadCsv(fileName, PART_EXPORT_COLUMNS, parts)
      else await downloadExcel(fileName, PART_EXPORT_COLUMNS, parts)
    },
  })
}
