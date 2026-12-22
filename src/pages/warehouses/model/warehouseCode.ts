import type { WarehouseType } from './types'

// 창고 코드 형식: 유형 접두어 + 세 자리 번호 (WH-HQ-001 권역 창고, WH-BR-001 지점)
export const CODE_PREFIX: Record<WarehouseType, string> = {
  HQ: 'WH-HQ-',
  BRANCH: 'WH-BR-',
}
export const CODE_PATTERN = /^WH-(HQ|BR)-\d{3}$/
const CODE_NUMBER_LENGTH = 3

// 유형별 다음 번호: 같은 접두어 코드 중 가장 큰 번호 + 1 (비활성 창고 번호도 건너뜀)
// 번호가 숫자가 아닌 예전 코드는 셈에서 뺌 => 서버가 코드 중복을 한 번 더 막음
export function getNextWarehouseCode(type: WarehouseType, codes: string[]) {
  const prefix = CODE_PREFIX[type]
  const lastNumber = codes
    .filter((code) => code.toUpperCase().startsWith(prefix))
    .map((code) => Number(code.slice(prefix.length)))
    .filter(Number.isInteger)
    .reduce((max, number) => Math.max(max, number), 0)
  return `${prefix}${String(lastNumber + 1).padStart(CODE_NUMBER_LENGTH, '0')}`
}
