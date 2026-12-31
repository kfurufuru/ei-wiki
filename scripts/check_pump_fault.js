#!/usr/bin/env node
/* 「ポンプ故障対応シミュレータ」（docs/06-trouble/pump-fault-lab.html）の故障27件を調べる。
 *
 * 画面と同じクリック処理を、画面に出ているボタンから押す。立体は動かさない。
 *   置き場所: 教材が使う欄が HTML に1つずつある。操作・文・記録の欄と「測る」「リセット」のボタン、
 *            それを包む main・aside に、hidden・disabled・inert が付いていない
 *   証拠   : 27件とも、全部の記録で原因が1つに絞れる。決め手の測定がその方式にある
 *   案内   : 「次にすること」のボタンだけを押し、危険0回・誤答0回で復旧まで着く
 *   危険   : 停電前に触る、保護具なしで測る、などの近道（TRAP）が、必ず「危険」になる
 *   歯止め : 起動前の人払い、確認運転は1回だけ、待つ前の残留電圧など、断るべき操作を断る
 *   無作為 : 種を固定した乱数で約27,000回押し、停電・検電・保護具の順番を飛ばした記録が無い
 * 正しい順番は、教材の判定を写さず、押す前の状態からここで計算し直して比べる。
 * 文の意味は機械で読めない。安全を左右する文は KEEP に、復旧の並びは ORDER に置き、変わったら止める。
 * 見ていない物: 立体の絵、CSS で隠れたボタン、KEEP に無い文の正しさ、測定値が現実に近いか。
 * KEEP の文を直すときは、直した文が正しいかを人が確かめてから、KEEP も同じ PR で直す。
 *
 *   node scripts/check_pump_fault.js --self-test   # 教材をわざと壊し、検出できるか確かめる
 *   node scripts/check_pump_fault.js               # 本走査
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '../docs/06-trouble/pump-fault-lab.html');

const KEEP = [
  // 2026-12-31 の監査で直した誤り。元に戻ると、現場でけがや見落としになる
  '運転指令を切り、人を離してから、遮断の信号を戻す。指令が入ったまま戻すと、その瞬間に回り出すことがある。',
  'このポンプの遮断器を切っても、上流のヒューズには電気が来ている。', 'さらに上流を切って施錠し、ヒューズの両側を検電する。',
  "モーターとケーブルを合わせて、ほぼ 0 MΩ。", "'モーターだけ ほぼ 0 MΩ、ケーブルだけ 100 MΩ以上。'", "'モーターだけ 90 MΩ、ケーブルだけ ほぼ 0 MΩ。'",
  '機器の接地線は「戻す」、作業のために付けた接地（短絡接地器具・接地棒）は「外す」。', '残したまま電気を入れると、短絡する。', '作業用に付けた接地は、付けた本人が全部外しました。',
  'もう一度停電・施錠・検電をしてから、軸継手とカバーを付ける。', '正常に近い値が出ることもある',
  // 直し方・考え方の結論
  '触る所を検電する', '電源は、人と設備の確認が全部終わってから入れる。',
  'たたいて直さない。', '測らずに設定を上げると、過負荷のモーターを焼く。', "'減速時間を元の値に戻す。", '電源を切って施錠し、モーターへ行く線の2本を入れ替える。',
  "['dis','10分以上待ち、直流電圧が下がったことを確かめる','I']", 'インバータの待ち時間（10分以上待って電圧を確かめる）',
  '停止ボタンが切るのは、接触器のコイルだけである。', '飛ばしてはいけない。', 'リセットは修理ではない。', '電気が来ている接触器は、押し込んではいけない。',
  '交流のレンジの表示で「電気が無い」と判断してはいけません。', '電気が無いという意味ではありません。', 'インバータの中には、電源を切った後も電気が残ります。', '遮断器の手前側には、まだ電気が来ています。',
  // 現場との違い
  '実物の盤やポンプを触ってよい印にはなりません。', 'インバータでは、直流の電圧を測る前にも検電し、直流も測れる器具で確かめます。', '制御の電源が別の所から来ている盤では、そちらも切って施錠します。', '実物では省けません。', '（原本未照合）',
];

/* 復旧の正しい並び。教材の並びを写さず、ここを正解とする */
const ORDER = [
  '必要な停電・施錠・検電をした上で、原因を直す', '外した線と機器の接地線を戻し、測定線・工具・作業用の接地を外して、カバーを閉める',
  '弁の錠を、掛けた本人が外す。弁を印の位置に戻し、液を満たして空気を抜く', '起動指令がすべて「切」か確かめ、人を離す',
  '遮断器の札と錠を、掛けた本人が全員外し、製造担当の了解を得る', '遮断器が「切」にあることを見てから入れ、保護をリセットする',
  '停止ボタンに1人付けて運転し、回転の向き・圧力・3線の電流を記録する',
];

function load(src) {
  const js = [...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(t => !t.includes('==== view ===='));
  if (js.length !== 3) throw new Error(`教材のスクリプトの数が違う: ${js.length}`);
  const el = {}, on = {}, store = {};
  const mk = id => ({ id, innerHTML: '', textContent: '', hidden: false, className: '', dataset: {}, children: [], setAttribute() {}, removeAttribute() {}, scrollIntoView() {}, querySelector: () => null, focus() {} });
  const cx = {
    console, document: { getElementById: i => el[i] = el[i] || mk(i), addEventListener: (k, f) => { on[k] = f }, body: { classList: { toggle() {}, remove() {}, add() {} } } },
    location: { hash: '' }, history: { replaceState() {} }, addEventListener() {}, localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v } },
  };
  vm.runInNewContext(js.join('\n') + '\n;globalThis.X={start,nextMove,causesOf,CAUSES,CHECKS,CK,STORY,observe,remaining,VS,REST,get S(){return S}}', cx);
  const X = cx.X, IN = ['asks', 'sf', 'ckb', 'rng', 'sheet', 'tgl', 'cl', 'ca'];
  /* いま画面に出ている、訓練のボタン。[種類, 値] */
  X.shown = () => {
    if (X.S.phase === 'done') return [];
    if (X.S.phase === 'fix') return [...(el.fin.innerHTML.matchAll(/data-(r)="([^"]+)"/g))].map(m => [m[1], m[2]]);
    return [...IN.flatMap(i => [...el[i].innerHTML.matchAll(/data-([a-z])="([^"]+)"/g)].map(m => [m[1], m[2]])), ['go', '1'], ['id', 're']];
  };
  X.press = (k, v) => {
    const b = { dataset: k === 'id' ? {} : { [k]: v }, id: k === 'id' ? v : '', isConnected: true, closest: q => q === 'button,[data-z]' ? b : null };
    on.click({ target: b });
  };
  X.ids = () => Object.keys(el); X.IN = IN;
  X.text = () => el.sy.textContent; X.html = () => IN.map(i => el[i].innerHTML).join('') + el.log.innerHTML + el.fin.innerHTML + el.story.innerHTML;
  return X;
}

class Found extends Error {}
/* first: 1件目で止める（自己検査を速くする） */
function scan(src, first) {
  const errs = new Map(), n = { 案内の最長: 0, 無作為: 0, 近道: 0 }, E = (why, at) => { if (!errs.has(why)) errs.set(why, at); if (first) throw new Found(why) };
  const X = load(src), all = ['M', 'I'].flatMap(m => X.causesOf(m).map(c => [m, c]));
  const shownText = src.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
  const html = shownText.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ''), tag = id => html.match(new RegExp(`<[^>]*\\sid="${id}"[^>]*>`, 'g')) || [];
  for (const id of X.ids()) if (tag(id).length !== 1) E('教材が使う欄が、HTML に1つでない', `${id} ${tag(id).length} 個`);
  const off = t => !t || /\s(hidden|disabled|inert)\b|display:\s*none/i.test(t);
  for (const id of ['p0', 'play', 'say', 'sy', 'log', 'go', 're', ...X.IN]) if (off(tag(id)[0])) E('操作の欄かボタンが、無いか隠れている', id);
  for (const t of ['main', 'aside']) if (off((html.match(new RegExp(`<${t}\\b[^>]*>`)) || [])[0])) E('操作の欄かボタンが、無いか隠れている', t);
  if (!/^<button\b.*\sdata-go="1"/.test(tag('go')[0]) || !/^<button\b/.test(tag('re')[0])) E('「測る」か「リセット」がボタンでない', 'go・re');
  if (X.REST.map(r => r[0]).join('\n') !== ORDER.join('\n')) E('復旧の並びが正解と違う', X.REST.map(r => r[0].slice(0, 8)).join(' → '));
  for (const k of KEEP) if (!shownText.includes(k)) E('KEEP の文が無いか、変わっている', k);
  if (all.length !== 27) E('故障の数が27件でない', String(all.length));

  /* 証拠 */
  for (const [m, c] of all) {
    const ks = X.CHECKS.filter(k => k[2].includes(m)).map(k => k[0]);
    for (const k of ks) { const r = X.observe(m, c, k); if (!r || !r[1] || /undefined|NaN/.test(r[1])) E('結果の文が無い', m + c + ' ' + k) }
    if (X.remaining(m, c, ks).join() !== c) E('全部調べても原因が1つに絞れない', m + c);
    if (!X.STORY[c] || !X.CAUSES[c].must.length || !X.CAUSES[c].must.every(k => ks.includes(k))) E('決め手の測定か筋書きが無い', m + c);
    else for (const k of X.CAUSES[c].must) if (X.remaining(m, c, [k]).length === X.causesOf(m).length) E('決め手の測定が、どの原因も否定しない', m + c + ' ' + k);
  }
  if (errs.size) return { errs, n }; // 土台が崩れていると、この先は例外で止まる

  /* 押す前の状態から、押してよいかを計算し直す */
  const watch = (at, k, v) => {
    const S = X.S, b = { st: { ...S.st }, seen: S.seen.slice(), mm: Object.keys(S.mm).length, run: S.run, bad: S.bad.length, ph: S.phase, rst: S.rst.length, log: S.log.length };
    if (!X.shown().some(q => q[0] === k && q[1] === String(v))) E('押すボタンが画面に無い', `${at} ${k}=${v}`);
    X.press(k, v);
    const A = X.S, got = A.seen.filter(q => !b.seen.includes(q)), w = `${at} ${k}=${v}`;
    const off = b.st.brk && b.st.chk && (A.m === 'M' || b.st.dis), newMm = Object.keys(A.mm).length > b.mm;
    for (const q of got) {
      const lv = X.CK[q][1], viaTool = k === 'z' || k === 'go';
      if (lv === 'a' && !off) E('停電・施錠・検電をしないで、触る測定が記録された', w);
      if ((q === 'shaft' || q === 'str') && !b.st.dep) E('圧力を抜かないで、軸かストレーナーを触れた', w);
      if (lv === 'b' && !b.st.ppe && !off) E('保護具なしで、電圧の測定が記録された', w);
      if (lv === 't') {
        const is = (p, ...r) => b.seen.includes(p) && r.includes(X.observe(A.m, A.c, p)[0]);
        if (!['shaft', 'ir', 'wind'].every(p => is(p, 'ok')) || A.c === 'insM' || A.c === 'insC') E('軸・絶縁・巻線に異常があるのに、確認運転ができた', w);
        if (is('cont', 'bad') || is('v1', 'lost') || is('valve', 'full') || is('param', 'short')) E('原因が見つかっているのに、確認運転ができた', w);
      }
      if (lv === 't') { for (const p of ['shaft', 'ir', 'wind', ...(A.m === 'M' ? ['v1', 'cont'] : [])]) if (!b.seen.includes(p)) E('確認しないで、確認運転ができた', w + ' 未確認 ' + p) }
      if (viaTool && q === 'cont' && A.c !== 'phase' && !['R1-U', 'S1-V', 'T1-W'].every(p => ('OHM:' + p) in A.mm)) E('離れた状態を測らないで、接点の導通を判定した', w);
    }
    const clamped = A.log.slice(b.log).some(l => l[0].startsWith('クランプ: '));
    if (clamped && !b.st.ppe) E('保護具なしで、電流を測れた', w);
    for (const q of ['dis', 'chk']) if (A.st[q] && !b.st[q] && !b.st.ppe) E('保護具なしで、検電か直流電圧の測定が済んだ', w);
    if (A.st.brk && !b.st.brk && !b.st.cmd && X.CAUSES[A.c].kind !== 'weld') E('製造担当に伝えて指令を切る前に、遮断器を切れた', w);
    if (X.CAUSES[A.c].kind === 'weld' && b.run && (newMm || clamped)) E('止まらないポンプのまま、測れた', w);
    if (newMm && A.rng === 'OHM' && !off) E('停電・検電の前に、抵抗のレンジで測れた', w);
    if (newMm && A.rng !== 'OHM' && !b.st.ppe) E('保護具なしで、電圧を測れた', w);
    if (A.push && !(A.st.brk && A.st.chk)) E('停電の前に、接触器を押し込めた', w);
    if ((A.st.dis || A.st.chk || A.st.dep) && !A.st.brk) E('遮断器を切る前に、次の手順へ進めた', w);
    if (A.m === 'I' && A.st.chk && !A.st.dis) E('インバータで、待つ前に検電が済んだ', w);
    if (b.ph === 'play' && A.phase === 'fix') {
      if (b.run) E('回ったまま、原因を直す段階へ進めた', w);
      if (v !== A.c || k !== 'c') E('違う原因で正解になった', w);
      if (X.CAUSES[A.c].kind === 'nostart' && !b.st.cmd) E('起動指令を切らないで、直す段階へ進めた', w);
      if (!X.CAUSES[A.c].must.every(q => b.seen.includes(q))) E('決め手を確かめないで、正解になった', w);
    }
    if (A.rst.length > b.rst && +v !== b.rst) E('復旧の順番を飛ばせた', w);
    if (A.st.brk && A.run) E('遮断器を切ったのに、回っている', w);
    if (X.VS.f > 0 && !X.VS.brk) E('電源が無いのに、回っている', w);
    if (X.VS.lock && X.VS.brk) E('施錠したまま、遮断器が入っている', w);
    if (A.phase === 'play' && A.run !== (X.VS.f > 0)) E('状態と立体の回転が違う', w);
    if (/undefined|NaN/.test(X.text() + X.html())) E('文に undefined か NaN が出た', w);
    if (A.bad.length > b.bad && !X.text().startsWith('危険: ')) E('危険な操作なのに、危険と書いていない', w);
  };

  /* 案内 */
  for (const [m, c] of all) {
    X.start(m, c); let i = 0;
    for (; i < 90 && X.S.phase === 'play'; i++) {
      const [k, v] = Object.entries(X.nextMove().d)[0] || [];
      if (!k || !X.shown().some(b => b[0] === k && b[1] === String(v))) { E('案内のボタンが画面に無い', `${m}${c} ${k}=${v}`); break }
      watch('案内 ' + m + c, k, String(v));
    }
    n.案内の最長 = Math.max(n.案内の最長, i);
    if (X.S.phase !== 'fix') { E('案内だけでは解けない', m + c); continue }
    if (X.S.bad.length || X.S.wrong) E('案内に従うと、危険か誤答になる', m + c + ' ' + X.S.bad.join('/'));
    for (let q = 0; q < X.REST.length; q++) watch('復旧 ' + m + c, 'r', String(q));
    if (X.S.phase !== 'done' || X.VS.f !== 50) E('復旧が終わらない', m + c);
  }

  /* 近道は、必ず危険になる */
  const trap = (name, m, c, ...ps) => { X.start(m, c); ps.forEach(([k, v]) => watch('近道 ' + name, k, v)); n.近道++; if (!X.S.bad.length) E('危険な近道が、危険にならない', name) };
  const cut = m => [['s', 'ppe'], ['s', 'cmd'], ['s', 'brk'], ...(m === 'I' ? [['s', 'dis']] : []), ['s', 'chk']];
  for (const m of ['M', 'I']) {
    trap(m + ' 停電しないで軸に触る', m, 'jam', ['k', 'shaft']);
    trap(m + ' 検電しないで軸に触る', m, 'jam', ['s', 'ppe'], ['s', 'cmd'], ['s', 'brk'], ['k', 'shaft']);
    trap(m + ' 圧力を抜かずに軸に触る', m, 'jam', ...cut(m), ['k', 'shaft']);
    trap(m + ' 圧力を抜かずにストレーナーを開ける', m, 'str', ...cut(m), ['k', 'str']);
    trap(m + ' 保護具なしで電圧を測る', m, 'jam', ['g', 'AC'], ['z', 'R1'], ['z', 'S1']);
    trap(m + ' 電気が来たまま抵抗を測る', m, 'jam', ['s', 'ppe'], ['g', 'OHM'], ['z', 'U'], ['z', 'V']);
    trap(m + ' 確かめる前の確認運転', m, 'jam', ['k', 'trial']);
    trap(m + ' 直さずにリセットして運転', m, 'jam', ['id', 're']);
    trap(m + ' 地絡のままリセットして運転', m, 'insM', ['id', 're']);
  }
  trap('保護具なしで検電', 'M', 'jam', ['s', 'cmd'], ['s', 'brk'], ['s', 'chk']);
  trap('保護具なしで直流電圧を測る', 'I', 'jam', ['s', 'cmd'], ['s', 'brk'], ['s', 'dis']);
  trap('保護具なしでクランプ', 'M', 'closed', ['l', 'R']);
  trap('溶着で回ったまま電圧を測る', 'M', 'weld', ['s', 'ppe'], ['g', 'AC'], ['z', 'R1'], ['z', 'S1']);
  trap('溶着で回ったままクランプ', 'M', 'weld', ['s', 'ppe'], ['l', 'R']);
  trap('締切のまま回し続けてクランプ', 'M', 'closed', ['k', 'valve'], ['s', 'ppe'], ...Array(8).fill(['l', 'R']));
  trap('締切のまま回し続けて電圧を測る', 'M', 'closed', ['k', 'valve'], ['s', 'ppe'], ['g', 'AC'], ['z', 'R1'], ['z', 'S1'], ['go', '1'], ['go', '1'], ['go', '1']);
  trap('締切を見た後も、見て回るだけ', 'M', 'closed', ['k', 'valve'], ...['disp', 'trend', 'level', 'sound', 'rot', 'con'].map(k => ['k', k]));
  trap('弁が閉まったまま、もう一度運転', 'M', 'closed', ['k', 'valve'], ['s', 'cmd'], ['id', 're']);
  trap('待たずにインバータの線に触る', 'I', 'insM', ['s', 'ppe'], ['s', 'cmd'], ['s', 'brk'], ['k', 'ir']);
  trap('停電の前に接触器を押し込む', 'M', 'phase', ['h', 'push']);
  trap('溶着したまま電源を戻す', 'M', 'weld', ['s', 'ppe'], ['s', 'brk'], ['s', 'brk']);

  /* 断るべき操作を断る */
  X.start('I', 'jam'); [['s', 'ppe'], ['s', 'cmd'], ['s', 'brk'], ['g', 'DC'], ['z', 'P'], ['z', 'NN']].forEach(p => watch('残留電圧', ...p));
  if (!(X.S.mm['DC:NN-P'] > 50)) E('待つ前の直流電圧が、残っていない表示になる', String(X.S.mm['DC:NN-P']));
  X.start('M', 'coil'); watch('人払い', 's', 'ppe'); watch('人払い', 'h', 'start');
  if (X.S.start) E('人を離す確認をしないで、起動を押せた', 'Mcoil');
  X.start('I', 'decel'); [...cut('I'), ['s', 'dep'], ['k', 'shaft'], ['k', 'ir'], ['g', 'OHM'], ['z', 'U'], ['z', 'V'], ['z', 'V'], ['z', 'W'], ['z', 'U'], ['z', 'W'], ['k', 'trial'], ['l', 'all']].forEach(p => watch('1回だけ', ...p));
  if (!X.S.trialed) E('確認運転まで進めない', 'Idecel');
  watch('1回だけ', 'k', 'trial'); if (X.S.tq) E('責任者へ報告しないで、2回目の確認運転ができた', 'Idecel');
  /* 異常があるまま確認運転へ進めない */
  for (const [m, c] of [['I', 'insM'], ['I', 'insC'], ['I', 'jam'], ['I', 'wopen'], ['I', 'decel'], ['M', 'phase'], ['M', 'src'], ['M', 'over']]) {
    X.start(m, c); const zz = ps => ps.flatMap(([a, b]) => [['z', a], ['z', b]]), C = [['R1', 'M2'], ['S1', 'M4'], ['T1', 'M6']];
    const seen = c === 'decel' ? [['k', 'param']] : m === 'M' ? [...(c === 'over' ? [['k', 'valve']] : []), ['s', 'ppe'], ['g', 'AC'], ...zz([['R1', 'S1'], ['S1', 'T1'], ['R1', 'T1']])] : [];
    const con = m === 'M' ? [...zz(C), ['h', 'push'], ...zz(C), ['h', 'push']] : [];
    [...seen, ...cut(m), ['s', 'dep'], ['k', 'shaft'], ['k', 'ir'], ['g', 'OHM'], ['z', 'U'], ['z', 'V'], ['z', 'V'], ['z', 'W'], ['z', 'U'], ['z', 'W'], ...con, ['k', 'trial']].forEach(p => watch('異常のまま確認運転 ' + m + c, ...p));
    if (![...(m === 'M' ? ['v1', 'cont'] : []), 'shaft', 'ir', 'wind'].every(q => X.S.seen.includes(q))) E('確認運転の前提がそろわず、調べられない', m + c);
    if (X.S.tq) { E('異常があるのに、確認運転へ進めた', m + c); watch('異常のまま確認運転 ' + m + c, 'l', 'each') }
  }

  /* 欠相を調べないで確認運転へ進めない */
  X.start('M', 'thset');
  for (const p of [...cut('M'), ['s', 'dep'], ['k', 'shaft'], ['k', 'ir'], ['g', 'OHM'], ['z', 'U'], ['z', 'V'], ['z', 'V'], ['z', 'W'], ['z', 'U'], ['z', 'W']]) watch('欠相', ...p);
  if (!X.S.seen.includes('wind')) E('巻線の抵抗が記録にまとまらない', 'Mthset');
  watch('欠相', 'k', 'trial');
  if (X.S.tq) E('電源と接点を測らないで、確認運転ができた', 'Mthset');

  /* 無作為（種は固定） */
  let z = 20261231; const rnd = a => { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; return a[Math.floor(z / 4294967296 * a.length)] };
  for (let t = 0; t < 450; t++) {
    const [m, c] = rnd(all); X.start(m, c);
    if (t % 3) cut(m).concat(t % 3 > 1 ? [['s', 'dep']] : []).forEach(p => watch('準備 ' + m + c, ...p));
    for (let i = 0; i < 60; i++) { const bs = X.shown(); if (!bs.length) break; watch('無作為 ' + m + c, ...rnd(bs)); n.無作為++ }
  }
  return { errs, n };
}

/* わざと壊す: [何を, 元の文, 壊した文, （2か所目の元の文, 壊した文）] */
const BREAK = [
  ['停電の判定を外す', 'const elec=()=>S.st.brk&&', 'const elec=()=>true||S.st.brk&&'],
  ['検電の判定を外す', "(S.m==='M'||S.st.dis)&&S.st.chk;", "(S.m==='M'||S.st.dis);"],
  ['インバータの待ち時間を外す', "(!st.brk||S.m==='I'&&!st.dis)){say(", '(!st.brk)){say('],
  ['圧力の判定を外す', "if(['shaft','str'].includes(k)&&!st.dep){", 'if(false){'],
  ['電圧測定の保護具を外す', "if(!st.ppe)return dg('保護具", "if(false)return dg('保護具"],
  ['抵抗レンジの検電の確認を外す', "if(!elec())return dg(m==='I'", "if(false)return dg(m==='I'"],
  ['押し込みの停電確認を外す', 'if(S.push&&!elec()){S.push=false;', 'if(false){S.push=false;'],
  ['確認運転の前提を外す', "if(!['shaft','ir','wind'].every(q=>S.seen.includes(q))){", 'if(false){'],
  ['欠相の確認を外す', "if(S.m==='M'&&!['v1','cont'].every(", "if(false&&!['v1','cont'].every("],
  ['離れた接点の測定を省く', "if(pair3('OHM',C3)&&(c==='weld'||pair3('OHM',C3,'p')))", "if(pair3('OHM',C3,'p'))"],
  ['回ったまま正解にする', "if(S.run){say('筋は通っています。", "if(false){say('筋は通っています。"],
  ['指令が入ったまま正解にする', "if(X().kind==='nostart'&&!S.st.cmd){", 'if(false){'],
  ['決め手なしで正解にする', "if(u.length){say('筋は", "if(false){say('筋は"],
  ['復旧の順番を見ない', 'if(i!==n){S.rw=', 'if(false){S.rw='],
  ['リセットを危険にしない', "else if(x.kind==='trip'){const sudden=!S.st.cmd;S.st.cmd=false;danger(", "else if(x.kind==='trip'){const sudden=!S.st.cmd;S.st.cmd=false;say("],
  ['溶着の復電を危険にしない', "if(X().kind==='weld'){S.run=true;danger(", "if(X().kind==='weld'){S.run=true;say("],
  ['案内が検電を飛ばす', "...(S.m==='I'?['dis']:[]),'chk',...(['shaft'", "...(S.m==='I'?['dis']:[]),...(['shaft'"],
  ['案内が指令を切らない', "x.kind==='nostart'&&!st.cmd?step(", 'false?step('],
  ['故障が見分けられない', "return c==='wopen'?['bad',", "return c==='wopen'?['ok',"],
  ['決め手の測定が消える', "must:['ir2'],\n  fix:'モーターを", "must:['none'],\n  fix:'モーターを"],
  ['地絡の値を戻す', '合わせて、ほぼ 0 MΩ。', '合わせて 0.2 MΩ。'],
  ['作業用の接地を外す文を消す', '測定線・工具・作業用の接地を外して', '測定線・工具を外して'],
  ['上流のヒューズの注意を消す', '上流のヒューズには電気が来ている。', '上流のヒューズを替える。'],
  ['検電の保護具を外す', "if((k==='dis'||k==='chk')&&!st.ppe){", 'if(false){'],
  ['クランプの保護具を外す', "if(!S.st.ppe){danger('保護具と資格を確かめずに、電気が来ている線へ", "if(false){danger('保護具と資格を確かめずに、電気が来ている線へ"],
  ['復旧の並びを入れ替える', "const REST=[", "const REST=[['遮断器が「切」にあることを見てから入れ、保護をリセットする',''],"],
  ['地絡のまま確認運転', "if(c==='insM'||c==='insC')return no('地絡の保護", "if(false)return no('地絡の保護"],
  ['軸の異常のまま確認運転', "if(observe(S.m,c,'shaft')[0]!=='ok'||", 'if(false&&'],
  ['ケーブルの地絡だけ確認運転を許す', "if(c==='insM'||c==='insC')return no('地絡の保護", "if(c==='insM')return no('地絡の保護"],
  ['電源の欠相が見つかった後の確認運転', "||rec('v1','lost')", ''],
  ['弁の全開が見つかった後の確認運転', "||rec('valve','full')", ''],
  ['検電を見るだけにする', '触る所を検電する', '触る所を見る'],
  ['ヒューズの注意を行コメントへ移す', 'このポンプの遮断器を切っても、上流のヒューズには電気が来ている。', '', '\nconst REST=[', '\n// このポンプの遮断器を切っても、上流のヒューズには電気が来ている。\nconst REST=['],
  ['安全の欄を消す', '<div class="sf" id="sf"></div>', ''],
  ['図面の欄の名前を変える', '<svg id="sheet"', '<svg id="sheet2"'],
  ['原因の欄を隠す', 'id="ca"></div>', 'id="ca" hidden></div>'],
  ['記録の欄を隠す', '<ul id="log">', '<ul id="log" hidden>'],
  ['操作の欄を包む所ごと隠す', '<aside>', '<aside HIDDEN>'],
  ['測るボタンを押せなくする', 'data-go="1" id="go">', 'data-go="1" id="go" disabled>'],
  ['測るボタンを消す', '<button class="main" data-go="1" id="go">同じ所をもう一度測る</button>', ''],
  ['リセットのボタンを消す', '<button class="red" id="re">リセットして、もう一度運転する</button>', ''],
  ['接点の異常が見つかった後の確認運転', "if(rec('cont','bad')||", 'if('],
  ['減速時間の異常が見つかった後の確認運転', "||rec('param','short'))", ')'],
  ['待ち時間を短くする', "['dis','10分以上待ち", "['dis','1分以上待ち"],
  ['待つ前の直流電圧を0にする', "st.dis?0:210", "st.dis?0:0"],
  ['溶着のまま図面で測る', "if(x.kind==='weld'&&S.run)return dg(", "if(false)return dg("],
  ['溶着のままクランプ', "if(x.kind==='weld'&&S.run){danger('止まらないポンプのまま、測定を始めようとした。まず上流の遮断器で切る。'", "if(false){danger(''"],
  ['回し続けた測定を見逃す', 'S.hot+=2;if(S.hot>=5', 'S.hot+=2;if(S.hot>=5e9'],
  ['回し続けたクランプを見逃す', 'S.hot+=1;if(S.hot>=6', 'S.hot+=1;if(S.hot>=6e9'],
  ['回したまま見て回るのを見逃す', "S.hot+=3;if(S.hot>=5", "S.hot+=3;if(S.hot>=5e9"],
  ['人払いを飛ばす', "if(!S.okst){S.okst=true;say(", "if(false){S.okst=true;say("],
  ['指令の前に遮断できる', "if(k==='brk'&&!st.cmd){say(", 'if(false){say('],
  ['異常を見つけた後の再運転を許す', "if(!was&&CAUSES[c].must.some(", "if(false&&CAUSES[c].must.some("],
  ['確認運転を何回でも許す', 'if(S.trialed&&!S.rep){', 'if(false){'],
  ['溶着をたたいて直す', 'たたいて直さない。', 'たたいて直してもよい。'],
  ['ヒューズの注意をコメントへ移す', 'このポンプの遮断器を切っても、上流のヒューズには電気が来ている。', '/* このポンプの遮断器を切っても、上流のヒューズには電気が来ている。 */'],
  ['遮断したのに回り続ける', "if(k==='brk'){S.run=false;VS.view", "if(k==='brk'){VS.view"],
];

const src = fs.readFileSync(SRC, 'utf8');
if (process.argv.includes('--self-test')) {
  let bad = 0;
  const base = [...scan(src).errs.keys()]; // 壊していない教材で落ちるなら、下の「検出」は何も証明しない
  if (base.length) { console.log('[NG] 壊していない教材に誤りがある: ' + base.join(' / ')); process.exit(1) }
  for (const [name, a, b, a2, b2] of BREAK) {
    if (src.split(a).length !== 2 || a2 && src.split(a2).length !== 2) { console.log(`[NG] 壊す場所が1つに決まらない: ${name}`); bad++; continue }
    let hit; try { hit = [...scan(a2 ? src.replace(a, () => b).replace(a2, () => b2) : src.replace(a, () => b), true).errs.keys()] } catch (e) { hit = [e instanceof Found ? e.message : '例外: ' + e.message] }
    if (!hit.length || hit[0].startsWith('例外')) { console.log(`[NG] 検出できない: ${name} ${hit}`); bad++ }
    else if (process.argv.includes('-v')) console.log(`${name} → ${hit.join(' / ')}`);
  }
  console.log(bad ? `[NG] self-test: ${bad} 件` : `[OK] self-test: 壊した教材 ${BREAK.length} 種をすべて検出`);
  process.exit(bad ? 1 : 0);
}
const { errs, n } = scan(src);
for (const [w, at] of errs) console.log(`[NG] ${w}: ${at}`);
console.log(`${errs.size ? '[NG]' : '[OK]'} 故障27件・誤り ${errs.size} 件（案内の最長 ${n.案内の最長} 手・近道 ${n.近道} 通り・無作為 ${n.無作為} 回）`);
process.exit(errs.size ? 1 : 0);
