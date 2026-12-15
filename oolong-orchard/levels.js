export const mountains = ['春晓岭', '听泉峰', '栖云岫', '问风顶'];
export const names = ['嫩芽', '茶花', '露珠', '竹篓', '陶壶', '山雀'];
export const hints = {
  4: '霜冻覆在格上，消除格中的棋子即可化去一层。',
  7: '石块挡住山风，石块两侧会各自补位。',
  10: '藤蔓固定棋子，在上下左右任一相邻格消除即可松绑。',
  13: '红绳茶篓不能交换。顺着出口箭头吹风，消除茶篓前方的棋子。',
  14: '点「换风」选择补位方向，换风不扣步数。',
  16: '风向会定时转动，棋盘下方会提前一步预告。',
  19: '冰晶叠成两层的格子，需在原地消除两次。',
  22: '山谷的空隙不放棋子，风从缺口另一侧重新吹入。',
  25: '风会定时转动，手动换风不会重置倒计时。',
  28: '两只红绳茶篓都要送到箭头所指的边缘。',
  31: '山风开始反向轮转，留意下一阵风。',
  34: '先解藤蔓，再融化下面的霜冻。',
  37: '山路曲折，遇到石块可换风绕行。',
  40: '最后一程，留意风向，采齐嫩芽并送出两篓茶。',
};
// Indices run from 0 (north-west) to 63 (south-east). Repeated frost means two layers.
// Direction codes follow the clockwise order right, down, left, up.
const layouts = [
  [18, 0, { goals: [[0, 7]] }],
  [
    19,
    1,
    {
      goals: [
        [1, 9],
        [2, 7],
      ],
    },
  ],
  [18, 2, { score: 750 }],
  [23, 3, { frost: [18, 19, 20, 21, 26, 29] }],
  [22, 0, { goals: [[3, 10]], frost: [27, 28, 35, 36] }],
  [23, 1, { frost: [10, 13, 18, 21, 27, 28, 35, 36, 42, 45] }],
  [
    22,
    2,
    {
      rocks: [18, 21, 42, 45],
      goals: [
        [4, 11],
        [5, 9],
      ],
    },
  ],
  [25, 3, { rocks: [11, 12, 51, 52], frost: [19, 20, 26, 29, 34, 37, 43, 44] }],
  [23, 0, { rocks: [9, 14, 27, 36, 49, 54], score: 900 }],
  [
    24,
    1,
    {
      vines: [18, 21, 27, 28, 35, 36, 42, 45],
      goals: [
        [0, 12],
        [1, 10],
      ],
    },
  ],

  [16, 2, { vines: [11, 20, 43, 52], frost: [17, 22, 26, 29, 34, 37, 41, 46] }],
  [19, 3, { rocks: [10, 13, 50, 53], vines: [19, 27, 36, 44], goals: [[2, 16]] }],
  [29, 1, { cargo: [35], exit: 1, goals: [] }],
  [27, 0, { cargo: [36], exit: 1, turns: 3, goals: [[1, 10]] }],
  [30, 3, { cargo: [27], exit: 2, turns: 3, rocks: [10, 13, 50, 53], goals: [[3, 11]] }],
  [14, 0, { cargo: [], exit: 1, period: 3, goals: [[5, 16]] }],
  [16, 1, { period: 3, vines: [10, 14, 35, 45], rocks: [21, 42], goals: [[0, 15]] }],
  [29, 2, { cargo: [27], exit: 3, turns: 3, vines: [17, 22, 41, 46], goals: [[4, 11]] }],
  [16, 1, { frost: [18, 18, 21, 21, 42, 42, 45, 45, 27, 28, 35, 36], period: 4 }],
  [32, 2, { score: 1700, cargo: [34], exit: 0, turns: 2, rocks: [11, 19, 44, 52], goals: [] }],

  [19, 3, { cargo: [2], exit: 1, turns: 2, goals: [[3, 13]] }],
  [
    13,
    2,
    { frost: [18, 21, 34, 37, 43], gaps: [0, 1, 8, 7, 6, 15, 48, 56, 57, 55, 62, 63], goals: [[0, 15]] },
  ],
  [21, 0, { cargo: [46], exit: 2, turns: 3, vines: [10, 12, 18, 51, 53], goals: [[1, 12]] }],
  [
    14,
    3,
    {
      frost: [18, 21, 35, 36],
      rocks: [11, 12, 51, 52],
      vines: [17, 22, 41, 46],
      goals: [[4, 15]],
      period: 3,
    },
  ],
  [22, 3, { cargo: [6], exit: 1, turns: 3, period: 4, gaps: [0, 8, 56, 57], goals: [[0, 12]] }],
  [25, 1, { cargo: [25], exit: 0, turns: 2, rocks: [18, 21, 42, 45], goals: [[5, 12]] }],
  [13, 0, { period: 4, frost: [11, 12, 26, 26, 29, 29, 43, 44], goals: [[2, 14]] }],
  [34, 3, { score: 1850, cargo: [27, 29], exit: 1, turns: 3, goals: [] }],
  [22, 1, { cargo: [53], exit: 3, turns: 2, gaps: [0, 1, 7, 15, 48, 56, 62, 63], goals: [[3, 12]] }],
  [
    14,
    2,
    {
      frost: [11, 12, 27, 28, 51, 52],
      period: 3,
      rocks: [17, 22, 41, 46],
      vines: [10, 13, 50, 53],
      goals: [
        [0, 13],
        [5, 9],
      ],
    },
  ],

  [18, 1, { period: 4, spin: -1, turns: 2, cargo: [38], exit: 2, goals: [[4, 14]] }],
  [
    18,
    3,
    { cargo: [33], exit: 0, turns: 2, rocks: [10, 19, 44, 53], vines: [13, 20, 43, 50], goals: [[1, 13]] },
  ],
  [
    14,
    2,
    {
      frost: [10, 13, 50, 53],
      gaps: [3, 4, 24, 31, 32, 39, 59, 60],
      vines: [18, 21, 42, 45],
      goals: [[2, 15]],
    },
  ],
  [
    13,
    0,
    {
      period: 3,
      spin: -1,
      vines: [18, 21, 42, 45],
      frost: [18, 21, 42, 45, 27, 28, 35, 36],
      goals: [[5, 17]],
    },
  ],
  [26, 0, { cargo: [26, 29], exit: 1, turns: 2, gaps: [0, 7, 56, 63], goals: [[3, 13]] }],
  [
    14,
    3,
    {
      frost: [25, 30],
      gaps: [0, 7, 56, 63],
      rocks: [19, 20, 43, 44],
      vines: [10, 13, 50, 53],
      goals: [[0, 15]],
    },
  ],
  [21, 1, { cargo: [30], exit: 2, turns: 4, rocks: [27, 35], goals: [[1, 13]] }],
  [
    16,
    2,
    { cargo: [51], exit: 3, turns: 3, period: 4, spin: -1, vines: [17, 20, 27, 34, 46], goals: [[4, 14]] },
  ],
  [
    13,
    1,
    {
      frost: [11, 12, 51, 52],
      gaps: [0, 1, 6, 7, 56, 57, 62, 63],
      period: 3,
      spin: -1,
      rocks: [17, 22, 41, 46],
      goals: [[5, 15]],
    },
  ],
  [28, 3, { cargo: [10, 13], exit: 1, turns: 4, period: 5, spin: -1, rocks: [27, 36], goals: [[0, 13]] }],
];
export const levels = layouts.map(([steps, wind, extra], i) => ({
  id: i + 1,
  mountain: mountains[Math.floor(i / 10)],
  steps,
  wind,
  gaps: [],
  rocks: [],
  frost: [],
  vines: [],
  cargo: [],
  goals: [],
  score: 0,
  turns: 0,
  period: 0,
  spin: 1,
  ...extra,
}));
