import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router'

const SEARCH_DELAY_MS = 300

// 목록 검색창 (사용자, 부품): 글자는 바로 보이고, 검색은 입력이 멈춘 뒤 실행
// urlKeyword: 주소에 있는 검색어, onSearch: 검색어를 주소에 반영
export function useSearchKeyword(urlKeyword: string, onSearch: (keyword: string) => void) {
  const [keyword, setKeyword] = useState(urlKeyword)
  const timeRef = useRef<number | undefined>(undefined)

  // 뒤로 앞으로 가기(POP)를 하면 검색어가 같은 기록끼리 이동해도 입력창을 주소에 맞춤
  // => 입력창 값이 바뀌므로 남아 있던 검색 예약도 아래 검사에서 버려짐
  const { key: locationKey } = useLocation()
  const navigationType = useNavigationType()
  const [prevLocationKey, setPrevLocationKey] = useState(locationKey)
  const isHistoryMove = locationKey !== prevLocationKey && navigationType === 'POP'
  if (locationKey !== prevLocationKey) setPrevLocationKey(locationKey)

  // 그 밖의 방법으로 주소의 검색어가 바뀌어도 입력창을 맞춤 (메뉴 다시 누르기 등)
  // 직접 입력해서 바뀐 경우(앞뒤 공백만 다름)는 입력 중인 글자를 그대로 둠
  const [prevUrlKeyword, setPrevUrlKeyword] = useState(urlKeyword)
  const isUrlKeywordChanged = urlKeyword !== prevUrlKeyword
  if (isUrlKeywordChanged) setPrevUrlKeyword(urlKeyword)
  if ((isHistoryMove || isUrlKeywordChanged) && urlKeyword !== keyword.trim()) {
    setKeyword(urlKeyword)
  }

  // 검색 예약이 실행될 때 쓸 최신 값
  // => 예약한 뒤 고른 필터를 되돌리지 않고, 입력창이 바뀌었으면(뒤로 가기 등) 예약을 버림
  const latestRef = useRef({ onSearch, urlKeyword, keyword })
  useEffect(() => {
    latestRef.current = { onSearch, urlKeyword, keyword }
  })

  // 화면을 떠날 때 남은 검색 예약 취소
  useEffect(() => () => window.clearTimeout(timeRef.current), [])

  // 뒤로/앞으로 가기를 하면 남은 검색 예약 취소 => 돌아간 주소를 덮어쓰거나 앞으로 가기 기록을 지우지 않게
  useEffect(() => {
    if (navigationType === 'POP') window.clearTimeout(timeRef.current)
  }, [locationKey, navigationType])

  const changeKeyword = (value: string) => {
    setKeyword(value)
    window.clearTimeout(timeRef.current)
    timeRef.current = window.setTimeout(() => {
      const latest = latestRef.current
      if (value !== latest.keyword) return
      const nextKeyword = value.trim()
      // 앞뒤 공백만 바뀐 경우는 검색어가 같으므로 다시 검색하지 않음 (1페이지로 돌아가는 것 방지)
      if (nextKeyword === latest.urlKeyword) return
      latest.onSearch(nextKeyword)
    }, SEARCH_DELAY_MS)
  }

  // 초기화: 남은 검색 예약을 버리고 입력창을 비움
  const clearKeyword = () => {
    window.clearTimeout(timeRef.current)
    setKeyword('')
  }

  return { keyword, changeKeyword, clearKeyword }
}
