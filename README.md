# chess-break

A [Claude Code](https://claude.com/claude-code) mod for **chess tactics training while Claude works**. Puzzles come from Lichess by theme, from Chess.com's daily puzzles, or from a set of 500+ shipped with the mod for offline use. The ones you miss come back for review until you've learned them, and your progress is tracked per theme. For longer waits, play a live game on Lichess against Stockfish or a person.

![A puzzle solved in the pane: the moves typed one by one, Lichess's replies, then the solved card with its themes and links](docs/puzzle.svg)

## What it does

- **Train a theme:** forks, pins, back-rank mates, rook endgames… or a mix (`/chess-break themes` lists them).
- **Review what you miss:** a puzzle failed, or solved with a hint or the solution, comes back after 1 day. Solve it cleanly and it returns after 3 days, then 7, then it's learned. Due reviews come before new puzzles.
- **No repeats of what you solved:** a puzzle solved cleanly isn't offered again as a new one, from any source (offline, once every puzzle on a theme is solved, they come again). Missed ones can come again.
- **Replay and learn:** once a puzzle ends, click any move (or `j` / `k`) to see the board at that point. 🧠 Explain asks Claude why the solution works, with a tip to remember and a fact about the pattern, plus links to practise the theme on Lichess and read about it on Wikipedia. When Claude can't answer, the pane says why (out of usage limits, busy, offline, not signed in) and Explain can be pressed again.
- **See your progress:** 📊 Progress in the pane (`p`) shows each theme's accuracy week by week over the last 4 weeks (`··▃█`), weakest first. Signed in to Lichess, each theme also shows Lichess's performance rating and first-try accuracy over 30 days. `/chess-break stats` gives the all-time numbers per theme with the same weekly bars (and, signed in, Lichess's rating), your streak and your weakest theme.
- **A clock on each puzzle:** `⏱ 0:42` on the puzzle's title line, from your first move, so a pane left open in the background doesn't count; a puzzle solved in one move has no time. Clean solves are timed, and Progress and `stats` show your average and fastest (each theme's average in `stats`).
- **Play by clicking or typing:** click a piece to see its moves (dots) and captures (tinted squares). Or type the move (`Nf3`, `nf3`, `e2e4`, French `Cf3`); the legal moves that fit show as buttons as you type: ↓ from the field reaches them, ← → walk them, Enter or a click plays one. When one move is left, the field shows it (`▶ Qxf7#`) and Enter plays it. Nothing is played until you press Enter or click.
- **A training card:** the board drawn like a printed diagram (one ink, white pieces outlined), with a sidebar for this session's results 🟩🟥, your streak 🔥, today's goal 🎯, 📊 Progress, reviews due 🔁, your top themes' accuracy, and the version.
- **What's new:** the version shows at the bottom of the sidebar. Click it (or `i`) for ℹ About: what the latest versions added, from [CHANGELOG.md](CHANGELOG.md), and a link to this page.
- **⚡ Puzzle Storm:** for a short wait, solve as many puzzles as you can in 3 minutes. They start easy and get harder. A miss costs 10 seconds, and solves in a row win time back (3 s at 5 in a row, then more). The clock starts with your first move. The puzzles come from the offline set, so none waits on the network. Your runs are kept: 📊 Progress and `stats` show the best, this week's best and the last five. Storm puzzles don't count toward progress or reviews. Open it from ⚡ Storm in the sidebar or with `/chess-break storm`.
- **A weekly card:** the first time the pane opens in a new week, a card sums up last week (Monday to Sunday): puzzles played and solved cleanly, the day streak, the best and weakest theme, and the most played themes' accuracy against the week before (↑ ↓ =). ✔ Got it (or Esc) puts it away until next week; `/chess-break week` shows it again.
- **A daily goal:** a few puzzles a day (5 by default), with today's count 🎯 and the days in a row you met it 📅.
- **Drill openings:** 📖 Openings in the sidebar (or `/chess-break opening <name>`) plays an opening's main line as a puzzle: your side's moves, the other side's answered for you. Sixteen are built in, each main line with its most common deviation: Italian Game (and Two Knights), Ruy Lopez (and Berlin), Queen's Gambit Declined (and Accepted) and London System (and against a King's Indian setup) as White; Sicilian Najdorf (and Alapin), French Winawer (and Advance), Caro-Kann (and Advance) and King's Indian (and Fianchetto) as Black. A miss brings it back until learned. Mark a few with ☑ to make your set: ▶ Drill my set (or `/chess-break opening next`) plays them in turn.
- **Endgame drills:** 🏆 Endgames (under ⚔ New game) starts a won position against Stockfish at its strongest, as a casual Lichess game: king and queen against king, king and rook against king, king and pawn with the king in front, the Lucena position, two bishops against king, bishop and knight against king, and queen against rook. Three more (🛡) are drawn positions to hold as Black: the Philidor rook ending, king against king and pawn, and a rook pawn on the seventh against a queen. A draw counts as held. Every position was checked against Lichess's tablebase. 🔄 at the end plays it again. The list marks each drill ✅ won or held, or ⏳ tried, and puts the ones not done yet first. Needs the sign-in.
- **Play a game on Lichess:** against Stockfish or a person, with clocks, in the same pane. See [Games](#games).
- **English, French, Russian and Georgian**, following Claude Code's language setting, then your system locale. The Georgian theme names are partly in English until a native speaker checks them.

The pane opens when Claude starts working and closes when Claude is done, unless you're in the middle of something: a puzzle you've started (a piece clicked, a move typed or played), or, with the keyboard in the pane, a puzzle on, a sign-in or a game's setup. A solved puzzle closes with Claude, until you ask for the next one. Screens with a way back (Progress, About, a game's setup, a finished game) have it at the top too, for a short terminal. While it's hidden, the end of the line under the prompt keeps the puzzle in view (theme, whose move, the last move, the streak), and you can answer from the prompt: `/chess-break Qxf7`, `/chess-break hint`.

## Puzzle sources

| Source | What you get |
| --- | --- |
| `lichess` (default) | a new puzzle on your theme, at your chosen difficulty |
| `chesscom` | a random puzzle from Chess.com's daily puzzle archive (no themes or ratings: its API has none) |
| `offline` | 500+ popular puzzles picked from the [Lichess puzzle database](https://database.lichess.org/#puzzles) (CC0), every training theme covered |

Pick one with `/chess-break source …` or in `/config`. When Lichess or Chess.com can't be reached, puzzles come from the offline set until it can. Missed puzzles are kept whole, so reviews work offline too.

`scripts/pick_offline.py` rebuilds the offline set from the database.

## Lichess account (optional)

`/chess-break login` (or 🔑 / `l` in the pane) signs in to Lichess for **rated puzzles** and for [games](#games): new puzzles come from your account, results count toward your puzzle rating, and the sidebar shows it (`👤 you · ⭐ 1650 (+8)`).

- **In the browser:** approve on Lichess; a one-shot listener on `127.0.0.1` (needs `python3`) catches the answer and exits. Only puzzle and board permissions are asked for (`puzzle:read`, `puzzle:write`, `board:play`).
- **Or paste a personal token** in the pane, if the browser runs on another machine.
- The token is kept in the mod's local storage and never goes into the conversation: `/chess-break login <token>` is refused for that reason.
- **Rated or casual:** `c` in the pane (beside sign out) switches puzzles to casual and back. A casual result is still sent, so the puzzle isn't offered again, but the rating doesn't move. The choice is the **Rated puzzles** option in `/config`.
- `/chess-break logout` signs out and revokes the token on Lichess. Reviews and puzzles from Chess.com or the offline set stay local.

## Chess.com account (optional)

- `/chess-break chesscom <name>` connects your public Chess.com username. Chess.com checks the name first. No password or token is asked for: Chess.com's public API is read-only.
- The sidebar then shows your current rapid, blitz, bullet and daily ratings, the ones Chess.com has, and your best tactics rating. Under them come your daily games, your move first (👉, in bold) with the time left to move, then the ones waiting on your opponent (⏳). The first 4 are listed, with +N for the rest. All of it is read when the pane opens and every 5 minutes. Press a game to see its position from your side, with links to play it on Chess.com and analyse it on Lichess. ← Back or Esc returns to the puzzle. While the pane is hidden, the line under the prompt ends with the number of games on your move (`♟ Chess.com: your move ×2`). Moves are made on Chess.com.
- One account at a time: connecting Chess.com while signed in to Lichess is refused, and a Lichess sign-in disconnects Chess.com.
- `/chess-break chesscom off` forgets the name. Chess.com puzzles work either way.

## Games

Games on Lichess, through its Board API. They need the sign-in, and `curl` (already on macOS, Windows 10 and later, and most Linux desktops) for the game's live stream. Puzzles don't need `curl`.

| Command | Game |
| --- | --- |
| `/chess-break play stockfish [1-8] [clock\|days] [white\|black\|random]` | against Stockfish, always casual. Clocks: `3+2`, `5+3`, `10+0`, `10+5`, `15+10`, `30+0`. Default: level 3, `10+0`, random |
| `/chess-break play human [clock\|days] [rated]` | against a person Lichess pairs you with, casual unless `rated`. Clocks: `10+0`, `10+5`, `15+10`, `30+0`, `30+20` (Lichess pairs apps like this one at rapid and classical only) |

Days per move, for a correspondence game: `1d`, `2d`, `3d`, `5d`, `7d`, `10d` or `14d`.

Or press 🤖 or 👤 in the pane: a setup screen offers the level, the clock or days, the colour, and casual or rated. ▶ Play starts the game. A live game against a person asks first: Lichess pairs you with a real opponent at once, so ▶ Play shows what is about to start, and only ✔ Find an opponent sends it (🔄 after a game asks the same way). The last choices come back next time, also after a game started by command.

- **Moves:** click, or type in the pane, or from the prompt (`/chess-break Nf3`), the same way as in puzzles.
- **Beside the board:** the moves between the two clocks (the latest ones when they don't fit), the pieces each side has taken, and who is ahead (`+3`). In a live game, your clock turns red under 30 seconds, with one beep if **Game sounds** is on.
- **During the game:** `/chess-break resign` (twice within three seconds), `draw` (offer, or accept the opponent's), `draw no` (decline), `abort` (before both sides have moved). The same actions are buttons in the pane.
- **Takeback:** ↩ in the pane, or `/chess-break takeback`, against Stockfish only. Stockfish takes back your move and its reply. Against a person, takebacks are not offered, and theirs are declined.
- **The live game outlives Claude's turn:** the pane stays open, the line under the prompt shows the opponent, both clocks and whose move it is, and puzzles wait. A live game still on when a new session starts comes back.
- **The opponent moved:** when the pane is hidden, a toast names the move (`♞ Stockfish level 3 played Nf6`). With **Game sounds** on in `/config`, a short sound plays too.
- **At the end:** the result, the moves to replay (click one, or `j` / `k`), a link to the game on Lichess, 🔄 another game with the same settings, or 🧩 back to puzzles. Games don't count in puzzle progress.
- **🔍 Review:** after a game (not an aborted one), see the moves that lost the most, with the better move. The analysis happens on Lichess: its API can't start one, so the pane links to the game, where you press Lichess's "Request a computer analysis" once. The pane checks every 5 seconds for 3 minutes and shows your (not the opponent's) up to 3 costliest moves, such as `14. Qxb7?? Blunder · better Nf3 · −3.2`. Click one to see the position before it. After 3 minutes, 🔄 Check again. The moves it shows come back as puzzles the next day ("🧩 Your game against …"), from the position before your move, with the better move to find, and return after 3 and 7 days like missed puzzles (**Puzzles from my games** in `/config` turns that off).
- A sign-in made before games existed has no `board:play`: the first game asks you to sign in again.

### Correspondence games

A move per Claude turn, with no clock running while you read Claude's answer. You can have any number of them, beside at most one live game.

- **Games list:** the pane's sidebar lists every game you have on at Lichess. The ones awaiting your move come first, marked 👉. Press one to show it, and ☰ to come back. `/chess-break games` lists them too.
- **When Claude starts:** a game awaiting your move comes before puzzles, the one with the least time left first. A live game comes before both.
- **When Claude is done:** the pane closes, as after a puzzle. A correspondence game has no clock to lose on.
- **The line under the prompt** says how many games await your move (`⚔ 2 games await your move`) while the pane is hidden and no puzzle is under way.
- **Kept current:** the list is read when a session starts, when the pane opens, and every five minutes. A toast says when a game you are not looking at becomes yours to move.
- **A correspondence seek** waits in Lichess's lobby. The game joins your list once someone accepts it.

Sounds play on macOS and in the desktop app. A Linux or Windows terminal plays nothing.

## Install

In Claude Code (tested on 2.1.312), one step:

```
/plugin install chess-break --marketplace 0x49D1/claude-code-chess-break
```

Or from a terminal: `claude plugin install chess-break --marketplace 0x49D1/claude-code-chess-break`. Then start a new session and run `/chess-break`: the pane opens with a puzzle. The install says some options are not set yet: they all have defaults, so changing them in `/config` (or `/plugin configure chess-break@chess-break`) is up to you.

Claude Code older than 2.1.275 needs two steps:

```
/plugin marketplace add 0x49D1/claude-code-chess-break
```

Then, as a second command:

```
/plugin install chess-break@chess-break
```

**From a clone**, give its path instead: `/plugin install chess-break --marketplace /path/to/claude-code-chess-break`. The mod is then read from that folder: `git pull` and a new session (or `/reload-plugins`) update it.

**Requirements:** nothing for puzzles. The browser sign-in to Lichess needs `python3` (pasting a token doesn't), and [games](#games) need `curl`.

**Update** (installed from GitHub): `/plugin marketplace update chess-break`, then `/plugin update chess-break`. **Remove:** `/plugin uninstall chess-break`, then `/plugin marketplace remove chess-break` if you don't keep the marketplace.

**For development**, load the clone for one session without installing: `claude --plugin-dir /path/to/claude-code-chess-break`.

## Commands

| Command | Effect |
| --- | --- |
| `/chess-break` | open the pane |
| `/chess-break <move>` | play a move: `Qxf7`, `qxf`, `e2e4`, `Cf3` |
| `/chess-break hint` / `solution` | a hint, or the rest of the solution |
| `/chess-break explain` | Claude explains the finished puzzle (one small model call; the answer also goes into the conversation) |
| `/chess-break next` (or `skip`) | next puzzle (a puzzle left after a mistake or help counts as missed) |
| `/chess-break theme <name>` | train a theme: `fork`, `back-rank-mate`, `mix`… |
| `/chess-break themes` | list the themes |
| `/chess-break opening [<name>\|next]` | list the openings, drill one (`italian`, `najdorf`, `caro-kann`…), or the next of your set |
| `/chess-break source lichess` / `chesscom` / `offline` | where puzzles come from |
| `/chess-break chesscom <name>` / `off` | connect or forget a Chess.com username |
| `/chess-break stats` | progress per theme |
| `/chess-break week` | last week's card again |
| `/chess-break storm` | a Puzzle Storm run |
| `/chess-break review` | play the puzzles due for review |
| `/chess-break play stockfish …` / `play human …` | a Lichess game, see [Games](#games) |
| `/chess-break resign` / `draw` / `draw no` / `abort` / `takeback` | during a game (`takeback` against Stockfish only) |
| `/chess-break games` | your games on Lichess, the one awaiting your move on the pane |
| `/chess-break login` / `logout` / `account` | Lichess account, for rated puzzles and games |
| `/chess-break lang auto` / `en` / `fr` / `ru` / `ka` | language |

In the pane, outside the move field: `s` solution, `p` progress, `i` about, `l` sign in. Once a puzzle is over: `n` next, `e` explain, `j` / `k` replay of the puzzle or a game, `c` rated or casual (signed in); `r` retry when a puzzle didn't load. While a puzzle is played, no key a move uses (the pieces, the files, `x`, `o`) is a shortcut, so typing `Nf3` with the keyboard on the board never skips the puzzle: 💡 Hint and ⏩ Skip are clicked then. Esc steps back from Progress, About, sign-in, a game's setup or a finished game, and closes the pane from the puzzle (it comes back as it was); in a live game it only returns the keyboard to the prompt.

## Settings (`/config`)

- **Open while Claude works** (on by default)
- **Puzzle line under the prompt** (on by default)
- **Game sounds** (off by default): in a Lichess game, a sound when the opponent moves while the pane is hidden, and one beep when your clock drops under 30 seconds; macOS and the desktop app only
- **Rated puzzles** (on by default): signed in to Lichess, puzzles count for your rating; off, they are casual
- **Puzzles from my games** (on by default): after a game's review, the moves it shows come back the next day as puzzles
- **Daily goal** (5 by default): puzzles a day to aim for, solved or missed; the pane shows `🎯 Today 3/5 · 📅 4 days in a row`, with ✅ once today is met. 0 turns it off
- **Puzzles from**: lichess, chesscom, offline
- **Difficulty**: easiest → hardest, for new Lichess puzzles
- **Language**: auto, en, fr, ru, ka

## Black pawns in Windows Terminal

The black pawn `♟` is also an emoji. Windows Terminal's default font, Cascadia, has no chess pieces, so Windows takes the pawn from its colour emoji font, and it comes out coloured and in another shape. The other pieces are not emoji and look as they should.

To get solid black pawns like the other pieces:

1. Install a monospace font that has chess pieces, such as [DejaVu Sans Mono](https://dejavu-fonts.github.io/).
2. In Windows Terminal: Settings → your profile → Appearance → Font face, pick that font, and save.

Other terminals that show a coloured pawn need the same font change. chess-break already asks for the plain pawn, and most terminals follow it.

## Development

```
claude plugin validate .
npx -p typescript tsc --noEmit -p .
claude plugin test .
claude --plugin-dir .
```

Before changing code, read [`AGENTS.md`](AGENTS.md): how the code is laid out and written, and what done means. Claude Code reads it on its own.

What comes next is in [`ROADMAP.md`](ROADMAP.md). A new version bumps `.claude-plugin/plugin.json`, adds its lines to [`CHANGELOG.md`](CHANGELOG.md), and runs `python3 scripts/release_ts.py`, which builds them into `hooks/release.ts` for the pane's What's new. On the merge to `main`, the release workflow tags `v<version>` and publishes the lines as its [GitHub release](https://github.com/0x49D1/claude-code-chess-break/releases).

| Folder | What's in it |
| --- | --- |
| `hooks/chess/` | a thin layer over chess.js: reading typed moves, completions |
| `hooks/lichess/` | Lichess addresses and answers, sign-in (PKCE, the redirect listener), the Board API's game events, the puzzle dashboard, a game's computer analysis |
| `hooks/chesscom/` | Chess.com's daily puzzle answers and a player's ratings |
| `hooks/offline/` | the shipped puzzle set (generated, CC0) |
| `hooks/training/` | an attempt at a puzzle, a game's moves and clocks, the review queue, progress, the history by day, the daily goal, solve times, themes, the changelog (no `$`, all tested directly) |
| `hooks/i18n/` | every text, one file per language, typed by `Messages` |
| `hooks/app/` | state and the actions that use `$`, the game streams through `curl` |
| `hooks/ui/` | the board and the pane: puzzles, games, setup, Progress, About, a game's review |
| `scripts/` | `pick_offline.py` builds the offline set; `release_ts.py` builds the version and changes into `hooks/release.ts`; `terminal_svg.py` turns `tmux capture-pane -e` frames into the README's animation |
| `openspec/` | each change's plan (proposal, spec, design, tasks), and the specs of what is built |
| `.github/workflows/` | `release.yml`: a tag and GitHub release for each version in `CHANGELOG.md` |
| `hooks/vendor/` | chess.js 1.4.0 (BSD-2-Clause, see `chess.js.LICENSE`), copied because a mod can only import its own files |

A few rules the mod engine enforces: a file that reads or updates the pane's state declares the atom itself; `$` goes only into `function` declarations across files, never arrow functions or object methods.

The idea of puzzles in a pane while Claude works comes from [cclichess](https://github.com/MrtnsK/cclichess) by MrtnsK. This project is a separate implementation.

Live Lichess games in the pane follow the idea of [vibe-gambit](https://github.com/PopFlamingo/vibe-gambit) by PopFlamingo: playing through Lichess's Board API while Claude works. Only the idea and Lichess's public API are shared, no code.

## Not affiliated

chess-break is not affiliated with, endorsed by or sponsored by Lichess or Chess.com. Each puzzle links back to its page on the site it comes from.

## License

MIT, see `LICENSE`. chess.js, in `hooks/vendor/`, is BSD-2-Clause.
