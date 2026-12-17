// 공급사 추가, 수정 모달이 같이 쓰는 입력 칸 연결 (부품, 사용자 모달과 같은 검사 시점)
// - 값을 넣고 칸을 떠나면 바로 검사, 빈 칸은 저장할 때 검사
// - 오류가 난 칸은 입력할 때마다 다시 검사 => 고치는 즉시 오류가 사라짐
import type { FocusEvent } from 'react'
import type { FieldPath, FieldValues, UseFormReturn } from 'react-hook-form'

export function registerTextField<T extends FieldValues>(
  form: UseFormReturn<T>,
  name: FieldPath<T>,
) {
  const { register, trigger, getFieldState } = form
  return register(name, {
    onBlur: (event: FocusEvent<HTMLInputElement>) => {
      if (event.target.value.trim()) void trigger(name)
    },
    onChange: () => {
      if (getFieldState(name).error) void trigger(name)
    },
  })
}
