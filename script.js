const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/R6Y3GHHCFX';
const BOT_LINK = 'https://t.me/trip_wire_super_bot?start=ff7b094abb45';
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const go = el => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 64, behavior: reduce ? 'auto' : 'smooth' });

  const bar = $('#bar');
  const fb = () => bar.classList.toggle('show', scrollY > 20);
  addEventListener('scroll', fb, { passive: true }); fb();

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const h = a.getAttribute('href'); if (h.length < 2) return;
    const t = $(h); if (!t) return;
    e.preventDefault(); go(t);
  }));

  const AP = {
    washer: { name: 'Стиральная машина',
      sym: ['Не сливает воду', 'Течёт', 'Шумит или стучит при отжиме', 'Ошибка на дисплее', 'Не включается', 'Другое'] },
    dish: { name: 'Посудомоечная машина',
      sym: ['Не сливает воду', 'Течёт', 'Плохо моет или не греет воду', 'Ошибка на дисплее', 'Не включается', 'Другое'] },
    hob: { name: 'Варочная панель',
      sym: ['Конфорка не греет', 'Не реагирует на касания', 'Ошибка на дисплее', 'Пахнет газом', 'Другое'] },
    oven: { name: 'Духовой шкаф',
      sym: ['Не греет', 'Греет неравномерно', 'Не работает вентилятор или подсветка', 'Ошибка на дисплее', 'Другое'] },
    fridge: { name: 'Холодильник',
      sym: ['Не морозит', 'Шумит', 'Течёт вода или намерзает лёд', 'Ошибка на дисплее', 'Другое'] }
  };
  const state = { ap: null, sym: null };

  // shelf line draw
  safe(() => {
    const shelf = $('#shelf');
    $$('.ap', shelf).forEach((b, i) => {
      b.parentElement.style.setProperty('--i', i);
      b.querySelector('.led').style.animationDelay = (i * 0.27) + 's';
      $$('.ln', b).forEach(p => { const L = Math.ceil(p.getTotalLength ? p.getTotalLength() : 300); p.style.setProperty('--len', L); p.style.setProperty('--d', (i * 0.12) + 's'); });
      b.addEventListener('click', () => { setAp(b.dataset.ap); go($('#pick')); });
    });
    if (reduce) { shelf.classList.add('drawn'); return; }
    requestAnimationFrame(() => requestAnimationFrame(() => shelf.classList.add('drawn')));
  });

  // visit scene: paper prints with scroll
  safe(() => {
    const sec = $('#visit'), paper = $('#paper'), stamp = $('#stamp');
    const steps = $$('#steps li'), rows = $$('.row', paper);
    let last = -2;
    const apply = p => {
      const pp = 0.14 + 0.86 * clamp(p / 0.86);
      paper.style.setProperty('--p', pp.toFixed(4));
      const st = Math.min(4, Math.floor(clamp(p / 0.86) * 5 - 0.0001));
      const fin = p > 0.9;
      if (st === last && fin === sec.classList.contains('done')) return;
      last = st;
      steps.forEach((l, i) => { l.classList.toggle('on', i === st); l.classList.toggle('done', i < st); });
      rows.forEach(r => r.classList.toggle('on', +r.dataset.at <= st));
      stamp.classList.toggle('on', fin);
      sec.classList.toggle('done', fin);
    };
    if (reduce) {
      paper.style.setProperty('--p', 1);
      steps.forEach(l => l.classList.add('on'));
      rows.forEach(r => r.classList.add('on'));
      stamp.classList.add('on'); sec.classList.add('done');
      return;
    }
    let tick = false;
    const upd = () => { tick = false; const r = sec.getBoundingClientRect(); apply(clamp(-r.top / Math.max(1, r.height - innerHeight))); };
    const on = () => { if (!tick) { tick = true; requestAnimationFrame(upd); } };
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); upd();
  });

  // picker
  const apChips = $$('#apChips .chip'), symBox = $('#symChips'), symStep = $('#symStep');
  const ticket = $('#ticket'), tBody = $('#ticketBody'), tEmpty = $('#ticketEmpty');
  function render() {
    const a = AP[state.ap];
    if (!a || !state.sym) { tBody.hidden = true; tEmpty.hidden = false; ticket.classList.remove('ready'); return; }
    $('#tTitle').textContent = a.name + ': ' + state.sym.toLowerCase();
    const prep = ['Марку, модель и примерный возраст. Шильдик обычно на задней или боковой стенке или внутри двери.', 'Код ошибки или фото дисплея, если он есть.', 'Когда началась проблема и что делали до этого.'];
    if (state.ap === 'fridge') prep.push('Место, куда переложить продукты.');
    const ul = $('#tPrep'); ul.textContent = '';
    prep.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.append(li); });
    const w = $('#tWarn');
    let warn = '';
    if (state.sym === 'Пахнет газом') warn = 'Сначала безопасность: не включайте плиту и свет, проветрите и звоните в газовую службу.';
    else if (/Течёт/.test(state.sym)) warn = 'Перекройте воду и обесточьте технику до приезда мастера.';
    w.textContent = warn; w.hidden = !warn;
    tEmpty.hidden = true; tBody.hidden = false; ticket.classList.add('ready');
  }
  function setSym(s) {
    state.sym = s;
    $$('.chip', symBox).forEach(c => c.setAttribute('aria-pressed', String(c.textContent === s)));
    render();
  }
  function setAp(k) {
    if (!AP[k]) return;
    state.ap = k; state.sym = null;
    apChips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.ap === k)));
    $$('#shelf .ap').forEach(b => b.classList.toggle('is-on', b.dataset.ap === k));
    symStep.disabled = false; symBox.textContent = '';
    AP[k].sym.forEach(s => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = s; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => setSym(s)); symBox.append(b);
    });
    render();
  }
  apChips.forEach(c => { c.setAttribute('aria-pressed', 'false'); c.addEventListener('click', () => setAp(c.dataset.ap)); });
  $('#toForm').addEventListener('click', e => {
    e.preventDefault();
    const a = AP[state.ap]; if (!a) return;
    $('#svc').value = a.name;
    const c = $('#comment');
    if (!c.value.trim()) c.value = state.sym + '. ';
    go($('#form'));
    setTimeout(() => { try { $('#leadForm [name="name"]').focus({ preventScroll: true }); } catch (e) {} }, reduce ? 0 : 600);
  });

  // form
  const form = $('#leadForm');
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent, msg = $('#msg');
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = String(v); });
    if (payload._gotcha) return;
    delete payload._gotcha;
    msg.textContent = '';
    if (!payload.name.trim() || !payload.contact.trim()) { msg.textContent = 'Укажите имя и телефон или Telegram.'; return; }
    if (!form.consent.checked) { msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    payload.phone = payload.contact;
    payload.comment = 'Техника: ' + payload.service + (payload.district ? '. Район: ' + payload.district : '') + (payload.comment ? '. ' + payload.comment : '');
    delete payload.consent;
    btn.disabled = true; btn.textContent = 'Отправляем...';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      msg.textContent = 'Заявка отправлена. Скоро свяжемся, чтобы договориться о выезде.'; form.reset();
    } catch (err) {
      console.error(err);
      msg.textContent = 'Заявка не отправилась: похоже, пропала связь. Проверьте интернет и нажмите «Отправить заявку» ещё раз.';
    } finally {
      clearTimeout(timer); btn.disabled = false; btn.textContent = orig;
    }
  });
})();
