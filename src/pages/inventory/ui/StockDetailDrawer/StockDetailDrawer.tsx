import { useQuery } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { Link } from 'react-router'
import { ROUTES } from '@/shared/config'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Drawer } from '@/shared/ui/drawer'
import { Table, TableCell, TableHeaderCell, TableMessageRow, TableRow } from '@/shared/ui/table'
import { stockItemQueryOptions } from '../../api/inventoryQuery'
import { MOVEMENT_TYPE_LABEL } from '../../model/constants'
import { formatChange, formatQuantity, formatSafetyStock } from '../../model/format'
import type { StockItemDetail, StockItemWarehouse } from '../../model/types'
import type { AdjustTarget } from '../AdjustStockModal/AdjustStockModal'
import type { ThresholdTarget } from '../ThresholdModal'
import * as styles from './StockDetailDrawer.css'

// 서랍 표는 좁아서 연도 없이 (Figma: 05-26 16:40), 최근 5건이라 연도가 없어도 구분됨
const MOVEMENT_TIME_FORMAT = 'MM-DD HH:mm'

type Props = {
  sku: string
  canManage: boolean // ADMIN, HQ_MANAGER만 조정, 안전재고 버튼이 보임
  onClose: () => void
  onAdjust: (target: AdjustTarget) => void
  onEditThreshold: (target: ThresholdTarget) => void
}

// 부품별 창고 재고 서랍 (기획 IV-01 상세: 행 선택 => 상세 => 조정 또는 이력)
// 오른쪽 패널 대신 부품 마스터와 같은 서랍으로 띄움
export default function StockDetailDrawer({
  sku,
  canManage,
  onClose,
  onAdjust,
  onEditThreshold,
}: Props) {
  const { data: detail, isError } = useQuery(stockItemQueryOptions(sku))

  if (!detail) {
    return (
      <Drawer open onOpenChange={(open) => !open && onClose()} title="재고 상세">
        <p className={styles.message}>
          {isError ? '재고 정보를 불러오지 못했습니다.' : '불러오는 중'}
        </p>
      </Drawer>
    )
  }

  // 조정 모달에 미리 채울 부품 (창고는 줄에서 열 때만)
  const item = { sku: detail.sku, name: detail.itemName, unit: detail.unit }

  return (
    <Drawer
      open
      onOpenChange={(open) => !open && onClose()}
      title={detail.itemName}
      titleAddon={
        <Badge tone={detail.itemActive ? 'primary' : 'muted'}>
          {detail.itemActive ? '활성' : '비활성'}
        </Badge>
      }
      footer={
        <>
          <div className={styles.links}>
            {/* 기획: 부품코드로 부품 마스터, 재고 이력으로 이동 */}
            <Link className={styles.link} to={`${ROUTES.parts}?keyword=${encodeURIComponent(sku)}`}>
              부품 마스터에서 보기
            </Link>
            <Link
              className={styles.link}
              to={`${ROUTES.inventoryHistory}?keyword=${encodeURIComponent(sku)}`}
            >
              전체 이력 보기
            </Link>
          </div>
          <Button variant="secondary" size="medium" onClick={onClose}>
            닫기
          </Button>
          {/* 비활성 부품은 서버가 조정을 막음 => 버튼을 끔 */}
          {canManage && (
            <Button size="medium" onClick={() => onAdjust({ item })} disabled={!detail.itemActive}>
              재고 조정
            </Button>
          )}
        </>
      }
    >
      <p className={styles.summaryMeta}>
        {detail.sku} · {detail.category} · {detail.unit}
      </p>

      <WarehouseStockSection
        detail={detail}
        canManage={canManage}
        onAdjust={(warehouse) => onAdjust({ item, warehouseCode: warehouse.warehouseCode })}
        onEditThreshold={(warehouse) =>
          onEditThreshold({
            sku: detail.sku,
            unit: detail.unit,
            warehouseCode: warehouse.warehouseCode,
            warehouseName: warehouse.warehouseName,
          })
        }
      />
      <RecentMovementSection detail={detail} />
    </Drawer>
  )
}

const sum = (warehouses: StockItemWarehouse[], pick: (warehouse: StockItemWarehouse) => number) =>
  warehouses.reduce((total, warehouse) => total + pick(warehouse), 0)

// 현재고 강조: 0이면 빨강, 안전재고 미만이면 주황 (목록 표와 같은 기준)
function quantityClass({ currentQuantity, safetyStock }: StockItemWarehouse) {
  if (currentQuantity === 0) return styles.quantityOut
  if (safetyStock !== null && currentQuantity < safetyStock) return styles.quantityLow
  return undefined
}

type WarehouseStockSectionProps = {
  detail: StockItemDetail
  canManage: boolean
  onAdjust: (warehouse: StockItemWarehouse) => void
  onEditThreshold: (warehouse: StockItemWarehouse) => void
}

// 창고별 재고 + 전체 합계 (지점 직원은 자기 창고 한 줄만 옴)
function WarehouseStockSection({
  detail,
  canManage,
  onAdjust,
  onEditThreshold,
}: WarehouseStockSectionProps) {
  const { warehouses, itemActive } = detail
  const columnCount = canManage ? 5 : 4

  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>
        창고별 재고
        <span className={styles.sectionCount}>{warehouses.length}곳</span>
      </h3>
      <Table className={styles.table}>
        <thead>
          <tr>
            <TableHeaderCell>창고</TableHeaderCell>
            <TableHeaderCell>현재고</TableHeaderCell>
            <TableHeaderCell>가용</TableHeaderCell>
            <TableHeaderCell>안전재고</TableHeaderCell>
            {canManage && <TableHeaderCell>작업</TableHeaderCell>}
          </tr>
        </thead>
        <tbody>
          {warehouses.length === 0 ? (
            <TableMessageRow colSpan={columnCount}>재고가 있는 창고가 없습니다.</TableMessageRow>
          ) : (
            <>
              {warehouses.map((warehouse) => (
                <TableRow key={warehouse.warehouseCode}>
                  <TableCell>{warehouse.warehouseName}</TableCell>
                  <TableCell>
                    <span className={quantityClass(warehouse)}>
                      {formatQuantity(warehouse.currentQuantity)}
                    </span>
                  </TableCell>
                  <TableCell>{formatQuantity(warehouse.availableQuantity)}</TableCell>
                  <TableCell>{formatSafetyStock(warehouse.safetyStock)}</TableCell>
                  {canManage && (
                    <TableCell>
                      <span className={styles.rowActions}>
                        {/* 비활성 부품은 조정 불가, 안전재고는 설정 가능 (서버 기준) */}
                        {itemActive && (
                          <button
                            type="button"
                            className={styles.textButton}
                            onClick={() => onAdjust(warehouse)}
                            aria-label={`${warehouse.warehouseName} 재고 조정`}
                          >
                            조정
                          </button>
                        )}
                        <button
                          type="button"
                          className={styles.textButton}
                          onClick={() => onEditThreshold(warehouse)}
                          aria-label={`${warehouse.warehouseName} 안전재고 설정`}
                        >
                          안전재고
                        </button>
                      </span>
                    </TableCell>
                  )}
                </TableRow>
              ))}
              {/* 여러 창고일 때만 합계 (한 곳이면 같은 숫자가 반복됨) */}
              {warehouses.length > 1 && (
                <TableRow data-total>
                  <TableCell>전체 합계</TableCell>
                  <TableCell>{formatQuantity(sum(warehouses, (w) => w.currentQuantity))}</TableCell>
                  <TableCell>
                    {formatQuantity(sum(warehouses, (w) => w.availableQuantity))}
                  </TableCell>
                  <TableCell>
                    {formatQuantity(sum(warehouses, (w) => w.safetyStock ?? 0))}
                  </TableCell>
                  {canManage && <TableCell />}
                </TableRow>
              )}
            </>
          )}
        </tbody>
      </Table>
      <p className={styles.hint}>
        안전재고는 창고별 값이 있으면 그 값을, 없으면 부품 기본값을 씁니다.
      </p>
    </section>
  )
}

// 최근 이동 5건 (최신순)
function RecentMovementSection({ detail }: { detail: StockItemDetail }) {
  const { recentMovements, warehouses } = detail
  // 이동 이력에는 창고 코드만 옴 => 창고별 재고 목록에서 이름을 찾음
  const warehouseName = (code: string) =>
    warehouses.find((warehouse) => warehouse.warehouseCode === code)?.warehouseName ?? code

  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>
        최근 이동
        <span className={styles.sectionCount}>{recentMovements.length}건</span>
      </h3>
      <Table className={styles.table}>
        <thead>
          <tr>
            <TableHeaderCell>일시</TableHeaderCell>
            <TableHeaderCell>구분</TableHeaderCell>
            <TableHeaderCell>창고</TableHeaderCell>
            <TableHeaderCell>수량</TableHeaderCell>
            <TableHeaderCell>처리자</TableHeaderCell>
          </tr>
        </thead>
        <tbody>
          {recentMovements.length === 0 ? (
            <TableMessageRow colSpan={5}>최근 이동이 없습니다.</TableMessageRow>
          ) : (
            recentMovements.map((movement) => (
              <TableRow key={movement.id}>
                <TableCell title={dayjs(movement.occurredAt).format('YYYY-MM-DD HH:mm')}>
                  {dayjs(movement.occurredAt).format(MOVEMENT_TIME_FORMAT)}
                </TableCell>
                <TableCell>{MOVEMENT_TYPE_LABEL[movement.type]}</TableCell>
                <TableCell>{warehouseName(movement.warehouseCode)}</TableCell>
                <TableCell>{formatChange(movement.quantity)}</TableCell>
                {/* 이름은 User 서비스 연동 전까지 null => 사번 */}
                <TableCell>{movement.performedByName ?? movement.performedBy}</TableCell>
              </TableRow>
            ))
          )}
        </tbody>
      </Table>
    </section>
  )
}
