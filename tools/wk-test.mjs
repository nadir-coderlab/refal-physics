import { webkit, devices } from 'playwright';
const b = await webkit.launch(); const p = await b.newPage({...devices['iPhone 13']}); const errs = [];
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto('https://refal-physics.web.app/'); await p.waitForTimeout(1500);
await p.tap('#go'); const out = [];
for (const t of [600, 4500, 10500]){ await p.waitForTimeout(t - (out.length ? [600,4500,10500][out.length-1] : 0)); out.push(await p.evaluate(() => [document.querySelector('#op').className, document.querySelector('#op .tx div').textContent.slice(0, 30), document.querySelector('#op .ms').textContent, typeof AC, AC && AC.state])); await p.screenshot({path:`/tmp/wk-${t}.jpg`, quality:60}); }
console.log(JSON.stringify(out, null, 0)); console.log('errors', errs); await b.close();
