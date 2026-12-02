import { expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'

import { formatDeadline, gamesUrl, playerUrl, readDailyGames, readRatings, sortGames, statsUrl } from '../hooks/chesscom/player'
import { INITIAL_VIEW } from '../hooks/app/state'
import { offlinePuzzle } from '../hooks/offline'
import { start } from '../hooks/training/attempt'
import { hintTail } from '../hooks/ui/hint'
import type { View } from '../types'
import { PANE, command, lichess, signedIn } from './fixtures/fake'

/** Chess.com's stats as it answers them: some kinds left out, tactics with its highest only. */
const STATS = JSON.stringify({
  chess_rapid: { last: { rating: 1500, date: 1, rd: 50 }, best: { rating: 1600 } },
  chess_blitz: { last: { rating: 1400 } },
  tactics: { highest: { rating: 1800, date: 1 }, lowest: { rating: 400 } },
})

test('the addresses, with the name lowercased; the ratings Chess.com has, tactics as the best', () => {
  expect(playerUrl('Anna')).toBe('https://api.chess.com/pub/player/anna')
  expect(statsUrl('Anna')).toBe('https://api.chess.com/pub/player/anna/stats')
  expect(readRatings(STATS)).toEqual({ rapid: 1500, blitz: 1400, tacticsBest: 1800 })
  expect(readRatings('{"chess_daily":{"last":{"rating":"x"}}}')).toEqual({})
})

/** Two daily games of Anna's as Chess.com lists them: hers to move as black, and one waiting on her opponent. */
const GAMES = JSON.stringify({
  games: [
    { url: 'https://www.chess.com/game/daily/2', fen: '8/8/8/4k3/8/8/8/4K3 w - - 0 1', turn: 'white', move_by: 0, rules: 'chess', white: 'https://api.chess.com/pub/player/anna', black: 'https://api.chess.com/pub/player/Bob' },
    { url: 'https://www.chess.com/game/daily/1', fen: '8/8/8/4k3/8/8/8/4K3 b - - 0 1', turn: 'black', move_by: 3 * 86_400 + 7_200, rules: 'chess', white: 'https://api.chess.com/pub/player/carl', black: 'https://api.chess.com/pub/player/Anna' },
    { url: 'https://www.chess.com/game/daily/3', fen: '8/8/8/4k3/8/8/8/4K3 w - - 0 1', turn: 'white', move_by: 100, rules: 'chess960', white: 'https://api.chess.com/pub/player/anna', black: 'https://api.chess.com/pub/player/dan' },
    { url: 'https://www.chess.com/game/daily/4', fen: '8/8/8/4k3/8/8/8/4K3 w - - 0 1', turn: 'white', move_by: 100, white: 'https://api.chess.com/pub/player/eve', black: 'https://api.chess.com/pub/player/fay' },
  ],
})

test('daily games: the side by name in any case, whose move, the deadline; others left out; the person\'s move first', () => {
  expect(gamesUrl('Anna')).toBe('https://api.chess.com/pub/player/anna/games')
  const games = readDailyGames(GAMES, 'anna')
  expect(games).toEqual([
    { url: 'https://www.chess.com/game/daily/2', fen: '8/8/8/4k3/8/8/8/4K3 w - - 0 1', side: 'w', opponent: 'Bob', isMyTurn: true },
    { url: 'https://www.chess.com/game/daily/1', fen: '8/8/8/4k3/8/8/8/4K3 b - - 0 1', side: 'b', opponent: 'carl', isMyTurn: true, moveBy: (3 * 86_400 + 7_200) * 1000 },
  ])
  expect(sortGames(games).map(g => g.opponent)).toEqual(['carl', 'Bob'])
  expect(sortGames([{ ...games[1]!, isMyTurn: false }, games[0]!]).map(g => g.opponent)).toEqual(['Bob', 'carl'])
  expect(readDailyGames('{}', 'anna')).toEqual([])
  expect([2.5 * 86_400_000, 7 * 3_600_000 + 600_000, 40 * 60_000, -5].map(formatDeadline)).toEqual(['2d 12h', '7h 10m', '40m', '0m'])
})

/** Chess.com's answers, by address end, for the fake's table: the name's profile and stats. */
const known = (name: string) => ({
  [`/player/${name}`]: { status: 200, text: '{}' },
  [`/player/${name}/stats`]: { status: 200, text: STATS },
  [`/player/${name}/games`]: { status: 200, text: GAMES },
})

/** The calls the fake kept that went to Chess.com's player pages. */
const toChesscom = (calls: { url: string }[]) => calls.filter(c => c.url.startsWith('https://api.chess.com/pub/player/')).map(c => c.url)

const mount = ($: Engine) => $.ui.mount({ ...PANE, surface: 'terminal' })

test('a known name is kept, its ratings shown; off forgets it', async ($, on) => {
  const store: Record<string, unknown> = {}
  on('store.get', async (_$, e) => ({ value: store[e.key] }))
  on('store.set', async (_$, e) => ((store[e.key] = e.value), { value: undefined }))
  on('store.delete', async (_$, e) => (delete store[e.key], { value: undefined }))
  mock.clock(on)
  lichess(on, { ...known('anna'), '/player/nobody': { status: 404, text: '{}' } })
  const ui = await mount($)
  expect((await $.command.run(command('chesscom nobody'))).text).toBe('No Chess.com player is called nobody.')
  expect(store.chesscomUser).toBeUndefined()
  expect((await $.command.run(command('chesscom Anna'))).text).toBe('Chess.com connected as Anna: its ratings are in the pane.')
  expect(store.chesscomUser).toBe('anna')
  await $.command.run(command(''))
  expect(await ui.find({ text: '♟ Chess.com anna · rapid 1500 · blitz 1400 · tactics best 1800' })).toBeDefined()
  // The clock is at 0: carl's game is due in 3 days and 2 hours; Bob's, on vacation, has no deadline.
  const lines = (await ui.findAll({ type: 'Text' })).map(e => e.text).filter(text => text.startsWith('👉') || text.startsWith('⏳'))
  expect(lines).toEqual(['👉 carl · 3d 2h', '👉 Bob'])
  expect((await $.command.run(command('chesscom'))).text).toBe('Chess.com is connected as anna. /chess-break chesscom off forgets it.')
  expect((await $.command.run(command('chesscom off'))).text).toBe('Chess.com is disconnected. Chess.com puzzles still work.')
  expect(store.chesscomUser).toBeUndefined()
  expect(await ui.find({ text: /^♟ Chess.com/ })).toBeUndefined()
  await ui.unmount()
})

test('a failed read keeps the last ratings and says so in the section', async ($, on) => {
  mock.store(on)
  const clock = mock.clock(on)
  const answers = known('anna')
  lichess(on, answers)
  const ui = await mount($)
  await $.command.run(command('chesscom anna'))
  answers['/player/anna/stats'] = { status: 429, text: '' }
  await clock.advance(5 * 60_000)
  await $.command.run(command(''))
  expect(await ui.find({ text: /^♟ Chess.com anna · rapid 1500/ })).toBeDefined()
  expect(await ui.find({ text: 'Chess.com asks to wait: trying again later.' })).toBeDefined()
  await $.command.run(command('chesscom off'))
  await ui.unmount()
})

test('one account at a time: refused while signed in to Lichess; a sign-in since disconnects Chess.com', async ($, on) => {
  const store: Record<string, unknown> = { chesscomUser: 'anna' }
  const settle = signedIn(on, 'lip_good', store)
  const { calls } = lichess(on, known('anna'))
  mock.env(on, {})
  on('command.register', async (_$, e) => ({ value: { command: e.name } }))
  on('session.start', async (_$, e) => e)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ui = await mount($)
  // Signed in at the start with a name kept from before: the first read forgets it, said once.
  await $.command.run(command(''))
  await settle(() => store.chesscomUser === undefined)
  expect(store.chesscomUser).toBeUndefined()
  expect(toChesscom(calls)).toEqual([])
  expect(await ui.find({ text: '♟ Chess.com was disconnected: you signed in to Lichess, one account at a time.' })).toBeDefined()
  expect((await $.command.run(command('chesscom anna'))).text).toBe('Signed in to Lichess: one account at a time. Sign out first with /chess-break logout.')
  expect(toChesscom(calls)).toEqual([])
  await ui.unmount()
})

test('a daily game opens read-only from the person\'s side; back, or the game ending, returns to the puzzle', async ($, on) => {
  mock.store(on)
  const clock = mock.clock(on)
  const answers = known('anna')
  lichess(on, answers)
  const ui = await mount($)
  await $.command.run(command('chesscom anna'))
  await $.command.run(command(''))
  await ui.press({ key: 'chesscom-https://www.chess.com/game/daily/1' })
  expect(await ui.find({ text: '♟ Chess.com · 👉 carl · 3d 2h' })).toBeDefined()
  expect(await ui.find({ text: 'Your move: play it on Chess.com.' })).toBeDefined()
  expect((await ui.findAll({ type: 'Link' })).map(l => l.props.href)).toContain('https://www.chess.com/game/daily/1')
  // No move field: the game is played on Chess.com.
  expect(await ui.find({ type: 'Input' })).toBeUndefined()
  await ui.press({ key: 'chesscom-back-top' })
  expect(await ui.find({ key: 'chesscom-back' })).toBeUndefined()
  expect(await ui.find({ type: 'Input' })).toBeDefined()
  // Shown again, then over on Chess.com: the next read drops it, and the pane goes back by itself.
  await ui.press({ key: 'chesscom-https://www.chess.com/game/daily/2' })
  expect(await ui.find({ key: 'chesscom-back' })).toBeDefined()
  answers['/player/anna/games'] = { status: 200, text: '{"games":[]}' }
  await clock.advance(5 * 60_000)
  expect(await ui.find({ key: 'chesscom-back' })).toBeUndefined()
  await $.command.run(command('chesscom off'))
  await ui.unmount()
})

test('the line under the prompt: Chess.com games on your move counted at the end; a Lichess seek or account leaves it as it was', () => {
  const games = readDailyGames(GAMES, 'anna')
  const daily: View = { ...INITIAL_VIEW, chesscom: { user: 'anna', games: [...games, { ...games[0]!, url: 'x', isMyTurn: false }] } }
  expect(hintTail(daily)).toBe('♟ Chess.com: your move ×2')
  const attempt = start(offlinePuzzle('mix', [], () => 0), false)
  expect(hintTail({ ...daily, attempt })).toMatch(/ · \/chess-break <move> or open · ♟ Chess.com: your move ×2$/)
  expect(hintTail({ ...INITIAL_VIEW, attempt })).not.toMatch(/Chess.com/)
  const seeking = { kind: 'seek', clock: '10+0', rated: false } as const
  expect(hintTail({ ...daily, seeking })).toBe(hintTail({ ...INITIAL_VIEW, seeking }))
  expect(hintTail({ ...daily, account: { username: 'magnus' } })).toBeUndefined()
})

test('Chess.com down: only its section says so; the puzzle pane works as with no name', async ($, on) => {
  mock.store(on)
  const clock = mock.clock(on)
  const answers = known('anna')
  lichess(on, answers)
  const ui = await mount($)
  await $.command.run(command('chesscom anna'))
  answers['/player/anna/stats'] = { status: 503, text: '' }
  answers['/player/anna/games'] = { status: 503, text: '' }
  await clock.advance(5 * 60_000)
  await $.command.run(command(''))
  expect(await ui.find({ text: 'Chess.com can’t be reached: the last ratings stay.' })).toBeDefined()
  expect(await ui.find({ type: 'Input' })).toBeDefined()
  expect(await ui.find({ key: 'hint' })).toBeDefined()
  await $.command.run(command('chesscom off'))
  await ui.unmount()
})
