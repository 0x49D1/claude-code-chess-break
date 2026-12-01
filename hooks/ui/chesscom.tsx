import type { Elements } from 'claude-code'

import type { DailyGame, View } from '../../types'
import { hideChesscomGame, showChesscomGame } from '../app/chesscom'
import type { $ } from '../app/state'
import { formatDeadline } from '../chesscom/player'
import type { Messages } from '../i18n'
import { analysisUrl } from '../lichess/client'
import { board } from './board'

/** A daily game on one line: whose move, the opponent, the time left. */
const gameLine = (g: DailyGame, now: number) => `${g.isMyTurn ? '👉' : '⏳'} ${g.opponent}${g.moveBy === undefined ? '' : ` · ${formatDeadline(g.moveBy - now)}`}`

/** Daily games the section lists, to stay inside the pane's rows. */
const SHOWN_GAMES = 4

/** The Chess.com section of the sidebar: the name, its ratings and daily games (the person's move first), or why they couldn't be read; hidden while signed in to Lichess. */
export function chesscomSection($: $, els: Elements[keyof Elements], v: View, t: Messages, now: number) {
  const { Box, Text, Button } = els
  if (v.chesscomNote) return <Text dimColor>{`♟ ${t.pane.chesscomDisconnected}`}</Text>
  if (!v.chesscom || v.account) return null
  const { user, ratings, games = [], note } = v.chesscom
  return (
    <Box flexDirection="column">
      <Text>{`♟ Chess.com ${user}${ratings ? ` · ${t.pane.chesscomRatings(ratings)}` : ''}`}</Text>
      {games.slice(0, SHOWN_GAMES).map(g => (
        <Button key={`chesscom-${g.url}`} plain onPress={() => void showChesscomGame($, g.url)}>
          <Text bold={g.isMyTurn}>{gameLine(g, now)}</Text>
        </Button>
      ))}
      {games.length > SHOWN_GAMES && <Text dimColor>{`+${games.length - SHOWN_GAMES}`}</Text>}
      {note && <Text color="error">{t.pane.chesscomNote(note)}</Text>}
    </Box>
  )
}

/** A Chess.com daily game's position, read-only from the person's side: whose move, and where to play or analyse it. */
export function chesscomGamePane($: $, els: Elements[keyof Elements], g: DailyGame, t: Messages, now: number) {
  const { Box, Text, Button, Link } = els
  const back = (key: string) => <Button key={key} plain onPress={() => void hideChesscomGame($)}>{`← ${t.pane.back}`}</Button>
  return (
    <Box flexDirection="column">
      {/* A way back at the top too: a short terminal may show only the top of the pane. */}
      <Box flexDirection="row" gap={2}>
        <Text bold>{`♟ Chess.com · ${gameLine(g, now)}`}</Text>
        {back('chesscom-back-top')}
      </Box>
      <Box borderStyle="round" borderDimColor paddingX={1}>
        {board(els, { fen: g.fen, side: g.side, isActive: false }, () => undefined)}
      </Box>
      <Text>{g.isMyTurn ? t.pane.chesscomYourMove : t.pane.chesscomTheirMove}</Text>
      <Box flexDirection="row" gap={2}>
        <Link href={g.url} label={`${t.pane.chesscomPlay} ↗`} />
        <Link href={analysisUrl(g.fen, g.side)} label={`🔍 ${t.pane.analyse} ↗`} />
        {back('chesscom-back')}
      </Box>
    </Box>
  )
}
