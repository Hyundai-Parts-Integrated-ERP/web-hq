import type { FocusEvent, PointerEvent } from 'react'

// 마우스로 누른 탭에 표시를 남겨, 이후 Esc 등 키를 눌러도 테두리(:focus-visible)를 그리지 않게 함
// CSS에서 '&:focus-visible:not([data-pointer-focus])'로 씀. 포커스가 떠나면 표시를 지움
// => 방향키, Tab으로 옮겨 간 탭은 표시가 없어 테두리 그대로 (키보드 사용자용)
// (포커스를 빼는 방식은 Radix 탭의 방향키 이동이 깨져서 쓰지 않음)
export const POINTER_FOCUS_ATTRIBUTE = 'data-pointer-focus'

export const pointerFocusProps = {
  onPointerDown: (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.setAttribute(POINTER_FOCUS_ATTRIBUTE, '')
  },
  onBlur: (event: FocusEvent<HTMLElement>) => {
    event.currentTarget.removeAttribute(POINTER_FOCUS_ATTRIBUTE)
  },
}
