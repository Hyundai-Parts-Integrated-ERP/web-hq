// 내 활동 (server-user GET /me/activities, 최신 5건)
// PO = 구매 주문 (본사만), SO = 지점 발주
export type OrderType = 'PO' | 'SO'

export type Activity = {
  orderType: OrderType
  orderNumber: string
  // PO: CREATED, MODIFIED, CONFIRMED, RECEIVED, CANCELED
  // SO: REQUESTED, APPROVED, REJECTED, CANCELED, RECEIVED
  action: string
  occurredAt: string
}

// 조회에 실패한 서비스가 있어도 나머지 활동은 옴 (값: procurement, sales)
export type MyActivitiesResponse = {
  activities: Activity[]
  unavailableServices: string[]
}
