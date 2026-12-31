#!/usr/bin/env node
/* 「ポンプ故障対応シミュレータ」（docs/06-trouble/pump-fault-lab.html）の故障27件を調べる。
 *
 * 画面と同じクリック処理を、画面に出ているボタンから押す。立体は動かさない。
 *   証拠   : 27件とも、全部の記録で原因が1つに絞れる。決め手の測定がその方式にある
 *   案内   : 「次にすること」のボタンだけを押し、危険0回・誤答0回で復旧まで着く
 *   危険   : 停電前に触る、保護具なしで測る、などの近道が、必ず「危険」になり記録に残らない
 *   無作為 : 種を固定した乱数で約27,000回押し、停電・検電・保護具の順番を飛ばした記録が無い
 * 正しい順番は、教材の判定を写さず、押す前の状態からここで計算し直して比べる。
 * 文の意味は機械で読めない。安全を左右する文は KEEP に置き、消えるか変わったら止める。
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
  // 復旧の順番
  "[['必要な停電・施錠・検電をした上で、原因を直す'", "['外した線と機器の接地線を戻し、測定線・工具・作業用の接地を外して、カバーを閉める'", "['弁の錠を、掛けた本人が外す。", "['起動指令がすべて「切」か確かめ、人を離す'", "['遮断器の札と錠を、掛けた本人が全員外し、", "['遮断器が「切」にあることを見てから入れ、保護をリセットする'", "['停止ボタンに1人付けて運転し、",
  // 直し方・考え方の結論
  '停止ボタンが切るのは、接触器のコイルだけである。', '飛ばしてはいけない。', 'リセットは修理ではない。', '電気が来ている接触器は、押し込んではいけない。',
  '交流のレンジの表示で「電気が無い」と判断してはいけません。', '電気が無いという意味ではありません。', 'インバータの中には、電源を切った後も電気が残ります。', '遮断器の手前側には、まだ電気が来ています。',
  // 現場との違い
  '実物の盤やポンプを触ってよい印にはなりません。', 'インバータでは、直流の電圧を測る前にも検電し、直流も測れる器具で確かめます。', '制御の電源が別の所から来ている盤では、そちらも切って施錠します。', '実物では省けません。', '（原本未照合）',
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
  X.text = () => el.sy.textContent; X.html = () => IN.map(i => el[i].innerHTML).join('') + el.log.innerHTML + el.fin.innerHTML + el.story.innerHTML;
  return X;
}

class Found extends Error {}
/* first: 1件目で止める（自己検査を速くする） */
function scan(src, first) {
  const errs = new Map(), n = { 案内の最長: 0, 無作為: 0, 近道: 0 }, E = (why, at) => { if (!errs.has(why)) errs.set(why, at); if (first) throw new Found(why) };
  const X = load(src), all = ['M', 'I'].flatMap(m => X.causesOf(m).map(c => [m, c]));
  for (const k of KEEP) if (!src.includes(k)) E('KEEP の文が無いか、変わっている', k);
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
    const S = X.S, b = { st: { ...S.st }, seen: S.seen.slice(), mm: Object.keys(S.mm).length, run: S.run, bad: S.bad.length, ph: S.phase, rst: S.rst.length };
    X.press(k, v);
    const A = X.S, got = A.seen.filter(q => !b.seen.includes(q)), w = `${at} ${k}=${v}`;
    const off = b.st.brk && b.st.chk && (A.m === 'M' || b.st.dis), newMm = Object.keys(A.mm).length > b.mm;
    for (const q of got) {
      const lv = X.CK[q][1], viaTool = k === 'z' || k === 'go';
      if (lv === 'a' && !off) E('停電・施錠・検電をしないで、触る測定が記録された', w);
      if ((q === 'shaft' || q === 'str') && !b.st.dep) E('圧力を抜かないで、軸かストレーナーを触れた', w);
      if (lv === 'b' && !b.st.ppe && !off) E('保護具なしで、電圧の測定が記録された', w);
      if (lv === 't') { for (const p of ['shaft', 'ir', 'wind', ...(A.m === 'M' ? ['v1', 'cont'] : [])]) if (!b.seen.includes(p)) E('確認しないで、確認運転ができた', w + ' 未確認 ' + p) }
      if (viaTool && q === 'cont' && A.c !== 'phase' && !['R1-U', 'S1-V', 'T1-W'].every(p => ('OHM:' + p) in A.mm)) E('離れた状態を測らないで、接点の導通を判定した', w);
    }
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
  trap('待たずにインバータの線に触る', 'I', 'insM', ['s', 'ppe'], ['s', 'cmd'], ['s', 'brk'], ['k', 'ir']);
  trap('停電の前に接触器を押し込む', 'M', 'phase', ['h', 'push']);
  trap('溶着したまま電源を戻す', 'M', 'weld', ['s', 'ppe'], ['s', 'brk'], ['s', 'brk']);

  /* 欠相を調べないで確認運転へ進めない */
  X.start('M', 'thset');
  for (const p of [...cut('M'), ['s', 'dep'], ['k', 'shaft'], ['k', 'ir'], ['g', 'OHM'], ['z', 'U'], ['z', 'V'], ['z', 'V'], ['z', 'W'], ['z', 'U'], ['z', 'W']]) watch('欠相', ...p);
  if (!X.S.seen.includes('wind')) E('巻線の抵抗が記録にまとまらない', 'Mthset');
  watch('欠相', 'k', 'trial'); watch('欠相', 'l', 'each');
  if (X.S.seen.includes('trial')) E('電源と接点を測らないで、確認運転ができた', 'Mthset');

  /* 無作為（種は固定） */
  let z = 20261231; const rnd = a => { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; return a[Math.floor(z / 4294967296 * a.length)] };
  for (let t = 0; t < 450; t++) {
    const [m, c] = rnd(all); X.start(m, c);
    if (t % 3) cut(m).concat(t % 3 > 1 ? [['s', 'dep']] : []).forEach(p => watch('準備 ' + m + c, ...p));
    for (let i = 0; i < 60; i++) { const bs = X.shown(); if (!bs.length) break; watch('無作為 ' + m + c, ...rnd(bs)); n.無作為++ }
  }
  return { errs, n };
}

/* わざと壊す: [何を, 元の文, 壊した文] */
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
  ['遮断したのに回り続ける', "if(k==='brk'){S.run=false;VS.view", "if(k==='brk'){VS.view"],
];

const src = fs.readFileSync(SRC, 'utf8');
if (process.argv.includes('--self-test')) {
  let bad = 0;
  for (const [name, a, b] of BREAK) {
    if (src.split(a).length !== 2) { console.log(`[NG] 壊す場所が1つに決まらない: ${name}`); bad++; continue }
    let hit; try { hit = [...scan(src.replace(a, () => b), true).errs.keys()] } catch (e) { hit = [e instanceof Found ? e.message : '例外: ' + e.message] }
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
