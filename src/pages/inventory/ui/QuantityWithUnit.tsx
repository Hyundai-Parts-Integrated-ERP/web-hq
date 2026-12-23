import type { ReactNode } from 'react'
import * as styles from './QuantityWithUnit.css'

type Props = {
  children: ReactNode // 숫자 (색, 부호는 쓰는 곳에서 정함)
  unit: string | null // 부품 정보가 없으면 null => 빈 칸
}

// 재고 표의 수량 칸: 숫자 옆에 작은 회색 단위
export default function QuantityWithUnit({ children, unit }: Props) {
  return (
    <span className={styles.quantityCell}>
      {children}
      <span className={styles.unit}>{unit}</span>
    </span>
  )
}
