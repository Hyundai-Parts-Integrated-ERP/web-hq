import type { FormEvent } from 'react'

// 숫자 칸의 onInput: 숫자 말고는 입력되지 않게 (붙여 넣은 글자도 숫자만 남김)
// inputMode="numeric"은 모바일 키패드만 바꿈 => PC 키보드 글자는 여기서 지움
export const keepDigitsOnly = (event: FormEvent<HTMLInputElement>) => {
  event.currentTarget.value = event.currentTarget.value.replace(/\D/g, '')
}
