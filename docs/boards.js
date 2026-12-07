/* Interactive boards: simulators, worked examples, questions. Each has stage(el) and optional panel(ex). */
const BD = {};
const fmt = (x, d = 2) => { const a = Math.abs(x); if(a !== 0 && (a >= 1e4 || a < 0.01)){ const e = Math.floor(Math.log10(a)); return `${(x/10**e).toFixed(1)} × 10<sup>${e}</sup>`; } return (+x.toFixed(d)).toLocaleString('en'); };
const L = s => `<bdi dir="ltr">${s}</bdi>`;
const qa = list => `<div class="qa">${list.map(([q, a]) => `<details><summary>${q}</summary><div>${a}</div></details>`).join('')}</div>`;
const fx = k => { try { return sfx.play(k); } catch(e){ return false; } };
const tick = () => { try { sfx.tick(); } catch(e){} }, good = () => { try { sfx.ok(); } catch(e){} }, bad = () => { try { sfx.no(); } catch(e){} };
const slider = (id, label, min, max, step, val, unit) => `<label class="sl"><span>${label}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><b id="${id}v"></b><i>${unit}</i></label>`;

/* ---------- الزخم ---------- */
const PRE = [['السائق',60,26],['السيارة',2200,26],['كرة البيسبول',0.145,38],['عربة البيضة',0.2,1.5]];
BD.mom = {stage(el){
  el.innerHTML = `<div class="bd-h">احسبي الزخم <small>p = m × v</small></div>
   <div class="chips">${PRE.map((p, i) => `<button data-i="${i}" class="${i ? '' : 'on'}">${p[0]}</button>`).join('')}</div>
   <div class="calc2"><label class="num"><span>الكتلة m</span><input id="mm" type="number" step="any" value="60"><i>kg</i></label>
   <span class="op">×</span><label class="num"><span>السرعة v</span><input id="mv" type="number" step="any" value="26"><i>m/s</i></label>
   <span class="op">=</span><div class="res"><span>الزخم p</span><b id="mp"></b><i>kg.m/s</i></div></div>
   <div class="bars" id="mbars"></div>`;
  const m = el.querySelector('#mm'), v = el.querySelector('#mv');
  const upd = () => { const p = (+m.value)*(+v.value); el.querySelector('#mp').innerHTML = fmt(p);
    const all = PRE.map(q => [q[0], q[1]*q[2]]).concat([['قيمتك', p]]); const mx = Math.log10(Math.max(...all.map(a => a[1]), 10));
    el.querySelector('#mbars').innerHTML = all.map(([n, x]) => `<div class="bar"><span>${n}</span><i style="width:${Math.max(2, Math.log10(Math.max(x, 1))/mx*100)}%"></i><b>${fmt(x)}</b></div>`).join('') + `<div class="fine">الأعمدة بمقياس لوغاريتمي، لأن زخم السيارة أكبر من زخم الكرة بآلاف المرات.</div>`; };
  el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { tick(); el.querySelectorAll('.chips button').forEach(x => x.classList.toggle('on', x === b)); const p = PRE[+b.dataset.i]; m.value = p[1]; v.value = p[2]; upd(); });
  m.oninput = v.oninput = upd; upd();
}};

/* ---------- الدفع: المساحة تحت منحنى القوة – الزمن (الشكل 3-1) ---------- */
const pulse = (A, T) => { const s = T/8.3; return t => A/(s*Math.sqrt(2*Math.PI))*Math.exp(-((t - T/2)**2)/(2*s*s)); };
function curveSVG(series, Tmax, Fmax, w = 640, h = 300, xlab = 'الزمن (s)', xs = 1){
  const X = t => 60 + t/Tmax*(w - 90), Y = F => h - 40 - F/Fmax*(h - 70);
  let g = '';
  for(let k = 0; k <= 4; k++){ const F = Fmax*k/4; g += `<line x1="60" x2="${w-30}" y1="${Y(F)}" y2="${Y(F)}" stroke="rgba(255,255,255,.07)"/><text x="52" y="${Y(F)+4}" class="lbl sm" text-anchor="end">${fmtPlain(F)}</text>`; }
  for(let k = 0; k <= 5; k++){ const t = Tmax*k/5; g += `<text x="${X(t)}" y="${h-18}" class="lbl sm" text-anchor="middle">${fmtPlain(t*xs)}</text>`; }
  const paths = series.map(({f, T, c, fill}) => { let d = `M${X(0)} ${Y(0)}`; for(let i = 0; i <= 160; i++){ const t = T*i/160; d += ` L${X(t).toFixed(1)} ${Y(f(t)).toFixed(1)}`; } d += ` L${X(T)} ${Y(0)}`;
    return `<path d="${d} Z" fill="${fill}" stroke="none"/><path d="${d}" fill="none" stroke="${c}" stroke-width="3"/>`; }).join('');
  return `<svg class="dia" viewBox="0 0 ${w} ${h}"><line x1="60" y1="${Y(0)}" x2="${w-30}" y2="${Y(0)}" stroke="#888"/><line x1="60" y1="${Y(0)}" x2="60" y2="20" stroke="#888"/>${g}${paths}
    <text x="${(w+30)/2}" y="${h-2}" class="lbl sm" text-anchor="middle">${xlab}</text><text x="16" y="${h/2}" class="lbl sm" text-anchor="middle" transform="rotate(-90 16 ${h/2})">القوة (N)</text></svg>`;
}
const fmtPlain = x => { const a = Math.abs(x); if(a === 0) return '0'; if(a >= 1e4) return (x/1e3).toFixed(0) + 'k'; if(a >= 100) return x.toFixed(0); if(a >= 1) return (+x.toFixed(1)).toString(); return (+x.toPrecision(2)).toString(); };
BD.imp = {stage(el){
  el.innerHTML = `<div class="bd-h">الشكل 3-1 <small>القوة المؤثرة في كرة البيسبول خلال التصادم</small></div>
   <div id="ig"></div>${slider('it','زمن التلامس',3,30,1,3,'ms')}
   <div class="calc" id="io"></div>`;
  const A = 13.1, it = el.querySelector('#it');
  const upd = () => { const T = +it.value/1000, f = pulse(A, T), Fp = f(T/2);
    el.querySelector('#itv').textContent = it.value;
    el.querySelector('#ig').innerHTML = curveSVG([{f, T, c:'#4aa3ff', fill:'rgba(255,176,32,.28)'}], Math.max(0.0035, T*1.15), 1.6e4, 640, 300, 'الزمن (ms)', 1000);
    el.querySelector('#io').innerHTML = `المساحة المظللة = <b>الدفع ≈ ${L('13.1 N.s')}</b> (ثابت)<br>أكبر قوة ≈ <b>${L(fmtPlain(Fp) + ' N')}</b>، أي نحو <b>${Math.round(Fp/1.42).toLocaleString('en')}</b> مرة من وزن الكرة${+it.value === 3 ? ' (كما في الكتاب: أكثر من 10000 مرة)' : ''}`; };
  it.oninput = () => { upd(); }; upd();
}, panel(ex){ ex.innerHTML = `<div class="hint">حرّكي «زمن التلامس»: يبقى الدفع (المساحة) ثابتًا، وتقلّ أكبر قوة كلما طال الزمن. هذه فكرة الوسادة الهوائية كلها.</div>`; }};

/* ---------- نظرية الدفع – الزخم: مثال كرة البيسبول من الكتاب ---------- */
const THM = [
 ['الزخم الابتدائي', `p<sub>i</sub> = m v<sub>i</sub> = (0.145 kg)(−38 m/s) = −5.5 kg.m/s`, -5.5, 'الكرة تتحرك نحو المضرب (الاتجاه السالب).'],
 ['الدفع من المضرب', `FΔt = +13.1 N.s`, 13.1, 'المساحة تحت منحنى القوة – الزمن، في اتجاه القوة المؤثرة في الكرة.'],
 ['الزخم النهائي', `p<sub>f</sub> = p<sub>i</sub> + FΔt = −5.5 + 13.1 = +7.6 kg.m/s`, 7.6, 'أي أن الزخم النهائي هو مجموع الزخم الابتدائي والدفع.'],
 ['السرعة النهائية', `v<sub>f</sub> = p<sub>f</sub> / m = 7.6 / 0.145 = +52 m/s`, 52, 'إن ضرب الكرة في الاتجاه الصحيح بسرعة 52 m/s يكفي لاجتياز حدود الملعب.'],
];
BD.thm = {stage(el){
  let s = 0;
  el.innerHTML = `<div class="bd-h">مثال من الكتاب <small>كرة بيسبول كتلتها 0.145 kg</small></div>
   <div class="eqbig">${L('FΔt = p<sub>f</sub> − p<sub>i</sub>')}</div>
   <svg class="dia" viewBox="0 0 700 170" id="tv"></svg><div id="tst"></div>
   <div class="ctrl"><button id="tp">الخطوة السابقة</button><button id="tn" class="pri">الخطوة التالية</button></div>`;
  const draw = () => { const arrow = (y, val, c, lab, sc) => { const x0 = 350, x1 = x0 + val*sc; return `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${c}" stroke-width="7" stroke-linecap="round"/><polygon points="${x1},${y-11} ${x1 + (val > 0 ? 16 : -16)},${y} ${x1},${y+11}" fill="${c}"/><text x="${x1 + (val > 0 ? 24 : -24)}" y="${y+6}" class="lbl sm" text-anchor="${val > 0 ? 'start' : 'end'}">${lab}</text>`; };
    let g = `<line x1="350" y1="10" x2="350" y2="160" stroke="rgba(255,255,255,.2)" stroke-dasharray="4 6"/><text x="355" y="22" class="lbl sm">+x ←→ −x</text>`;
    if(s >= 0) g += arrow(50, -5.5, '#f5a142', 'p<tspan baseline-shift="sub" font-size="11">i</tspan> = −5.5', 22);
    if(s >= 1) g += arrow(95, 13.1, '#4aa3ff', 'FΔt = +13.1', 22);
    if(s >= 2) g += arrow(140, 7.6, '#5fd38d', 'p<tspan baseline-shift="sub" font-size="11">f</tspan> = +7.6', 22);
    el.querySelector('#tv').innerHTML = g;
    el.querySelector('#tst').innerHTML = THM.slice(0, s + 1).map((r, i) => `<div class="stp${i === s ? ' on' : ''}"><b>${i + 1}. ${r[0]}</b> ${L(r[1])}<small>${r[3]}</small></div>`).join('');
    el.querySelector('#tp').disabled = s === 0; el.querySelector('#tn').disabled = s === THM.length - 1; };
  el.querySelector('#tn').onclick = () => { s = Math.min(THM.length - 1, s + 1); tick(); draw(); };
  el.querySelector('#tp').onclick = () => { s = Math.max(0, s - 1); tick(); draw(); }; draw();
}};

/* ---------- المحاكي ---------- */
BD.sim = {stage(el){
  el.innerHTML = `<div class="bd-h">نفس الدفع، قوة مختلفة</div>
   <div class="sims">${slider('sm','كتلة السائق m',40,110,1,60,'kg')}${slider('sv','سرعة السيارة',20,140,1,94,'km/h')}
   ${slider('s1','زمن التوقف من دون وسادة',0.005,0.06,0.005,0.02,'s')}${slider('s2','زمن التوقف مع الوسادة',0.05,0.4,0.01,0.2,'s')}</div>
   <div id="sg"></div><div class="legend2"><span><i style="background:#ff6b5b"></i>من دون وسادة</span><span><i style="background:#5fd38d"></i>مع الوسادة</span></div>
   <div class="cards3" id="so"></div>`;
  const g = id => el.querySelector('#' + id);
  const upd = () => { const m = +g('sm').value, vk = +g('sv').value, v = vk/3.6, t1 = +g('s1').value, t2 = +g('s2').value;
    g('smv').textContent = m; g('svv').textContent = vk; g('s1v').textContent = t1.toFixed(3); g('s2v').textContent = t2.toFixed(2);
    const dp = m*v, F1 = dp/t1, F2 = dp/t2, sh = (F, T) => t => t <= T ? F*Math.PI/2*Math.sin(Math.PI*t/T) : 0;
    g('sg').innerHTML = curveSVG([{f:sh(F2, t2), T:t2, c:'#5fd38d', fill:'rgba(95,211,141,.22)'}, {f:sh(F1, t1), T:t1, c:'#ff6b5b', fill:'rgba(255,107,91,.25)'}], Math.max(t1, t2)*1.1, Math.max(F1, F2)*1.7, 680, 300);
    const w = m*9.8;
    g('so').innerHTML = `<div class="k"><span>التغير في الزخم (الدفع)</span><b>${L(fmt(dp, 0) + ' kg.m/s')}</b><small>نفسه في الحالتين</small></div>
      <div class="k r"><span>القوة من دون وسادة</span><b>${L(fmt(F1, 0) + ' N')}</b><small>نحو ${Math.round(F1/w)} ضعف وزن السائق</small></div>
      <div class="k g"><span>القوة مع الوسادة</span><b>${L(fmt(F2, 0) + ' N')}</b><small>أقل ${(F1/F2).toFixed(1)} مرة · تعادل وزن ${Math.round(F2/9.8)} kg</small></div>`; };
  el.querySelectorAll('input').forEach(i => i.oninput = upd); upd();
}, panel(ex){ ex.innerHTML = `<div class="hint">القوة المتوسطة ${L('F = Δp ÷ Δt')}. المنحنيان مرسومان بحيث تكون المساحة تحتهما متساوية؛ لأن الدفع لا يتغير.</div>`; }};

/* ---------- مثال 1 ---------- */
const EX1 = [['الضغط على الكوابح برفق',21,'−2.7 × 10³ N'],['الضغط على الكوابح بشدة',3.8,'−1.5 × 10⁴ N'],['الاصطدام بحائط',0.22,'−2.6 × 10⁵ N']];
BD.ex1 = {stage(el){
  el.innerHTML = `<div class="bd-h">مثال 1: متوسط القوة</div>
   <div class="stp on">${L('p<sub>i</sub> = mv<sub>i</sub> = (2200 kg)(+26 m/s) = +5.7 × 10⁴ kg.m/s')}</div>
   <div class="stp on">${L('p<sub>f</sub> = mv<sub>f</sub> = (2200 kg)(0.0 m/s) = 0.0 kg.m/s')}</div>
   <div class="stp on">${L('FΔt = p<sub>f</sub> − p<sub>i</sub> = −5.7 × 10⁴ kg.m/s')} <small>الدفع نفسه في الحالات الثلاث</small></div>
   <div class="ex1">${EX1.map((r, i) => `<button data-i="${i}"><span>${r[0]}</span><b>${L('Δt = ' + r[1] + ' s')}</b><i></i><em></em></button>`).join('')}</div>
   <div class="calc" id="eo">اضغطي على كل حالة لتري متوسط القوة.</div>`;
  const mx = Math.log10(2.6e5);
  el.querySelectorAll('.ex1 button').forEach(b => b.onclick = () => { const r = EX1[+b.dataset.i], F = 5.7e4/r[1]; (+b.dataset.i === 2 && fx('crash')) || tick(); b.classList.add('on');
    b.querySelector('i').style.width = (Math.log10(F)/mx*100) + '%'; b.querySelector('em').innerHTML = L('F = ' + r[2]);
    el.querySelector('#eo').innerHTML = `${L('F = (−5.7 × 10⁴ kg.m/s) ÷ ' + r[1] + ' s = ' + r[2])}<br><small>الإشارة السالبة: القوة في عكس اتجاه سرعة السيارة.</small>`; });
}, panel(ex){ ex.innerHTML = `<div class="hint"><b>هل الجواب منطقي؟</b> يزن الشخص عدة مئات نيوتن؛ لذا فمن المنطقي أن تكون القوة اللازمة لإيقاف سيارة عدة آلاف نيوتن. ولأن الدفع في عمليات الإيقاف الثلاث هو نفسه، فكلما قلّ زمن التوقف أكثر من عشر مرات ازدادت القوة أكثر من عشر مرات.</div>`; }};

/* ---------- حساب القوة من نموذج البيضة ---------- */
BD.egg = {stage(el){
  el.innerHTML = `<div class="bd-h">من التصوير البطيء إلى القوة</div>
   <div class="sims">${slider('em','كتلة البيضة',40,80,1,60,'g')}${slider('ev','سرعة العربة قبل الاصطدام',0.5,3,0.1,1.5,'m/s')}
   ${slider('ef','إطارات التصوير في الثانية',30,960,30,240,'fps')}${slider('e1','عدد الإطارات من دون بالون',1,10,1,1,'')}${slider('e2','عدد الإطارات مع البالون',2,60,1,15,'')}</div>
   <div class="cards3" id="eo2"></div>
   <div class="fine">البيضة تتحمل تقريبًا 30 N إذا ضُغطت من جانبها، وتختلف حسب حجمها واتجاه الضغط.</div>`;
  const g = id => el.querySelector('#' + id);
  let br = null;
  const upd = e => { const m = +g('em').value/1000, v = +g('ev').value, fps = +g('ef').value, n1 = +g('e1').value, n2 = +g('e2').value;
    ['em','ev','ef','e1','e2'].forEach(k => g(k + 'v').textContent = g(k).value);
    const dp = m*v, t1 = n1/fps, t2 = n2/fps, F1 = dp/t1, F2 = dp/t2;
    g('eo2').innerHTML = `<div class="k"><span>Δp = m × v</span><b>${L(fmt(dp, 3) + ' kg.m/s')}</b><small>نفسه في الحالتين</small></div>
      <div class="k ${F1 > 30 ? 'r' : 'g'}"><span>من دون بالون: Δt = ${L(fmt(t1, 4) + ' s')}</span><b>${L(fmt(F1, 1) + ' N')}</b><small>${F1 > 30 ? 'تنكسر البيضة غالبًا' : 'قد تسلم'}</small></div>
      <div class="k ${F2 > 30 ? 'r' : 'g'}"><span>مع البالون: Δt = ${L(fmt(t2, 3) + ' s')}</span><b>${L(fmt(F2, 1) + ' N')}</b><small>${F2 > 30 ? 'قد تنكسر' : 'تسلم غالبًا'}</small></div>`;
    const st = [F1 > 30, F2 > 30]; if(e && br) st.forEach((x, j) => { if(x !== br[j]) fx(x ? 'egg' : 'balloon'); }); br = st; };
  el.querySelectorAll('input').forEach(i => i.oninput = upd); upd();
}, panel(ex){ ex.innerHTML = `<div class="cap">خطوات النموذج</div><ol class="steps"><li>ثبّتي البيضة على العربة بشريط مطاطي كأنه حزام أمان.</li><li>اتركي العربة تنحدر من الارتفاع نفسه في كل مرة لتكون السرعة نفسها.</li><li>المحاولة الأولى من دون حماية، والثانية مع بالون منفوخ قليلًا مثبت في مقدمة العربة.</li><li>صوّري بالتصوير البطيء، وعدّي الإطارات من لحظة التلامس حتى التوقف.</li><li>أدخلي القيم هنا، وقارني القوتين.</li></ol><div class="hint">ضعي البيضة في كيس صغير لتجنب الفوضى.</div>`; }};

/* ---------- تصادم جسمين ---------- */
BD.col = {stage(el){
  el.innerHTML = `<div class="bd-h">تصادم عربتين <small>${L('p<sub>Cf</sub> + p<sub>Df</sub> = p<sub>Ci</sub> + p<sub>Di</sub>')}</small></div>
   <div class="sims">${slider('cm','كتلة العربة C',0.5,3,0.1,1,'kg')}${slider('cv','سرعة C',0,3,0.1,2,'m/s')}${slider('dm','كتلة العربة D',0.5,3,0.1,1,'kg')}${slider('dv','سرعة D',-3,0,0.1,0,'m/s')}</div>
   <div class="chips"><button data-k="e" class="on">تصادم مرن (ترتدّان)</button><button data-k="i">تصادم تلتحمان فيه</button></div>
   <svg class="dia" viewBox="0 0 760 170" id="ct"></svg>
   <div class="ctrl"><button id="cr">من جديد</button><button id="cg" class="pri">شغّلي التصادم</button></div>
   <div id="cb"></div>`;
  const g = id => el.querySelector('#' + id); let kind = 'e', raf = 0;
  const vals = () => ({mC:+g('cm').value, vC:+g('cv').value, mD:+g('dm').value, vD:+g('dv').value});
  const after = ({mC, vC, mD, vD}) => kind === 'i' ? (v => [v, v])((mC*vC + mD*vD)/(mC + mD)) : [((mC - mD)*vC + 2*mD*vD)/(mC + mD), ((mD - mC)*vD + 2*mC*vC)/(mC + mD)];
  const cart = (x, c, lab, m) => `<g transform="translate(${x} 70)"><rect x="-${30 + m*10}" y="0" width="${60 + m*20}" height="44" rx="8" fill="${c}"/><circle cx="-${16 + m*6}" cy="50" r="10" fill="#ccd"/><circle cx="${16 + m*6}" cy="50" r="10" fill="#ccd"/><text x="0" y="28" class="lbl" text-anchor="middle" fill="#fff">${lab}</text></g>`;
  const scene = (xC, xD, v) => { if(!el.isConnected || !g('ct')){ cancelAnimationFrame(raf); return; } g('ct').innerHTML = `<line x1="20" y1="132" x2="740" y2="132" stroke="#8892a0" stroke-width="4"/>` + cart(xC, '#d33c3c', 'C', v.mC) + cart(xD, '#2f6fe0', 'D', v.mD); };
  const bars = (v, done) => { const [a, b] = after(v), pCi = v.mC*v.vC, pDi = v.mD*v.vD, pCf = v.mC*a, pDf = v.mD*b, sc = 40;
    const row = (lab, pc, pd) => `<div class="pb"><span>${lab}</span><div class="pbt"><i class="c" style="width:${Math.abs(pc)*sc}px;${pc < 0 ? 'transform:scaleX(-1);' : ''}"></i><i class="d" style="width:${Math.abs(pd)*sc}px"></i></div><b>${L('p<sub>C</sub> = ' + pc.toFixed(2) + ' · p<sub>D</sub> = ' + pd.toFixed(2) + ' · المجموع = ' + (pc + pd).toFixed(2) + ' kg.m/s')}</b></div>`;
    g('cb').innerHTML = row('قبل التصادم', pCi, pDi) + (done ? row('بعد التصادم', pCf, pDf) + `<div class="calc">مجموع الزخم قبل التصادم = مجموعه بعده = <b>${L((pCi + pDi).toFixed(2) + ' kg.m/s')}</b>. الزخم محفوظ.</div>` : ''); };
  const reset = () => { cancelAnimationFrame(raf); const v = vals(); ['cm','cv','dm','dv'].forEach(k => g(k + 'v').textContent = g(k).value); scene(150, 520, v); bars(v, false); };
  g('cg').onclick = () => { cancelAnimationFrame(raf); const v = vals(), [a, b] = after(v); let xC = 150, xD = 520, hit = false, t0 = performance.now(), last = t0; tick();
    const half = (m) => 30 + m*10;
    const step = now => { const dt = Math.min(.04, (now - last)/1000); last = now; const sp = 110;
      if(!hit){ xC += v.vC*sp*dt; xD += v.vD*sp*dt; if(xD - xC <= half(v.mC) + half(v.mD)){ hit = true; fx(kind === 'i' ? 'stick' : 'clack') || good(); bars(v, true); } }
      else { xC += a*sp*dt; xD += b*sp*dt; }
      if(!g('ct')) return; scene(xC, xD, v); if(now - t0 < 5000 && xC > -100 && xD < 900 && xC < 900) raf = requestAnimationFrame(step); };
    if(v.vC - v.vD <= 0){ bars(v, false); return; } raf = requestAnimationFrame(step); };
  g('cr').onclick = reset; el.querySelectorAll('input').forEach(i => i.oninput = reset);
  el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { kind = b.dataset.k; el.querySelectorAll('.chips button').forEach(x => x.classList.toggle('on', x === b)); tick(); reset(); });
  reset();
}, panel(ex){ ex.innerHTML = `<div class="hint">${L('F<sub>C في D</sub> = − F<sub>D في C</sub>')}: القوتان متساويتان في المقدار ومتعاكستان في الاتجاه، وتؤثران خلال الفترة الزمنية نفسها؛ لذا يكون دفعاهما متساويين ومتعاكسين، ويبقى مجموع الزخم ثابتًا في النظام المغلق المعزول.</div>`; }};

/* ---------- أسئلة متوقعة ---------- */
const FAQ = [
 ['لماذا يكون الاصطدام بالوسادة أخف من الاصطدام بالمقود مع أن السرعة نفسها؟','لأن التغير في الزخم (الدفع) نفسه في الحالتين، لكن الوسادة تزيد زمن التوقف، فتقل القوة حسب العلاقة F = Δp ÷ Δt، وتتوزع على مساحة أكبر من الجسم.'],
 ['هل تقلل الوسادة الدفع على السائق؟','لا. الزخم الابتدائي والنهائي لا يتأثران بالوسادة، فالدفع ثابت. الذي يتغير هو القوة وزمن تأثيرها.'],
 ['لماذا يجب أن تنتفخ الوسادة بسرعة كبيرة؟','لأن السائق يتحرك نحو المقود بعد التصادم مباشرة، فيجب أن تكتمل الوسادة قبل وصوله إليها، أي خلال جزء صغير من الثانية.'],
 ['لماذا توجد فتحات في الوسادة؟','ليخرج منها الغاز عندما يضغط عليها السائق، فينخفض تدريجيًّا بدل أن يرتد عنها، وهذا يطيل زمن التوقف أكثر.'],
 ['كيف تعرف السيارة أن هناك تصادمًا، ولماذا لا تنتفخ عند الفرملة القوية؟','المجس يقيس التباطؤ؛ وتباطؤ التصادم أكبر بكثير من تباطؤ الفرملة، فلا تنتفخ الوسادة إلا إذا تجاوز التباطؤ حدًّا معينًا.'],
 ['هل تغني الوسادة عن حزام الأمان؟','لا. الحزام يبقي السائق في مكانه ليلتقي بالوسادة في الموضع الصحيح، ويطيل هو أيضًا زمن التوقف. الوسادة والحزام يعملان معًا.'],
 ['لماذا لا يجلس الأطفال في المقعد الأمامي؟','لأن الوسادة تنتفخ بقوة وسرعة كبيرتين، وقد تؤذي جسم الطفل الصغير القريب منها.'],
 ['أين نرى الفكرة نفسها في حياتنا؟','أحذية الركض المزودة بوسائد تطيل زمن تأثير القوة على القدم (تطبيق الفيزياء في الكتاب)، وثني الركبتين عند القفز إلى الأرض، والتقاط الكرة مع سحب اليدين إلى الخلف.'],
 ['أين قانون حفظ الزخم في الحادث؟','عند تصادم سيارتين يكون مجموع زخمهما قبل التصادم مساويًا لمجموعه بعده، لأن القوتين بينهما متساويتان ومتعاكستان.'],
];
BD.faq = {stage(el){ el.innerHTML = `<div class="bd-h">أسئلة متوقعة</div>` + qa(FAQ); el.querySelectorAll('details').forEach(d => d.ontoggle = () => d.open && tick()); }};

/* ---------- مسائل تدريبية ---------- */
const PROB = [
 {q:'1a. تتحرك سيارة صغيرة كتلتها 725 kg بسرعة 115 km/h في اتجاه الشرق. احسبي مقدار زخمها.', a:2.32e4, u:'kg.m/s', s:['v = 115 ÷ 3.6 = 31.9 m/s','p = mv = 725 × 31.9 = 2.3 × 10⁴ kg.m/s نحو الشرق']},
 {q:'1b. إذا امتلكت سيارة أخرى الزخم نفسه، وكانت كتلتها 2175 kg، فما سرعتها المتجهة؟', a:10.7, u:'m/s', s:['v = p ÷ m = 2.32 × 10⁴ ÷ 2175','v = 10.7 m/s نحو الشرق (نحو 38 km/h)']},
 {q:'2a. ضغط السائق على الكوابح بشدة خلال 2.0 s، وكان متوسط القوة 5.0 × 10³ N. ما مقدار التغير في زخم السيارة؟', a:1.0e4, u:'kg.m/s', s:['Δp = FΔt = (5.0 × 10³ N)(2.0 s)','Δp = 1.0 × 10⁴ kg.m/s نحو الغرب (عكس الحركة)']},
 {q:'4b. سرّع سائق عربة ثلج كتلتها 240.0 kg من 6.0 m/s إلى 28.0 m/s. ما التغير في زخم العربة؟', a:5280, u:'kg.m/s', s:['Δp = m(v_f − v_i) = 240.0 × (28.0 − 6.0)','Δp = 5.28 × 10³ kg.m/s']},
 {q:'4c. حدث ذلك خلال 60.0 s. ما مقدار متوسط القوة التي أثرت في العربة؟', a:88, u:'N', s:['F = Δp ÷ Δt = 5280 ÷ 60.0','F = 88 N']},
 {q:'5a. شخص كتلته 60.0 kg في المركبة التي اصطدمت بالحائط في المثال 1 (السرعة 26 m/s)، وتغيرت سرعته خلال 0.2 s. ما متوسط القوة المؤثرة فيه؟', a:7800, u:'N', s:['Δp = 0 − (60.0)(26) = −1560 kg.m/s','F = Δp ÷ Δt = −1560 ÷ 0.2 = −7.8 × 10³ N']},
 {q:'5b. احسبي كتلة جسم وزنه يساوي القوة في الفرع a.', a:796, u:'kg', s:['m = F ÷ g = 7800 ÷ 9.8','m ≈ 8.0 × 10² kg. لا يستطيع أحد إيقاف جسمه بذراعيه!']},
 {q:'9b. كرة بيسبول كتلتها 0.174 kg بسرعة 26.0 m/s، وبعد ضربها تحركت في الاتجاه المعاكس بسرعة 38.0 m/s. ما التغير في زخم الكرة؟', a:11.1, u:'kg.m/s', s:['Δp = m(v_f − v_i) = 0.174 × (38.0 − (−26.0))','Δp = 11.1 kg.m/s في اتجاه حركة الكرة بعد الضرب']},
 {q:'9d. إذا بقي المضرب متصلًا بالكرة مدة 0.80 ms، فما متوسط القوة التي أثر بها المضرب في الكرة؟', a:1.39e4, u:'N', s:['F = Δp ÷ Δt = 11.1 ÷ 0.00080','F ≈ 1.4 × 10⁴ N']},
];
BD.prob = {stage(el){
  el.innerHTML = `<div class="bd-h">مسائل تدريبية <small>اكتبي الناتج بالأرقام، ثم اضغطي «تحققي»</small></div>` + PROB.map((p, i) => `<div class="prob" data-i="${i}"><div class="pq">${p.q}</div>
    <div class="pa"><input type="number" step="any" placeholder="الناتج"><i>${L(p.u)}</i><button class="chk">تحققي</button><button class="sol">الحل</button><span class="pr"></span></div><div class="ps"></div></div>`).join('');
  el.querySelectorAll('.prob').forEach(box => { const p = PROB[+box.dataset.i], inp = box.querySelector('input');
    box.querySelector('.chk').onclick = () => { const v = Math.abs(+inp.value); if(!inp.value) return; const ok = Math.abs(v - p.a)/p.a < 0.06; ok ? good() : bad();
      box.querySelector('.pr').textContent = ok ? '✓ صحيح' : '✗ حاولي مرة أخرى'; box.querySelector('.pr').className = 'pr ' + (ok ? 'ok' : 'no'); };
    box.querySelector('.sol').onclick = () => { tick(); box.querySelector('.ps').innerHTML = p.s.map(x => `<div>${L(x.replace(/(\d)\.(\d+)? /g, '$&'))}</div>`).join(''); }; });
}, panel(ex){ ex.innerHTML = `<div class="hint">نقبل الإجابة إذا كانت قريبة من الناتج الصحيح بنسبة 6%، لاختلاف التقريب. الإشارة (السالب) لا تُحسب هنا، لكن انتبهي لها في الحل.</div>`; }};

/* ---------- اختبري نفسك ---------- */
const QUIZ = [
 {q:'وحدة قياس الزخم هي:', c:['N','kg.m/s','N/s','kg/s'], a:1},
 {q:'الدفع يساوي:', c:['الكتلة × السرعة','القوة × زمن تأثيرها','القوة ÷ الزمن','السرعة ÷ الزمن'], a:1},
 {q:'عند وجود الوسادة الهوائية، الدفع على السائق:', c:['يقل','يزيد','يبقى نفسه','يصبح صفرًا'], a:2},
 {q:'تقلل الوسادة الهوائية القوة المؤثرة في السائق لأنها:', c:['تقلل كتلته','تزيد زمن تأثير القوة','تزيد سرعته','تلغي زخمه الابتدائي'], a:1},
 {q:'إذا زاد زمن التوقف إلى عشرة أمثاله والدفع ثابت، فإن متوسط القوة:', c:['يزيد عشر مرات','يبقى ثابتًا','يقل إلى عُشره','يقل إلى نصفه'], a:2},
 {q:'المساحة تحت منحنى القوة – الزمن تمثل:', c:['الزخم','الدفع','السرعة','التسارع'], a:1},
 {q:'ما الذي يحفّز انتفاخ الوسادة الهوائية؟', c:['ضغط السائق على المقود','المجس الذي يحفز تفاعلًا كيميائيًا ينتج غازًا','حرارة المحرك','حزام الأمان'], a:1},
 {q:'عند تصادم عربتين في نظام مغلق معزول، مجموع زخمهما بعد التصادم:', c:['أكبر منه قبل التصادم','أصغر منه قبل التصادم','يساوي مجموعه قبل التصادم','يساوي صفرًا دائمًا'], a:2},
];
BD.quiz = {stage(el){
  let i = 0, res = [];
  const draw = () => { const bar = `<div class="qbar">${QUIZ.map((_, k) => `<i class="${res[k] === true ? 'ok' : res[k] === false ? 'no' : k === i ? 'cur' : ''}"></i>`).join('')}</div>`;
    if(i >= QUIZ.length){ const n = res.filter(Boolean).length; el.innerHTML = `<div class="bd-h">النتيجة: ${n} من ${QUIZ.length}</div>${bar}<div class="ctrl" style="justify-content:flex-start"><button id="qa2" class="pri">أعيدي الاختبار</button></div>`; el.querySelector('#qa2').onclick = () => { i = 0; res = []; draw(); }; return; }
    const q = QUIZ[i];
    el.innerHTML = `<div class="bd-h">سؤال ${i + 1} من ${QUIZ.length}</div>${bar}<div class="qq">${q.q}</div><div class="opts">${q.c.map((c, k) => `<button data-k="${k}"><span>${'أبجد'[k]}</span>${c}</button>`).join('')}</div>
      <div class="res2" id="qr"></div><div class="ctrl" style="justify-content:flex-start"><button id="qn" class="pri" style="display:none">السؤال التالي</button></div>`;
    el.querySelectorAll('.opts button').forEach(b => b.onclick = () => { if(res[i] !== undefined) return; const k = +b.dataset.k, ok = k === q.a; res[i] = ok; ok ? good() : bad();
      el.querySelectorAll('.opts button').forEach(x => { x.classList.toggle('ok', +x.dataset.k === q.a); x.classList.toggle('no', +x.dataset.k === k && !ok); });
      el.querySelector('#qr').innerHTML = ok ? '✓ إجابة صحيحة' : `✗ الإجابة الصحيحة: <b>${q.c[q.a]}</b>`; el.querySelector('#qn').style.display = ''; });
    el.querySelector('#qn').onclick = () => { i++; tick(); draw(); }; };
  draw();
}};
