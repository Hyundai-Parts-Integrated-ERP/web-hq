import { useQuery } from '@tanstack/react-query'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Drawer } from '@/shared/ui/drawer'
import { Table, TableCell, TableHeaderCell, TableMessageRow, TableRow } from '@/shared/ui/table'
import { vendorDetailQueryOptions, vendorPurchaseOrdersQueryOptions } from '../../api/vendorQuery'
import { ACTIVE_LABEL, ACTIVE_TONE, PURCHASE_ORDER_STATUS_LABEL } from '../../model/constants'
import type { Vendor, VendorPurchaseOrder } from '../../model/types'
import type { ActiveAction } from '../VendorActiveModal'
import * as styles from './VendorDetailDrawer.css'

const PURCHASE_ORDER_COLUMN_COUNT = 3

type Props = {
  code: string
  onClose: () => void
  onEdit: (vendor: Vendor) => void
  onActiveAction: (action: ActiveAction, vendor: Vendor) => void
}

// 공급사 상세 서랍 (Figma PO-04 상세): 기본 정보 + 입고 대기 구매 주문, 아래에 비활성 / 수정
// 수정은 서랍 안에서 하지 않고 모달로 (Figma)
export default function VendorDetailDrawer({ code, onClose, onEdit, onActiveAction }: Props) {
  const { data: vendor, isError } = useQuery(vendorDetailQueryOptions(code))

  if (!vendor) {
    return (
      <Drawer open onOpenChange={(open) => !open && onClose()} title="공급사 상세">
        <p className={styles.message}>
          {isError ? '공급사 정보를 불러오지 못했습니다.' : '불러오는 중'}
        </p>
      </Drawer>
    )
  }

  return (
    <Drawer
      open
      onOpenChange={(open) => !open && onClose()}
      title={vendor.name}
      titleAddon={
        <Badge tone={ACTIVE_TONE[`${vendor.active}`]}>{ACTIVE_LABEL[`${vendor.active}`]}</Badge>
      }
      footer={
        <>
          {vendor.active ? (
            <Button
              variant="dangerWeak"
              size="medium"
              onClick={() => onActiveAction('deactivate', vendor)}
            >
              비활성
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="medium"
              onClick={() => onActiveAction('activate', vendor)}
            >
              다시 활성
            </Button>
          )}
          <Button size="medium" onClick={() => onEdit(vendor)}>
            수정
          </Button>
        </>
      }
    >
      <dl className={styles.info}>
        <InfoItem label="공급사 코드" value={vendor.code} />
        <InfoItem label="담당자" value={vendor.contactPerson} />
        <InfoItem label="연락처" value={vendor.phone} />
        <InfoItem label="주소" value={vendor.address} isWide />
      </dl>

      <PurchaseOrderSection code={vendor.code} />
    </Drawer>
  )
}

type InfoItemProps = {
  label: string
  value: string | null
  isWide?: boolean // 긴 값(주소)은 두 칸 전체
}

function InfoItem({ label, value, isWide = false }: InfoItemProps) {
  return (
    <div className={isWide ? `${styles.infoItem} ${styles.infoItemWide}` : styles.infoItem}>
      <dt className={styles.infoLabel}>{label}</dt>
      <dd className={styles.infoValue}>{value || '-'}</dd>
    </div>
  )
}

// 입고 대기 구매 주문 (확정되었고 아직 입고되지 않은 주문, 도착 예정일이 가까운 순)
function PurchaseOrderSection({ code }: { code: string }) {
  const { data, isPending, isError } = useQuery(vendorPurchaseOrdersQueryOptions(code))

  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>
        입고 대기 구매 주문
        {data && <span className={styles.sectionCount}>{data.totalElements}건</span>}
      </h3>
      <Table className={styles.table}>
        <thead>
          <tr>
            <TableHeaderCell>PO 번호</TableHeaderCell>
            <TableHeaderCell>도착 예정일</TableHeaderCell>
            <TableHeaderCell>상태</TableHeaderCell>
          </tr>
        </thead>
        <tbody>
          <PurchaseOrderRows data={data?.content} isPending={isPending} isError={isError} />
        </tbody>
      </Table>
    </section>
  )
}

type PurchaseOrderRowsProps = {
  data: VendorPurchaseOrder[] | undefined
  isPending: boolean
  isError: boolean
}

function PurchaseOrderRows({ data, isPending, isError }: PurchaseOrderRowsProps) {
  if (isPending) {
    return <TableMessageRow colSpan={PURCHASE_ORDER_COLUMN_COUNT}>불러오는 중</TableMessageRow>
  }
  if (isError || !data) {
    return (
      <TableMessageRow colSpan={PURCHASE_ORDER_COLUMN_COUNT}>
        구매 주문을 불러오지 못했습니다.
      </TableMessageRow>
    )
  }
  if (data.length === 0) {
    return (
      <TableMessageRow colSpan={PURCHASE_ORDER_COLUMN_COUNT}>
        입고 대기 중인 구매 주문이 없습니다.
      </TableMessageRow>
    )
  }
  return data.map((order) => (
    <TableRow key={order.poNumber}>
      <TableCell>{order.poNumber}</TableCell>
      <TableCell>{order.expectedDate}</TableCell>
      <TableCell>
        <Badge tone="blue50">{PURCHASE_ORDER_STATUS_LABEL[order.status]}</Badge>
      </TableCell>
    </TableRow>
  ))
}
