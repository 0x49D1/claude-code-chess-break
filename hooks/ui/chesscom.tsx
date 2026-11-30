import type { Elements } from 'claude-code'

import type { View } from '../../types'
import { formatDeadline } from '../chesscom/player'
import type { Messages } from '../i18n'

/** Daily games the section lists, to stay inside the pane's rows. */
const SHOWN_GAMES = 4

/** The Chess.com section of the sidebar: the name, its ratings and daily games (the person's move first), or why they couldn't be read; hidden while signed in to Lichess. */
export function chesscomSection(els: Elements[keyof Elements], v: View, t: Messages, now: number) {
  const { Box, Text } = els
  if (v.chesscomNote) return <Text dimColor>{`♟ ${t.pane.chesscomDisconnected}`}</Text>
  if (!v.chesscom || v.account) return null
  const { user, ratings, games = [], note } = v.chesscom
  return (
    <Box flexDirection="column">
      <Text>{`♟ Chess.com ${user}${ratings ? ` · ${t.pane.chesscomRatings(ratings)}` : ''}`}</Text>
      {games.slice(0, SHOWN_GAMES).map(g => (
        <Text key={`chesscom-${g.url}`} bold={g.isMyTurn}>
          {`${g.isMyTurn ? '👉' : '⏳'} ${g.opponent}${g.moveBy === undefined ? '' : ` · ${formatDeadline(g.moveBy - now)}`}`}
        </Text>
      ))}
      {games.length > SHOWN_GAMES && <Text dimColor>{`+${games.length - SHOWN_GAMES}`}</Text>}
      {note && <Text color="error">{t.pane.chesscomNote(note)}</Text>}
    </Box>
  )
}
