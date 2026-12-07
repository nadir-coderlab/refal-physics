// Responsive audit: every page on every screen; reports overflow and writes a contact sheet per screen.
import { chromium, devices } from 'playwright';
import { execFileSync } from 'child_process';
const URL = process.argv[2] || 'http://localhost:8766/';
const only = process.argv[3];
const VIEWS = [
  ['iphone-se', devices['iPhone SE']], ['iphone13', devices['iPhone 13']], ['android', devices['Pixel 5']],
  ['phone-land', devices['iPhone 13 landscape']], ['ipad-port', devices['iPad (gen 7)']], ['ipad-land', devices['iPad (gen 7) landscape']],
  ['projector-1280x720', {viewport:{width:1280, height:720}}], ['laptop-1366x768', {viewport:{width:1366, height:768}}],
  ['tv-960x540', {viewport:{width:960, height:540}, deviceScaleFactor:2}], ['tv-1920x1080', {viewport:{width:1920, height:1080}}], ['tv4k-3840x2160', {viewport:{width:3840, height:2160}}],
].filter(v => !only || only.split(',').includes(v[0]));
const b = await chromium.launch({channel:'chrome'});
for (const [name, opt] of VIEWS){
  const p = await b.newPage({...opt, deviceScaleFactor: 1}); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL + '?auto#1'); await p.waitForTimeout(900);
  const W = p.viewportSize().width, H = p.viewportSize().height, issues = [], shots = [];
  for (let i = 0; i < 16; i++){
    await p.evaluate(i => { APP.go(i); scrollTo(0, 0); document.querySelector('#board').scrollTop = 0; }, i); await p.waitForTimeout(450);
    const r = await p.evaluate(() => { const W = innerWidth, out = [], sc = document.scrollingElement;
      if (sc.scrollWidth > W + 1) out.push('page scrolls sideways by ' + (sc.scrollWidth - W) + 'px');
      const bd = document.querySelector('#board'); if (getComputedStyle(bd).display !== 'none' && bd.scrollWidth > bd.clientWidth + 1) out.push('board wider than stage by ' + (bd.scrollWidth - bd.clientWidth) + 'px');
      const vis = e => { const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && e.offsetParent !== null; };
      document.querySelectorAll('#app button, #app input, #app summary, .tb').forEach(e => { if (!vis(e) || e.closest('#pills')) return; const q = e.getBoundingClientRect(); if (q.width === 0) return;
        if (q.left < -1 || q.right > W + 1) out.push('cut off sideways: ' + (e.id || e.className || e.tagName) + ' "' + (e.textContent || '').trim().slice(0, 18) + '"'); });
      document.querySelectorAll('#app *').forEach(e => { if (!vis(e) || e.children.length) return; if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow === 'visible' && e.clientWidth > 0 && !e.closest('#pills') && !['svg','INPUT','path','text','line','rect','circle','g','tspan','polyline','polygon'].includes(e.tagName)) out.push('text spills: ' + e.tagName + '.' + e.className + ' "' + e.textContent.trim().slice(0, 20) + '"'); });
      const tb = [...document.querySelectorAll('.tb')].filter(vis).map(e => e.getBoundingClientRect()); for (let a = 0; a < tb.length; a++) for (let c = a + 1; c < tb.length; c++) if (tb[a].left < tb[c].right && tb[c].left < tb[a].right && tb[a].top < tb[c].bottom && tb[c].top < tb[a].bottom) out.push('tool buttons overlap');
      const small = [...document.querySelectorAll('#app button, .tb')].filter(vis).filter(e => { const q = e.getBoundingClientRect(); return q.width > 0 && (q.height < 30 || q.width < 30) && !e.closest('#pills'); }).map(e => e.id || e.className || e.textContent.trim().slice(0, 10));
      if (small.length) out.push('small tap targets: ' + [...new Set(small)].slice(0, 6).join(' | '));
      return out; });
    r.forEach(x => issues.push(`p${i + 1}: ${x}`));
    const f = `/tmp/aud/${name}-${String(i).padStart(2, '0')}.jpg`; await p.screenshot({path: f, quality: 50}); shots.push(f);
  }
  const tw = 480, th = Math.round(tw*H/W);
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...shots.flatMap(s => ['-i', s]), '-filter_complex', shots.map((s, k) => `[${k}]scale=${tw}:${th}[v${k}]`).join(';') + ';' + shots.map((s, k) => `[v${k}]`).join('') + `xstack=inputs=16:grid=4x4`, `/tmp/aud/sheet-${name}.jpg`]);
  console.log(`\n== ${name} ${W}x${H}  errors: ${errs.length ? errs.join(' / ') : 'none'}`); console.log([...new Set(issues)].join('\n') || 'no issues');
  await p.close();
}
await b.close();
