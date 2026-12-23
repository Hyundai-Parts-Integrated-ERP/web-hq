import { type KeyboardEvent, useEffect, useId, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { SearchInput } from '@/shared/ui/search-input'
import { partSuggestionsQueryOptions } from '../../api/partSuggestionQuery'
import * as styles from './SkuSearchInput.css'

const SUGGEST_DELAY_MS = 300 // 목록 검색과 같은 대기 시간
const SUGGEST_MIN_LENGTH = 2 // 한 글자는 결과가 너무 많아 묻지 않음

type Props = {
  value: string
  onChange: (value: string) => void // 직접 입력 (검색은 입력이 멈춘 뒤)
  onPick: (sku: string) => void // 목록에서 고름 => 그 부품코드로 바로 검색
  maxLength?: number
  className?: string
}

// 부품코드 검색창 + 자동 완성
// 이력 API는 부품코드로만 찾지만, 목록은 부품 마스터에서 부품명으로도 찾아 줌 => 이름만 알아도 고를 수 있음
// 키보드: 위아래로 옮기고 Enter로 고름, Esc로 닫음
export default function SkuSearchInput({ value, onChange, onPick, maxLength, className }: Props) {
  const listId = useId()
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [suggestKeyword, setSuggestKeyword] = useState('')

  // 입력이 멈춘 뒤에만 물어봄 => 글자마다 요청하지 않음
  const trimmed = value.trim()
  useEffect(() => {
    const timer = window.setTimeout(() => setSuggestKeyword(trimmed), SUGGEST_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [trimmed])

  const { data: suggestions = [] } = useQuery({
    ...partSuggestionsQueryOptions(suggestKeyword),
    enabled: isOpen && suggestKeyword.length >= SUGGEST_MIN_LENGTH,
  })

  // 이미 고른 부품코드 하나만 남으면 목록을 띄우지 않음
  const isPicked = suggestions.length === 1 && suggestions[0].sku === trimmed
  const isListShown =
    isOpen && trimmed.length >= SUGGEST_MIN_LENGTH && suggestions.length > 0 && !isPicked

  const pick = (sku: string) => {
    setIsOpen(false)
    setActiveIndex(-1)
    onPick(sku)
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
      if (!isListShown) return
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex((index) => (index + step + suggestions.length) % suggestions.length)
      return
    }
    // 목록에서 고른 줄이 있을 때만 Enter를 가로챔 => 아니면 입력한 그대로 검색
    if (event.key === 'Enter' && isListShown && activeIndex >= 0) {
      event.preventDefault()
      pick(suggestions[activeIndex].sku)
    }
  }

  return (
    <div className={[styles.root, className].filter(Boolean).join(' ')}>
      <SearchInput
        className={styles.input}
        value={value}
        onChange={(event) => {
          onChange(event.target.value)
          setIsOpen(true)
          setActiveIndex(-1)
        }}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        onKeyDown={handleKeyDown}
        maxLength={maxLength}
        placeholder="부품코드, 부품명 검색"
        aria-label="부품코드 검색"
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
          aria-label="부품 추천"
          className={styles.list}
          // 누르는 순간 검색창 포커스가 빠져 목록이 닫히지 않게
          onMouseDown={(event) => event.preventDefault()}
        >
          {suggestions.map((part, index) => (
            <li
              key={part.sku}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              className={styles.option}
              onClick={() => pick(part.sku)}
              onMouseEnter={() => setActiveIndex(index)}
            >
              <span className={styles.sku}>{part.sku}</span>
              <span className={styles.name}>{part.name}</span>
              {!part.active && <span className={styles.inactive}>비활성</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
