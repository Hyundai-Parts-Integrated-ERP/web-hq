// 최근 활동 한 줄 (백엔드 API가 아직 없어서 제안한 형식, 확정되면 맞춰 수정)
// LOGIN = 로그인, STOCK_ADJUST = 재고 조정, STOCK_TRANSFER = 재고 이동, VIEW = 조회
export type ActivityType = 'LOGIN' | 'STOCK_ADJUST' | 'STOCK_TRANSFER' | 'VIEW'

export type Activity = {
  id: number
  type: ActivityType
  occurredAt: string
  /** 예: 서울 1창고 · Chrome / macOS, 엔진오일 필터 */
  description: string
  /** 보조 정보. 예: HMC-EN-00214 · -12 */
  detail: string | null
}
