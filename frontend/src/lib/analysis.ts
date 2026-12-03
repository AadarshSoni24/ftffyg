// frontend/src/lib/analysis.ts
export const HALF = 30 * 60 * 1000
export const HOUR = 60 * 60 * 1000
export const DAY = 24 * HOUR

/** Parse ISO date string (YYYY-MM-DD) to UTC epoch milliseconds */
export const dayMs = (iso: string): number => Date.parse(`${iso}T00:00:00Z`)
