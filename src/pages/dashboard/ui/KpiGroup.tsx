import { formatAmount, formatCount } from '../model/format'
import * as styles from './DashboardPage.css'

export type KpiRow = {
  label: string
  value: number
  isAlert?: boolean // 1건 이상이면 코랄 (지연, 재고 부족·없음)
  isPlain?: boolean // 처리할 일이 아닌 숫자 => 늘 회색
  unit?: string // 기본 "건", 재고는 부품 수라 "개" (지점)
  isAmount?: boolean // 금액 => ₩ 표기, 단위 없음 (지점 공급가액)
}

type Props = {
  title: string
  rows: KpiRow[] | null // null: 그 서비스 조회 실패 => "불러오지 못했습니다" (0건과 구분)
  onOpen?: () => void // 있으면 제목을 눌러 해당 목록으로
}

// 0이면 회색, 처리할 게 있으면 남색(사이드바 색), 경고 항목은 코랄
function valueClass({ value, isAlert, isPlain }: KpiRow) {
  if (value === 0 || isPlain) return styles.kpiValue
  return `${styles.kpiValue} ${isAlert ? styles.kpiValueAlert : styles.kpiValueActive}`
}

// 요약 한 묶음: 제목(> 표시) + "이름 … N건" 줄들 (본사, 지점 대시보드가 같이 씀)
export function KpiGroup({ title, rows, onOpen }: Props) {
  return (
    <div className={styles.kpiCard}>
      {onOpen ? (
        <button type="button" className={styles.kpiTitle} onClick={onOpen}>
          {title}
          <span className={styles.kpiArrow} aria-hidden>
            ›
          </span>
        </button>
      ) : (
        <span className={styles.kpiTitle}>{title}</span>
      )}
      {rows ? (
        <dl className={styles.kpiRows}>
          {rows.map((row) => (
            <div key={row.label} className={styles.kpiRow}>
              <dt className={styles.kpiLabel}>{row.label}</dt>
              <dd className={valueClass(row)}>
                {row.isAmount ? (
                  <span className={styles.kpiNumber}>{formatAmount(row.value)}</span>
                ) : (
                  <>
                    <span className={styles.kpiNumber}>{formatCount(row.value)}</span>
                    {row.unit ?? '건'}
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className={styles.kpiMessage}>불러오지 못했습니다.</p>
      )}
    </div>
  )
}
