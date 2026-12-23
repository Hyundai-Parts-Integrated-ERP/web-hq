import { useMutation } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { downloadCsv, downloadExcel, type ExportFormat } from '@/shared/lib/export'
import { getAllVendors } from '../api/vendorQuery'
import { VENDOR_EXPORT_COLUMNS } from './exportColumns'
import type { VendorListQuery, VendorSummary } from './types'

type ExportVendorsRequest = {
  format: ExportFormat
  selectedVendors: VendorSummary[]
  query: VendorListQuery
}

// 체크한 공급사가 있으면 그 공급사만, 없으면 지금 검색 조건의 전체 결과를 파일로 내려받음 (부품과 같음)
export function useExportVendors() {
  return useMutation({
    mutationFn: async ({ format, selectedVendors, query }: ExportVendorsRequest) => {
      const vendors = selectedVendors.length > 0 ? selectedVendors : await getAllVendors(query)
      const fileName = `공급사목록_${dayjs().format('YYYYMMDD')}`
      if (format === 'csv') downloadCsv(fileName, VENDOR_EXPORT_COLUMNS, vendors)
      else await downloadExcel(fileName, VENDOR_EXPORT_COLUMNS, vendors)
    },
  })
}
