// Elbas Bank: вкладка «Счета» (видна только администратору): все счета, поиск, история, блокировка.
// Подключение: в index.html после остальных скриптов добавьте  <script src="admin-accounts.js"></script>
(function () {
  const $ = (id) => document.getElementById(id);
  const INP = 'padding:8px;border-radius:10px;border:1px solid #22322a;background:#0f1512;color:#eaf3ee;font-size:13px;';
  let panel = null, rows = [], stats = null, search = '', open = null, txs = [], busy = false;

  async function call(a, p) {
    if (busy) return null;
    busy = true; const j = await act(a, p || {}); busy = false;
    if (!j.ok) { notice(j.message || 'Ошибка'); return null; }
    return j;
  }
  async function load() { const j = await call('admin_accounts', { search }); if (j) { rows = j.accounts; stats = j.stats; render(); } }

  function mount() {
    const btn = document.createElement('button');
    btn.className = 'tab-btn'; btn.dataset.tab = 'accounts'; btn.textContent = 'Счета';
    document.querySelector('.tabs').appendChild(btn);
    panel = document.createElement('div');
    panel.className = 'tab-panel'; panel.id = 'tab-accounts';
    const tag = document.querySelector('.simulator-tag');
    tag.parentNode.insertBefore(panel, tag);
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((x) => x.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((x) => x.classList.remove('active'));
      btn.classList.add('active'); panel.classList.add('active'); load();
    });
    panel.addEventListener('click', onClick);
    render();
  }

  async function onClick(e) {
    const t = e.target.closest('[data-a]');
    if (!t) return;
    const a = t.dataset.a, id = t.dataset.id;
    if (a === 'find') { search = $('acS').value; open = null; load(); }
    else if (a === 'hist') {
      if (open === id) { open = null; return render(); }
      const j = await call('admin_account_tx', { account: id });
      if (j) { open = id; txs = j.txs; render(); }
    }
    else if (a === 'blk') { if (await call('admin_block', { account: id, reason: 'Решение администратора' })) load(); }
    else if (a === 'unb') { if (await call('admin_unblock', { account: id })) load(); }
  }

  function render() {
    panel.innerHTML =
      '<div class="card"><p class="hist-title">Все счета</p>'
      + (stats ? '<div class="fund-meta"><span>Счетов: <b>' + stats.n + '</b></span><span>Всего ELB: <b>' + fmt(stats.total) + '</b></span></div>' : '')
      + '<div class="acct-row" style="margin-top:10px;"><input id="acS" value="' + esc(search) + '" placeholder="ID, @ник или Telegram ID" style="flex:1;min-width:0;' + INP + '"><button data-a="find">Найти</button></div>'
      + '<p class="sub">Показаны последние 100 счетов. Для остальных используйте поиск.</p></div>'
      + (rows.length ? rows.map((a) => {
        const bl = a.blocked !== null && a.blocked !== undefined;
        return '<div class="card"><div class="doc-title">' + esc(a.id) + (bl ? ' 🔒' : '') + '</div>'
          + '<p class="sub">' + (a.username ? '@' + esc(a.username) + ' · ' : '') + 'TG ' + a.tg_id + ' · создан ' + fmtTs(a.created_at) + '</p>'
          + '<div class="fund-meta"><span>Баланс</span><b>' + fmt(a.balance) + ' ELB</b></div>'
          + (bl ? '<p class="sub" style="color:#e9736f;">Заблокирован: ' + esc(a.blocked) + '</p>' : '')
          + '<div class="acct-row" style="margin-top:8px;"><button data-a="hist" data-id="' + esc(a.id) + '" style="flex:1;">' + (open === a.id ? 'Скрыть' : 'История') + '</button>'
          + (bl ? '<button data-a="unb" data-id="' + esc(a.id) + '" style="flex:1;">Разблокировать</button>' : '<button data-a="blk" data-id="' + esc(a.id) + '" style="flex:1;">Заблокировать</button>') + '</div>'
          + (open === a.id ? (txs.length ? txs.map((x) => '<div class="fund-meta" style="margin-top:6px;"><span>' + esc(x.label) + '</span><b style="color:' + (x.amount >= 0 ? '#3ecf8e' : '#e9736f') + ';">' + (x.amount > 0 ? '+' : '') + x.amount + '</b></div>').join('') : '<p class="empty">Операций нет</p>') : '')
          + '</div>';
      }).join('') : '<div class="card"><p class="empty">Счета не найдены</p></div>');
  }

  const wait = setInterval(() => { if (loaded) { clearInterval(wait); if (isAdmin) mount(); } }, 400);
})();
