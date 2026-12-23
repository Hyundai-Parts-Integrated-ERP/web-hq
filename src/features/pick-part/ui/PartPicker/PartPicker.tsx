import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { type KeyboardEvent, useEffect, useId, useState } from 'react'
import { itemSearchQueryOptions } from '../../api/itemSearchQuery'
import type { ItemOption } from '../../model/types'
import * as styles from './PartPicker.css'

const SEARCH_DELAY_MS = 300 // 목록 검색과 같은 대기 시간
const SEARCH_MIN_LENGTH = 1 // 부품명 한 글자(예: "벨")로도 찾을 수 있게
const KEYWORD_MAX_LENGTH = 50 // 부품 API 검색어 최대 길이

// 금액: ₩1,680,000 (구매 주문, 지점 발주와 같은 표기)
const formatAmount = (value: number) => `₩${value.toLocaleString()}`

type PickedPart = { sku: string; itemName: string }

type Props = {
  value: PickedPart | null // 아직 안 골랐으면 null
  excludedSkus: string[] // 다른 줄에 이미 넣은 부품 => 목록에서 고를 수 없게
  onPick: (item: ItemOption) => void
  disabled?: boolean // 저장 중 => 보낸 요청과 화면의 부품이 달라지지 않게
  'aria-label': string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

// 품목 줄의 부품 고르기: 부품코드, 부품명으로 검색해서 고름 (활성 부품만)
// 고른 뒤에는 부품명 + 코드를 보여주고, 누르면 다시 검색
// 키보드: 위아래로 옮기고 Enter로 고름, Esc로 닫음
export default function PartPicker({
  value,
  excludedSkus,
  onPick,
  disabled = false,
  'aria-label': ariaLabel,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedby,
}: Props) {
  const listId = useId()
  // 아직 안 고른 줄은 바로 검색 칸, 고른 줄은 누르면 검색 칸
  const [isSearching, setIsSearching] = useState(!value)
  const [keyword, setKeyword] = useState('')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  // 입력이 멈춘 뒤에만 물어봄 => 글자마다 요청하지 않음
  const trimmed = keyword.trim()
  useEffect(() => {
    // 검색어가 바뀌면 고르고 있던 줄도 풀어 줌 => 새 결과에 없는 줄을 Enter로 고르지 않게
    const timer = window.setTimeout(() => {
      setSearchKeyword(trimmed)
      setActiveIndex(-1)
    }, SEARCH_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [trimmed])

  const canSearch = searchKeyword.length >= SEARCH_MIN_LENGTH
  // 검색어를 바꾸는 동안은 이전 결과를 그대로 둠 => 목록이 "찾는 중" 한 줄로 줄었다 늘며 들썩이지 않게
  const {
    data: items = [],
    isFetching,
    isError,
    isPlaceholderData,
    refetch,
  } = useQuery({
    ...itemSearchQueryOptions(searchKeyword),
    enabled: isOpen && canSearch,
    placeholderData: keepPreviousData,
  })
  const isListShown = isOpen && trimmed.length >= SEARCH_MIN_LENGTH && canSearch

  const isExcluded = (item: ItemOption) => excludedSkus.includes(item.sku)

  const pick = (item: ItemOption) => {
    if (isExcluded(item)) return
    onPick(item)
    setIsSearching(false)
    setIsOpen(false)
    setKeyword('')
    setActiveIndex(-1)
  }

  // 검색 칸에서 벗어나면 고른 부품이 있을 때 다시 부품명 표시로 (고친 검색어는 버림)
  const handleBlur = () => {
    setIsOpen(false)
    if (value) {
      setIsSearching(false)
      setKeyword('')
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape' && isListShown) {
      event.preventDefault()
      setIsOpen(false)
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setIsOpen(true)
      if (!isListShown || items.length === 0) return
      const step = event.key === 'ArrowDown' ? 1 : -1
      const next = (activeIndex + step + items.length) % items.length
      setActiveIndex(next)
      // 목록 안에서 스크롤되므로 키보드로 고른 부품이 보이게 맞춤
      document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: 'nearest' })
      return
    }
    // Enter는 폼 제출 대신 목록에서 고름
    if (event.key === 'Enter') {
      event.preventDefault()
      const item = items[activeIndex]
      if (isListShown && item) pick(item)
    }
  }

  if (!isSearching && value) {
    return (
      <button
        type="button"
        className={styles.picked}
        onClick={() => setIsSearching(true)}
        disabled={disabled}
        aria-label={`${ariaLabel} ${value.itemName}, 다시 고르기`}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedby}
      >
        <span className={styles.pickedName}>{value.itemName}</span>
        <span className={styles.pickedSku}>{value.sku}</span>
      </button>
    )
  }

  return (
    <div className={styles.root}>
      <input
        className={styles.input}
        value={keyword}
        onChange={(event) => {
          setKeyword(event.target.value)
          setIsOpen(true)
          setActiveIndex(-1)
        }}
        onFocus={() => setIsOpen(true)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        // 고른 부품을 바꾸려고 누른 경우 바로 입력할 수 있게
        autoFocus={!!value}
        maxLength={KEYWORD_MAX_LENGTH}
        placeholder="부품명, 부품코드 검색"
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedby}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={isListShown}
        aria-controls={listId}
        aria-activedescendant={
          isListShown && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
        }
      />
      {isListShown && (
        <ul
          id={listId}
          role="listbox"
          aria-label="부품 검색 결과"
          className={styles.list}
          // 누르는 순간 검색 칸 포커스가 빠져 목록이 닫히지 않게
          onMouseDown={(event) => event.preventDefault()}
        >
          {/* 조회 실패는 빈 결과와 다르게 안내하고 다시 찾을 수 있게 */}
          {isError && !isFetching && (
            <li className={styles.message}>
              부품을 불러오지 못했습니다.{' '}
              <button type="button" className={styles.retryButton} onClick={() => refetch()}>
                다시 찾기
              </button>
            </li>
          )}
          {items.length === 0 && (!isError || isFetching) && (
            <li className={styles.message}>
              {/* 처음 찾을 때만 "찾는 중", 다시 찾는 동안은 이전 안내를 그대로 둠 */}
              {isFetching && !isPlaceholderData ? '찾는 중' : '조건에 맞는 활성 부품이 없습니다.'}
            </li>
          )}
          {items.map((item, index) => (
            <li
              key={item.sku}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              aria-disabled={isExcluded(item)}
              className={styles.option}
              onClick={() => pick(item)}
              onMouseEnter={() => setActiveIndex(index)}
            >
              <span className={styles.optionText}>
                <span className={styles.pickedName}>{item.name}</span>
                <span className={styles.pickedSku}>{item.sku}</span>
              </span>
              <span className={styles.optionMeta}>
                {isExcluded(item) ? '이미 넣음' : `${item.unit} · ${formatAmount(item.unitPrice)}`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
