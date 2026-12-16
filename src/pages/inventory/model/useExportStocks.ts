import { useMutation } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { downloadCsv, downloadExcel, type ExportFormat } from '@/shared/lib/export'
import { getAllStocks } from '../api/inventoryQuery'
import { STOCK_EXPORT_COLUMNS } from './exportColumns'
import type { Stock, StockListQuery } from './types'

type ExportStocksRequest = {
  format: ExportFormat
  selectedStocks: Stock[]
  query: StockListQuery
}

// 체크한 줄이 있으면 그 줄만, 없으면 지금 검색 조건의 전체 결과를 파일로 내려받음
export function useExportStocks() {
  return useMutation({
    mutationFn: async ({ format, selectedStocks, query }: ExportStocksRequest) => {
      const stocks = selectedStocks.length > 0 ? selectedStocks : await getAllStocks(query)
      const fileName = `재고현황_${dayjs().format('YYYYMMDD')}`

      if (format === 'csv') downloadCsv(fileName, STOCK_EXPORT_COLUMNS, stocks)
      else await downloadExcel(fileName, STOCK_EXPORT_COLUMNS, stocks)
    },
  })
}
