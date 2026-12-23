// 모달, 서랍을 닫고 연 곳(누른 버튼 등)으로 포커스를 돌려줄 때 테두리 여부를 정함
// 마우스로 연 곳은 Esc로 닫아도 테두리 없이, 키보드로 연 곳은 테두리 그대로
// => Esc는 키보드 입력이라 브라우저가 테두리(:focus-visible)를 그려서 마우스 사용자에게 파란 상자가 남던 문제
const openedByKeyboard = new WeakMap<HTMLElement, boolean>()

// 열기 직전 포커스 위치를 기억할 때 함께 호출 (그때 테두리가 보였으면 키보드로 연 것)
export function rememberFocusSource(element: HTMLElement) {
  openedByKeyboard.set(element, element.matches(':focus-visible'))
}

export function returnFocus(element: HTMLElement | null | undefined) {
  if (!element) return
  const isKeyboard = openedByKeyboard.get(element) ?? true // 모르면 테두리를 보여 주는 쪽 (키보드 사용자 보호)
  element.focus({ focusVisible: isKeyboard })
}
