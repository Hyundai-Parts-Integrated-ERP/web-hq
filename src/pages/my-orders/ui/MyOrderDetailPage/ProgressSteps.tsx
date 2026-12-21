import type { SalesOrderStatus } from '../../model/types'
import * as styles from './MyOrderDetailPage.css'

type StepState = 'done' | 'current' | 'stopped' | 'todo'
type Step = { label: string; state: StepState }

// 단계에서 있었던 일: 처리일, 처리자, 내용 (없으면 null, 빈 배열)
export type StepRecord = { at: string | null; by: string | null; details: string[] }

const CHECK_SIZE_PX = 14

// 상태 => 단계 3개 (서버 5단계 기준, 출고 단계 없음)
// 지금 기다리는 단계가 current => 승인 대기: 승인, 도착 대기: 입고 확인, 입고 완료: 모두 지남
// 거절, 취소: 두 번째 단계에서 멈춤
function toSteps(status: SalesOrderStatus): Step[] {
  if (status === 'REJECTED' || status === 'CANCELED') {
    return [
      { label: '요청', state: 'done' },
      { label: status === 'REJECTED' ? '거절' : '취소', state: 'stopped' },
    ]
  }
  const currentIndex = { REQUESTED: 1, APPROVED: 2, RECEIVED: 3 }[status]
  return ['요청', '승인', '입고 확인'].map((label, index) => ({
    label,
    state: toStepState(index, currentIndex),
  }))
}

function toStepState(index: number, currentIndex: number): StepState {
  if (index < currentIndex) return 'done'
  if (index === currentIndex) return 'current'
  return 'todo'
}

// 지난 단계 표시: 연파랑 원 안의 파란 체크 (글자색을 따라감)
function CheckMark() {
  return (
    <svg width={CHECK_SIZE_PX} height={CHECK_SIZE_PX} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M3.5 8.25L6.5 11.25L12.5 5.25"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// 진행 단계 (SO-02, 세로): 지난 단계는 체크, 지금 단계는 파란 링 + 파란 굵은 글자, 남은 단계는 회색 번호
// 단계 이름 아래에 처리일 · 처리자, 그 아래 내용 (덜 받은 수량, 사유, 메모)
export default function ProgressSteps({
  status,
  history,
}: {
  status: SalesOrderStatus
  history: Record<string, StepRecord>
}) {
  const steps = toSteps(status)
  return (
    <ol className={styles.steps} aria-label="진행 단계">
      {steps.map((step, index) => {
        const record = history[step.label]
        const meta = [record?.at, record?.by].filter(Boolean).join(' · ')
        return (
          <li
            key={step.label}
            className={styles.step}
            data-state={step.state}
            aria-current={step.state === 'current' ? 'step' : undefined}
          >
            <span className={styles.stepDot}>
              {step.state === 'done' ? <CheckMark /> : step.state !== 'current' && index + 1}
            </span>
            <div className={styles.stepBody}>
              <span className={styles.stepLabel}>{step.label}</span>
              {meta && <span className={styles.stepMeta}>{meta}</span>}
              {record && record.details.length > 0 && (
                <p className={styles.stepDetail}>{record.details.join('\n')}</p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
