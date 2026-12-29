#!/usr/bin/env node
/* キュービクル 3D 教材（docs/01-koatsu/cubicle-3d/app.js）の停電・復電の操作規則を全探索する。
 *
 * 教材は「安全な手順」を正解として教えるので、危険な操作が1つでも通れば FAIL にする。
 * 危険の条件は docs/05-hozen/outage-work.md と docs/10-safety/lockout-tagout.md の手順から書いた。
 * 2026-12-29 に、施錠前の検電と、放電後の再検電の抜けが、手元の検査を「違反 0 件」で通っていた。
 *
 *   node scripts/check_cubicle_ops.js --self-test   # 規則をわざと壊し、検出できるか確かめる
 *   node scripts/check_cubicle_ops.js               # 本走査
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '../docs/01-koatsu/cubicle-3d/app.js');

function cut(s, a, b) {
  const i = s.indexOf(a), j = s.indexOf(b, i);
  if (i < 0 || j < 0) throw new Error(`app.js の目印が見つからない: ${a} / ${b}`);
  return s.slice(i, j);
}

function scan(src) {
  const code = 'let S,mode="op";' + cut(src, 'const fresh=', '/* ---------- 単線結線図') +
    cut(src, 'const NG=', '/* ---------- 事故') + ';({OPS,live,chg,fresh,get:()=>S,set:v=>{S=v}})';
  const X = vm.runInNewContext(code), J = JSON.stringify, errs = new Set(), goals = new Set();
  const start = X.fresh(), seen = new Set([J(start)]), queue = [[start, []]];
  while (queue.length) {
    const [st, steps] = queue.shift();
    X.set({ ...st });
    const l = X.live(), c = X.chg();
    // 閉じた開閉器の両側は同じ電位なので、残留電荷の色もそろう
    for (const [k, a, b] of [['ds', 'cab', 'ds2'], ['vcb', 'ds2', 'bus'], ['lbs', 'bus', 'scl'], ['pc3', 'bus', 'h3'], ['pc1', 'bus', 'h1']])
      if (st[k] && !l[a] && !l[b] && !!c[a] !== !!c[b]) errs.add(`残留電荷の色が ${k} の両側で違う`);
    for (const k of Object.keys(X.OPS)) {
      X.set({ ...st });
      const r = X.OPS[k].f(), n = { ...X.get() };
      if (r[0] === 'ng') { if (J(n) !== J(st)) errs.add(`${k}: 断ったのに状態が変わる`); continue; }
      const on = s => n[s] && !st[s];
      const rules = [
        [k === 'ds' && st.vcb, 'VCB が入ったまま DS を操作'],
        [(on('pas') || on('ds') || on('vcb')) && (st.lock || st.gnd), '錠・接地が残ったまま投入'],
        [on('pas') && (st.ds || st.vcb), '下流が閉じたまま PAS を投入'],
        [on('vcb') && (!st.ds || !st.pas || st.m3), 'VCB の投入順が違う'],
        [k === 'test' && (st.pas || !st.lock), '充電中・施錠前の検電'],
        [k === 'dis' && (st.pas || !st.lock || !st.test), '検電・施錠の前の放電'],
        [on('gnd') && (st.pas || st.ds || !st.lock), '開放・施錠の前の短絡接地'],
        [on('gnd') && (!st.test || !st.dis || !st.re || st.qc || st.qs), '検電・放電・再検電の前の短絡接地'],
        [k === 'lock' && !n.lock && st.gnd, '接地が残ったまま解錠'],
        [/生きています/.test(r[2]) && k === 'ds' && !n.pas, 'PAS が開なのに「生きています」と出る'],
      ];
      for (const [bad, why] of rules) if (bad) errs.add(`${why}: ${[...steps, k].join(' → ')}`);
      if (on('gnd')) goals.add('停電');
      if (goals.has('停電') && st.done && on('m3')) goals.add('復電');
      const j = J(n);
      if (!seen.has(j)) { seen.add(j); queue.push([n, [...steps, k]]); }
    }
  }
  for (const g of ['停電', '復電']) if (!goals.has(g)) errs.add(`${g}の最後まで進めない`);
  return { states: seen.size, errs: [...errs] };
}

const src = fs.readFileSync(SRC, 'utf8');
if (process.argv.includes('--self-test')) {
  // [壊し方, 元の文字列, 置き換え, 検出すべき語]
  const MUT = [
    ['施錠前の検電を通す', "if(!S.lock)return[NG,'先に施錠します'", "if(0)return[NG,'先に施錠します'", '施錠前の検電'],
    ['再検電を不要にする', 'if(!S.re)', 'if(0)', '再検電の前の短絡接地'],
    ['VCB が入ったまま DS を開ける', "if(S.vcb)return[NG,'アーク", "if(0)return[NG,'アーク", 'DS を操作'],
    ['接地が残ったまま解錠する', "if(S.gnd)return[NG,'先に短絡接地を外します'", "if(0)return[NG,'先に短絡接地を外します'", '解錠'],
    ['残留電荷を母線へ続けない', 'bus:b,', 'bus:0,', '両側で違う'],
    ['検電を常に断る', "if(S.pas)return[NG,'検電器が鳴りました'", "if(1)return[NG,'検電器が鳴りました'", '最後まで進めない'],
  ];
  let ng = 0;
  for (const [name, a, b, want] of MUT) {
    if (src.split(a).length !== 2) { ng++; console.log(`[NG] self-test: 壊す場所が1か所に決まらない: ${name}`); continue; }
    if (!scan(src.replace(a, b)).errs.some(e => e.includes(want))) { ng++; console.log(`[NG] self-test: 検出できない: ${name}`); }
  }
  console.log(ng ? `[NG] self-test: ${ng} 件失敗` : `[OK] self-test: 壊した規則 ${MUT.length} 種をすべて検出`);
  process.exit(ng ? 1 : 0);
}
const { states, errs } = scan(src);
errs.forEach(e => console.log('[NG] ' + e));
console.log(errs.length ? `[NG] ${errs.length} 件` : `[OK] ${states} 状態を全探索・危険な操作 0 件`);
process.exit(errs.length ? 1 : 0);
