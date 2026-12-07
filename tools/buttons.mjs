// Presses every control like a user (mouse on desktop, finger on phones) and checks that something happened.
import { chromium, devices } from 'playwright';
const URL = process.argv[2] || 'http://localhost:8766/';
const DEV = {desk:{viewport:{width:1366, height:768}}, tv:{viewport:{width:1920, height:1080}}, iphone:devices['iPhone 13'], android:devices['Pixel 5'], ipad:devices['iPad (gen 7)'], land:devices['iPhone 13 landscape']};
const which = (process.argv[3] || 'desk,tv,iphone,android,ipad,land').split(',');
const b = await chromium.launch({channel:'chrome'});
for (const d of which){
  const ctx = await b.newContext({...DEV[d], deviceScaleFactor:1}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const touch = !!DEV[d].hasTouch, res = [];
  const press = async sel => { const l = p.locator(sel).first(); await l.scrollIntoViewIfNeeded({timeout:3000});
    try { touch ? await l.tap({timeout:2000}) : await l.click({timeout:2000}); }
    catch(e){ // fall back to a real click at the element's on-screen centre, after checking nothing covers it
      const c = await l.evaluate(el => { el.scrollIntoView({block:'center', inline:'center'}); const r = el.getBoundingClientRect(), x = r.left + r.width/2, y = r.top + r.height/2, h = document.elementFromPoint(x, y); return (h === el || el.contains(h)) ? [x, y] : null; });
      if (!c) throw new Error('covered or off-screen: ' + sel); touch ? await p.touchscreen.tap(c[0], c[1]) : await p.mouse.click(c[0], c[1]); }
    await p.waitForTimeout(250); };
  const ev = (f, a) => p.evaluate(f, a);
  const T = async (name, fn) => { try { const ok = await fn(); res.push((ok === false ? '✗ ' : '✓ ') + name); } catch(e){ res.push('✗ ' + name + ' — ' + e.message.split('\n')[0].slice(0, 110)); } };
  await p.goto(URL); await p.waitForTimeout(900);
  await T('ابدئي العرض → المقطع يبدأ', async () => { await press('#go'); await p.waitForTimeout(1500); return ev(() => document.querySelector('#op').classList.contains('on') && !document.querySelector('#opV').paused); });
  await T('تخطّي', async () => { await press('#opSkip'); await p.waitForTimeout(1300); return ev(() => !document.querySelector('#op').classList.contains('on')); });
  await T('التالي', async () => { await press('#nextB'); return ev(() => APP.ci === 1); });
  await T('السابق', async () => { await press('#prevB'); return ev(() => APP.ci === 0); });
  await T('الفهرس يفتح', async () => { await press('#tocB'); return ev(() => document.querySelector('#toc').classList.contains('on')); });
  await T('اختيار صفحة من الفهرس', async () => { await press('#tocL .toci >> nth=6'); return ev(() => APP.ci === 6 && !document.querySelector('#toc').classList.contains('on')); });
  await T('الفهرس يقفل بـ ✕', async () => { await press('#tocB'); await press('#tocX'); return ev(() => !document.querySelector('#toc').classList.contains('on')); });
  await T('شريط الصفحات (pills)', async () => { await press('.pill >> nth=2'); return ev(() => APP.ci === 2); });
  await ev(() => APP.go(0)); await p.waitForTimeout(600);
  await T('نقطة على الصورة تفتح بطاقة', async () => { const xy = await ev(() => APP.spotXY(1)); touch ? await p.touchscreen.tap(xy[0], xy[1]) : await p.mouse.click(xy[0], xy[1]); await p.waitForTimeout(300); return ev(() => document.querySelector('#extra .card') !== null); });
  if (!touch){
    await T('تكبير +', async () => { await press('#zIn'); await p.waitForTimeout(500); return ev(() => tz > 1); });
    await T('تصغير −', async () => { await press('#zOut'); return ev(() => tz < 1.3); });
    await T('سحب الصورة يحركها ولا يغيّر الصفحة', async () => { await press('#zIn'); await p.waitForTimeout(400); const r = await p.locator('#vp').boundingBox(); const t0 = await ev(() => tcx);
      await p.mouse.move(r.x + r.width*.5, r.y + r.height*.4); await p.mouse.down(); await p.mouse.move(r.x + r.width*.3, r.y + r.height*.4, {steps:8}); await p.mouse.up(); await p.waitForTimeout(200);
      return ev(t0 => Math.abs(tcx - t0) > .02 && APP.ci === 0, t0); });
    await T('إعادة الضبط ⟲', async () => { await press('#zR'); await p.waitForTimeout(300); return ev(() => tz === 1); });
  }
  await T('ملاحظات المقدّمة', async () => { await press('#bNotes'); const a = await ev(() => document.querySelector('#notes').classList.contains('on')); await press('#bNotes'); return a; });
  await T('زر الصوت', async () => { await press('#bSound'); const a = await ev(() => sound === false); await press('#bSound'); return a && await ev(() => sound === true); });
  await T('زر الموسيقى', async () => { await press('#bMusic'); const a = await ev(() => music === false); await press('#bMusic'); return a && await ev(() => music === true); });
  await T('زر ملء الشاشة', async () => { const vis = await ev(() => getComputedStyle(document.querySelector('#bFull')).display !== 'none'); if (!vis) return 'hidden';
    await press('#bFull'); await p.waitForTimeout(500); const a = await ev(() => !!document.fullscreenElement); if (a) { await press('#bFull'); await p.waitForTimeout(400); } return a; });
  await T('زر إعادة المقطع الافتتاحي', async () => { await press('#bOpen'); await p.waitForTimeout(800); const a = await ev(() => document.querySelector('#op').classList.contains('on')); await press('#opSkip'); await p.waitForTimeout(1300); return a; });
  await ev(() => APP.go(4)); await p.waitForTimeout(300);
  await T('تشغيل شريط الزمن', async () => { await press('#play'); await p.waitForTimeout(1200); return ev(() => seqT > 20); });
  await ev(() => APP.go(7)); await p.waitForTimeout(300);
  await T('سحب فاصل المقارنة', async () => { const k = await p.locator('#divh .knob').boundingBox(); const d0 = await ev(() => divX);
    if (touch){ const cdp = await ctx.newCDPSession(p); const tp = (type, x) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: type === 'touchEnd' ? [] : [{x, y:k.y + k.height/2}]});
      await tp('touchStart', k.x + k.width/2); for (let i = 1; i <= 6; i++) await tp('touchMove', k.x + k.width/2 + i*12); await tp('touchEnd'); }
    else { await p.mouse.move(k.x + k.width/2, k.y + k.height/2); await p.mouse.down(); await p.mouse.move(k.x + k.width/2 + 80, k.y + k.height/2, {steps:6}); await p.mouse.up(); }
    await p.waitForTimeout(200); return ev(d0 => Math.abs(divX - d0) > .02, d0); });
  await ev(() => APP.go(10)); await p.waitForTimeout(300);
  await T('تبويبات البيضة', async () => { await press('#tabc button >> nth=2'); return ev(() => document.querySelector('#imA').src.includes('11.webp')); });
  await ev(() => APP.go(1)); await p.waitForTimeout(300);
  await T('الزخم: أزرار الأمثلة', async () => { await press('#board .chips button >> nth=1'); return ev(() => document.querySelector('#mm').value !== '60'); });
  await ev(() => APP.go(3)); await p.waitForTimeout(300);
  await T('النظرية: الخطوة التالية', async () => { await press('#tn'); return ev(() => document.querySelectorAll('#tst .stp').length === 2); });
  await T('النظرية: الخطوة السابقة', async () => { await press('#tp'); return ev(() => document.querySelectorAll('#tst .stp').length === 1); });
  await ev(() => APP.go(2)); await p.waitForTimeout(300);
  await T('الدفع: المنزلق', async () => { const s = p.locator('#board input[type=range]').first(); await s.scrollIntoViewIfNeeded(); const bb = await s.boundingBox(); const o0 = await ev(() => document.querySelector('#io').textContent);
    touch ? await p.touchscreen.tap(bb.x + bb.width*.2, bb.y + bb.height/2) : await p.mouse.click(bb.x + bb.width*.2, bb.y + bb.height/2); await p.waitForTimeout(200); return ev(o0 => document.querySelector('#io').textContent !== o0, o0); });
  await ev(() => APP.go(9)); await p.waitForTimeout(300);
  await T('مثال 1: الحالات الثلاث', async () => { for (const i of [0, 1, 2]) await press(`.ex1 button[data-i="${i}"]`); return ev(() => document.querySelectorAll('.ex1 button.on').length === 3); });
  await ev(() => APP.go(12)); await p.waitForTimeout(300);
  await T('التصادم: شغّلي', async () => { await press('#cg'); await p.waitForTimeout(3200); return ev(() => document.querySelector('#cb').textContent.includes('محفوظ')); });
  await T('التصادم: تلتحمان + من جديد', async () => { await press('#board .chips button[data-k="i"]'); await press('#cr'); return ev(() => document.querySelector('#board .chips button[data-k="i"]').classList.contains('on')); });
  await ev(() => APP.go(13)); await p.waitForTimeout(300);
  await T('أسئلة متوقعة تفتح', async () => { await press('#board summary >> nth=0'); return ev(() => document.querySelector('#board details').open); });
  await ev(() => APP.go(14)); await p.waitForTimeout(300);
  await T('مسائل: كتابة الناتج وتحققي', async () => { const a = await ev(() => PROB[0].a); const inp = p.locator('.prob >> nth=0').locator('input'); await inp.scrollIntoViewIfNeeded(); touch ? await inp.tap() : await inp.click(); await inp.fill(String(a)); await press('.prob >> nth=0 >> .chk'); return ev(() => document.querySelector('.prob .pr').classList.contains('ok')); });
  await T('مسائل: الحل', async () => { await press('.prob >> nth=0 >> .sol'); return ev(() => document.querySelector('.prob .ps').textContent.length > 5); });
  await ev(() => APP.go(15)); await p.waitForTimeout(300);
  await T('الاختبار: اختيار إجابة + التالي', async () => { await press('.opts button[data-k="1"]'); const ok = await ev(() => document.querySelector('.opts button.ok') !== null); await press('#qn'); return ok && await ev(() => document.querySelector('#board .bd-h').textContent.includes('2')); });
  if (!touch) await T('لوحة المفاتيح ← → N M', async () => { await p.keyboard.press('ArrowRight'); const a = await ev(() => APP.ci === 14); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('n'); const n = await ev(() => document.querySelector('#notes').classList.contains('on')); await p.keyboard.press('n'); return a && n && await ev(() => APP.ci === 15); });
  const bad = res.filter(r => r.startsWith('✗'));
  console.log(`\n== ${d}: ${res.length - bad.length}/${res.length} ok${errs.length ? '  ERRORS: ' + errs.join(' / ') : ''}`); bad.forEach(r => console.log('  ' + r));
  if (process.argv[4] === 'v') res.forEach(r => console.log('  ' + r));
  await ctx.close();
}
await b.close();
