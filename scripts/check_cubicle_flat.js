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
const click = (p, s) => p.evaluate(s => document.querySelector(s).click(), s);
// 画面に出ている学習の中身。3D／2D で言い方を変えた案内の語はそろえる
const state = p => p.evaluate(() => [document.querySelector('#panel').innerText.replace(/故障点は.*?です。|この役目の機器を.*?ください。|名前は隠して.*?探します。|3D はドラッグで回ります。/g, ''),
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
  let two;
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
    ok(`${w}px 横にはみ出さない`, over.every(v => v <= 0), over.join());
    // 部品当て: 名前を隠したまま、図の記号を実際に押して正解できる。名前が読み上げにも出ない
    const hid = await p.evaluate(() => [...document.querySelectorAll('#sld g[data-id]')].every(g => /^記号 \d+$/.test(g.getAttribute('aria-label')) && [...g.querySelectorAll('text')].every(t => getComputedStyle(t).display == 'none')));
    ok(`${w}px 部品当てで名前が見えない`, hid);
    const app = fs.readFileSync(path.join(DIR, 'app.js'), 'utf8'), role = {};
    for (const m of app.matchAll(/^([a-z0-9]+):\{n:.*?,r:'(.*?)',l:/gm)) role[m[2]] = m[1];
    for (let i = 0; i < 8; i++) {
      const id = role[await p.innerText('#panel h2')];
      await p.evaluate(id => document.querySelector(`#sld g[data-id=${id}]`).scrollIntoView({ block: 'center' }), id);
      await p.click(`#sld g[data-id=${id}] .hl`, { timeout: 4000 }).catch(e => p.er.push(`${id}: ${e.message.split('\n')[0]}`));
      await click(p, '[data-qn]').catch(() => {});
    }
    ok(`${w}px 部品当てを図だけで 8 問正解できる`, (await p.innerText('#panel h2')).startsWith('8 問中 8 問'), await p.innerText('#panel h2'));
    // いま見る所（故障点・操作した機器）が、図の枠の中に入る
    const inside = async s => { await p.waitForTimeout(700); return p.evaluate(s => { const a = document.querySelector(s).getBoundingClientRect(), b = document.querySelector('#flat').getBoundingClientRect(); return a.top >= b.top - 1 && a.bottom <= b.bottom + 1; }, s); };
    const miss = [];
    await click(p, '[data-m=fault]');
    for (let i = 0; i < 6; i++) { if (!await inside('#mk .pt')) miss.push(`故障点${i + 1}`); if (SHOT) await p.locator('#stage').screenshot({ path: `${SHOT}/${w}_f${i + 1}.png` }); await click(p, '[data-an=vcb]'); if (!await inside('#sld g.on')) miss.push(`答え${i + 1}`); if (SHOT && w > 900) await p.screenshot({ path: `${SHOT}/a${i + 1}.png` }); await click(p, '[data-nx]'); }
    await click(p, '[data-m=op]');
    for (const k of ['ds', 'mccb', 'vcb', 'pas']) { await click(p, `[data-op=${k}]`); if (k == 'ds') ok(`${w}px 危険な操作で火花が出る`, await p.locator('#mk .arc').count() == 1); if (!await inside(`#sld g[data-id=${k}]`)) miss.push(k); }
    ok(`${w}px 見る所が枠の中に入る`, !miss.length, miss.join());
    for (const k of ['ds', 'pas', 'lock']) await click(p, `[data-op=${k}]`);
    ok(`${w}px 禁止札が図に出る`, await p.locator('#mk .ban').count() == 1);
    if (SHOT) { for (const k of ['test', 'dis', 'test', 'gnd']) await click(p, `[data-op=${k}]`); await p.waitForTimeout(700); await p.locator('#stage').screenshot({ path: `${SHOT}/${w}_gnd.png` }); }
    await click(p, '[data-m=look]');
    for (const k of ['met', 'earth']) { await p.click(`#more [data-id=${k}]`); ok(`${w}px 図に無い機器の説明（${k}）`, (await p.innerText('#panel')).includes('見分け方')); }
    two = await lesson(p);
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
  // three.js だけを 11 秒遅らせる。load を待つと 3D が届いた後になるので、DOM ができた所から見る
  const slow = async p => { await p.route('**/three*', async r => { await new Promise(f => setTimeout(f, 11000)); await r.continue(); }); await p.goto(U, { waitUntil: 'domcontentloaded' }); };
  const late = async ([name, act, want]) => {
    const p = await open(gl); await slow(p);
    const a = await wait(p, true, 10000); if (act) { await click(p, act); await click(p, '[data-op=mccb]'); }
    const before = await p.innerText('#panel'); await ready(p); await p.waitForTimeout(500);
    ok(`8 秒で 2D。遅れて届いた時、${name}`, a && await flat(p) == want && (!want || await p.isVisible('#to3') && await p.innerText('#panel') == before) && !p.er.length, p.er.join());
    await p.close();
  };
  const early = async () => {
    const p = await open(gl); await slow(p); await click(p, '#to2'); await ready(p); await p.waitForTimeout(500);
    ok('読み込み中に手で 2D にした人を、3D へ戻さない', await flat(p) && await p.isVisible('#to3'));
    await p.close();
  };
  await Promise.all([...[[390, 844], [1280, 900]].map(wide), ...[['何も押していない人は 3D へ戻る', null, false], ['2D で進めた人は 2D のまま、釦が出る', '[data-m=op]', true]].map(late), early()]);
  {
    const p = await open(gl); await p.goto(U); await ready(p); await p.waitForTimeout(300);
    ok('普段は 3D のまま', !await flat(p));
    const three = await lesson(p), i = three.findIndex((s, i) => s !== two[i]);
    ok(`説明・判定・採点・図の色が 3D と 2D で同じ（${three.length} 場面）`, i < 0 && three.length == two.length, i < 0 ? '' : `${i}: ${three[i].slice(0, 150)} ⇔ ${two[i].slice(0, 150)}`);
    await click(p, '[data-m=op]'); await click(p, '[data-op=mccb]');
    const s = await state(p); await click(p, '#to2'); const a = await flat(p) && await state(p) == s; await click(p, '#to3');
    ok('釦で往復しても途中の操作が残る', a && !await flat(p) && await state(p) == s && await p.isVisible('#sldbox #sld'));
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
