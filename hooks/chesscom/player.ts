import type { DailyGame, Ratings } from '../../types'

const API = 'https://api.chess.com/pub/player'

const userPart = (user: string) => encodeURIComponent(user.toLowerCase())

/** The player's profile: 404 for a name Chess.com doesn't know. */
export const playerUrl = (user: string) => `${API}/${userPart(user)}`

/** The player's ratings by kind of game, and tactics. */
export const statsUrl = (user: string) => `${API}/${userPart(user)}/stats`

/** The player's daily games under way. */
export const gamesUrl = (user: string) => `${API}/${userPart(user)}/games`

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

type RawGame = { url?: unknown; fen?: unknown; turn?: unknown; move_by?: unknown; white?: unknown; black?: unknown; rules?: unknown }

/** A profile address's last part, the name: `https://api.chess.com/pub/player/anna` gives `anna`. */
const nameOf = (x: unknown) => (typeof x === 'string' ? (x.split('/').at(-1) ?? '') : '')

/**
 * The player's daily games of standard chess, each with the player's side, the opponent, whose
 * move and the deadline (`move_by` 0, on vacation, has none). A game the player is on neither
 * side of, or with no position, is left out.
 */
export function readDailyGames(text: string, user: string): DailyGame[] {
  const body = JSON.parse(text) as { games?: unknown } | null
  const games = Array.isArray(body?.games) ? (body.games as (RawGame | null)[]) : []
  const me = user.toLowerCase()
  return games.flatMap(g => {
    if (!g || typeof g.url !== 'string' || typeof g.fen !== 'string' || (g.rules !== undefined && g.rules !== 'chess')) return []
    const white = nameOf(g.white).toLowerCase()
    const black = nameOf(g.black).toLowerCase()
    const side = white === me ? 'w' : black === me ? 'b' : undefined
    if (!side) return []
    const moveBy = typeof g.move_by === 'number' && g.move_by > 0 ? g.move_by * 1000 : undefined
    return [{
      url: g.url,
      fen: g.fen,
      side,
      opponent: nameOf(side === 'w' ? g.black : g.white),
      isMyTurn: g.turn === (side === 'w' ? 'white' : 'black'),
      ...(moveBy === undefined ? {} : { moveBy }),
    }]
  })
}

/** The person's move first, then the soonest deadline; one with no deadline last. */
export const sortGames = (games: DailyGame[]) =>
  [...games].sort((a, b) => Number(b.isMyTurn) - Number(a.isMyTurn) || (a.moveBy ?? Infinity) - (b.moveBy ?? Infinity))

/** Time left to move, short: `2d 12h`, `7h 10m`, `40m`. */
export function formatDeadline(ms: number): string {
  const minutes = Math.max(0, Math.floor(ms / 60_000))
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor((minutes % 1440) / 60)
  if (days) return `${days}d ${hours}h`
  if (hours) return `${hours}h ${minutes % 60}m`
  return `${minutes}m`
}
