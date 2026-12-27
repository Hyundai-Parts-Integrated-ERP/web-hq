import { useState } from 'react'
import { pointerFocusProps } from '@/shared/lib'
import { formatChartDate, formatCount } from '../model/format'
import type { DailyMovement } from '../model/types'
import * as styles from './DashboardPage.css'

type Kind = 'inbound' | 'outbound'

const KIND_LABEL: Record<Kind, string> = { inbound: '입고', outbound: '출고' }
const COMPACT_DAYS = 14 // 이보다 길면 날짜를 숫자만 (칸이 좁음)
const COMPACT_VALUE_MAX = 999 // 칸이 좁을 때 이보다 큰 값이 있으면 막대 위 값은 오늘만 (숫자가 겹침)

// 0건은 연한 회색, 1건 이상만 진하게
const compareValueClass = (value: number) =>
  value > 0 ? `${styles.compareValue} ${styles.compareValueFilled}` : styles.compareValue

type Props = {
  movements: DailyMovement[] // 오래된 날부터, 마지막이 오늘
}

// 일별 입출고 건수 막대 (수량이 아니라 이력 건수): 오늘 막대만 파랑, 위에 값
// 오른쪽 위에 오늘 / 어제 건수 (글자만)
export default function MovementChart({ movements }: Props) {
  const [kind, setKind] = useState<Kind>('inbound')
  const values = movements.map((movement) => movement[kind])
  const max = Math.max(...values, 1) // 모두 0이어도 나누기 0이 되지 않게
  const todayIndex = movements.length - 1
  const isCompact = movements.length > COMPACT_DAYS
  const today = values[todayIndex] ?? 0
  const yesterday = values[todayIndex - 1] ?? 0

  return (
    <>
      <div className={styles.chartTop}>
        <div className={styles.chartTopLeft}>
          <div className={styles.toggle} role="group" aria-label="입고, 출고 선택">
            {(['inbound', 'outbound'] as const).map((value) => (
              <button
                key={value}
                type="button"
                className={styles.toggleButton}
                aria-pressed={kind === value}
                onClick={() => setKind(value)}
                {...pointerFocusProps}
              >
                {KIND_LABEL[value]}
              </button>
            ))}
          </div>
          <span className={styles.unit}>(건)</span>
        </div>
        <dl className={styles.compareBox}>
          <dt className={styles.compareLabel}>오늘</dt>
          <dd className={compareValueClass(today)}>{formatCount(today)}건</dd>
          <dt className={styles.compareLabel}>어제</dt>
          <dd className={compareValueClass(yesterday)}>{formatCount(yesterday)}건</dd>
        </dl>
      </div>

      <ul className={styles.barChart} aria-label={`일별 ${KIND_LABEL[kind]} 건수`}>
        {movements.map((movement, index) => {
          const value = values[index]
          const isToday = index === todayIndex
          // 30일은 0이 길게 이어져 읽기 어려움 => 오늘과 1건 이상인 날만
          const isValueShown = isToday || !isCompact || (value > 0 && max <= COMPACT_VALUE_MAX)
          return (
            <li
              key={movement.date}
              className={styles.barItem}
              title={`${movement.date} ${value}건`}
            >
              {isValueShown && (
                <span
                  className={
                    isToday ? `${styles.barValue} ${styles.barValueToday}` : styles.barValue
                  }
                >
                  {formatCount(value)}
                </span>
              )}
              <span
                className={isToday ? `${styles.bar} ${styles.barToday}` : styles.bar}
                // 0건도 바닥에 얇게 보이게 최소 2px
                style={{ height: `max(${(value / max) * 100}%, 2px)` }}
              />
            </li>
          )
        })}
      </ul>
      <ol className={styles.barLabels} aria-hidden>
        {movements.map((movement) => (
          <li key={movement.date} className={styles.barLabel}>
            {formatChartDate(movement.date, isCompact)}
          </li>
        ))}
      </ol>
    </>
  )
}
