import dayjs from 'dayjs'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

export const formatCount = (value: number) => value.toLocaleString()

// 금액: ₩1,680,000 (다른 화면과 같은 표기)
export const formatAmount = (value: number) => `₩${value.toLocaleString()}`

// 차트 아래 날짜: 7, 14일은 "18일(목)", 30일은 칸이 좁아 "18"
export const formatChartDate = (date: string, isCompact: boolean) => {
  const day = dayjs(date)
  return isCompact ? String(day.date()) : `${day.date()}일(${WEEKDAYS[day.day()]})`
}

// 기준 시각: "12-18 09:30 기준"
export const formatGeneratedAt = (value: string) => `${dayjs(value).format('MM-DD HH:mm')} 기준`
