/* 「うごかして ためす」：川わたり・つり橋・水の はかり分けを 画面の中で 実際に 動かせる（答えは 自分で 入力する。★には 関係しない）。
 * どの問題に 出すかは 下の表（問題の id → 設定）。
 *  ferry ：{who 農夫の名前, items [名前…], bad [[i,j]…]（農夫が いないと いっしょに 残せない 組）, cap（農夫の ほかに のせられる 数）, why [理由の ことば…]（bad と 同じ順）}
 *  bridge：{times [分…], cap（1度に わたれる 人数）, light（あかりの 名前）}
 *  jugs  ：{caps [L…], init [L…], tap（くむ・すてる が できるか）, goal [入れものの番号（−1＝どれでも）, L]（なくても よい）} */
(function (root) {
  'use strict';
  var chain4 = [[0, 1], [1, 2], [2, 3]];
  root.HIRAMEKI.sims = {
    M09: { kind: 'ferry', who: '農夫', items: ['イヌ', 'ネコ', 'ネズミ', 'チーズ'], bad: chain4, cap: 2, why: ['イヌが ネコを 追いかける', 'ネコが ネズミを 食べる', 'ネズミが チーズを かじる'] },
    M20: { kind: 'ferry', who: '農夫', items: ['イヌ', 'ネコ', 'カナリア'], bad: [[1, 2]], cap: 1, why: ['ネコが カナリアを おそう'] },
    M21: { kind: 'ferry', who: '農夫', items: ['キツネ', 'ニワトリ', '豆', 'つぼ'], bad: [[0, 1], [1, 2]], cap: 1, why: ['キツネが ニワトリを おそう', 'ニワトリが 豆を 食べる'] },
    M68: { kind: 'ferry', who: '農夫', items: ['タカ', 'ヘビ', 'カエル', 'バッタ', '草'], bad: [[0, 1], [1, 2], [2, 3], [3, 4]], cap: 2, why: ['タカが ヘビを 食べる', 'ヘビが カエルを 食べる', 'カエルが バッタを 食べる', 'バッタが 草を 食べる'] },
    M69: { kind: 'bridge', times: [1, 2, 4, 6, 9, 10], cap: 3, light: 'あかり' },
    M94: { kind: 'bridge', times: [2, 5, 8], cap: 2, light: 'あかり' },
    M04: { kind: 'bridge', times: [2, 3, 7, 9], cap: 2, light: 'ライト' },
    M23: { kind: 'bridge', times: [1, 3, 6, 8, 12], cap: 2, light: 'あかり' },
    S23: { kind: 'jugs', caps: [5, 8], init: [0, 0], tap: true, goal: [-1, 2] },
    S24: { kind: 'jugs', caps: [4, 9], init: [0, 0], tap: true, goal: [1, 6] },
    S54: { kind: 'jugs', caps: [3, 7], init: [0, 0], tap: true, goal: [-1, 5] },
    S08: { kind: 'jugs', caps: [7, 4], init: [0, 0], tap: true, goal: [0, 5] },
    S63: { kind: 'jugs', caps: [5, 7], init: [0, 0], tap: true, goal: [-1, 4] },
    S65: { kind: 'jugs', caps: [7, 10], init: [0, 0], tap: true, goal: [-1, 9] },
    S70: { kind: 'jugs', caps: [4, 7], init: [0, 0], tap: true, goal: [-1, 6] },
    S12: { kind: 'jugs', caps: [6, 9], init: [0, 0], tap: true },
    S09: { kind: 'jugs', caps: [10, 7, 3], init: [10, 0, 0], tap: false, goal2: 5 },
    S57: { kind: 'jugs', caps: [9, 5, 2], init: [9, 0, 0], tap: false, goal: [0, 8] }
  };
})(typeof window !== 'undefined' ? window : globalThis);
