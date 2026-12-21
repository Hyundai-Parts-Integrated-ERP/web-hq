import { Fragment } from 'react'
import type { SalesOrderStatus } from '../../model/types'
import * as styles from './MyOrderDetailPage.css'

type StepState = 'done' | 'stopped' | 'todo'
type Step = { label: string; state: StepState }

// 상태 => 단계 3개 (서버 5단계 기준, 출고 단계 없음)
// 승인 대기 : 요청까지, 도착 대기: 승인까지 / 입고 완료: 모두 / 거절, 취소: 두 번째 단계에서 멈춤
function toSteps(status: SalesOrderStatus): Step[] {
  if (status === 'REJECTED' || status === 'CANCELED') {
    return [
      { label: '요청', state: 'done' },
      { label: status === 'REJECTED' ? '거절' : '취소', state: 'stopped' },
    ]
  }
  const reached = { REQUESTED: 1, APPROVED: 2, RECEIVED: 3 }[status]
  return ['요청', '승인', '입고 확인'].map((label, index) => ({
    label,
    state: index < reached ? 'done' : 'todo',
  }))
}

// 진행 단계 (SO-02): 지금 어디까지 왔는지 한 줄로
export default function ProgressSteps({ status }: { status: SalesOrderStatus }) {
  const steps = toSteps(status)
  return (
    <ol className={styles.steps} aria-label="진행 단계">
      {steps.map((step, index) => (
        <Fragment key={step.label}>
          {/* 단계 사이 선: 다음 단계가 지났으면 파랑 */}
          {index > 0 && (
            <span className={styles.stepLine} data-done={step.state === 'done'} aria-hidden />
          )}
          <li className={styles.step} data-state={step.state}>
            <span className={styles.stepDot}>{index + 1}</span>
            {step.label}
          </li>
        </Fragment>
      ))}
    </ol>
  )
}
