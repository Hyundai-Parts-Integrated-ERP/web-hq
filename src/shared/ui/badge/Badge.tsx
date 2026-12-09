import type { ReactNode } from 'react'
import * as styles from './Badge.css'

export type BadgeTone = 'primary' | 'success' | 'warning' | 'danger' | 'neutral'

type Props = {
  tone?: BadgeTone
  children: ReactNode
}

export default function Badge({ tone = 'primary', children }: Props) {
  return <span className={styles.badge[tone]}>{children}</span>
}
