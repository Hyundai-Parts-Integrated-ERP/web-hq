import { colors } from '@/shared/styles/tokens.css'
import { formatCount } from '../model/format'
import * as styles from './DashboardPage.css'

const SIZE = 160
const STROKE = 22
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const PERCENT = 100

export type DonutItem = { key: string; label: string; value: number; color: string }

// 상태별 건수 도넛 + 왼쪽 범례 "승인 대기 (30.0%, 3건)" (참고 디자인의 판매유형 카드)
// 0건뿐이면 회색 원만, 재고처럼 건이 아닌 수는 unit, totalLabel로 바꿈
type Props = { items: DonutItem[]; unit?: string; totalLabel?: string }

export default function StatusDonut({ items, unit = '건', totalLabel = '전체 건수' }: Props) {
  const total = items.reduce((sum, item) => sum + item.value, 0)
  // 앞 조각들이 차지한 길이만큼 밀어서 그림 (12시 방향부터 시계 방향)
  const segments = items.reduce<{ item: DonutItem; length: number; offset: number }[]>(
    (list, item) => {
      const previous = list.at(-1)
      const offset = previous ? previous.offset + previous.length : 0
      const length = total > 0 ? (item.value / total) * CIRCUMFERENCE : 0
      return [...list, { item, length, offset }]
    },
    [],
  )

  return (
    <div className={styles.donutBody}>
      <ul className={styles.legend}>
        {items.map((item) => (
          <li key={item.key} className={styles.legendItem}>
            <span className={styles.legendMark} style={{ backgroundColor: item.color }} />
            {item.label}
            <span className={styles.legendDetail}>
              ({total > 0 ? ((item.value / total) * PERCENT).toFixed(1) : '0.0'}%,{' '}
              {formatCount(item.value)}
              {unit})
            </span>
          </li>
        ))}
      </ul>
      <div className={styles.donut}>
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden>
          <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              strokeWidth={STROKE}
              style={{ stroke: colors.gray200 }} // 빈 원 (0건이면 이것만 보임)
            />
            {segments
              .filter((segment) => segment.length > 0)
              .map(({ item, length, offset }) => (
                <circle
                  key={item.key}
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  r={RADIUS}
                  fill="none"
                  strokeWidth={STROKE}
                  strokeDasharray={`${length} ${CIRCUMFERENCE - length}`}
                  strokeDashoffset={-offset}
                  style={{ stroke: item.color }}
                />
              ))}
          </g>
        </svg>
        <div className={styles.donutCenter}>
          <span className={styles.donutTotal}>{formatCount(total)}</span>
          <span className={styles.donutTotalLabel}>{totalLabel}</span>
        </div>
      </div>
    </div>
  )
}
