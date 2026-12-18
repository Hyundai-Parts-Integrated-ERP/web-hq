import { useRef } from 'react'

// 중복 요청 방지 키 Idempotency-Key (재고 조정, 구매 주문 작성에서 서버 필수, UUID)
// - 같은 내용을 다시 보내면 같은 키 => 응답을 못 받고 다시 눌러도 한 번만 처리됨
// - 내용을 고쳐서 보내면 새 키 => 같은 키에 다른 내용을 보내면 서버가 409로 막음
// - 보낸 내용마다 키를 기억함 => A, B를 보낸 뒤 A를 다시 보내도 A의 처음 키를 씀
// 화면(모달, 작성 페이지)이 닫히면 함께 사라짐 => 다음 요청은 새 키
export function useIdempotencyKey() {
  const keysRef = useRef(new Map<string, string>())

  return (request: unknown) => {
    const body = JSON.stringify(request)
    const saved = keysRef.current.get(body)
    if (saved) return saved
    const key = crypto.randomUUID()
    keysRef.current.set(body, key)
    return key
  }
}
