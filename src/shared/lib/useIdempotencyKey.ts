import { useRef } from 'react'

// 중복 요청 방지 키 Idempotency-Key (재고 조정, 구매 주문 작성에서 서버 필수, UUID)
// - 같은 내용을 다시 보내면 같은 키 => 응답을 못 받고 다시 눌러도 한 번만 처리됨
// - 내용을 고쳐서 보내면 새 키 => 같은 키에 다른 내용을 보내면 서버가 409로 막음
// 화면(모달, 작성 페이지)이 닫히면 함께 사라짐 => 다음 요청은 새 키
export function useIdempotencyKey() {
  const lastRef = useRef<{ body: string; key: string } | null>(null)

  return (request: unknown) => {
    const body = JSON.stringify(request)
    if (lastRef.current?.body !== body) {
      lastRef.current = { body, key: crypto.randomUUID() }
    }
    return lastRef.current.key
  }
}
