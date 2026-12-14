import {
  tiles,
  levels,
  hand,
  choices,
  best,
  deal,
  showdown,
  advance,
  limit,
  restore,
  initial,
} from './engine.js'

const table = document.querySelector('#table')
const modal = document.querySelector('dialog')
const sound = document.querySelector('[data-action=sound]')
const notice = '仅供娱乐，不涉及真实金钱'
const key = 'jade-pips:v1'
const format = (n) => n.toLocaleString('zh-CN')
const unavailable = () => (document.querySelector('#storage').textContent = ' · 仅本次有效')
let state = initial()
try {
  state = restore(localStorage.getItem(key))
} catch {
  unavailable()
}

let enabled = false,
  audio,
  selected,
  step = 0
function chime(notes = [620]) {
  if (!enabled) return
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') audio.resume().catch(() => {})
    notes.forEach((frequency, i) => {
      const tone = audio.createOscillator(),
        gain = audio.createGain()
      const start = audio.currentTime + i * 0.1
      tone.frequency.value = frequency
      gain.gain.setValueAtTime(0.075, start)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28)
      tone.connect(gain).connect(audio.destination)
      tone.start(start)
      tone.stop(start + 0.3)
    })
  } catch {
    /* Audio is optional. */
  }
}

const button = (action, label, style = '', value = '') =>
  `<button class="${style}" data-action="${action}" data-value="${value}">${label}</button>`
const title = (label) => `<h2>${label}</h2>`
const spots = [[], [5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]]
function half(n, red) {
  return `<span class="half ${red || n === 1 || n === 4 ? 'red' : ''} n${n}">${spots[n].map((i) => `<i class="p${i}"></i>`).join('')}</span>`
}
function tile(id) {
  if (id == null) return '<span class="tile back" aria-label="暗牌" role="img"></span>'
  const t = tiles[id]
  return `<span class="tile" data-id="${id}" role="img" aria-label="${t.name} ${t.top}加${t.bottom}">${half(t.top, t.name === '天')}${half(t.bottom)}</span>`
}
const pair = (ids) => `<span class="pair">${ids.map(tile).join('')}</span>`
const fan = `<div class="fan" aria-hidden="true"><div class="halo"></div>${[null, 0, 4, null].map(tile).join('')}</div>`
const cap = () => limit(state.balance)
const stake = () =>
  `<div class="stake">本局下注 <span class="coin"></span> <b>${format(state.round.bet)}</b></div>`

function betting() {
  if (!state.balance)
    return fan + title('筹码已用完') + button('reset', '免费重置为 10,000', 'primary')
  const bet = Math.min(cap(), state.last)
  return `${fan}${title('本局下注')}
    <div class="stepper"><button data-action="minus" aria-label="减少一枚">−</button>
      <input id="bet" aria-label="下注筹码" inputmode="numeric" value="${bet}" autocomplete="off">
      <button data-action="plus" aria-label="增加一枚">+</button></div>
    <div id="range"></div>
    <div class="chips">${[10, 50, 100, 500, 1000]
      .map(
        (n) =>
          `<button class="chip" data-action="chip" data-value="${n}" ${n > cap() ? 'disabled' : ''}><span>${n}</span></button>`,
      )
      .join('')}</div>
    ${button('deal', '下注发牌 <span aria-hidden="true">→</span>', 'primary')}
    <p class="learn">第一次玩？ ${button('guide', '查看教学 ›', 'text')}</p>`
}

function validate() {
  const input = document.querySelector('#bet')
  const bet = Number(input.value)
  const ok = /^[0-9]+$/.test(input.value) && Number.isInteger(bet) && bet >= 1 && bet <= cap()
  input.setAttribute('aria-invalid', String(!ok))
  const range = document.querySelector('#range')
  range.textContent = (ok ? '每局 ' : '请输入整数 ') + '1 ～ ' + format(cap())
  range.classList.toggle('warning', !ok)
  document.querySelector('[data-action=deal]').disabled = !ok
  for (const chip of document.querySelectorAll('.chip'))
    chip.setAttribute('aria-pressed', String(ok && +chip.dataset.value === bet))
  return ok ? bet : 0
}

const seats = ['前手', '后手']
const serial = (id) => '甲乙丙丁'[state.round.cards.indexOf(id)]
function arranging() {
  const current = choices(state.round.cards.slice(0, 4))[state.round.pick]
  const group = (h, i) => `<section class="hand">
    <h3>${seats[i]} <strong>${h.label}</strong></h3>
    <div class="pair">${h.ids
      .map(
        (id) => `<button data-action="tile" data-value="${id}" aria-pressed="${id === selected}">
      ${tile(id)}<span class="caption"><small>${serial(id)}</small>${tiles[id].name}</span></button>`,
      )
      .join('')}</div>
    ${h.wild ? `<small class="wild">${h.wild}</small>` : ''}</section>`
  return `<div class="dealer">${title('庄家')}${pair(Array(4).fill(null))}</div>
    ${stake()}${title('我的配牌')}
    <div class="groups">${current.map(group).join('')}</div>
    <p class="tip">${selected == null ? '各点一张交换，强手自动放后' : '再点另一手的牌交换，点原牌取消'}</p>
    <div class="actions">${button('hint', '配牌提示', 'outline')}${button('open', '确认开牌', 'primary')}</div>`
}

function comparison() {
  const { hands, result, delta } = showdown(state.round)
  const done = state.round.stage === 'done'
  const outcome = { win: '本局胜出', loss: '本局落败', draw: '和局退注' }[result]
  const face = (h) =>
    `<div class="side">${pair(h ? h.ids : [null, null])}<b>${h?.label ?? '待开牌'}</b></div>`
  const row = ({ player, bank, win, reason }, i) => {
    const show = done || i === 0
    return `<section class="duel">
      <div class="match">${face(player)}
        <div class="judge">${seats[i]}<strong class="${show ? (win ? 'good' : 'bad') : ''}">${show ? (win ? '你赢' : '庄赢') : '待开'}</strong></div>
        ${face(show ? bank : null)}</div>
      <div class="reason">${show ? reason : '开后手，揭晓本局结果'}</div></section>`
  }
  return `${done ? title(outcome + ' ' + (delta > 0 ? '+' : '') + format(delta)) : title('前手已开')}
    ${stake()}<div class="players"><b>你</b><b>庄家</b></div>${hands.map(row).join('')}
    ${
      !done
        ? button('finish', '开后手', 'primary')
        : state.balance
          ? button('next', '下一局', 'primary')
          : button('reset', '免费重置为 10,000', 'primary')
    }`
}

function render() {
  document.querySelector('#total').textContent = format(state.balance)
  table.className = state.round?.stage ?? 'betting'
  table.innerHTML = !state.round
    ? betting()
    : state.round.stage === 'arrange'
      ? arranging()
      : comparison()
  if (document.querySelector('#bet')) validate()
}

function show(heading, body, style = '') {
  modal.className = style
  modal.innerHTML = `<div class="modalTop"><h2 id="title">${heading}</h2><button aria-label="关闭" data-action="close">×</button></div>${body}`
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}

function hint() {
  const options = choices(state.round.cards.slice(0, 4))
  const recommended = best(options)
  const mini = (h) =>
    `<span>${pair(h.ids)}<b>${h.label}</b><small>${h.ids.map(serial).join(' + ')}</small></span>`
  show(
    '配牌提示',
    `<p>优先让前手最强，再比后手。点选即可采用。</p>
    <div class="columns"><span>分法</span><span>前手</span><span>后手</span></div>
    ${options
      .map((option, i) =>
        button(
          'choose',
          `<span>方案${'一二三'[i]}${recommended === option ? '<em>推荐</em>' : ''}${i === state.round.pick ? '<small>当前</small>' : ''}</span>${option.map(mini).join('')}`,
          'columns option' + (option === recommended ? ' recommended' : ''),
          i,
        ),
      )
      .join('')}`,
    'hints',
  )
}

function rules() {
  const examples = []
  for (let i = 0; i < 32; i++)
    for (let j = i + 1; j < 32; j++) {
      const h = hand(i, j)
      examples[h.level] ??= h
    }
  show(
    '规则与牌型',
    `<div class="notice">${notice}</div>
    <div class="tabs">${button('ranks', '牌型表', 'active')}${button('singles', '单牌与玩法')}</div>
    <div id="ranks"><p>从大到小排列，同级只比最大单牌。<br>最大单牌同级或双方零点，庄家赢。</p>
      <div class="catalog">${examples
        .reverse()
        .map(
          (h, i) => `<div class="entry"><small>${i + 1}</small>${pair(h.ids)}
        <span><b>${levels[h.level]}</b><small>${h.ids.map((id) => tiles[id].name).join(' + ')}</small></span></div>`,
        )
        .join('')}</div></div>
    <div id="singles" hidden>
      <p>32 张牌，每方 4 张，两张一手。前手比前手，后手比后手。两手全赢加一注，全输减一注，一胜一负退注。庄家只看自己的牌，与提示一样先保前手，再比后手。</p>
      <p>天或地配九点成王，配八点成杠，配七点成高九（含高脚、杂七）。其余非对子取总点数个位。二四和丁三合为至尊，拆开各按三或六取最优。</p>
      <p>单牌从强到弱，同名同级，二四和丁三并列最小。零点同归庄，其他同级只比最大单牌，仍同级归庄。</p>
      <div class="catalog">${tiles
        .filter((t, i) => i >= 22 || i % 2 === 0)
        .map(
          (t) =>
            `<div class="entry">${tile(t.id)}<span><b>${t.name} · ${t.value}点</b><small>${t.family}牌 × ${t.family === '文' ? 2 : 1}</small></span></div>`,
        )
        .join('')}</div></div>`,
    'rules',
  )
}

function stats() {
  const s = state.stats
  show(
    '本机战绩',
    `<div class="numbers">${Object.entries({
      局数: s.games,
      胜: s.win,
      负: s.loss,
      和: s.draw,
      最大赢注: s.max,
    })
      .map(([name, n]) => `<div>${name}<b>${format(n)}</b></div>`)
      .join('')}</div>${button('confirm', '清空战绩', 'outline')}`,
  )
}

function guide() {
  const [heading, copy, ids] = [
    [
      '认识骨牌',
      '一副 32 张，文牌 22 张，武牌 10 张。两端相加是牌面点数。下注后你和庄家各得 4 张。',
      [0, 6, 24, 31],
    ],
    [
      '四张分两手',
      '两张一手，共三种分法。各点一张交换，弱的放前，强的自动放后。点配牌提示可看推荐。',
      [12, 16, 0, 22],
    ],
    [
      '先看牌型，再比点数',
      '至尊、对子、王、杠、高九依次变小。其余看总和个位。相同只比最大单牌，仍同级或双方零点归庄。',
      [31, 30, 0, 1],
    ],
    [
      '前对前，后对后',
      '两手都赢得一注，都输扣一注，各赢一手退注。筹码用完可以免费重置。',
      [2, 26, 0, 4],
    ],
  ][step]
  show(
    '新手教学 · ' + (step + 1) + ' / 4',
    `${pair(ids)}<h3>${heading}</h3><p>${copy}</p>
    <div class="actions">${button('close', '跳过', 'text')}${button(step === 3 ? 'close' : 'more', step === 3 ? '知道了' : '下一步', 'primary')}</div>`,
    'guide',
  )
}

function save(next) {
  selected = null
  if (state === next) return
  const stageChanged = state.round?.stage !== next.round?.stage
  state = next
  try {
    localStorage.setItem(key, JSON.stringify(state))
  } catch {
    unavailable()
  }
  render()
  // Avoid a second tap hitting the next screen's action under the same finger.
  if (stageChanged) {
    const action = table.querySelector('.primary')
    action.style.pointerEvents = 'none'
    setTimeout(() => {
      action.style.pointerEvents = ''
    }, 320)
  }
}

function swap(id) {
  const options = choices(state.round.cards.slice(0, 4))
  const current = options[state.round.pick]
  const group = current.find((h) => h.ids.includes(id))
  if (selected == null || group.ids.includes(selected)) {
    selected = selected === id ? null : id
    render()
    document.querySelector(`[data-action=tile][data-value="${id}"]`).focus({ preventScroll: true })
    return
  }
  const mate = group.ids.find((x) => x !== id)
  const pick = options.findIndex((pair) =>
    pair.some((h) => h.ids.includes(selected) && h.ids.includes(mate)),
  )
  save(advance(state, 'choose', pick))
}

table.addEventListener('input', (e) => {
  if (e.target.id === 'bet') validate()
})
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]')
  if (!target || !target.isConnected || target.disabled) return
  const { action, value } = target.dataset
  if (action === 'sound') {
    enabled = !enabled
    sound.setAttribute('aria-label', enabled ? '关闭声音' : '开启声音')
    sound.setAttribute('aria-pressed', String(enabled))
    return chime([523, 784])
  }
  if (['minus', 'plus', 'chip'].includes(action)) {
    const input = document.querySelector('#bet')
    const base = Math.trunc(Number(input.value)) || 0
    input.value =
      action === 'chip' ? value : Math.max(1, Math.min(cap(), base + (action === 'plus' ? 1 : -1)))
    validate()
    return chime()
  }
  if (action === 'rules') return rules()
  if (action === 'ranks' || action === 'singles') {
    for (const tab of modal.querySelectorAll('.tabs button')) {
      document.getElementById(tab.dataset.action).hidden = tab !== target
      tab.classList.toggle('active', tab === target)
    }
    modal.scrollTop = 0
    return
  }
  if (action === 'guide' || action === 'more') {
    step = action === 'guide' ? 0 : step + 1
    return guide()
  }
  if (action === 'hint') return hint()
  if (action === 'stats') return stats()
  if (action === 'confirm')
    return show(
      '清空战绩？',
      `<p>筹码与当前牌局都会保留。</p>
    <div class="actions">${button('stats', '取消', 'outline')}${button('clear', '确认清空', 'primary')}</div>`,
    )
  if (modal.open) modal.close()
  if (action === 'close') return
  chime(action === 'finish' ? [523, 659, 784] : [440])
  if (action === 'tile') return swap(+value)
  if (action === 'deal') return save(deal(state, validate()))
  save(advance(state, action, +value))
})

render()
