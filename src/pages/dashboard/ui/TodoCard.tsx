import { useQuery } from '@tanstack/react-query'
import { Tabs as RadixTabs } from 'radix-ui'
import { useState } from 'react'
import { generatePath, useNavigate } from 'react-router'
import { ROUTES } from '@/shared/config'
import { pointerFocusProps } from '@/shared/lib'
import { dashboardTodosQueryOptions } from '../api/dashboardQuery'
import { isUnavailable } from '../model/service'
import type { DelayedTodo, SalesOrderTodo } from '../model/types'
import * as styles from './DashboardPage.css'

type TodoTab = 'approvalPending' | 'receiptPending' | 'delayed'

const TAB_LABEL: Record<TodoTab, string> = {
  approvalPending: '승인 대기',
  receiptPending: '입고 대기',
  delayed: '지연',
}
const TABS = Object.keys(TAB_LABEL) as TodoTab[]

const DELAY_TYPE_LABEL: Record<DelayedTodo['type'], string> = {
  SALES_ORDER: '지점 발주',
  PURCHASE_ORDER: '구매 주문',
}

// 할 일 3탭 (탭마다 최대 7건, 서버 기준): 줄을 누르면 그 발주, 구매 주문 상세로
export default function TodoCard() {
  const navigate = useNavigate()
  const { data, isPending, isError } = useQuery(dashboardTodosQueryOptions())
  const [tab, setTab] = useState<TodoTab>('approvalPending')

  const openSalesOrder = (soNumber: string) =>
    navigate(generatePath(ROUTES.branchOrderDetail, { soNumber }))
  const openDelayed = (todo: DelayedTodo) =>
    navigate(
      todo.type === 'SALES_ORDER'
        ? generatePath(ROUTES.branchOrderDetail, { soNumber: todo.no })
        : generatePath(ROUTES.purchaseOrderDetail, { poNumber: todo.no }),
    )

  return (
    <section className={styles.card}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>할 일</h2>
        <button
          type="button"
          className={styles.moreLink}
          onClick={() => navigate(ROUTES.branchOrders)}
        >
          더보기 ›
        </button>
      </div>
      <RadixTabs.Root value={tab} onValueChange={(value) => setTab(value as TodoTab)}>
        <RadixTabs.List className={styles.tabs} aria-label="할 일">
          {TABS.map((value) => (
            <RadixTabs.Trigger
              key={value}
              value={value}
              className={styles.tab}
              {...pointerFocusProps}
            >
              {TAB_LABEL[value]}
              <span className={styles.tabCount}>{data?.[value]?.length ?? ''}</span>
            </RadixTabs.Trigger>
          ))}
        </RadixTabs.List>
        {TABS.map((value) => (
          <RadixTabs.Content key={value} value={value}>
            {isPending && <p className={styles.message}>불러오는 중</p>}
            {isError && <p className={styles.message}>할 일을 불러오지 못했습니다.</p>}
            {data && value === 'delayed' && (
              <DelayedList
                todos={data.delayed}
                // 구매 주문 조회에 실패하면 서버가 지연 탭에 발주만 담음 => 안내
                isPartial={isUnavailable(data.unavailableServices, 'procurement')}
                onOpen={openDelayed}
              />
            )}
            {data && value !== 'delayed' && (
              <SalesOrderList todos={data[value]} onOpen={openSalesOrder} />
            )}
          </RadixTabs.Content>
        ))}
      </RadixTabs.Root>
    </section>
  )
}

// 승인 대기, 입고 대기: SO 번호 | 지점 | 품목 요약 | 기준일
function SalesOrderList({
  todos,
  onOpen,
}: {
  todos: SalesOrderTodo[] | null
  onOpen: (soNumber: string) => void
}) {
  if (!todos) return <p className={styles.message}>할 일을 불러오지 못했습니다.</p>
  if (todos.length === 0) return <p className={styles.message}>처리할 발주가 없습니다.</p>
  return (
    <ul className={styles.todoList}>
      {todos.map((todo) => (
        <li key={todo.soNumber}>
          <button type="button" className={styles.todoRow} onClick={() => onOpen(todo.soNumber)}>
            <span className={styles.todoNumber}>{todo.soNumber}</span>
            <span className={styles.todoMuted}>{todo.branchName ?? todo.toWarehouseCode}</span>
            <span className={styles.todoMuted}>{todo.summary}</span>
            <span className={styles.todoEnd}>{todo.date}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

// 지연: 종류 | 번호 | 지점·공급사 | 지난 일수 (코랄)
function DelayedList({
  todos,
  isPartial,
  onOpen,
}: {
  todos: DelayedTodo[] | null
  isPartial: boolean
  onOpen: (todo: DelayedTodo) => void
}) {
  if (!todos) return <p className={styles.message}>할 일을 불러오지 못했습니다.</p>
  return (
    <>
      {todos.length === 0 ? (
        <p className={styles.message}>지연된 건이 없습니다.</p>
      ) : (
        <ul className={styles.todoList}>
          {todos.map((todo) => (
            <li key={todo.no}>
              <button type="button" className={styles.todoRow} onClick={() => onOpen(todo)}>
                <span className={styles.todoMuted}>{DELAY_TYPE_LABEL[todo.type]}</span>
                <span className={styles.todoNumber}>{todo.no}</span>
                <span className={styles.todoMuted}>{todo.counterpart ?? '-'}</span>
                <span className={styles.todoDelay}>D+{todo.delayDays}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {isPartial && (
        <p className={styles.messageVariant.compact}>구매 주문 지연은 불러오지 못했습니다.</p>
      )}
    </>
  )
}
