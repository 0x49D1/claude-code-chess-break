import { EN_THEMES } from './en'
import { humanize } from './messages'
import type { Messages } from './messages'
import type { Ending } from '../training/game'

// Themes with a settled Georgian name; the others keep Lichess's English one until a speaker checks them.
const THEMES: Record<string, string> = {
  mix: 'შერეული', fork: 'ჩანგალი', pin: 'შეკვრა', doubleCheck: 'ორმაგი ქიში', sacrifice: 'მსხვერპლი',
  mate: 'მატი', mateIn1: 'მატი 1 სვლით', mateIn2: 'მატი 2 სვლით', mateIn3: 'მატი 3 სვლით', mateIn4: 'მატი 4 სვლით',
  mateIn5: 'მატი 5+ სვლით', backRankMate: 'მატი უკანა ხაზზე', opening: 'დებიუტი', middlegame: 'შუათამაში',
  endgame: 'ენდშპილი', rookEndgame: 'ეტლების ენდშპილი', pawnEndgame: 'პაიკების ენდშპილი', bishopEndgame: 'კუების ენდშპილი',
  knightEndgame: 'მხედრების ენდშპილი', queenEndgame: 'ლაზიერების ენდშპილი', zugzwang: 'ცუგცვანგი', promotion: 'გადაქცევა',
  castling: 'როქი',
}

// Instrumental: „გაიარე მხედრით“.
const PIECES: Record<string, string> = { p: 'პაიკით', n: 'მხედრით', b: 'კუთი', r: 'ეტლით', q: 'ლაზიერით', k: 'მეფით' }

const GROUPS: Record<string, string> = { tactics: 'ტაქტიკა', mates: 'მატები', phases: 'თამაშის ეტაპები', ideas: 'იდეები' }

const ENDINGS: Record<Ending, string> = { mate: ': მატი', resign: ': დანებება', time: ': დრო ამოიწურა', left: ': მოწინააღმდეგე წავიდა', stalemate: ': პატი', draw: '', aborted: '', other: '' }

export const ka: Messages = {
  side: s => (s === 'w' ? 'თეთრები' : 'შავები'),
  source: s => (s === 'lichess' ? 'Lichess' : s === 'chesscom' ? 'Chess.com' : 'ოფლაინ ნაკრები'),
  piece: p => PIECES[p] ?? 'ფიგურით',
  theme: key => THEMES[key] ?? EN_THEMES[key] ?? humanize(key),
  endgame: key => ({ kq: 'მეფე და ლაზიერი მეფის წინააღმდეგ', kr: 'მეფე და ეტლი მეფის წინააღმდეგ', kp: 'მეფე და პაიკი: მეფე წინ', lucena: 'ლუსენას პოზიცია: ეტლი და პაიკი', kbb: 'ორი კუ მეფის წინააღმდეგ', kbn: 'კუ და მხედარი მეფის წინააღმდეგ', kqkr: 'ლაზიერი ეტლის წინააღმდეგ', philidor: '🛡 ფილიდორის პოზიცია: შეინარჩუნე ეტლების ენდშპილი', kpdraw: '🛡 მეფე მეფისა და პაიკის წინააღმდეგ: შეინარჩუნე ოპოზიცია', qpawn: '🛡 კიდის პაიკი მეშვიდეზე ლაზიერის წინააღმდეგ' })[key],
  group: key => GROUPS[key] ?? humanize(key),
  feedback(f, solver) {
    const forMe = solver === 'w' ? 'თეთრებისთვის' : 'შავებისთვის'
    const them = ka.side(solver === 'w' ? 'b' : 'w')
    switch (f.kind) {
      case 'start':
        return f.lastSan ? `${them} ითამაშეს ${f.lastSan}. იპოვე საუკეთესო სვლა ${forMe}.` : `იპოვე საუკეთესო სვლა ${forMe}.`
      case 'right':
        return `${f.san}, გააგრძელე.`
      case 'reply':
        return `${them} პასუხობენ ${f.san}. შენი სვლაა.`
      case 'wrong':
        return `${f.san} სწორი სვლა არ არის. სცადე კიდევ.`
      case 'illegal':
        return `„${f.text}“ აქ ვერ ითამაშება.`
      case 'command':
        return `„${f.text}“ ბრძანებაა: Esc აბრუნებს ბრძანების ველში.`
      case 'hint':
        return `გაიარე ${ka.piece(f.piece)} ${f.square}-დან.`
      case 'solved':
        return f.isClean ? 'ამოხსნილია!' : 'ამოხსნილია დახმარებით: ამოცანა გასამეორებლად დაბრუნდება.'
      case 'revealed':
        return `${f.line.length ? `${f.line.join(' ')}. ` : ''}ამოცანა გასამეორებლად დაბრუნდება.`
    }
  },
  pane: {
    toPlay: s => `${s === 'w' ? 'თეთრების' : 'შავების'} სვლაა`,
    review: 'გამეორება',
    session: 'სესია',
    streak: (streak, best) => `სერია ${streak} · რეკორდი ${best}`,
    today: (done, goal) => `დღეს ${done}/${goal}`,
    dayStreak: days => `${days} დღე ზედიზედ`,
    progress: 'პროგრესი',
    back: 'უკან',
    progressHead: 'სიზუსტე კვირების მიხედვით, ბოლო 4 კვირა. სუსტები პირველად.',
    lichessHead: 'Lichess, ბოლო 30 დღე: შედეგის რეიტინგი, სიზუსტე პირველი ცდით',
    noRecent: 'ბოლო 4 კვირაში ამოცანები არ ყოფილა.',
    dashboardFailed: why => `Lichess-ის ამოცანების სტატისტიკა ვერ წავიკითხეთ (${why}).`,
    whatsNew: 'რა არის ახალი',
    openings: 'დებიუტები',
    openingsHead: 'ითამაშე დებიუტის მთავარი ვარიანტი, შენი მხარის სვლები. შეცდომა მას დააბრუნებს, სანამ არ ისწავლი.',
    setHead: '☑ დებიუტს ნაკრებში ამატებს; ▶ ნაკრებს რიგრიგობით ავარჯიშებს.',
    drillSet: n => `ჩემი ნაკრების ვარჯიში (${n})`,
    endgames: 'ენდშპილები',
    endgamesHead: 'Stockfish-ის წინააღმდეგ მის სრულ ძალაზე, ამხანაგურ პარტიაში Lichess-ზე ამ პოზიციიდან: მოიგე თეთრებით, ან შეინარჩუნე ფრე შავებით (🛡). საჭიროა შესვლა.',
    endgamesMarks: '✅ მოგებული ან შენარჩუნებული · ⏳ ნაცადი, ჯერ არა: ესენი პირველად.',
    summaryTitle: (from, to) => `გასული კვირა, ${from} – ${to}`,
    summaryPlayed: (played, solved, percent) => `ამოცანები: ${played}, სუფთად ამოხსნილი: ${solved} (${percent}%)`,
    summaryStreak: (days, best) => `დღეები ზედიზედ ${days} · რეკორდი ${best}`,
    summaryBest: (theme, percent) => `საუკეთესო: ${theme} (${percent}%)`,
    summaryWeakest: (theme, percent) => `სავარჯიშო: ${theme} (${percent}%)`,
    summaryTheme: (theme, percent, before) => `${theme}: ${percent}%${before === undefined ? ' · ახალი' : ` · ${percent > before ? '↑' : percent < before ? '↓' : '='} იყო ${before}%`}`,
    storm: 'შტორმი',
    stormHead: (time, penalty) => `რაც შეიძლება მეტი ${time}-ში, ჯერ მარტივები. შეცდომა ${penalty} წმ ღირს. საათი პირველი სვლით ირთვება.`,
    stormSolved: 'ამოხსნილია',
    chesscomRatings: r => [r.rapid && `რაპიდი ${r.rapid}`, r.blitz && `ბლიცი ${r.blitz}`, r.bullet && `ბულეტი ${r.bullet}`, r.daily && `დღიური ${r.daily}`, r.tacticsBest && `ტაქტიკა, საუკეთესო ${r.tacticsBest}`].filter(Boolean).join(' · '),
    chesscomNote: note => ({ unreachable: 'Chess.com მიუწვდომელია: ბოლო რეიტინგები რჩება.', limited: 'Chess.com ლოდინს ითხოვს: მოგვიანებით ვცდი.', disconnected: 'Chess.com გაითიშა: Lichess-ში შესვლა.' })[note],
    chesscomDisconnected: 'Chess.com გაითიშა: Lichess-ში შეხვედი, ერთ ჯერზე ერთი ანგარიში.',
    chesscomYourMove: 'შენი სვლაა: ითამაშე Chess.com-ზე.',
    chesscomTheirMove: 'ველოდებით მეტოქის სვლას.',
    chesscomPlay: 'თამაში Chess.com-ზე',
    chesscomAwaiting: count => `Chess.com: შენი სვლა ×${count}`,
    stormRuns: (best, week, last) => `შტორმი: რეკორდი ${best}${week === undefined ? '' : ` · ამ კვირას ${week}`} · ბოლო ${last}`,
    stormCombo: combo => `${combo} ზედიზედ`,
    stormGained: seconds => `+${seconds} წმ`,
    stormComboHead: 'ზედიზედ ამოხსნილი ამოცანები დროს აბრუნებს: 5 — 3 წმ, შემდეგ მეტი.',
    stormLongest: combo => `ყველაზე მეტი ზედიზედ: ${combo}`,
    stormMissed: penalty => `შეცდომა: −${penalty} წმ`,
    stormOver: (solved, missed) => `დრო ამოიწურა! ამოხსნილი ${solved}, შეცდომა ${missed}.`,
    stormBest: best => `საუკეთესო შედეგი: ${best}`,
    stormNewBest: 'ახალი რეკორდი!',
    stormAgain: 'თავიდან',
    gotIt: 'გასაგებია',
    allChanges: 'ყველა ცვლილება',
    times: (average, fastest) => `სუფთა ამოხსნები: საშუალოდ ${average}, ყველაზე სწრაფი ${fastest}`,
    dueCount: n => `${n} ამოცანა გასამეორებლად`,
    noneDue: 'გასამეორებელი არაფერია',
    hint: 'მინიშნება',
    show: 'ამოხსნა',
    skip: 'შემდეგი',
    analyse: 'ანალიზი',
    promoteTo: 'გადაქცევა',
    moveField: 'შენი სვლა: e2e4, Nf3…',
    noMove: 'ასე დაწყებული წესიერი სვლა არ არსებობს',
    loading: 'ამოცანა იტვირთება…',
    offlineFallback: (source, why) => `${source} მიუწვდომელია (${why}): ჯერჯერობით ოფლაინ ამოცანები.`,
    dailyPuzzle: 'დღის ამოცანა',
    retry: 'ხელახლა',
    explain: 'ახსნა',
    practise: name => `ივარჯიშე: ${name} ↗`,
    explaining: 'Claude ათვალიერებს…',
    explainFailed: why => {
      switch (why) {
        case 'limit': return 'Claude-ის ლიმიტი ამ ეტაპზე ამოიწურა.'
        case 'busy': return 'Claude დაკავებულია: სცადეთ მოგვიანებით.'
        case 'offline': return 'Claude-თან დაკავშირება ვერ მოხერხდა.'
        case 'signedOut': return 'Claude Code-ში შესული არ ხართ.'
        case 'empty': return 'Claude-მა პასუხი არ გასცა.'
        case 'refused': return 'მოთხოვნა Claude-თან არ გაიგზავნა.'
        case 'other': return 'Claude-მა ამჯერად ვერ ახსნა.'
      }
    },
    statusHint: '/chess-break <სვლა> ან გახსნა',
    signIn: 'შესვლა',
    signInTitle: 'შესვლა Lichess-ზე რეიტინგული ამოცანებისა და პარტიებისთვის',
    openLichess: 'დაადასტურე Lichess-ზე ↗',
    starting: 'იწყება…',
    orPaste: 'ან ჩასვი პირადი ტოკენი (ამოცანებისა და პარტიების უფლებით) და დააჭირე Enter-ს:',
    createToken: 'ტოკენის შექმნა ↗',
    cancel: 'გაუქმება',
    signInFailed: why => `შესვლა ვერ მოხერხდა (${why}).`,
    tokenStays: 'ტოკენი ამ კომპიუტერზე რჩება და საუბარში არ ხვდება.',
    signOut: 'გასვლა',
  },
  game: {
    newGame: 'ახალი პარტია',
    stockfish: level => `Stockfish, დონე ${level}`,
    person: 'ადამიანთან',
    anonymous: 'ანონიმი',
    rated: 'სარეიტინგო',
    casual: 'ამხანაგური',
    searching: (clock, rated) => `ვეძებთ მოწინააღმდეგეს (${clock}, ${rated ? 'სარეიტინგო' : 'ამხანაგური'})…`,
    yourMove: 'შენი სვლაა',
    theirMove: 'მოწინააღმდეგის სვლაა',
    over: (outcome, ending) => (ending === 'aborted' ? 'პარტია შეწყდა.' : `${outcome === 'win' ? 'მოიგე' : outcome === 'loss' ? 'წააგე' : 'ფრე'}${ENDINGS[ending]}.`),
    drawOffered: 'მოწინააღმდეგე ფრეს გთავაზობს.',
    drawYours: 'შენი ფრეს შეთავაზება პასუხს ელოდება.',
    accept: 'მიღება',
    decline: 'უარი',
    resign: 'დანებება',
    offerDraw: 'ფრეს შეთავაზება',
    abort: 'შეწყვეტა',
    playAgain: 'კიდევ ერთი',
    puzzles: 'ამოცანები',
    level: 'დონე',
    clock: 'კონტროლი',
    colour: 'ფერი',
    random: 'შემთხვევითი',
    play: 'თამაში',
    confirmSeek: (clock, rated) => `ახლა Lichess-ზე ნამდვილი მეტოქის ძებნა დაიწყება: ცოცხალი პარტია ${clock}, ${rated ? 'სარეიტინგო' : 'ამხანაგური'}. საათი ჩაირთვება, როგორც კი ვინმე დათანხმდება.`,
    findOpponent: 'მეტოქის პოვნა',
    games: 'პარტიები',
    live: 'ცოცხალი',
    takeback: 'სვლის დაბრუნება',
    awaitingCount: n => `${n} პარტია შენს სვლას ელოდება`,
    opponentPlayed: (name, san) => `${name} — სვლა ${san}`,
    yourMoveAgainst: name => `შენი სვლაა: ${name}.`,
    review: 'განხილვა',
    analysisOnLichess: 'ანალიზი Lichess-ზე ხდება: გახსენი პარტია იქ და დააჭირე „კომპიუტერული ანალიზის მოთხოვნას“. განსახილველი სვლები აქ გამოჩნდება, როცა მზად იქნება.',
    openOnLichess: 'პარტიის გახსნა Lichess-ზე ↗',
    waitingAnalysis: 'ველოდებით Lichess-ის ანალიზს…',
    analysisNotYet: 'Lichess-ს ამ პარტიის ანალიზი ჯერ არ აქვს.',
    checkAgain: 'თავიდან შემოწმება',
    analysisFailed: why => `Lichess-ის ანალიზი ვერ წავიკითხეთ (${why}).`,
    noMistakes: 'Lichess-მა შენს სვლებში შეცდომა ვერ იპოვა.',
    costliest: 'შენი ყველაზე ძვირი სვლები, Lichess-ის ანალიზით:',
    mistake: (move, judgment, best, pawns) => `${move} ${{ Inaccuracy: 'უზუსტობა', Mistake: 'შეცდომა', Blunder: 'უხეში შეცდომა' }[judgment]} · უკეთესი ${best} · −${pawns}`,
    fromGame: opponent => `შენი პარტია: ${opponent}`,
    comeBack: 'ეს სვლები ხვალ ამოცანებად დაბრუნდება.',
    note(n) {
      switch (n.kind) {
        case 'signIn': return 'პარტიებისთვის Lichess-ის ანგარიშია საჭირო: /chess-break login.'
        case 'renewSignIn': return 'Lichess-მა უარი თქვა: ხელახლა შედი, რომ შესვლა პარტიებსაც მოიცავდეს (🔑).'
        case 'needsCurl': return 'პარტიებისთვის curl არის საჭირო და ის ვერ მოიძებნა. ამოცანები მის გარეშეც მუშაობს.'
        case 'limited': return 'Lichess გთხოვს შენელებას: მოიცადე ერთი წუთი.'
        case 'notYourTurn': return 'ახლა მოწინააღმდეგის სვლაა.'
        case 'cannotAbort': return 'ორივე მხარემ უკვე იარა: ახლა მხოლოდ დანებება შეიძლება.'
        case 'confirmResign': return 'დასანებებლად კიდევ ერთხელ დააჭირე „დანებებას“.'
        case 'reconnecting': return 'კავშირი გაწყდა, ხელახლა ვუკავშირდებით…'
        case 'seekPosted': return 'გამოწვევა გამოქვეყნდა. პარტია შენს სიაში გამოჩნდება, როცა ვინმე მიიღებს.'
        case 'finishLiveFirst': return 'ჯერ მიმდინარე პარტია დაასრულე.'
        case 'takebackStockfishOnly': return 'სვლის დაბრუნება მხოლოდ Stockfish-თან შეიძლება.'
        case 'illegal': return `„${n.text}“ აქ ვერ ითამაშება.`
        case 'refused': return `Lichess-მა უარი თქვა: ${n.text}.`
        case 'failed': return `Lichess მიუწვდომელია (${n.text}).`
      }
    },
  },
  command: {
    description: 'ჭადრაკის ტაქტიკის ვარჯიში: პანელის გახსნა, თემის არჩევა, პროგრესის ნახვა',
    usage: '[<სვლა>|hint|solution|explain|next|theme <თემა>|themes|opening <name|next>|source lichess|chesscom|offline|stats|week|storm|chesscom <name>|review|play stockfish|human|resign|draw|abort|takeback|games|login|logout|account|lang auto|en|fr|ru|ka]',
    opened: 'სავარჯიშო პანელი გაიხსნა.',
    next: 'ახალი ამოცანა.',
    noPuzzle: 'ამოცანა არ არის. გახსენი: /chess-break.',
    explainLater: 'ახსნა ამოცანის დასრულების შემდეგ იქნება.',
    themeSet: name => `ვარჯიში: ${name}. შემდეგი ამოცანა ამ თემაზე იქნება.`,
    openingsList: 'დებიუტები: /chess-break opening <სახელი>, შემდეგ მისი მთავარი ვარიანტი პანელში.',
    openingStarted: (name, side) => `${name} · ${side}: პანელში.`,
    noOpening: name => `დებიუტი „${name}“ არ არის.`,
    noOpeningSet: 'ნაკრებში ჯერ დებიუტები არ არის: მონიშნე ☑-ით 📖 დებიუტებში.',
    unknownTheme: typed => `თემა „${typed}“ არ არსებობს. სია: /chess-break themes.`,
    themesTitle: 'თემები /chess-break theme <თემა> ბრძანებისთვის (ან mix):',
    statsHead: (streak, best, due) => `სერია ${streak}, რეკორდი ${best}. ${due}.`,
    weakest: (name, key) => `ყველაზე სუსტი: ${name}. სცადე /chess-break theme ${key}.`,
    noStats: 'ამოცანები ჯერ არ არის. გახსენი პანელი: /chess-break.',
    reviewDue: due => `${due}: შემდეგი ამოცანები ესენი იქნება.`,
    reviewNone: 'გასამეორებელი არაფერია. გამოტოვებული ამოცანები აქ მეორე დღეს ბრუნდება.',
    weekNone: 'გასულ კვირას ამოცანები არ ყოფილა, შეჯამება არ არის.',
    weekShown: 'გასული კვირის შეჯამება პანელშია.',
    weekBehind: 'გასული კვირის შეჯამება გამოჩნდება, როცა თამაშს, მის პარამეტრებს ან შესვლას დახურავ.',
    stormBehind: 'ამოცანების შტორმი დაიწყება, როცა თამაშს, მის პარამეტრებს ან შესვლას დახურავ.',
    stormStarted: 'ამოცანების შტორმი პანელშია: საათი პირველი სვლით ირთვება.',
    chesscom: (result, name) => ({ connected: `Chess.com დაკავშირებულია როგორც ${name}: რეიტინგები პანელშია.`, unknown: `Chess.com-ზე მოთამაშე ${name} არ არსებობს.`, unreachable: 'Chess.com მიუწვდომელია: არაფერი შეინახა.', lichessSignedIn: 'Lichess-ში შესული ხარ: ერთ ჯერზე ერთი ანგარიში. ჯერ გამოდი: /chess-break logout.' })[result],
    chesscomIs: name => `Chess.com დაკავშირებულია როგორც ${name}. /chess-break chesscom off დაივიწყებს.`,
    chesscomOff: 'Chess.com გათიშულია. Chess.com-ის ამოცანები კვლავ მუშაობს.',
    stormScore: (solved, missed) => `⚡ ამოხსნილი ${solved}, შეცდომა ${missed}`,
    langSet: lang => `ენა: ${lang}.`,
    sourceSet: name => `ამოცანები: ${name}.`,
    noThemesOnChesscom: 'Chess.com-ის ამოცანებს თემები არ აქვს: თემა მოქმედებს Lichess-ით ან ოფლაინ ნაკრებით.',
    claudeDoneFinish: 'Claude-მა დაასრულა. დაამთავრე ამოცანა.',
    loginStarted: url => `დაადასტურე Lichess-ზე: ${url}\nან ჩასვი პირადი ტოკენი პანელში.`,
    loginNoListener: 'შესვლის მიმღები ვერ ჩაირთო (საჭიროა python3): ჩასვი ტოკენი პანელში.',
    noTokenInCommand: 'ტოკენს ბრძანებაში ნუ ჩაწერ — საუბარში მოხვდება. ჩასვი პანელში.',
    signedIn: (name, rating) => `შესული ხარ როგორც ${name}${rating ? `, ამოცანების რეიტინგი ${rating}` : ''}.`,
    notSignedIn: 'არ ხარ შესული. /chess-break login — რეიტინგული ამოცანებისთვის.',
    loggedOut: 'გამოხვედი; ტოკენი Lichess-ზე გაუქმდა.',
    playUsage: '/chess-break play stockfish [1-8] [კონტროლი|დღეები] [white|black|random] ან play human [კონტროლი|დღეები] [rated]',
    badLevel: 'Stockfish-ის დონეები 1-დან 8-მდეა.',
    badClock: clocks => `დროის კონტროლი Stockfish-თან: ${clocks}.`,
    badSeekClock: clocks => `Lichess ასეთ აპებს მოწინააღმდეგეს მხოლოდ რაპიდსა და კლასიკაში უძებნის: ${clocks}.`,
    aiStarted: (level, clock) => `პარტია Stockfish-თან, დონე ${level} (${clock}), პანელშია.`,
    seekStarted: (clock, rated) => `ვეძებთ მოწინააღმდეგეს (${clock}, ${rated ? 'სარეიტინგო' : 'ამხანაგური'}): პარტია პანელში გაიხსნება.`,
    noGame: 'პარტია არ მიმდინარეობს. /chess-break play stockfish ან play human.',
    resigned: 'დანებდი.',
    drawOffered: 'ფრე შეთავაზებულია.',
    drawAccepted: 'ფრე მიღებულია.',
    drawDeclined: 'ფრეზე უარი ითქვა.',
    aborted: 'პარტია შეწყდა.',
    takebackAsked: 'სვლის დაბრუნება მოთხოვნილია.',
    gamesNone: 'Lichess-ზე მიმდინარე პარტია არ არის.',
    gameGoesOn: 'Claude-მა დაასრულა. შენი პარტია გრძელდება.',
  },
}
