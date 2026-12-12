import { useRef } from 'react'

// 드롭다운 메뉴(헤더 메뉴, 표 행 메뉴)가 닫힐 때 포커스 처리
// - 마우스로 열었으면 버튼에 포커스를 돌려주지 않음 (브라우저가 포커스 테두리를 그려서 선택된 것처럼 보이는 걸 막음)
// - 키보드로 열었으면 Radix 기본 동작대로 버튼에 포커스를 돌려줌 (키보드 사용자가 위치를 잃지 않게)
export function useMenuCloseFocus() {
  const isOpenedByPointer = useRef(false)

  return {
    triggerProps: {
      onPointerDown: () => {
        isOpenedByPointer.current = true
      },
      onKeyDown: () => {
        isOpenedByPointer.current = false
      },
    },
    onCloseAutoFocus: (event: Event) => {
      if (isOpenedByPointer.current) event.preventDefault()
    },
  }
}
