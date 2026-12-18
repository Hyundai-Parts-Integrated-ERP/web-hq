import { keyframes } from '@vanilla-extract/css'

// 모달, 서랍 열고 닫기 움직임 (Radix Dialog의 data-state=open/closed에 붙임)
// 열 때는 조금 길고 끝이 느리게, 닫을 때는 짧게 => 열 때 부드럽고 닫을 때 답답하지 않음
export const OPEN_MS = 200
export const CLOSE_MS = 150
export const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)'
export const EASE_IN = 'cubic-bezier(0.4, 0, 1, 1)'

const MODAL_START_SCALE = 0.96 // 아주 살짝 작게 시작 => 튀어나오는 느낌 없이 떠오름
const MODAL_START_OFFSET_PX = 8 // 살짝 아래에서 올라옴

export const fadeIn = keyframes({ from: { opacity: 0 }, to: { opacity: 1 } })
export const fadeOut = keyframes({ from: { opacity: 1 }, to: { opacity: 0 } })

// 모달은 가운데 정렬에 translate(-50%, -50%)를 쓰므로 움직임에도 같이 넣음
const modalHidden = {
  opacity: 0,
  transform: `translate(-50%, calc(-50% + ${MODAL_START_OFFSET_PX}px)) scale(${MODAL_START_SCALE})`,
}
const modalShown = { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' }
export const modalIn = keyframes({ from: modalHidden, to: modalShown })
export const modalOut = keyframes({ from: modalShown, to: modalHidden })

// 서랍: 오른쪽 밖에서 들어오고 오른쪽으로 나감
export const drawerIn = keyframes({
  from: { transform: 'translateX(100%)' },
  to: { transform: 'translateX(0)' },
})
export const drawerOut = keyframes({
  from: { transform: 'translateX(0)' },
  to: { transform: 'translateX(100%)' },
})

// 움직임 줄이기를 켠 사용자는 움직임 없이 바로 열고 닫음
export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

// data-state에 따라 열기, 닫기 움직임을 붙이는 selectors
export function openCloseSelectors(open: string, close: string) {
  return {
    '&[data-state="open"]': { animation: `${open} ${OPEN_MS}ms ${EASE_OUT}` },
    '&[data-state="closed"]': { animation: `${close} ${CLOSE_MS}ms ${EASE_IN} forwards` },
  }
}

// openCloseSelectors와 같은 [data-state] 선택자로 덮음
// => 클래스만 쓰면 .class[data-state]가 더 강해서 움직임이 꺼지지 않음
export const noMotion = {
  '@media': { [REDUCED_MOTION]: { selectors: { '&[data-state]': { animation: 'none' } } } },
}
