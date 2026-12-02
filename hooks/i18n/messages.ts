import type { ChesscomConnect, ChesscomNote, ExplainFailure, Feedback, GameNote, Judgment, Ratings, Source } from '../../types'
import type { EndgameKey } from '../training/endgames'
import type { Ending } from '../training/game'

export type Side = 'w' | 'b'

/** Every text the mod shows, in one language. Emojis are the pane's, not the language's. */
export type Messages = {
  side: (side: Side) => string
  source: (source: Source) => string
  piece: (letter: string) => string
  theme: (key: string) => string
  endgame: (key: EndgameKey) => string
  group: (key: string) => string
  feedback: (f: Feedback, solver: Side) => string
  pane: {
    toPlay: (side: Side) => string
    review: string
    session: string
    streak: (streak: number, best: number) => string
    today: (done: number, goal: number) => string
    dayStreak: (days: number) => string
    progress: string
    back: string
    progressHead: string
    lichessHead: string
    noRecent: string
    dashboardFailed: (why: string) => string
    whatsNew: string
    openings: string
    openingsHead: string
    setHead: string
    drillSet: (count: number) => string
    endgames: string
    endgamesHead: string
    endgamesMarks: string
    summaryTitle: (from: string, to: string) => string
    summaryPlayed: (played: number, solved: number, percent: number) => string
    summaryStreak: (days: number, best: number) => string
    summaryBest: (theme: string, percent: number) => string
    summaryWeakest: (theme: string, percent: number) => string
    /** A theme's accuracy last week, and the week before's when it was played then. */
    summaryTheme: (theme: string, percent: number, before?: number) => string
    storm: string
    /** Before the first move: the run's time and what a miss costs. */
    stormHead: (time: string, penalty: number) => string
    stormSolved: string
    /** The ratings Chess.com has, on one line. */
    chesscomRatings: (r: Ratings) => string
    chesscomNote: (note: ChesscomNote) => string
    chesscomDisconnected: string
    chesscomYourMove: string
    chesscomTheirMove: string
    chesscomPlay: string
    /** Chess.com daily games on the person's move, for the line under the prompt. */
    chesscomAwaiting: (count: number) => string
    /** The best run, this week's best when there is one, and the last runs' solves. */
    stormRuns: (best: number, week: number | undefined, last: string) => string
    /** Solves in a row so far. */
    stormCombo: (combo: number) => string
    /** Seconds a combo just won back. */
    stormGained: (seconds: number) => string
    stormComboHead: string
    stormLongest: (combo: number) => string
    stormMissed: (penalty: number) => string
    stormOver: (solved: number, missed: number) => string
    stormBest: (best: number) => string
    stormNewBest: string
    stormAgain: string
    gotIt: string
    allChanges: string
    times: (average: string, fastest: string) => string
    dueCount: (n: number) => string
    noneDue: string
    hint: string
    show: string
    skip: string
    analyse: string
    promoteTo: string
    moveField: string
    noMove: string
    loading: string
    offlineFallback: (source: string, why: string) => string
    dailyPuzzle: string
    retry: string
    explain: string
    practise: (theme: string) => string
    explaining: string
    explainFailed: (why: ExplainFailure) => string
    statusHint: string
    signIn: string
    signInTitle: string
    openLichess: string
    starting: string
    orPaste: string
    createToken: string
    cancel: string
    signInFailed: (why: string) => string
    tokenStays: string
    signOut: string
  }
  game: {
    newGame: string
    stockfish: (level: number) => string
    person: string
    anonymous: string
    rated: string
    casual: string
    searching: (clock: string, rated: boolean) => string
    yourMove: string
    theirMove: string
    over: (outcome: 'win' | 'loss' | 'draw', ending: Ending) => string
    drawOffered: string
    drawYours: string
    accept: string
    decline: string
    resign: string
    offerDraw: string
    abort: string
    playAgain: string
    puzzles: string
    level: string
    clock: string
    colour: string
    random: string
    play: string
    confirmSeek: (clock: string, rated: boolean) => string
    findOpponent: string
    games: string
    live: string
    takeback: string
    awaitingCount: (n: number) => string
    opponentPlayed: (name: string, san: string) => string
    yourMoveAgainst: (name: string) => string
    review: string
    analysisOnLichess: string
    openOnLichess: string
    waitingAnalysis: string
    analysisNotYet: string
    checkAgain: string
    analysisFailed: (why: string) => string
    noMistakes: string
    costliest: string
    mistake: (move: string, judgment: Judgment, best: string, pawns: string) => string
    fromGame: (opponent: string) => string
    comeBack: string
    note: (n: GameNote) => string
  }
  command: {
    description: string
    usage: string
    opened: string
    next: string
    noPuzzle: string
    explainLater: string
    themeSet: (name: string) => string
    openingsList: string
    openingStarted: (name: string, side: string) => string
    noOpening: (name: string) => string
    noOpeningSet: string
    unknownTheme: (typed: string) => string
    themesTitle: string
    statsHead: (streak: number, best: number, due: string) => string
    weakest: (name: string, key: string) => string
    noStats: string
    reviewDue: (due: string) => string
    reviewNone: string
    weekNone: string
    weekShown: string
    weekBehind: string
    stormBehind: string
    stormStarted: string
    /** What connecting a Chess.com name came to. */
    chesscom: (result: ChesscomConnect, name: string) => string
    chesscomIs: (name: string) => string
    chesscomOff: string
    stormScore: (solved: number, missed: number) => string
    langSet: (lang: string) => string
    sourceSet: (name: string) => string
    noThemesOnChesscom: string
    claudeDoneFinish: string
    loginStarted: (url: string) => string
    loginNoListener: string
    noTokenInCommand: string
    signedIn: (name: string, rating?: number) => string
    notSignedIn: string
    loggedOut: string
    playUsage: string
    badLevel: string
    badClock: (clocks: string) => string
    badSeekClock: (clocks: string) => string
    aiStarted: (level: number, clock: string) => string
    seekStarted: (clock: string, rated: boolean) => string
    noGame: string
    resigned: string
    drawOffered: string
    drawAccepted: string
    drawDeclined: string
    aborted: string
    takebackAsked: string
    gamesNone: string
    gameGoesOn: string
  }
}

/** A Lichess theme key with no name here: `queenRookEndgame` → `Queen rook endgame`. */
export function humanize(key: string): string {
  const words = key.replace(/([a-z])([A-Z0-9])/g, '$1 $2').toLowerCase()
  return words.charAt(0).toUpperCase() + words.slice(1)
}
