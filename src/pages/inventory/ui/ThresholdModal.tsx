import { useQuery } from '@tanstack/react-query'
import { type ChangeEvent, useState } from 'react'
import closeIcon from '@/shared/assets/icons/line/close.svg'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { confirmModalStyles, LeaveConfirmModal, Modal, ModalClose } from '@/shared/ui/modal'
import { RadioGroup } from '@/shared/ui/radio'
import { stockQueryOptions } from '../api/inventoryQuery'
import { toQuantity, toQuantityText } from '../model/adjustSchema'
import { getThresholdErrorMessage } from '../model/errorMessage'
import { formatSafetyStock } from '../model/format'
import type { Stock } from '../model/types'
import { useUpdateThreshold } from '../model/useUpdateThreshold'
import * as styles from './AdjustStockModal/AdjustStockModal.css'

const CLOSE_ICON_SIZE_PX = 18
const INT_MAX = 2_147_483_647 // 서버 int32 최대값

// 창고별 안전재고를 정할 재고 (상세 서랍의 창고 줄)
export type ThresholdTarget = {
  sku: string
  unit: string
  warehouseCode: string
  warehouseName: string
}

type Mode = 'DEFAULT' | 'CUSTOM'

const MODE_OPTIONS = [
  { value: 'DEFAULT', label: '부품 기본값 사용' },
  { value: 'CUSTOM', label: '이 창고만 따로 정하기' },
]

type Props = {
  target: ThresholdTarget
  onClose: () => void
}

// 창고별 안전재고 설정: 부품 기본값을 쓰거나 이 창고만 다른 값을 씀 (ADMIN, HQ_MANAGER)
// 지금 창고별 값을 알아야 해서 재고 한 건을 받은 뒤 폼을 그림
export default function ThresholdModal({ target, onClose }: Props) {
  const { data: stock, isError } = useQuery(stockQueryOptions(target.sku, target.warehouseCode))

  if (!stock) {
    return (
      <Modal
        open
        onOpenChange={(open) => !open && onClose()}
        title="안전재고 설정"
        className={styles.content}
      >
        <p className={styles.message}>
          {isError ? '재고 정보를 불러오지 못했습니다.' : '불러오는 중'}
        </p>
      </Modal>
    )
  }

  return <ThresholdForm target={target} stock={stock} onClose={onClose} />
}

function ThresholdForm({ target, stock, onClose }: Props & { stock: Stock }) {
  const { mutate, isPending, error } = useUpdateThreshold(onClose)

  const initialMode: Mode = stock.safetyStockOverride === null ? 'DEFAULT' : 'CUSTOM'
  const initialText =
    stock.safetyStockOverride === null ? '' : toQuantityText(String(stock.safetyStockOverride))
  const [mode, setMode] = useState<Mode>(initialMode)
  const [text, setText] = useState(initialText)
  const [inputError, setInputError] = useState<string>()
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false)

  const isDirty = mode !== initialMode || (mode === 'CUSTOM' && text !== initialText)

  const handleOpenChange = (open: boolean) => {
    if (open || isPending) return
    if (isDirty) {
      setIsLeaveConfirmOpen(true)
      return
    }
    onClose()
  }

  const handleTextChange = (event: ChangeEvent<HTMLInputElement>) => {
    setText(toQuantityText(event.target.value))
    setInputError(undefined)
  }

  const handleSave = () => {
    if (mode === 'DEFAULT') {
      mutate({ sku: stock.sku, warehouseCode: stock.warehouseCode, safetyStockOverride: null })
      return
    }
    if (!text) {
      setInputError('안전재고를 입력해 주세요.')
      return
    }
    if (toQuantity(text) > INT_MAX) {
      setInputError('입력할 수 있는 범위를 넘었습니다.')
      return
    }
    mutate({
      sku: stock.sku,
      warehouseCode: stock.warehouseCode,
      safetyStockOverride: toQuantity(text),
    })
  }

  return (
    <>
      <Modal
        open
        onOpenChange={handleOpenChange}
        title="안전재고 설정"
        description={`${target.warehouseName} · ${stock.itemName ?? stock.sku}`}
        className={styles.content}
      >
        <ModalClose asChild>
          <button
            type="button"
            className={confirmModalStyles.closeButton}
            disabled={isPending}
            aria-label="닫기"
          >
            <img src={closeIcon} alt="" width={CLOSE_ICON_SIZE_PX} height={CLOSE_ICON_SIZE_PX} />
          </button>
        </ModalClose>

        <div className={styles.form}>
          <div className={styles.currentBox}>
            <span>지금 안전재고</span>
            <strong>
              {formatSafetyStock(stock.safetyStock)} {target.unit}
              <span className={styles.currentSub}>
                {stock.safetyStockOverride === null ? ' (부품 기본값)' : ' (창고별 값)'}
              </span>
            </strong>
          </div>

          <RadioGroup
            className={styles.radioRow}
            value={mode}
            onValueChange={(value) => setMode(value as Mode)}
            options={MODE_OPTIONS}
            aria-label="안전재고 기준"
            disabled={isPending}
          />

          {mode === 'CUSTOM' && (
            <Input
              label="이 창고 안전재고"
              required
              value={text}
              onChange={handleTextChange}
              inputMode="numeric"
              suffix={target.unit}
              placeholder="0"
              autoComplete="off"
              error={inputError}
              disabled={isPending}
            />
          )}
          <p className={styles.hint}>
            안전재고가 바뀌면 이 창고의 재고 상태(정상, 부족)도 다시 계산됩니다.
          </p>

          {error && (
            <p role="alert" className={confirmModalStyles.error}>
              {getThresholdErrorMessage(error)}
            </p>
          )}

          <div className={styles.actions}>
            <Button
              variant="secondary"
              size="medium"
              onClick={() => handleOpenChange(false)}
              disabled={isPending}
            >
              취소
            </Button>
            <Button size="medium" onClick={handleSave} isLoading={isPending} disabled={!isDirty}>
              저장
            </Button>
          </div>
        </div>
      </Modal>
      {isLeaveConfirmOpen && (
        <LeaveConfirmModal onStay={() => setIsLeaveConfirmOpen(false)} onLeave={onClose} />
      )}
    </>
  )
}
