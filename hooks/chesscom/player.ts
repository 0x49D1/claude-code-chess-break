import type { Ratings } from '../../types'

const API = 'https://api.chess.com/pub/player'

const userPart = (user: string) => encodeURIComponent(user.toLowerCase())

/** The player's profile: 404 for a name Chess.com doesn't know. */
export const playerUrl = (user: string) => `${API}/${userPart(user)}`

/** The player's ratings by kind of game, and tactics. */
export const statsUrl = (user: string) => `${API}/${userPart(user)}/stats`

type Kind = { last?: { rating?: unknown }; highest?: { rating?: unknown } }

const rating = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : undefined)

/**
 * The current rapid, blitz, bullet and daily ratings, each only when Chess.com has one, and the
 * best tactics rating: Chess.com gives no current one.
 */
export function readRatings(text: string): Ratings {
  const body = JSON.parse(text) as { chess_rapid?: Kind; chess_blitz?: Kind; chess_bullet?: Kind; chess_daily?: Kind; tactics?: Kind } | null
  const kinds = {
    rapid: rating(body?.chess_rapid?.last?.rating),
    blitz: rating(body?.chess_blitz?.last?.rating),
    bullet: rating(body?.chess_bullet?.last?.rating),
    daily: rating(body?.chess_daily?.last?.rating),
    tacticsBest: rating(body?.tactics?.highest?.rating),
  }
  return Object.fromEntries(Object.entries(kinds).filter(([, r]) => r !== undefined))
}
