/**
 * The Google Apps Script web app (google-apps-script/Code.gs) that stores
 * leaderboard results and forwards «Шығарманы талдау» answers to Google Forms.
 * Configured with VITE_LEADERBOARD_URL; without it the site keeps data in the browser.
 */
export const API_URL: string | undefined = import.meta.env.VITE_LEADERBOARD_URL || undefined

export const hasBackend = Boolean(API_URL)

type ApiResponse<T> = ({ ok: true } & T) | { ok: false; error: string }

export async function callApi<T>(
  { body, params }: { body?: unknown; params?: Record<string, string> } = {},
): Promise<T> {
  if (!API_URL) throw new Error('VITE_LEADERBOARD_URL is not set')
  const url = new URL(API_URL)
  for (const [k, v] of Object.entries(params ?? {})) url.searchParams.set(k, v)
  // No custom headers: a plain text/plain POST avoids a CORS preflight,
  // which Apps Script web apps don't answer.
  const res = await fetch(url, body === undefined ? undefined : { method: 'POST', body: JSON.stringify(body) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = (await res.json()) as ApiResponse<T>
  if (!data.ok) throw new Error(data.error)
  return data
}
