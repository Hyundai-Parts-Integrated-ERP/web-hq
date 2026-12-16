import { atom } from 'jotai'

// 화면에 띄울 알림 한 개
export type ToastItem = {
  id: number
  title: string // 한 줄 결과 (예: 부품 등록을 마쳤습니다.)
  description?: string // 대상 (예: BRK-PAD-FR-002)
}

// 떠 있는 알림 목록 => Toaster가 그리고, useToast로 추가
export const toastsAtom = atom<ToastItem[]>([])
