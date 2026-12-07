import { chromium, webkit, devices } from 'playwright';
const which = process.argv[2] || 'chrome';
const b = which === 'webkit' ? await webkit.launch() : await chromium.launch({channel:'chrome'});
const opt = (which === 'webkit' || process.argv[4] === 'phone') ? devices['iPhone 13'] : {viewport:{width:1400, height:850}};
const p = await b.newPage(opt); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto(process.argv[3] || 'http://localhost:8766/'); await p.waitForTimeout(1200);
opt.hasTouch ? await p.tap('#go') : await p.click('#go'); const t0 = Date.now(); const rows = [];
for (const t of [1500, 5000, 9000, 11000, 13500, 15500, 19000, 24000, 29000]){
  await p.waitForTimeout(Math.max(0, t - (Date.now() - t0)));
  rows.push(await p.evaluate(() => { const v = document.querySelector('#opV'); return [document.querySelector('#op').className, v.className, v.paused, v.muted, +v.currentTime.toFixed(1), document.querySelector('#op .tx div').textContent.slice(0, 28), document.querySelector('#op .ms').textContent]; }));
  await p.screenshot({path:`/tmp/v-${which}-${t}.jpg`, quality:55}); }
rows.forEach((r, i) => console.log([1.5,5,9,11,13.5,15.5,19,24,29][i] + 's', JSON.stringify(r))); console.log('errors', errs); await b.close();
