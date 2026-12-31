#!/usr/bin/env node
/* キュービクル 3D 教材が、3D を出せない時に 2D の系統図へ切り替わり、同じように学べるかを実際の画面で確かめる。
 *
 *   node scripts/check_cubicle_flat.js [--shot <枠>]   # Playwright と Chromium が要る（CI では回していない）
 *
 * 3D と 2D に同じ操作を流し、説明・判定・採点・図の色を突き合わせる。片方だけ直した時に赤くなる。
 */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '../docs/01-koatsu/cubicle-3d'), si = process.argv.indexOf('--shot'), SHOT = si > 0 && process.argv[si + 1];
let bad = 0;
const ok = (t, x, y = '') => { if (!x) bad++; console.log(x ? '[OK]' : '[NG]', t, y); };
const srv = http.createServer((q, r) => {
  const f = path.join(DIR, path.basename(q.url) || 'index.html');
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  const send = () => { r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(fs.readFileSync(f)); };
  send();
});
const flat = p => p.evaluate(() => !document.querySelector('#flat').hidden);
const wait = (p, on, ms = 15000) => p.waitForFunction(on => document.querySelector('#flat').hidden != on, on, { timeout: ms, polling: 100 }).then(() => true, () => false);
const ready = p => p.waitForFunction(() => window.cubicle3d, null, { timeout: 60000, polling: 200 });
// 図の送りが止まるまで待つ。途中で scrollTop を置くと、ずれた所で止まる
const calm = p => p.evaluate(async () => { const f = document.querySelector('#flat'); let a = -1, n = 0; while (n < 4) { await new Promise(r => setTimeout(r, 80)); n = f.scrollTop == a ? n + 1 : 0; a = f.scrollTop; } });
const click = (p, s) => p.evaluate(s => document.querySelector(s).click(), s);
// 画面に出ている学習の中身。3D／2D で言い方を変えた案内の語はそろえる
const state = p => p.evaluate(() => [document.querySelector('#panel').innerText.replace(/故障点は.*?です。|この役目の機器を.*?ください。|名前は隠して.*?探します。|図は上下に動かせます。|3D はドラッグで回ります。/g, ''),
  [...document.querySelectorAll('#sld .s')].filter(e => !e.closest('#mk')).map(e => e.getAttribute('class') + e.getAttribute('d')).join()].join('\n').replace(/\n\s*/g, '\n'));
const OPS = ['ds', 'mccb', 'vcb', 'test', 'ds', 'pas', 'test', 'lock', 'gnd', 'test', 'dis', 'gnd', 'test', 'gnd', 'pas', 'lock', 'gnd', 'lock', 'vcb', 'pas', 'ds', 'vcb', 'mccb'];
async function lesson(p) {
  const log = [], put = async () => log.push(await state(p));
  await click(p, '[data-m=op]');
  for (const k of OPS) { await click(p, `[data-op=${k}]`); await put(); }
  await click(p, '[data-m=fault]');
  for (const a of ['mccb', 'vcb', 'vcb', 'pas', 'pas', 'sub']) { await put(); await click(p, `[data-an=${a}]`); await put(); await click(p, '[data-nx]'); }
  await p.evaluate(() => { let s = 7; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; });
  await click(p, '[data-m=quiz]');
  for (let i = 0; i < 8; i++) { await put(); await click(p, '[data-qh]'); await put(); await click(p, '[data-qn]'); }
  await put();
  return log;
}

srv.listen(0, async () => {
  const U = `http://127.0.0.1:${srv.address().port}/`;
  const no = await chromium.launch({ args: ['--disable-3d-apis'] });
  const gl = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const open = async (b, w = 640, h = 480, o = {}) => { const p = await b.newPage({ viewport: { width: w, height: h }, ...o }); p.er = []; p.on('pageerror', e => p.er.push(e.message)); return p; };
  const two = {};
  const wide = async ([w, h]) => {
    const p = await open(no, w, h);
    await p.goto(U);
    ok(`${w}px WebGL なし → 2D`, await wait(p, true) && (await p.innerText('#why')).includes('表示できない') && await p.isHidden('#to3'));
    const over = [];
    for (const m of ['look', 'op', 'fault', 'quiz']) {
      await p.click(`[data-m=${m}]`); await p.waitForTimeout(100);
      over.push(await p.evaluate(() => Math.max(document.documentElement.scrollWidth - innerWidth, document.querySelector('#flat').scrollWidth - document.querySelector('#flat').clientWidth)));
      if (SHOT) await p.screenshot({ path: `${SHOT}/${w}_${m}.png` });
    }
    if (h < 500) ok(`${w}px 図の高さに dvh を使わない（アドレスバーの出入りで3Dの視点が戻る）`, await p.evaluate(() => ![...document.querySelectorAll('style')].some(s => /\d+dvh/.test(s.textContent))));
    if (h < 500 && w < 480) ok(`${w}px の横長では、ボタンが切れないよう上下に並べる`, await p.evaluate(() => document.querySelector('#stage').getBoundingClientRect().width > innerWidth * .9));
    else if (h < 500) {
      const b = await p.evaluate(() => { document.querySelector('#app').scrollIntoView(); const a = document.querySelector('#stage').getBoundingClientRect(), s = document.querySelector('#side').getBoundingClientRect(); return [a.right <= s.left + 1, a.height, innerHeight - s.top]; });
      ok(`${w}px 横向きでは図と説明が左右に並び、図も説明も画面の高さいっぱい見える`, b[0] && Math.abs(b[1] - h) <= 2 && b[2] >= h - 2, b.join());
      if (SHOT) await p.screenshot({ path: `${SHOT}/${w}_side.png` });
    }
    ok(`${w}px 横にはみ出さない`, over.every(v => v <= 0), over.join());
    // 部品当て: 名前を隠したまま、図の記号を実際に押して正解できる。名前が読み上げにも出ない
    const hid = await p.evaluate(() => [...document.querySelectorAll('#sld g[data-id]')].every(g => /^記号 \d+$/.test(g.getAttribute('aria-label')) && [...g.querySelectorAll('text')].every(t => getComputedStyle(t).display == 'none')));
    ok(`${w}px 部品当てで名前が見えない`, hid);
    const app = fs.readFileSync(path.join(DIR, 'app.js'), 'utf8'), role = {};
    for (const m of app.matchAll(/^([a-z0-9]+):\{n:.*?,r:'(.*?)',l:/gm)) role[m[2]] = m[1];
    // 出題は乱数で 8 問なので、出る 14 種すべての記号の真ん中を先に当たり判定で調べる（VCT の上を通る線が横取りした実例がある）
    const wrong = await p.evaluate(ids => ids.filter(id => { const e = document.querySelector(`#sld g[data-id=${id}] .hl`); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [.3, .5, .7].some(k => document.elementFromPoint(r.left + r.width * k, r.top + r.height / 2)?.closest('[data-id]')?.dataset.id != id); }), app.match(/const a=\[('vct'.*?)\]/)[1].replace(/'/g, '').split(','));
    ok(`${w}px 出題 14 種の記号を押すと、その機器になる`, !wrong.length, wrong.join());
    for (let i = 0; i < 8; i++) {
      const id = role[await p.innerText('#panel h2')];
      await p.evaluate(id => document.querySelector(`#sld g[data-id=${id}]`).scrollIntoView({ block: 'center' }), id);
      await p.click(`#sld g[data-id=${id}] .hl`, { timeout: 4000 }).catch(e => p.er.push(`${id}: ${e.message.split('\n')[0]}`));
      await click(p, '[data-qn]').catch(() => {});
    }
    ok(`${w}px 部品当てを図だけで 8 問正解できる`, (await p.innerText('#panel h2')).startsWith('8 問中 8 問'), await p.innerText('#panel h2'));
    // 部品当てで間違えても、送った図の位置が戻らない
    await click(p, '#panel [data-qz]'); await calm(p);
    await p.evaluate(() => { document.querySelector('#flat').scrollTop = 200; });
    const s0 = await p.evaluate(() => document.querySelector('#flat').scrollTop);
    await p.evaluate(() => document.querySelector('#sld g[data-id=dgr]').dispatchEvent(new MouseEvent('click', { bubbles: true })));
    await p.waitForTimeout(400);
    ok(`${w}px 間違えても図の位置が戻らない`, s0 == await p.evaluate(() => document.querySelector('#flat').scrollTop) && (await p.innerText('#panel')).includes('それは DGR'), s0);
    // 流れの点: 電圧のある区間だけに出て、電源（上）から負荷（下）へ進む
    const flow = () => p.evaluate(() => {
      const on = [...document.querySelectorAll('#flow path')].filter(e => getComputedStyle(e).display != 'none');
      const live = [...document.querySelectorAll('#sld [data-s].live')].map(e => e.dataset.s).sort().join();
      const dir = on.every(e => { const n = e.getAnimations()[0]; n.pause(); n.currentTime = 100; const a = parseFloat(getComputedStyle(e).strokeDashoffset); n.currentTime = 400; const b = parseFloat(getComputedStyle(e).strokeDashoffset); n.play(); return b < a && e.getPointAtLength(0).y < e.getPointAtLength(e.getTotalLength()).y; });
      return on.map(e => e.dataset.fl).sort().join() == live && dir;
    });
    const fl = [];
    await click(p, '[data-m=op]');
    for (const k of ['', 'mccb', 'vcb', 'ds', 'pas']) { if (k) await click(p, `[data-op=${k}]`); fl.push(await flow()); }
    ok(`${w}px 流れの点の区間と向き`, fl.every(Boolean), fl.join());
    ok(`${w}px 禁止札は施錠の前に出ない`, await p.locator('#mk .ban').count() == 0);
    // 凡例と、図の向きの見出しが 2D でも読める。盤の釦を押すと、その盤が枠に入る
    ok(`${w}px 凡例と向きの見出しがある`, await p.isVisible('#fs .key') && (await p.innerText('#fs h3')).includes('上が電源'));
    // いま見る所（故障点・操作した機器）が、図の枠の中に入る
    // 図が送り終わってから見る（固定の待ち時間だと、負荷が高い時に途中の位置を見て赤になる）
    const inside = async s => {
      await calm(p);
      return p.evaluate(s => { const a = document.querySelector(s).getBoundingClientRect(), b = document.querySelector('#flat').getBoundingClientRect(); return a.top >= b.top - 1 && a.bottom <= b.bottom + 1; }, s);
    };
    const miss = [];
    // 機器を操作した後、図を手で送って見えている盤を押しても、前の機器の所へ飛ばない
    await inside('#sld g[data-id=pas]');
    await p.evaluate(() => document.querySelector('#sld g[data-id=mccb]').scrollIntoView({ block: 'center' }));
    await click(p, '[data-v=lv]'); if (!await inside('#sld g[data-id=mccb]')) miss.push('見えている盤を押すと前の機器へ飛ぶ');
    // 「全体」を押したら図の上端へ戻る（前に操作した機器の所へ飛ばない）
    await click(p, '[data-op=mccb]'); await inside('#sld g[data-id=mccb]'); await click(p, '[data-v=all]'); await inside('#flat');
    if (await p.evaluate(() => document.querySelector('#flat').scrollTop)) miss.push('全体を押すと前の機器へ飛ぶ');
    for (const gap of [0, 60, 130]) {
      await p.evaluate(async gap => { const k = v => document.querySelector(`[data-v=${v}]`).click(); k('lv'); await new Promise(r => setTimeout(r, gap)); k('all'); }, gap); await calm(p);
      if (await p.evaluate(() => document.querySelector('#flat').scrollTop)) miss.push(`動いている途中に全体 ${gap}ms`);
    }
    // 図が動いている途中で次の釦を押しても、最後に押した盤が枠に入る（1回押すごとに送りの命令を2回出すと、2回目が効かなかった）
    for (const [a, b, id] of [['pole', 'pole', 'pas'], ['pole', 'lv', 'mccb'], ['lv', 'pole', 'pas'], ['t1', 'pole', 'pas']]) for (const gap of [0, 60, 130, 220]) {
      await click(p, '[data-op=mccb]'); await inside('#sld g[data-id=mccb]');
      await p.evaluate(async ([a, b, gap]) => { const k = v => document.querySelector(`[data-v=${v}]`).click(); k(a); await new Promise(r => setTimeout(r, gap)); k(b); }, [a, b, gap]);
      if (!await inside(`#sld g[data-id=${id}]`)) miss.push(`続けて押す ${a}→${b} ${gap}ms`);
    }
    for (const [v, id] of [['lv', 'mccb'], ['pole', 'pas'], ['t1', 't1']]) { await click(p, `[data-v=${v}]`); const hit = await p.evaluate(id => { const z = document.querySelector('#zone').getBoundingClientRect(), g = document.querySelector(`#sld g[data-id=${id}] .hl`).getBoundingClientRect(); return z.width > 0 && z.top <= g.top + 1 && z.bottom >= g.bottom - 1; }, id); if (!hit || !await inside(`#sld g[data-id=${id}]`)) miss.push(`盤 ${v}`); }
    // 故障点の置き場所は、問題文の区間から決めた範囲と照らす（app.js の座標は使わない）
    const SPOT = [(x, y, b) => x == 190 && y > b.mccb.y + b.mccb.height, (x, y, b) => x == 62 && y > 404 && y < 420, (x, y) => y == 356 && x > 36 && x < 336, (x, y, b) => x == 90 && y > 72 && y < b.vct.y, (x, y, b) => x < b.pas.x && y < 30, (x, y, b) => x > b.vct.x && x < b.vct.x + b.vct.width && y > b.vct.y && y < b.vct.y + b.vct.height];
    await click(p, '[data-m=fault]');
    for (let i = 0; i < 6; i++) { const [x, y, b] = await p.evaluate(() => { const m = document.querySelector('#mk .pt').transform.baseVal[0].matrix; return [m.e, m.f, Object.fromEntries([...document.querySelectorAll('#sld g[data-id]')].map(g => { const { x, y, width, height } = g.querySelector('.hl').getBBox(); return [g.dataset.id, { x, y, width, height }]; }))]; }); if (!SPOT[i](x, y, b)) miss.push(`故障点${i + 1}の位置`); if ((await p.innerText('#panel')).includes('赤い球')) miss.push('3D の案内'); if (!await inside('#mk .pt')) miss.push(`故障点${i + 1}`); if (SHOT) await p.locator('#stage').screenshot({ path: `${SHOT}/${w}_f${i + 1}.png` }); await click(p, '[data-an=vcb]'); if (!await inside('#sld g.on')) miss.push(`答え${i + 1}`); if (SHOT && w > 900) await p.screenshot({ path: `${SHOT}/a${i + 1}.png` }); await click(p, '[data-nx]'); }
    await click(p, '[data-m=op]');
    for (const k of ['ds', 'mccb', 'vcb', 'pas']) { await click(p, `[data-op=${k}]`); if (k == 'ds') ok(`${w}px 危険な操作で DS に火花が出る`, await p.evaluate(() => { const a = document.querySelector('#mk .arc')?.getBoundingClientRect(), d = document.querySelector('#sld [data-sw=ds]').getBoundingClientRect(); return !!a && Math.abs(a.top + a.height / 2 - d.top - d.height / 2) < 8; })); if (!await inside(`#sld g[data-id=${k}]`)) miss.push(k); }
    ok(`${w}px 見る所が枠の中に入る`, !miss.length, miss.join());
    for (const k of ['ds', 'pas', 'lock']) await click(p, `[data-op=${k}]`);
    ok(`${w}px 禁止札が図に出る`, await p.locator('#mk .ban').count() == 1);
    if (SHOT) { for (const k of ['test', 'dis', 'test', 'gnd']) await click(p, `[data-op=${k}]`); await p.waitForTimeout(700); await p.locator('#stage').screenshot({ path: `${SHOT}/${w}_gnd.png` }); }
    await click(p, '[data-m=look]');
    for (const k of ['met', 'earth']) { await p.click(`#more [data-id=${k}]`); ok(`${w}px 図に無い機器の説明（${k}）`, (await p.innerText('#panel')).includes('見分け方')); }
    two[w] = await lesson(p);
    ok(`${w}px 画面のエラーなし`, !p.er.length, p.er.join(' / '));
    await p.close();
  };
  {
    const p = await open(no, 390, 844, { reducedMotion: 'reduce' });
    await p.goto(U); await wait(p, true);
    ok('動きを減らす設定では、流れの点を出さない', await p.evaluate(() => getComputedStyle(document.querySelector('#flow')).display) == 'none');
    await p.close();
  }
  {
    const p = await open(gl); await p.route('**/three*', r => r.abort()); await p.goto(U);
    ok('three.js が届かない → 2D', await wait(p, true) && (await p.innerText('#why')).includes('読み込めない'));
    await p.close();
  }
  {
    const p = await open(gl); await p.route('**/three*', r => r.fulfill({ contentType: 'text/javascript', body: 'window.THREE={}' })); await p.goto(U);
    ok('3D の組立てに失敗 → 2D', await wait(p, true) && await p.isHidden('#to3') && await p.isHidden('#wait'));
    await p.close();
  }
  // three.js だけを 11 秒遅らせる。load を待つと 3D が届いた後になるので、DOM ができた所から見る
  const slow = async p => { await p.route('**/three*', async r => { await new Promise(f => setTimeout(f, 11000)); await r.continue(); }); await p.goto(U, { waitUntil: 'domcontentloaded' }); };
  const late = async ([name, act, want]) => {
    const p = await open(gl); await slow(p);
    await p.waitForTimeout(6500); const soon = await flat(p), a = !soon && await wait(p, true, 4000); if (act == 'key') { await p.focus('#sld g[data-id=vct]'); await p.keyboard.press('Enter'); } else if (act) { await click(p, act); await click(p, '[data-op=mccb]'); }
    const before = await p.innerText('#panel'); await ready(p); await p.waitForTimeout(500);
    ok(`8 秒で 2D。遅れて届いた時、${name}`, a && await flat(p) == want && (!want || await p.isVisible('#to3') && await p.innerText('#panel') == before) && !p.er.length, p.er.join());
    await p.close();
  };
  const early = async () => {
    const p = await open(gl); await slow(p); await click(p, '#to2'); await ready(p); await p.waitForTimeout(500);
    ok('読み込み中に手で 2D にした人を、3D へ戻さない', await flat(p) && await p.isVisible('#to3'));
    await p.close();
  };
  await Promise.all([...[[390, 844], [1280, 900], [844, 390], [568, 320], [440, 320]].map(wide), ...[['何も押していない人は 3D へ戻る', null, false], ['2D で進めた人は 2D のまま、釦が出る', '[data-m=op]', true], ['キーボードで進めた人も 2D のまま', 'key', true]].map(late), early()]);
  {
    const p = await open(gl); await p.goto(U); await ready(p); await p.waitForTimeout(300);
    ok('普段は 3D のまま', !await flat(p));
    const three = await lesson(p);
    for (const w in two) { const i = three.findIndex((s, i) => s !== two[w][i]); ok(`${w}px 説明・判定・採点・図の色が 3D と 2D で同じ（${three.length} 場面）`, i < 0 && three.length == two[w].length, i < 0 ? '' : `${i}: ${three[i].slice(0, 150)} ⇔ ${two[w][i].slice(0, 150)}`); }
    ok('3D の釦が出ている', (await Promise.all(['#door', '#zin', '#zout', '#to2'].map(k => p.isVisible(k)))).every(Boolean));
    await click(p, '[data-m=op]'); await click(p, '[data-op=mccb]');
    const s = await state(p); await click(p, '#to2'); const a = await flat(p) && await state(p) == s; await click(p, '#to3');
    ok('釦で往復しても途中の操作が残る', a && !await flat(p) && await state(p) == s && await p.isVisible('#sldbox #sld'));
    // 2D の部品当てから 3D へ戻っても、図の名前が戻る。火花を持ち越さない。キーボードの位置を失わない
    await click(p, '[data-m=op]'); await p.focus('#to2'); await p.keyboard.press('Enter'); const fo = await p.evaluate(() => document.activeElement.id);
    await click(p, '[data-m=quiz]'); await p.focus('#to3'); await p.keyboard.press('Enter'); const fb = await p.evaluate(() => document.activeElement.id); await click(p, '[data-m=look]');
    const nm = await p.evaluate(() => [...document.querySelectorAll('#sld g[data-id]')].filter(g => /^記号/.test(g.getAttribute('aria-label')) || [...g.querySelectorAll('text')].some(t => getComputedStyle(t).display == 'none')).length);
    ok('部品当てから 3D へ戻ると、図の名前が戻る', nm == 0, nm); ok('切替えでキーボードの位置を失わない', fo == 'flat' && fb == 'to2', `${fo},${fb}`);
    await click(p, '[data-m=op]'); await click(p, '[data-op=mccb]');
    const lose = () => p.evaluate(() => { const c = document.querySelector('#stage>canvas'); window.__l = window.__l || (c.getContext('webgl2') || c.getContext('webgl')).getExtension('WEBGL_lose_context'); __l.loseContext(); });
    const rest = async () => { await p.waitForTimeout(300); await p.evaluate(() => __l.restoreContext()); };
    await lose(); const b = await wait(p, true) && await state(p) == s && await p.isHidden('#to3'); await rest(); const c = await wait(p, false);
    // 戻った 3D に実際に絵が出ているか（1 色だけなら真っ白・真っ黒）
    await p.waitForTimeout(1500);
    const buf = (await p.locator('#stage').screenshot()).length;
    ok('途中で WebGL が止まる → 2D → 戻る', b && c && buf > 20000, `画像 ${buf} バイト`);
    await click(p, '#to2'); await lose(); await p.waitForTimeout(500); const d = await p.isHidden('#to3'); await rest(); await p.waitForTimeout(800);
    ok('手で 2D にした人は、WebGL が戻っても 2D のまま', d && await flat(p) && await p.isVisible('#to3'));
    ok('3D 側の画面のエラーなし', !p.er.length, p.er.join());
    await p.close();
  }
  await no.close(); await gl.close(); srv.close();
  console.log(bad ? `[NG] ${bad} 件` : '[OK] すべて合格'); process.exit(bad ? 1 : 0);
});
