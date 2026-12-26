// Dates as Gears keeps them: `YYYY-MM-DD` strings, and times as `HH:mm` or `HH:mm:ss`, whatever the
// locale shows.
import { parseDate, Time, type CalendarDate } from '@internationalized/date'

export function toDate(value: string | null | undefined): CalendarDate | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined
  try { return parseDate(value) } catch { return undefined }
}

export function toTime(value: string | null | undefined): Time | undefined {
  const match = value?.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/)
  if (!match) return undefined
  const [h, m, s] = [Number(match[1]), Number(match[2]), Number(match[3] ?? 0)]
  return h < 24 && m < 60 && s < 60 ? new Time(h, m, s) : undefined
}

const pad = (n: number) => String(n).padStart(2, '0')
export const timeText = (time: { hour: number; minute: number; second: number }, seconds: boolean) =>
  `${pad(time.hour)}:${pad(time.minute)}${seconds ? `:${pad(time.second)}` : ''}`
export const secondsOf = (value: string) => {
  const t = toTime(value)
  return t ? t.hour * 3600 + t.minute * 60 + t.second : NaN
}

/**
 * A date's text: `format` is tokens (YYYY, YY, MMMM, MMM, MM, M, DD, D, as in 'DD.MM.YYYY'), or
 * 'iso'; without one, the locale's medium date ("Dec 19, 2026").
 */
export function formatDate(iso: string, format?: string, locale?: string): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number]
  const date = new Date(y, m - 1, d)
  if (!format) return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date)
  if (format === 'iso') return iso
  const month = (style: 'long' | 'short') => new Intl.DateTimeFormat(locale, { month: style }).format(date)
  return format.replace(/YYYY|YY|MMMM|MMM|MM|M|DD|D/g, token => ({
    YYYY: String(y), YY: String(y).slice(-2), MMMM: month('long'), MMM: month('short'), MM: pad(m), M: String(m), DD: pad(d), D: String(d)
  })[token]!)
}
