import { useSetAtom } from 'jotai'
import { useCallback } from 'react'
import { type ToastItem, toastsAtom } from './toastAtom'

let nextId = 0 // 알림마다 다른 key => 같은 문구를 연달아 띄워도 새 알림으로 보임

// 저장, 등록처럼 끝난 뒤 화면이 닫히는 작업의 결과를 알림
// 화면 어디서든 호출 => AppLayout의 Toaster가 오른쪽 위에 그림
export function useToast() {
  const setToasts = useSetAtom(toastsAtom)

  const showToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      nextId += 1
      setToasts((prev) => [...prev, { ...toast, id: nextId }])
    },
    [setToasts],
  )

  return { showToast }
}
