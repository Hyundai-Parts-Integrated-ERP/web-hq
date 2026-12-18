import { RadioGroup } from 'radix-ui'
import type { RoleOption } from '../../model/selectOptions'
import * as styles from './AddUserModal.css'

// 소속을 고르기 전에 보여 줄 빈 카드 (소속마다 매니저, 직원 두 역할)
const PLACEHOLDER_LABELS = ['매니저', '직원']

type Props = {
  id: string
  labelledBy: string // 화면의 "역할" 글자를 이름으로 읽게
  value: string | undefined
  onChange: (role: string) => void
  options: RoleOption[] // 고른 소속에서 가능한 역할 (소속 전에는 빈 목록)
  isInvalid: boolean
  describedBy?: string // 오류 문구 id
}

// 역할: 고르는 카드 (드롭다운 대신 한눈에 비교, 고른 카드만 연한 파랑 면 + 파란 테두리)
// 방향키로 옮기고 Space로 고르는 동작은 Radix RadioGroup이 처리
export default function RoleCards({
  id,
  labelledBy,
  value,
  onChange,
  options,
  isInvalid,
  describedBy,
}: Props) {
  const isEmpty = options.length === 0
  const items = isEmpty ? PLACEHOLDER_LABELS.map((label) => ({ value: label, label })) : options

  return (
    <RadioGroup.Root
      id={id}
      className={styles.roleCards}
      value={value ?? ''}
      onValueChange={onChange}
      disabled={isEmpty}
      aria-labelledby={labelledBy}
      aria-invalid={isInvalid}
      aria-describedby={describedBy}
      orientation="horizontal"
    >
      {items.map((item) => (
        <RadioGroup.Item key={item.value} value={item.value} className={styles.roleCard}>
          {item.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}
