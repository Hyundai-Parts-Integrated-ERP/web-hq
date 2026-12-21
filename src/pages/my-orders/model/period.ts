import dayjs from 'dayjs'
import { DEFAULT_PERIOD_DAYS, MAX_PERIOD_DAYS } from './constants'

const DATE_FORMAT = 'YYYY-MM-DD'
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export const today = () => dayjs().format(DATE_FORMAT)

// 기간을 안 고르면 오늘까지 최근 90일 (서버 기본과 같음)
export const defaultFrom = () => dayjs().subtract(DEFAULT_PERIOD_DAYS, 'day').format(DATE_FORMAT)

// 주소의 날짜: YYYY-MM-DD이고 실제로 있는 날짜만 (2026-02-30 같은 값은 버림)
export function toDate(value: string | null) {
  if (!value || !DATE_PATTERN.test(value)) return undefined
  const date = dayjs(value)
  return date.isValid() && date.format(DATE_FORMAT) === value ? value : undefined
}

export const isReversedRange = (from: string, to: string) => dayjs(from).isAfter(dayjs(to))

// 서버는 최대 365일 (양 끝 포함) => 넘으면 시작일을 종료일 기준 364일 전으로 당김 (400 대신 자동 보정)
export function clampFrom(from: string, to: string) {
  const earliest = dayjs(to).subtract(MAX_PERIOD_DAYS - 1, 'day')
  return dayjs(from).isBefore(earliest) ? earliest.format(DATE_FORMAT) : from
}

// 도착 희망일까지 남은 날 (오늘 0, 지났으면 음수)
export const daysUntil = (date: string) =>
  dayjs(date).startOf('day').diff(dayjs().startOf('day'), 'day')

// 도착 희망일은 오늘부터 60일 후까지만 받음
const DESIRED_DATE_MAX_DAYS = 60 // 서버 : 도착 희망일은 오늘부터 60일 후까지

// 도착 희망일로 고를 수 있는 마지막 날
export const maxDesiredDate = () => dayjs().add(DESIRED_DATE_MAX_DAYS, 'day').format(DATE_FORMAT)
