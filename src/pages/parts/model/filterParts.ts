// 목록 API에 검색, 필터가 없음 => 받은 전체 부품을 화면에서 거르고, 정렬하고, 페이지로 나눔
// 백엔드가 keyword, category, active를 지원하면 이 계산을 서버로 넘기고 이 파일은 지움
import { parseSort, type PartSortField } from './sort'
import type { Part, PartSearchParams } from './types'

function matchesKeyword(part: Part, keyword: string) {
  const lower = keyword.toLowerCase()
  return part.name.toLowerCase().includes(lower) || part.sku.toLowerCase().includes(lower)
}

function matchesStatus(part: Part, status: PartSearchParams['status']) {
  if (status === 'ALL') return true
  return part.active === (status === 'ACTIVE')
}

// 숫자는 크기, 글자는 가나다순(한글 기준), 활성은 활성 먼저
function compareBy(field: PartSortField, a: Part, b: Part) {
  const left = a[field]
  const right = b[field]
  if (typeof left === 'number' && typeof right === 'number') return left - right
  if (typeof left === 'boolean' && typeof right === 'boolean') return Number(right) - Number(left)
  return String(left).localeCompare(String(right), 'ko')
}

export function filterParts(parts: Part[], params: PartSearchParams) {
  const keyword = params.keyword?.trim()
  const filtered = parts.filter(
    (part) =>
      (!keyword || matchesKeyword(part, keyword)) &&
      (!params.category || part.category === params.category) &&
      matchesStatus(part, params.status),
  )

  const sort = parseSort(params.sort)
  const sorted = sort
    ? [...filtered].sort((a, b) => {
        const sign = sort.direction === 'desc' ? -1 : 1
        // 값이 같으면 부품코드 순 => 페이지를 넘겨도 순서가 흔들리지 않음
        return sign * compareBy(sort.field, a, b) || a.sku.localeCompare(b.sku)
      })
    : filtered

  const start = params.page * params.size
  return {
    content: sorted.slice(start, start + params.size),
    filtered: sorted, // 내보내기: 페이지와 상관없이 조건에 맞는 전체
    totalElements: sorted.length,
    totalPages: Math.ceil(sorted.length / params.size),
  }
}
