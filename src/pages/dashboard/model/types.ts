// 조회에 실패한 서비스 이름: 서버가 대소문자를 섞어 보냄 (inventory, SALES 등) => isUnavailable로 비교
export type ServiceName = string

// 상단 KPI (서버 DashboardSummaryResponse): 재고, 구매는 다른 서비스 값이라 실패하면 null
export type DashboardSummary = {
  inventory: {
    totalSku: number
    lowStockCount: number // 부족이 하나라도 있는 고유 SKU 수
    outOfStockCount: number
    adjustmentCountLast7Days: number
  } | null
  procurement: {
    inTransitCount: number // 확정됐고 아직 입고되지 않은 구매 주문
    delayedCount: number // 그중 도착 예정일이 지난 수
  } | null
  sales: {
    requestedCount: number // 승인 대기 발주
    approvedCount: number // 입고 대기 발주
  }
  generatedAt: string
  unavailableServices: ServiceName[]
}

export type DailyMovement = { date: string; inbound: number; outbound: number }

export type SalesOrderStatus = 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'RECEIVED' | 'CANCELED'
export type PurchaseOrderStatus = 'DRAFT' | 'CONFIRMED' | 'RECEIVED' | 'CANCELED'

// 차트 (서버 DashboardChartsResponse): 하루치라도 실패하면 그 차트 전체가 null
export type DashboardCharts = {
  dailyMovements: DailyMovement[] | null
  salesOrderStatus: Record<SalesOrderStatus, number>
  purchaseOrderStatus: Record<PurchaseOrderStatus, number> | null
  unavailableServices: ServiceName[]
}

export type SalesOrderTodo = {
  soNumber: string
  toWarehouseCode: string
  branchName: string | null // 창고 조회에 실패하면 null => 코드로
  summary: string // "오일 필터 외 1건"
  date: string // 승인 대기는 요청일, 입고 대기는 승인일
}

export type DelayedTodo = {
  type: 'SALES_ORDER' | 'PURCHASE_ORDER'
  no: string // SO 번호 또는 PO 번호
  counterpart: string | null // 발주는 지점 이름, 구매 주문은 공급사 이름
  delayDays: number
}

// 할 일 3탭 (서버 DashboardTodosResponse): 탭마다 최대 7건
export type DashboardTodos = {
  approvalPending: SalesOrderTodo[] | null
  receiptPending: SalesOrderTodo[] | null
  delayed: DelayedTodo[] | null
  unavailableServices: ServiceName[]
}

// 지점 계정 운영 요약 (서버 BranchDashboardResponse)
export type BranchDashboard = {
  lowStockSkuCount: number | null // 재고 조회에 실패하면 null
  outOfStockSkuCount: number | null
  awaitingReceiptCount: number // 도착을 기다리는 승인 발주 (지금 값)
  receivedOrderCount: number // 기간 안에 도착 확인한 발주
  receivedSupplyAmount: number // 그 발주들의 공급가액 합계(원)
  asOf: string
  unavailableServices: ServiceName[]
}

// 지점 대시보드 아래 목록: 입고 확인할 발주 (서버 SalesOrderSummaryResponse 중 쓰는 값만)
export type BranchReceiptTodo = {
  soNumber: string
  name: string // 첫 줄 부품명
  lineCount: number
  desiredDate: string
  delayed: boolean
}

// 지점 대시보드 아래 목록: 부족한 재고 (서버 StockResponse 중 쓰는 값만)
export type BranchShortStock = {
  sku: string
  itemName: string | null
  unit: string | null
  currentQuantity: number
  safetyStock: number | null
  status: 'NORMAL' | 'LOW' | 'OUT'
}

// 지점 발주 상태별 건수 (서버 /sales-orders/summary 중 도넛에 쓰는 값)
export type BranchOrderCounts = {
  requestedCount: number
  approvedCount: number
  receivedCount: number
  rejectedCount: number
  canceledCount: number
}

// 월별 입고 실적 (지점 요약을 달마다 기간을 넣어 부른 값)
export type BranchMonthlyReceipt = {
  month: string // YYYY-MM
  receivedOrderCount: number
  receivedSupplyAmount: number
}

// 재고 상태별 부품 수 (재고 목록 전체 개수)
export type BranchStockStatusCounts = { NORMAL: number; LOW: number; OUT: number }
