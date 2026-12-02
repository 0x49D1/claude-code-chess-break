import { humanize } from './messages'
import type { Messages } from './messages'
import type { Ending } from '../training/game'

// Названия тем, как их даёт Lichess по-русски.
const THEMES: Record<string, string> = {
  mix: 'Смесь', fork: 'Вилка', pin: 'Связка', skewer: 'Сквозной удар', discoveredAttack: 'Вскрытое нападение',
  doubleCheck: 'Двойной шах', sacrifice: 'Жертва', deflection: 'Отвлечение', attraction: 'Завлечение', clearance: 'Освобождение',
  interference: 'Перекрытие', intermezzo: 'Промежуточный ход', xRayAttack: 'Рентген', capturingDefender: 'Уничтожение защитника',
  hangingPiece: 'Незащищённая фигура', trappedPiece: 'Пойманная фигура', mate: 'Мат', mateIn1: 'Мат в 1 ход',
  mateIn2: 'Мат в 2 хода', mateIn3: 'Мат в 3 хода', mateIn4: 'Мат в 4 хода', mateIn5: 'Мат в 5+ ходов',
  backRankMate: 'Мат на последней горизонтали', smotheredMate: 'Спёртый мат', arabianMate: 'Арабский мат', hookMate: 'Мат крючком',
  anastasiaMate: 'Мат Анастасии', bodenMate: 'Мат Бодена', doubleBishopMate: 'Мат двумя слонами', dovetailMate: 'Мат «ласточкин хвост»',
  opening: 'Дебют', middlegame: 'Миттельшпиль', endgame: 'Эндшпиль', rookEndgame: 'Ладейный эндшпиль', pawnEndgame: 'Пешечный эндшпиль',
  bishopEndgame: 'Слоновый эндшпиль', knightEndgame: 'Коневой эндшпиль', queenEndgame: 'Ферзевый эндшпиль',
  queenRookEndgame: 'Ферзь и ладья', quietMove: 'Тихий ход', defensiveMove: 'Защитный ход', zugzwang: 'Цугцванг',
  exposedKing: 'Раскрытый король', kingsideAttack: 'Атака на королевском фланге', queensideAttack: 'Атака на ферзевом фланге',
  advancedPawn: 'Продвинутая пешка', promotion: 'Превращение', underPromotion: 'Слабое превращение', enPassant: 'Взятие на проходе',
  castling: 'Рокировка', oneMove: 'Задача в один ход', short: 'Короткая задача', long: 'Длинная задача', veryLong: 'Очень длинная задача',
  crushing: 'Решающее преимущество', advantage: 'Преимущество', equality: 'Равенство', master: 'Партия мастера',
}

// Винительный падеж: «сходи конём».
const PIECES: Record<string, string> = { p: 'пешкой', n: 'конём', b: 'слоном', r: 'ладьёй', q: 'ферзём', k: 'королём' }

const GROUPS: Record<string, string> = { tactics: 'Тактика', mates: 'Маты', phases: 'Стадии партии', ideas: 'Идеи' }

/** 1 задача, 2 задачи, 5 задач. */
function plural(n: number, one: string, few: string, many: string) {
  const ten = n % 10
  const hundred = n % 100
  const word = ten === 1 && hundred !== 11 ? one : ten >= 2 && ten <= 4 && (hundred < 12 || hundred > 14) ? few : many
  return `${n} ${word}`
}

const ENDINGS: Record<Ending, string> = { mate: ' матом', resign: ': соперник сдался', time: ' по времени', left: ': соперник ушёл', stalemate: ': пат', draw: '', aborted: '', other: '' }

export const ru: Messages = {
  side: s => (s === 'w' ? 'Белые' : 'Чёрные'),
  source: s => (s === 'lichess' ? 'Lichess' : s === 'chesscom' ? 'Chess.com' : 'офлайн-набор'),
  piece: p => PIECES[p] ?? 'фигурой',
  theme: key => THEMES[key] ?? humanize(key),
  endgame: key => ({ kq: 'Король и ферзь против короля', kr: 'Король и ладья против короля', kp: 'Король и пешка: король впереди', lucena: 'Позиция Лусены: ладья и пешка', kbb: 'Два слона против короля', kbn: 'Слон и конь против короля', kqkr: 'Ферзь против ладьи', philidor: '🛡 Позиция Филидора: удержи ладейный эндшпиль', kpdraw: '🛡 Король против короля и пешки: держи оппозицию', qpawn: '🛡 Крайняя пешка на седьмой против ферзя' })[key],
  group: key => GROUPS[key] ?? humanize(key),
  feedback(f, solver) {
    const me = solver === 'w' ? 'белых' : 'чёрных'
    const them = ru.side(solver === 'w' ? 'b' : 'w')
    switch (f.kind) {
      case 'start':
        return f.lastSan ? `${them} сыграли ${f.lastSan}. Найди лучший ход за ${me}.` : `Найди лучший ход за ${me}.`
      case 'right':
        return `${f.san}, продолжай.`
      case 'reply':
        return `${them} отвечают ${f.san}. Твой ход.`
      case 'wrong':
        return `${f.san} — не то. Попробуй ещё раз.`
      case 'illegal':
        return `«${f.text}» здесь сыграть нельзя.`
      case 'command':
        return `«${f.text}» — это команда: Esc возвращает к строке ввода.`
      case 'hint':
        return `Сходи ${ru.piece(f.piece)} с ${f.square}.`
      case 'solved':
        return f.isClean ? 'Решено!' : 'Решено с подсказкой: задача вернётся на повторение.'
      case 'revealed':
        return `${f.line.length ? `${f.line.join(' ')}. ` : ''}Задача вернётся на повторение.`
    }
  },
  pane: {
    toPlay: s => `Ход ${s === 'w' ? 'белых' : 'чёрных'}`,
    review: 'Повторение',
    session: 'Сессия',
    streak: (streak, best) => `Серия ${streak} · рекорд ${best}`,
    today: (done, goal) => `Сегодня ${done}/${goal}`,
    dayStreak: days => `${plural(days, 'день', 'дня', 'дней')} подряд`,
    progress: 'Прогресс',
    back: 'Назад',
    progressHead: 'Точность по неделям, последние 4 недели. Слабые сначала.',
    lichessHead: 'Lichess, последние 30 дней: перфоманс, точность с первой попытки',
    noRecent: 'За последние 4 недели задач не было.',
    dashboardFailed: why => `Не удалось прочитать статистику задач Lichess (${why}).`,
    whatsNew: 'Что нового',
    openings: 'Дебюты',
    openingsHead: 'Сыграй главную линию дебюта — ходы своей стороны. Ошибка вернёт её на повторение, пока не выучишь.',
    setHead: '☑ добавляет дебют в набор; ▶ тренирует набор по очереди.',
    drillSet: n => `Тренировать мой набор (${n})`,
    endgames: 'Эндшпили',
    endgamesHead: 'Против Stockfish на максимальной силе, в товарищеской партии на Lichess из позиции: выиграй за белых или удержи ничью за чёрных (🛡). Нужен вход.',
    endgamesMarks: '✅ выиграно или удержано · ⏳ пробовал, ещё нет: такие сначала.',
    summaryTitle: (from, to) => `Прошлая неделя, ${from} — ${to}`,
    summaryPlayed: (played, solved, percent) => `${plural(played, 'задача', 'задачи', 'задач')}, решено чисто: ${solved} (${percent}%)`,
    summaryStreak: (days, best) => `Дней подряд ${days} · рекорд ${best}`,
    summaryBest: (theme, percent) => `Лучше всего: ${theme} (${percent}%)`,
    summaryWeakest: (theme, percent) => `Поработать над: ${theme} (${percent}%)`,
    summaryTheme: (theme, percent, before) => `${theme}: ${percent}%${before === undefined ? ' · впервые' : ` · ${percent > before ? '↑' : percent < before ? '↓' : '='} было ${before}%`}`,
    storm: 'Шторм',
    stormHead: (time, penalty) => `Решай сколько успеешь за ${time}, сначала лёгкие. Ошибка стоит ${penalty} с. Часы пойдут с первым ходом.`,
    stormSolved: 'Решено',
    chesscomRatings: r => [r.rapid && `рапид ${r.rapid}`, r.blitz && `блиц ${r.blitz}`, r.bullet && `пуля ${r.bullet}`, r.daily && `по переписке ${r.daily}`, r.tacticsBest && `тактика, лучший ${r.tacticsBest}`].filter(Boolean).join(' · '),
    chesscomNote: note => ({ unreachable: 'Chess.com недоступен: остаются последние рейтинги.', limited: 'Chess.com просит подождать: попробую позже.', disconnected: 'Chess.com отключён: вход в Lichess.' })[note],
    chesscomDisconnected: 'Chess.com отключён: ты вошёл в Lichess, только один аккаунт за раз.',
    chesscomYourMove: 'Твой ход: сделай его на Chess.com.',
    chesscomTheirMove: 'Ждём хода соперника.',
    chesscomPlay: 'Играть на Chess.com',
    chesscomAwaiting: count => `Chess.com: твой ход ×${count}`,
    stormRuns: (best, week, last) => `Шторм: рекорд ${best}${week === undefined ? '' : ` · на этой неделе ${week}`} · последние ${last}`,
    stormCombo: combo => `${combo} подряд`,
    stormGained: seconds => `+${seconds} с`,
    stormComboHead: 'Решённые подряд задачи возвращают время: за 5 — 3 с, дальше больше.',
    stormLongest: combo => `Больше всего подряд: ${combo}`,
    stormMissed: penalty => `Ошибка: −${penalty} с`,
    stormOver: (solved, missed) => `Время! Решено ${solved}, ошибок ${missed}.`,
    stormBest: best => `Лучший результат: ${best}`,
    stormNewBest: 'Новый рекорд!',
    stormAgain: 'Ещё раз',
    gotIt: 'Понятно',
    allChanges: 'Все изменения',
    times: (average, fastest) => `Чистые решения: в среднем ${average}, быстрее всего ${fastest}`,
    dueCount: n => `${plural(n, 'задача', 'задачи', 'задач')} на повторение`,
    noneDue: 'Нечего повторять',
    hint: 'Подсказка',
    show: 'Решение',
    skip: 'Дальше',
    analyse: 'Анализ',
    promoteTo: 'Превратить в',
    moveField: 'твой ход: e2e4, Nf3…',
    noMove: 'Нет легальных ходов, начинающихся так',
    loading: 'Загрузка задачи…',
    offlineFallback: (source, why) => `${source} недоступен (${why}): пока задачи из офлайн-набора.`,
    dailyPuzzle: 'Задача дня',
    retry: 'Повторить',
    explain: 'Объяснить',
    practise: name => `Тренировать: ${name} ↗`,
    explaining: 'Claude разбирается…',
    explainFailed: why => {
      switch (why) {
        case 'limit': return 'У Claude пока закончились лимиты.'
        case 'busy': return 'Claude занят: попробуйте позже.'
        case 'offline': return 'Не удалось связаться с Claude.'
        case 'signedOut': return 'Claude Code не авторизован.'
        case 'empty': return 'Claude ничего не ответил.'
        case 'refused': return 'Запрос к Claude не отправлен.'
        case 'other': return 'Claude не смог объяснить на этот раз.'
      }
    },
    statusHint: '/chess-break <ход> или открыть',
    signIn: 'Войти',
    signInTitle: 'Вход в Lichess для рейтинговых задач и партий',
    openLichess: 'Подтвердить на Lichess ↗',
    starting: 'Запуск…',
    orPaste: 'или вставь личный токен (права на задачи и партии) и нажми Enter:',
    createToken: 'создать токен ↗',
    cancel: 'Отмена',
    signInFailed: why => `Не удалось войти (${why}).`,
    tokenStays: 'Токен остаётся на этом компьютере и не попадает в разговор.',
    signOut: 'Выйти',
  },
  game: {
    newGame: 'Новая партия',
    stockfish: level => `Stockfish, уровень ${level}`,
    person: 'С человеком',
    anonymous: 'Аноним',
    rated: 'рейтинговая',
    casual: 'товарищеская',
    searching: (clock, rated) => `Ищем соперника (${clock}, ${rated ? 'рейтинговая' : 'товарищеская'})…`,
    yourMove: 'Твой ход',
    theirMove: 'Ход соперника',
    over: (outcome, ending) => (ending === 'aborted' ? 'Партия прервана.' : `${outcome === 'win' ? 'Победа' : outcome === 'loss' ? 'Поражение' : 'Ничья'}${outcome === 'loss' && ending === 'resign' ? ': ты сдался' : ENDINGS[ending]}.`),
    drawOffered: 'Соперник предлагает ничью.',
    drawYours: 'Твоё предложение ничьей ждёт ответа.',
    accept: 'Принять',
    decline: 'Отклонить',
    resign: 'Сдаться',
    offerDraw: 'Предложить ничью',
    abort: 'Прервать',
    playAgain: 'Ещё партию',
    puzzles: 'Задачи',
    level: 'Уровень',
    clock: 'Контроль',
    colour: 'Цвет',
    random: 'Случайно',
    play: 'Играть',
    confirmSeek: (clock, rated) => `Сейчас начнётся поиск живого соперника на Lichess: партия ${clock}, ${rated ? 'на рейтинг' : 'без рейтинга'}. Часы пойдут, как только кто-то примет вызов.`,
    findOpponent: 'Найти соперника',
    games: 'Партии',
    live: 'живая',
    takeback: 'Вернуть ход',
    awaitingCount: n => `${plural(n, 'партия ждёт', 'партии ждут', 'партий ждут')} твоего хода`,
    opponentPlayed: (name, san) => `${name}: ход ${san}`,
    yourMoveAgainst: name => `Твой ход: ${name}.`,
    review: 'Разбор',
    analysisOnLichess: 'Анализ делается на Lichess: открой партию там и нажми «Запросить компьютерный анализ». Ходы для разбора появятся здесь, когда он будет готов.',
    openOnLichess: 'Открыть партию на Lichess ↗',
    waitingAnalysis: 'Ждём анализ Lichess…',
    analysisNotYet: 'У Lichess пока нет анализа этой партии.',
    checkAgain: 'Проверить снова',
    analysisFailed: why => `Не удалось прочитать анализ Lichess (${why}).`,
    noMistakes: 'Lichess не нашёл ошибок в твоих ходах.',
    costliest: 'Твои самые дорогие ходы по анализу Lichess:',
    mistake: (move, judgment, best, pawns) => `${move} ${{ Inaccuracy: 'Неточность', Mistake: 'Ошибка', Blunder: 'Зевок' }[judgment]} · лучше ${best} · −${pawns}`,
    fromGame: opponent => `Твоя партия против ${opponent}`,
    comeBack: 'Эти ходы вернутся задачами завтра.',
    note(n) {
      switch (n.kind) {
        case 'signIn': return 'Для партий нужен аккаунт Lichess: /chess-break login.'
        case 'renewSignIn': return 'Lichess отказал: войди заново, чтобы вход покрывал партии (🔑).'
        case 'needsCurl': return 'Для партий нужен curl, он не найден. Задачи работают и без него.'
        case 'limited': return 'Lichess просит не спешить: подожди минуту.'
        case 'notYourTurn': return 'Сейчас ход соперника.'
        case 'cannotAbort': return 'Обе стороны уже сходили: партию можно только сдать.'
        case 'confirmResign': return 'Нажми «Сдаться» ещё раз, чтобы сдаться.'
        case 'reconnecting': return 'Связь потеряна, переподключаемся…'
        case 'seekPosted': return 'Вызов опубликован. Партия появится в списке, когда кто-нибудь его примет.'
        case 'finishLiveFirst': return 'Сначала закончи живую партию.'
        case 'takebackStockfishOnly': return 'Ход можно вернуть только против Stockfish.'
        case 'illegal': return `«${n.text}» здесь сыграть нельзя.`
        case 'refused': return `Lichess отказал: ${n.text}.`
        case 'failed': return `Lichess недоступен (${n.text}).`
      }
    },
  },
  command: {
    description: 'Тренировка шахматной тактики: открыть панель, выбрать тему, посмотреть прогресс',
    usage: '[<ход>|hint|solution|explain|next|theme <тема>|themes|opening <name|next>|source lichess|chesscom|offline|stats|week|storm|chesscom <name>|review|play stockfish|human|resign|draw|abort|takeback|games|login|logout|account|lang auto|en|fr|ru|ka]',
    opened: 'Панель тренировки открыта.',
    next: 'Новая задача.',
    noPuzzle: 'Задачи нет. Открой: /chess-break.',
    explainLater: 'Объяснение — после того, как задача закончится.',
    themeSet: name => `Тренировка: ${name}. Следующая задача — на эту тему.`,
    openingsList: 'Дебюты: /chess-break opening <название>, затем главная линия в панели.',
    openingStarted: (name, side) => `${name} · ${side}: в панели.`,
    noOpening: name => `Нет дебюта «${name}».`,
    noOpeningSet: 'В наборе пока нет дебютов: отметь их ☑ в 📖 Дебюты.',
    unknownTheme: typed => `Темы «${typed}» нет. Список: /chess-break themes.`,
    themesTitle: 'Темы для /chess-break theme <тема> (или mix):',
    statsHead: (streak, best, due) => `Серия ${streak}, рекорд ${best}. ${due}.`,
    weakest: (name, key) => `Слабее всего: ${name}. Попробуй /chess-break theme ${key}.`,
    noStats: 'Задач пока нет. Открой панель: /chess-break.',
    reviewDue: due => `${due}: следующими будут они.`,
    reviewNone: 'Повторять нечего. Нерешённые задачи возвращаются сюда на следующий день.',
    weekNone: 'На прошлой неделе задач не было, итогов нет.',
    weekShown: 'Итоги прошлой недели открыты в панели.',
    weekBehind: 'Итоги прошлой недели появятся, когда закроешь партию, её настройку или вход.',
    stormBehind: 'Шторм задач можно начать, когда закроешь партию, её настройку или вход.',
    stormStarted: 'Шторм задач открыт в панели: часы пойдут с первым ходом.',
    chesscom: (result, name) => ({ connected: `Chess.com подключён как ${name}: рейтинги в панели.`, unknown: `Игрока Chess.com с именем ${name} нет.`, unreachable: 'Chess.com недоступен: ничего не сохранено.', lichessSignedIn: 'Вход в Lichess выполнен: только один аккаунт за раз. Сначала выйди: /chess-break logout.' })[result],
    chesscomIs: name => `Chess.com подключён как ${name}. /chess-break chesscom off его забудет.`,
    chesscomOff: 'Chess.com отключён. Задачи Chess.com по-прежнему работают.',
    stormScore: (solved, missed) => `⚡ решено ${solved}, ошибок ${missed}`,
    langSet: lang => `Язык: ${lang}.`,
    sourceSet: name => `Задачи: ${name}.`,
    noThemesOnChesscom: 'У задач Chess.com нет тем: тема работает с Lichess и офлайн-набором.',
    claudeDoneFinish: 'Claude закончил. Дореши задачу.',
    loginStarted: url => `Подтверди на Lichess: ${url}\nИли вставь личный токен в панели.`,
    loginNoListener: 'Не удалось запустить приём входа (нужен python3): вставь токен в панели.',
    noTokenInCommand: 'Не пиши токен в команде — он попадёт в разговор. Вставь его в панели.',
    signedIn: (name, rating) => `Вход выполнен: ${name}${rating ? `, рейтинг в задачах ${rating}` : ''}.`,
    notSignedIn: 'Вход не выполнен. /chess-break login — для рейтинговых задач.',
    loggedOut: 'Выход выполнен; токен отозван на Lichess.',
    playUsage: '/chess-break play stockfish [1-8] [контроль|дни] [white|black|random] или play human [контроль|дни] [rated]',
    badLevel: 'Уровни Stockfish — от 1 до 8.',
    badClock: clocks => `Контроль против Stockfish: ${clocks}.`,
    badSeekClock: clocks => `Lichess подбирает соперников таким приложениям только в рапиде и классике: ${clocks}.`,
    aiStarted: (level, clock) => `Партия против Stockfish, уровень ${level} (${clock}), — в панели.`,
    seekStarted: (clock, rated) => `Ищем соперника (${clock}, ${rated ? 'рейтинговая' : 'товарищеская'}): партия откроется в панели.`,
    noGame: 'Партии нет. /chess-break play stockfish или play human.',
    resigned: 'Ты сдался.',
    drawOffered: 'Ничья предложена.',
    drawAccepted: 'Ничья принята.',
    drawDeclined: 'Ничья отклонена.',
    aborted: 'Партия прервана.',
    takebackAsked: 'Просьба вернуть ход отправлена.',
    gamesNone: 'На Lichess нет идущих партий.',
    gameGoesOn: 'Claude закончил. Партия продолжается.',
  },
}
