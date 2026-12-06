/* Презентационная страница: паркинг, кладовые, коммерция */
(() => {
  const { ZK, fmt, mln, area, plural, R } = window.BQX;
  const K = window.BQK, { icon } = K;
  const S_ = window.BQS, { $, $$ } = S_, E = window.BQE;
  /* Тексты страницы собираются из настоящих данных (BQ.items через extras.js, 06.12.2026, находка аудита №11):
     сколько в продаже, в каких ЖК, площадь, цена «от», этажи коммерции. Придуманного «по запросу» и «только в …» нет. */
  const pr = v => (v >= 1e6 ? mln(v) : fmt(v)) + ' ₸'; // цена «от» — то же правило, что в kit.js: от 1 млн — «N млн», меньше — полным числом
  const stat = k => { const L = E.DATA[k] || [], P = L.filter(x => x.p), A = L.map(x => x.a);
    return { n: L.length, zks: K.ORDER.filter(b => L.some(x => x.b === b)), min: P.length ? Math.min(...P.map(x => x.p)) : null, max: P.length ? Math.max(...P.map(x => x.p)) : null, priced: P.length,
      amin: A.length ? Math.min(...A) : 0, amax: A.length ? Math.max(...A) : 0, fls: [...new Set(L.map(x => x.fl).filter(v => v != null))].sort((x, y) => y - x) }; };
  const SP = stat('parking'), SS = stat('store'), SC = stat('commerce');
  const zkN = s => [s.zks.length, plural(s.zks.length, 'жилой комплекс', 'жилых комплекса', 'жилых комплексов')]; // какие именно — в фильтре списка ниже
  const rng = s => s.amin === s.amax ? `${area(s.amin)} м²` : `${area(s.amin)}–${area(s.amax)} м²`;
  const nums = (s, w, pl) => [[s.n, plural(s.n, ...w)], ...(s.min ? [[`от ${pr(s.min)}`, pl]] : []), [rng(s), 'площадь'], ...(s.zks.length ? [zkN(s)] : [])];
  // этажи коммерции из данных: «1 этаж», «на 1 и -1 этажах»
  const flTxt = s => !s.fls.length ? '' : s.fls.length === 1 ? (s.fls[0] === 1 ? 'Все помещения — на первом этаже.' : `Все помещения — на ${s.fls[0]} этаже.`) : `Помещения на ${s.fls.slice(0, -1).join(', ')} и ${s.fls[s.fls.length - 1]} этажах.`;
  const P = {
    parking: { t: 'Паркинг', ic: 'car', img: 'img/g/parking.webp', h: 'Своё машиноместо у дома', p: ['Место оформляется в собственность, его можно купить вместе с квартирой или отдельно.', 'Номер, площадь и цена каждого места — в списке ниже.'],
      nums: nums(SP, ['место в продаже', 'места в продаже', 'мест в продаже'], 'цена места'),
      f: [['car', 'Своё место', 'Не нужно искать, где оставить машину'], ['key', 'В собственности', 'Место закреплено за вами по договору'], ['home', 'Вместе с квартирой', 'Одна бронь и один договор'], ['ruler', rng(SP), 'Площадь каждого места — в списке']],
      q: [['Можно купить место без квартиры?', 'Да, машиноместо продаётся отдельно. Покупатели квартир обычно выбирают раньше, поэтому места у подъездов заканчиваются быстрее.'], ['Можно в ипотеку или рассрочку?', 'Условия зависят от банка и ЖК. Менеджер посчитает место вместе с квартирой одной суммой.'], ['Где именно моё место?', 'Менеджер покажет схему уровня с номерами мест и поможет выбрать место ближе к лифту или к вашему подъезду.']] },
    store: { t: 'Кладовые', ic: 'box', img: 'img/g/store.webp', h: 'Кладовая для всего, что не помещается дома', p: ['Коляска, шины, велосипед, зимние вещи — всё рядом с квартирой, но не в ней.', 'Номер, площадь и цена каждой кладовой — в списке ниже.'],
      nums: nums(SS, ['кладовая в продаже', 'кладовые в продаже', 'кладовых в продаже'], 'цена'),
      f: [['box', rng(SS), 'От шкафа для шин до комнаты для велосипедов'], ['key', 'В собственности', 'Оформляется как отдельное помещение'], ['home', 'Вместе с квартирой', 'Можно выбрать рядом со своим подъездом'], ['lock', 'Закрывается на замок', 'Доступ только у вас']],
      q: [['Что можно хранить в кладовой?', 'Коляски, велосипеды, шины, сезонные вещи, инструменты. Нельзя: горючие вещества и продукты, которые портятся.'], ['Можно купить без квартиры?', 'Да. Но приоритет обычно у жильцов дома — уточните у менеджера.'], ['Как выбрать кладовую рядом с подъездом?', 'В списке у кладовой указаны очередь и подъезд, если они есть в базе. Схему уровня покажет менеджер.']] },
    commerce: { t: 'Коммерция', ic: 'shop', img: 'img/g/commerce.webp', h: 'Помещения для бизнеса в жилых комплексах', p: ['Кофейня, аптека, детский центр или офис рядом с жильцами.', flTxt(SC), 'Площадь, этаж и цена каждого помещения — в списке ниже.'].filter(Boolean),
      nums: nums(SC, ['помещение в продаже', 'помещения в продаже', 'помещений в продаже'], 'цена'),
      f: [['users', 'Свой поток клиентов', 'Жильцы дома рядом каждый день'], ['ruler', rng(SC), 'От небольшого офиса до большого зала'], ['briefcase', 'Под любой бизнес', 'Кафе, услуги, офис, магазин'], ['key', 'В собственности', 'Оформляется как отдельное помещение']],
      q: [['Сколько стоит помещение?', SC.min ? [SC.min === SC.max ? `Цена — ${pr(SC.min)}.` : `От ${pr(SC.min)} до ${pr(SC.max)}: цена зависит от площади и жилого комплекса.`, SC.priced < SC.n ? 'Цена каждого помещения — в списке выше; где её нет, назовёт менеджер.' : 'Цена каждого помещения — в списке выше.'] : 'Цену назовёт менеджер.'],
        ['Можно арендовать, а не купить?', 'Уточните у менеджера: формат зависит от конкретного помещения.'],
        ['Какие помещения есть?', [`Площадь от ${area(SC.amin)} до ${area(SC.amax)} м².`, flTxt(SC), 'Планировку и условия пришлёт менеджер.'].filter(Boolean)]] }
  };
  const txt = a => (Array.isArray(a) ? a : [a]).map(t => `<span>${t}</span>`).join(' '); // каждое предложение — своя фраза для перевода
  $('#xtabs').classList.add('slide');
  $('#xtabs').innerHTML = `<span class="tind" aria-hidden="true"></span>` + Object.entries(P).map(([k, x]) => `<button role="tab" data-x="${k}" aria-selected="false">${icon(x.ic)}${x.t}</button>`).join('');
  const cnt = k => `${stat(k).n} в продаже`;
  // «хлебные крошки»: последний шаг — переключатель разделов
  const cr = $('#xCrumb');
  const drawCrumb = k => { cr.innerHTML = `<button type="button" class="csw-b" aria-expanded="false" aria-haspopup="true">${icon(P[k].ic)}<b>${P[k].t}</b>${icon('down')}</button>
    <div class="csw-m" role="menu">${Object.entries(P).map(([q, x]) => `<button type="button" role="menuitem" data-x="${q}" aria-current="${q === k}"><span class="csw-i">${icon(x.ic)}</span><span><b>${x.t}</b><small>${cnt(q)}</small></span>${q === k ? icon('check') : ''}</button>`).join('')}</div>`; };
  const csw = o => { cr.classList.toggle('open', o); $('.csw-b', cr).setAttribute('aria-expanded', o); };
  cr.onclick = e => { const b = e.target.closest('[data-x]'); if (b) { csw(false); go(b.dataset.x); return; } if (e.target.closest('.csw-b')) csw(!cr.classList.contains('open')); };
  document.addEventListener('click', e => { if (!cr.contains(e.target)) csw(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') csw(false); });
  const tind = () => { const b = $('#xtabs [aria-selected="true"]'), t = $('#xtabs .tind'); if (b && t && b.offsetWidth) { t.style.transform = `translateX(${b.offsetLeft}px)`; t.style.width = b.offsetWidth + 'px'; t.style.height = b.offsetHeight + 'px'; t.style.top = b.offsetTop + 'px'; } };
  let cur = null, swapT, zkHit = false, zkUsed = false;
  const zkQ = (q => ZK[q] ? q : null)(new URLSearchParams(location.search).get('zk'));
  function show(k, anim) {
    if (!P[k]) return;
    if (anim && cur && cur !== k) { const xp = $('#xpage'); xp.classList.add('out'); clearTimeout(swapT); $$('#xtabs [data-x]').forEach(b => b.setAttribute('aria-selected', b.dataset.x === k)); tind(); swapT = setTimeout(() => { xp.classList.remove('out'); show(k); xp.classList.remove('in'); void xp.offsetWidth; xp.classList.add('in'); }, 230); return; }
    cur = k; const x = P[k];
    $$('#xtabs [data-x]').forEach(b => b.setAttribute('aria-selected', b.dataset.x === k)); tind(); drawCrumb(k);
    document.title = x.t + ' · Baqyt';
    $('#xpage').innerHTML = `
      <section class="wrap xh"><div class="xh-img" data-roof="60" data-roof-m="30"><img src="${x.img}" alt=""></div>
        <div class="xh-t"><span class="eyebrow"><i class="rm"></i>${x.t}</span><h2>${x.h}</h2><p>${txt(x.p)}</p>
          <div class="xh-n">${x.nums.map(([b, s]) => `<div><b class="num">${b}</b><span>${s}</span></div>`).join('')}</div>
          <div class="xh-a"><button class="kb pri" data-jump>${icon('search')}Выбрать${k === 'commerce' ? ' помещение' : ''}</button><a class="kb" href="flats.html#tab-${k}">${icon('grid')}В каталоге с квартирами</a></div></div></section>
      <section class="blk wrap" id="xlist"><div class="sec-h"><div><span class="eyebrow"><i class="rm"></i>Выбор</span><h2>${k === 'commerce' ? 'Помещения' : k === 'parking' ? 'Свободные места' : 'Свободные кладовые'}</h2></div><p>Выберите комплекс, площадь и цену. Забронировать можно в один клик.</p></div><div class="xm"></div></section>
      <section class="blk wrap"><div class="xf">${x.f.map(([i, t, s]) => `<div class="wy"><div class="wi">${icon(i)}</div><b>${t}</b><span>${s}</span></div>`).join('')}</div></section>
      <section class="blk wrap"><div class="sec-h"><div><span class="eyebrow"><i class="rm"></i>Как купить</span><h2>Три шага</h2></div></div>
        <div class="xs">${[['search', 'Выберите', k === 'commerce' ? 'Помещение под ваш бизнес' : k === 'store' ? 'Кладовую рядом со своим подъездом' : 'Место рядом со своим подъездом'], (k === 'commerce' ? ['phone', 'Узнайте условия', 'Менеджер перезвонит'] : ['key', 'Забронируйте', 'Менеджер подтвердит, что оно свободно']), ['doc', 'Оформите договор', k === 'commerce' ? 'Напрямую с застройщиком' : 'Вместе с квартирой или отдельно']].map(([i, t, s], n) => `<div><em class="num">${n + 1}</em>${icon(i)}<b>${t}</b><span>${s}</span></div>`).join('')}</div></section>
      <section class="blk wrap"><div class="sec-h"><div><span class="eyebrow"><i class="rm"></i>Вопросы</span><h2>Частые вопросы</h2></div></div><div class="faq">${x.q.map(([q, a], i) => `<details ${i ? '' : 'open'}><summary>${q}<i class="rm"></i></summary><p>${txt(a)}</p></details>`).join('')}</div></section>`;
    const mz = E.mount($('#xpage .xm'), k, { more: `flats.html#tab-${k}`, moreT: 'Все в каталоге' });
    // со страницы ЖК приходят с ?zk=plaza — список сразу с фильтром этого ЖК (находка аудита №10)
    if (zkQ && !zkUsed && stat(k).zks.includes(zkQ)) { mz.setZk(zkQ); zkHit = true; } zkUsed = true;
    $('[data-jump]').onclick = () => S_.scrollToEl($('#xlist'));
    S_.layout();
  }
  function go(k) {
    if (R.PRETTY) { location.href = R.url('extra.html#' + k); return; }
    show(k, true); try { history.replaceState(null, '', location.pathname + '#' + k); } catch (x) {} S_.scrollToEl(null);
  }
  $('#xtabs').onclick = e => { const b = e.target.closest('[data-x]'); if (b) go(b.dataset.x); };
  S_.onLayout(tind);
  S_.setRoute(h => { if (P[h]) { show(h); S_.scrollToEl(null, false); return true; } return false; });
  show((R.hash() in P) ? R.hash() : 'parking'); $('#xpage').classList.add('in');
  S_.start(R.hash() in P);
  if (zkHit) requestAnimationFrame(() => setTimeout(() => S_.scrollToEl($('#xlist'), false), 60));
})();
