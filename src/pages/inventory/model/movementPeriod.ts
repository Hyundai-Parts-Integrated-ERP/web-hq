import dayjs from 'dayjs'
import { MOVEMENT_MAX_RANGE_DAYS } from './constants'

const DATE_FORMAT = 'YYYY-MM-DD'
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export const today = () => dayjs().format(DATE_FORMAT)

// 빠른 기간: 오늘을 끝으로 7일, 30일, 6개월 (기획: 기본 최근 30일, 6개월 이력 즉시 조회)
export const MOVEMENT_PERIODS = [
  { value: '7d', label: '최근 7일', from: () => dayjs().subtract(7, 'day') },
  { value: '30d', label: '최근 30일', from: () => dayjs().subtract(30, 'day') },
  { value: '6m', label: '6개월', from: () => dayjs().subtract(6, 'month') },
] as const

export type MovementPeriod = (typeof MOVEMENT_PERIODS)[number]['value']

export const getPeriodRange = (period: MovementPeriod) => {
  const found = MOVEMENT_PERIODS.find((item) => item.value === period) ?? MOVEMENT_PERIODS[1]
  return { from: found.from().format(DATE_FORMAT), to: today() }
}

// 지금 기간이 빠른 기간 중 하나와 같으면 그 값 (탭 강조), 직접 고른 기간이면 undefined
export function findPeriod(from: string, to: string) {
  if (to !== today()) return undefined
  return MOVEMENT_PERIODS.find((item) => item.from().format(DATE_FORMAT) === from)?.value
}

// 주소의 날짜: YYYY-MM-DD이고 실제로 있는 날짜만 (2026-02-30 같은 값은 버림)
export function toDate(value: string | null) {
  if (!value || !DATE_PATTERN.test(value)) return undefined
  const date = dayjs(value)
  return date.isValid() && date.format(DATE_FORMAT) === value ? value : undefined
}

export const isReversedRange = (from: string, to: string) => dayjs(from).isAfter(dayjs(to))

// 365일을 넘으면 시작일을 종료일 기준 365일 전으로 당김 (기획: 자동 보정)
export function clampRange(from: string, to: string) {
  const earliest = dayjs(to).subtract(MOVEMENT_MAX_RANGE_DAYS, 'day')
  return dayjs(from).isBefore(earliest)
    ? { from: earliest.format(DATE_FORMAT), isClamped: true }
    : { from, isClamped: false }
}
