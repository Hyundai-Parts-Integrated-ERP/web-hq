// 부품 추가 모달, 상세 서랍이 같이 쓰는 입력 칸 연결 방법
import type { ChangeEvent, FocusEvent } from 'react'
import type { FieldPath, FieldValues, UseFormReturn } from 'react-hook-form'
import { toNumberText } from '../model/format'
import { CATEGORY_OPTIONS, UNIT_OPTIONS } from '../model/constants'

export const CATEGORY_SELECT_OPTIONS = CATEGORY_OPTIONS.map((category) => ({
  value: category,
  label: category,
}))

export const UNIT_SELECT_OPTIONS = UNIT_OPTIONS.map((unit) => ({ value: unit, label: unit }))

type TextFieldOptions = {
  isNumber?: boolean // 단가, 안전재고: 숫자만 남기고 세 자리마다 쉼표
}

// 글자 입력 칸 연결 (사용자 추가 모달과 같은 검사 시점)
// - 값을 넣고 칸을 떠나면 바로 검사, 빈 칸은 저장할 때 검사
// - 오류가 난 칸은 입력할 때마다 다시 검사 => 고치는 즉시 오류가 사라짐
export function registerTextField<T extends FieldValues>(
  form: UseFormReturn<T>,
  name: FieldPath<T>,
  { isNumber = false }: TextFieldOptions = {},
) {
  const { register, trigger, getFieldState } = form
  const registered = register(name, {
    onBlur: (event: FocusEvent<HTMLInputElement>) => {
      if (event.target.value.trim()) void trigger(name)
    },
    onChange: () => {
      if (getFieldState(name).error) void trigger(name)
    },
  })
  if (!isNumber) return registered

  // 입력하는 즉시 "42000" => "42,000"으로 바꿔서 보여줌 (폼에도 바꾼 글자가 들어감)
  return {
    ...registered,
    inputMode: 'numeric' as const,
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      event.target.value = toNumberText(event.target.value)
      return registered.onChange(event)
    },
  }
}
