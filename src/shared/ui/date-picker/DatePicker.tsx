import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import dayjs, { type Dayjs } from 'dayjs'
import { Popover } from 'radix-ui'
import downIcon from '../../assets/icons/line/down.svg'
import leftIcon from '../../assets/icons/line/left.svg'
import rightIcon from '../../assets/icons/line/right.svg'
import * as styles from './DatePicker.css'

const DATE_FORMAT = 'YYYY-MM-DD'
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']
const DAYS_IN_WEEK = 7
const ICON_SIZE_PX = 20
const CHEVRON_SIZE_PX = 16
const SIDE_OFFSET_PX = 6

// 방향키로 옮길 날 수 (위아래는 한 주)
const KEY_STEP: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -DAYS_IN_WEEK,
  ArrowDown: DAYS_IN_WEEK,
}

type Props = {
  value: string // YYYY-MM-DD, 빈 문자열이면 아직 안 고름
  id?: string // 폼 라벨(Field)과 연결할 때
  onChange: (value: string) => void
  min?: string // 이 날보다 앞은 고를 수 없음
  max?: string // 이 날보다 뒤는 고를 수 없음
  'aria-label': string
  'aria-invalid'?: boolean
  'aria-describedby'?: string // 오류 문구(Field)와 연결할 때
  placeholder?: string // 고르기 전에 칸에 보이는 글자
  className?: string // 날짜 칸 크기 (필터 줄 등)
  isAlwaysBelow?: boolean // 아래 공간이 좁아도 위로 뒤집지 않고 항상 칸 아래에 열림 (모달 안 등)
}

// 날짜 고르기: 브라우저 기본 달력 대신 우리 모양 (기본 달력은 브라우저, 언어마다 모양과 형식이 달라짐)
// 칸에는 항상 YYYY-MM-DD, 달력에서 날을 누르면 바로 바뀌고 닫힘 (달을 넘기는 것만으로는 바뀌지 않음)
export default function DatePicker({
  value,
  id,
  onChange,
  min,
  max,
  'aria-label': ariaLabel,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
  placeholder,
  className,
  isAlwaysBelow = false,
}: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)

  return (
    // modal: 열려 있는 동안 화면 스크롤을 막음 (공통 Select와 같음)
    // => 스크롤할 때 달력이 한 박자 늦게 따라오며 들썩이지 않게
    <Popover.Root open={isOpen} onOpenChange={setIsOpen} modal>
      <Popover.Trigger
        id={id}
        className={[styles.trigger, className].filter(Boolean).join(' ')}
        aria-label={value ? `${ariaLabel} ${value}` : ariaLabel}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
      >
        {value || <span className={styles.placeholder}>{placeholder}</span>}
        <span className={styles.chevron}>
          <img src={downIcon} alt="" width={CHEVRON_SIZE_PX} height={CHEVRON_SIZE_PX} />
        </span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          ref={panelRef}
          className={styles.panel}
          side="bottom"
          align="start"
          sideOffset={SIDE_OFFSET_PX}
          avoidCollisions={!isAlwaysBelow}
          aria-label={ariaLabel}
          // 열리면 "이전 달" 대신 지금 고른 날에 포커스 => 바로 방향키로 옮길 수 있게
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            // preventScroll: 자리를 잡기 전의 달력으로 화면이 스크롤되어 들썩이지 않게
            panelRef.current
              ?.querySelector<HTMLButtonElement>('button[tabindex="0"]')
              ?.focus({ preventScroll: true })
          }}
        >
          {/* 열 때마다 새로 만들어서 지금 값의 달부터 보이게 */}
          <Calendar
            value={value}
            min={min}
            max={max}
            onSelect={(date) => {
              onChange(date)
              setIsOpen(false)
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

type CalendarProps = {
  value: string
  min?: string
  max?: string
  onSelect: (value: string) => void
}

function Calendar({ value, min, max, onSelect }: CalendarProps) {
  // 아직 안 골랐으면 오늘이 있는 달부터
  const start = value ? dayjs(value) : dayjs()
  const [shownMonth, setShownMonth] = useState(() => start.startOf('month'))
  // 방향키로 옮겨 다니는 날 (이 날만 Tab으로 들어올 수 있음)
  const [focusedDate, setFocusedDate] = useState(() => start)
  const gridRef = useRef<HTMLDivElement>(null)
  const shouldMoveFocus = useRef(false)

  const isDisabled = (date: Dayjs) =>
    (!!min && date.isBefore(min, 'day')) || (!!max && date.isAfter(max, 'day'))

  // 방향키로 옮긴 날로 포커스 이동 (달이 바뀌어 새로 그린 뒤)
  useEffect(() => {
    if (!shouldMoveFocus.current) return
    shouldMoveFocus.current = false
    gridRef.current
      ?.querySelector<HTMLButtonElement>('[tabindex="0"]')
      ?.focus({ preventScroll: true })
  })

  const moveFocus = (date: Dayjs) => {
    shouldMoveFocus.current = true
    setFocusedDate(date)
    if (!date.isSame(shownMonth, 'month')) setShownMonth(date.startOf('month'))
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    const step = KEY_STEP[event.key]
    if (step === undefined) return
    event.preventDefault()
    moveFocus(focusedDate.add(step, 'day'))
  }

  const changeMonth = (amount: number) => {
    const next = shownMonth.add(amount, 'month')
    setShownMonth(next)
    setFocusedDate(next)
  }

  // 1일 앞 빈칸 + 그 달의 날들
  const leadingBlanks = shownMonth.day()
  const days = Array.from({ length: shownMonth.daysInMonth() }, (_, index) =>
    shownMonth.add(index, 'day'),
  )
  const isPrevDisabled = !!min && !shownMonth.isAfter(min, 'month')
  const isNextDisabled = !!max && !shownMonth.isBefore(max, 'month')
  const todayDate = dayjs()

  return (
    <>
      <div className={styles.header}>
        <button
          type="button"
          className={styles.navButton}
          onClick={() => changeMonth(-1)}
          disabled={isPrevDisabled}
          aria-label="이전 달"
        >
          <img src={leftIcon} alt="" width={ICON_SIZE_PX} height={ICON_SIZE_PX} />
        </button>
        <p className={styles.month} aria-live="polite">
          {shownMonth.format('YYYY년 M월')}
        </p>
        <button
          type="button"
          className={styles.navButton}
          onClick={() => changeMonth(1)}
          disabled={isNextDisabled}
          aria-label="다음 달"
        >
          <img src={rightIcon} alt="" width={ICON_SIZE_PX} height={ICON_SIZE_PX} />
        </button>
      </div>

      <div ref={gridRef} className={styles.grid} onKeyDown={handleKeyDown}>
        {WEEKDAYS.map((weekday) => (
          <span key={weekday} className={styles.weekday} aria-hidden>
            {weekday}
          </span>
        ))}
        {Array.from({ length: leadingBlanks }, (_, index) => (
          <span key={`blank-${index}`} />
        ))}
        {days.map((date) => {
          const isToday = date.isSame(todayDate, 'day')
          return (
            <button
              key={date.date()}
              type="button"
              className={isToday ? `${styles.day} ${styles.today}` : styles.day}
              onClick={() => onSelect(date.format(DATE_FORMAT))}
              disabled={isDisabled(date)}
              aria-pressed={!!value && date.isSame(value, 'day')}
              aria-label={date.format('YYYY년 M월 D일')}
              aria-current={isToday ? 'date' : undefined}
              tabIndex={date.isSame(focusedDate, 'day') ? 0 : -1}
            >
              {date.date()}
            </button>
          )
        })}
      </div>
    </>
  )
}
