/* Страница ЖК: три комплекса, схема города с расстояниями, подробно о каждом комплексе */
(() => {
  const { ZK, monthly, fmt, mln, area, roomsWord, plural, R } = window.BQX;
  const K = window.BQK, { icon, ORDER, SHORT, ST, META, kv, rName } = K;
  const S_ = window.BQS, { $, $$, PHOTO, toast, go, isPhone, roundPoly } = S_;
  const FL = window.BQ.flats, EX = window.BQ.extra;

  const tagHTML = b => K.tags(b).slice(0, 4).map(t => `<span class="tg tg-${t.k}">${icon(t.i)}${t.t}</span>`).join('');
  const PG = b => `project.html#${b}`;

  /* список проектов: компактные карточки и фильтр (проектов со временем станет больше) */
  if ($('#zgrid')) {
    $('#zMeta').innerHTML = `<div><b class="num">${EX['Parking place'].n + EX.Storeroom.n}</b>машиномест и кладовых</div><div><b class="num">${FL.length}</b>${plural(FL.length, 'квартира в продаже', 'квартиры в продаже', 'квартир в продаже')}</div><div><b class="num">${ORDER.filter(b => K.status(b).k === 'done').length}</b>${plural(ORDER.filter(b => K.status(b).k === 'done').length, 'дом уже сдан', 'дома уже сданы', 'домов уже сдано')}</div>`;
    // срок сдачи — по кварталам из META (service): «2 квартал 2027», «3 квартал 2027»; дом, который уже стоит, — «Дом построен»
    const dq = b => { const m = META[b].service; if (!m || K.status(b).k === 'done') return 'done'; const d = new Date(m); return `${Math.floor(d.getMonth() / 3) + 1}-${d.getFullYear()}`; };
    const qs = [...new Set(ORDER.map(dq))].sort((x, y) => x === 'done' ? -1 : y === 'done' ? 1 : x.split('-')[1] - y.split('-')[1] || x[0] - y[0]);
    const ZF = [['q', [['all', 'Любой срок'], ...qs.map(k => [k, k === 'done' ? 'Дом построен' : `${k.split('-')[0]} квартал ${k.split('-')[1]}`])]], ['cls', [['all', 'Любой класс'], ['Комфорт+', 'Комфорт+'], ['Бизнес', 'Бизнес']]], ['pay', [['all', 'Любая оплата'], ['mort', 'Ипотека'], ['inst', 'Рассрочка']]]];
    const zf = { q: 'all', cls: 'all', pay: 'all' };
    $('#zFil').innerHTML = ZF.map(([k, o]) => `<div class="zf" data-f="${k}">${o.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${v === 'all'}">${t}</button>`).join('')}</div>`).join('') + `<span class="zf-n num" id="zfN"></span>`;
    const ok = b => (zf.q === 'all' || dq(b) === zf.q) && (zf.cls === 'all' || META[b].cls === zf.cls) && (zf.pay === 'all' || META[b].pay.includes(zf.pay));
    // пока проектов немного — большие панели «крыши»; когда станет больше 4 — компактная сетка
    const ROOFS = ORDER.length <= 4; $('#roofs').hidden = !ROOFS; $('#zgrid').hidden = ROOFS;
    const drawGrid = () => {
      const L = ORDER.filter(ok);
      if (ROOFS) { $$('#roofs .panel').forEach(p => p.classList.toggle('off', !L.includes(p.dataset.b))); $('#zfN').textContent = `Подходит ${L.length} из ${ORDER.length}`; return; }
      $('#zfN').textContent = `Показано ${L.length} из ${ORDER.length}`;
      $('#zgrid').innerHTML = L.length ? L.map(b => { const z = ZK[b], s = ST[b];
        return `<a class="zc" href="${PG(b)}"><div class="zc-img" data-roof="30" data-roof-m="24"><img src="${PHOTO[b]}" alt="${SHORT[b]}" loading="lazy"><div class="chips">${tagHTML(b)}</div></div>
          <div class="zc-b"><h3>${SHORT[b]}</h3><p>${icon('pin')}${z.addr} · ${z.area}</p>
          <div class="zc-r num">${s.rows.map(([r, x]) => `<span><b>${r === 4 ? '4+' : r}к</b>от ${mln(x.p)}</span>`).join('')}</div>
          <div class="zc-f num"><span>${kv(s.n)}</span><b>от ${mln(s.min)} ₸</b></div></div></a>`; }).join('')
        : `<div class="zc-none">${icon('info')}Под такой фильтр проектов нет. <button class="lnk" type="button" data-zr>Сбросить</button></div>`;
      S_.layout();
    };
    $('#zFil').onclick = e => {
      const b = e.target.closest('[data-v]'); if (!b) return; const f = b.parentNode.dataset.f; zf[f] = b.dataset.v;
      $$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b)); drawGrid();
    };
    $('#zgrid').onclick = e => { if (e.target.closest('[data-zr]')) { Object.keys(zf).forEach(k => zf[k] = 'all'); $$('#zFil button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === 'all')); drawGrid(); } };
    drawGrid();
  }
  if ($('#roofs')) {
  $('#roofs').insertAdjacentHTML('beforeend', ORDER.map(b => {
    const z = ZK[b], s = ST[b];
    return `<a class="panel" data-b="${b}" href="project.html#${b}" aria-label="${SHORT[b]}: ${kv(s.n)}"><img src="${PHOTO[b]}" alt="">
      <div class="chips">${tagHTML(b)}</div>
      <div class="pin"><h2>${SHORT[b]}</h2><div class="addr">${z.addr} · ${z.area}</div>
        <div class="from"><span>от</span><b class="num">${mln(s.min)} ₸</b><span class="from-n">${kv(s.n)}</span></div>
        <div class="peek"><div><table class="num">${s.rows.map(([r, x]) => `<tr><td>${rName(r)}</td><td>от ${area(x.a)} м²</td><td>от ${mln(x.p)} ₸</td></tr>`).join('')}</table><span class="go">Подробнее о проекте${icon('arrow')}</span></div></div>
      </div></a>`;
  }).join(''));
  function layoutRoofs() {
    const box = $('#roofs'), panels = $$('.panel', box), W = box.clientWidth; if (!W) return;
    if (isPhone()) { for (const p of panels) { const w = p.offsetWidth, h = p.offsetHeight; p.style.clipPath = `path("${roundPoly([[0, 34], [w / 2, 0], [w, 34], [w, h], [0, h]], 18)}")`; } return; }
    const H = Math.min(92, W * .064), y = x => H * Math.abs(x - W / 2) / (W / 2);
    for (const p of panels) {
      const L = p.offsetLeft, w = p.offsetWidth, h = p.offsetHeight, pts = [[0, y(L)]];
      if (L < W / 2 && L + w > W / 2) pts.push([W / 2 - L, 0]);
      pts.push([w, y(L + w)], [w, h], [0, h]); p.style.clipPath = `path("${roundPoly(pts, 22)}")`;
    }
    const svg = $('#roofline'), path = $('path', svg);
    svg.setAttribute('height', H + 6); svg.style.top = '-16px';
    path.setAttribute('d', `M2 ${H + 2} L${W / 2} 2 L${W - 2} ${H + 2}`); svg.style.setProperty('--len', Math.ceil(path.getTotalLength()) + 2);
  }
  S_.onLayout(layoutRoofs);
  const ro = new ResizeObserver(layoutRoofs); $$('.panel').forEach(p => ro.observe(p));
  setTimeout(() => $('#roofline').classList.add('drawn'), 350);
  }

  /* схема города: точки по координатам, расстояния по прямой */
  const { CATS, LM, hav, carMin } = K.GEO;
  const lmCat = { cat: 'sight' };
  const lmVis = () => LM.filter(l => l[5] === lmCat.cat);
  const LBL = { mega: [0, 20, 'middle'], nu: [-10, 4, 'end'], baiterek: [0, -10, 'middle'], akorda: [10, 12, 'start'], khan: [-10, 4, 'end'], khanm: [-10, 4, 'end'], 'l-uni': [-10, 4, 'end'], 'l-nura': [-10, 8, 'end'], 'p-nu': [-10, 14, 'end'], 'm-cg': [-10, 12, 'end'], 'm-card': [-10, 4, 'end'], adp: [10, 14, 'start'], kazguu: [10, -6, 'start'], arch: [10, 10, 'start'] };
  // фото-подложка карты (OpenStreetMap), границы снимка
  const BASE = { src: 'img/map-astana.webp', la0: 50.93, la1: 51.30, lo0: 71.05, lo1: 71.85 };
  // для карты вокруг ЖК: по одному ближайшему месту каждой категории
  const nearBy = c => CATS.map(([k]) => LM.filter(l => l[5] === k && l[0] !== 'khanm').map(l => ({ l, d: hav(c, [l[2], l[3]]) })).sort((a, b) => a.d - b.d)[0]).filter(x => x && x.d < 7).map(x => x.l);
  const KX = Math.cos(51.1 * Math.PI / 180);

  // один компонент на две карты: обзорная (все ЖК) и вокруг выбранного ЖК
  function makeMap(el, opt) {
    const svg = $('svg', el), pins = $('.pins', el); let W, H, M;
    const m = { pt: null, ptName: '', sel: null };
    function fit() {
      W = el.clientWidth || 1000; H = el.clientHeight || 600;
      const c = opt.focus ? ZK[opt.focus].geo : null;
      const pts = opt.focus ? [c, ...nearBy(c).map(l => [l[2], l[3]])] : [...lmVis().map(l => [l[2], l[3]]), ...ORDER.map(b => ZK[b].geo)];
      let la0 = Math.min(...pts.map(p => p[0])), la1 = Math.max(...pts.map(p => p[0])), lo0 = Math.min(...pts.map(p => p[1])), lo1 = Math.max(...pts.map(p => p[1]));
      if (opt.focus) { const dla = Math.max(.03, ...pts.map(p => Math.abs(p[0] - c[0]))), dlo = Math.max(.03 / KX, ...pts.map(p => Math.abs(p[1] - c[1]))); la0 = c[0] - dla; la1 = c[0] + dla; lo0 = c[1] - dlo; lo1 = c[1] + dlo; }
      const narrow = W < 600, pad = opt.focus ? { t: 60, b: 50, l: narrow ? 40 : 120, r: narrow ? 90 : 160 } : { t: narrow ? 110 : 120, b: narrow ? 120 : 80, l: narrow ? 70 : 110, r: narrow ? 90 : 160 };
      const s = Math.min((W - pad.l - pad.r) / ((lo1 - lo0) * KX), (H - pad.t - pad.b) / (la1 - la0));
      M = { s, lo0, la1, x0: pad.l + ((W - pad.l - pad.r) - (lo1 - lo0) * KX * s) / 2, y0: pad.t + ((H - pad.t - pad.b) - (la1 - la0) * s) / 2 };
    }
    const proj = (la, lo) => [M.x0 + (lo - M.lo0) * KX * M.s, M.y0 + (M.la1 - la) * M.s];
    const unproj = (x, y) => [M.la1 - (y - M.y0) / M.s, M.lo0 + (x - M.x0) / (KX * M.s)];
    function draw() {
      fit(); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const c = proj(...(opt.focus ? ZK[opt.focus].geo : [51.125, 71.43])), R = M.s / 111;
      const b0 = proj(BASE.la1, BASE.lo0), b1 = proj(BASE.la0, BASE.lo1);
      let s = `<image class="base" href="${BASE.src}" x="${b0[0]}" y="${b0[1]}" width="${b1[0] - b0[0]}" height="${b1[1] - b0[1]}" preserveAspectRatio="none"/><g>`;
      const rings = opt.focus ? [1, 3, 5] : [3, 6, 9, 12];
      rings.forEach(k => c[1] + k * R * .71 + 12 > H - 24 || c[0] + k * R * .71 + 44 > W ? s += `<circle class="ring" cx="${c[0]}" cy="${c[1]}" r="${k * R}"/>` : s += `<circle class="ring" cx="${c[0]}" cy="${c[1]}" r="${k * R}"/><text class="rl" x="${c[0] + k * R * .71 + 4}" y="${c[1] + k * R * .71 + 12}">${k} км${opt.focus ? ` · ≈${carMin(k)} мин` : k === 3 && W > 600 ? ' от центра' : ''}</text>`);
      s += '</g>';
      if (m.pt) { const p = proj(...m.pt); ORDER.forEach(b => { const z = proj(...ZK[b].geo); s += `<path class="line" d="M${p} L${z}"/>`; }); }
      const SHOW = opt.focus ? nearBy(ZK[opt.focus].geo) : lmVis();
      if (opt.focus) { const z = proj(...ZK[opt.focus].geo); SHOW.forEach(([k, n, la, lo]) => { const d = hav(ZK[opt.focus].geo, [la, lo]); { const p = proj(la, lo); s += `<path class="line soft" d="M${z} L${p}"/>`; } }); }
      // подписи не должны налезать друг на друга и на карточки ЖК: пробуем 4 стороны
      pins.innerHTML = ORDER.map(b => {
        const [x, y] = proj(...ZK[b].geo), d = m.pt ? hav(m.pt, ZK[b].geo) : 0, small = opt.focus && b !== opt.focus;
        if (x < 0 || x > W || y < 0 || y > H) return '';
        if (small) return `<button class="mpin small" data-z="${b}" style="left:${x}px;top:${y}px"><i class="rf rm"></i><b>${SHORT[b]}</b></button>`;
        return `<button class="mpin ${!opt.focus && b === 'plaza' ? 'down' : ''}" data-z="${b}" aria-pressed="${(opt.focus || m.sel) === b}" style="left:${x}px;top:${y}px"><span class="hb"><img src="${PHOTO[b]}" alt=""><span><b>${SHORT[b]}</b><span class="num">от ${mln(ST[b].min)} ₸</span></span>${m.pt ? `<span class="km2 num">${d.toFixed(1)} км</span>` : ''}</span><i class="rf rm"></i></button>`;
      }).join('');
      if (!opt.focus) fixOverlap();
      pins.classList.add('nt'); const er = el.getBoundingClientRect();
      const busy = [...pins.children].map(p => { const r = p.getBoundingClientRect(); return [r.left - er.left - 4, r.top - er.top - 4, r.right - er.left + 4, r.bottom - er.top + 4]; });
      SHOW.forEach(l => { const [x, y] = proj(l[2], l[3]); busy.push([x - 6, y - 6, x + 6, y + 6]); });
      pins.classList.remove('nt');
      rings.forEach(k => { const x = c[0] + k * R * .71 + 4, y = c[1] + k * R * .71 + 12; busy.push([x, y - 11, x + (k === 3 && !opt.focus ? 96 : opt.focus ? 100 : 36), y + 3]); });
      const hit = r => busy.some(o => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1]);
      s += SHOW.map(([k, n, la, lo, ic, cat]) => {
        const [x, y] = proj(la, lo); if (x < -20 || x > W + 20 || y < -20 || y > H + 20) return '';
        const fd = opt.focus ? hav(ZK[opt.focus].geo, [la, lo]).toFixed(1).replace('.', ',') : '', nm = fd ? `${n} · ${fd} км` : n;
        const w = nm.length * 8.5 + 6, opts = [LBL[k] || [10, 4, 'start'], [10, 4, 'start'], [-10, 4, 'end'], [0, -10, 'middle'], [0, 19, 'middle'], [10, 18, 'start'], [-10, 18, 'end'], [10, -8, 'start'], [-10, -8, 'end'], ...[32, 46, 60].flatMap(d => [[0, d, 'middle'], [10, d, 'start'], [-10, d, 'end']])];
        const box = ([dx, dy, an]) => { const x0 = an === 'start' ? x + dx : an === 'end' ? x + dx - w : x + dx - w / 2; return [x0, y + dy - 12, x0 + w, y + dy + 3]; };
        const pick = opts.find(o => { const r = box(o); return r[0] > 4 && r[2] < W - 4 && !hit(r); });
        // нет свободного места — только точка, название всплывает при наведении (18.11.2026)
        if (!pick) return `<g class="lm c-${cat} ${m.ptName === n ? 'on' : ''}"><circle cx="${x}" cy="${y}" r="5"><title>${nm}</title></circle></g>`;
        busy.push(box(pick));
        const [dx, dy, an] = pick;
        return `<g class="lm c-${cat} ${m.ptName === n ? 'on' : ''}"><circle cx="${x}" cy="${y}" r="5"/><text x="${x + dx}" y="${y + dy}" text-anchor="${an}">${nm}</text></g>`;
      }).join('');
      s += `<text class="osm" x="${W - 10}" y="${H - 10}" text-anchor="end">© OpenStreetMap</text>`;
      if (m.pt && !LM.some(l => l[1] === m.ptName)) { const [x, y] = proj(...m.pt); s += `<g class="me"><circle class="pulse" cx="${x}" cy="${y}" r="8"/><circle cx="${x}" cy="${y}" r="6"/></g>`; }
      svg.innerHTML = s;
    }
    // пины Life и Eco Park стоят рядом — разводим подписи
    function fixOverlap() {
      const a = $('[data-z="life"]', pins), e = $('[data-z="eco"]', pins); if (!a || !e) return;
      const ra = a.getBoundingClientRect(), re = e.getBoundingClientRect();
      if (ra.right > re.left && ra.left < re.right && Math.abs(ra.top - re.top) < ra.height) { const ax = parseFloat(a.style.left), sh = Math.min(ra.width + 4, ax - 6); a.style.transform = `translate(-${sh}px,-100%)`; e.style.transform = `translate(${Math.max(4, ra.width + 8 - sh - (parseFloat(e.style.left) - ax))}px,-100%)`; }
    }
    el.addEventListener('click', e => {
      const p = e.target.closest('.mpin'); if (p) { opt.onPin && opt.onPin(p.dataset.z); return; }
      if (!opt.pick) return;
      const r = el.getBoundingClientRect(); m.setPoint(unproj(e.clientX - r.left, e.clientY - r.top), 'Ваша точка');
    });
    m.setPoint = (p, n) => { m.pt = p; m.ptName = n; draw(); opt.onPoint && opt.onPoint(); };
    m.draw = draw;
    return m;
  }

  let mapA = null, mapF = null;
  S_.onLayout(() => { mapA && mapA.draw(); mapF && mapF.draw(); });
  if ($('#mapA')) {
  mapA = makeMap($('#mapA'), { pick: true, onPin: b => go(PG(b)), onPoint: () => { renderSide(); toast(`${mapA.ptName}: посчитали расстояние до каждого ЖК`); } });
  const lmsDraw = () => { $('#lms').innerHTML = lmVis().map(([k, n, , , i]) => `<button data-lm="${k}" aria-pressed="${n === mapA.ptName}">${icon(i)}${n}</button>`).join(''); };
  $('#lmt').innerHTML = CATS.map(([k, t, i]) => `<button type="button" data-cat="${k}" aria-selected="${k === lmCat.cat}">${icon(i)}${t}</button>`).join('');
  $('#lmt').onclick = e => { const b = e.target.closest('[data-cat]'); if (!b) return; lmCat.cat = b.dataset.cat; $$('#lmt [data-cat]').forEach(x => x.setAttribute('aria-selected', x === b)); lmsDraw(); mapA.draw(); };
  lmsDraw();
  $('#lms').onclick = e => { const b = e.target.closest('[data-lm]'); if (!b) return; const l = LM.find(x => x[0] === b.dataset.lm); mapA.setPoint([l[2], l[3]], l[1]); };
  function renderSide() {
    $$('#lms [data-lm]').forEach(b => b.setAttribute('aria-pressed', LM.find(x => x[0] === b.dataset.lm)[1] === mapA.ptName));
    const pt = mapA.pt, L = ORDER.map(b => ({ b, d: pt ? hav(pt, ZK[b].geo) : null })).sort((x, y) => pt ? x.d - y.d : 0);
    $('#zl').innerHTML = (pt ? `<p class="zl-h">${icon('pin')}От точки «${mapA.ptName}»</p>` : `<p class="zl-h">${icon('info')}Нажмите на карту или выберите место выше</p>`) + L.map(({ b, d }, i) => `<button class="zi" data-z="${b}"><img src="${PHOTO[b]}" alt=""><div><b>${SHORT[b]}</b>${pt ? `<span class="num">${d.toFixed(1)} км по прямой · ≈ ${carMin(d)} мин на машине</span>` : `<span>${ZK[b].area}</span><span class="num zi-p">от ${mln(ST[b].min)} ₸</span>`}${pt && !i ? '<em>Ближе всего</em>' : ''}</div>${icon('arrow')}</button>`).join('');
  }
  $('#zl').onclick = e => { const b = e.target.closest('[data-z]'); if (b) go(PG(b.dataset.z)); };
  renderSide();

  }

  if ($('#zd')) {
  /* подробно о комплексе */
  let cur = 'life';
  const chs = { r: 0 };
  const PAYI = { mort: 'bank', inst: 'wallet' };
  function buildPc(b) {
    const start = new Date('2026-03-22'), end = new Date(META[b].service || '2027-06-01');
    return b === 'eco' ? 100 : b === 'plaza' ? null : Math.max(5, Math.min(99, Math.round((Date.now() - start) / (end - start) * 100)));
  }
  // мини-кнопка с ходом стройки в меню проекта
  function navBuild(b) {
    const pc = buildPc(b), C = 2 * Math.PI * 9, done = pc === 100;
    return `<a class="zd-bp${done ? ' done' : pc === null ? ' unk' : ''}" href="#zBuild" data-to-b data-tip="${done ? 'Дом сдан, можно заезжать' : pc === null ? 'Две очереди, сроки уточняются' : 'Оценка по сроку сдачи: ' + K.status(b).t}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle class="bp-v" cx="12" cy="12" r="9" style="stroke-dasharray:${C};--off:${pc === null ? C * .72 : C * (1 - pc / 100)};--c:${C}"/></svg><b class="num">${pc === null ? 'идёт' : done ? 'сдан' : pc + '%'}</b><span>стройка</span></a>`;
  }
  function buildHTML(b) {
    const now = new Date(), pc = buildPc(b);
    const stages = ['Котлован', 'Каркас', 'Фасад', 'Отделка', 'Сдача'], cs = pc === null ? 1 : Math.min(4, Math.floor(pc / 20));
    const ph = { life: [0, 2, 4, 6], plaza: [0, 1, 2, 3], eco: [0, 2, 5, 7] }[b], id = { life: '6839859', plaza: '5655382', eco: '5587279' }[b];
    const MON = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
    return `<div class="bl-h"><div><h3>Ход строительства</h3><p>${b === 'eco' ? 'Дом построен' : b === 'plaza' ? 'Две очереди, сроки уточняются' : K.status(b).t}</p></div><div class="bl-pc num">${pc === null ? '—' : pc + '%'}<small>${b === 'eco' ? 'готово' : pc === null ? 'добавит менеджер' : 'оценка по сроку сдачи'}</small></div></div>
      <div class="bl-bar"><i style="--w:${pc || 0}%"></i></div>
      <div class="bl-steps">${stages.map((t, i) => `<span class="${i < cs || pc === 100 ? 'ok' : i === cs && pc !== null ? 'now' : ''}">${t}</span>`).join('')}</div>
      <div class="bl-ph">${ph.map((n, i) => { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); return `<figure><img src="img/ph_${id}_${n}.webp" alt="" loading="lazy"><figcaption>${MON[d.getMonth()]} ${d.getFullYear()}</figcaption></figure>`; }).join('')}</div>
      <span class="demo-lab">${icon('info')}Фотоотчёт со стройки обновляем каждый месяц</span>`;
  }
  /* лендинг проекта: преимущества, галерея, локация, акции, видео */
  const PHS = { life: [3, 1, 7, 4, 0, 2, 5, 6, 8, 9, 10], plaza: [0, 1, 3, 4, 2], eco: [0, 4, 5, 7, 1, 2, 3, 6] }, PID = { life: '6839859', plaza: '5655382', eco: '5587279' };
  const ph = (b, n) => `img/ph_${PID[b]}_${n}.webp`;
  // фото по разделам: [ключ, название, иконка, подпись раздела, [[номер фото, подпись], ...]]
  const GCAT = {
    life: [['fac', 'Фасад', 'building', 'Светлый дом в 9 этажей с панорамными окнами и подсветкой', [[3, 'Фасад и панорамные окна'], [4, 'Архитектурная подсветка вечером'], [5, 'Улица у дома']]],
      ['yard', 'Двор', 'tree', 'Закрытый двор без машин: зелень, площадки и места для отдыха', [[0, 'Зелёный двор'], [1, 'Детская площадка'], [2, 'Прогулочная зона']]],
      ['hall', 'Холл', 'sofa', 'Входная группа как в отеле: лобби, зона ожидания, лифтовые холлы', [[6, 'Входная группа'], [7, 'Лобби с зоной ожидания'], [9, 'Лифтовой холл'], [8, 'Вход в подъезд'], [10, 'Коридор на этаже']]]],
    plaza: [['fac', 'Фасад', 'building', '17 этажей бизнес-класса в районе Экспо, две очереди', [[0, 'Главный фасад'], [2, 'Вид с Кабанбай батыра'], [1, 'Комплекс и зелёная зона']]],
      ['com', 'Для жителей', 'sofa', 'Общие пространства внутри дома: кинорум и детская игровая', [[3, 'Кинорум для жителей'], [4, 'Детская игровая']]]],
    eco: [['fac', 'Фасад', 'building', 'Дом уже построен: так он выглядит сейчас', [[0, 'Фасад с названием комплекса'], [3, 'Фасад вдоль улицы'], [2, 'Общий вид комплекса'], [1, 'Первые этажи']]],
      ['yard', 'Двор', 'tree', 'Двор без машин с клумбами, детской и спортивной площадками', [[4, 'Двор с клумбой'], [5, 'Спортивная и детская площадки'], [6, 'Детская площадка']]],
      ['hall', 'Холл', 'sofa', 'Светлый холл, вход по Face ID и бесшумные лифты', [[7, 'Холл с лифтами']]]]
  };
  // всё для просмотра: фото по разделам + рендеры
  const galItems = b => [...GCAT[b].flatMap(([k, t, , , L]) => L.map(([n, c]) => ({ src: ph(b, n), cap: c, cat: k, ct: t }))),
    { src: PHOTO[b], cap: 'Визуализация проекта', cat: 'rn', ct: 'Рендеры' }, { src: ZK[b].night, cap: 'Вечером', cat: 'rn', ct: 'Рендеры' }];
  // раздел галереи: большое фото + до 4 малых, лишнее — «+N»
  const gcatGrid = (b, L, k, max = 5) => { const sh = L.slice(0, max), more = L.length - sh.length, n = sh.length;
    const cls = i => i === 0 ? (n === 1 ? 'w4 h2' : 'w2 h2') : n === 2 ? 'w2 h2' : n === 3 ? 'w2' : n === 4 && i === 1 ? 'w2' : '';
    return sh.map(([no, c], i) => `<button type="button" class="gi ${cls(i)}" data-v="${k}:${i}" aria-label="${c}"><img src="${ph(b, no)}" alt="" loading="lazy"><span class="gi-c">${c}</span>${more && i === n - 1 ? `<span class="gi-plus num">+${more}</span>` : ''}</button>`).join(''); };
  const USP = {
    life: [['Архитектура', 'Светлый фасад и панорамные окна', 'Дом в 9 этажей с панорамным остеклением и благоустроенной территорией. Потолки 3 метра: в квартирах много воздуха и света.', 3, ['Панорамные окна', 'Потолки 3 м', 'Подсветка фасада']],
      ['Двор', 'Двор без машин', 'Закрытая территория только для жителей: детская площадка, зелень и места для отдыха. Дети гуляют сами, а родители спокойны.', 1, ['Закрытый двор', 'Детская площадка', 'Видеонаблюдение']],
      ['Холл', 'Холлы с авторским дизайном', 'Входная группа как в хорошем отеле: зона ожидания, скоростные лифты, вход по Face ID и смарт-замки в квартирах.', 7, ['Face ID', 'Смарт-замки', 'Скоростные лифты']],
      ['Вечером', 'Дом, который красив и вечером', 'Архитектурная подсветка делает дом заметным и уютным, а освещённый двор — безопасным в любое время.', 4, ['Подсветка', 'Освещённый двор', 'Шумоизоляция']]],
    plaza: [['Архитектура', 'Бизнес-класс на Кабанбай батыра', 'Современный 17-этажный комплекс из двух очередей в районе Экспо. Чистовая отделка и повышенная шумоизоляция.', 0, ['Бизнес-класс', '2 очереди', 'Чистовая отделка']],
      ['Территория', 'Озеленённая территория', 'Прогулочные дорожки и зелёные зоны вокруг комплекса: место для прогулок с детьми и вечернего отдыха.', 1, ['Прогулочные дорожки', 'Зелёные зоны', 'Face ID']],
      ['Для жителей', 'Свой кинорум в доме', 'Кинорум для жителей: смотреть фильмы с друзьями и соседями, не выходя из дома.', 3, ['Кинорум', 'Общие пространства', 'Смарт-замки']],
      ['Для детей', 'Детская игровая прямо в доме', 'Тёплая игровая комната для малышей: играть можно в любую погоду, даже зимой.', 4, ['Детская игровая', 'Безопасно', 'Рядом с домом']]],
    eco: [['Дом построен', 'Можно заезжать сразу', 'Alatau Eco Park уже сдан: приезжайте, посмотрите квартиру, двор и подъезд вживую и заезжайте после сделки.', 0, ['Дом сдан', 'Ипотека 7-20-25', 'Потолки 3 м']],
      ['Двор', 'Закрытый двор с зелёной зоной', 'Двор без машин с местами для отдыха и зеленью. Видеонаблюдение по периметру и на всех этажах.', 4, ['Закрытый двор', 'Видеонаблюдение', 'Зелень']],
      ['Площадки', 'Детская и спортивная площадки', 'Во дворе есть всё для детей и подростков: игровая зона и спортивная площадка.', 5, ['Детская площадка', 'Спортплощадка', 'Безопасно']],
      ['Холл', 'Светлый холл и бесшумные лифты', 'Вход по Face ID, смарт-замки с Touch ID и бесшумные лифты: удобно каждый день.', 7, ['Face ID', 'Touch ID', 'Бесшумные лифты']]]
  };
  /* паркинг, кладовые, коммерция этого ЖК — только то, что есть в данных Макро (BQ.items), цены «от» по этому ЖК (находки аудита №10, 11, 13) */
  const prFrom = v => (v >= 1e6 ? mln(v) : fmt(v)) + ' ₸'; // то же правило, что в kit.js: от 1 млн — «N млн», меньше — полным числом
  const loP = L => { const v = L.filter(x => x.p).map(x => x.p); return v.length ? Math.min(...v) : null; };
  const UNDER = b => {
    const P = itemsOf('parking', b), S = itemsOf('store', b), C = itemsOf('commerce', b), amin = L => Math.min(...L.map(x => x.a));
    return [
      P.length && ['car', 'Паркинг', 'Машиноместо в собственности: можно купить вместе с квартирой или отдельно.', 'img/g/parking.webp', `от ${area(amin(P))} м²` + (loP(P) ? ` · от ${prFrom(loP(P))}` : ''), `extra.html?zk=${b}#parking`, 'Выбрать место'],
      S.length && ['box', 'Кладовые', 'Место для колясок, шин и сезонных вещей, чтобы в квартире было свободно.', 'img/g/store.webp', `от ${area(amin(S))} м²` + (loP(S) ? ` · от ${prFrom(loP(S))}` : ''), `extra.html?zk=${b}#store`, 'Выбрать кладовую'],
      C.length && ['shop', 'Коммерческие помещения', b === 'plaza' ? 'Детский центр, офисы и сервисы прямо в доме.' : 'Кофейня, аптека и сервисы в шаге от подъезда.', 'img/g/commerce.webp', `от ${area(amin(C))} м²` + (loP(C) ? ` · от ${prFrom(loP(C))}` : ''), `extra.html?zk=${b}#commerce`, 'Смотреть помещения']].filter(Boolean);
  };
  const eom = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59); };
  const eow = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + (7 - d.getDay()) % 7, 23, 59, 59); };
  const PROMO = b => {
    const ch = FL.filter(f => f.b === b).sort((x, y) => x.p - y.p)[0], n = FL.filter(f => f.b === b).length;
    const L = {
      inst: { pc: '#5B21B6', ic: 'wallet', lab: 'Рассрочка', t: 'Рассрочка 0% без банка', p: 'Взнос от 30%, остаток равными платежами до 24 месяцев.', h: 'mortgage.html#inst', until: eom() },
      full: { pc: '#9A4A00', ic: 'percent', lab: 'Скидка', t: 'До 10% за оплату сразу', p: '3% при 25%, 5% при 50% и 10% при полной оплате.', h: 'mortgage.html#full', until: eom() },
      hot: { pc: '#A3135A', ic: 'tag', lab: 'Спеццена недели', t: `${roomsWord(ch.r)} за ${mln(ch.p)} ₸`, p: `${area(ch.a)} м², ${ch.fl} этаж. Цена действует до воскресенья.`, h: `flat.html#flat-${ch.id}`, until: eow() },
      last: { pc: '#B4380B', ic: 'bell', lab: 'Осталось мало', t: (n === 1 ? 'Последняя квартира' : `Последние ${kv(n)}`), p: 'Дом построен, можно заезжать сразу после сделки.', h: `flats.html#zk-${b}`, left: n },
      g7: { pc: '#1E3FA8', ic: 'bank', lab: 'Госпрограмма', t: 'Ипотека 7-20-25', p: 'Ставка 7% на весь срок, взнос от 20%, до 25 лет.', h: 'mortgage.html#7' },
      park: { pc: '#0B6B66', ic: 'car', lab: 'Вместе с квартирой', t: 'Машиноместо к квартире', p: 'Один договор и одна сумма с квартирой.', h: 'extra.html#parking', until: new Date(new Date().getFullYear(), new Date().getMonth() + 2, 0, 23, 59, 59) } };
    return { life: ['hot', 'full', 'park'], plaza: ['inst', 'full', 'hot'], eco: ['last', 'g7', 'park'] }[b].map(k => L[k]);
  };
  const VIDS = b => [['yt', `Обзор ${SHORT[b]}: двор, холл и квартиры`, PHOTO[b], 'https://www.youtube.com/results?search_query=' + encodeURIComponent('Baqyt Group ' + SHORT[b])],
    ['ig', 'Двор и площадки', ph(b, USP[b][1][3]), 'https://www.instagram.com/baqyt_group/'], ['ig', USP[b][2][1], ph(b, USP[b][2][3]), 'https://www.instagram.com/baqyt_group/'], ['ig', b === 'eco' ? 'Дом вечером' : 'Ход стройки за месяц', ph(b, USP[b][3][3]), 'https://www.instagram.com/baqyt_group/']];
  /* Панорамы 360° — свой просмотр на странице вместо ссылок на Kuula и Qube (12.12.2026).
     Грани куба режет tools/pano_cube.py в img/pano/<id>/; библиотека Pannellum грузится только по нажатию. */
  const PV_BASE = 'img/pano/';
  const panoHTML = L => `<div class="gal pn" data-gp="pn"><div class="p3" data-pv>
      <div class="p3-box"><img class="p3-img" src="${PV_BASE}${L[0].id}/preview.jpg" alt="Панорама 360°: ${L[0].t.toLowerCase()}" loading="lazy" data-pv-go><div class="p3-view"></div></div>
      <div class="p3-bar">${L.length > 1 ? `<div class="p3-sc" role="group" aria-label="Панорама">${L.map((x, i) => `<button type="button" class="kb sm" data-pv-sc="${x.id}" aria-pressed="${!i}">${x.t}</button>`).join('')}</div>` : ''}
        <p class="p3-msg" aria-live="polite">Тяните пальцем или мышью, чтобы осмотреться</p>
        <button type="button" class="kb pri p3-go" data-pv-go>${icon('cube')}<span>Смотреть 360°</span></button></div></div></div>`;
  let pvLib = null, pvOpen = null;
  const pvLoadLib = () => pvLib || (pvLib = new Promise((ok, no) => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'lib/pannellum/pannellum.css?v=257'; document.head.appendChild(l);
    const sc = document.createElement('script'); sc.src = 'lib/pannellum/pannellum.js?v=257'; sc.onload = ok; sc.onerror = () => { pvLib = null; no(); }; document.head.appendChild(sc);
  }));
  function pvSpot(div, a) { div.classList.add('p3-spot'); if (a.go) div.classList.add('go'); const s = document.createElement('span'); s.textContent = a.t; div.appendChild(s); }
  function mountPano(root, L) {
    pvOpen = null; const box = $('[data-pv]', root); if (!box || !L) return;
    const view = $('.p3-view', box), img = $('.p3-img', box), go = $('.p3-go', box), lab = $('span', go), msg = $('.p3-msg', box);
    let v = null, busy = false, cur = L[0].id;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pick = id => { cur = id; $$('[data-pv-sc]', box).forEach(b => b.setAttribute('aria-pressed', b.dataset.pvSc === id)); const x = L.find(y => y.id === id); img.src = PV_BASE + id + '/preview.jpg'; img.alt = 'Панорама 360°: ' + x.t.toLowerCase(); };
    const state = (s) => { box.dataset.st = s; go.disabled = s === 'load'; lab.textContent = s === 'load' ? 'Загружаем…' : s === 'err' ? 'Повторить' : s === 'on' ? 'На весь экран' : 'Смотреть 360°';
      msg.textContent = s === 'err' ? 'Не удалось загрузить панораму. Проверьте интернет и нажмите «Повторить».' : 'Тяните пальцем или мышью, чтобы осмотреться'; };
    const scenes = () => Object.fromEntries(L.map(x => [x.id, { type: 'cubemap', cubeMap: ['f', 'r', 'b', 'l', 'u', 'd'].map(k => PV_BASE + x.id + '/' + k + '.jpg'),
      yaw: 0, pitch: x.pitch || 0, hfov: innerWidth <= 760 ? 75 : 100, minHfov: 40, maxHfov: 110,
      hotSpots: (x.spots || []).map(a => ({ yaw: a.yaw, pitch: a.pitch, type: a.go ? 'scene' : 'info', sceneId: a.go, cssClass: 'p3-hs', createTooltipFunc: pvSpot, createTooltipArgs: a })) }]));
    async function start() {
      if (v) { v.toggleFullscreen(); return; }
      if (busy) return; busy = true; state('load');
      try {
        await pvLoadLib();
        await new Promise((ok, no) => {
          v = pannellum.viewer(view, { default: { firstScene: cur, sceneFadeDuration: still ? 0 : 400, autoLoad: true, showControls: false, mouseZoom: 'fullscreenonly', autoRotate: still ? 0 : -1.5, autoRotateInactivityDelay: 4000,
            strings: { loadingLabel: 'Загружаем…', loadButtonLabel: 'Смотреть 360°', bylineLabel: '', genericWebGLError: 'Браузер не умеет показывать панорамы.', unknownError: 'Не удалось загрузить панораму.' } }, scenes: scenes() });
          v.on('load', () => { ok(); }); v.on('error', no);
          v.on('scenechange', id => pick(id));
        });
        box.classList.add('on'); state('on');
      } catch (e) { if (v) { try { v.destroy(); } catch (_) {} v = null; } state('err'); }
      busy = false;
    }
    box.addEventListener('click', e => {
      if (e.target.closest('[data-pv-go]')) return start();
      const sc = e.target.closest('[data-pv-sc]'); if (!sc || sc.dataset.pvSc === cur) return;
      pick(sc.dataset.pvSc); if (v) v.loadScene(cur);
    });
    state('off');
    pvOpen = () => { const t = $('[data-g="pn"]', root); if (t) t.click(); const g = document.getElementById('zGal'); if (g) scrollTo({ top: g.getBoundingClientRect().top + scrollY - 96, behavior: still ? 'auto' : 'smooth' }); start(); };
  }
  function landHTML(b) {
    const z = ZK[b], m = META[b], phs = PHS[b];
    return `
      <nav class="zd-nav" id="zdNav" aria-label="Разделы проекта"><a class="kb nv-back" href="${R.url('zhk.html')}" aria-label="Назад к проектам">${icon('back')}</a><button type="button" class="kb nv-menu" aria-expanded="false" aria-label="Разделы страницы"><span class="nv-cur">Квартиры</span><i class="caret rm"></i></button><div class="nv-list">${[['zCheap', 'Квартиры'], ['zPlans', 'Планировки'], ['zUsp', 'Преимущества'], ['zGal', 'Галерея'], ['zLoc', 'Рядом'], ['zchess', 'По этажам'], ['zUnder', 'Помещения']].map(([id, t], i) => `<a href="#${id}" data-to="${id}" class="${i ? '' : 'on'}">${t}</a>`).join('')}</div>${navBuild(b)}<button class="kb pri sm" data-lead-form="${SHORT[b]}">${icon('send')}Оставить заявку</button></nav>
      <section class="zl-sec" id="zUsp"><div class="sec-h"><div><span class="eyebrow"><i class="rm"></i>Преимущества</span><h2>Почему выбирают ${SHORT[b]}</h2></div><p>${z.benefits.slice(0, 4).join(' · ')}</p></div>
        <div class="usp">${USP[b].map(([e, t, d, n, pts], i) => `<article class="us ${i % 2 ? 'flip' : ''}"><div class="us-pic" data-roof="40" data-roof-m="24"><img src="${ph(b, n)}" alt="${t}" loading="lazy"><span class="us-n num">0${i + 1}</span></div>
          <div class="us-t"><span class="us-e">${e}</span><h3>${t}</h3><p>${d}</p><div class="us-pts">${pts.map(p => `<span>${icon(K.benefitIcon(p))}${p}</span>`).join('')}</div></div></article>`).join('')}</div></section>
      <section class="zl-sec" id="zGal"><div class="sec-h"><div><span class="eyebrow"><i class="rm"></i>Галерея</span><h2>${m.pano ? 'Фото, рендеры и 360°' : 'Фото и рендеры'}</h2></div>
          <div class="gtabs" role="tablist"><button type="button" data-g="all" aria-pressed="true">${icon('grid')}Все <b class="num">${GCAT[b].reduce((a, c) => a + c[4].length, 0)}</b></button>${GCAT[b].map(([k, t, ic, , L]) => `<button type="button" data-g="${k}" aria-pressed="false">${icon(ic)}${t} <b class="num">${L.length}</b></button>`).join('')}<button type="button" data-g="rn" aria-pressed="false">${icon('eye')}Рендеры</button>${m.pano ? `<button type="button" data-g="pn" aria-pressed="false">${icon('cube')}360°</button>` : ''}</div></div>
        <div class="gal gall on" data-gp="all">${GCAT[b].map(([k, t, ic, d, L], ci) => `<div class="gc"><div class="gc-h"><span class="gc-n num">0${ci + 1}</span><h3>${icon(ic)}${t}</h3><p>${d}</p><button type="button" class="lnk" data-v="${k}:0" data-icon="arrow">Смотреть ${L.length} фото</button></div><div class="gc-g">${gcatGrid(b, L, k)}</div></div>`).join('')}</div>
        ${GCAT[b].map(([k, t, , , L]) => `<div class="gal" data-gp="${k}">${gcatGrid(b, L, k, 99)}</div>`).join('')}
        <div class="gal rn" data-gp="rn"><button type="button" class="gi w2 h2" data-v="rn:0"><img src="${PHOTO[b]}" alt="" loading="lazy"><span class="gi-l">Визуализация проекта</span></button><button type="button" class="gi" data-v="rn:1"><img src="${z.night}" alt="" loading="lazy"><span class="gi-l">Вечером</span></button><div class="gi gi-more">${icon('info')}<span>Новые рендеры и планы благоустройства публикуем по мере готовности</span></div></div>
        ${m.pano ? panoHTML(m.pano) : ''}</section>
      <section class="zl-sec" id="zLoc"><div class="sec-h"><div><span class="eyebrow"><i class="rm"></i>Локация</span><h2>Всё нужное рядом с домом</h2></div><p>${z.addr} · ${z.area}. Выберите, что важно: ЛРТ, школы, ТРЦ, больницы или парки, и посмотрите, сколько до них ехать.</p></div>
        ${K.nearMap(b, ['lrt', 'edu', 'mall', 'park'])}</section>
      <section class="zl-sec" id="zPromo"><div class="sec-h"><div><span class="eyebrow"><i class="rm"></i>Акции</span><h2>Выгодно в ${SHORT[b]} сейчас</h2></div><div class="zd-pay">${m.pay.map(p => `<a class="tg tg-status" href="mortgage.html#${p === 'inst' ? 'inst' : b === 'eco' ? '7' : 'market'}">${icon(PAYI[p])}${K.PAYN[p]}</a>`).join('')}<a class="tg" href="mortgage.html#full">${icon('key')}Скидки за оплату</a></div></div>
        <div class="zpr">${PROMO(b).map(x => `<a class="pr pr2" href="${x.h}" style="--pc:${x.pc}"><span class="lab">${icon(x.ic)}${x.lab}</span>${x.until ? `<span class="pr-tm num" data-until="${+x.until}" data-tip="Срок акции указан для примера">${icon('clock')}<b></b></span>` : x.left ? `<span class="pr-tm hot num">${icon('bell')}<b>Осталось ${x.left}</b></span>` : ''}<h3>${x.t}</h3><p>${x.p}</p><span class="go">Подробнее${icon('arrow')}</span></a>`).join('')}</div></section>
      <section class="zl-sec" id="zVid"><div class="sec-h"><div><span class="eyebrow"><i class="rm"></i>Видео</span><h2>Видеообзоры и рилсы</h2></div><p>Прогулка по двору и холлам, вид из окон и ход стройки. Видео откроются в YouTube и Instagram.</p></div>
        <div class="vids">${VIDS(b).map(([k, t, img, h], i) => `<a class="vd ${k} ${i ? '' : 'big'}" href="${h}" target="_blank" rel="noopener"><img src="${img}" alt="" loading="lazy"><span class="vd-s">${icon(k === 'yt' ? 'yt' : 'insta')}${k === 'yt' ? 'YouTube' : 'Reels'}</span><span class="vd-p">${icon('play')}</span><b>${t}</b></a>`).join('')}</div></section>`;
  }
  function mountLand(root) {
    root.querySelectorAll('#zPromo, a[href="#zPromo"]').forEach(el => el.remove()); // неподтверждённые акции (CLAUDE.md)
    root.querySelectorAll('#zVid, a[href="#zVid"], a[href="#zBuild"]').forEach(el => el.remove()); // 27.11.2026: за «видео» нет настоящих роликов, за «стройкой» — настоящих фото; вернуть, когда появятся
    K.mountNear(root);
    mountPano(root, META[cur].pano);
    // таймеры акций
    const tick = () => $$('[data-until]', root).forEach(el => { const d = Math.max(0, +el.dataset.until - Date.now()), D = Math.floor(d / 864e5), p2 = n => String(n).padStart(2, '0'); $('b', el).textContent = `${D ? D + ' д ' : ''}${p2(Math.floor(d / 36e5) % 24)}:${p2(Math.floor(d / 6e4) % 60)}:${p2(Math.floor(d / 1e3) % 60)}`; });
    tick(); clearInterval(window._zt); window._zt = setInterval(tick, 1000);
    // галерея: вкладки и просмотр на весь экран
    const gt = $('.gtabs', root);
    gt.onclick = e => { const x = e.target.closest('[data-g]'); if (!x) return; $$('[data-g]', gt).forEach(y => y.setAttribute('aria-pressed', y === x)); $$('[data-gp]', root).forEach(p => p.classList.toggle('on', p.dataset.gp === x.dataset.g)); S_.layout && S_.layout(); };
    // навигация по разделам: подсветка текущего
    const nav = $('#zdNav', root), ids = $$('[data-to]', nav).map(a => a.dataset.to);
    /* телефон: кнопка с названием текущего раздела открывает список разделов (27.11.2026) */
    { const nm = $('.nv-menu', nav), cur = $('.nv-cur', nav);
      if (nm && cur) {
        const close = () => { nav.classList.remove('open'); nm.setAttribute('aria-expanded', 'false'); };
        const sync = () => { const on = $('a.on', nav); if (on && cur.textContent !== on.textContent) cur.textContent = on.textContent; };
        new MutationObserver(sync).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] }); sync();
        nm.addEventListener('click', e => { e.stopPropagation(); const o = nav.classList.toggle('open'); nm.setAttribute('aria-expanded', o); });
        nav.addEventListener('click', e => { if (e.target.closest('[data-to]')) close(); });
        document.addEventListener('click', e => { if (!nav.contains(e.target)) close(); });
      } }
    nav.onclick = e => { const a = e.target.closest('[data-to],[data-to-b]'); if (!a) return; e.preventDefault(); const t = document.getElementById(a.dataset.to || 'zBuild'); if (t) scrollTo({ top: t.getBoundingClientRect().top + scrollY - 96, behavior: 'smooth' }); };
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { $$('[data-to]', nav).forEach(a => a.classList.toggle('on', a.dataset.to === en.target.id)); const on = $('.on', nav); on && nav.scrollTo({ left: on.offsetLeft - 20, behavior: 'smooth' }); } }), { rootMargin: '-40% 0px -55% 0px' });
    ids.forEach(id => { const s = document.getElementById(id); s && io.observe(s); });
    const first = document.getElementById(ids[0]); window.removeEventListener('scroll', window._zs || (() => {})); window._zs = () => { if (first.getBoundingClientRect().top > innerHeight * .45) $$('[data-to]', nav).forEach((a, i) => a.classList.toggle('on', !i)); }; window.addEventListener('scroll', window._zs, { passive: true });
    // появление блоков при прокрутке
    const rv = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); rv.unobserve(en.target); } }), { threshold: .2 });
    $$('.us, .un, .vd', root).forEach(x => rv.observe(x));
  }
  // просмотрщик: разделы, лента миниатюр, приближение, слайд-шоу, свайп
  const PAUSE = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
  function viewer(b, cat, idx) {
    const L = galItems(b), cats = [...new Map(L.map(x => [x.cat, x.ct])).entries()];
    let i = Math.max(0, L.findIndex(x => x.cat === cat) + idx), zoom = false, play = null;
    const box = document.createElement('div'); box.className = 'pv'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Просмотр фото ' + SHORT[b]);
    box.innerHTML = `<div class="p3-top"><b class="p3-t">${SHORT[b]}</b><div class="p3-tabs">${cats.map(([k, t]) => `<button type="button" data-c="${k}">${t} <span class="num">${L.filter(x => x.cat === k).length}</span></button>`).join('')}</div>
      <span class="p3-c num"></span><button class="ico pv-pl" aria-label="Слайд-шоу" data-tip="Слайд-шоу">${icon('play')}</button><button class="ico pv-z" aria-label="Приблизить" data-tip="Приблизить">${icon('search')}</button><button class="kb pri sm pv-go" data-visit>${icon('cal')}Посмотреть вживую</button><button class="ico pv-x" aria-label="Закрыть">${icon('close')}</button></div>
      <div class="p3-st"><div class="p3-im"><img alt=""></div><button class="ico pv-p" aria-label="Назад">${icon('back')}</button><button class="ico pv-n" aria-label="Дальше">${icon('arrow')}</button>
        <div class="p3-cap"><span class="p3-cat"></span><b></b></div><i class="p3-bar"></i></div>
      <div class="p3-strip">${L.map((x, k) => `<button type="button" data-k="${k}" class="${k && x.cat !== L[k - 1].cat ? 'gap' : ''}" aria-label="${x.cap}"><img src="${x.src}" alt="" loading="lazy"></button>`).join('')}</div>`;
    const im = $('.pv-im img', box), wrap = $('.pv-im', box), strip = $('.pv-strip', box);
    const setZoom = (z, ev) => { zoom = z; box.classList.toggle('zoom', z); if (z && ev) pan(ev); if (!z) im.style.transformOrigin = '50% 50%'; };
    const pan = ev => { const r = wrap.getBoundingClientRect(); im.style.transformOrigin = `${((ev.clientX - r.left) / r.width) * 100}% ${((ev.clientY - r.top) / r.height) * 100}%`; };
    const show = (dir = 0) => { const x = L[i]; setZoom(false); im.classList.remove('in'); im.style.setProperty('--dx', dir * 40 + 'px'); void im.offsetWidth; im.src = x.src; im.classList.add('in');
      $('.pv-cap b', box).textContent = x.cap; $('.pv-cat', box).textContent = x.ct; $('.pv-c', box).textContent = `${i + 1} / ${L.length}`;
      $$('.pv-tabs button', box).forEach(t => t.setAttribute('aria-pressed', t.dataset.c === x.cat));
      $$('.pv-strip button', box).forEach((t, k) => t.classList.toggle('on', k === i)); const on = $('.pv-strip .on', box); on && strip.scrollTo({ left: on.offsetLeft - strip.clientWidth / 2 + on.offsetWidth / 2, behavior: 'smooth' });
      [L[(i + 1) % L.length], L[(i - 1 + L.length) % L.length]].forEach(n => { const p = new Image(); p.src = n.src; }); if (play) restartBar(); };
    const go = d => { i = (i + d + L.length) % L.length; show(d); };
    const restartBar = () => { const bar = $('.pv-bar', box); bar.classList.remove('run'); void bar.offsetWidth; bar.classList.add('run'); };
    const toggle = on => { clearInterval(play); play = on ? setInterval(() => go(1), 4000) : null; box.classList.toggle('playing', !!play); $('.pv-pl', box).innerHTML = play ? PAUSE : icon('play'); if (play) restartBar(); };
    const close = () => { toggle(false); box.classList.add('out'); setTimeout(() => box.remove(), 250); document.removeEventListener('keydown', key); document.documentElement.style.overflow = ''; };
    const key = ev => { if (ev.key === 'Escape') { zoom ? setZoom(false) : close(); } else if (ev.key === 'ArrowRight') go(1); else if (ev.key === 'ArrowLeft') go(-1); else if (ev.key === ' ') { ev.preventDefault(); toggle(!play); } };
    box.onclick = ev => { const t = ev.target;
      if (t.closest('.pv-n')) go(1); else if (t.closest('.pv-p')) go(-1); else if (t.closest('.pv-x')) close(); else if (t.closest('.pv-pl')) toggle(!play);
      else if (t.closest('.pv-z')) setZoom(!zoom); else if (t.closest('[data-k]')) { toggle(false); const k = +t.closest('[data-k]').dataset.k; const d = k > i ? 1 : -1; i = k; show(d); }
      else if (t.closest('[data-c]')) { toggle(false); i = L.findIndex(x => x.cat === t.closest('[data-c]').dataset.c); show(1); }
      else if (t.closest('.p3-go')) close();
      else if (t === im) { toggle(false); setZoom(!zoom, ev); } else if (t.classList.contains('pv-st')) close(); };
    wrap.onmousemove = ev => { if (zoom) pan(ev); };
    let sx = null; wrap.ontouchstart = ev => { sx = ev.touches[0].clientX; }; wrap.ontouchend = ev => { if (sx === null || zoom) return; const dx = ev.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); sx = null; };
    document.addEventListener('keydown', key); document.body.append(box); document.documentElement.style.overflow = 'hidden'; show();
  }
  document.addEventListener('click', e => { const g = e.target.closest('[data-v]'); if (!g || !g.closest('#zd')) return; const [c, k] = g.dataset.v.split(':'); viewer(cur, c, +k); });
  /* «Шторка» — первый экран ЖК на телефоне (28.11.2026): фото листаются пальцем, снизу лист в цвет бренда.
     Цена в разметке остаётся одной фразой «от 20,3 млн ₸» — её целиком переводит i18n («20,3 млн ₸ бастап»).
     Крупный вид (цифры большие, остальное мелко) собирается из этой же фразы, поэтому при смене языка ничего не слетает.
     Название и цена сами ужимаются по ширине экрана и длине текста. */
  let sheetObs = null;
  const fitLine = (el, min) => { // уменьшает шрифт, пока строка не поместится; ниже min — разрешает перенос
    if (!el) return; el.style.fontSize = ''; el.style.whiteSpace = 'nowrap';
    const box = el.parentElement.clientWidth, w = el.scrollWidth; if (!box || w <= box) return;
    const k = box / w * .995; if (k >= min) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * k) + 'px'; else el.style.whiteSpace = '';
  };
  // ряд фактов на телефоне: все значения одним размером и в одну строку; длинное казахское «2027 ж. 3-тоқсан» уменьшает шрифт всему ряду (не ниже 14 px)
  const fitFacts = () => {
    const bs = $$('#zd .zd-facts b'); bs.forEach(e => { e.style.fontSize = ''; e.style.whiteSpace = ''; }); if (!isPhone() || !bs.length) return;
    bs.forEach(e => { e.style.whiteSpace = 'nowrap'; });
    const base = parseFloat(getComputedStyle(bs[0]).fontSize), k = Math.min(1, ...bs.map(e => e.parentElement.clientWidth / Math.max(1, e.scrollWidth)));
    if (k < 1) { const f = Math.max(14, Math.floor(base * k * 10) / 10); bs.forEach(e => { e.style.fontSize = f + 'px'; }); bs.forEach(e => { if (e.scrollWidth > e.parentElement.clientWidth + 1) e.style.whiteSpace = ''; }); }
  };
  // адрес с ориентиром всегда в одну строку (слова владелицы 28.11.2026): сначала уменьшается шрифт (до 12 px), потом прячется значок
  const fitAddr = () => {
    const p = $('#zd .zd-h .fx-addr'); if (!p) return; p.style.fontSize = ''; p.classList.remove('fx-noicon'); if (!isPhone()) return;
    const t = p.querySelector('span'); if (!t) return; const over = () => t.scrollWidth > t.clientWidth; // строго: даже доля пикселя даёт многоточие
    const shrink = () => { for (let f = parseFloat(getComputedStyle(p).fontSize); over() && f > 12; ) { f = Math.max(12, Math.floor((f - .3) * 10) / 10); p.style.fontSize = f + 'px'; } };
    shrink(); if (over()) { p.classList.add('fx-noicon'); p.style.fontSize = ''; shrink(); }
  };
  // Подгонка запускается только когда изменилась ширина или текст листа (30.11.2026). Раньше она шла при любой смене высоты страницы —
  // при каждой подгруженной картинке, — а высота фото зависела от панели браузера: на iPhone панель прячется при прокрутке,
  // фото меняло высоту, и всё ниже прыгало. Теперь высота экрана берётся «малая» (100svh), она от панели не зависит.
  let sheetKey = '', svhBox = null;
  const smallVH = () => { if (!svhBox) { svhBox = document.createElement('div'); svhBox.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none'; document.body.append(svhBox); } return svhBox.offsetHeight || innerHeight; };
  const fitSheet = force => {
    const zd = $('#zd'); if (!zd) return;
    const key = zd.clientWidth + '|' + document.documentElement.lang + '|' + ($('#zd .zd-from b') || {}).textContent + '|' + ($('#zd .zd-name') || {}).textContent;
    if (force !== true && key === sheetKey) return; sheetKey = key;
    const g = $('#zd .zd-gal'), h = $('#zd .zd-h'), nav = $('#zdNav'); if (g) g.style.height = ''; if (h) h.classList.remove('zd-tight');
    fitFacts();
    if (!isPhone() || !g || !h || !nav) { fitAddr(); return; }
    const lines = () => { fitLine($('#zd .zd-name'), .84); fitLine($('#zd .zd-from .zp'), 0); fitAddr(); };
    // лист с кнопками всегда целиком над закреплённой полосой: сначала становится ниже фото, на совсем коротком экране лист сжимается
    const over = () => h.getBoundingClientRect().bottom + scrollY - (smallVH() - nav.offsetHeight);
    // фото занимает всё, что осталось над листом: первый экран заполнен ровно до нижней полосы (не ниже 130 и не выше 520 px)
    const trim = () => { g.style.height = ''; g.style.height = Math.min(520, Math.max(130, g.clientHeight - over())) + 'px'; };
    lines(); trim();
    if (over() > 1) { h.classList.add('zd-tight'); lines(); trim(); }
  };
  function paintPrice() {
    const src = $('#zd .zd-from b'); if (!src) return;
    let v = $('#zd .zd-from .zp'); if (!v) { v = document.createElement('span'); v.className = 'zp'; v.setAttribute('aria-hidden', 'true'); v.setAttribute('data-noi18n', ''); src.after(v); }
    const t = src.textContent.replace(/\s+/g, ' ').trim(), m = t.match(/^(.*?)\s*(\d+(?:[.,]\d+)?)\s*(.*)$/);
    v.textContent = '';
    const add = (tag, txt) => { if (!txt) return; const e = document.createElement(tag); e.textContent = txt; v.append(e); };
    if (m) { add('span', m[1]); add('em', m[2]); add('span', m[3]); } else add('em', t);
    src.classList.add('zp-src'); fitSheet(true);
  }
  function sheet() {
    const g = $('#zd .zd-gal'), seg = $('#zd .zd-seg'), src = $('#zd .zd-from b');
    if (g && seg) {
      const upd = () => { const k = Math.round(g.scrollLeft / Math.max(1, g.clientWidth)); [...seg.children].forEach((x, j) => x.classList.toggle('on', j === k)); };
      const build = () => { const n = $$('img', g).length; seg.innerHTML = n > 1 ? '<i></i>'.repeat(n) : ''; upd(); };
      g.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
      $$('img', g).forEach(im => im.addEventListener('error', () => { im.remove(); build(); })); // фото не загрузилось — убираем кадр и его полоску
      build();
    }
    if (sheetObs) sheetObs.disconnect();
    if (src) { paintPrice(); sheetObs = new MutationObserver(paintPrice); sheetObs.observe(src, { characterData: true, childList: true, subtree: true }); }
  }
  if (window.ResizeObserver && $('#zd')) new ResizeObserver(() => requestAnimationFrame(() => fitSheet())).observe($('#zd'));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitSheet(true));
  /* «Выберите планировку» (Брусника, Самолёт): мини-подбор прямо на странице ЖК — комнаты и бюджет, живое «Показать N квартир»;
     ниже все планировки, что подходят: большая картинка и строка «площадь · этажи · от … · в ипотеку от …» */
  const pz = { r: 0, bud: 0, k: null };
  const plansOf = b => { const G = new Map(); FL.filter(f => f.b === b).sort((x, y) => x.p - y.p).forEach(f => { const k = K.planKey(f), g = G.get(k); if (g) { g.n++; g.lo = Math.min(g.lo, f.fl); g.hi = Math.max(g.hi, f.fl); } else G.set(k, { k, f, n: 1, lo: f.fl, hi: f.fl }); }); return [...G.values()].sort((x, y) => x.f.r - y.f.r || x.f.a - y.f.a); };
  const budMax = b => Math.ceil(Math.max(...FL.filter(f => f.b === b).map(f => f.p)) / 1e6), budMin = b => Math.ceil(Math.min(...FL.filter(f => f.b === b).map(f => f.p)) / 1e6);
  const pzOk = f => (!pz.r || Math.min(f.r, 4) === pz.r) && f.p <= pz.bud * 1e6;
  function plansHTML(b) {
    if (plansOf(b).length < 3) return ''; // одна-две планировки в продаже — выбирать не из чего, блок не нужен
    pz.r = 0; pz.bud = budMax(b); pz.k = null;
    const rooms = [1, 2, 3, 4].filter(r => FL.some(f => f.b === b && Math.min(f.r, 4) === r));
    return `<div class="zd-sec" id="zPlans"><div class="sec-h"><div><h2>Выберите планировку</h2></div><p>Отметьте комнаты и бюджет: покажем, какие планировки подходят и сколько таких квартир в продаже.</p></div>
      <div class="zpl">
        <div class="zpl-bar">
          <div class="chipset" id="zpR" role="group" aria-label="Комнат">${[[0, 'Все'], ...rooms.map(r => [r, r === 4 ? '4к+' : r + 'к'])].map(([r, t]) => `<button type="button" data-r="${r}" aria-pressed="${!r}">${t}</button>`).join('')}</div>
          <label class="zpl-bud"><span class="zpl-bl"><span>Бюджет</span><b class="num" id="zpBv"></b></span><input type="range" id="zpB" min="${budMin(b)}" max="${budMax(b)}" step="1" value="${budMax(b)}"></label>
          <a class="kb pri" id="zpGo" href="#"></a>
        </div>
        <div class="zpl-main"><figure class="zpl-big" id="zpBig"></figure><div class="zpl-list" id="zpList" role="group" aria-label="Планировки"></div></div>
      </div></div>`;
  }
  function plansPaint(b, keepPick) {
    const root = $('#zPlans'); if (!root) return;
    const n = FL.filter(f => f.b === b && pzOk(f)).length, P = plansOf(b).map(g => ({ ...g, m: FL.filter(f => f.b === b && K.planKey(f) === g.k && pzOk(f)) })).filter(g => g.m.length);
    $('#zpBv').textContent = pz.bud >= budMax(b) ? 'любой' : `до ${pz.bud} млн ₸`;
    const go = $('#zpGo'), q = `flats.html?zk=${b}${pz.r ? '&r=' + pz.r : ''}${pz.bud < budMax(b) ? '&p=0-' + pz.bud : ''}`;
    go.href = R.url(q); go.innerHTML = n ? `${icon('search')}Показать ${n} ${plural(n, 'квартиру', 'квартиры', 'квартир')}` : 'Ничего не найдено'; go.classList.toggle('off', !n); go.setAttribute('aria-disabled', !n);
    $$('#zpR [data-r]').forEach(x => { const r = +x.dataset.r, c = FL.filter(f => f.b === b && (!r || Math.min(f.r, 4) === r) && f.p <= pz.bud * 1e6).length; x.setAttribute('aria-pressed', r === pz.r); x.disabled = !c && r !== pz.r; });
    if (!P.length) { $('#zpBig').innerHTML = `<div class="zpl-empty">${icon('info')}<p>Под этот бюджет планировок нет. Увеличьте бюджет или выберите другие комнаты.</p><button type="button" class="kb" data-zp-reset>Сбросить</button></div>`; $('#zpList').innerHTML = ''; return; }
    if (!keepPick || !P.some(g => g.k === pz.k)) pz.k = P[0].k;
    $('#zpList').innerHTML = P.map(g => `<button type="button" class="zpl-t" data-k="${g.k}" aria-pressed="${g.k === pz.k}"><img src="${g.f.pl}" alt="" loading="lazy"><b class="num">${area(g.f.a)} м²</b><span class="num">от ${mln(g.m[0].p)} ₸</span></button>`).join('');
    const g = P.find(x => x.k === pz.k), f = g.m[0], lo = Math.min(...g.m.map(x => x.fl)), hi = Math.max(...g.m.map(x => x.fl));
    $('#zpBig').innerHTML = `<div class="zpl-img"><img src="${f.pl}" alt="Планировка ${roomsWord(f.r)}, ${area(f.a)} м²"></div>
      <figcaption><b>${roomsWord(f.r)}, ${area(f.a)} м²</b><span class="zpl-f"><span>${lo === hi ? lo + ' этаж' : `этажи ${lo}–${hi}`}</span><span class="num">от ${mln(f.p)} ₸</span><span class="num">Ипотека · ${fmt(monthly(f.p, f.b))} ₸ в месяц</span>${g.m.length > 1 ? `<span class="num">${kv(g.m.length)}</span>` : ''}</span>
      <a class="kb" href="${R.url('flat.html#flat-' + f.id)}">${icon('home')}Открыть квартиру</a></figcaption>`;
  }
  function plansBind(b) {
    const root = $('#zPlans'); if (!root) return;
    $('#zpR').onclick = e => { const x = e.target.closest('[data-r]'); if (!x || x.disabled) return; pz.r = +x.dataset.r; plansPaint(b); };
    $('#zpB').oninput = e => { pz.bud = +e.target.value; plansPaint(b, true); };
    $('#zpList').onclick = e => { const x = e.target.closest('[data-k]'); if (!x) return; pz.k = x.dataset.k; plansPaint(b, true); };
    root.addEventListener('click', e => { if (e.target.closest('[data-zp-reset]')) { pz.r = 0; pz.bud = budMax(b); $('#zpB').value = pz.bud; plansPaint(b); } if (e.target.closest('#zpGo.off')) e.preventDefault(); });
    plansPaint(b);
  }
  /* шахматка: переходы к подъездам с числом квартир в продаже */
  const entsHTML = b => { const G = [...new Set(FL.filter(f => f.b === b).map(f => f.q + '-' + f.e))].sort((x, y) => x.localeCompare(y, 'ru', { numeric: true })); return G.length > 1 ? `<div class="zents" id="zEnts">${G.map(g => { const [q, e] = g.split('-').map(Number), n = FL.filter(f => f.b === b && f.q === q && f.e === e).length; return `<button type="button" data-ent="${g}">${META[b].queues ? q + ' очередь · ' : ''}Подъезд ${e}<small class="num">${n}</small></button>`; }).join('')}</div>` : ''; };
  /* что есть в проекте (числа из data.js) и офис продаж (адрес, часы и телефон — те же, что на странице контактов) */
  const itemsOf = (k, b) => ((window.BQ.items || {})[k] || []).filter(x => x.b === b);
  const sellShown = b => 1 + (itemsOf('parking', b).length ? 1 : 0) + (itemsOf('store', b).length ? 1 : 0) >= 2;
  function sellHTML(b) {
    const s = ST[b], P = itemsOf('parking', b), S = itemsOf('store', b), mn = loP;
    const rows = [
      [kv(s.n), `от ${mln(s.min)} ₸`, `flats.html#zk-${b}`, 'Подобрать', s.n],
      P.length && [`${P.length} ${plural(P.length, 'машиноместо', 'машиноместа', 'машиномест')}`, `от ${prFrom(mn(P))}`, `extra.html?zk=${b}#parking`, 'Выбрать', P.length],
      S.length && [`${S.length} ${plural(S.length, 'кладовая', 'кладовые', 'кладовых')}`, `от ${prFrom(mn(S))}`, `extra.html?zk=${b}#store`, 'Выбрать', S.length]].filter(Boolean);
    const map = `https://2gis.kz/astana/search/${encodeURIComponent('Мәңгілік Ел 54')}`;
    const one = rows.length < 2; // одна строка — карточку «В продаже» не показываем (она повторяет факт выше), офис — на всю ширину
    return `<div class="zd-sell${one ? ' one' : ''}">${one ? '' : `<section class="zbuy" aria-label="В продаже"><div class="zbuy-h"><h3>В продаже</h3><span>${SHORT[b]}</span></div>
        <div class="zbuy-l">${rows.map(([t, pr, h, go]) => `<a class="zbuy-r" href="${h}"><span class="zbuy-t">${t.replace(/^(\d+)(.*)$/, '<b class="num">$1</b><span>$2</span>')}</span><em class="num">${pr}</em><span class="zbuy-go">${go}${icon('arrow')}</span></a>`).join('')}<div class="zbuy-r zbuy-s"><span class="zbuy-t"><span>Срок сдачи</span></span><em>${K.status(b).k === 'done' ? 'Дом построен' : K.status(b).t.replace('Сдача: ', '')}</em></div></div></section>`}
      <section class="zoff" aria-label="Офис продаж"><div class="zbuy-h"><h3>Офис продаж</h3></div>
        <dl class="zoff-l"><div>${icon('pin')}<dt>Адрес</dt><dd><a href="${map}" target="_blank" rel="noopener">пр-т Мәңгілік Ел, 54, НП&nbsp;9</a></dd></div>
          <div>${icon('clock')}<dt>Часы</dt><dd class="zoff-h">Пн–Сб 10:00–20:00, Вс 11:00–16:00</dd></div>
          <div>${icon('phone')}<dt>Телефон</dt><dd><a class="num" href="tel:+77008000016">+7 700 800 00 16</a></dd></div>
          <div>${icon('route')}<dt>Как добраться</dt><dd><a href="${map}" target="_blank" rel="noopener">Построить маршрут</a></dd></div></dl>
        <div class="zoff-a"><button class="kb" data-visit>${icon('cal')}Записаться на показ</button><button class="kb" data-call>${icon('phone')}Заказать звонок</button></div></section></div>
      ${K.aiStrip('zk', { zk: b })}`;
  }
  function select(b) {
    if (!ZK[b]) return; cur = b; const z = ZK[b], m = META[b], s = ST[b], st = K.status(b);
    document.title = SHORT[b] + ' · Baqyt'; $('#crumbN').textContent = SHORT[b];
    $('#zOther').innerHTML = ORDER.filter(x => x !== b).map(x => `<a class="zo" href="${PG(x)}"><img src="${PHOTO[x]}" alt="" loading="lazy"><span><b>${SHORT[x]}</b><small class="num">${kv(ST[x].n)} · от ${mln(ST[x].min)} ₸</small></span>${icon('arrow')}</a>`).join('');
    if (window.BQV) window.BQV(b);
    const facts = [['star', 'Класс', m.cls], [st.k === 'done' ? 'key' : 'clock', 'Срок', st.t.replace('Сдача: ', '')], ['building', 'Этажей', m.floors + (m.queues ? ', две очереди' : '')], ['door', 'Подъездов', z.ents.length], ['ceil', 'Потолки', m.ceil || 'уточняется'], ['home', 'В продаже', kv(s.n)]].filter(x => !(x[1] === 'В продаже' && sellShown(b))); // карточка «В продаже» ниже уже называет число квартир
    const cheap = [1, 2, 3, 4].map(r => FL.filter(f => f.b === b && Math.min(f.r, 4) === r).sort((x, y) => x.p - y.p)[0]).filter(Boolean);
    $('#zd').innerHTML = `
      <div class="zd-h" data-overlap-ok="zd-gal"><div><h1 class="zd-name">${SHORT[b]}</h1><p class="fx-addr">${icon('pin')}<span>${z.addr}<span class="zd-area"> · ${z.area}</span></span></p></div>
        <div class="zd-cta"><div class="zd-from num"><b>от ${mln(s.min)} ₸</b></div><a class="kb pri" href="flats.html#zk-${b}">${icon('search')}${kv(s.n)}</a>${m.pano ? `<button type="button" class="kb" data-pv-open>${icon('cube')}360°</button>` : ''}</div></div>
      <div class="zd-gal"><img src="${PHOTO[b]}" alt="${z.name}" data-roof="44" data-roof-m="26">${z.gallery.map(g => `<img src="${g}" alt="" loading="lazy">`).join('')}</div><div class="zd-seg" aria-hidden="true"></div>
      <div class="zd-facts f${facts.length}">${facts.map(([i, l, v]) => `<div>${icon(i)}<span>${l}</span><b>${v}</b></div>`).join('')}</div>
${sellHTML(b)}
${landHTML(b)}
      <!-- ход строительства (проценты, «фото со стройки») скрыт 27.11.2026: настоящих фото и данных о готовности нет. Вернуть: buildHTML(b) -->
      <div class="zd-sec zd-docs" id="zDocs"><div class="zdoc"><div><h3>Документы проекта</h3><p>${z.dev ? `Застройщик — ${z.dev}. ` : ''}Разрешение на строительство, проектную декларацию и образец договора покажем в офисе продаж.</p></div><button class="kb" data-call>${icon('phone')}Запросить документы</button></div></div>
${plansHTML(b)}
      <div class="zd-sec" id="zchess"><div class="sec-h"><div><h2>Все квартиры по этажам</h2></div><p>Выберите этаж и окна, которые нравятся: у каждой квартиры есть планировка, цена и расчёт платежа.</p></div>${entsHTML(b)}
        <div class="chs-top"><div class="chipset" id="zR">${[[0, 'Все'], [1, '1к'], [2, '2к'], [3, '3к'], [4, '4к+']].map(([r, t]) => `<button aria-pressed="${r === chs.r}" data-r="${r}">${t}</button>`).join('')}</div>
          <div class="chs-leg"><span><i style="background:#EFE7FF"></i>1к</span><span><i style="background:#DCCBFF"></i>2к</span><span><i style="background:#C2A6FA"></i>3к</span><span><i style="background:#A27EF0"></i>4к+</span><span><i style="background:repeating-linear-gradient(135deg,var(--line) 0 3px,transparent 3px 6px)"></i>продана</span></div></div>
        <div class="chs-wrap" id="zChess">${K.chess(b, chs.r)}</div></div>
      ${UNDER(b).length ? `<div class="zd-sec" id="zUnder"><div class="sec-h"><div><h2>Ещё в продаже в этом ЖК</h2></div></div>
        <div class="under${UNDER(b).length === 1 ? ' one' : ''}">${UNDER(b).map(([i, t, d, img, pr, h, go]) => `<a class="un" href="${h}"><img src="${img}" alt="" loading="lazy"><span class="un-i">${icon(i)}</span><div><b>${t}</b><p>${d}</p><span class="un-f"><em class="num">${pr}</em><span>${go}${icon('arrow')}</span></span></div></a>`).join('')}</div></div>` : ''}
      <div class="zd-sec" id="zCheap"><div class="sec-h"><div><h2>Самые доступные по комнатности</h2></div><a class="kb" href="flats.html#zk-${b}">${icon('arrow')}${s.n === 1 ? '' : 'Все '}${kv(s.n)}</a></div><div class="grid" id="zFlats">${cheap.map((f, i) => S_.card(f, i)).join('')}</div></div>`;
    $('#zR').onclick = e => { const x = e.target.closest('[data-r]'); if (!x) return; chs.r = +x.dataset.r; $$('#zR button').forEach(y => y.setAttribute('aria-pressed', +y.dataset.r === chs.r)); $('#zChess').innerHTML = K.chess(cur, chs.r); };
    mountLand($('#zd'));
    { const ob = $('[data-pv-open]', $('#zd')); if (ob) ob.onclick = () => pvOpen && pvOpen();
      if (pvOpen && /[?&]pano=1/.test(location.search)) setTimeout(pvOpen, 400); }
    plansBind(b); if (!$('#zPlans')) { const a = $('#zdNav [data-to="zPlans"]'); if (a) a.remove(); } if (!$('#zUnder')) { const a = $('#zdNav [data-to="zUnder"]'); if (a) a.remove(); }
    { const z = $('#zEnts'); if (z) z.onclick = e => { const x = e.target.closest('[data-ent]'); if (!x) return; const t = $(`#zChess .kch-e[data-ent="${x.dataset.ent}"]`); if (!t) return; const w = $('#zChess .kch'); w.scrollTo({ left: t.offsetLeft - 8, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); t.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); }; }
    sheet();
    { const zc = $('#zCheap'), nav = $('#zdNav'), zp = $('#zPlans'); if (zc && nav) { nav.after(zc); if (zp) zc.after(zp); } } // главный товар — сразу после шапки (27.11.2026)
    requestAnimationFrame(() => S_.layout());
  }
  S_.bindChess($('#zd'));
  S_.bindGrid($('#zd'));
  select(ZK[R.hash()] ? R.hash() : 'life');

  S_.setRoute(h => { if (ZK[h]) { select(h); scrollTo(0, 0); return true; } return false; });
  }
  S_.start(!!ZK[R.hash()]);
})();
