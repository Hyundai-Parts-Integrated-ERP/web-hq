import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useId, useState } from 'react'
import { SearchInput } from '@/shared/ui/search-input'
import { itemSearchQueryOptions } from '../../api/inventoryQuery'
import { KEYWORD_MAX_LENGTH } from '../../model/constants'
import type { ItemOption } from '../../model/types'
import * as styles from './AdjustStockModal.css'

const SEARCH_DELAY_MS = 300

// 고른 부품 (조정 모달에서 이름, 단위를 보여 줄 때 씀)
export type PickedItem = Pick<ItemOption, 'sku' | 'name' | 'unit'>

type Props = {
  value: PickedItem | null
  onChange: (item: PickedItem | null) => void
  error?: string
  disabled?: boolean
}

// 부품 선택: 부품명, 부품코드로 검색해서 고름 (기획 IV-02 "부품명 · 부품코드 검색")
// 고른 뒤에는 이름과 코드만 보이고 "변경"으로 다시 검색
export default function ItemPicker({ value, onChange, error, disabled = false }: Props) {
  const labelId = useId()
  const errorId = useId()

  return (
    <div className={styles.picker}>
      <span id={labelId} className={styles.pickerLabel}>
        부품
        <span className={styles.required} aria-hidden>
          *
        </span>
      </span>
      {value ? (
        <div className={styles.picked} aria-labelledby={labelId} role="group">
          <span className={styles.pickedText} title={`${value.name} (${value.sku})`}>
            {value.name} ({value.sku})
          </span>
          <button
            type="button"
            className={styles.textButton}
            onClick={() => onChange(null)}
            disabled={disabled}
          >
            변경
          </button>
        </div>
      ) : (
        <ItemSearch errorId={error ? errorId : undefined} onPick={onChange} disabled={disabled} />
      )}
      {error && (
        <p id={errorId} className={styles.fieldError}>
          {error}
        </p>
      )}
    </div>
  )
}

type ItemSearchProps = {
  errorId: string | undefined
  onPick: (item: PickedItem) => void
  disabled: boolean
}

function ItemSearch({ errorId, onPick, disabled }: ItemSearchProps) {
  const [text, setText] = useState('')
  // 검색은 입력이 멈춘 뒤 (글자마다 요청하지 않게)
  const [keyword, setKeyword] = useState('')
  useEffect(() => {
    const timer = window.setTimeout(() => setKeyword(text.trim()), SEARCH_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [text])

  // 검색어를 바꾸는 동안은 이전 결과를 그대로 둠 => 목록이 "검색 중" 한 줄로 줄었다 늘며 들썩이지 않게
  const {
    data: items,
    isFetching,
    isError,
  } = useQuery({
    ...itemSearchQueryOptions(keyword),
    enabled: keyword.length > 0,
    placeholderData: keepPreviousData,
  })

  return (
    <>
      <SearchInput
        className={styles.pickerSearch}
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={KEYWORD_MAX_LENGTH}
        placeholder="부품명, 부품코드 검색"
        aria-label="부품 검색"
        aria-invalid={!!errorId}
        aria-describedby={errorId}
        disabled={disabled}
      />
      {keyword && (
        <ul className={styles.results} aria-label="부품 검색 결과">
          {isError && <li className={styles.resultMessage}>부품을 불러오지 못했습니다.</li>}
          {!isError && !items && isFetching && <li className={styles.resultMessage}>검색 중</li>}
          {items?.length === 0 && (
            <li className={styles.resultMessage}>활성 부품 중 일치하는 부품이 없습니다.</li>
          )}
          {items?.map((item) => (
            <li key={item.sku}>
              <button type="button" className={styles.resultButton} onClick={() => onPick(item)}>
                <span>{item.name}</span>
                <span className={styles.resultSub}>{item.sku}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
