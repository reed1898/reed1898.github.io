const names = '天 地 人 鹅 梅花 长三 板凳 斧头 红头 高脚 铜锤 杂九 杂八 杂七 杂五 二四 丁三'.split(
  ' ',
)
const faces = '66 11 44 13 55 33 22 56 46 16 15 45/36 26/35 25/34 14/23 24 12'.split(' ')

export const tiles = faces.flatMap((face, i) => {
  const variants = i < 11 ? [face, face] : face.split('/')
  return variants.map((code, j) => {
    const [top, bottom] = [...code].map(Number)
    return {
      id: i === 16 ? 31 : i * 2 + j,
      name: names[i],
      family: i < 11 ? '文' : '武',
      top,
      bottom,
      value: top + bottom,
      strength: Math.max(15 - i, 0),
    }
  })
})

// Level is the primary comparison key. Zero deliberately ignores both tiles.
export const levels = [
  ...[...'零一二三四五六七八九'].map((n) => n + '点'),
  '地高九',
  '天高九',
  '地杠',
  '天杠',
  '地王',
  '天王',
  '杂五对',
  '杂七对',
  '杂八对',
  '杂九对',
  '双铜锤',
  '双高脚',
  '双红头',
  '双斧头',
  '双板凳',
  '双长三',
  '双梅',
  '双鹅',
  '双人',
  '双地',
  '双天',
  '至尊',
]

export function hand(a, b) {
  const [high, low] = a < b ? [tiles[a], tiles[b]] : [tiles[b], tiles[a]]
  let level, wild
  if (high.strength === low.strength) {
    level = high.strength ? 15 + high.strength : 31
  } else if (high.strength >= 14 && low.value >= 7 && low.value <= 9) {
    level = 10 + (low.value - 7) * 2 + (high.strength - 14)
  } else if (!low.strength) {
    const three = (high.value + 3) % 10
    const six = (high.value + 6) % 10
    level = Math.max(three, six)
    wild = low.name + '作' + (three > six ? '三' : '六')
  } else {
    level = (high.value + low.value) % 10
  }
  return { ids: [high.id, low.id], high, level, label: levels[level], wild }
}

export function compare(left, right) {
  return left.level - right.level || (left.level ? left.high.strength - right.high.strength : 0)
}

export function choices(cards) {
  const [a, b, c, d] = [...cards].sort((x, y) => x - y)
  return [
    [b, c, d],
    [c, b, d],
    [d, b, c],
  ].map(([mate, x, y]) => {
    const one = hand(a, mate),
      two = hand(x, y)
    return compare(one, two) <= 0 ? [one, two] : [two, one]
  })
}

export function best(options) {
  return options.reduce((left, right) =>
    (compare(left[0], right[0]) || compare(left[1], right[1])) >= 0 ? left : right,
  )
}

export function duel(player, bank) {
  const difference = compare(player, bank)
  const win = difference > 0
  const winner = win ? '你' : '庄家'
  const [strong, weak] = win ? [player, bank] : [bank, player]
  let reason
  if (player.level !== bank.level) reason = strong.label + '大于' + weak.label
  else if (!player.level) reason = '双方零点，庄家赢'
  else if (!difference) reason = '同为' + player.label + '，最大单牌同级，庄家赢'
  else
    reason =
      '同为' +
      player.label +
      '，' +
      winner +
      '最大单牌「' +
      strong.high.name +
      '」胜过「' +
      weak.high.name +
      '」'
  return { player, bank, win, reason }
}

export function shuffle(random = Math.random) {
  const deck = tiles.map((tile) => tile.id)
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

export function showdown(round) {
  const player = choices(round.cards.slice(0, 4))[round.pick]
  const bank = best(choices(round.cards.slice(4)))
  const hands = player.map((h, i) => duel(h, bank[i]))
  const result = ['loss', 'draw', 'win'][hands.filter((h) => h.win).length]
  const delta = { win: 1, draw: 0, loss: -1 }[result] * round.bet
  return { hands, result, delta }
}

export const emptyStats = () => ({ games: 0, win: 0, loss: 0, draw: 0, max: 0 })
export const initial = () => ({ balance: 10000, stats: emptyStats(), round: null, last: 100 })
export const limit = (balance) => Math.min(balance, 1000)
const valid = (bet, balance) => Number.isInteger(bet) && bet >= 1 && bet <= limit(balance)

export function deal(state, bet, deck = shuffle()) {
  if (state.round || !valid(bet, state.balance)) return state
  return { ...state, last: bet, round: { cards: deck.slice(0, 8), pick: 0, stage: 'arrange', bet } }
}

export function advance(state, action, pick) {
  const { round, stats, balance } = state
  if (action === 'clear') return { ...state, stats: emptyStats() }
  if (action === 'reset' && !balance && round?.stage !== 'front' && round?.stage !== 'arrange')
    return { ...initial(), stats }
  if (!round) return state
  if (round.stage === 'arrange') {
    if (action === 'choose' && [0, 1, 2].includes(pick))
      return { ...state, round: { ...round, pick } }
    if (action === 'open') return { ...state, round: { ...round, stage: 'front' } }
  }
  if (round.stage === 'front' && action === 'finish') {
    const { delta, result } = showdown(round)
    return {
      ...state,
      balance: balance + delta,
      round: { ...round, stage: 'done' },
      stats: {
        ...stats,
        games: stats.games + 1,
        [result]: stats[result] + 1,
        max: Math.max(stats.max, delta),
      },
    }
  }
  if (round.stage === 'done' && action === 'next') return { ...state, round: null }
  return state
}

const natural = (n) => Number.isSafeInteger(n) && n >= 0
export function restore(raw) {
  try {
    const { balance, stats, round, last } = JSON.parse(raw)
    const { games, win, loss, draw, max } = stats
    if (
      ![balance, games, win, loss, draw, max].every(natural) ||
      games !== win + loss + draw ||
      max > 1000 ||
      Boolean(win) !== Boolean(max) ||
      !valid(last, 1000)
    )
      return initial()
    if (round !== null) {
      const { cards, pick, stage, bet } = round
      if (
        !Array.isArray(cards) ||
        cards.length !== 8 ||
        new Set(cards).size !== 8 ||
        !cards.every((id) => natural(id) && id < 32) ||
        ![0, 1, 2].includes(pick) ||
        !['arrange', 'front', 'done'].includes(stage) ||
        bet !== last ||
        !valid(bet, stage === 'done' ? 1000 : balance)
      )
        return initial()
    }
    return { balance, stats: { games, win, loss, draw, max }, round, last }
  } catch {
    return initial()
  }
}
