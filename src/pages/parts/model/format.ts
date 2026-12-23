// 표: 88000 => ₩88,000
export const formatPrice = (price: number) => `₩${price.toLocaleString('ko-KR')}`

// 입력 칸: 숫자만 남기고 세 자리마다 쉼표 ("4200a0" => "42,000")
// 빈 칸은 그대로 빈 칸 => 지운 뒤 0이 들어가지 않게
export function toNumberText(value: string) {
  const digits = value.replace(/\D/g, '')
  return digits ? Number(digits).toLocaleString('ko-KR') : ''
}

// "42,000" => 42000
export const toNumber = (text: string) => Number(text.replaceAll(',', ''))
