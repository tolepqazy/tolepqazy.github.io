/* Каталог: вкладки квартиры / паркинг / кладовые / коммерция; сбоку квиз или фильтр; карточки или шахматка */
(() => {
  const { ZK, monthly, fmt, mln, area, roomsWord, plural, R } = window.BQX;
  const K = window.BQK, { icon, ORDER, SHORT, ST, META, kv } = K;
  const S_ = window.BQS, { $, $$, toast, go, ss, isPhone, DEAL } = S_;
  const FL = window.BQ.flats, EX = window.BQ.extra;
  const byId = S_.byId;

  /* вкладки */
  const TABS = [['flats', 'Квартиры', 'home', FL.length], ['parking', 'Паркинг', 'car', EX['Parking place'].n], ['store', 'Кладовые', 'box', EX.Storeroom.n], ['commerce', 'Коммерция', 'shop', null]];
  $('#fMeta').innerHTML = `<div><b class="num">${FL.length}</b>квартир</div><div><b class="num">${EX['Parking place'].n}</b>машиномест</div><div><b class="num">${EX.Storeroom.n}</b>кладовых</div>`;
  $('#ftabs').innerHTML = TABS.map(([k, t, i, n]) => `<button role="tab" data-tab="${k}" aria-selected="${k === 'flats'}">${icon(i)}${t}${n ? ` <small class="num">${n}</small>` : ''}</button>`).join('');
  const mounted = {};
  function tab(k) {
    $$('#ftabs [data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === k));
    $$('.fpane').forEach(p => p.hidden = p.dataset.pane !== k);
    $('#ftabs').hidden = k === 'flats'; // в каталоге квартир вкладки «Паркинг / Кладовые / Коммерция» не показываем: они есть в меню «Помещения» (27.11.2026)
    if (k !== 'flats' && !mounted[k]) mounted[k] = window.BQE.mount($(`.xm[data-x="${k}"]`), k, { more: `extra.html#${k}`, moreT: 'Подробнее о разделе' });
    S_.layout(); placeSegs();
  }
  $('#ftabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { tab(b.dataset.tab); try { history.replaceState(null, '', location.pathname + (b.dataset.tab === 'flats' ? '' : '#tab-' + b.dataset.tab)); } catch (x) {} } };

  /* фильтр */
  const PR = [Math.floor(Math.min(...FL.map(f => f.p)) / 1e6), Math.ceil(Math.max(...FL.map(f => f.p)) / 1e6)];
  const MR = [Math.floor(Math.min(...FL.map(f => monthly(f.p, f.b))) / 1000), Math.ceil(Math.max(...FL.map(f => monthly(f.p, f.b))) / 1000)];
  const AR = [Math.floor(Math.min(...FL.map(f => f.a))), Math.ceil(Math.max(...FL.map(f => f.a)))];
  const FLR = [1, Math.max(...FL.map(f => f.fl))];
  const M2R = [Math.floor(Math.min(...FL.map(f => f.m2)) / 1000), Math.ceil(Math.max(...FL.map(f => f.m2)) / 1000)]; // цена за м², тыс ₸ (BI, 06.12.2026)
  const st = { zk: 'all', rooms: new Set(), pmode: 'price', price: [...PR], month: [...MR], area: [...AR], floor: [...FLR], m2: [...M2R], notFirst: false, notLast: false, ready: 'any', pay: 'any', near: new Set(), has: new Set(), due: new Set(), ent: new Set(), sort: 'mix', limit: 12, ai: null, deal: false };
  /* скрытые квартиры (меню «•••» → «Скрыть»): только в этом браузере, строка «Скрыто N · Вернуть» над выдачей */
  let hid = new Set(K.hidGet());
  const hideFlat = (id, on) => { on ? hid.add(id) : hid.delete(id); K.hidSet([...hid]); toast(on ? 'Квартира скрыта из выдачи' : 'Квартира снова в выдаче'); render(); };
  const HAS = { face: [/face/i, 'Face ID', 'face'], ceil: [/потол/i, 'Потолки 3 м', 'ceil'], yard: [/двор/i, 'Закрытый двор', 'tree'], park: [/паркинг/i, 'Паркинг', 'car'], kids: [/детск|кино/i, 'Кинорум и детская', 'kid'] };
  const NEAR = [['lrt', 'ЛРТ', 'route'], ['mall', 'ТРЦ', 'mall'], ['edu', 'Образование', 'school'], ['med', 'Медицина', 'shield'], ['park', 'Парк', 'tree'], ['mosque', 'Мечеть', 'mosque']];
  const hasB = (b, k) => ZK[b].benefits.some(x => HAS[k][0].test(x));
  /* сколько вариантов помещается рядом кнопок («Все» + три ЖК). Если ЖК станет больше — тот же выбор показывается выпадающим списком */
  const SEG_MAX = 4;
  function seg(el, opts, key) {
    if (opts.length > SEG_MAX) {
      el.classList.remove('seg'); el.classList.add('segsel-w');
      el.innerHTML = `<select class="sort segsel" aria-label="Выбор">${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>`;
      el.firstChild.value = st[key]; el.addEventListener('change', e => { st[key] = e.target.value; if (key === 'zk') { st.ent.clear(); entDraw(); } apply(); }); return;
    }
    el.innerHTML = '<span class="thumb"></span>' + opts.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${st[key] === v}">${t}</button>`).join('');
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st[key] = b.dataset.v; if (key === 'zk') { st.ent.clear(); entDraw(); } syncSeg(el, key); apply(); });
  }
  function syncSeg(el, key) { const sel = $('select.segsel', el); if (sel) { sel.value = st[key]; return; } $$('button', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === st[key])); placeThumb(el); }
  function placeThumb(el) { const b = $('[aria-pressed="true"]', el), t = $('.thumb', el); if (!b || !t || !b.offsetWidth) return; t.style.left = b.offsetLeft + 'px'; t.style.width = b.offsetWidth + 'px'; if (el.scrollWidth > el.clientWidth + 1) el.scrollTo({ left: b.offsetLeft - (el.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); }
  const placeSegs = () => $$('.seg').forEach(placeThumb);
  seg($('#fZk'), [['all', 'Все'], ...ORDER.map(b => [b, SHORT[b].replace('Alatau ', '')])], 'zk');
  /* срок сдачи кварталами из META (Брусника, BI): «Дом сдан», «2 кв. 2027», «3 кв. 2027» — можно несколько */
  const DUE = [...new Map(ORDER.map(b => K.due(b)).map(d => [d.k, d])).values()].sort((a, b) => a.o - b.o);
  $('#fDue').innerHTML = DUE.map(d => `<button type="button" data-k="${d.k}" aria-pressed="false">${icon(d.k === 'done' ? 'key' : 'clock')}${d.t}</button>`).join('');
  $('#fDue').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const k = b.dataset.k; st.due.has(k) ? st.due.delete(k) : st.due.add(k); syncAll(); apply(); });
  /* подъезд — только внутри одного ЖК: номера подъездов из Макро */
  const ENTS = b => [...new Set(FL.filter(f => f.b === b).map(f => f.e))].sort((x, y) => x - y);
  function entDraw() {
    const el = $('#fEnt');
    el.innerHTML = st.zk === 'all' ? `<p class="f-hint">${icon('info')}Сначала выберите жилой комплекс</p>` : ENTS(st.zk).map(e => `<button type="button" class="num" data-e="${e}" aria-pressed="${st.ent.has(e)}">${e}</button>`).join('');
  }
  $('#fEnt').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (!b || b.disabled) return; const k = +b.dataset.e; st.ent.has(k) ? st.ent.delete(k) : st.ent.add(k); syncAll(); apply(); });
  entDraw();
  seg($('#fPay'), [['any', 'Любой'], ['mort', 'Ипотека'], ['inst', 'Рассрочка']], 'pay');
  $('#fRooms').innerHTML = [1, 2, 3, 4].map(r => `<button type="button" data-r="${r}" aria-pressed="false">${r === 4 ? '4+' : r}</button>`).join('');
  $('#fRooms').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const r = +b.dataset.r; st.rooms.has(r) ? st.rooms.delete(r) : st.rooms.add(r); syncAll(); apply(); });
  const chipset = (el, items, set) => { el.innerHTML = items.map(([k, t, i]) => `<button type="button" data-k="${k}" aria-pressed="false">${icon(i)}${t}</button>`).join(''); el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; if (set === 'floorX') st[k] = !st[k]; else st[set].has(k) ? st[set].delete(k) : st[set].add(k); syncAll(); apply(); }); };
  chipset($('#fNear'), NEAR, 'near');
  chipset($('#fHas'), Object.entries(HAS).map(([k, v]) => [k, v[1], v[2]]), 'has');
  chipset($('#fFloorX'), [['notFirst', 'Не первый', 'stairs'], ['notLast', 'Не последний', 'stairs']], 'floorX');
  /* ползунок от–до. Границы сужаются по оставшейся выдаче (Брусника: «площадь 21,9–80,7»): el.lim([от, до]) ставит края;
     ручка у края = «без ограничения», поэтому, когда другие фильтры снимут, ползунок снова раскроется на весь диапазон (06.12.2026) */
  function dual(el, key, G, step, out, fm) {
    let L = [...G];
    el.innerHTML = `<div class="track"><div class="fill"></div></div><input type="range" min="${G[0]}" max="${G[1]}" step="${step}" value="${G[0]}" aria-label="от"><input type="range" min="${G[0]}" max="${G[1]}" step="${step}" value="${G[1]}" aria-label="до">`;
    const [a, b] = $$('input', el), fill = $('.fill', el);
    // подпись — то же, что чип над выдачей: «от …», «до …», «… – …» или «любая» (аудит 06.12.2026: ползунок писал «любая» при чипе «до 60 млн»)
    const lbl = () => { const v = st[key], lo = v[0] > G[0] ? v[0] : null, hi = v[1] < G[1] ? v[1] : null; return lo == null && hi == null ? (key === 'floor' ? 'любой' : 'любая') : lo == null ? `до ${fm(hi)}` : hi == null ? `от ${fm(lo)}` : `${fm(lo)} – ${fm(hi)}`; };
    const draw = () => { const x = +a.value, y = +b.value, w = L[1] - L[0], p = v => w ? (v - L[0]) / w * 100 : 0; fill.style.left = p(x) + '%'; fill.style.right = (100 - p(y)) + '%';
      out.textContent = !w ? fm(L[0]) : lbl(); a.style.zIndex = x > L[0] + w * .9 ? 3 : 1; el.classList.toggle('one', !w); };
    // el.cap = [самое большое «от», самое малое «до»], при которых в выдаче остаётся хотя бы одна квартира (считает lims)
    const upd = src => { let x = +a.value, y = +b.value; if (el.cap) { if (x > el.cap[0]) a.value = x = el.cap[0]; if (y < el.cap[1]) b.value = y = el.cap[1]; } if (x > y) { if (src === a) a.value = x = y; else b.value = y = x; } st[key] = [x <= L[0] ? G[0] : x, y >= L[1] ? G[1] : y]; draw(); if (el.onpick) el.onpick(); };
    a.oninput = () => { upd(a); apply(); }; b.oninput = () => { upd(b); apply(); };
    const show = () => { a.min = b.min = L[0]; a.max = b.max = L[1]; a.disabled = b.disabled = L[0] === L[1]; const v = st[key]; a.value = Math.max(L[0], Math.min(v[0], L[1])); b.value = Math.max(L[0], Math.min(v[1], L[1])); draw(); };
    el.set = v => { st[key] = [...v]; show(); if (el.onpick) el.onpick(); };
    el.lim = l => { l = [Math.max(G[0], Math.min(l[0], G[1])), Math.min(G[1], Math.max(l[1], G[0]))]; if (l[0] === L[0] && l[1] === L[1]) return; L = l; show(); };
    el.G = G; Object.defineProperty(el, 'L', { get: () => L, configurable: true }); show();
  }
  /* цена цифрами (BI): поля «от» и «до» под ползунком, в тех же единицах (млн ₸ или ₸ в месяц) */
  const pinFmt = v => st.pmode === 'price' ? String(v) : fmt(v * 1000);
  function pinSync() { const v = st.pmode === 'price' ? st.price : st.month, G = st.pmode === 'price' ? PR : MR; $$('#pIn input').forEach((i, k) => { if (document.activeElement !== i) i.value = v[k] === G[k] ? '' : pinFmt(v[k]); i.placeholder = pinFmt(G[k]); }); $$('#pIn span').forEach((s, k) => { s.textContent = k ? 'до' : 'от'; }); $$('#pIn .u').forEach(u => { u.textContent = st.pmode === 'price' ? 'млн ₸' : '₸'; }); }
  $('#pIn').addEventListener('change', e => {
    const i = e.target.closest('[data-pin]'); if (!i) return; const k = +i.dataset.pin, G = st.pmode === 'price' ? PR : MR, key = st.pmode === 'price' ? 'price' : 'month';
    if (i.getAttribute('aria-invalid') === 'true') { i.setAttribute('aria-invalid', 'false'); i.value = ''; pinSync(); toast('Цену вводите цифрами'); return; }
    let v = parseFloat(i.value.replace(/\s|\u00a0|\u202f|\u2009/g, '').replace(',', '.'));
    if (isNaN(v)) v = G[k]; else if (st.pmode === 'price') { if (v >= 1e5) v /= 1e6; v = k ? Math.ceil(v) : Math.floor(v); } else { if (v >= 1e4) v /= 1000; v = Math.round(v / 10) * 10; }
    // число вне того, что сейчас есть в выдаче, не ведёт в пустоту: ставим ближайшую границу и говорим почему (подбор без тупиков)
    const Lm = $('#rPrice').L || G, u = st.pmode === 'price' ? ' млн ₸' : ' ₸';
    if (k && v < Lm[0]) toast(`Дешевле ${pinFmt(Lm[0])}${u} с этими условиями нет`); else if (!k && v > Lm[1]) toast(`Дороже ${pinFmt(Lm[1])}${u} с этими условиями нет`);
    v = Math.max(Lm[0], Math.min(Lm[1], v));
    const cap = $('#rPrice').cap; if (cap) { if (!k && v > cap[0]) v = cap[0]; if (k && v < cap[1]) v = cap[1]; } // «от» не выше самой дорогой, «до» не ниже самой дешёвой (аудит: «от 1000» давало 0 квартир)
    if (k && v >= Lm[1]) v = G[1]; if (!k && v <= Lm[0]) v = G[0]; const r = [...st[key]]; r[k] = v; if (r[0] > r[1]) r[k ? 0 : 1] = G[k ? 0 : 1]; // «от» выше прежнего «до» — другая граница открывается, а не сжимается в точку с пустой выдачей
    $('#rPrice').set(r); pinSync(); apply();
  });
  // пустой результат: «Оставить заявку» — форма подбора, в заявку уходят текущие условия (повторный аудит 06.12.2026)
  document.addEventListener('click', e => { if (!e.target.closest('[data-empty-lead]')) return; K.form('lead', null, ['Подбор по условиям', ...activeChips().map(c => c[1])].join(' · ')); });
  $('#pIn').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); e.target.blur(); } });
  // не число (буквы, лишние знаки) — рамка ошибки сразу, при уходе из поля значение возвращается к прежнему
  $('#pIn').addEventListener('input', e => { const i = e.target.closest('[data-pin]'); if (i) i.setAttribute('aria-invalid', /[^\d\s\u00a0\u202f\u2009.,]/.test(i.value) ? 'true' : 'false'); });
  const priceRange = () => { const keep = [...(st.pmode === 'price' ? st.price : st.month)]; if (st.pmode === 'price') { dual($('#rPrice'), 'price', PR, 1, $('#vPrice'), v => v + ' млн'); $('#lPrice').textContent = 'Цена, млн ₸'; } else { dual($('#rPrice'), 'month', MR, 10, $('#vPrice'), v => fmt(v * 1000) + ' ₸'); $('#lPrice').textContent = 'Платёж в месяц'; } $('#rPrice').set(keep); }; // ползунок пересоздаётся, выбранное значение сохраняем (27.11.2026: комнаты сбрасывали цену)
  priceRange(); pinSync();
  $('#pmode').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.pmode = b.dataset.v; st.price = [...PR]; st.month = [...MR]; $$('#pmode button').forEach(x => x.setAttribute('aria-pressed', x === b)); priceRange(); pinSync(); apply(); });
  dual($('#rArea'), 'area', AR, 1, $('#vArea'), v => v);
  dual($('#rFloor'), 'floor', FLR, 1, $('#vFloor'), v => v);
  dual($('#rM2'), 'm2', M2R, 5, $('#vM2'), v => v);
  /* быстрые подборки одним нажатием (как у Самолёта и Брусники): сбрасывают фильтр и ставят одно готовое условие; повторное нажатие снимает */
  const BUD = (() => { const s = FL.map(f => f.p).sort((a, b) => a - b); return Math.max(PR[0] + 5, Math.ceil(s[Math.floor(s.length * .3)] / 5e6) * 5); })();
  const PRE = [
    ['lrt', 'Рядом ЛРТ', 'route', () => { st.near.add('lrt'); }],
    ['bud', `До ${BUD} млн ₸`, 'wallet', () => { st.price = [PR[0], Math.min(PR[1], BUD)]; }],
    ['fam', 'От 3 комнат', 'kid', () => { st.rooms = new Set([3, 4]); }],
    ['deal', 'Цена ниже средней', 'tag', () => { st.deal = true; }]];
  const sig = () => JSON.stringify([st.zk, [...st.rooms].sort(), st.pmode, st.price, st.month, st.area, st.floor, st.m2, st.notFirst, st.notLast, st.ready, st.pay, [...st.near].sort(), [...st.has].sort(), [...st.due].sort(), [...st.ent].sort(), st.deal]);
  const blank = () => Object.assign(st, { zk: 'all', pmode: 'price', price: [...PR], month: [...MR], area: [...AR], floor: [...FLR], m2: [...M2R], notFirst: false, notLast: false, ready: 'any', pay: 'any', deal: false, rooms: new Set(), near: new Set(), has: new Set(), due: new Set(), ent: new Set() });
  const preInfo = (() => { const keep = { ...st, rooms: new Set(st.rooms), near: new Set(st.near), has: new Set(st.has), due: new Set(st.due), ent: new Set(st.ent) }; const out = {}; for (const [k, , , fn] of PRE) { blank(); fn(); out[k] = { s: sig(), n: FL.filter(matchF).length }; } Object.assign(st, keep); return out; })();
  $('#qpre').innerHTML = PRE.filter(([k]) => preInfo[k].n).map(([k, t, i]) => `<button type="button" data-pre="${k}" aria-pressed="false">${icon(i)}<span>${t}</span><small class="num">${preInfo[k].n}</small></button>`).join('');
  const syncPre = () => { const s = sig(); $$('#qpre [data-pre]').forEach(b => b.setAttribute('aria-pressed', preInfo[b.dataset.pre].s === s)); };
  $('#qpre').addEventListener('click', e => { const b = e.target.closest('[data-pre]'); if (!b) return; const on = b.getAttribute('aria-pressed') === 'true'; resetF(); qz.reset(); if (!on) PRE.find(p => p[0] === b.dataset.pre)[3](); syncAll(); apply(); });
  function resetF() { Object.assign(st, { zk: 'all', pmode: 'price', price: [...PR], month: [...MR], area: [...AR], floor: [...FLR], m2: [...M2R], notFirst: false, notLast: false, ready: 'any', pay: 'any', sort: 'mix', ai: null, deal: false }); st.rooms = new Set(); st.near = new Set(); st.has = new Set(); st.due = new Set(); st.ent = new Set(); $('#got').classList.remove('on'); }
  function syncAll() {
    syncSeg($('#fZk'), 'zk'); syncSeg($('#fPay'), 'pay');
    if (st.zk === 'all') st.ent.clear(); entDraw();
    $$('#fDue button').forEach(x => x.setAttribute('aria-pressed', st.due.has(x.dataset.k)));
    $$('#fRooms button').forEach(x => x.setAttribute('aria-pressed', st.rooms.has(+x.dataset.r)));
    $$('#fNear button').forEach(x => x.setAttribute('aria-pressed', st.near.has(x.dataset.k)));
    $$('#fHas button').forEach(x => x.setAttribute('aria-pressed', st.has.has(x.dataset.k)));
    $$('#fFloorX button').forEach(x => x.setAttribute('aria-pressed', !!st[x.dataset.k]));
    $$('#pmode button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === st.pmode)); priceRange();
    $('#rPrice').set(st.pmode === 'price' ? st.price : st.month); $('#rArea').set(st.area); $('#rFloor').set(st.floor); $('#rM2').set(st.m2); $('#sort').value = st.sort; pinSync();
  }
  $('#reset').onclick = () => { resetF(); qz.reset(); syncAll(); apply(); };
  $('#sort').onchange = e => { st.sort = e.target.value; apply(); };
  $('#more').onclick = () => { st.limit += 12; render(true); };

  // skip — какой ползунок не учитывать (для его собственных границ)
  function matchF(f, skip) {
    if (hid.has(f.id)) return false;
    if (st.zk !== 'all' && f.b !== st.zk) return false;
    if (st.rooms.size && !st.rooms.has(Math.min(f.r, 4))) return false;
    if (skip !== 'price' && (st.pmode === 'price' ? (f.p < st.price[0] * 1e6 || f.p > st.price[1] * 1e6) : (monthly(f.p, f.b) < st.month[0] * 1000 || monthly(f.p, f.b) > st.month[1] * 1000))) return false;
    if (skip !== 'area' && (f.a < st.area[0] || f.a >= st.area[1] + 1)) return false;
    if (skip !== 'floor' && (f.fl < st.floor[0] || f.fl > st.floor[1])) return false;
    if (skip !== 'm2' && (f.m2 < st.m2[0] * 1000 || f.m2 > st.m2[1] * 1000 + 999)) return false;
    if (st.due.size && !st.due.has(K.due(f.b).k)) return false;
    if (st.ent.size && !st.ent.has(f.e)) return false;
    if (st.notFirst && f.fl <= 2) return false;
    if (st.notLast && K.floorsOf(f) && f.fl >= K.floorsOf(f)) return false;
    if (st.ready !== 'any' && K.status(f.b).k !== st.ready) return false;
    if (st.pay !== 'any' && !META[f.b].pay.includes(st.pay)) return false;
    if (st.deal && K.delta(f) > -8) return false;
    for (const n of st.near) if (!(K.nearMin(f.b, n) <= 12)) return false;
    for (const h of st.has) if (!hasB(f.b, h)) return false;
    return true;
  }
  function score(f) {
    const q = st.ai; if (!q) return null; let s = 100;
    if (q.priceMax) s -= Math.max(0, (f.p / 1e6 - q.priceMax * .85) / q.priceMax * 60);
    if (q.near) s -= (K.nearMin(f.b, q.near) || 12) * 1.5;
    if (q.monthMax) s -= Math.max(0, (monthly(f.p, f.b) - q.monthMax * .85) / q.monthMax * 60);
    return Math.max(60, Math.min(99, Math.round(s)));
  }
  function filtered() {
    const L = FL.filter(matchF);
    if (st.sort === 'plan') return L.sort((x, y) => x.p - y.p);
    if (st.sort === 'zk') return L.sort((x, y) => ORDER.indexOf(x.b) - ORDER.indexOf(y.b) || x.p - y.p); // «По ЖК»: полоса ЖК над его квартирами
    if (st.sort === 'mix') { const g = {}; L.sort((x, y) => x.p - y.p).forEach(f => (g[f.b + Math.min(f.r, 4)] ||= []).push(f)); const keys = ORDER.flatMap(b => [1, 2, 3, 4].map(r => b + r)).filter(k => g[k]), out = []; while (out.length < L.length) for (const k of keys) if (g[k].length) out.push(g[k].shift()); return out; }
    const k = st.sort.replace('-', ''), dir = st.sort[0] === '-' ? -1 : 1, key = { price: 'p', area: 'a', floor: 'fl', m2: 'm2' }[k];
    return L.sort((x, y) => (x[key] - y[key]) * dir || x.p - y.p);
  }
  // что сейчас выбрано — снимаемыми чипами над списком
  function activeChips() {
    const c = [];
    if (st.zk !== 'all') c.push(['zk', SHORT[st.zk]]);
    if (st.rooms.size) c.push(['rooms', [...st.rooms].sort().map(r => r === 4 ? '4+' : r).join(', ') + ' комн.']);
    if (st.pmode === 'price' && st.price + '' !== PR + '') c.push(['price', st.price[0] === PR[0] ? `до ${st.price[1]} млн ₸` : st.price[1] === PR[1] ? `от ${st.price[0]} млн ₸` : `${st.price[0]}–${st.price[1]} млн ₸`]);
    if (st.pmode === 'month' && (st.month[1] < MR[1] - 10 || st.month[0] > MR[0] + 10)) c.push(['price', `до ${fmt(st.month[1] * 1000)} ₸/мес`]);
    if (st.area + '' !== AR + '') c.push(['area', st.area[0] === AR[0] ? `до ${st.area[1]} м²` : st.area[1] === AR[1] ? `от ${st.area[0]} м²` : `${st.area[0]}–${st.area[1]} м²`]);
    if (st.floor + '' !== FLR + '') c.push(['floor', st.floor[0] === FLR[0] ? `до ${st.floor[1]} этажа` : st.floor[1] === FLR[1] ? `от ${st.floor[0]} этажа` : `${st.floor[0]}–${st.floor[1]} этаж`]);
    if (st.m2 + '' !== M2R + '') c.push(['m2', st.m2[0] === M2R[0] ? `до ${st.m2[1]} тыс ₸ за м²` : st.m2[1] === M2R[1] ? `от ${st.m2[0]} тыс ₸ за м²` : `${st.m2[0]}–${st.m2[1]} тыс ₸ за м²`]);
    st.due.forEach(k => c.push(['due:' + k, k === 'done' ? 'Дом сдан' : 'Сдача ' + DUE.find(d => d.k === k).t]));
    if (st.ent.size) c.push(['ent', (st.ent.size > 1 ? 'Подъезды ' : 'Подъезд ') + [...st.ent].sort((a, b) => a - b).join(', ')]);
    if (st.notFirst) c.push(['notFirst', 'Не первый этаж']); if (st.notLast) c.push(['notLast', 'Не последний']);
    if (st.ready !== 'any') c.push(['ready', st.ready === 'done' ? 'Дом готов' : 'Строится']);
    if (st.pay !== 'any') c.push(['pay', K.PAYN[st.pay]]);
    if (st.deal) c.push(['deal', 'Цена ниже средней']);
    st.near.forEach(n => c.push(['near:' + n, 'Рядом: ' + K.NEARN[n]]));
    st.has.forEach(h => c.push(['has:' + h, HAS[h][1]]));
    return c;
  }
  function dropChip(k) {
    const [a, b] = k.split(':');
    if (a === 'zk') st.zk = 'all'; else if (a === 'rooms') st.rooms = new Set(); else if (a === 'price') { st.price = [...PR]; st.month = [...MR]; } else if (a === 'area') st.area = [...AR]; else if (a === 'floor') st.floor = [...FLR]; else if (a === 'm2') st.m2 = [...M2R]; else if (a === 'due') st.due.delete(b); else if (a === 'ent') st.ent = new Set();
    else if (a === 'notFirst' || a === 'notLast' || a === 'deal') st[a] = false; else if (a === 'ready' || a === 'pay') st[a] = 'any'; else if (a === 'near') st.near.delete(b); else if (a === 'has') st.has.delete(b);
    syncAll(); apply();
  }
  $('#chipsOn').onclick = e => { const b = e.target.closest('[data-drop]'); if (!b) return; if (b.dataset.drop === '*') { resetF(); qz.reset(); syncAll(); apply(); } else dropChip(b.dataset.drop); };
  /* подбор в адресе страницы: ?zk=life&r=1,2&p=20-40 … — «Назад» его не сбрасывает, ссылкой можно поделиться */
  const rng = (v, d) => v + '' === d + '' ? null : v.join('-');
  let urlOn = false;
  function writeURL() {
    if (!urlOn || $('#ftabs [aria-selected="true"]')?.dataset.tab !== 'flats') return;
    const q = catQ();
    try { history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '')); } catch (x) {}
    K.catSave((R.PRETTY ? location.pathname : 'flats.html') + (q ? '?' + q : '')); // для «Вернуться к выбору» на странице квартиры
  }
  // параметры подбора строкой адреса; full — с комнатами, даже если они уже в адресе подборки (для «Сохранить подборку» в кабинете)
  function catQ(full) {
    const u = new URLSearchParams(), put = (k, v) => { if (v !== null && v !== '' && v !== undefined) u.set(k, v); };
    if (st.zk !== 'all') put('zk', st.zk);
    const vr = full ? null : (R.vhash.match(/^r-(\d)$/) || [])[1]; // комнаты уже заданы адресом подборки
    if (!(vr && st.rooms.size === 1 && st.rooms.has(+vr))) put('r', [...st.rooms].sort().join(','));
    if (st.pmode === 'month') { u.set('pm', 'month'); put('m', rng(st.month, MR)); } else put('p', rng(st.price, PR));
    put('a', rng(st.area, AR)); put('fl', rng(st.floor, FLR)); put('m2', rng(st.m2, M2R));
    put('due', [...st.due].join(',')); put('ent', [...st.ent].join(','));
    if (st.notFirst) u.set('nf', 1); if (st.notLast) u.set('nl', 1); if (st.deal) u.set('deal', 1);
    if (st.ready !== 'any') u.set('ready', st.ready); if (st.pay !== 'any') u.set('pay', st.pay);
    put('near', [...st.near].join(',')); put('has', [...st.has].join(','));
    if (st.sort !== 'mix') u.set('sort', st.sort);
    return u.toString().replace(/%2C/g, ',');
  }
  const savedHas = () => { try { const q = catQ(true); return JSON.parse(localStorage.getItem('bq-saved') || '[]').some(x => x.q === q); } catch (x) { return false; } };
  $('#chipsOn').addEventListener('click', e => { const b = e.target.closest('[data-savesel]'); if (b) { e.stopPropagation(); saveSel(b); } }, true);
  /* «Сохранить подборку» (06.12.2026): 'bq-saved' = [{ q, at }], новое сверху, тот же q не дублируется — так читает кабинет (cab.js) */
  function saveSel(btn) {
    const q = catQ(true); let L = []; try { L = JSON.parse(localStorage.getItem('bq-saved') || '[]'); if (!Array.isArray(L)) L = []; } catch (x) {}
    const had = L.some(x => x.q === q);
    try { localStorage.setItem('bq-saved', JSON.stringify([{ q, at: Date.now() }, ...L.filter(x => x.q !== q)])); } catch (x) { toast('Не получилось сохранить: браузер не даёт записать'); return; }
    toast(had ? 'Подборка уже сохранена' : 'Подборка сохранена');
    if (btn) { btn.setAttribute('aria-pressed', 'true'); btn.innerHTML = icon('check') + 'Подборка сохранена'; }
  }
  function readURL() {
    const u = new URLSearchParams(location.search); if (![...u.keys()].some(k => /^(zk|r|pm|m|p|a|fl|m2|nf|nl|deal|ready|pay|near|has|due|ent|sort)$/.test(k))) return false;
    const two = (v, [lo, hi]) => { const m = (v || '').match(/^(\d+)-(\d+)$/); return m ? [Math.max(lo, Math.min(+m[1], hi)), Math.max(lo, Math.min(+m[2], hi))] : [lo, hi]; };
    const list = (v, ok) => new Set((v || '').split(',').filter(ok));
    resetF();
    if (ZK[u.get('zk')]) st.zk = u.get('zk');
    st.rooms = new Set([...list(u.get('r'), x => /^[1-4]$/.test(x))].map(Number));
    if (u.get('pm') === 'month') { st.pmode = 'month'; st.month = two(u.get('m'), MR); } else st.price = two(u.get('p'), PR);
    st.area = two(u.get('a'), AR); st.floor = two(u.get('fl'), FLR); st.m2 = two(u.get('m2'), M2R);
    st.due = list(u.get('due'), x => DUE.some(d => d.k === x)); if (st.zk !== 'all') st.ent = new Set([...list(u.get('ent'), x => ENTS(st.zk).includes(+x))].map(Number));
    st.notFirst = u.has('nf'); st.notLast = u.has('nl'); st.deal = u.has('deal');
    if (['done', 'build'].includes(u.get('ready'))) st.ready = u.get('ready');
    if (['mort', 'inst'].includes(u.get('pay'))) st.pay = u.get('pay');
    st.near = list(u.get('near'), x => NEAR.some(n => n[0] === x)); st.has = list(u.get('has'), x => x in HAS);
    if (/^(-?(price|area|floor|m2)|plan|zk)$/.test(u.get('sort') || '')) st.sort = u.get('sort');
    syncAll(); return true;
  }
  const G = new Map();
  function byPlan(L) { G.clear(); const out = []; for (const f of L) { const k = K.planKey(f), g = G.get(k); if (g) { g.n++; g.lo = Math.min(g.lo, f.fl); g.hi = Math.max(g.hi, f.fl); } else { G.set(k, { n: 1, lo: f.fl, hi: f.fl }); out.push(f); } } return out; }
  // в карточке группы — сколько таких квартир и на каких этажах (строка под характеристиками, видна и на компьютере)
  function markGroups(g) { $$('.card', g).forEach(c => { const f = byId(+c.dataset.id), x = f && G.get(K.planKey(f)), sp = $('.spec', c); if (!x || !sp || $('.grpn', c)) return; const t = x.n > 1 ? `${x.n} ${plural(x.n, 'квартира', 'квартиры', 'квартир')}, ${x.lo === x.hi ? x.lo + ' этаж' : `этажи ${x.lo}–${x.hi}`}` : 'Одна в продаже'; sp.insertAdjacentHTML('afterend', `<div class="grpn">${icon('layers')}<span>${t}</span></div>`); const b = $('.c-same', c); if (b) b.textContent = x.n > 1 ? `ещё ${x.n - 1}` : 'одна'; }); }
  /* подбор без тупиков: вариант, с которым не останется ни одной квартиры, сереет и не нажимается (выбранный можно снять всегда) */
  function countWith(mod) { const keep = { zk: st.zk, rooms: st.rooms, ready: st.ready, pay: st.pay, near: st.near, has: st.has, notFirst: st.notFirst, notLast: st.notLast, due: st.due, ent: st.ent }; mod(); let n = 0; for (const f of FL) if (matchF(f)) n++; Object.assign(st, keep); return n; }
  function avail() {
    const off = (b, n, on) => { const dead = !n && !on; b.disabled = dead; if (dead) b.title = 'Нет квартир с этим условием'; else b.removeAttribute('title'); };
    $$('#fZk button').forEach(b => off(b, countWith(() => { st.zk = b.dataset.v; }), st.zk === b.dataset.v));
    $$('#fDue button').forEach(b => { const k = b.dataset.k; off(b, countWith(() => { st.due = new Set([k]); }), st.due.has(k)); });
    $$('#fEnt [data-e]').forEach(b => { const k = +b.dataset.e; off(b, countWith(() => { st.ent = new Set([k]); }), st.ent.has(k)); });
    $$('#fPay button').forEach(b => off(b, countWith(() => { st.pay = b.dataset.v; }), st.pay === b.dataset.v));
    $$('#fRooms button').forEach(b => { const r = +b.dataset.r; off(b, countWith(() => { st.rooms = new Set([r]); }), st.rooms.has(r)); });
    $$('#fNear button').forEach(b => { const k = b.dataset.k; off(b, countWith(() => { st.near = new Set([...st.near, k]); }), st.near.has(k)); });
    $$('#fHas button').forEach(b => { const k = b.dataset.k; off(b, countWith(() => { st.has = new Set([...st.has, k]); }), st.has.has(k)); });
    $$('#fFloorX button').forEach(b => { const k = b.dataset.k; off(b, countWith(() => { st[k] = true; }), !!st[k]); });
  }
  const deskTab = () => !isPhone() && matchMedia('(min-width:1101px) and (hover:hover) and (pointer:fine)').matches;
  let applyT; function apply() { clearTimeout(applyT); applyT = setTimeout(() => { st.limit = 12; render(); }, 40); }
  let list = [], shownN = -1;
  function render(append) {
    list = filtered(); const n = list.length, cnt = $('#cnt'), cards = st.sort === 'plan' ? byPlan(list) : list;
    if (n !== shownN) { cnt.textContent = n; cnt.classList.remove('flip'); void cnt.offsetWidth; cnt.classList.add('flip'); shownN = n; }
    $('#cntW').textContent = plural(n, 'квартира', 'квартиры', 'квартир');
    $('#cntG').textContent = st.sort === 'plan' && n ? `· ${cards.length} ${plural(cards.length, 'планировка', 'планировки', 'планировок')}` : '';
    $('#showN').innerHTML = n ? `${icon('search')}Показать ${n} ${plural(n, 'квартиру', 'квартиры', 'квартир')}` : 'Ничего не найдено'; $('#showN').disabled = !n;
    syncPre(); const ac = activeChips(); $('#fN').textContent = ac.length ? ' · ' + ac.length : '';
    $('#chipsOn').innerHTML = ac.length ? ac.map(([k, t]) => `<button class="tg" data-drop="${k}">${t}${icon('close')}</button>`).join('') + `<button class="lnk" data-drop="*">Сбросить всё</button>` + (savedHas() ? `<button class="lnk lnk-save" type="button" data-savesel aria-pressed="true">${icon('check')}Подборка сохранена</button>` : `<button class="lnk lnk-save" type="button" data-savesel aria-pressed="false">${icon('heart')}Сохранить подборку</button>`) : '';
    const g = $('#grid'), from = append ? $$('.card', g).length : 0; g.classList.toggle('ai-on', !!st.ai);
    if (!append) g.innerHTML = '';
    const EMPTY = `<div class="empty"><span>Таких квартир сейчас нет. Уберите одно условие или оставьте заявку: менеджер подберёт похожие.</span><button class="kb" type="button" data-empty-lead>${icon('send')}Оставить заявку</button></div>`;
    if (!n) g.innerHTML = EMPTY;
    else { let prev = from ? (byId(+$$('.card', g)[from - 1].dataset.id) || {}).b : null; g.insertAdjacentHTML('beforeend', cards.slice(from, st.limit).map((f, i) => { const bar = st.sort === 'zk' && f.b !== prev ? zkBar(f.b) : ''; prev = f.b; return bar + S_.card(f, i, score(f)); }).join('')); }
    if (st.sort === 'plan') markGroups(g);
    S_.picLoad(g); K.cardMore(g, { hide: hideFlat });
    if (deskTab()) $$('.price a', g).forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
    if (!$('#lst').hidden) lstDraw(cards, n, EMPTY);
    hidDraw(); lims();
    avail();
    const left = cards.length - Math.min(st.limit, cards.length); $('#more').hidden = left <= 0; $('#more').lastChild.textContent = `Показать ещё ${Math.min(12, left)} из ${left}`;
    qz.count(n);
    if (!append) writeURL();
    if (!$('#chessV').hidden) renderChess();
  }
  /* «По ЖК»: полоса-заголовок над квартирами комплекса — фото, название, срок, «от … ₸», ссылка (Самолёт, Брусника) */
  function zkBar(b) {
    const L = list.filter(f => f.b === b), lo = Math.min(...L.map(f => f.p)), d = K.due(b);
    return `<div class="zkbar" role="${st.sort === 'zk' && !$('#lst').hidden ? 'row' : 'group'}"><img src="${S_.PHOTO[b]}" alt="" loading="lazy"><div class="zkbar-t"><b>${ZK[b].name}</b><span>${d.k === 'done' ? d.t : 'Сдача ' + d.t} · ${kv(L.length)}</span></div><span class="zkbar-p num">от ${mln(lo)} ₸</span><a class="kb" href="${R.url('project.html#' + b)}">О комплексе${icon('arrow')}</a></div>`;
  }
  /* вид «Список»: таблица на компьютере и планшете, компактные строки на телефоне (container query в more.css) */
  const fl2 = f => `${f.fl}${K.floorsOf(f) ? ' из ' + K.floorsOf(f) : ''}`;
  function lstRow(f) {
    const d = K.due(f.b), m = monthly(f.p, f.b), on = S_.fav.has(f.id);
    return `<div class="lr" role="row" data-id="${f.id}" tabindex="0" aria-label="${roomsWord(f.r)}, ${area(f.a)} м², ${SHORT[f.b]}">
      <span class="lr-pic" role="cell"><img src="${f.pl}" alt="" loading="lazy"></span>
      <span class="lr-kv" role="cell"><b>${roomsWord(f.r)}, ${area(f.a)} м²</b><small>${SHORT[f.b]}</small></span>
      <span class="lr-f num" role="cell"><b>${fl2(f)}${K.floorsOf(f) ? "" : " этаж"}</b><small>подъезд ${f.e}</small></span>
      <span class="lr-d" role="cell">${d.t}</span>
      <span class="lr-p num" role="cell"><a href="${R.url('flat.html#flat-' + f.id)}">${fmt(f.p)} ₸</a><small>${fmt(f.m2)} ₸/м²</small></span>
      <span class="lr-m num" role="cell">${fmt(m)} ₸</span>
      <span class="lr-c" aria-hidden="true"><b>${roomsWord(f.r)}, ${area(f.a)} м²</b><span>${SHORT[f.b]}</span><span><i>${fl2(f)} этаж</i> · <i>${d.t}</i></span></span>
      <span class="lr-cp num" aria-hidden="true"><b>${fmt(f.p)}\u00a0₸</b><span>${fmt(m)}\u00a0₸ в месяц</span></span>
      <span class="lr-x" role="cell"><button class="kb ic" type="button" data-cmp="${f.id}" aria-pressed="${K.cmp.has(f.id)}" aria-label="Сравнить" title="Сравнить">${icon('compare')}</button><button class="kb ic" type="button" data-fav="${f.id}" aria-pressed="${on}" aria-label="В избранное">${icon('heart')}</button><button class="kb ic" type="button" data-lm="${f.id}" aria-label="Ещё" aria-haspopup="menu">${icon('more')}</button></span></div>`;
  }
  const LH = [['', ''], ['Квартира', 'area'], ['Этаж', '-floor'], ['Срок сдачи', ''], ['Цена', 'price'], ['В месяц', ''], ['', '']];
  function lstDraw(cards, n, EMPTY) {
    const el = $('#lst');
    if (!n) { el.innerHTML = EMPTY; return; }
    let prev = null;
    el.innerHTML = `<div class="lh" role="row">${LH.map(([t, s]) => `<span role="columnheader">${s ? `<button type="button" data-ls="${s}" aria-pressed="${st.sort === s}">${t}${icon('down')}</button>` : t}</span>`).join('')}</div>`
      + cards.slice(0, st.limit).map(f => { const bar = st.sort === 'zk' && f.b !== prev ? zkBar(f.b) : ''; prev = f.b; return bar + lstRow(f); }).join('');
    $$('.lr-pic img', el).forEach(im => { const bad = () => im.parentElement.classList.add('err'); if (im.complete && !im.naturalWidth) bad(); else im.addEventListener('error', bad, { once: true }); });
    if (deskTab()) $$('.lr-p a', el).forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
  }
  $('#lst').addEventListener('click', e => {
    if (e.target.closest('[data-call]')) return;
    const s = e.target.closest('[data-ls]'); if (s) { st.sort = st.sort === s.dataset.ls ? 'mix' : s.dataset.ls; $('#sort').value = st.sort; apply(); return; }
    const h = e.target.closest('[data-fav]'); if (h) { S_.favToggle(+h.dataset.fav); return; }
    const cm = e.target.closest('[data-cmp]'); if (cm) { toast(K.cmpToggle(+cm.dataset.cmp) ? 'Добавили к сравнению' : 'Убрали из сравнения'); return; }
    const m = e.target.closest('[data-lm]'); if (m) { e.stopPropagation(); K.cardMenu(m, byId(+m.dataset.lm), { hide: hideFlat }); return; }
    if (e.target.closest('a[href]')) return;
    const r = e.target.closest('.lr'); if (!r) return; const id = +r.dataset.id;
    if (deskTab() || e.metaKey || e.ctrlKey) window.open(R.url('flat.html#flat-' + id), '_blank', 'noopener'); else S_.openFlat(id);
  });
  $('#lst').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('lr')) S_.openFlat(+e.target.dataset.id); });
  /* строка «Скрыто N · Вернуть» */
  function hidDraw() {
    const n = FL.filter(f => hid.has(f.id)).length, r = $('#hidRow'); r.hidden = !n;
    r.innerHTML = n ? `${icon('eye')}<span>Скрыто ${kv(n)}</span><button class="lnk" type="button" data-unhide>Вернуть в выдачу</button>` : '';
  }
  $('#hidRow').addEventListener('click', e => { if (!e.target.closest('[data-unhide]')) return; hid.clear(); K.hidSet([]); toast('Скрытые квартиры снова в выдаче'); render(); });
  /* ползунки сужаются по оставшейся выдаче: края — мин и макс квартир, подходящих под все остальные условия */
  function lims() {
    // cap — самое большое «от» и самое малое «до», при которых остаётся хотя бы одна квартира (по тем же правилам, что в matchF)
    const mm = (key, v, r, cap) => { const L = FL.filter(f => matchF(f, key)); const el = $(r[0]); if (!L.length) { el.cap = null; return; } const xs = L.map(v), lo = Math.min(...xs), hi = Math.max(...xs); el.lim(r[1](lo, hi)); el.cap = cap(lo, hi); };
    if (st.pmode === 'price') mm('price', f => f.p / 1e6, ['#rPrice', (a, b) => [Math.floor(a), Math.ceil(b)]], (a, b) => [Math.floor(b), Math.ceil(a)]);
    else mm('price', f => monthly(f.p, f.b) / 1000, ['#rPrice', (a, b) => [Math.floor(a / 10) * 10, Math.ceil(b / 10) * 10]], (a, b) => [Math.floor(b / 10) * 10, Math.ceil(a / 10) * 10]);
    mm('area', f => f.a, ['#rArea', (a, b) => [Math.floor(a), Math.ceil(b)]], (a, b) => [Math.floor(b), Math.floor(a)]);
    mm('floor', f => f.fl, ['#rFloor', (a, b) => [a, b]], (a, b) => [b, a]);
    mm('m2', f => f.m2 / 1000, ['#rM2', (a, b) => [Math.floor(a), Math.ceil(b)]], (a, b) => [Math.floor(b), Math.floor(a)]);
  }
  S_.bindGrid($('#grid'), { newTab: true, similar: f => { resetF(); st.zk = f.b; st.rooms = new Set([Math.min(f.r, 4)]); syncAll(); render(); S_.scrollToEl($('.rbar')); } });

  /* квиз: каждый ответ сразу настраивает фильтр, счётчик живой */
  const Q = [
    { k: 'who', q: 'Для кого квартира?', a: [['self', 'Для себя', 'user'], ['pair', 'Для пары', 'users'], ['family', 'Семья с детьми', 'kid'], ['invest', 'Для инвестиций', 'percent']],
      set: v => { st.rooms = new Set({ self: [1, 2], pair: [1, 2], family: [3, 4], invest: [1] }[v]); if (v === 'family') st.near.add('edu'); if (v === 'invest') st.sort = 'm2'; } },
    { k: 'rooms', q: 'Сколько комнат?', hint: 'Подсказали по первому ответу, можно поменять', a: [['1', '1 комната', 'door'], ['2', '2 комнаты', 'door'], ['3', '3 комнаты', 'door'], ['4', '4 и больше', 'door'], ['keep', 'Как подсказали', 'check']],
      set: v => { if (v !== 'keep') st.rooms = new Set([+v]); } },
    { k: 'pay', q: 'Как планируете покупать?', a: [['mort', 'Ипотека', 'bank'], ['inst', 'Рассрочка от застройщика', 'wallet'], ['full', 'Наличными, 100% оплата', 'key']],
      set: v => { st.pay = v === 'full' ? 'any' : v; st.pmode = v === 'mort' ? 'month' : 'price'; } },
    { k: 'bud', slider: 1, q: () => st.pmode === 'month' ? 'Какой платёж в месяц комфортен?' : 'Какой бюджет?', a: () => st.pmode === 'month' ? [['150', 'до 150 000 ₸', 'wallet'], ['200', 'до 200 000 ₸', 'wallet'], ['300', 'до 300 000 ₸', 'wallet'], ['0', 'Больше', 'wallet']] : [['25', 'до 25 млн ₸', 'wallet'], ['35', 'до 35 млн ₸', 'wallet'], ['50', 'до 50 млн ₸', 'wallet'], ['0', 'Больше', 'wallet']],
      set: v => { if (st.pmode === 'month') st.month = [MR[0], +v ? Math.min(MR[1], +v) : MR[1]]; else st.price = [PR[0], +v ? Math.min(PR[1], +v) : PR[1]]; } },
    { k: 'when', q: 'Когда хотите въехать?', a: [['now', 'В сданный дом', 'key'], ['wait', 'Готов дождаться сдачи', 'clock'], ['any', 'Неважно', 'check']],
      set: v => { st.ready = v === 'now' ? 'done' : v === 'wait' ? 'build' : 'any'; } },
    { k: 'near', q: 'Что важно рядом?', multi: 1, a: [...NEAR.slice(0, 5), ['none', 'Неважно', 'check']],
      set: v => { st.near = new Set(v.filter(x => x !== 'none')); } }];
  const qz = (() => {
    const box = $('#quiz'); let i = 0, ans = {}, n = FL.length;
    const qText = s => typeof s.q === 'function' ? s.q() : s.q, qOpts = s => typeof s.a === 'function' ? s.a() : s.a;
    function draw() {
      if (i >= Q.length) {
        box.innerHTML = `<div class="qz-done"><div class="qz-ic">${icon('sparkle')}</div><b>Подобрали ${kv(n)}</b><span>Ответы сразу настроили фильтр. Поменяйте любой:</span>
          <div class="qz-sum">${Q.map((s, k) => { const v = ans[s.k]; const t = s.slider ? (+v ? 'до ' + budL(+v) : v === '0' ? 'Не важно' : '') : s.multi ? (v || []).map(x => qOpts(s).find(o => o[0] === x)?.[1]).join(', ') : qOpts(s).find(o => o[0] === v)?.[1]; return `<button data-edit="${k}"><span>${qText(s).replace('?', '')}</span><b>${t || '—'}</b>${icon('arrow')}</button>`; }).join('')}</div>
          <div class="qz-acts"><button class="kb" data-restart>${icon('back')}Заново</button><button class="kb pri" data-call>${icon('phone')}Подобрать с менеджером</button></div></div>`;
        return;
      }
      const s = Q[i], cur = ans[s.k], sel = s.multi ? new Set(cur || []) : null;
      box.innerHTML = `<div class="qz-top"><span class="num">Вопрос ${i + 1} из ${Q.length}</span>${i ? `<button class="lnk" data-back>${icon('back')}Назад</button>` : ''}</div>
        <div class="qz-bar">${Q.map((_, k) => `<i class="${k < i ? 'ok' : k === i ? 'now' : ''}"></i>`).join('')}</div>
        <h3>${qText(s)}</h3>${s.hint && st.rooms.size ? `<p class="qz-hint">${icon('info')}${s.hint}: ${[...st.rooms].sort().join(' или ')}</p>` : ''}
        ${s.slider ? slider() : ''}<div class="qz-a" ${s.slider ? 'hidden' : ''}>${qOpts(s).map(([v, t, ic]) => `<button data-a="${v}" aria-pressed="${s.multi ? sel.has(v) : cur === v}">${s.k === 'rooms' && +v ? `<img class="qi qimg3" src="img/g/room-${v}.webp" alt="" loading="lazy">` : `<span class="qi">${icon(ic)}</span>`}${t}</button>`).join('')}</div>
        ${s.multi ? `<button class="kb pri qz-next" data-next>${icon('check')}Готово</button>` : ''}
        <p class="qz-n" id="qzN"></p>`;
      count(n);
      if (s.slider) slide(+$('#qzR', box).value);
    }
    // бюджет — ползунком: счётчик квартир меняется, пока двигаете
    const budL = v => st.pmode === 'month' ? fmt(v * 1000) + ' ₸/мес' : v + ' млн ₸';
    function slider() {
      const pm = st.pmode === 'month', [lo, hi] = pm ? MR : PR, v = +ans.bud || Math.round(lo + (hi - lo) * .45 / (pm ? 5 : 1)) * (pm ? 5 : 1);
      return `<div class="qz-sl"><div class="qz-sv num"><span>до</span><b id="qzV">${budL(v)}</b></div><input type="range" id="qzR" min="${lo}" max="${hi}" step="${pm ? 5 : 1}" value="${v}" aria-label="${pm ? 'Платёж в месяц' : 'Бюджет'}"><div class="qz-sx num"><span>${budL(lo)}</span><span>${budL(hi)}</span></div>
        <div class="qz-sb"><button class="kb" data-slany>Не важно</button><button class="kb pri" data-slnext>${icon('arrow')}Далее</button></div></div>`;
    }
    function slide(v) { if (st.pmode === 'month') st.month = [MR[0], v]; else st.price = [PR[0], v]; $('#qzV', box).textContent = budL(v); const r = $('#qzR', box); r.style.setProperty('--p', (v - r.min) / (r.max - r.min) * 100 + '%'); syncAll(); render(); }
    box.addEventListener('input', e => { if (e.target.id === 'qzR') slide(+e.target.value); });
    function count(x) { n = x; const el = $('#qzN', box); if (el) el.innerHTML = x ? `${icon('home')}Сейчас подходит <b class="num">${kv(x)}</b>` : `${icon('info')}Пока ничего не подходит — смягчите ответ`; const d = $('.qz-done b', box); if (d) d.textContent = `Подобрали ${kv(x)}`; }
    // применяем все ответы по порядку с чистого фильтра
    function replay() { resetF(); Q.forEach(s => { if (ans[s.k] !== undefined) s.set(ans[s.k]); }); syncAll(); render(); }
    box.addEventListener('click', e => {
      const t = e.target;
      if (t.closest('[data-back]')) { i--; draw(); return; }
      if (t.closest('[data-restart]')) { reset(); draw(); return; }
      const ed = t.closest('[data-edit]'); if (ed) { i = +ed.dataset.edit; draw(); return; }
      if (t.closest('[data-slnext]')) { ans.bud = $('#qzR', box).value; replay(); i++; draw(); return; }
      if (t.closest('[data-slany]')) { ans.bud = '0'; replay(); i++; draw(); return; }
      if (t.closest('[data-next]')) { if (!ans[Q[i].k]) ans[Q[i].k] = ['none']; replay(); i++; draw(); return; }
      const a = t.closest('[data-a]'); if (!a) return; const s = Q[i];
      if (s.multi) { const v = new Set(ans[s.k] || []); const x = a.dataset.a; if (x === 'none') v.clear(); else v.delete('none'); v.has(x) ? v.delete(x) : v.add(x); ans[s.k] = [...v]; a.parentNode.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', v.has(b.dataset.a))); replay(); return; }
      ans[s.k] = a.dataset.a; if (s.k === 'pay' && ans.bud) delete ans.bud; replay(); i++; setTimeout(draw, 160);
      $$('[data-a]', box).forEach(b => b.setAttribute('aria-pressed', b === a));
    });
    function reset() { i = 0; ans = {}; }
    return { draw, count, reset: () => { reset(); draw(); }, start: v => { reset(); ans.who = v; replay(); i = 1; draw(); } };
  })();

  /* квиз или фильтр */
  function mode(m) { $$('#sMode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === m)); placeThumb($('#sMode')); $('#quiz').hidden = m !== 'quiz'; $('#filter').hidden = m !== 'filter'; $('#aiPane').hidden = m !== 'ai'; [$('#quiz'), $('#filter'), $('#aiPane')].forEach(p => { if (!p.hidden) { p.classList.remove('pin'); void p.offsetWidth; p.classList.add('pin'); } }); if (m === 'filter') { syncAll(); requestAnimationFrame(placeSegs); } }
  $('#sMode').onclick = e => { const b = e.target.closest('[data-v]'); if (b) mode(b.dataset.v); };
  // на телефоне подбор — выезжающая панель
  const side = $('#side');
  /* панель фильтров на компьютере — по высоте содержимого: если выше экрана, прилипает нижним краем, и при прокрутке страницы видны все фильтры (06.12.2026: внизу обрезался последний пункт) */
  const sideStick = () => { if (isPhone()) { side.style.removeProperty('--sidest'); return; } const top = parseFloat(getComputedStyle(side).getPropertyValue('--hdrTop')) || 0, h = side.offsetHeight, room = innerHeight - top - 92 - 16; if (h > room) side.style.setProperty('--sidest', (innerHeight - h - 16) + 'px'); else side.style.removeProperty('--sidest'); };
  if (window.ResizeObserver) new ResizeObserver(sideStick).observe(side); addEventListener('resize', sideStick); sideStick();
  const openSide = () => { side.classList.add('on'); S_.scrim.classList.add('on'); requestAnimationFrame(placeSegs); };
  const closeSide = () => { side.classList.remove('on'); S_.scrim.classList.remove('on'); };
  $('#openF').onclick = openSide; $('[data-closes]').onclick = closeSide; S_.onScrim(closeSide);
  $('#showN').onclick = () => { closeSide(); S_.scrollToEl($('.rbar')); };

  /* ИИ-строка */
  $('#aiPane').addEventListener('submit', e => { e.preventDefault(); const v = $('#aiIn').value.trim(); if (v) { runAI(v); if (isPhone()) closeSide(); } });
  $('#aiIn').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#aiPane').requestSubmit(); } });
  $('#aiEx').innerHTML = ['Двушка до 30 млн', 'Трёшка рядом со школой', 'Готовый дом, ипотека', 'Однушка у ЛРТ'].map(t => `<button type="button">${t}</button>`).join('');
  $('#aiEx').onclick = e => { const b = e.target.closest('button'); if (b) { $('#aiIn').value = b.textContent; $('#aiIn').focus(); } };
  function applyAI(q, got) {
    resetF(); qz.reset();
    if (q.zk) st.zk = q.zk; if (q.rooms) st.rooms = new Set(q.rooms);
    if (q.priceMax) st.price = [PR[0], Math.min(PR[1], Math.ceil(q.priceMax))];
    if (q.monthMax) { st.pmode = 'month'; st.month = [MR[0], Math.min(MR[1], Math.ceil(q.monthMax / 1000))]; }
    if (q.areaMin) st.area = [Math.max(AR[0], q.areaMin), AR[1]];
    if (q.notFirst) st.notFirst = true; if (q.floorMin) st.floor = [q.floorMin, FLR[1]];
    if (q.near) st.near = new Set([q.near]); if (q.pay) st.pay = q.pay; if (q.ready) st.ready = 'done'; if (q.sort) st.sort = q.sort;
    st.ai = q; syncAll(); apply();
    const g = $('#got'); g.innerHTML = `<span>${icon('spark')}Понял:</span>${(got || []).map(x => `<span class="tg">${x}</span>`).join('')}<button class="lnk" type="button" id="aiClear">${icon('close')}Сбросить</button>`; g.classList.add('on');
    $('#aiClear').onclick = () => { resetF(); syncAll(); apply(); };
  }
  function runAI(text) { const { q, got } = K.parse(text); if (!got.length) { toast('Не понял запрос. Напишите комнаты, бюджет или что рядом'); return; } $('#aiIn').value = text; applyAI(q, got); }
  S_.applyAI = (q, got) => { tab('flats'); applyAI(q, got); S_.scrollToEl($('.rbar')); };

  /* шахматка: неподходящие квартиры бледнеют, наведение — суперподсказка */
  let chB = 'life';
  if (ORDER.length + 1 > SEG_MAX) { // много ЖК — выпадающий список вместо ряда кнопок
    $('#chsZk').classList.remove('seg'); $('#chsZk').classList.add('segsel-w');
    $('#chsZk').innerHTML = `<select class="sort segsel" aria-label="Жилой комплекс">${ORDER.map(b => `<option value="${b}">${SHORT[b]}</option>`).join('')}</select>`;
    $('#chsZk').onchange = e => { chB = e.target.value; renderChess(); };
  } else {
    $('#chsZk').innerHTML = '<span class="thumb"></span>' + ORDER.map(b => `<button type="button" aria-pressed="${b === chB}" data-b="${b}">${SHORT[b]}</button>`).join('');
    $('#chsZk').onclick = e => { const b = e.target.closest('[data-b]'); if (b) { chB = b.dataset.b; renderChess(); } };
  }
  function renderChess() {
    const chSel = $('#chsZk select'); if (chSel) chSel.value = chB; else { $$('#chsZk button').forEach(b => b.setAttribute('aria-pressed', b.dataset.b === chB)); placeThumb($('#chsZk')); }
    $('#chsG').innerHTML = K.chess(chB);
    const ok = new Set(list.map(f => f.id)); $$('#chsG [data-flat]').forEach(c => c.classList.toggle('dim', !ok.has(+c.dataset.flat)));
  }
  S_.bindChess($('#chsG'));
  function view(v, quiet) {
    $$('#view button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); placeThumb($('#view'));
    $('#cardsV').hidden = v === 'chess'; $('#grid').hidden = v === 'list'; $('#lst').hidden = v !== 'list'; $('#chessV').hidden = v !== 'chess';
    try { localStorage.setItem('bq-view', v); } catch (x) {} // вид запоминается (Самолёт: «список» остаётся списком)
    if (v === 'chess') { if (st.zk !== 'all') chB = st.zk; renderChess(); }
    if (v === 'list' && !quiet) render();
  }
  $('#view').onclick = e => { const b = e.target.closest('[data-v]'); if (b) view(b.dataset.v); };

  /* просмотренные и подписка */
  const seenL = K.seen(); if (seenL.length) { const el = $('#seen'); el.hidden = false; el.innerHTML = `<span>${icon('clock')}Вы смотрели</span>` + seenL.map(f => `<a href="flat.html#flat-${f.id}"><img src="${f.pl}" alt=""><span><b>${f.r}к · ${area(f.a)} м²</b> · ${mln(f.p)} ₸</span></a>`).join(''); }
  $('#alertBtn').onclick = () => { const z = st.zk !== 'all' ? SHORT[st.zk] : 'Все ЖК', r = st.rooms.size ? [...st.rooms].sort().map(x => x === 4 ? '4+' : x).join(', ') + '-комн.' : 'любые квартиры'; K.alertForm(`${z} · ${r}`); };

  /* переходы: #r-2, #zk-life, #quiz, #chess, #deal, #q, #ai, #tab-parking */
  S_.setRoute((h, smooth) => {
    let m;
    if ((m = h.match(/^tab-(parking|store|commerce)$/))) { tab(m[1]); return true; }
    tab('flats');
    if ((m = h.match(/^r-([1-4])$/))) { resetF(); qz.reset(); st.rooms = new Set([+m[1]]); syncAll(); apply(); mode('filter'); }
    else if ((m = h.match(/^zk-(\w+)$/)) && ZK[m[1]]) { resetF(); qz.reset(); st.zk = m[1]; syncAll(); apply(); mode('filter'); }
    else if (h === 'deal') { resetF(); qz.reset(); st.deal = true; st.sort = 'm2'; syncAll(); apply(); }
    else if (h === 'chess') { view('chess'); }
    else if (h === 'quiz') { mode('quiz'); if (isPhone()) openSide(); }
    else if ((m = h.match(/^quiz-(self|pair|family|invest)$/))) { qz.start(m[1]); mode('quiz'); if (isPhone()) openSide(); h = 'quiz'; }
    else if (h === 'q') { try { const q = JSON.parse(ss('bq-q') || 'null'); if (q) { resetF(); qz.reset(); st.zk = q.zk || 'all'; st.rooms = new Set(q.rooms || []); if (q.max) { st.pmode = q.pm; if (q.pm === 'price') st.price = [PR[0], Math.min(PR[1], q.max)]; else st.month = [MR[0], Math.min(MR[1], q.max)]; } syncAll(); apply(); mode('filter'); } } catch (e) {} }
    else if (h === 'ai') { mode('filter'); try { const q = JSON.parse(ss('bq-ai') || 'null'); if (q) applyAI(q, K.parse(Object.values(q).join(' ')).got.length ? ['запрос с главной'] : ['запрос с главной']); } catch (e) {} }
    else return false;
    if (!S_.virtual) setTimeout(() => S_.scrollToEl(h === 'quiz' || h === 'chess' ? $('#flatsPane') : $('.rbar'), smooth), 80); // подборку по адресу открываем сверху
    return true;
  });

  S_.onLayout(placeSegs);
  const fromURL = !location.hash && readURL();
  { let v0; try { v0 = localStorage.getItem('bq-view'); } catch (x) {} if (v0 === 'list' || v0 === 'chess') view(v0, true); }
  qz.draw(); render(); mode('filter'); // по умолчанию — обычный фильтр, квиз и ИИ рядом (27.11.2026)
  S_.start(); urlOn = true; K.catSave((R.PRETTY ? location.pathname : "flats.html") + location.search + location.hash); // сразу запоминаем адрес каталога для «Вернуться к выбору»
})();
