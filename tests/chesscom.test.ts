import { expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'

import { playerUrl, readRatings, statsUrl } from '../hooks/chesscom/player'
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

/** Chess.com's answers, by address end, for the fake's table: the name's profile and stats. */
const known = (name: string) => ({
  [`/player/${name}`]: { status: 200, text: '{}' },
  [`/player/${name}/stats`]: { status: 200, text: STATS },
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
