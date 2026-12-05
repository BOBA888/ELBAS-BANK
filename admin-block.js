// Elbas Bank: вкладка «Блокировки» (видна только администратору).
// Подключение: в index.html после остальных скриптов добавьте  <script src="admin-block.js"></script>
(function () {
  const $ = (id) => document.getElementById(id);
  const INP = 'padding:8px;border-radius:10px;border:1px solid #22322a;background:#0f1512;color:#eaf3ee;font-size:13px;width:100%;margin-bottom:8px;';
  let panel = null, blocks = [], busy = false;

  async function call(a, p) {
    if (busy) return;
    busy = true; const j = await act(a, p || {}); busy = false;
    if (!j.ok) { notice(j.message || 'Ошибка'); return; }
    if (j.blocks) { blocks = j.blocks; render(); }
  }

  function mount() {
    const btn = document.createElement('button');
    btn.className = 'tab-btn'; btn.dataset.tab = 'blocks'; btn.textContent = 'Блокировки';
    document.querySelector('.tabs').appendChild(btn);
    panel = document.createElement('div');
    panel.className = 'tab-panel'; panel.id = 'tab-blocks';
    const tag = document.querySelector('.simulator-tag');
    tag.parentNode.insertBefore(panel, tag);
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((x) => x.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((x) => x.classList.remove('active'));
      btn.classList.add('active'); panel.classList.add('active'); call('admin_blocks');
    });
    panel.addEventListener('click', (e) => {
      const t = e.target.closest('[data-a]');
      if (!t) return;
      if (t.dataset.a === 'block') call('admin_block', { account: $('blkId').value, reason: $('blkWhy').value });
      else if (t.dataset.a === 'unblock') call('admin_unblock', { account: t.dataset.id });
    });
    render();
  }

  function render() {
    panel.innerHTML =
      '<div class="card"><p class="hist-title">Заблокировать счёт</p>'
      + '<input id="blkId" placeholder="ID счёта: EL-123456" style="' + INP + '">'
      + '<input id="blkWhy" maxlength="100" placeholder="Причина" style="' + INP + '">'
      + '<button data-a="block" style="width:100%;">Заблокировать</button>'
      + '<p class="sub">Заблокированный счёт не может переводить, играть и пополняться. Игрок получит уведомление в Telegram.</p></div>'
      + '<div class="card"><p class="hist-title">Заблокированные счета</p>'
      + (blocks.length ? blocks.map((b) => '<div class="doc-item"><div class="doc-title">' + esc(b.account) + (b.username ? ' · @' + esc(b.username) : '') + '</div>'
        + '<p class="sub">' + esc(b.reason) + ' · ' + fmtTs(b.ts) + '</p>'
        + '<button data-a="unblock" data-id="' + esc(b.account) + '" style="width:100%;">Разблокировать</button></div>').join('')
        : '<p class="empty">Нет заблокированных счетов</p>') + '</div>';
  }

  const wait = setInterval(() => { if (loaded) { clearInterval(wait); if (isAdmin) mount(); } }, 400);
})();
