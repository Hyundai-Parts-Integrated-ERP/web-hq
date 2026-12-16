import { useMutation } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { downloadCsv, downloadExcel, type ExportFormat } from '@/shared/lib/export'
import { getAllParts } from '../api/partsQuery'
import { PART_EXPORT_COLUMNS } from './exportColumns'
import type { Part, PartListQuery } from './types'

type ExportPartsRequest = {
  format: ExportFormat
  selectedParts: Part[]
  query: PartListQuery
}

// 체크한 부품이 있으면 그 부품만, 없으면 지금 검색 조건의 전체 결과를 파일로 내려받음
// 받은 목록은 상태나 캐시에 저장하지 않고 파일을 만든 뒤 버림
export function useExportParts() {
  return useMutation({
    mutationFn: async ({ format, selectedParts, query }: ExportPartsRequest) => {
      const parts = selectedParts.length > 0 ? selectedParts : await getAllParts(query)
      const fileName = `부품목록_${dayjs().format('YYYYMMDD')}`

      if (format === 'csv') downloadCsv(fileName, PART_EXPORT_COLUMNS, parts)
      else await downloadExcel(fileName, PART_EXPORT_COLUMNS, parts)
    },
  })
}
