import dayjs from 'dayjs'
import { useState } from 'react'
import { pointerFocusProps } from '@/shared/lib'
import { formatAmount, formatCount } from '../model/format'
import type { BranchMonthlyReceipt } from '../model/types'
import * as styles from './DashboardPage.css'

type Kind = 'amount' | 'count'

const KIND_LABEL: Record<Kind, string> = { amount: '공급가액', count: '입고 건수' }
const KIND_UNIT: Record<Kind, string> = { amount: '(원)', count: '(건)' }

// 한 달 막대: 아직 못 받은 달은 data 없음 => 빈 자리만 (값 글자 없음)
export type MonthBar = { month: string; data: BranchMonthlyReceipt | undefined }

const valueOf = (receipt: BranchMonthlyReceipt | undefined, kind: Kind) => {
  if (!receipt) return 0
  return kind === 'amount' ? receipt.receivedSupplyAmount : receipt.receivedOrderCount
}

const formatValue = (value: number, kind: Kind) =>
  kind === 'amount' ? formatAmount(value) : `${formatCount(value)}건`

// 0은 연한 회색, 있으면 진하게
const compareValueClass = (value: number) =>
  value > 0 ? `${styles.compareValue} ${styles.compareValueFilled}` : styles.compareValue

// 월별 입고 막대 (본사 입출고 막대와 같은 모양): 이번 달 막대만 파랑, 막대 위에 값
// 공급가액 / 입고 건수 토글, 오른쪽 위에 이번 달 / 지난 달
// 달마다 따로 받음 => 온 달부터 막대가 올라감 (모두 기다리지 않음)
export default function MonthlyReceiptChart({ months }: { months: MonthBar[] }) {
  const [kind, setKind] = useState<Kind>('amount')
  const values = months.map((month) => valueOf(month.data, kind))
  const max = Math.max(...values, 1) // 모두 0이어도 나누기 0이 되지 않게
  const thisIndex = months.length - 1
  const thisMonth = values[thisIndex] ?? 0
  const lastMonth = values[thisIndex - 1] ?? 0

  return (
    <>
      <div className={styles.chartTop}>
        <div className={styles.chartTopLeft}>
          <div className={styles.toggle} role="group" aria-label="공급가액, 입고 건수 선택">
            {(['amount', 'count'] as const).map((value) => (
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
          <span className={styles.unit}>{KIND_UNIT[kind]}</span>
        </div>
        <dl className={styles.compareBox}>
          <dt className={styles.compareLabel}>이번 달</dt>
          <dd className={compareValueClass(thisMonth)}>
            {months[thisIndex]?.data ? formatValue(thisMonth, kind) : '-'}
          </dd>
          <dt className={styles.compareLabel}>지난 달</dt>
          <dd className={compareValueClass(lastMonth)}>
            {months[thisIndex - 1]?.data ? formatValue(lastMonth, kind) : '-'}
          </dd>
        </dl>
      </div>

      <ul className={styles.barChart} aria-label={`월별 ${KIND_LABEL[kind]}`}>
        {months.map((month, index) => {
          const value = values[index]
          const isThisMonth = index === thisIndex
          return (
            <li
              key={month.month}
              className={styles.barItem}
              title={month.data ? `${month.month} ${formatValue(value, kind)}` : month.month}
            >
              {month.data && (
                <span
                  className={
                    isThisMonth ? `${styles.barValue} ${styles.barValueToday}` : styles.barValue
                  }
                >
                  {formatValue(value, kind)}
                </span>
              )}
              <span
                className={isThisMonth ? `${styles.bar} ${styles.barToday}` : styles.bar}
                // 0도 바닥에 얇게 보이게 최소 2px
                style={{ height: `max(${(value / max) * 100}%, 2px)` }}
              />
            </li>
          )
        })}
      </ul>
      <ol className={styles.barLabels} aria-hidden>
        {months.map((month) => (
          <li key={month.month} className={styles.barLabel}>
            {dayjs(`${month.month}-01`).format('M월')}
          </li>
        ))}
      </ol>
    </>
  )
}
