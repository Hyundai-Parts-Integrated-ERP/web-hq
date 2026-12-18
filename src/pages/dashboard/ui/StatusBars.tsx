import { formatCount } from '../model/format'
import * as styles from './DashboardPage.css'

const MAX_BAR_HEIGHT_PX = 140

export type StatusBarItem = { key: string; label: string; value: number; color: string }

// 상태별 건수 막대: 상태마다 배지와 같은 색, 위에 값, 아래 이름 (참고 디자인의 등급별 막대 카드)
export default function StatusBars({ items }: { items: StatusBarItem[] }) {
  const max = Math.max(...items.map((item) => item.value), 1)
  return (
    <ul className={styles.statusBars}>
      {items.map((item) => (
        <li key={item.key} className={styles.statusBarItem}>
          <span className={styles.statusBarValue}>{formatCount(item.value)}건</span>
          <span
            className={styles.statusBar}
            style={{
              height: Math.max((item.value / max) * MAX_BAR_HEIGHT_PX, 2), // 0건도 바닥에 얇게
              backgroundColor: item.color,
            }}
          />
          <span className={styles.statusBarLabel}>{item.label}</span>
        </li>
      ))}
    </ul>
  )
}
