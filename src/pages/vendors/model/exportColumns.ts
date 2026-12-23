import type { ExportColumn } from '@/shared/lib/export'
import { ACTIVE_LABEL } from './constants'
import type { VendorSummary } from './types'

// 내보내기 파일의 칸 순서와 값 (화면 표와 같은 순서)
export const VENDOR_EXPORT_COLUMNS: ExportColumn<VendorSummary>[] = [
  { header: '공급사코드', value: (vendor) => vendor.code, width: 12 },
  { header: '공급사명', value: (vendor) => vendor.name, width: 20 },
  { header: '담당자', value: (vendor) => vendor.contactPerson ?? '', width: 10 },
  { header: '연락처', value: (vendor) => vendor.phone, width: 16 },
  { header: '주소', value: (vendor) => vendor.address, width: 32 },
  { header: '입고 대기', value: (vendor) => vendor.statusConfirmedCount, width: 10 },
  { header: '상태', value: (vendor) => ACTIVE_LABEL[`${vendor.active}`], width: 8 },
]
