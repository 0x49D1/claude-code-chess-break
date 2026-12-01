import type { DailyGame, View } from '../../types'
import { isOn } from './game'

/** What the pane shows, in the order it checks: a sign-in, a game's setup, a game or seek, a Chess.com daily game, Progress, About, the openings, the endgames, a Puzzle Storm, last week's card, the puzzle. */
export type Screen = 'signIn' | 'setup' | 'liveGame' | 'game' | 'chesscomGame' | 'progress' | 'about' | 'openings' | 'endgames' | 'storm' | 'summary' | 'puzzle'

/**
 * The Chess.com daily game shown, looked up in the last read so a refresh moves its board; none
 * once it has ended or while signed in to Lichess.
 */
export function shownChesscom(v: View): DailyGame | undefined {
  const url = v.chesscom?.shownUrl
  return url && !v.account ? v.chesscom?.games?.find(g => g.url === url) : undefined
}

/** A sign-in, a game's setup or a game: a command's screen waits behind them. */
export const isHeld = (v: View) => ['signIn', 'setup', 'liveGame', 'game'].includes(screenOf(v))

export function screenOf(v: View): Screen {
  const isLiveOn = (!!v.game && isOn(v.game) && !v.game.isCorrespondence) || !!v.seeking
  if (v.signIn) return 'signIn'
  if (v.setup && !isLiveOn) return 'setup'
  if (isLiveOn) return 'liveGame'
  if (v.game) return 'game'
  if (shownChesscom(v)) return 'chesscomGame'
  if (v.isProgressShown) return 'progress'
  if (v.isAboutShown) return 'about'
  if (v.isOpeningsShown) return 'openings'
  if (v.isEndgamesShown) return 'endgames'
  if (v.storm) return 'storm'
  if (v.summary) return 'summary'
  return 'puzzle'
}
