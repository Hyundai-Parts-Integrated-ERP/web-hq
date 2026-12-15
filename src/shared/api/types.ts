// 백엔드 PageResponse와 같은 형식 => page는 0부터 시작
export type PageResponse<T> = {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}
