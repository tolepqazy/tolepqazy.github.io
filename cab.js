/* Личный кабинет (прототип, 06.12.2026). Владелица: «и где личный кабинет?».
   Вход по номеру и коду — без сервера: подходит любой код из 4 цифр, состояние «вошёл» лежит в этом браузере (localStorage 'bq-cab').
   Разделы берут то, что сайт уже хранит в браузере:
     избранное 'bq-fav' (порядок = дата добавления), сравнение 'bq-cmp', заметки 'bq-note-<id>' (kit.js), просмотренные 'bq-seen'.
   Новые ключи, которые пока пишет только кабинет:
     'bq-saved'  — подборки [{ q: 'r=2&zk=life', at: время }] (q — параметры каталога flats.html);
     'bq-leads'  — заявки [{ k: 'call'|'visit'|'book'|'lead', at: время, f: id квартиры?, note?: текст }] — формы сайта пока их не сохраняют;
     'bq-cab-sort' — сортировка избранного.
   ?demo=empty|one|many|long — показать все состояния на примерах (в браузер ничего не пишется).
   Телефон (≤760): список разделов → раздел отдельным экраном. Планшет (761–1100): вкладки сверху. Компьютер: меню слева. */
(() => {
  const { ZK, fmt, mln, area, roomsWord, plural, monthly, R } = window.BQX;
  const K = window.BQK, { icon, SHORT, META } = K;
  const S_ = window.BQS, { $, $$ } = S_;
  const FL = window.BQ.flats, byId = id => FL.find(f => f.id === +id);
  const root = $('#cab');
  const LS = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NOTE_MAX = 90;
  const pageURL = (h = '') => location.pathname + location.search + (h ? '#' + h : '');
  const flatURL = f => R.url('flat.html#flat-' + f.id);
  // адрес кабинета целиком (для ссылки-приглашения): на готовом сайте /kabinet/ (/kz/kabinet/), в прототипе cabinet.html
  const cabURL = () => R.PRETTY ? location.origin + (window.BQI && BQI.lang === 'kz' ? '/kz' : '') + '/kabinet/' : new URL('cabinet.html', location.href).href.split('?')[0];

  /* ---------- вход ---------- */
  const auth = () => { try { return JSON.parse(LS.get('bq-cab') || 'null'); } catch (e) { return null; } };
  const maskPh = d => `+7 ${d.slice(0, 3)} ••• •• ${d.slice(8, 10)}`; // храним только маску: полный номер браузеру не нужен

  /* ---------- примеры для показа состояний ---------- */
  const DEMO = (new URLSearchParams(location.search).get('demo') || '').replace(/[^a-z]/g, '');
  const DEMOS = [['', 'Мои данные'], ['empty', 'Пусто'], ['one', 'Одна запись'], ['many', 'Много'], ['long', 'Длинный текст']];
  const H = 36e5, DAY = 24 * H, now = Date.now();
  function makeDemo(k) {
    const by = [...FL].sort((a, b) => a.id - b.id), pick = n => Array.from({ length: Math.min(n, by.length) }, (_, i) => by[Math.floor(i * by.length / n)].id);
    const longF = [...FL].filter(f => f.b === 'plaza').sort((a, b) => b.p - a.p).slice(0, 2).map(f => f.id); // самое длинное название ЖК и цена
    const N = { empty: 0, one: 1, many: 12, long: 2 }[k] ?? 0, ids = k === 'long' ? longF : pick(N);
    const LONGNOTE = 'Спросить про кладовую у лифта, парковку на две машины и когда откроют садик во дворе';
    const notes = ['Спросить про парковку', 'Светлая кухня, окна во двор', 'Маме понравилась планировка', 'Сравнить с соседним этажом', 'Узнать про рассрочку', 'Посмотреть вживую в субботу'];
    const D = {
      fav: ids.slice(),
      cmp: ids.slice(0, k === 'many' ? 4 : k === 'long' ? 2 : N),
      notes: (k === 'many' ? ids.slice(0, 6) : ids.slice(0, k === 'long' ? 1 : N)).map((id, i) => ({ id, t: k === 'long' ? LONGNOTE : notes[i % notes.length] })),
      seen: (k === 'many' ? pick(8) : ids).slice(),
      saved: [],
      leads: [], fam: [], docs: []
    };
    const SV = ['r=2&zk=life', 'r=1&p=15-25', 'r=3,4&a=80-140', 'zk=plaza&pay=inst', 'ready=done'];
    D.saved = (k === 'many' ? SV : k === 'long' ? ['zk=plaza&r=3,4&p=60-120&a=90-140&pay=inst&nf=1&nl=1'] : SV.slice(0, N)).map((q, i) => ({ q, at: now - (i + 1) * DAY * 2 }));
    const LK = [['visit', ids[0]], ['call'], ['book', ids[1]], ['lead'], ['visit', ids[2]], ['call']];
    D.leads = (k === 'many' ? LK : k === 'long' ? [['book', ids[0]], ['lead', null, 'Ищем трёхкомнатную квартиру для большой семьи: рядом школа и садик, не первый и не последний этаж, с кладовой и машиноместом']] : LK.slice(0, N))
      .map(([kk, f, note], i) => ({ k: kk, f: f || null, note: note || '', at: now - i * DAY * 1.5 - 2 * H }));
    const FM = [['[Айгерим]', 'Жена', 'joined'], ['[Мама]', 'Мама', 'sent'], ['[Ерлан]', 'Брат', 'joined'], ['[Дана]', 'Дочь', 'sent']];
    D.fam = (k === 'many' ? FM : k === 'long' ? [['[Айгерим-Гульнара Сарсенбаевна]', 'Тётя по маминой линии', 'sent']] : FM.slice(0, N)).map(([n, r, s]) => ({ n, r, s }));
    const DC = [['Договор долевого участия', 'pdf'], ['График платежей', 'pdf'], ['Квитанция о брони', 'pdf'], ['Акт приёма-передачи', 'pdf']];
    D.docs = (k === 'many' ? DC : k === 'long' ? [['Дополнительное соглашение к договору долевого участия об изменении графика платежей', 'pdf']] : DC.slice(0, N)).map(([t], i) => ({ t, at: now - (i + 3) * DAY }));
    return D;
  }
  const D = DEMO && DEMOS.some(([k]) => k === DEMO) ? makeDemo(DEMO) : null;

  /* ---------- данные: настоящие (этот браузер) или пример ---------- */
  const noteKeys = () => { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^bq-note-\d+$/.test(k)) out.push(+k.slice(8)); } } catch (e) {} return out; };
  const store = k => { try { return JSON.parse(LS.get(k) || '[]') || []; } catch (e) { return []; } };
  const data = {
    fav: () => D ? D.fav : [...S_.fav],
    cmp: () => D ? D.cmp : [...K.cmp],
    notes: () => D ? D.notes : noteKeys().map(id => ({ id, t: LS.get('bq-note-' + id) || '' })).filter(n => n.t),
    seen: () => D ? D.seen : store('bq-seen'),
    saved: () => D ? D.saved : store('bq-saved'),
    leads: () => D ? D.leads : store('bq-leads'),
    fam: () => D ? D.fam : [],
    docs: () => D ? D.docs : []
  };
  const act = {
    favDel(id) { if (D) D.fav = D.fav.filter(x => x !== id); else if (S_.fav.has(id)) S_.favToggle(id); },
    favPut(id, idx) {
      if (D) { D.fav.splice(idx, 0, id); return; }
      if (!S_.fav.has(id)) S_.favToggle(id);
      const a = [...S_.fav].filter(x => x !== id); a.splice(idx, 0, id); S_.fav.clear(); a.forEach(x => S_.fav.add(x)); K.store('bq-fav', a); // вернуть на прежнее место в списке
    },
    cmpSet(ids) { if (D) { D.cmp = ids; return; } [...K.cmp].forEach(id => K.cmpToggle(id)); ids.forEach(id => K.cmpToggle(id)); },
    noteSet(id, t) { if (D) { const n = D.notes.find(x => x.id === id); if (t) { if (n) n.t = t; else D.notes.unshift({ id, t }); } else D.notes = D.notes.filter(x => x.id !== id); return; } LS.set('bq-note-' + id, t || null); },
    seenSet(ids) { if (D) D.seen = ids; else K.store('bq-seen', ids); },
    savedSet(L) { if (D) D.saved = L; else K.store('bq-saved', L); },
    leadsSet(L) { if (D) D.leads = L; else K.store('bq-leads', L); }
  };

  /* ---------- общие кусочки ---------- */
  const ago = t => { const d = new Date(t), td = new Date(); const p2 = x => String(x).padStart(2, '0'), hm = `${p2(d.getHours())}:${p2(d.getMinutes())}`;
    const day = Math.round((new Date(td.getFullYear(), td.getMonth(), td.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / DAY);
    return day === 0 ? `сегодня, ${hm}` : day === 1 ? `вчера, ${hm}` : `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()}`; };
  const pic = f => `<a class="cb-pic" href="${flatURL(f)}" tabindex="-1" aria-hidden="true"><img src="${f.pl}" alt="" loading="lazy"></a>`;
  const ttl = f => `<a class="cb-t" href="${flatURL(f)}">${roomsWord(f.r)}, ${area(f.a)} м²</a>`;
  const sub = f => `<span class="cb-s"><span class="cb-zk">${SHORT[f.b]}</span><span>${f.fl} этаж · кв. ${f.n}</span></span>`;
  const price = f => `<span class="cb-p"><b class="num">${fmt(f.p)} ₸</b><small class="num">${fmt(f.m2)} ₸/м²</small></span>`;
  const tile = f => `<a class="cb-tile" href="${flatURL(f)}"><span class="cb-pic"><img src="${f.pl}" alt="" loading="lazy"></span><b>${roomsWord(f.r)}</b><span class="cb-s"><span class="num">${area(f.a)} м²</span><span class="cb-zk">${SHORT[f.b]}</span></span><em class="num">${mln(f.p)} ₸</em></a>`;
  const empty = (ic, h, p, btn) => `<div class="cb-empty"><span class="cb-eic">${icon(ic)}</span><div><b>${h}</b><p>${p}</p></div>${btn ? `<div class="cb-ea">${btn}</div>` : ''}</div>`;
  const gone = (id, extra = '') => `<div class="cb-row cb-gone"><span class="cb-pic cb-nopic">${icon('home')}</span><div class="cb-i"><b class="cb-t">Квартира снята с продажи</b><span class="cb-s"><span>Её купили или забронировали</span></span>${extra}</div></div>`;
  let undo = null, undoT = 0; // одна отмена на раздел: «Убрали … · Вернуть»
  const setUndo = (sec, text, fn) => { undo = { sec, text, fn }; clearTimeout(undoT); undoT = setTimeout(() => { undo = null; paint(); }, 7000); };
  const undoBar = sec => undo && undo.sec === sec ? `<div class="cb-undo" role="status"><span>${undo.text}</span><button type="button" class="lnk" data-undo>Вернуть</button></div>` : '';

  /* ---------- подборки: из параметров каталога — понятные слова и сколько квартир сейчас ---------- */
  /* все параметры каталога, которые пишет flats.js (catQ): zk r pm m p a fl m2 due ent nf nl deal ready pay near has sort — подписи и счёт как в каталоге (находка аудита №8) */
  const RW = r => r === 4 ? '4+ комнаты' : `${r}-комнатные`;
  const HASN = { face: [/face/i, 'Face ID'], ceil: [/потол/i, 'Потолки 3 м'], yard: [/двор/i, 'Закрытый двор'], park: [/паркинг/i, 'Паркинг'], kids: [/детск|кино/i, 'Кинорум и детская'] }; // как HAS в flats.js
  const DUEN = Object.fromEntries(K.ORDER.map(b => K.due(b)).map(d => [d.k, d]));
  const two = v => { const m = (v || '').match(/^(\d+)-(\d+)$/); return m ? [+m[1], +m[2]] : null; };
  const list = v => (v || '').split(',').filter(Boolean);
  function describe(q) {
    const u = new URLSearchParams(q), P = [];
    if (ZK[u.get('zk')]) P.push(['zk', SHORT[u.get('zk')]]);
    const rs = list(u.get('r')).filter(x => /^[1-4]$/.test(x)).map(Number).sort();
    if (rs.length === 1) P.push(['', RW(rs[0])]); else if (rs.length) P.push(['', `Комнат: ${rs.map(x => x === 4 ? '4+' : x).join(', ')}`]);
    const rg = (v, unit) => { const m = two(v); return m ? `${m[0]}–${m[1]} ${unit}` : null; };
    if (u.get('pm') === 'month' && two(u.get('m'))) P.push(['', `Платёж ${rg(u.get('m'), 'тыс ₸ в месяц')}`]);
    else if (rg(u.get('p'), 'млн ₸')) P.push(['', rg(u.get('p'), 'млн ₸')]);
    if (rg(u.get('a'), 'м²')) P.push(['', rg(u.get('a'), 'м²')]);
    if (rg(u.get('fl'), 'этаж')) P.push(['', rg(u.get('fl'), 'этаж')]);
    if (rg(u.get('m2'), 'тыс ₸ за м²')) P.push(['', rg(u.get('m2'), 'тыс ₸ за м²')]);
    list(u.get('due')).filter(k => DUEN[k]).forEach(k => P.push(['', k === 'done' ? 'Дом сдан' : 'Сдача ' + DUEN[k].t]));
    const ent = list(u.get('ent')).filter(x => /^\d+$/.test(x)); if (ent.length) P.push(['', (ent.length > 1 ? 'Подъезды ' : 'Подъезд ') + ent.join(', ')]);
    if (u.get('pay') === 'inst') P.push(['', 'Рассрочка']); else if (u.get('pay') === 'mort') P.push(['', 'Ипотека']);
    if (u.get('ready') === 'done') P.push(['', 'Дом сдан']); else if (u.get('ready') === 'build') P.push(['', 'Строится']);
    if (u.has('nf')) P.push(['', 'Не первый этаж']); if (u.has('nl')) P.push(['', 'Не последний этаж']);
    if (u.has('deal')) P.push(['', 'Цена ниже средней']);
    list(u.get('near')).filter(n => K.NEARN[n]).forEach(n => P.push(['', 'Рядом: ' + K.NEARN[n]]));
    list(u.get('has')).filter(h => HASN[h]).forEach(h => P.push(['', HASN[h][1]]));
    if (!P.length) P.push(['', 'Все квартиры']);
    return P;
  }
  // сколько квартир сейчас под подборку — те же условия, что matchF в flats.js (скрытые квартиры тоже не считаются)
  function countQ(q) {
    const u = new URLSearchParams(q);
    if ([...u.keys()].some(k => !/^(zk|r|pm|m|p|a|fl|m2|due|ent|nf|nl|deal|ready|pay|near|has|sort)$/.test(k))) return null; // условия, которые здесь не посчитать
    const hid = new Set(K.hidGet ? K.hidGet() : []), zk = ZK[u.get('zk')] ? u.get('zk') : null;
    const rs = list(u.get('r')).map(Number), p = two(u.get('p')), m = u.get('pm') === 'month' ? two(u.get('m')) : null, a = two(u.get('a')), fl = two(u.get('fl')), m2 = two(u.get('m2'));
    const due = list(u.get('due')), ent = list(u.get('ent')).map(Number), near = list(u.get('near')), has = list(u.get('has')).filter(h => HASN[h]);
    return FL.filter(f => !hid.has(f.id) && (!zk || f.b === zk) && (!rs.length || rs.includes(Math.min(f.r, 4)))
      && (m ? (monthly(f.p, f.b) >= m[0] * 1000 && monthly(f.p, f.b) <= m[1] * 1000) : (!p || (f.p >= p[0] * 1e6 && f.p <= p[1] * 1e6)))
      && (!a || (f.a >= a[0] && f.a < a[1] + 1)) && (!fl || (f.fl >= fl[0] && f.fl <= fl[1])) && (!m2 || (f.m2 >= m2[0] * 1000 && f.m2 <= m2[1] * 1000 + 999))
      && (!due.length || due.includes(K.due(f.b).k)) && (!zk || !ent.length || ent.includes(f.e))
      && (!u.get('pay') || META[f.b].pay.includes(u.get('pay'))) && (!u.get('ready') || K.status(f.b).k === u.get('ready'))
      && (!u.has('nf') || f.fl > 2) && (!u.has('nl') || !K.floorsOf(f) || f.fl < K.floorsOf(f)) && (!u.has('deal') || K.delta(f) <= -8)
      && near.every(n => K.nearMin(f.b, n) <= 12) && has.every(h => ZK[f.b].benefits.some(x => HASN[h][0].test(x)))).length;
  }
  // готовые подборки из настоящих данных: показываем только те, где есть квартиры
  const SUGG = (() => {
    const med = r => { const L = FL.filter(f => Math.min(f.r, 4) === r).map(f => f.p).sort((a, b) => a - b); return L.length ? L[Math.floor(L.length / 2)] : 0; };
    const lo1 = Math.floor(Math.min(...FL.map(f => f.p)) / 1e6), m1 = Math.ceil(med(1) / 1e6), amax = Math.ceil(Math.max(...FL.map(f => f.a)));
    return [`r=1&p=${lo1}-${m1}`, 'zk=life&r=2', `r=3,4&a=80-${amax}`, 'zk=plaza&pay=inst'].filter(q => countQ(q) > 0);
  })();

  /* ---------- разделы ---------- */
  const SORTS = [['new', 'Сначала новые'], ['old', 'Сначала старые'], ['cheap', 'Сначала дешевле'], ['dear', 'Сначала дороже'], ['big', 'Больше площадь'], ['small', 'Меньше площадь']];
  let sortK = LS.get('bq-cab-sort') || 'new'; if (!SORTS.some(([k]) => k === sortK)) sortK = 'new';
  let editNote = null;
  const n = {
    fav: () => data.fav().length, cmp: () => data.cmp().filter(byId).length, notes: () => data.notes().length, seen: () => data.seen().filter(byId).length,
    saved: () => data.saved().length, leads: () => data.leads().length, fam: () => data.fam().length, docs: () => data.docs().length
  };
  const SEC = [
    { id: 'fav', i: 'heart', t: 'Избранное', s: () => n.fav() ? K.kv(n.fav()) : 'Пусто' },
    { id: 'cmp', i: 'compare', t: 'Сравнение', s: () => n.cmp() ? `${n.cmp()} из 4` : 'Пусто' },
    { id: 'notes', i: 'pen', t: 'Заметки', s: () => n.notes() ? `${n.notes()} ${plural(n.notes(), 'заметка', 'заметки', 'заметок')}` : 'Пусто' },
    { id: 'seen', i: 'eye', t: 'Просмотренные', s: () => n.seen() ? K.kv(n.seen()) : 'Пусто' },
    { id: 'saved', i: 'filter', t: 'Подборки', s: () => n.saved() ? `${n.saved()} ${plural(n.saved(), 'подборка', 'подборки', 'подборок')}` : 'Пусто' },
    { id: 'leads', i: 'send', t: 'Мои заявки', s: () => n.leads() ? `${n.leads()} ${plural(n.leads(), 'заявка', 'заявки', 'заявок')}` : 'Пусто' },
    { id: 'fam', i: 'users', t: 'Семья', s: () => 'Пригласить близких' },
    { id: 'docs', i: 'doc', t: 'Документы и бронь', s: () => n.docs() ? `${n.docs()} ${plural(n.docs(), 'документ', 'документа', 'документов')}` : 'После брони' }
  ];
  const head = (s, extra = '', note = '') => `<div class="cb-h"><div class="cb-ht"><h2 tabindex="-1" data-cb-h>${s.t}</h2>${note ? `<p>${note}</p>` : ''}</div>${extra}</div>`;

  const R_ = {
    fav(s) {
      const ids = data.fav(), L = ids.map((id, k) => ({ f: byId(id), id, k }));
      if (!ids.length) return head(s) + undoBar('fav') + empty('heart', 'Пока ничего не сохранено', 'Нажмите ♡ на карточке или странице квартиры — она появится здесь. Так удобно собрать короткий список и сравнить.', `<a class="kb" href="${R.url('flats.html')}">${icon('search')}Открыть каталог</a>`);
      const cmpOn = new Set(data.cmp()), notes = new Map(data.notes().map(x => [x.id, x.t]));
      const srt = { new: (a, b) => b.k - a.k, old: (a, b) => a.k - b.k, cheap: (a, b) => (a.f ? a.f.p : 9e12) - (b.f ? b.f.p : 9e12), dear: (a, b) => (b.f ? b.f.p : 0) - (a.f ? a.f.p : 0), big: (a, b) => (b.f ? b.f.a : 0) - (a.f ? a.f.a : 0), small: (a, b) => (a.f ? a.f.a : 9e9) - (b.f ? b.f.a : 9e9) }[sortK];
      const sel = ids.length > 1 ? `<label class="cb-sort"><span class="vh">Сортировка</span><select data-sort>${SORTS.map(([k, t]) => `<option value="${k}"${k === sortK ? ' selected' : ''}>${t}</option>`).join('')}</select>${icon('down')}</label>` : '';
      return head(s, sel, ids.length > 1 ? 'Порядок «сначала новые» — по дате добавления.' : '') + undoBar('fav') + `<div class="cb-list">${L.sort(srt).map(({ f, id }) => f ? `<div class="cb-row cb-fv">${pic(f)}<div class="cb-i">${ttl(f)}${sub(f)}${notes.get(id) ? `<p class="cb-note">${icon('pen')}<span data-noi18n>${esc(notes.get(id))}</span></p>` : ''}</div>${price(f)}
        <div class="cb-a"><button type="button" class="kb ic" data-cmpt="${id}" aria-pressed="${cmpOn.has(id)}" aria-label="Сравнить" title="${cmpOn.has(id) ? 'Убрать из сравнения' : 'Сравнить'}">${icon('compare')}</button><button type="button" class="kb ic" data-favdel="${id}" aria-label="Убрать из избранного" title="Убрать из избранного">${icon('close')}</button></div></div>`
        : gone(id, `<div class="cb-a cb-a-in"><button type="button" class="kb sm" data-favdel="${id}">Убрать</button></div>`)).join('')}</div>`;
    },
    cmp(s) {
      const L = data.cmp().map(byId).filter(Boolean);
      const h = head(s, L.length ? `<button type="button" class="kb sm" data-cmpclr>Очистить</button>` : '', L.length ? 'До четырёх квартир. Лучшее значение в каждой строке подсвечено.' : '');
      if (!L.length) return h + undoBar('cmp') + empty('compare', 'Нечего сравнивать', 'Нажмите кнопку «Сравнить» у двух–четырёх квартир: цена, платёж, площадь и сроки встанут рядом.', `<a class="kb" href="${R.url('flats.html')}">${icon('search')}Выбрать квартиры</a>`);
      return h + undoBar('cmp') + `<div class="cb-cmp">${L.map(f => `<div class="cb-cc">${tile(f)}<button type="button" class="kb ic sm" data-cmpdel="${f.id}" aria-label="Убрать из сравнения" title="Убрать из сравнения">${icon('close')}</button></div>`).join('')}
        ${L.length < 4 ? `<a class="cb-cc cb-add" href="${R.url('flats.html')}">${icon('search')}<span>${L.length === 1 ? 'Добавьте ещё одну, чтобы сравнить' : 'Можно добавить ещё'}</span></a>` : ''}</div>
        <div class="cb-foot"><button type="button" class="kb pri" data-cmpopen${L.length < 2 ? ' disabled' : ''}>${icon('compare')}Открыть сравнение</button>${L.length < 2 ? '<span class="cb-hint">Нужно хотя бы две квартиры</span>' : ''}</div>`;
    },
    notes(s) {
      const L = data.notes();
      if (!L.length) return head(s) + undoBar('notes') + empty('pen', 'Заметок нет', 'На странице квартиры нажмите «Добавить заметку»: например, «спросить про парковку». Заметки видны только вам.', `<a class="kb" href="${R.url('flats.html')}">${icon('search')}Открыть каталог</a>`);
      return head(s, '', 'Видны только вам, до 90 знаков.') + undoBar('notes') + `<div class="cb-list">${L.map(({ id, t }) => { const f = byId(id);
        const body = editNote === id ? `<form class="cb-ed" data-noteform="${id}"><label><span class="vh">Текст заметки</span><textarea maxlength="${NOTE_MAX}" rows="2" data-notein></textarea></label><div class="cb-edf"><span class="num cb-cnt" data-notecnt>0 / ${NOTE_MAX}</span><button type="button" class="kb sm" data-notecancel>Отмена</button><button type="submit" class="kb sm" data-notesave disabled>Сохранить</button></div></form>`
          : `<p class="cb-note cb-note-l"><span data-noi18n>${esc(t)}</span></p>`;
        const acts = editNote === id ? '' : `<div class="cb-a"><button type="button" class="kb sm" data-noteed="${id}">${icon('pen')}Изменить</button><button type="button" class="kb ic sm" data-notedel="${id}" aria-label="Удалить заметку" title="Удалить заметку">${icon('close')}</button></div>`;
        return f ? `<div class="cb-row cb-nrow">${pic(f)}<div class="cb-i">${ttl(f)}${sub(f)}${body}</div>${acts}</div>` : `<div class="cb-row cb-nrow cb-gone"><span class="cb-pic cb-nopic">${icon('home')}</span><div class="cb-i"><b class="cb-t">Квартира снята с продажи</b>${body}</div>${acts}</div>`; }).join('')}</div>`;
    },
    seen(s) {
      const L = data.seen().map(byId).filter(Boolean);
      const h = head(s, L.length ? `<button type="button" class="kb sm" data-seenclr>Очистить</button>` : '', L.length ? 'Последние восемь квартир, которые вы открывали.' : '');
      if (!L.length) return h + undoBar('seen') + empty('eye', 'Вы ещё не открывали квартиры', 'Откройте любую квартиру из каталога — она сохранится здесь, чтобы к ней было легко вернуться.', `<a class="kb" href="${R.url('flats.html')}">${icon('search')}Открыть каталог</a>`);
      return h + undoBar('seen') + `<div class="cb-grid">${L.map(tile).join('')}</div>`;
    },
    saved(s) {
      const L = data.saved(), mine = new Set(L.map(x => x.q)), sug = SUGG.filter(q => !mine.has(q));
      const row = (q, at) => { const c = countQ(q), P = describe(q);
        return `<div class="cb-row cb-srow"><span class="cb-pic cb-nopic">${icon('filter')}</span><div class="cb-i"><a class="cb-t cb-qt" href="${R.url('flats.html?' + q)}">${P.map(([k, t]) => `<span${k === 'zk' ? ' class="cb-zk"' : ''}>${t}</span>`).join('<i>·</i>')}</a>
          <span class="cb-s">${c == null ? '' : `<span>${c ? `Сейчас ${K.kv(c)}` : 'Сейчас квартир нет'}</span>`}${at ? `<span class="num">${ago(at)}</span>` : ''}</span></div>
          <div class="cb-a">${at ? `<a class="kb sm" href="${R.url('flats.html?' + q)}">Открыть</a><button type="button" class="kb ic sm" data-savedel="${esc(q)}" aria-label="Удалить подборку" title="Удалить подборку">${icon('close')}</button>` : `<button type="button" class="kb sm" data-saveadd="${esc(q)}">${icon('heart')}Сохранить</button>`}</div></div>`; };
      const sg = sug.length ? `<div class="cb-sub"><h3>Готовые подборки</h3><p>Из квартир, которые сейчас в продаже. Сохраните — и откроете в один клик.</p></div><div class="cb-list">${sug.map(q => row(q)).join('')}</div>` : '';
      if (!L.length) return head(s) + undoBar('saved') + empty('filter', 'Сохранённых подборок нет', 'Подборка — это ссылка на каталог с вашими фильтрами: ЖК, комнаты, бюджет. Сохраните готовую ниже или настройте свою в каталоге.', `<a class="kb" href="${R.url('flats.html')}">${icon('search')}Настроить в каталоге</a>`) + sg;
      return head(s, '', 'Число квартир пересчитывается по сегодняшней выгрузке.') + undoBar('saved') + `<div class="cb-list">${L.map(x => row(x.q, x.at || now)).join('')}</div>` + sg;
    },
    leads(s) {
      const L = data.leads();
      if (!L.length) return head(s) + empty('send', 'Заявок пока нет', 'Здесь будут бронь, звонок и запись на показ, которые вы отправите на сайте, — с датой и тем, что ответил менеджер.', `<button type="button" class="kb" data-call>${icon('phone')}Заказать звонок</button>`);
      const KN = { call: ['phone', 'Заказ звонка'], visit: ['cal', 'Запись на показ'], book: ['key', 'Бронирование'], lead: ['send', 'Заявка на подбор'], mort: ['bank', 'Анкета предодобрения'], inst: ['calc', 'Заявка на рассрочку'] };
      // старые заявки на рассрочку сохранялись как lead с пометкой в тексте (на языке сайта) — показываем их тоже как рассрочку
      const INST = ['Рассрочка от застройщика', (window.BQ_KZ || {})['Рассрочка от застройщика']].filter(Boolean);
      const kindOf = x => x.k === 'lead' && x.note && INST.some(w => x.note.includes(w)) ? 'inst' : x.k;
      // анкета с «Ипотеки» (mortgage.js): ЖК, программа и цифры расчёта — текстом сайта, чтобы переводилось на казахский
      // подробности — в той же белой плашке, что и у остальных заявок; каждая фраза отдельным узлом, чтобы переводилась целиком
      const mort = x => { const g = x.prog && K.PROGS.find(p => p.k === x.prog), t = +x.term || 0;
        return `${ZK[x.zk] ? `<span class="cb-s"><span class="cb-zk">${SHORT[x.zk]}</span></span>` : ''}<p class="cb-note cb-note-l"><span><span>${g ? g.t : 'Программу подберёт менеджер'}</span>${x.cost ? ` · <span class="num">Стоимость ${fmt(+x.cost)} ₸ · взнос ${fmt(+x.dp || 0)} ₸ · ${t} ${plural(t, 'год', 'года', 'лет')}</span>` : ''}</span></p>`; };
      return head(s) + `<div class="cb-list">${L.map(x => { const [ic, t] = KN[kindOf(x)] || KN.lead, f = x.f && byId(x.f);
        return `<div class="cb-row cb-lrow"><span class="cb-pic cb-nopic">${icon(ic)}</span><div class="cb-i"><b class="cb-t">${t}</b>${x.k === 'mort' ? mort(x) : ''}${f ? `<span class="cb-s"><span class="cb-zk">${SHORT[f.b]}</span><span>${roomsWord(f.r)}, ${area(f.a)} м² · кв. ${f.n}</span></span>` : ''}${x.note ? `<p class="cb-note cb-note-l"><span data-noi18n>${esc(x.note)}</span></p>` : ''}</div>
          <span class="cb-st"><span class="num">${ago(x.at)}</span><em>Отправлена</em></span></div>`; }).join('')}</div>`;
    },
    fam(s) {
      const L = data.fam(), me = auth(), inv = cabURL() + '?invite=primer';
      const wa = `https://wa.me/?text=${encodeURIComponent('Выбираем квартиру вместе — присоединяйся к кабинету Baqyt: ' + inv)}`;
      return head(s, '', 'Близкие видят ваше избранное, ставят «нравится» и пишут комментарии к квартирам.') + `
        <div class="cb-inv"><div class="cb-inv-t"><b>Пригласить близких ссылкой</b><span>По ссылке человек входит по своему номеру и попадает в ваш общий список.</span></div>
          <div class="cb-inv-a"><button type="button" class="kb" data-invcopy>${icon('link')}Скопировать ссылку</button><a class="kb" href="${wa}" target="_blank" rel="noopener">${icon('wa')}WhatsApp</a></div></div>
        <div class="cb-list cb-fam"><div class="cb-row cb-frow"><span class="cb-av">${icon('user')}</span><div class="cb-i"><b class="cb-t">Вы</b><span class="cb-s"><span class="num">${me ? me.ph : '+7 7•• ••• •• ••'}</span></span></div><span class="cb-st"><em>Владелец списка</em></span></div>
          ${L.map(x => `<div class="cb-row cb-frow"><span class="cb-av">${icon('user')}</span><div class="cb-i"><b class="cb-t" data-noi18n>${esc(x.n)}</b><span class="cb-s"><span>${x.r}</span></span></div><span class="cb-st"><em class="${x.s === 'joined' ? 'ok' : ''}">${x.s === 'joined' ? 'В списке' : 'Приглашение отправлено'}</em></span></div>`).join('')}
          ${L.length ? '' : `<p class="cb-fe">Пока в списке только вы. Пригласите тех, с кем выбираете квартиру.</p>`}</div>`;
    },
    docs(s) {
      const L = data.docs();
      if (!L.length) return head(s) + empty('key', 'Появятся после брони в офисе продаж', 'Договор, график платежей и квитанции менеджер добавит сюда после брони. Приезжайте в отдел продаж: пр-т Мәңгілік Ел, 54.', `<button type="button" class="kb" data-visit>${icon('cal')}Записаться на показ</button>`);
      return head(s, '', 'Документы добавляет менеджер после брони.') + `<div class="cb-list">${L.map(x => `<div class="cb-row cb-drow"><span class="cb-pic cb-nopic">${icon('file')}</span><div class="cb-i"><b class="cb-t">${x.t}</b><span class="cb-s"><span>PDF</span><span class="num">${ago(x.at)}</span></span></div><div class="cb-a"><button type="button" class="kb sm" disabled title="Файла пока нет">Скачать</button></div></div>`).join('')}</div>`;
    }
  };

  /* ---------- экран входа ---------- */
  let step = 'phone', phD = '', timer = 0, tLeft = 0, focusIn = false; // поле в фокус — только после действия, не при открытии страницы (на телефоне не выскакивает клавиатура)
  function loginHTML() {
    const have = [['heart', 'Избранное', n.fav()], ['compare', 'Сравнение', n.cmp()], ['pen', 'Заметки', n.notes()], ['eye', 'Просмотренные', n.seen()]];
    const form = step === 'phone'
      ? `<form class="km-f cb-lf" data-lphone novalidate><label class="cb-lb" for="cbPh">Номер телефона</label><input id="cbPh" class="ph" inputmode="tel" autocomplete="tel" placeholder="+7 7__ ___ __ __"${phD ? ` value="+7 ${phD.slice(0, 3)} ${phD.slice(3, 6)} ${phD.slice(6, 8)} ${phD.slice(8, 10)}"` : ''}>
          <button class="kb pri" type="submit">${icon('arrow')}Получить код</button></form>`
      : `<form class="km-f cb-lf" data-lcode novalidate><label class="cb-lb" for="cbC">Код из SMS</label><p class="cb-to">Отправили на <b class="num">${maskPh(phD)}</b> · <button type="button" class="lnk" data-lback>Изменить номер</button></p>
          <input id="cbC" class="cb-code num" inputmode="numeric" autocomplete="one-time-code" spellcheck="false" aria-describedby="cbCe"><small class="ph-err" id="cbCe" aria-live="polite"></small>
          <button class="kb pri" type="submit" data-lgo>${icon('check')}Войти</button>
          <p class="cb-re" data-lre></p></form>`;
    return `<div class="cb-login">
      <div class="cb-lcard"><span class="cb-lic">${icon('user')}</span><h2>Вход по номеру телефона</h2><p>Без пароля: придёт код из четырёх цифр.</p>${form}</div>
      <div class="cb-lside"><h3>Уже сохранено в этом браузере</h3><div class="cb-have">${have.map(([i, t, c]) => `<div class="${c ? '' : 'off'}">${icon(i)}<span>${t}</span><b class="num">${c || '—'}</b></div>`).join('')}</div>
        <p>После входа всё это будет в кабинете. Ещё там подборки, ваши заявки, семья и документы после брони.</p></div></div>`;
  }
  function bindLogin() {
    const fp = $('[data-lphone]', root), fc = $('[data-lcode]', root);
    if (fp) {
      const ph = $('.ph', fp); K.phoneMask(ph); if (focusIn) ph.focus({ preventScroll: true });
      fp.onsubmit = e => { e.preventDefault(); const d = ph.value.replace(/\D/g, '').slice(1); if (d.length !== 10) { ph.classList.add('bad'); ph.focus(); return; }
        const b = $('button[type="submit"]', fp); b.disabled = true; b.setAttribute('aria-busy', 'true');
        setTimeout(() => { phD = d; step = 'code'; tLeft = 59; focusIn = true; paint(); }, 450); };
    }
    if (fc) {
      const c = $('.cb-code', fc), go = $('[data-lgo]', fc), err = $('#cbCe', fc), re = $('[data-lre]', fc);
      if (focusIn) c.focus({ preventScroll: true });
      const tick = () => { re.innerHTML = tLeft > 0 ? `Отправить код ещё раз через <span class="num">0:${String(tLeft).padStart(2, '0')}</span>` : `<button type="button" class="lnk" data-lresend>Отправить код ещё раз</button>`; };
      clearInterval(timer); tick(); timer = setInterval(() => { tLeft = Math.max(0, tLeft - 1); tick(); if (!tLeft) clearInterval(timer); }, 1000);
      const bad = on => { c.classList.toggle('bad', on); c.setAttribute('aria-invalid', on); err.textContent = on ? 'Введите четыре цифры кода' : ''; };
      // по киту владелицы (field «код из SMS», form): вставка кода целиком с любыми знаками, 4 цифры — вход сам; кнопка не блокируется — ошибка по нажатию; поле во время входа не выключается, повтор гасится
      c.oninput = () => { c.value = c.value.replace(/\D/g, '').slice(0, 4); if (c.value.length === 4) { bad(false); fc.requestSubmit ? fc.requestSubmit() : fc.onsubmit(new Event('submit')); } };
      // уход из поля на кнопку «Войти» ошибку не показывает: текст сдвинул бы кнопку под курсором, и нажатие бы потерялось; ошибку и фокус в поле даёт сама отправка
      c.onblur = e => { if (e.relatedTarget === go) return; setTimeout(() => { if (document.activeElement !== c && c.isConnected && c.value && c.value.length < 4) bad(true); }, 250); }; // на телефоне кнопка фокус не получает — ждём, пока нажатие дойдёт
      fc.onsubmit = e => { e.preventDefault(); if (go.getAttribute('aria-busy')) return; if (c.value.length !== 4) { bad(true); c.focus(); return; }
        go.disabled = true; go.setAttribute('aria-busy', 'true');
        setTimeout(() => { LS.set('bq-cab', JSON.stringify({ ph: maskPh(phD), at: Date.now() })); clearInterval(timer); step = 'phone'; S_.toast('Вы вошли в кабинет'); paint(true); }, 600); };
      fc.onclick = e => { if (e.target.closest('[data-lback]')) { clearInterval(timer); step = 'phone'; focusIn = true; paint(); } if (e.target.closest('[data-lresend]')) { tLeft = 59; clearInterval(timer); bindLogin(); S_.toast('Код отправлен ещё раз'); } };
    }
  }

  /* ---------- кабинет ---------- */
  const narrow = () => S_.isPhone();
  let cur = null; // открытый раздел; на телефоне null — список разделов
  const fromHash = () => { const h = (location.hash || '').slice(1); return SEC.some(s => s.id === h) ? h : null; };
  function cabHTML() {
    const me = auth(), sid = cur || 'fav', s = SEC.find(x => x.id === sid);
    const demo = `<div class="cb-demo" role="group" aria-label="Показать состояния"><span>Показать состояния:</span><div class="cb-seg">${DEMOS.map(([k, t]) => `<a href="${location.pathname}${k ? '?demo=' + k : ''}${location.hash}" aria-current="${k === (D ? DEMO : '')}">${t}</a>`).join('')}</div></div>`;
    const prof = `<div class="cb-prof"><span class="cb-av">${icon('user')}</span><span class="cb-pt"><b class="num">${me ? me.ph : '+7 7•• ••• •• ••'}</b><small>Вы вошли</small></span><button type="button" class="kb sm" data-logout>Выйти</button></div>`;
    const nav = `<nav class="cb-nav" aria-label="Разделы кабинета">${SEC.map(x => `<button type="button" data-sec="${x.id}"${x.id === sid ? ' aria-current="page"' : ''}><span class="cb-ni">${icon(x.i)}</span><span class="cb-nt"><b>${x.t}</b><small>${x.s()}</small></span>${icon('arrow', 'cb-chev')}</button>`).join('')}</nav>`;
    // переключатель состояний — только по ?demo (для показа); обычный посетитель видит одну строку внизу
    return `<div class="cb-top"><h1 class="ph1">Личный кабинет</h1>${prof}</div>${D ? demo : ''}
      <div class="cb-body${cur ? ' in' : ''}">${nav}<section class="cb-sec" data-s="${sid}" aria-live="polite"><button type="button" class="cb-back" data-back>${icon('back')}Все разделы</button>${R_[sid](s)}</section></div>`;
  }
  function paint(focusSec) {
    if (!D && !auth()) { root.className = 'wrap cab is-out'; root.innerHTML = `<div class="cb-top"><h1 class="ph1">Личный кабинет</h1></div>` + loginHTML(); bindLogin(); return; }
    clearInterval(timer);
    root.className = 'wrap cab is-in';
    if (!narrow() && !cur) cur = 'fav';
    // фокус не теряется после перерисовки (кит, empty-state): та же кнопка, если осталась; иначе кнопка пустого состояния, «Вернуть» или заголовок раздела — не body
    const ae = document.activeElement, had = ae && ae !== document.body && root.contains(ae);
    const key = had ? [...ae.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('') : '';
    root.innerHTML = cabHTML();
    if (had && !focusSec && editNote == null) { const to = (key && $(key, root)) || $('.cb-empty .kb', root) || $('[data-undo]', root) || $('[data-cb-h]', root); if (to) to.focus({ preventScroll: true }); }
    $$('.cb-pic img', root).forEach(im => { if (im.complete && !im.naturalWidth) im.parentElement.classList.add('err'); else im.addEventListener('error', () => im.parentElement.classList.add('err'), { once: true }); });
    if (editNote != null) { const ta = $('[data-notein]', root); if (ta) { const t = (data.notes().find(x => x.id === editNote) || {}).t || ''; ta.value = t; noteCnt(); ta.focus({ preventScroll: true }); } }
    { const nv = $('.cb-nav', root), on = nv && $('[aria-current="page"]', nv); if (on && nv.scrollWidth > nv.clientWidth) nv.scrollLeft = Math.max(0, on.getBoundingClientRect().left - nv.getBoundingClientRect().left + nv.scrollLeft - nv.clientWidth / 2 + on.offsetWidth / 2); } // планшет: открытая вкладка всегда видна
    if (focusSec) { const h = $('[data-cb-h]', root); if (h) h.focus({ preventScroll: true }); }
  }
  const noteCnt = () => { const f = $('[data-noteform]', root); if (!f) return; const ta = $('[data-notein]', f), old = (data.notes().find(x => x.id === +f.dataset.noteform) || {}).t || ''; $('[data-notecnt]', f).textContent = `${ta.value.length} / ${NOTE_MAX}`; $('[data-notesave]', f).disabled = ta.value.trim() === old; };
  function open(id, push) {
    cur = id; editNote = null;
    if (push) try { history.pushState({ cab: id }, '', pageURL(id || '')); } catch (e) {}
    paint(true);
    if (narrow()) S_.scrollToEl(null, false);
  }
  addEventListener('popstate', () => { cur = fromHash(); editNote = null; paint(); });
  S_.setRoute(h => { if (SEC.some(s => s.id === h)) { if (cur !== h) { cur = h; paint(); } return true; } return true; }); // хэш — это раздел, прокрутки нет

  root.addEventListener('click', e => {
    const t = e.target, q = s => t.closest(s);
    let b;
    if ((b = q('[data-sec]'))) return open(b.dataset.sec, true);
    if (q('[data-back]')) { if (history.state && history.state.cab) history.back(); else open(null, true); return; }
    if (q('[data-logout]')) { LS.set('bq-cab', null); cur = null; S_.toast(D ? 'Вы вышли' : 'Вы вышли. Избранное и заметки остались в этом браузере'); if (D) { location.href = location.pathname; return; } try { history.replaceState(null, '', location.pathname + location.search); } catch (x) {} paint(); return; }
    if (q('[data-undo]') && undo) { const fn = undo.fn; undo = null; clearTimeout(undoT); fn(); paint(); return; }
    if ((b = q('[data-favdel]'))) { const id = +b.dataset.favdel, idx = data.fav().indexOf(id); act.favDel(id); setUndo('fav', 'Квартира убрана из избранного', () => act.favPut(id, idx)); paint(); return; }
    if ((b = q('[data-cmpt]'))) { const id = +b.dataset.cmpt, L = data.cmp(); if (L.includes(id)) act.cmpSet(L.filter(x => x !== id)); else { if (L.length >= 4) { S_.toast('В сравнении уже четыре квартиры'); return; } act.cmpSet([...L, id]); } paint(); return; }
    if ((b = q('[data-cmpdel]'))) { const L = data.cmp(); act.cmpSet(L.filter(x => x !== +b.dataset.cmpdel)); setUndo('cmp', 'Квартира убрана из сравнения', () => act.cmpSet(L)); paint(); return; }
    if (q('[data-cmpclr]')) { const L = data.cmp(); act.cmpSet([]); setUndo('cmp', 'Сравнение очищено', () => act.cmpSet(L)); paint(); return; }
    if ((b = q('[data-cmpopen]')) && !b.disabled) { if (D) { S_.toast('В режиме показа сравнение не открывается: выберите «Мои данные»'); return; } K.compare(id => S_.openFlat(id)); return; }
    if ((b = q('[data-noteed]'))) { editNote = +b.dataset.noteed; paint(); return; }
    if (q('[data-notecancel]')) { editNote = null; paint(); return; }
    if ((b = q('[data-notedel]'))) { const id = +b.dataset.notedel, old = (data.notes().find(x => x.id === id) || {}).t; act.noteSet(id, ''); setUndo('notes', 'Заметка удалена', () => act.noteSet(id, old)); paint(); return; }
    if (q('[data-seenclr]')) { const L = data.seen(); act.seenSet([]); setUndo('seen', 'История просмотров очищена', () => act.seenSet(L)); paint(); return; }
    if ((b = q('[data-saveadd]'))) { act.savedSet([{ q: b.dataset.saveadd, at: Date.now() }, ...data.saved()]); S_.toast('Подборка сохранена'); paint(); return; }
    if ((b = q('[data-savedel]'))) { const L = data.saved(); act.savedSet(L.filter(x => x.q !== b.dataset.savedel)); setUndo('saved', 'Подборка удалена', () => act.savedSet(L)); paint(); return; }
    if (q('[data-invcopy]')) { const inv = cabURL() + '?invite=primer'; (navigator.clipboard ? navigator.clipboard.writeText(inv) : Promise.reject()).then(() => S_.toast('Ссылка скопирована'), () => S_.toast(inv)); return; }
  });
  root.addEventListener('change', e => { const s = e.target.closest('[data-sort]'); if (s) { sortK = s.value; if (!D) LS.set('bq-cab-sort', sortK); paint(); $('[data-sort]', root)?.focus({ preventScroll: true }); } });
  root.addEventListener('input', e => { if (e.target.closest('[data-notein]')) noteCnt(); });
  root.addEventListener('submit', e => { const f = e.target.closest('[data-noteform]'); if (!f) return; e.preventDefault(); const v = $('[data-notein]', f).value.trim().slice(0, NOTE_MAX); act.noteSet(+f.dataset.noteform, v); editNote = null; S_.toast(v ? 'Заметка сохранена' : 'Заметка удалена'); paint(); });
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && editNote != null) { editNote = null; paint(); } });
  // сравнение и избранное меняются и с других мест страницы (шапка, окно сравнения)
  K.cmpL.add(() => { if (!D && auth()) paint(); });
  addEventListener('storage', e => { if (/^bq-(fav|cmp|note-|seen|saved|leads|cab)/.test(e.key || '')) location.reload(); });
  // смена ширины: телефон ↔ планшет — список разделов или открытый раздел
  let wasNarrow = narrow();
  S_.onLayout(() => { const nw = narrow(); if (nw !== wasNarrow) { wasNarrow = nw; if (!nw && !cur) cur = 'fav'; paint(); } });

  cur = fromHash();
  paint();
  S_.start(true);
})();
