import { chromium } from 'playwright';
const b = await chromium.launch({channel:'chrome'}); const p = await b.newPage({viewport:{width:1200, height:800}}); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8766/'); await p.click('#go'); await p.waitForTimeout(5000); await p.click('#opSkip'); await p.waitForTimeout(1500);
const a = await p.evaluate(() => [document.querySelector('#op').className, hold, APP.ci]);
await p.click('#bOpen'); await p.waitForTimeout(1500); const b2 = await p.evaluate(() => document.querySelector('#op').className); await p.keyboard.press('Escape'); await p.waitForTimeout(1300);
const c = await p.evaluate(() => [document.querySelector('#op').className, hold]); console.log('after skip', a, '| replay', b2, '| esc', c, '| errors', errs); await b.close();
