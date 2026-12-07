import { chromium } from 'playwright';
const url = process.argv[2] || 'http://localhost:8766/', out = process.argv[3] || '../work/shots', w = +(process.argv[4]||1920), h = +(process.argv[5]||1080);
const b = await chromium.launch({channel:'chrome'}); const p = await b.newPage({viewport:{width:w,height:h}});
const errs = []; p.on('pageerror', e => errs.push(e.message + ' @ ' + (e.stack||'').split('\n')[1]));
await p.goto(url + '?auto=1', {waitUntil:'networkidle'}); await p.waitForTimeout(1200);
const n = await p.evaluate(() => CH.length);
for (let i = 0; i < n; i++) {
  await p.evaluate(i => APP.go(i), i); await p.waitForTimeout(900);
  const v = await p.evaluate(i => CH[i].view + ':' + (CH[i].board || ''), i);
  if (v.startsWith('img') || v.startsWith('tabs')) { await p.evaluate(() => APP.choose(0)); await p.waitForTimeout(300); }
  if (v.startsWith('seq')) { await p.evaluate(() => APP.setSeq(60)); await p.waitForTimeout(400); }
  if (v === 'board:ex1') { await p.click('.ex1 button[data-i="2"]'); await p.waitForTimeout(900); }
  if (v === 'board:col') { await p.click('#cg'); await p.waitForTimeout(2500); }
  if (v === 'board:thm') { for (let k = 0; k < 3; k++) await p.click('#tn'); }
  await p.screenshot({path:`${out}/${w}_${String(i).padStart(2,'0')}.jpg`, quality:78});
}
console.log('errors:', errs.length ? errs : 'none'); await b.close();
