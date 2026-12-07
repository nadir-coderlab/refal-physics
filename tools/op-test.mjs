import { chromium, devices } from 'playwright';
const b = await chromium.launch({channel:'chrome', args:['--autoplay-policy=no-user-gesture-required']});
for (const [n, opt] of [['desk', {viewport:{width:1400, height:850}}], ['phone', devices['iPhone 13']]]){
  const p = await b.newPage(opt); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.LOG = []; const o = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function(...a){ window.LOG.push([Math.round(performance.now()), this.buffer?.duration?.toFixed(2)]); return o.apply(this, a); }; });
  await p.goto('http://localhost:8766/'); await p.waitForTimeout(800);
  await p.click('#go'); const t0 = Date.now();
  const marks = n === 'desk' ? [700, 3500, 4300, 5000, 7600, 8600, 10400, 12300, 14500, 17000, 19300, 21800] : [4300, 5000, 10400, 14500, 17000, 19300];
  for (const m of marks){ await p.waitForTimeout(Math.max(0, m - (Date.now() - t0))); await p.screenshot({path:`/tmp/op-${n}-${String(m).padStart(5,'0')}.jpg`, quality:60}); }
  await p.waitForTimeout(3000);
  const st = await p.evaluate(() => [document.querySelector('#op').className, mGain && mGain.gain.value.toFixed(3), Object.fromEntries(Object.entries(BUF).map(([k, v]) => [v.duration.toFixed(2), k]))]);
  const log = await p.evaluate(() => LOG); const t = log[0]?.[0] || 0;
  console.log(n, 'op class:', JSON.stringify(st[0]), 'music', st[1], 'errors', errs); console.log(' sounds', log.map(l => ((l[0]-t)/1000).toFixed(1) + 's ' + (st[2][l[1]] || l[1])).join(' | '));
  await p.close(); }
await b.close();
