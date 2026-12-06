/* Страница ипотеки: подробно о каждой программе. Данные программ — в kit.js (общие с главной) */
(() => {
  const { fmt, mln } = window.BQX;
  const K = window.BQK, { icon, SHORT, ST, META, kv, PROGS, PIMG, PMORE, pFacts, annuity } = K;
  const FLS = window.BQ.flats, PR = [Math.floor(Math.min(...FLS.map(f => f.p)) / 1e6), Math.ceil(Math.max(...FLS.map(f => f.p)) / 1e6)];
  const S_ = window.BQS, { $, $$, PHOTO } = S_;

  // кому подходит, как оформить, что взять — общий порядок; детали уточняет банк или менеджер
  const INFO = {
    7: { who: ['Покупаете квартиру в новостройке', 'Хотите платёж, который не меняется весь срок', 'Есть 20% на первый взнос'], steps: ['Выбираете квартиру в ЖК, где действует программа', 'Менеджер бронирует её и готовит документы от застройщика', 'Подаёте заявку в банк-партнёр', 'Подписываете договор, банк перечисляет деньги'], docs: ['Удостоверение личности', 'Справка о доходах или выписка', 'Договор бронирования от застройщика'] },
    market: { who: ['Нужна квартира в любом из наших ЖК', 'Важно подать заявку в несколько банков сразу', 'Хотите сами выбрать срок и взнос'], steps: ['Выбираете квартиру', 'Менеджер собирает документы и отправляет заявку в банки-партнёры', 'Сравниваете одобренные ставки', 'Подписываете договор с выбранным банком'], docs: ['Удостоверение личности', 'Справка о доходах или выписка', 'Договор бронирования от застройщика'] },
    otbasy: { who: ['Копите на депозите в Отбасы банке', 'Хотите ставку ниже рыночной', 'Готовы внести крупный первый взнос'], steps: ['Проверяете накопления и оценочный показатель в Отбасы банке', 'Выбираете квартиру', 'Подаёте заявку в Отбасы банк с договором бронирования', 'Подписываете договор займа'], docs: ['Удостоверение личности', 'Договор о жилищных накоплениях', 'Договор бронирования от застройщика'] },
    freedom: { who: ['Пока не накопили на взнос полностью, но есть 30%', 'Хотите со временем платить по ставке 10%', 'Готовы платить по ипотеке и копить одновременно'], steps: ['Выбираете квартиру', 'Подаёте заявку в Freedom Bank онлайн — решение за несколько минут', 'Вносите 30% на депозит и подписываете договор с застройщиком', 'Платите по ипотеке; после накопления ставка снижается до 10%'], docs: ['Удостоверение личности', 'Договор с застройщиком (готовит менеджер)', 'Согласие супруга, если вы в браке'] },
    inst: { who: ['Не хотите брать кредит в банке', 'Нет справки о доходах', 'Хотите платить частями напрямую застройщику'], steps: ['Выбираете квартиру в Alatau Plaza Residence', 'Менеджер рассчитывает график под вашу сумму', 'Вносите первый взнос и подписываете договор', 'Платите частями по графику'], docs: ['Удостоверение личности', 'Первый взнос'] },
    full: { who: ['Есть часть суммы или вся сумма', 'Хотите заплатить меньше', 'Остаток готовы закрыть ипотекой или рассрочкой'], steps: ['Выбираете квартиру', 'Менеджер называет размер скидки', 'Вносите выбранную часть', 'Остаток — ипотекой, рассрочкой или сразу'], docs: ['Удостоверение личности', 'Договор бронирования'] }
  };
  const FAQ = [
    ['Можно ли совместить программы?', 'Да, часто так и делают: например, вносите часть суммы со скидкой за оплату, а остаток закрываете ипотекой. Какие сочетания возможны для вашей квартиры, скажет менеджер.'],
    ['Сколько ждать одобрения?', 'Зависит от банка. Менеджер подаёт заявку сразу в несколько банков, чтобы вы сравнили ответы и выбрали лучший.'],
    ['Можно ли погасить досрочно?', 'Обычно да. Условия досрочного погашения записаны в договоре с банком; в рассрочке от застройщика — в договоре с нами.'],
    ['Почему ставки на сайте помечены «пример»?', 'Ставка зависит от банка, взноса, срока и вашего дохода. Мы показываем примерные цифры для расчёта, а точные называет банк при одобрении.']
  ];
  let P0 = 30e6; // квартира для примера платежа
  const pay = g => g.full || g.ask ? null : g.rate ? annuity(P0 * (1 - g.d[0] / 100), g.y[1], g.rate / 100) : P0 * (1 - g.d[0] / 100) / g.y[1];
  const term = g => g.full || g.ask ? '—' : `до ${g.y[1]} ${g.u === 'm' ? 'мес.' : 'лет'}`;
  // таблица ставок банка (для программ, где ставка зависит от срока накопления)
  const rates = g => `<div class="mp-rt"><table class="num"><thead><tr><th>Срок накопления</th><th>Ставка</th><th>ГЭСВ</th></tr></thead><tbody>${g.tbl.map(([m, r, e]) => `<tr><td>${m} мес.</td><td>${r}</td><td>${e}</td></tr>`).join('')}</tbody></table><p>После накопления — 10% годовых. ГЭСВ — полная годовая стоимость займа со всеми платежами. Точный платёж рассчитает банк.</p></div>`;
  const where = g => g.zkq ? 'Уточните у менеджера' : g.zk.length === 3 ? 'Во всех ЖК' : g.zk.map(b => SHORT[b]).join(', ');

  $('#mTabs').innerHTML = PROGS.map(g => `<a href="#${g.k}" data-k="${g.k}"><img src="img/g/${PIMG[g.k]}.webp" alt="">${g.t}</a>`).join('');
  const renderCmp = () => {
  $('#mCmp').innerHTML = `<thead><tr><th>Программа</th><th>Ставка</th><th>Взнос</th><th>Срок</th><th>Платёж за ${mln(P0)} ₸</th><th>Где есть</th></tr></thead><tbody>${PROGS.map(g => {
    const p = pay(g);
    return `<tr data-k="${g.k}" tabindex="0"><td><span class="mc-n"><img src="img/g/${PIMG[g.k]}.webp" alt=""><b>${g.t}</b></span></td><td>${g.rl || (g.full || g.ask ? '—' : g.rate + '%')}${g.ex && !g.ask ? ' <small>пример</small>' : ''}</td><td>${g.dl || (g.ask ? 'у менеджера' : 'от ' + g.d[0] + '%')}</td><td>${g.yl || term(g)}</td><td>${p ? fmt(Math.round(p / 1e3) * 1e3) + ' ₸/мес' : 'у менеджера'}</td><td>${where(g)}</td></tr>`;
  }).join('')}</tbody>`;
  };
  renderCmp();
  $('#mCmp').onclick = e => { const r = e.target.closest('tr[data-k]'); if (r) S_.scrollToEl(document.getElementById(r.dataset.k)); };
  $('#mCmp').onkeydown = e => { const r = e.target.closest('tr[data-k]'); if (r && e.key === 'Enter') S_.scrollToEl(document.getElementById(r.dataset.k)); };

  const payBox = g => { const p = pay(g); return p ? `<div class="mp-pay num"><span>Платёж за ${mln(P0)} ₸</span><b>${fmt(Math.round(p / 1e3) * 1e3)} ₸/мес</b><small>взнос ${g.d[0]}%, ${term(g)}${g.ex ? ', пример' : ''}</small></div>` : ''; };
  $('#mList').innerHTML = PROGS.map((g, i) => {
    const f = INFO[g.k], p = pay(g);
    return `<section class="blk wrap mp ${i % 2 ? 'flip' : ''}" id="${g.k}">
      <div class="mp-pic" data-roof="56" data-roof-m="34"><img src="img/g/${PIMG[g.k]}.webp" alt="" loading="lazy">${payBox(g)}</div>
      <div class="mp-b">
        <span class="eyebrow"><i class="rm"></i>${g.s}</span><h2>${g.t}</h2>
        <div class="pg-f mp-f">${pFacts(g).map(([ic, t]) => `<span>${icon(ic)}${t}</span>`).join('')}</div>
        <div class="mp-txt">${PMORE[g.k].map(t => `<p>${t}</p>`).join('')}</div>${g.tbl ? rates(g) : ''}
        <details class="mp-more"><summary>Кому подходит, документы и шаги<i class="rm"></i></summary>
        <div class="mp-cols">
          <div><h3>${icon('user')}Кому подходит</h3><ul class="mp-who">${f.who.map(t => `<li>${icon('check')}${t}</li>`).join('')}</ul></div>
          <div><h3>${icon('doc')}Что понадобится</h3><ul class="mp-who">${f.docs.map(t => `<li>${icon('file')}${t}</li>`).join('')}</ul></div>
        </div>
        <h3 class="mp-h3">${icon('route')}Как оформить</h3>
        <ol class="mp-steps">${f.steps.map(t => `<li><span>${t}</span></li>`).join('')}</ol>
        </details>
        <h3 class="mp-h3">${icon('building')}Есть в ЖК</h3>${g.zkq ? `<p class="mp-q">В каких наших ЖК доступна программа, уточнит менеджер.</p>` : ''}
        <div class="mp-zk"${g.zkq ? ' hidden' : ''}>${g.zk.map(b => `<a href="project.html#${b}"><img src="${PHOTO[b]}" alt=""><span><b>${SHORT[b]}</b><small class="num">${kv(ST[b].n)} · от ${mln(ST[b].min)} ₸</small></span>${icon('arrow')}</a>`).join('')}</div>
        <div class="mp-cta">${g.bank ? `<button class="kb pri" data-call>${icon('phone')}Рассчитать с менеджером</button>` : `<a class="kb pri" href="./#prog-${g.k}">${icon('calc')}Рассчитать платёж</a>`}<a class="kb" href="flats.html">${icon('search')}Подобрать квартиру</a></div>
      </div>
    </section>`;
  }).join('');
  $('#mFaq').innerHTML = FAQ.map(([q, a], i) => `<details ${i ? '' : 'open'}><summary>${q}<i class="rm"></i></summary><p>${a}</p></details>`).join('');

  /* ===== Калькулятор, «банк против 7-20-25», анкета предодобрения (06.12.2026) =====
     Ставки, взносы и сроки — только из PROGS (kit.js); «ориентировочно» — там, где у программы стоит ex. Новых цифр нет. */
  const CP = PROGS.filter(g => g.rate != null);                 // программы, по которым можно посчитать платёж
  const LIM = { cost: [10e6, 100e6], term: [5, 25], dpMax: 90 };
  const st = { cost: P0, dp: 20, term: 20, sort: 'pay' };
  const rd = x => Math.round(x / 1e3) * 1e3;
  const rub = x => fmt(rd(x)) + ' ₸';
  const yrs = n => { const m = n % 100, d = n % 10; return `${n} ${m > 10 && m < 15 ? 'лет' : d === 1 ? 'год' : d > 1 && d < 5 ? 'года' : 'лет'}`; };
  const dpSum = () => Math.round(st.cost * st.dp / 100 / 1e3) * 1e3;
  const calcP = (g, cost, dp, term) => {
    const L = cost * (1 - dp / 100), months = g.u === 'm' ? Math.min(term * 12, g.y[1]) : Math.min(term, g.y[1]) * 12;
    const pm = g.rate ? annuity(L, months / 12, g.rate / 100) : L / months;
    return { L, months, pm, over: pm * months - L, ok: dp + 1e-9 >= g.d[0], capped: months < term * 12 };
  };
  const termLbl = c => c.months % 12 === 0 && c.months >= 60 ? yrs(c.months / 12) : `${c.months} мес.`;
  /* ссылка в каталог: ЖК и способ оплаты — по программе (flats.js понимает zk, p, pay); цена «до» — введённая стоимость, округлённая вверх.
     Никогда не ведёт в пустой каталог: если под сумму квартир программы нет — ссылка на все квартиры программы (находка аудита №2) */
  const flatsURL = g => {
    const u = new URLSearchParams(), zk = !g.zkq && g.zk.length === 1 ? g.zk[0] : null, pay = g.k === 'inst' ? 'inst' : 'mort';
    const L = FLS.filter(f => (!zk || f.b === zk) && META[f.b].pay.includes(pay)), hi = Math.ceil(st.cost / 1e6);
    if (zk) u.set('zk', zk);
    if (L.some(f => f.p <= hi * 1e6) && hi < PR[1]) u.set('p', PR[0] + '-' + hi);
    u.set('pay', pay);
    return 'flats.html?' + u.toString().replace(/%2C/g, ',');
  };
  const slider = (id, lab, min, max, step) => `<input type="range" id="${id}" min="${min}" max="${max}" step="${step}" aria-label="${lab}, ползунок">`;
  const fillSl = r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%');

  $('#calc').innerHTML = `
    <div class="sec-h"><div><h2 id="calcH">Калькулятор ипотеки</h2></div><p>Меняйте стоимость, взнос и срок: платёж и переплата по каждой программе пересчитываются сразу.</p></div>
    <div class="ic-w">
      <div class="ic-in">
        <div class="iv iv-cost">
          <label for="icCost">Стоимость квартиры</label>
          <div class="iv-f"><input id="icCost" class="num" inputmode="numeric" autocomplete="off" aria-describedby="icCostE"><span>₸</span></div>
          ${slider('icCostR', 'Стоимость квартиры', 10e6, 100e6, 5e5)}
          <div class="iv-sx"><span>10 млн</span><span>100 млн</span></div>
          <span class="iv-cap">Цены «от» по ЖК</span>
          <div class="iv-ch" role="group" aria-label="Цена квартиры от">${['life', 'plaza', 'eco'].map(b => `<button type="button" data-cost="${ST[b].min}" aria-pressed="false"><b>${SHORT[b].replace('Alatau ', '').replace(' Residence', '')}</b><span class="num">${mln(ST[b].min)} ₸</span></button>`).join('')}</div>
          <small class="iv-e" id="icCostE" role="status"></small>
        </div>
        <div class="iv iv-dp">
          <label for="icDp">Первый взнос</label>
          <div class="iv-f2"><div class="iv-f"><input id="icDp" class="num" inputmode="numeric" autocomplete="off" aria-describedby="icDpE"><span>₸</span></div><div class="iv-f iv-pc"><input id="icPc" class="num" inputmode="decimal" autocomplete="off" aria-label="Первый взнос, проценты" aria-describedby="icDpE"><span>%</span></div></div>
          ${slider('icDpR', 'Первый взнос', 0, LIM.dpMax, 1)}
          <div class="iv-sx"><span>0%</span><span>90%</span></div>
          <div class="iv-ch iv-ch3" role="group" aria-label="Быстрый взнос">${[20, 30, 50].map(v => `<button type="button" data-dp="${v}" aria-pressed="false">${v}%</button>`).join('')}</div>
          <small class="iv-e" id="icDpE" role="status"></small>
        </div>
        <div class="iv iv-term">
          <label for="icTerm">Срок, лет</label>
          <div class="iv-f"><input id="icTerm" class="num" inputmode="numeric" autocomplete="off" aria-describedby="icTermE"><span>лет</span></div>
          ${slider('icTermR', 'Срок', LIM.term[0], LIM.term[1], 1)}
          <div class="iv-sx"><span>5 лет</span><span>25 лет</span></div>
          <div class="iv-ch iv-ch4" role="group" aria-label="Быстрый срок">${[10, 15, 20, 25].map(v => `<button type="button" data-term="${v}" aria-pressed="false">${v}</button>`).join('')}</div>
          <small class="iv-e" id="icTermE" role="status"></small>
        </div>
      </div>
      <div class="ic-out">
        <div class="ic-top"><p class="ic-sum num" id="icSum"></p><div class="iv-seg" role="group" aria-label="Сортировка программ"><button type="button" data-sort="pay" aria-pressed="true">По платежу</button><button type="button" data-sort="over" aria-pressed="false">По переплате</button></div></div>
        <div class="ic-grid" id="icGrid"></div>

      </div>
    </div>
    <p class="ic-note">${icon('info')}<span>Платёж аннуитетный: одинаковый каждый месяц, без страховки и комиссий банка. Ставки со словом «ориентировочно» — пример для расчёта, точную называет банк. Для накопительной ипотеки Freedom и скидок за оплату платёж считает менеджер: <a href="#freedom">условия Freedom</a>, <a href="#full">скидки</a>.</span></p>`;

  const els = { cost: $('#icCost'), costR: $('#icCostR'), dp: $('#icDp'), pc: $('#icPc'), dpR: $('#icDpR'), term: $('#icTerm'), termR: $('#icTermR') };
  const num = v => +String(v).replace(/\D/g, '');
  const setMsg = (id, t) => { $('#' + id).textContent = t; };
  const fmtIn = inp => { // число с пробелами, курсор остаётся у тех же цифр
    const pos = inp.selectionStart, before = inp.value.slice(0, pos).replace(/\D/g, '').length, n = num(inp.value);
    inp.value = n ? fmt(n).replace(/ /g, ' ') : '';
    let i = 0, k = 0; while (i < inp.value.length && k < before) { if (/\d/.test(inp.value[i])) k++; i++; }
    try { inp.setSelectionRange(i, i); } catch (e) {}
  };

  function drawCalc() {
    const rows = CP.map(g => { const c = calcP(g, st.cost, st.dp, st.term); return { g, c: c.ok ? c : { ...calcP(g, st.cost, g.d[0], st.term), ok: false } }; });
    rows.sort((a, b) => (a.c.ok === b.c.ok ? 0 : a.c.ok ? -1 : 1) || (st.sort === 'pay' ? a.c.pm - b.c.pm : a.c.over - b.c.over));
    const first = rows[0] && rows[0].c.ok ? rows[0].g.k : '';
    const L = st.cost - dpSum();
    $('#icSum').innerHTML = `<span>Кредит <b>${rub(L)}</b></span><span>Взнос <b>${rub(dpSum())}</b> · ${Math.round(st.dp * 10) / 10}%</span><span>Срок <b>${yrs(st.term)}</b></span>`;
    $('#icGrid').innerHTML = rows.map(({ g, c }) => {
      const rate = g.rate ? `Ставка ${g.rate}%${g.fixed ? ', фиксированная' : g.ex ? ', ориентировочно' : ''}` : 'Без процентов, ориентировочно';
      const need = Math.ceil(g.d[0]);
      return `<article class="ic${c.ok ? '' : ' no'}" data-k="${g.k}">
        <header><span class="ic-n"><img src="img/g/${PIMG[g.k]}.webp" alt=""><b>${g.t}</b></span>${g.k === first ? `<span class="tg tg-status">${st.sort === 'pay' ? 'Самый низкий платёж' : 'Меньше всего переплата'}</span>` : ''}</header>
        <p class="ic-r">${rate}</p>
        <div class="ic-pay num"><b>${rub(c.pm)}</b><span>${c.ok ? 'в месяц' : `Нужен взнос от ${need}%, сейчас ${Math.round(st.dp)}%`}</span></div>
        <dl class="ic-d num"><div><dt>Переплата</dt><dd>${mln(c.over)} ₸</dd></div><div><dt>Срок</dt><dd>${termLbl(c)}</dd></div><div><dt>Взнос от</dt><dd>${need}%</dd></div></dl>
        <p class="ic-w2">${c.capped ? `<span>Срок по программе — до ${termLbl({ months: g.u === 'm' ? g.y[1] : g.y[1] * 12 })}</span>` : ''}<span>${g.zkq || g.zk.length === 3 ? 'Во всех ЖК' : 'Только в ' + g.zk.map(b => SHORT[b]).join(', ')}</span></p>
        <div class="ic-a"><a class="kb" href="${flatsURL(g)}">${icon('search')}Квартиры под эту программу</a>${c.ok ? `<button type="button" class="lnk" data-apply="${g.k}">Подать заявку${icon('arrow')}</button>` : `<button type="button" class="lnk" data-setdp="${need}">Поставить взнос ${need}%${icon('arrow')}</button>`}</div>
      </article>`;
    }).join('');
    drawVs(); syncForm(); renderCmp(); drawStick(rows);
    $$('.mp').forEach(sec => { const g = PROGS.find(x => x.k === sec.id), pic = $('.mp-pic', sec); const o = $('.mp-pay', pic); if (o) o.remove(); pic.insertAdjacentHTML('beforeend', payBox(g)); });
  }
  function syncInputs(skip) {
    const sync = (inp, v) => { if (inp !== skip) inp.value = v; };
    sync(els.cost, fmt(st.cost).replace(/ /g, ' ')); els.costR.value = st.cost;
    sync(els.dp, fmt(dpSum()).replace(/ /g, ' ')); sync(els.pc, String(Math.round(st.dp * 10) / 10).replace('.', ',')); els.dpR.value = Math.round(st.dp);
    sync(els.term, String(st.term)); els.termR.value = st.term;
    [els.costR, els.dpR, els.termR].forEach(fillSl);
    $$('#calc [data-cost]').forEach(b => b.setAttribute('aria-pressed', Math.abs(+b.dataset.cost - st.cost) < 1));
    $$('#calc [data-dp]').forEach(b => b.setAttribute('aria-pressed', Math.abs(+b.dataset.dp - st.dp) < .05));
    $$('#calc [data-term]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.term === st.term));
    $$('#calc [data-sort]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sort === st.sort));
    P0 = st.cost;
  }
  const upd = skip => { syncInputs(skip); drawCalc(); };
  const clamp = (v, [a, b]) => Math.max(a, Math.min(b, v));

  // ввод цифрами: пока число вне границ — понятная подсказка и прежний расчёт; на выходе из поля значение подтягивается к границе
  els.cost.addEventListener('input', () => {
    fmtIn(els.cost); const v = num(els.cost.value), bad = v < LIM.cost[0] || v > LIM.cost[1];
    els.cost.setAttribute('aria-invalid', bad); setMsg('icCostE', bad ? 'Стоимость — от 10 до 100 млн ₸' : '');
    if (!bad) { st.cost = v; upd(els.cost); }
  });
  els.dp.addEventListener('input', () => {
    fmtIn(els.dp); const v = num(els.dp.value), bad = v > st.cost * LIM.dpMax / 100;
    els.dp.setAttribute('aria-invalid', bad); setMsg('icDpE', bad ? 'Взнос — не больше 90% стоимости' : '');
    if (!bad) { st.dp = v / st.cost * 100; upd(els.dp); }
  });
  els.pc.addEventListener('input', () => {
    els.pc.value = els.pc.value.replace(/[^\d,.]/g, '').replace('.', ','); const v = parseFloat(els.pc.value.replace(',', '.')) || 0, bad = v > LIM.dpMax;
    els.pc.setAttribute('aria-invalid', bad); setMsg('icDpE', bad ? 'Взнос — не больше 90% стоимости' : '');
    if (!bad) { st.dp = v; upd(els.pc); }
  });
  els.term.addEventListener('input', () => {
    els.term.value = els.term.value.replace(/\D/g, '').slice(0, 2); const v = +els.term.value, bad = v < LIM.term[0] || v > LIM.term[1];
    els.term.setAttribute('aria-invalid', bad); setMsg('icTermE', els.term.value && bad ? 'Срок — от 5 до 25 лет' : '');
    if (!bad && els.term.value) { st.term = v; upd(els.term); }
  });
  /* выход из поля: неверное число не откатывается молча — подставляем ближайшее допустимое и пишем рядом, что и почему поставили (находка аудита) */
  const done = (inp, id, t) => { inp.setAttribute('aria-invalid', 'false'); setMsg(id, t); upd(); };
  els.cost.addEventListener('blur', () => {
    const v = num(els.cost.value);
    if (!els.cost.value.trim()) return done(els.cost, 'icCostE', `Стоимость не указана, оставили ${rub(st.cost)}`);
    if (v < LIM.cost[0]) { st.cost = LIM.cost[0]; return done(els.cost, 'icCostE', `Меньше 10 млн ₸ не считаем, поставили ${rub(st.cost)}`); }
    if (v > LIM.cost[1]) { st.cost = LIM.cost[1]; return done(els.cost, 'icCostE', `Больше 100 млн ₸ не считаем, поставили ${rub(st.cost)}`); }
    st.cost = v; done(els.cost, 'icCostE', '');
  });
  els.dp.addEventListener('blur', () => {
    const v = num(els.dp.value);
    if (v > st.cost * LIM.dpMax / 100) { st.dp = LIM.dpMax; return done(els.dp, 'icDpE', `Взнос — не больше 90% стоимости, поставили ${rub(dpSum())}`); }
    st.dp = v / st.cost * 100; done(els.dp, 'icDpE', '');
  });
  els.pc.addEventListener('blur', () => {
    const v = parseFloat(els.pc.value.replace(',', '.'));
    if (!els.pc.value.trim() || isNaN(v)) return done(els.pc, 'icDpE', `Процент не указан, оставили ${Math.round(st.dp * 10) / 10}%`);
    if (v > LIM.dpMax) { st.dp = LIM.dpMax; return done(els.pc, 'icDpE', 'Взнос — не больше 90% стоимости, поставили 90%'); }
    st.dp = v; done(els.pc, 'icDpE', '');
  });
  els.term.addEventListener('blur', () => {
    const v = +els.term.value;
    if (!els.term.value) return done(els.term, 'icTermE', `Срок не указан, оставили ${yrs(st.term)}`);
    if (v < LIM.term[0]) { st.term = LIM.term[0]; return done(els.term, 'icTermE', `Срок — от 5 до 25 лет, поставили ${yrs(st.term)}`); }
    if (v > LIM.term[1]) { st.term = LIM.term[1]; return done(els.term, 'icTermE', `Срок — от 5 до 25 лет, поставили ${yrs(st.term)}`); }
    st.term = v; done(els.term, 'icTermE', '');
  });
  els.costR.addEventListener('input', () => { st.cost = +els.costR.value; setMsg('icCostE', ''); upd(); });
  els.dpR.addEventListener('input', () => { st.dp = +els.dpR.value; setMsg('icDpE', ''); upd(); });
  els.termR.addEventListener('input', () => { st.term = +els.termR.value; setMsg('icTermE', ''); upd(); });
  $('#calc').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.cost) { st.cost = +b.dataset.cost; setMsg('icCostE', ''); upd(); }
    else if (b.dataset.dp) { st.dp = +b.dataset.dp; setMsg('icDpE', ''); upd(); }
    else if (b.dataset.term) { st.term = +b.dataset.term; setMsg('icTermE', ''); upd(); }
    else if (b.dataset.setdp) { st.dp = +b.dataset.setdp; setMsg('icDpE', ''); upd(); }
    else if (b.dataset.sort) { st.sort = b.dataset.sort; upd(); }
    else if (b.dataset.apply) openApply(b.dataset.apply);
  });


  /* закреплённая сводка на телефоне: пока человек в блоке ввода, лучший платёж виден над нижней полосой */
  const stk = document.createElement('div'); stk.className = 'ic-stk'; stk.hidden = true;
  stk.innerHTML = '<p class="num"><b id="stkN"></b><span id="stkP"></span></p><a class="kb pri" href="#icGrid" id="stkL">К программам</a>';
  document.body.appendChild(stk);
  function drawStick(rows) { const r = rows.find(x => x.c.ok); $('#stkN').textContent = r ? r.g.t : ''; $('#stkP').innerHTML = r ? `${rub(r.c.pm)} <small>в месяц</small>` : ''; stk.classList.toggle('none', !r); }
  $('#stkL').onclick = e => { e.preventDefault(); S_.scrollToEl($('#icGrid')); };
  const vis = { in: false, grid: false }, mq = matchMedia('(max-width:700px)');
  const place = () => {
    const tb = document.querySelector('.tabbar'), on = tb && getComputedStyle(tb).display !== 'none', top = on ? tb.getBoundingClientRect().top : innerHeight;
    stk.style.bottom = (innerHeight - top + 8) + 'px'; stk.hidden = !(mq.matches && vis.in && !vis.grid && !stk.classList.contains('none'));
  };
  const sio = new IntersectionObserver(es => { es.forEach(e => { vis[e.target.id === 'icGrid' ? 'grid' : 'in'] = e.isIntersecting; }); place(); });
  sio.observe($('.ic-in')); sio.observe($('#icGrid'));
  addEventListener('resize', place); mq.addEventListener('change', place);

  /* ---- банк против 7-20-25 ---- */
  const G7 = PROGS.find(g => g.k === '7'), GB = PROGS.find(g => g.k === 'market');
  $('#vs').innerHTML = `<div class="sec-h"><div><h2 id="vsH">Банк против 7-20-25: платёж и экономия</h2></div><p>Одна квартира, один срок. Разница только в ставке: у банка она ориентировочная, у госпрограммы — 7% на весь срок.</p></div><div class="vs" id="vsBox"></div>`;
  function drawVs() {
    const dp = Math.max(st.dp, G7.d[0]), term = Math.min(st.term, 25), a = calcP(GB, st.cost, dp, term), b = calcP(G7, st.cost, dp, term);
    const tot = Math.max(a.L + a.over, b.L + b.over), bar = c => `<div class="vs-bar" role="img" aria-label="Долг ${rub(c.L)}, переплата ${rub(c.over)}"><i style="width:${(c.L / tot * 100).toFixed(1)}%"></i><i class="o" style="width:${(c.over / tot * 100).toFixed(1)}%"></i></div>`;
    const col = (g, c, cls) => `<div class="vs-c ${cls}"><h3>${g.t}</h3><p class="ic-r">Ставка ${g.rate}%${g.ex ? ', ориентировочно' : ', фиксированная'}</p><div class="ic-pay num"><b>${rub(c.pm)}</b><span>в месяц</span></div>${bar(c)}<p class="vs-o num">Переплата за ${yrs(term)}: <b>${mln(c.over)} ₸</b></p></div>`;
    $('#vsBox').innerHTML = `${col(GB, a, 'bank')}${col(G7, b, 'gov')}
      <div class="vs-r"><div><span>Платёж ниже на</span><b class="num">${rub(a.pm - b.pm)}</b><small>каждый месяц</small></div><div><span>Экономия за весь срок</span><b class="num">${mln(a.over - b.over)} ₸</b><small>${yrs(term)}, взнос ${Math.round(dp * 10) / 10}%</small></div>
        <a class="kb pri" href="${flatsURL(G7)}">${icon('search')}Квартиры по 7-20-25</a></div>
      <p class="ic-note">${icon('info')}<span>7-20-25 сейчас доступна в ${SHORT.eco}; подойдёт ли конкретная квартира, подтвердит банк. Взнос для сравнения — не меньше ${G7.d[0]}%, срок — не больше 25 лет.</span></p>`;
  }

  /* ---- анкета предодобрения ---- */
  const zkOpt = ['life', 'plaza', 'eco'];
  $('#apply').innerHTML = `
    <div class="sec-h"><div><h2 id="applyH">Анкета предодобрения</h2></div><p>Оставьте цифры из калькулятора и телефон. Менеджер подаст заявку в банки и вернётся с ответом.</p></div>
    <form class="ia" id="iaForm" novalidate>
      <div class="ia-g">
        <div class="ia-fld"><label for="iaZk">Жилой комплекс</label><select id="iaZk"><option value="">Пока не выбрал</option>${zkOpt.map(b => `<option value="${b}">${SHORT[b]}</option>`).join('')}</select></div>
        <div class="ia-fld"><label for="iaProg">Программа</label><select id="iaProg"><option value="">Подберёт менеджер</option>${PROGS.map(g => `<option value="${g.k}">${g.t}</option>`).join('')}</select></div>
        <div class="ia-fld"><label for="iaTerm">Срок, лет</label><input id="iaTerm" class="num" inputmode="numeric" autocomplete="off" aria-describedby="iaTermE"><small class="ia-e" id="iaTermE" role="status"></small></div>
        <div class="ia-fld"><label for="iaCost">Стоимость квартиры, ₸</label><input id="iaCost" class="num" inputmode="numeric" autocomplete="off" placeholder="Например, 30 000 000" aria-describedby="iaCostE"><small class="ia-e" id="iaCostE" role="status"></small></div>
        <div class="ia-fld"><label for="iaDp">Первый взнос, ₸</label><input id="iaDp" class="num" inputmode="numeric" autocomplete="off" placeholder="Можно 0" aria-describedby="iaDpE"><small class="ia-e" id="iaDpE" role="status"></small></div>
        <div class="ia-fld"><label for="iaName">Имя <span>(по желанию)</span></label><input id="iaName" autocomplete="name" placeholder="Как к вам обращаться"></div>
        <div class="ia-fld ia-ph"><label for="iaPh">Телефон</label><input id="iaPh" class="ph" inputmode="tel" autocomplete="tel" placeholder="+7 7__ ___ __ __"></div>
        <div class="ia-go"><button class="kb pri" type="submit" id="iaBtn"><span class="ia-ic">${icon('send')}</span><span class="ia-t">Отправить анкету</span></button></div>
      </div>
      <div class="ia-net" id="iaNet" role="alert" hidden>${icon('info')}<p><b>Нет сети.</b> Анкета не отправлена, данные в форме сохранены. Проверьте интернет и повторите.</p><button type="button" class="kb" id="iaRetry">Повторить</button></div>
    </form>
    <div class="ia-ok" id="iaOk" role="status" hidden></div>`;
  const F = { zk: $('#iaZk'), prog: $('#iaProg'), term: $('#iaTerm'), cost: $('#iaCost'), dp: $('#iaDp'), name: $('#iaName'), ph: $('#iaPh') };
  K.phoneMask(F.ph);
  const touched = new Set(), spaced = n => (n ? fmt(n).replace(/ /g, ' ') : '');
  function syncForm() {
    if (!touched.has('cost')) F.cost.value = spaced(st.cost);
    if (!touched.has('dp')) F.dp.value = st.dp ? spaced(dpSum()) : '0';
    if (!touched.has('term')) F.term.value = st.term;
  }
  ['cost', 'dp', 'term'].forEach(k => F[k].addEventListener('input', () => { touched.add(k); if (k !== 'term') fmtIn(F[k]); else F[k].value = F[k].value.replace(/\D/g, '').slice(0, 2); F[k].removeAttribute('aria-invalid'); $('#ia' + k[0].toUpperCase() + k.slice(1) + 'E').textContent = ''; hintProg(); }));
  const hintProg = () => {
    const g = PROGS.find(x => x.k === F.prog.value), c = num(F.cost.value), d = num(F.dp.value), e = $('#iaDpE');
    if (e.textContent && F.dp.getAttribute('aria-invalid')) return;
    e.className = 'ia-e'; e.textContent = '';
    if (g && g.d && c && d / c * 100 + 1e-9 < g.d[0]) { e.className = 'ia-e warn'; e.textContent = `По программе «${g.t}» взнос от ${g.d[0]}%.`; }
  };
  F.prog.addEventListener('change', hintProg);
  function openApply(k) {
    touched.clear(); syncForm(); F.prog.value = k || ''; if (k && !PROGS.find(g => g.k === k).zkq && PROGS.find(g => g.k === k).zk.length === 1) F.zk.value = PROGS.find(g => g.k === k).zk[0];
    hintProg(); S_.scrollToEl($('#apply')); setTimeout(() => F.ph.focus({ preventScroll: true }), 450);
  }
  let busy = false;
  const net = $('#iaNet'), btn = $('#iaBtn'), setBusy = on => { busy = on; btn.disabled = on; btn.setAttribute('aria-busy', on); btn.classList.toggle('load', on); $('.ia-t', btn).textContent = on ? 'Отправляем…' : 'Отправить анкету'; };
  const bad = (inp, msgId, t) => { inp.setAttribute('aria-invalid', 'true'); $('#' + msgId).className = 'ia-e'; $('#' + msgId).textContent = t; };
  function validate() {
    const errs = [], c = num(F.cost.value), d = num(F.dp.value), t = +F.term.value;
    ['iaTermE', 'iaCostE', 'iaDpE'].forEach(id => { $('#' + id).textContent = ''; }); [F.cost, F.dp, F.term].forEach(i => i.removeAttribute('aria-invalid'));
    if (!F.term.value || t < 5 || t > 25) { bad(F.term, 'iaTermE', 'Срок — от 5 до 25 лет'); errs.push(F.term); }
    if (!c || c < LIM.cost[0] || c > LIM.cost[1]) { bad(F.cost, 'iaCostE', c ? 'Стоимость — от 10 до 100 млн ₸' : 'Укажите стоимость квартиры'); errs.push(F.cost); }
    if (!F.dp.value) { bad(F.dp, 'iaDpE', 'Укажите первый взнос, можно 0'); errs.push(F.dp); }
    else if (c && d > c * LIM.dpMax / 100) { bad(F.dp, 'iaDpE', 'Взнос — не больше 90% стоимости'); errs.push(F.dp); }
    const phOk = F.ph.value.replace(/\D/g, '').length === 11; F.ph.classList.toggle('bad', !phOk); if (!phOk) errs.push(F.ph);
    const order = [F.zk, F.prog, F.term, F.cost, F.dp, F.name, F.ph]; return order.find(x => errs.includes(x)) || null;
  }
  $('#iaForm').addEventListener('submit', e => {
    e.preventDefault(); if (busy) return;               // второе нажатие, пока идёт отправка, ничего не делает
    const first = validate(); if (first) { first.focus(); return; }
    net.hidden = true; setBusy(true);
    setTimeout(() => {
      if (!navigator.onLine) { setBusy(false); net.hidden = false; return; }
      const g = PROGS.find(x => x.k === F.prog.value), c = num(F.cost.value), d = num(F.dp.value), nm = F.name.value.trim().replace(/[<>&"]/g, '');
      $('#iaOk').innerHTML = `${icon('check')}<div><h3><span>Анкета принята</span>${nm ? `<span>, ${nm}</span>` : ''}</h3><p>Менеджер позвонит в рабочее время: <b class="num">${F.ph.value.replace(/ /g, ' ')}</b></p>
        <ul class="num"><li>Жилой комплекс<b>${F.zk.value ? SHORT[F.zk.value] : 'ещё не выбран'}</b></li><li>Программа<b>${g ? g.t : 'подберёт менеджер'}</b></li><li>Стоимость<b>${fmt(c)} ₸</b></li><li>Первый взнос<b>${fmt(d)} ₸</b></li><li>Срок<b>${yrs(+F.term.value)}</b></li></ul><button type="button" class="kb" id="iaAgain">Заполнить заново</button></div>`;
      // заявка уходит и в кабинет («Мои заявки»): 'bq-leads' — тот же ключ и порядок, что у окон звонка в kit.js; k: 'mort' — анкета на ипотеку (cab.js показывает её поля)
      try { const L = K.store('bq-leads'); K.store('bq-leads', [{ k: 'mort', at: Date.now(), zk: F.zk.value || null, prog: g ? g.k : null, cost: c, dp: d, term: +F.term.value }, ...(Array.isArray(L) ? L : [])].slice(0, 50)); } catch (x) {}
      $('#iaOk').hidden = false; $('#iaForm').hidden = true; setBusy(false); $('#iaOk').scrollIntoView({ block: 'nearest' });
      $('#iaAgain').onclick = () => { $('#iaOk').hidden = true; $('#iaForm').hidden = false; F.ph.focus(); };
    }, 900);
  });
  $('#iaRetry').onclick = () => $('#iaForm').requestSubmit();
  window.addEventListener('online', () => { net.hidden = true; });
  upd();

  // подсветка текущей программы во вкладках
  const tabs = $$('#mTabs a');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) tabs.forEach(a => a.setAttribute('aria-selected', a.dataset.k === e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  $$('.mp').forEach(s => io.observe(s));
  S_.start();
})();
