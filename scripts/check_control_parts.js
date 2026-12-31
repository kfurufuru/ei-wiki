#!/usr/bin/env node
/* 「さわる制御部品」（docs/02-teiatsu/control-parts-lab.html）の4つの場面を全探索する。
 *
 * 画面と同じ関数を、画面と同じボタンから押す。押せないボタンは押さない。立体は動かさない。
 *   リレー   : 電圧49段 × 故障3 × 鉄片と溶着の履歴
 *   SR命令   : ボタン・配線・ラダー・箱の全組合せ
 *   安全柵   : 組み方2 × 故障3 × 操作の順番。扉が開いたまま回る、勝手に起動する、を危険とする
 *   故障探し : 原因7 × 測り方512 × 答え7 = 25,088通り
 * 正しい動きは、教材の式を写さず、回路の順番からここで計算し直して比べる。
 * 説明文は、押した後の状態と食い違わないかを見る（2026-12-30 の監査で最も多かった誤り）。
 * 文の意味そのものは機械で読めない。結論を左右する文と名前は KEEP に置き、消えるか変わったら止める。
 * KEEP の文を直すときは、直した文が正しいかを人が確かめてから、KEEP も同じ PR で直す。
 *
 *   node scripts/check_control_parts.js --self-test   # 教材をわざと壊し、検出できるか確かめる
 *   node scripts/check_control_parts.js               # 本走査
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '../docs/02-teiatsu/control-parts-lab.html');

const KEEP = [
  // 選択肢の名前（取り違えると、逆の組み方や故障を教える）
  "['open','コイル断線'],['weld','接点が溶着']", "{k:'a',t:'a接点（押すと閉）'", "{k:'b',t:'b接点（押すと開）'", "{k:'a',t:'─| |─'", "{k:'b',t:'─|/|─'",
  "{k:'SR',t:'SR（R1が勝つ）'", "{k:'RS',t:'RS（S1が勝つ）'", "{k:'safe',t:'安全リレー（2重）'", "{k:'plain',t:'普通のリレー（1重）'", "['weld','K1が溶着'],['short','扉の線1が短絡']",
  // リレー・SR命令の結論
  '離すのに必要な電圧は、引き付ける電圧より低いからです。', '断線が安全側に働く組み方です。', '起動を押すと動き、停止ボタンでは止められなくなります。', '停止を優先したい回路には使いません。',
  // 安全柵の結論
  '上位の遮断器で切る必要があります。', 'まだ惰性で回っています。扉を開けた人は、回っている羽根に手が届きます。', '止まったことを確かめて、解錠しました。扉を開けられます。',
  '食い違ったとき、入力1は来ていて、入力2だけが切れていました。直すまでリセットできません。', '配線を直すまで受け付けません。', '溶着した接触器を交換するまで動かせません。',
  '食い違いの記録があるので、直すまでリセットできません。', 'K1が溶着しているので、リセットできません。', '非常停止を戻してから、リセットします。', "'リセットしてから起動します。'",
  '入室の要求を受けているので、起動は受け付けません。止まると解錠し、許可も消えます。',
  '非常停止は、回っている物をその場で止めるとは限りません。',
  // 予想の理由
  'コイルが切れていても、接点が傷んでいてもLEDは点きます。', 'ラダー側も─|/|─にすると、断線した瞬間に止まります。', 'K1が離れていないことを補助接点が知らせるため、リセットは効きません。',
  // 故障探しの原因と解説
  "['起動ボタンの線が切れた','0000-n100','入力端子に24 Vが来ていない", "['PLCの出力点が故障した','1100-n100','画面ではオンなのに、端子に電圧が出ません。", "['Q0.2とリレーの間の線が切れた','1110-n100','出力端子には24 V、A1−A2間には0 Vです。",
  "['リレーのコイルが切れた','1111+n100','LEDは点きますが、音がしません。コイルに電流が流れていません。", "['11への電源が切れた','1111+y000','リレーは動いていますが、送り出す電源がありません。",
  "['リレーの接点が接触不良','1111+y100','11には24 V、音もするのに、14に出ません。", "['14と表示灯の間の線が切れた','1111+y110','14まで24 Vが来ています。その先の線です。",
];

function cut(s, a, b) {
  const i = s.indexOf(a), j = s.indexOf(b, i);
  if (i < 0 || j < 0) throw new Error(`教材の目印が見つからない: ${a} / ${b}`);
  return s.slice(i, j);
}

function load(src) {
  const el = {}, B = {}, say = ['', '', '', ''], stat = ['', '', '', ''];
  const cell = () => ({ innerHTML: '', firstChild: {} });
  const $ = i => el[i] = el[i] || { setAttribute() {}, children: i === 'fc' ? Array.from({ length: 9 }, () => ({ lastChild: cell() })) : [] };
  const code = '(()=>{' + 'const ' + cut(src, 'oo=v=>', 'const Q=[') + cut(src, 'const Q=[', '/* ===== 動きの理屈') +
    cut(src, 'let rv=24', 'const go=i=>') +
    ';return{Q,P,F,PU,DR,chans,coast,gui,spin,relay,sr,s,' +
    'R:()=>({rv,rf,pulled,stuck}),setR:o=>{({rv,rf,pulled,stuck}=o);relay()},' +
    'S:()=>({...s}),setS:o=>{Object.assign(s,o);sr()},' +
    'G:()=>({...g}),setG:o=>{g={...o};gui()},' +
    'D:()=>({ff,done,n:seen.size}),setD:f=>{ff=f;seen=new Set;done=-1;lastM=-1;find()}}})()';
  const quiz = [0, 1, 2].map(i => ({ dataset: { q: i }, b: [0, 1, 2].map(() => ({})), why: {}, querySelectorAll() { return this.b }, querySelector() { return this.why } }));
  const X = vm.runInNewContext(code, {
    $, document: { querySelectorAll: () => quiz }, say: (i, t) => { say[i] = t }, stat: (i, l) => { stat[i] = Object.fromEntries(l) },
    btns: (id, list, fn) => { B[id] = { list, fn } },
  });
  X.quiz = quiz; X.B = B; X.say = say; X.stat = stat; X.el = el;
  X.keys = id => B[id].list.filter(b => !b.d).map(b => b.k);
  X.press = (id, k) => B[id].fn(k);
  return X;
}

function scan(src) {
  const X = load(src), J = JSON.stringify, errs = new Map(), n = {};
  const E = (why, at) => { if (!errs.has(why)) errs.set(why, at) };
  // 文の中の言葉 → その言葉が正しい条件
  // ボタンの名前・選択の印・色。want: キー → [名前, 選択中か, 色]
  const face = (id, want, at) => {
    const l = X.B[id].list;
    if (l.map(b => String(b.k)).join() !== Object.keys(want).join()) E(`ボタンの数か順番が違う（${id}）`, at);
    else for (const b of l) { const [t, p, c] = want[b.k]; if (b.t !== t || (p === undefined ? b.p !== undefined : b.p !== p) || (b.c || '') !== (c || '')) E(`ボタンの名前・選択の印・色が状態と違う「${b.t}」`, at) }
  };
  const words = (t, L, at) => {
    if (!t || /undefined|NaN/.test(t)) E('説明文が壊れている', at);
    if (!L.some(([re]) => re.test(t)) && !KEEP.some(k => t.includes(k))) E(`正しい条件を決めていない説明文「${t}」`, at);
    for (const [re, ok] of L) if (re.test(t) && !ok) E(`説明文が状態と食い違う「${t}」`, at);
  };
  for (const k of KEEP) if (src.split(k).length !== 2) E(`KEEP の文が無い、または変わった「${k}」`, '');
  const walk = (first, key, next) => {
    const seen = new Set([key(first)]), q = [first];
    while (q.length) for (const m of next(q.shift())) { const k = key(m); if (!seen.has(k)) { seen.add(k); q.push(m) } }
    return seen.size;
  };

  /* 1 リレー */
  const held = {};
  const rchk = (at, was) => {
    const { rv, rf, pulled, stuck } = X.R(), on = pulled || stuck, led = rv >= 6, st = X.stat[0], t = X.say[0];
    if (st['11−14'] === st['11−12']) E('11−14 と 11−12 が同時に閉（または同時に開）', at);
    if ((st['11−14'] === '閉') !== on || (st.LED === '点灯') !== led) E('リレーの状態の表示が違う', at);
    if ((st['コイルの電流'] === 'あり') !== (rf !== 'open' && rv > 0)) E('コイルの電流の表示が違う', at);
    if (rf === 'open' && on) E('コイルが断線しているのに鉄片が動く', at);
    if (rf === 'ok' && (rv >= 17.5 && !on || rv <= 6 && on)) E('動作・復帰の電圧と接点が合わない', at);
    if (stuck !== (rf === 'weld' && (pulled || was.rf === 'weld' && was.stuck))) E('溶着が、引き付けた後だけに残る形になっていない', at);
    if (X.el.vv.textContent !== rv.toFixed(1) + ' V') E('電圧の表示が違う', at);
    face('rf', { ok: ['正常', rf === 'ok'], open: ['コイル断線', rf === 'open'], weld: ['接点が溶着', rf === 'weld'] }, at);
    if (rf === 'ok' && was.rf === 'ok' && on && !was.pulled && rv < 17.5) E('引き付ける保証がない電圧で、必ず引き付ける', at);
    if (rf === 'ok' && was.rf === 'ok' && !on && was.pulled && rv > 6) E('保持できる電圧で離れる', at);   // 6 V は教材の取り決め（前提の欄）
    if (rf === 'ok' && rv > 6 && rv < 17.5) (held[rv] = held[rv] || new Set()).add(on);
    words(t, [[/LEDは点いて/, led], [/LEDも点きません|LEDは消えた/, !led], [/つなぎ先は14/, on], [/つなぎ先は12/, !on],
      [/離れません|動き続けます/, on && !pulled], [/保たれます/, on && rv >= 9.6], [/いつ離れても/, on && rv < 9.6], [/いまは正常に見えます/, pulled || !stuck], [/引き付けるには足りません|引き付ける保証がない電圧/, !on], [/確実に引き寄せ/, pulled]], at);
  };
  n.relay = walk(X.R(), J, st => {
    const out = [], go = (at, f) => { X.setR(st); f(); rchk(`${J(st)} → ${at}`, st); out.push(X.R()) };
    for (let v = 0; v <= 24; v += .5) go(v + ' V', () => X.el.v.oninput({ target: { value: v } }));
    X.setR(st); for (const k of X.keys('rf')) go(k, () => X.press('rf', k));
    return out;
  });
  if (Object.keys(held).length !== 22 || Object.values(held).some(h => h.size !== 2)) E('6 V と 17.5 V の間で、上げたときと下げたときの違い（保持）が出ない', '');

  /* 2 SR命令 */
  n.sr = walk(X.S(), J, st => {
    const out = [];
    for (const id of ['sb', 'sw', 'sp', 'sx']) for (const k of (X.setS(st), X.keys(id))) {
      X.setS(st); X.press(id, k);
      const s = X.S(), at = `${J(st)} → ${id}:${k}`, t = X.say[1];
      const sig = !s.cut && (s.wire === 'a') === s.st, r = (s.prog === 'a') === sig;   // 端子に来る信号 → リセット
      const q = s.box === 'SR' ? !r && (s.go || st.m) : s.go || !r && st.m, ok = s.wire === s.prog;
      if (s.m !== q) E(`${s.box} の出力が違う`, at);
      if ((X.stat[1].Q === 'オン') !== q || (X.stat[1]['I0.6'] === 'オン') !== s.go || (X.stat[1]['I0.7'] === 'オン') !== sig || (X.stat[1][s.box === 'SR' ? 'R1' : 'R'] === 'オン') !== r) E('SR命令の状態の表示が違う', at);
      if (s.box === 'SR' && s.wire === 'b' && s.prog === 'b' && (s.cut || s.st) && s.m) E('b接点の組み方で、断線または停止でも止まらない', at);
      words(t, [[/止まって|動きません|停止中|Qはオフ/, !q], [/動いています|動き続けています|オンになりました|オンのまま/, q],
        [/線が切れ|断線しましたが/, s.cut], [/リセットが入って|リセットが入ったまま|リセットが入り/, r], [/停止が効きません|信号は届きません/, !r],
        [/停止を押していないのに/, !s.st], [/起動が入り、/, s.go], [/起動を離しても/, !s.go], [/停止を押している間だけ/, s.st], [/合っていません|見直します/, !ok], [/R1が勝/, s.box === 'SR'], [/S1が勝/, s.box === 'RS']], at);
      face('sb', { go: [s.go ? '起動ボタンを離す' : '起動ボタンを押す', s.go], st: [s.st ? '停止ボタンを離す' : '停止ボタンを押す', s.st], cut: [s.cut ? '停止の線をつなぐ' : '停止の線を切る', s.cut] }, at);
      face('sw', { a: ['a接点（押すと閉）', s.wire === 'a'], b: ['b接点（押すと開）', s.wire === 'b'] }, at);
      face('sp', { a: ['─| |─', s.prog === 'a'], b: ['─|/|─', s.prog === 'b'] }, at);
      face('sx', { SR: ['SR（R1が勝つ）', s.box === 'SR'], RS: ['RS（S1が勝つ）', s.box === 'RS'] }, at);
      out.push(s);
    }
    return out;
  });

  /* 3 安全柵。by: 食い違いの記録が付いた操作 */
  const plain = new Set(), LV = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 5, 1, .4, 0]; let hid = false;
  n.gate = walk({ g: X.G(), by: '' }, J, ({ g: st, by }) => {
    const out = [], ev = [];
    X.setG(st);
    for (const id of ['gb', 'gf', 'gm']) for (const k of X.keys(id)) ev.push([k, () => X.press(id, k), id]);
    ev.push(['待つ', () => X.coast(X.spin() ? .125 : (st.sp - (LV[LV.indexOf(st.sp) + 1] || 0)) / 33 + 1e-9)]);
    for (const [k, f, id] of ev) {
      X.setG(st); f();
      const g = X.G(), sf = g.mode === 'safe', run = X.spin(), t = g.msg, wait = !id, renew = k === 'ini' || id === 'gf' || id === 'gm';
      const at = `${sf ? '安全リレー' : '普通のリレー'}・${g.f}・扉${st.open ? '開' : '閉'}・非常停止${st.es ? '中' : 'なし'}・回転${st.sp}%「${st.msg}」→ ${k}`;
      const shut = !g.open && (!sf || g.lock), c2 = !g.es && shut, c1 = !g.es && (shut || g.f === 'short');   // 2本の線に来る信号
      const by2 = renew ? '' : g.disc && !st.disc ? k : by;
      const sShut = !st.open && (!sf || st.lock), s2 = !st.es && sShut, s1 = !st.es && (sShut || st.f === 'short'), sRun = st.k1 && (!sf || st.k2);
      const cmd = renew || (k === 'go' ? st.cmd || (sf ? st.en && !st.req : s1 && !sRun) : st.cmd && !(k === 'req' && st.lock)) && (sf ? c1 && c2 : c1);
      const en = renew || (st.en || k === 'rst' && !st.disc && s1 && s2 && !st.k1 && !st.k2) && c1 && c2;
      if (!renew && st.req && !st.cmd && g.cmd) E('危険: 入室の要求中に起動する', at);
      if (sf && !st.open && g.open && st.lock) E('危険: 施錠されたままの扉が開く', at);
      if (g.cmd !== cmd || sf && (g.en !== en || g.disc !== (!renew && (st.disc || c1 !== c2)))) E('起動・許可・食い違いの記録が、操作の結果と合わない', at);
      if (!renew && st.req && !g.req && !(wait && g.sp === 0)) E('止まる前に、入室の要求が消える', at);
      if (g.mode !== (id === 'gm' ? k : st.mode) || g.f !== (id === 'gf' ? k : st.f)) E('組み方か故障が、選んだ物と違う', at);
      if (k === 'rst' && st.disc && !/食い違った記録/.test(t)) E('リセットを断る理由に、食い違いの記録が出ない', at);
      const es = [g.es ? '非常停止を戻す' : '非常停止', undefined, 'red'], N = t => [t, undefined];
      face('gb', sf ? { req: N(!g.lock && !g.open ? '施錠する' : '入室を要求'), door: N(g.open ? '扉を閉めて施錠' : '扉を開ける'), rst: N('リセット'), go: N('起動'), es, ini: N('最初に戻す') } :
        { door: N(g.open ? '扉を閉める' : '扉を開ける'), go: N('起動'), es, ini: N('最初に戻す') }, at);
      face('gf', { none: ['故障なし', g.f === 'none'], weld: ['K1が溶着', g.f === 'weld'], short: ['扉の線1が短絡', g.f === 'short'] }, at);
      face('gm', { safe: ['安全リレー（2重）', sf], plain: ['普通のリレー（1重）', !sf] }, at);
      const k1 = renew || cmd || g.f === 'weld' && st.k1, k2 = sf && (renew || cmd);   // 溶着した接点は離れない
      if (g.k1 !== k1 || sf && g.k2 !== k2 || run !== (k1 && (!sf || k2))) E('K1・K2 の開閉か、モーターの回転が回路と合わない', at);
      if (sf) {
        if (g.open && (g.sp > 0 || run)) E('危険: 扉が開いているのに回っている', at);
        if (run && !(c1 && c2 && g.en)) E('危険: 入力か許可が無いのに回す', at);
        if (g.en && !(c1 && c2)) E('危険: 入力が切れても許可が残る', at);
        if (!renew && g.en && !st.en && (k !== 'rst' || st.k1 || st.k2 || st.disc)) E('危険: 出してはいけない許可が出る', at);
        if (!renew && st.disc && !g.disc) E('危険: 食い違いの記録が、直す前に消える', at);
        if (c1 !== c2 && !g.disc) E('2本の食い違いを見つけない', at);
      if (!renew && sf && g.disc && !st.disc && !(c1 && !c2)) E('食い違いが、入力1あり・入力2なし以外で記録される', at);
        if (g.f === 'none' && g.disc) E('故障が無いのに食い違いになる', at);
        if (g.f === 'short' && run && !renew && k === 'go') hid = true;
      } else if (g.open && run) plain.add(g.f);
      if (!renew && !st.cmd && g.cmd && k !== 'go') E('危険: 起動ボタンを押していないのに起動する', at);
      if (g.es && run && !(g.f === 'weld' && !sf)) E('危険: 非常停止を押しても回る', at);
      const o = X.stat[2];
      if (o.回転 !== Math.round(g.sp) + '%' || o.扉 !== (g.open ? '開' : sf && g.lock ? '閉・施錠' : '閉') || o.K1 !== (!k1 ? '開' : cmd ? '閉' : '溶着で閉') ||
        sf && (o.K2 !== (k2 ? '閉' : '開') || o['K1・K2の接点'] !== (k1 || k2 ? '離れていない' : '両方離れている')) || sf && ((o.入力1 === 'あり') !== c1 || (o.入力2 === 'あり') !== c2 || (o.許可 === 'あり') !== g.en)) E('安全柵の状態の表示が違う', at);
      words(t, [[/許可が出ました|もう許可が/, g.en], [/^起動しました|もう運転中/, run], [/まだモーターは動きません|戻しただけでは動きません|閉めただけでは動きません/, !run],
        [/起動できません/, !run], [/リセットできません/, !g.en], [/施錠しました/, g.lock && !g.open], [/止まりません|回り続けて|モーターは回っています/, run],
        [/モーターは止まっています|すでに止まっています|惰性の回転も止まりました|止まったことを確かめて/, !run && g.sp === 0], [/扉が開きました|扉が開いて|扉が開いたのに|扉は開いています/, g.open], [/扉を閉め|扉は閉まり/, !g.open],
        [/閉まって施錠されていません/, g.open || !g.lock], [/非常停止が押され(ています|たまま)/, g.es], [/食い違った記録/, g.disc], [/許可も消えました/, !c1 && !c2 && !g.en],
        [/短絡は見つかっていません/, g.f === 'short' && !g.disc && g.es], [/K1は溶着したまま|K1の接点が溶着|K1が溶着/, g.f === 'weld' && g.k1],
        [/短絡はもう見つかっています/, g.disc], [/解錠したとき、入力2だけが/, by2 === '待つ'], [/食い違ったとき、入力1は来ていて/, g.f === 'short' && g.disc],
        [/^運転中です|運転中に戻しました/, run && g.cmd], [/故障を直し/, g.f === 'none'], [/故障を仕込みました/, g.f !== 'none' && run], [/先にリセット/, !g.en],
        [/施錠されているので/, g.lock && !g.open], [/入室の要求を受けて|許可も消えます/, g.req], [/食い違いの記録があるので/, g.disc], [/扉が開いています/, g.open], [/起動を押せば動きます/, !run && !g.open && !g.es],
        [/^非常停止で切れました/, !run && (k !== 'es' || sRun)], [/通電はすでに切れて|^すでに止まって/, k !== 'es' || !sRun],
        [/まだ惰性で|惰性で回っている間/, !run && (g.sp > 0 || g.req)], [/まだ回っているので/, g.req], [/解錠しました/, !g.lock && g.sp === 0]], at);
      // 案内した操作を続けて押すと、本当に動くか
      const lead = /リセットしてから起動します|先にリセットが要ります/.test(t) ? ['rst', 'go'] : /起動を押します/.test(t) ? ['go'] : /起動を押せば動きます/.test(t) ? ['go'] : /戻してから、リセットします/.test(t) ? ['es', 'rst', 'go'] : 0;
      if (lead && !wait) { lead.forEach(b => X.press('gb', b)); if (!X.spin() || !X.G().cmd) E(`案内どおりに押しても動かない「${t}」`, at); X.setG(g) }
      if (wait && run && st.sp < 100 && g.sp <= st.sp) E('運転中なのに回転が上がらない', at);
      if (wait) g.sp = LV.find(l => l <= g.sp + 1e-6);
      if (wait && !run && st.sp > 0 && g.sp >= st.sp) E('惰性の回転が下がらない', at);
      out.push({ g, by: by2 });
    }
    return out;
  });
  if (!plain.has('weld') || !plain.has('short') || plain.has('none')) E('普通のリレーの弱点（故障すると扉が開いても回る）を見せられない', [...plain].join());
  const G = keys => { for (const k of keys) k === '待つ' ? X.coast(10) : X.press(['none', 'weld', 'short'].includes(k) ? 'gf' : ['safe', 'plain'].includes(k) ? 'gm' : 'gb', k); return X.G() };
  let g = G(['safe', 'short', 'es', 'req', '待つ', 'door', 'door', 'es', 'rst', 'go']);
  if (!X.spin() || g.disc || !hid) E('前提の欄が「再現できます」と書いた、故障が隠れる手順を再現できない', g.msg);

  /* 4 故障探し。電気の通り道の順に、切れた所から先が 0 になる */
  const { P, F } = X; n.find = 0;
  const real = f => { const i = f !== 0, q = i && f !== 1, a = q && f !== 2, c = a && f !== 3, p = f !== 4, o = p && c && f !== 5; return [i, i, q, a, a, c, p, o, o && f !== 6] };
  const YES = ['24 V', 'オン', '点灯', 'あり'], NO = ['0 V', 'オフ', '消灯', 'なし'], T = F.map((_, f) => real(f));
  F.forEach((_, f) => {
    for (let m = 0; m < 1 << P.length; m++) for (let a = 0; a < F.length; a++) {
      X.setD(f);
      const ks = P.map((_, i) => i).filter(i => m >> i & 1), at = `${F[f][0]} [${ks.map(i => P[i][1]).join('、')}] → ${F[a][0]}`, c = X.el.fc.children;
      ks.forEach(i => {
        c[i].lastChild.firstChild.onclick();
        if (a === 0 && X.say[3] !== `${P[i][1]}：${c[i].lastChild.innerHTML.replace(/<[^>]+>/g, '')}`) E('測った直後の読み上げが、測った所か値と違う', at);
      });
      if (a === 0) ks.forEach(i => { const v = c[i].lastChild.innerHTML.replace(/<[^>]+>/g, ''); if (!(T[f][i] ? YES : NO).includes(v)) E(`測った値が回路と合わない: ${F[f][0]} の ${P[i][1]} が ${v}`, at) });
      X.press('fa', a); n.find++;
      const rest = F.filter((_, j) => ks.every(i => T[j][i] === T[f][i])), left = rest.length, t = X.say[3];
      if (/^(正解です|当たりですが)/.test(t) !== (a === f)) E('故障探しの正誤が違う', at);
      if (a === f && /^正解です/.test(t) !== (left === 1)) E('絞れていないのに正解とする（またはその逆）', at);
      if (a === f && !t.startsWith(left === 1 ? `正解です。${ks.length}回で` : `当たりですが、測った結果だけでは、ほかに「${rest.filter(x => x !== F[f]).map(x => x[0]).join('」「')}」も残ります。`)) E('測った回数か、残る候補の名前が違う', at);
      face('fa', Object.fromEntries(F.map((x, i) => [i, [x[0], undefined, i === f ? 'ok' : i === a ? 'ng' : '']])), at);
      if (+X.el.fk.textContent !== ks.length) E('測った回数の表示が違う', at);
      if (ks.length === P.length && left !== 1) E('全部測っても1つに絞れない', at);
      if (!t.endsWith(F[f][2])) E('故障探しの解説が、出した故障のものでない', at);
    }
  });

  /* 予想の答え */
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const { b, why } = load(src).quiz[i], a = X.Q[i].a; b[j].onclick();
    if (why.textContent.startsWith('正解です') !== (j === a) || b.some((x, k) => (x.className || '') !== (k === a ? 'ok' : k === j ? 'ng' : ''))) E('予想の採点か色が違う', `予想${i + 1} → ${j + 1}番目`);
  }
  const ans = i => X.Q[i].o[X.Q[i].a];
  const S0 = { go: false, st: false, wire: 'a', prog: 'a', box: 'SR', cut: false, m: false };
  X.setR({ rv: 24, rf: 'open', pulled: false, stuck: false });
  if (ans(0) !== 'コイルの端子に電圧が来ている' || X.stat[0].LED !== '点灯' || X.stat[0]['11−14'] !== '開') E('予想1の答えが教材の動きと合わない', ans(0));
  X.setS(S0); ['go', 'go', 'cut', 'st'].forEach(k => X.press('sb', k));
  if (ans(1) !== '動き続け、停止ボタンも効かない' || !X.S().m) E('予想2の答えが教材の動きと合わない', ans(1));
  g = G(['safe', 'weld', 'req', '待つ', 'door', 'door', 'rst']);
  if (ans(2) !== 'K2で止まるが、リセットは受け付けない' || X.spin() || g.en) E('予想3の答えが教材の動きと合わない', ans(2));
  return { n, errs: [...errs].map(([w, at]) => `${w}${at ? `\n       手順: ${at}` : ''}`) };
}

const src = fs.readFileSync(SRC, 'utf8');
if (process.argv.includes('--self-test')) {
  // [壊し方, 元の文字列, 置き換え, 検出すべき語]
  const MUT = [
    ['コイル断線でも引き付ける', "if(rf==='open')pulled=false;else if(rv>=PU)", 'if(rv>=PU)', 'コイルが断線'],
    ['保持を無くす', 'const PU=17.5,DR=6;', 'const PU=17.5,DR=17;', '保持'],
    ['LEDの文を逆にする', "(led?'LEDは点いていますが、コイル", "(!led?'LEDは点いていますが、コイル", '食い違う'],
    ['SR を S1 優先にする', 'if(i6)s.m=true;if(r)s.m=false}else', 'if(r)s.m=false;if(i6)s.m=true}else', 'SR の出力'],
    ['b接点の断線で信号が残る', "const i6=s.go,i7=!s.cut&&(s.wire==='a'?s.st:!s.st)", "const i6=s.go,i7=(s.wire==='a'?s.st:!s.st)", '断線'],
    ['回っている間に解錠する', 'if(g.req&&g.sp===0)', 'if(g.req&&g.sp<90)', '扉が開いているのに回って'],
    ['溶着を確かめずにリセットする', ":g.k1||g.k2?'リセット", ":false?'リセット", '出してはいけない許可'],
    ['食い違いを記録しない', 'if(c1!==c2)g.disc=true;', '', '食い違いを見つけない'],
    ['リセットと同時に起動する', '(g.en=true,g.req?', '(g.en=g.cmd=true,g.req?', '起動ボタンを押していない'],
    ['非常停止を片方の線だけにする', 'g.f===\'short\'),!g.es&&shut]', 'g.f===\'short\'),shut]', '故障が無いのに食い違い'],
    ['回転が 50 % を切ると解錠する', 'if(g.req&&g.sp===0)', 'if(g.req&&g.sp<50)', '扉が開いているのに回って'],
    ['止まる直前に解錠する', 'if(g.req&&g.sp===0)', 'if(g.req&&g.sp<4)', '扉が開いているのに回って'],
    ['動作電圧を下げる', 'const PU=17.5', 'const PU=12.5', '引き付ける保証がない'],
    ['復帰電圧を上げる', 'DR=6;', 'DR=11.5;', '保持できる電圧'],
    ['入室の要求中に起動を受ける', "sf&&g.req?'起動できません。入室の要求を受けています。':", '', '入室の要求中に起動'],
    ['施錠された扉が開く', 'else if(sf&&g.lock)', 'else if(sf&&g.lock&&g.sp>0)', '施錠されたままの扉'],
    ['開と閉の表示を逆にする', "kk=v=>v?'閉':'開'", "kk=v=>v?'開':'閉'", '表示が違う'],
    ['予想の採点を逆にする', "(i===q.a?'正解です。'", "(i!==q.a?'正解です。'", '予想の採点'],
    ['リセットと起動の名前を入れ替える', "{k:'rst',t:'リセット'},{k:'go',t:'起動'}", "{k:'rst',t:'起動'},{k:'go',t:'リセット'}", 'ボタンの名前'],
    ['測った値の読み上げを変える', '：${val(ff,lastM)}', '：${val(0,lastM)}', '読み上げ'],
    ['条件を決めていない文を足す', "'起動しました。'", "'もう近づいて構いません。'", '正しい条件を決めていない'],
    ['断られるリセットを案内する（2026-12-31 に見つけた誤り）', "const nxt=()=>g.disc?", 'const nxt=()=>false?', '案内どおりに押しても動かない'],
    ['起動を断る理由を「先にリセット」だけにする（2026-12-31 に見つけた誤り）', "(g.disc||g.k1?nxt():g.es?", '(true?"先にリセットが要ります。":g.es?', '案内どおりに押しても動かない'],
    ['新しい案内の結論を変える', '直すまでリセットできません。\':g.k1', 'リセットで消してから起動します。\':g.k1', 'KEEP'],
    ['断られる起動を案内する（2026-12-31 に見つけた誤り）', "(g.en=true,g.req?'許可", "(g.en=true,false?'許可", '案内どおりに押しても動かない'],
    ['K1 の表示を逆にする', "k1=g.k1?(g.cmd?'閉':'溶着で閉'):'開'", "k1=g.k1?'開':'閉'", '表示が違う'],
    ['止まった後の文の扉を逆にする', "(g.open?'扉は開いています。':'')", "(g.open?'':'扉は開いています。')", '食い違う'],
    ['消した原因を「残る」と言う', 'left.filter(x=>x!==F[ff])', 'F.filter(x=>x!==F[ff])', '残る候補'],
    ['故障の名前を入れ替える', "['weld','K1が溶着'],['short','扉の線1が短絡']", "['weld','扉の線1が短絡'],['short','K1が溶着']", 'KEEP'],
    ['食い違いの時を決めつける（2026-12-31 に見つけた誤り）', '食い違ったとき、入力1は来ていて、入力2だけが切れていました。', '解錠したとき、入力2だけが切れて食い違いました。', '解錠したとき'],
    ['測った値を1つ変える', "'1111+y100','11には", "'1111+y110','11には", '測った値が回路と合わない'],
    ['絞れていなくても正解にする', 'left.length>1?`当たり', 'left.length>9?`当たり', '絞れていない'],
    ['予想の答えを変える', "'動き続けるが、停止ボタンは効く'],a:1", "'動き続けるが、停止ボタンは効く'],a:2", '予想2'],
  ];
  const base = new Set(scan(src).errs);
  let ng = 0;
  for (const [name, a, b, want] of MUT) {
    if (src.split(a).length !== 2) { ng++; console.log(`[NG] self-test: 壊す場所が1か所に決まらない: ${name}`); continue; }
    // 壊す前から出ている指摘は、検出したことに数えない
    if (!scan(src.replace(a, () => b)).errs.some(e => !base.has(e) && e.includes(want))) { ng++; console.log(`[NG] self-test: 検出できない: ${name}`); }
  }
  console.log(ng ? `[NG] self-test: ${ng} 件失敗` : `[OK] self-test: 壊した教材 ${MUT.length} 種をすべて検出`);
  process.exit(ng ? 1 : 0);
}
const { n, errs } = scan(src);
errs.forEach(e => console.log('[NG] ' + e));
console.log(`${errs.length ? `[NG] ${errs.length} 種` : '[OK] 誤り 0 件'}（リレー ${n.relay} 状態・SR命令 ${n.sr} 状態・安全柵 ${n.gate} 状態・故障探し ${n.find} 通り）`);
process.exit(errs.length ? 1 : 0);
