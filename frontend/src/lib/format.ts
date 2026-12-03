// frontend/src/lib/format.ts
// Explicit UTC formatting; never uses the viewer's local timezone.

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const
const DOW_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const
const MON_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const

const p2 = (n: number): string => String(n).padStart(2, '0')

export const mw = (v: number | null | undefined): string =>
  v == null || Number.isNaN(v) ? '—' : Math.round(v).toLocaleString('en-GB')

export const signedMw = (v: number | null | undefined): string =>
  v == null ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + mw(Math.abs(v))

export const hm = (ms: number): string => {
  const d = new Date(ms)
  return `${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`
}

export const dayShort = (ms: number): string => {
  const d = new Date(ms)
  return `${DOW[d.getUTCDay()]} ${d.getUTCDate()} ${MON[d.getUTCMonth()]}`
}

export const full = (ms: number | string): string => {
  const ts = typeof ms === 'string' ? Date.parse(ms) : ms
  return `${dayShort(ts)} ${new Date(ts).getUTCFullYear()}, ${hm(ts)} UTC`
}

export const longDate = (ms: number) => {
  const d = new Date(ms)
  return {
    dow: DOW_LONG[d.getUTCDay()],
    day: d.getUTCDate(),
    month: MON_LONG[d.getUTCMonth()],
    year: d.getUTCFullYear(),
  }
}

export const isoShort = (iso: string): string => {
  const d = new Date(`${iso}T00:00:00Z`)
  return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`
}

export const hours = (h: number | null | undefined): string =>
  h == null ? '—' : `${Number.isInteger(h) ? h : h.toFixed(1)} h`
