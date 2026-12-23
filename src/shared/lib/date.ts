import dayjs from 'dayjs'

const DATE_FORMAT = 'YYYY-MM-DD'
const DATE_TIME_FORMAT = 'YYYY-MM-DD HH:mm'
const TIME_FORMAT = 'HH:mm'
const EMPTY_TEXT = '-'

// 서버 날짜 문자열을 화면 형식으로
export function formatDate(value: string | null) {
  return value ? dayjs(value).format(DATE_FORMAT) : EMPTY_TEXT
}

export function formatDateTime(value: string | null) {
  return value ? dayjs(value).format(DATE_TIME_FORMAT) : EMPTY_TEXT
}

// 시각만 (날짜와 따로 보여 줄 때, 예: 처리 이력의 날짜 옆 작은 회색 시각)
export function formatTime(value: string | null) {
  return value ? dayjs(value).format(TIME_FORMAT) : EMPTY_TEXT
}
