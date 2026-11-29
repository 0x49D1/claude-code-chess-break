import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { GameNote } from '../types'
import { cancelSignIn, signIn, signOut } from './app/account'
import { change, explain, loadNext, next, openPane, refreshDue } from './app/actions'
import { abort, draw, gameMove, resign, showGame, startGame, takeback } from './app/game'
import { refreshGames } from './app/games'
import { drillSet, startOpening } from './app/openings'
import { refreshDashboard } from './app/progress'
import { connectChesscom, forgetChesscom } from './app/chesscom'
import { openStorm, stormMove } from './app/storm'
import { offerSummary } from './app/summary'
import { INITIAL_VIEW, SOURCES, asSource, messagesOf, resolveLocale, storedHistory, storedProgress, storedReview, storedTimes } from './app/state'
import { completions } from './chess/position'
import { LOCALES, asLocale, gameLine, messagesFor, stormLine } from './i18n'
import { AI_CLOCKS, DAYS, SEEK_CLOCKS } from './lichess/game'
import { hint, play, reveal, solverOf } from './training/attempt'
import { awaiting, isOn, playTyped, readSettings } from './training/game'
import { learnLinks, readExplanation } from './training/explain'
import { progressRows, spark } from './training/history'
import { averageMs, formatTime } from './training/timing'
import { themeLines, weakest } from './training/progress'
import { dueIds } from './training/review'
import { OPENINGS, findOpening } from './training/openings'
import { THEME_GROUPS, findTheme } from './training/themes'
import { isHeld } from './training/screen'

const view = atom({ plugin: 'chess-break', key: 'view' } as const, INITIAL_VIEW)

export const COMMAND = 'chess-break'

export const registerCommands = (on: Parameters<Register>[0]) => {
  on('command.run', { command: COMMAND }, async ($, e) => {
    const [verb, arg, ...rest] = e.args.trim().split(/\s+/).filter(Boolean)
    const t = messagesOf(await read($, view))
    /** What a game action answers: why it failed, else what it did. */
    const gameAction = async (act: () => Promise<GameNote | undefined>, done: string) => {
      const { game } = await read($, view)
      if (!game || !isOn(game)) return { text: t.command.noGame }
      const note = await act()
      return { text: note ? t.game.note(note) : done }
    }
    /** What the attempt says after a change made from the prompt. */
    const said = async (fn: Parameters<typeof change>[1]) => {
      const a = await change($, fn)
      return { text: a ? t.feedback(a.feedback, solverOf(a)) : t.command.noPuzzle }
    }
    switch (verb?.toLowerCase()) {
      case undefined:
        await openPane($, true)
        return { text: t.command.opened }
      case 'next':
      case 'skip':
        await next($)
        return { text: t.command.next }
      case 'hint':
        return said(hint)
      case 'explain': {
        const { attempt } = await read($, view)
        if (!attempt || attempt.status === 'playing') return { text: t.command.explainLater }
        const text = await explain($)
        if (!text) {
          const { explanation } = await read($, view)
          // No text and no failure: the pane's request is still under way.
          return { text: explanation?.failed ? t.pane.explainFailed(explanation.failed) : t.pane.explaining }
        }
        const { why, tip, fact } = readExplanation(text)
        const links = learnLinks(attempt.puzzle.themes).map(l => l.url)
        return { text: [`💭 ${why}`, ...(tip ? [`📌 ${tip}`] : []), ...(fact ? [`✨ ${fact}`] : []), ...links.map(u => `🔗 ${u}`)].join('\n') }
      }
      case 'solution':
        return said(reveal)
      case 'theme': {
        const theme = findTheme(arg ?? '')
        if (!theme) return { text: t.command.unknownTheme(arg ?? '') }
        await $.store.set('theme', theme)
        await update($, view, v => ({ ...v, theme }))
        // A puzzle not yet started makes way for one on the new theme.
        const { attempt } = await read($, view)
        if (!attempt || (attempt.played.length === 0 && !attempt.hadMistake && !attempt.usedHelp)) await loadNext($)
        const { source } = await read($, view)
        const note = source === 'chesscom' ? `\n${t.command.noThemesOnChesscom}` : ''
        return { text: t.command.themeSet(t.theme(theme)) + note }
      }
      case 'opening': {
        const name = [arg, ...rest].filter(Boolean).join(' ')
        if (name.toLowerCase() === 'next') {
          const key = await drillSet($)
          const drilled = key ? findOpening(key) : undefined
          if (!drilled) return { text: t.command.noOpeningSet }
          await openPane($, true)
          return { text: t.command.openingStarted(drilled.name, t.side(drilled.side)) }
        }
        const opening = name ? findOpening(name) : undefined
        if (!opening) {
          const list = OPENINGS.map(o => `${o.key}: ${o.name} · ${t.side(o.side)}`)
          return { text: [name ? t.command.noOpening(name) : t.command.openingsList, ...list].join('\n') }
        }
        // The opening first: the pane then opens on it, with no puzzle fetched to be dropped.
        await startOpening($, opening.key)
        await openPane($, true)
        return { text: t.command.openingStarted(opening.name, t.side(opening.side)) }
      }
      case 'themes':
        return {
          text: [t.command.themesTitle, ...Object.entries(THEME_GROUPS).map(([group, keys]) => `${t.group(group)}: ${keys.join(', ')}`)].join('\n'),
        }
      case 'stats': {
        const progress = await storedProgress($)
        const lines = themeLines(progress)
        if (!lines.length) return { text: t.command.noStats }
        const now = await $.clock.now()
        const due = dueIds(await storedReview($), now).length
        const weak = weakest(progress)
        const storm = await read($, view)
        // The last 4 weeks' bars, and Lichess's rating when signed in, after each all-time line.
        const rows = new Map(progressRows(await storedHistory($), now, await refreshDashboard($)).map(r => [r.theme, r]))
        // And each theme's average time for a clean solve.
        const times = await storedTimes($)
        const trend = (theme: string) => {
          const row = rows.get(theme)
          const timing = times.themes[theme]
          return [
            ...(row?.accuracy === undefined ? [] : [spark(row.weeks)]),
            ...(row?.lichess ? [`⭐ ${row.lichess.performance}`] : []),
            ...(timing?.count ? [`⏱ ${formatTime(averageMs(timing))}`] : []),
          ].map(part => ` · ${part}`).join('')
        }
        return {
          text: [
            t.command.statsHead(progress.streak, progress.best, due ? t.pane.dueCount(due) : t.pane.noneDue),
            ...(times.all.count ? [`⏱ ${t.pane.times(formatTime(averageMs(times.all)), formatTime(times.all.fastestMs))}`] : []),
            ...(storm.stormRuns.length ? [`⚡ ${stormLine(t, storm.stormRuns, storm.stormBest, now)}`] : []),
            ...lines.map(l => `${t.theme(l.theme)}: ${l.solved} ✓ ${l.failed} ✗ (${l.accuracy}%)${trend(l.theme)}`),
            ...(weak ? [t.command.weakest(t.theme(weak.theme), weak.theme)] : []),
          ].join('\n'),
        }
      }
      case 'storm':
        await openPane($, true)
        if (isHeld(await read($, view))) return { text: t.command.stormBehind }
        await openStorm($)
        return { text: t.command.stormStarted }
      case 'chesscom': {
        if (arg?.toLowerCase() === 'off') {
          await forgetChesscom($)
          return { text: t.command.chesscomOff }
        }
        if (!arg) {
          const { chesscom } = await read($, view)
          return { text: chesscom ? t.command.chesscomIs(chesscom.user) : `/${COMMAND} chesscom <name>|off` }
        }
        return { text: t.command.chesscom(await connectChesscom($, arg), arg) }
      }
      case 'week': {
        if (!(await offerSummary($, true))) return { text: t.command.weekNone }
        await openPane($, true)
        return { text: isHeld(await read($, view)) ? t.command.weekBehind : t.command.weekShown }
      }
      case 'review': {
        await refreshDue($)
        const { dueCount } = await read($, view)
        if (!dueCount) return { text: t.command.reviewNone }
        await openPane($, true)
        const { attempt } = await read($, view)
        if (!attempt?.isReview) await next($)
        return { text: t.command.reviewDue(t.pane.dueCount(dueCount)) }
      }
      case 'source': {
        const source = asSource(arg?.toLowerCase())
        if (!source) return { text: `/${COMMAND} source ${SOURCES.join('|')}` }
        await $.store.set('source', source)
        await update($, view, v => ({ ...v, source, fallback: undefined }))
        const { attempt } = await read($, view)
        if (!attempt || (attempt.played.length === 0 && !attempt.hadMistake && !attempt.usedHelp)) await loadNext($)
        return { text: t.command.sourceSet(t.source(source)) }
      }
      case 'play': {
        const settings = readSettings([arg ?? '', ...rest].filter(Boolean))
        if (settings === 'usage') return { text: t.command.playUsage }
        if (settings === 'level') return { text: t.command.badLevel }
        if (settings === 'aiClock') return { text: t.command.badClock([...AI_CLOCKS, ...DAYS].join(', ')) }
        if (settings === 'seekClock') return { text: t.command.badSeekClock([...SEEK_CLOCKS, ...DAYS].join(', ')) }
        const note = await startGame($, settings)
        if (note) return { text: t.game.note(note) }
        await openPane($, true)
        return { text: settings.kind === 'ai' ? t.command.aiStarted(settings.level, settings.clock) : t.command.seekStarted(settings.clock, settings.rated) }
      }
      case 'resign':
        return gameAction(() => resign($), t.command.resigned)
      case 'draw': {
        const no = arg?.toLowerCase() === 'no'
        const { game: g } = await read($, view)
        const isOffered = !!g?.drawOffer && g.drawOffer !== g.side
        return gameAction(() => draw($, !no), no ? t.command.drawDeclined : isOffered ? t.command.drawAccepted : t.command.drawOffered)
      }
      case 'abort':
        return gameAction(() => abort($), t.command.aborted)
      case 'takeback':
        return gameAction(() => takeback($), t.command.takebackAsked)
      case 'games': {
        await refreshGames($)
        const { games = [], game } = await read($, view)
        if (!games.length) return { text: t.command.gamesNone }
        // The pane shows the game awaiting first, unless a live game holds it.
        const first = awaiting(games)[0]
        if (first && !(game && isOn(game) && !game.isCorrespondence)) await showGame($, first.id)
        await openPane($, true)
        const ordered = [...awaiting(games), ...games.filter(g => !g.isMyTurn)]
        return {
          text: ordered
            .map(g => gameLine(t, g))
            .join('\n'),
        }
      }
      case 'login': {
        if (arg) return { text: t.command.noTokenInCommand }
        await openPane($, true)
        const url = await signIn($)
        return { text: url ? t.command.loginStarted(url) : t.command.loginNoListener }
      }
      case 'logout':
        await cancelSignIn($)
        await signOut($)
        return { text: t.command.loggedOut }
      case 'account': {
        const { account } = await read($, view)
        return { text: account ? t.command.signedIn(account.username, account.rating) : t.command.notSignedIn }
      }
      case 'lang': {
        const lang = arg?.toLowerCase()
        if (lang !== 'auto' && !asLocale(lang)) return { text: `/${COMMAND} lang auto|${LOCALES.join('|')}` }
        if (lang === 'auto') await $.store.delete('lang')
        else await $.store.set('lang', lang)
        const locale = await resolveLocale($)
        await update($, view, v => ({ ...v, locale }))
        return { text: messagesFor(locale).command.langSet(locale) }
      }
      default: {
        // Anything else is a move: `/chess-break Qxf7`, `/chess-break e2e4`, `/chess-break cf3`.
        const typed = e.args.trim()
        const { attempt, game: g, storm } = await read($, view)
        if (storm && !storm.endedAt) {
          const after = await stormMove($, a => {
            const options = completions(a.fen, typed)
            return play(a, options.length === 1 ? options[0]! : typed)
          })
          return { text: after ? t.command.stormScore(after.solved, after.missed) : t.command.noPuzzle }
        }
        if (g && isOn(g)) {
          const note = await gameMove($, x => playTyped(x, typed))
          return { text: note ? t.game.note(note) : t.game.theirMove }
        }
        if (!attempt || attempt.status !== 'playing') return { text: `/${COMMAND} ${t.command.usage}` }
        return said(a => {
          const options = completions(a.fen, typed)
          return play(a, options.length === 1 ? options[0]! : typed)
        })
      }
    }
  })
}
