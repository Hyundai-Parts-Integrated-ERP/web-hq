import { colors } from '@/shared/styles/tokens.css'
import { formatCount } from '../model/format'
import * as styles from './DashboardPage.css'

const SIZE = 160
const STROKE = 22
const CENTER = SIZE / 2
const RADIUS = (SIZE - STROKE) / 2
const FULL_TURN = 2 * Math.PI
const PERCENT = 100

// 12시 방향에서 시계 방향으로 angle만큼 간 원 위의 점
function pointAt(angle: number) {
  return `${CENTER + RADIUS * Math.sin(angle)} ${CENTER - RADIUS * Math.cos(angle)}`
}

// 조각 하나를 호(arc)로 그림
// => 원 전체에 점선(dasharray)을 밀어 그리면 마지막 조각이 12시 시작점에서 끝나 이음매가 계단처럼 깨졌음
function getArcPath(start: number, end: number) {
  const largeArc = end - start > Math.PI ? 1 : 0
  return `M ${pointAt(start)} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${pointAt(end)}`
}

export type DonutItem = { key: string; label: string; value: number; color: string }

// 상태별 건수 도넛 + 왼쪽 범례 "승인 대기 (30.0%, 3건)" (참고 디자인의 판매유형 카드)
// 0건뿐이면 회색 원만, 재고처럼 건이 아닌 수는 unit, totalLabel로 바꿈
type Props = { items: DonutItem[]; unit?: string; totalLabel?: string }

export default function StatusDonut({ items, unit = '건', totalLabel = '전체 건수' }: Props) {
  const total = items.reduce((sum, item) => sum + item.value, 0)
  // 앞 조각들이 끝난 각도부터 이어서 그림 (12시 방향부터 시계 방향)
  const segments = items.reduce<{ item: DonutItem; start: number; end: number }[]>((list, item) => {
    const start = list.at(-1)?.end ?? 0
    const end = start + (total > 0 ? (item.value / total) * FULL_TURN : 0)
    return [...list, { item, start, end }]
  }, [])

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
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE}
            style={{ stroke: colors.gray200 }} // 빈 원 (0건이면 이것만 보임)
          />
          {segments
            .filter(({ start, end }) => end > start)
            .map(({ item, start, end }) =>
              // 한 상태가 전부면 호로는 닫힌 원을 그릴 수 없어 원으로 그림
              end - start >= FULL_TURN ? (
                <circle
                  key={item.key}
                  cx={CENTER}
                  cy={CENTER}
                  r={RADIUS}
                  fill="none"
                  strokeWidth={STROKE}
                  style={{ stroke: item.color }}
                />
              ) : (
                <path
                  key={item.key}
                  d={getArcPath(start, end)}
                  fill="none"
                  strokeWidth={STROKE}
                  style={{ stroke: item.color }}
                />
              ),
            )}
        </svg>
        <div className={styles.donutCenter}>
          <span className={styles.donutTotal}>{formatCount(total)}</span>
          <span className={styles.donutTotalLabel}>{totalLabel}</span>
        </div>
      </div>
    </div>
  )
}
