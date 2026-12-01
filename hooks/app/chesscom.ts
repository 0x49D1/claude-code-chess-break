import { atom, read, update } from 'claude-code'

import type { ChesscomConnect } from '../../types'
import { USER_AGENT } from '../chesscom/client'
import { gamesUrl, playerUrl, readDailyGames, readRatings, sortGames, statsUrl } from '../chesscom/player'
import { INITIAL_VIEW } from './state'
import type { $ } from './state'

const view = atom({ plugin: 'chess-break', key: 'view' } as const, INITIAL_VIEW)

/** Reads Chess.com every 5 minutes while a username is connected; cancelled when it is forgotten. */
let poll: { cancel(): void } | undefined

/** The refresh under way: a second call waits for it instead of sending more, as Chess.com limits requests made at once. */
let reading: Promise<void> | undefined

const POLL_MS = 5 * 60_000

const HEADERS = { Accept: 'application/json', 'User-Agent': USER_AGENT }

/** Checks the name with Chess.com and keeps it; refused, before anything is sent, while signed in to Lichess. */
export async function connectChesscom($: $, name: string): Promise<ChesscomConnect> {
  if ((await read($, view)).account) return 'lichessSignedIn'
  try {
    const res = await $.http.fetch(playerUrl(name), { method: 'GET', headers: HEADERS })
    if (res.status === 404) return 'unknown'
    if (!res.ok) return 'unreachable'
  } catch {
    return 'unreachable'
  }
  const user = name.toLowerCase()
  await $.store.set('chesscomUser', user)
  await update($, view, v => ({ ...v, chesscom: { user }, chesscomNote: undefined }))
  await refreshChesscom($)
  pollChesscom($)
  return 'connected'
}

/** Forgets the username: its section goes, and the poll stops. */
export async function forgetChesscom($: $) {
  poll?.cancel()
  poll = undefined
  await $.store.delete('chesscomUser')
  await update($, view, v => ({ ...v, chesscom: undefined }))
}

/** The username kept from an earlier session, and its poll. */
export async function restoreChesscom($: $) {
  const user = await $.store.get('chesscomUser')
  if (typeof user !== 'string' || !user) return
  await update($, view, v => ({ ...v, chesscom: { user } }))
  pollChesscom($)
}

function pollChesscom($: $) {
  if (poll) return
  poll = $.clock.every(POLL_MS, () => void refreshChesscom($).catch(() => undefined))
}

/**
 * Reads the ratings and the daily games again, one request at a time. A Lichess account signed in since disconnects
 * Chess.com, said once. A failure keeps the last ratings and says why in the section only.
 */
export function refreshChesscom($: $): Promise<void> {
  reading ??= readChesscom($).finally(() => {
    reading = undefined
  })
  return reading
}

async function readChesscom($: $) {
  const v = await read($, view)
  // The note of a disconnect shows until the pane opens again.
  if (!v.chesscom) return void (v.chesscomNote && (await update($, view, x => ({ ...x, chesscomNote: undefined }))))
  if (v.account) {
    await forgetChesscom($)
    await update($, view, x => ({ ...x, chesscomNote: 'disconnected' as const }))
    return
  }
  const user = v.chesscom.user
  try {
    // One after the other, never both at once.
    const stats = await $.http.fetch(statsUrl(user), { method: 'GET', headers: HEADERS })
    if (!stats.ok) throw new Error(stats.status === 429 ? 'limited' : 'unreachable')
    const ratings = readRatings(stats.text)
    const answer = await $.http.fetch(gamesUrl(user), { method: 'GET', headers: HEADERS })
    if (!answer.ok) throw new Error(answer.status === 429 ? 'limited' : 'unreachable')
    const games = sortGames(readDailyGames(answer.text, user))
    await update($, view, x => (x.chesscom?.user === user ? { ...x, chesscom: { ...x.chesscom, user, ratings, games, note: undefined } } : x))
  } catch (err) {
    const note = err instanceof Error && err.message === 'limited' ? ('limited' as const) : ('unreachable' as const)
    await update($, view, x => (x.chesscom?.user === user ? { ...x, chesscom: { ...x.chesscom, note } } : x))
  }
}

/** A daily game's position in the pane, read-only. */
export async function showChesscomGame($: $, url: string) {
  await update($, view, v => (v.chesscom ? { ...v, chesscom: { ...v.chesscom, shownUrl: url } } : v))
}

export async function hideChesscomGame($: $) {
  await update($, view, v => (v.chesscom ? { ...v, chesscom: { ...v.chesscom, shownUrl: undefined } } : v))
}
