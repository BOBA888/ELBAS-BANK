// Elbas Bank Plus: новости, уровни и кешбек, аналитика, копилка, ежедневный бонус, сохранённые получатели.
// Подключение: в index.html перед </body> добавьте  <script src="bank-plus.js"></script>
(function () {
  const $ = (id) => document.getElementById(id);
  const tabs = document.querySelector('.tabs'), tag = document.querySelector('.simulator-tag');
  const INP = 'padding:8px;border-radius:10px;border:1px solid #22322a;background:#0f1512;color:#eaf3ee;font-size:13px;';
  let P = null;

  function addTab(key, label) {
    const b = document.createElement('button');
    b.className = 'tab-btn'; b.dataset.tab = key; b.textContent = label;
    tabs.insertBefore(b, $('tabAdmin'));
    const p = document.createElement('div');
    p.className = 'tab-panel'; p.id = 'tab-' + key;
    tag.parentNode.insertBefore(p, tag);
    b.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((x) => x.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((x) => x.classList.remove('active'));
      b.classList.add('active'); p.classList.add('active'); load();
    });
    p.addEventListener('click', onClick);
    return p;
  }
  const pn = addTab('news', 'Новости'), pp = addTab('plus', 'Плюс');

  async function load() { const j = await act('plus'); if (j.ok && j.plus) { P = j.plus; render(); } }
  async function call(a, p) {
    const j = await act(a, p || {});
    if (!j.ok) notice(j.message || 'Ошибка'); else if (j.plus) { P = j.plus; render(); }
    return j;
  }

  function render() {
    if (!P) return;
    pn.innerHTML = (isAdmin
      ? '<div class="card"><p class="hist-title">Опубликовать новость</p><div class="field"><input id="nwT" maxlength="80" placeholder="Заголовок"></div><div class="field"><input id="nwB" maxlength="500" placeholder="Текст"></div><button data-a="news" style="width:100%;">Опубликовать</button></div>' : '')
      + (P.news.length ? P.news.map((n) => '<div class="card"><p class="hist-title">' + esc(n.title) + '</p><p class="sub" style="color:#c9d6ce;">' + esc(n.body) + '</p><p class="sub">' + fmtTs(n.ts)
        + (isAdmin ? ' · <a data-a="newsdel" data-id="' + n.id + '" style="color:#e9736f;cursor:pointer;">удалить</a>' : '') + '</p></div>').join('')
        : '<div class="card"><p class="empty">Новостей пока нет</p></div>');

    const t = P.tier;
    const mx = Math.max(1, ...P.cats.map((c) => c[1])), dm = Math.max(1, ...P.days.map((d) => d[1]));
    pp.innerHTML =
      '<div class="card"><p class="label">Уровень лояльности</p><p class="balance" style="font-size:24px;margin:0 0 6px;">' + t.n + ' · кешбек ' + t.rate + '%</p>'
      + '<p class="sub">Кешбек начисляется за пожертвования в сборы. Пожертвовано всего: ' + fmt(P.donated) + (P.next ? ' · до ' + P.next.n + ' ещё ' + fmt(P.next.left) : '') + '</p>'
      + '<button data-a="bonus" style="width:100%;margin-top:12px;"' + (P.canClaim ? '' : ' disabled') + '>' + (P.canClaim ? 'Забрать ежедневный бонус' : 'Бонус получен · серия ' + P.streak + ' дн.') + '</button></div>'
      + '<div class="card"><p class="hist-title">Аналитика за 30 дней</p>'
      + '<div class="fund-meta"><span>Доходы: <b>+' + P.inc + '</b></span><span>Расходы: <b style="color:#e9736f;">−' + P.out + '</b></span></div>'
      + '<div class="fund-meta"><span>Кешбек получен: <b>' + P.cb + ' ELB</b></span></div>'
      + (P.cats.length ? P.cats.map((c) => '<div class="fund-meta" style="margin:8px 0 0;"><span>' + esc(c[0]) + '</span><b>' + c[1] + ' ELB</b></div><div class="fund-bar" style="margin:4px 0;"><div class="fund-fill" style="width:' + Math.round(c[1] / mx * 100) + '%;"></div></div>').join('') : '<p class="empty">Расходов пока нет</p>')
      + (P.days.length ? '<div style="display:flex;align-items:flex-end;gap:3px;height:60px;margin-top:14px;">' + P.days.slice(-14).map((d) => '<div title="' + esc(d[0]) + ': ' + d[1] + '" style="flex:1;background:#3ecf8e;border-radius:3px;height:' + Math.max(4, Math.round(d[1] / dm * 60)) + 'px;"></div>').join('') + '</div><p class="sub">Расходы по дням</p>' : '')
      + '</div>'
      + '<div class="card"><p class="hist-title">Копилка</p>'
      + (P.goals.length ? P.goals.map((g) => { const pc = Math.min(100, Math.round(g.saved / g.target * 100));
        return '<div class="doc-item"><div class="doc-title">' + esc(g.name) + '</div><div class="fund-bar"><div class="fund-fill" style="width:' + pc + '%;"></div></div><div class="fund-meta"><span>' + fmt(g.saved) + ' / ' + fmt(g.target) + '</span><b>' + pc + '%</b></div>'
          + '<div class="acct-row"><input id="gm' + g.id + '" type="number" min="1" placeholder="Сумма" style="flex:1;min-width:0;' + INP + '"><button data-a="gin" data-id="' + g.id + '">+</button><button data-a="gout" data-id="' + g.id + '">−</button><button data-a="gdel" data-id="' + g.id + '">✕</button></div></div>'; }).join('') : '<p class="empty">Целей пока нет</p>')
      + '<div class="acct-row" style="margin-top:10px;"><input id="gnN" maxlength="30" placeholder="Название цели" style="flex:2;min-width:0;' + INP + '"><input id="gnT" type="number" min="1" placeholder="Цель" style="flex:1;min-width:0;' + INP + '"></div>'
      + '<button data-a="gnew" style="width:100%;margin-top:8px;">Создать цель</button></div>';
    renderPayees();
  }

  async function onClick(e) {
    const b = e.target.closest('[data-a]');
    if (!b || b.disabled) return;
    const a = b.dataset.a, id = Number(b.dataset.id);
    if (a === 'bonus') { const j = await call('bonus_claim'); if (j.ok && j.bonus) notice('+' + j.bonus + ' ELB · серия ' + j.streak + ' дн.'); }
    else if (a === 'gnew') call('goal_create', { name: $('gnN').value, target: Number($('gnT').value) });
    else if (a === 'gin' || a === 'gout') call(a === 'gin' ? 'goal_in' : 'goal_out', { id, amount: Number($('gm' + id).value), tid: newTid() });
    else if (a === 'gdel') call('goal_delete', { id });
    else if (a === 'news') call('admin_news', { title: $('nwT').value, body: $('nwB').value });
    else if (a === 'newsdel') call('admin_news_delete', { id });
  }

  // Сохранённые получатели во вкладке «Перевод»
  const idField = $('sendToId').closest('.field');
  const sel = document.createElement('select');
  sel.style.cssText = 'width:100%;margin-bottom:12px;' + INP;
  idField.parentNode.insertBefore(sel, idField);
  sel.onchange = () => { if (sel.value) $('sendToId').value = sel.value; };
  const nm = document.createElement('input');
  nm.maxLength = 24; nm.placeholder = 'Имя получателя (для сохранения)';
  nm.style.cssText = 'width:100%;margin-top:8px;' + INP;
  const sv = document.createElement('button'); sv.textContent = 'Сохранить получателя'; sv.style.cssText = 'width:100%;margin-top:8px;';
  const rm = document.createElement('button'); rm.textContent = 'Удалить выбранного'; rm.style.cssText = 'width:100%;margin-top:8px;';
  $('sendBtn').after(nm, sv, rm);
  sv.onclick = () => call('payee_save', { id: $('sendToId').value, name: nm.value });
  rm.onclick = () => { if (sel.value) call('payee_delete', { id: sel.value }); };
  function renderPayees() {
    sel.innerHTML = '<option value="">Сохранённые получатели…</option>' + P.payees.map((x) => '<option value="' + esc(x.payee_id) + '">' + esc(x.name) + ' · ' + esc(x.payee_id) + '</option>').join('');
  }

  const wait = setInterval(() => { if (loaded) { clearInterval(wait); load(); } }, 400);
})();
<script src="casino.js"></script>
