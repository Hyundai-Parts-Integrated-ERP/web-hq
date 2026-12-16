import { DropdownMenu } from 'radix-ui'
import csvIcon from '@/shared/assets/icons/file/csv.svg'
import excelIcon from '@/shared/assets/icons/file/excel.svg'
import downIcon from '@/shared/assets/icons/line/down.svg'
import downloadIcon from '@/shared/assets/icons/line/download.svg'
import { useMenuCloseFocus } from '@/shared/lib'
import type { ExportFormat } from '../../model/useExportUsers'
import * as styles from './ExportMenu.css'

const TRIGGER_ICON_SIZE_PX = 16
const FILE_ICON_SIZE_PX = 20
const MENU_OFFSET_PX = 4

// 메뉴 항목: 위에서부터 자주 쓰는 순서 (엑셀 > CSV)
const EXPORT_OPTIONS: { format: ExportFormat; label: string; extension: string; icon: string }[] = [
  { format: 'excel', label: '엑셀', extension: '.xlsx', icon: excelIcon },
  { format: 'csv', label: 'CSV', extension: '.csv', icon: csvIcon },
]

type Props = {
  totalCount: number // 검색 조건에 맞는 전체 사용자 수
  selectedCount: number // 표에서 체크한 사용자 수
  isExporting: boolean // 파일을 만드는 중 => 버튼 글자를 바꾸고 다시 누르지 못하게
  disabled: boolean // 새 목록을 받는 중이거나 내보낼 사용자가 없음
  onExport: (format: ExportFormat) => void
}

// 사용자 목록 내보내기 버튼 + 형식 선택 메뉴
// 체크한 사용자가 있으면 선택한 사용자만, 없으면 검색 조건에 맞는 전체를 내보냄
// => 어떤 범위로 내보내는지 메뉴 맨 위에 표시
export default function ExportMenu({
  totalCount,
  selectedCount,
  isExporting,
  disabled,
  onExport,
}: Props) {
  // 마우스로 열고 닫으면 버튼에 포커스 테두리가 남지 않게 (키보드로 열었을 때는 남김)
  const { triggerProps, onCloseAutoFocus } = useMenuCloseFocus()

  const isSelectedOnly = selectedCount > 0
  const scopeText = isSelectedOnly ? `선택한 ${selectedCount}명` : `전체 ${totalCount}명`

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className={styles.trigger}
        disabled={disabled || isExporting}
        {...triggerProps}
      >
        <img src={downloadIcon} alt="" width={TRIGGER_ICON_SIZE_PX} height={TRIGGER_ICON_SIZE_PX} />
        {isExporting ? '내보내는 중...' : '내보내기'}
        <img src={downIcon} alt="" width={TRIGGER_ICON_SIZE_PX} height={TRIGGER_ICON_SIZE_PX} />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className={styles.content}
          align="end"
          sideOffset={MENU_OFFSET_PX}
          onCloseAutoFocus={onCloseAutoFocus}
        >
          <DropdownMenu.Label className={styles.scope}>{scopeText} 내보내기</DropdownMenu.Label>
          {EXPORT_OPTIONS.map(({ format, label, extension, icon }) => (
            <DropdownMenu.Item
              key={format}
              className={styles.item}
              onSelect={() => onExport(format)}
            >
              <img src={icon} alt="" width={FILE_ICON_SIZE_PX} height={FILE_ICON_SIZE_PX} />
              {label}
              <span className={styles.extension}>{extension}</span>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
