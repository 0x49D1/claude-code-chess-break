import type { Elements } from 'claude-code'

import type { View } from '../../types'
import type { Messages } from '../i18n'

/** The Chess.com section of the sidebar: the name and its ratings, or why they couldn't be read; hidden while signed in to Lichess. */
export function chesscomSection(els: Elements[keyof Elements], v: View, t: Messages) {
  const { Box, Text } = els
  if (v.chesscomNote) return <Text dimColor>{`♟ ${t.pane.chesscomDisconnected}`}</Text>
  if (!v.chesscom || v.account) return null
  const { user, ratings, note } = v.chesscom
  return (
    <Box flexDirection="column">
      <Text>{`♟ Chess.com ${user}${ratings ? ` · ${t.pane.chesscomRatings(ratings)}` : ''}`}</Text>
      {note && <Text color="error">{t.pane.chesscomNote(note)}</Text>}
    </Box>
  )
}
