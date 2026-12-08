// Elbas AI: чат и рисование картинок внутри Elbas Bank.
// Подключение: в index.html после остальных скриптов добавьте  <script src="ai.js"></script>
(function () {
  const $ = (id) => document.getElementById(id);
  const INP = 'width:100%;padding:10px;border-radius:12px;border:1px solid #22322a;background:#0f1512;color:#eaf3ee;font-size:14px;font-family:inherit;';
  const tabs = document.querySelector('.tabs'), tag = document.querySelector('.simulator-tag');
  let A = null, mode = 'chat', busy = false, draft = '';
  let msgs = [{ role: 'assistant', content: 'Привет! Я Elbas AI. Могу ответить на вопрос, написать текст или нарисовать картинку. Чем помочь?' }];
  let imgs = [];

  const b = document.createElement('button');
  b.className = 'tab-btn'; b.dataset.tab = 'ai'; b.textContent = 'AI';
  tabs.insertBefore(b, $('tabAdmin'));
  const panel = document.createElement('div');
  panel.className = 'tab-panel'; panel.id = 'tab-ai';
  tag.parentNode.insertBefore(panel, tag);
  b.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((x) => x.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach((x) => x.classList.remove('active'));
    b.classList.add('active'); panel.classList.add('active'); refresh();
  });
  panel.addEventListener('click', onClick);
  panel.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'aiIn') { e.preventDefault(); sendChat(); } });

  async function refresh() { const j = await act('ai_state'); if (j.ok && j.ai) { A = j.ai; } render(); }
  const html = (s) => esc(s).replace(/\n/g, '<br>');

  function render() {
    const u = A || { chatLeft: '…', imgLeft: '…', imgCost: 25 };
    const tabBtn = (k, t) => '<button data-a="mode" data-m="' + k + '" style="flex:1;' + (mode === k ? '' : 'opacity:.55;') + '">' + t + '</button>';
    let body;
    if (mode === 'chat') {
      body = '<div id="aiBox" style="max-height:340px;overflow:auto;margin-bottom:10px;">'
        + msgs.map((m) => '<div style="display:flex;justify-content:' + (m.role === 'user' ? 'flex-end' : 'flex-start') + ';margin:6px 0;"><div style="max-width:85%;padding:9px 12px;border-radius:14px;font-size:14px;line-height:1.4;background:' + (m.role === 'user' ? '#1d6b4a' : '#0f1512') + ';border:1px solid #1f2b23;">' + html(m.content) + '</div></div>').join('')
        + (busy ? '<p class="sub">Elbas AI печатает…</p>' : '') + '</div>'
        + '<textarea id="aiIn" rows="2" maxlength="500" placeholder="Напишите сообщение…" style="' + INP + '">' + esc(draft) + '</textarea>'
        + '<button data-a="send" style="width:100%;margin-top:8px;"' + (busy ? ' disabled' : '') + '>Отправить</button>'
        + '<p class="sub">Сообщений сегодня осталось: <b>' + u.chatLeft + '</b> (бесплатно). ИИ может ошибаться.</p>';
    } else {
      body = '<textarea id="aiP" rows="3" maxlength="300" placeholder="Что нарисовать? Например: золотой банк в космосе" style="' + INP + '">' + esc(draft) + '</textarea>'
        + '<button data-a="gen" style="width:100%;margin-top:8px;"' + (busy ? ' disabled' : '') + '>' + (busy ? 'Рисую… (до 20 сек.)' : 'Нарисовать · ' + u.imgCost + ' ELB') + '</button>'
        + '<p class="sub">Картинок сегодня осталось: <b>' + u.imgLeft + '</b>. Деньги списываются только за готовый рисунок.</p>'
        + imgs.map((x) => '<div style="margin-top:12px;"><img src="' + x.src + '" style="width:100%;border-radius:14px;border:1px solid #1f2b23;"><p class="sub">' + esc(x.prompt) + '</p></div>').join('')
        + (imgs.length ? '<p class="sub">Чтобы сохранить, нажмите на картинку и удерживайте. Рисунки хранятся, пока открыто приложение.</p>' : '');
    }
    panel.innerHTML = '<div class="card"><p class="hist-title">✨ Elbas AI</p><div class="acct-row" style="margin-bottom:10px;">' + tabBtn('chat', '💬 Чат') + tabBtn('image', '🎨 Рисунок') + '</div>' + body + '</div>';
    const box = $('aiBox'); if (box) box.scrollTop = box.scrollHeight;
  }

  async function sendChat() {
    const text = ($('aiIn').value || '').trim();
    if (!text || busy) return;
    const hist = msgs.slice(-6);
    msgs.push({ role: 'user', content: text }); draft = ''; busy = true; render();
    const j = await act('ai_chat', { text, history: hist });
    busy = false;
    if (j.ok && j.reply) msgs.push({ role: 'assistant', content: j.reply });
    else { msgs.pop(); draft = text; notice(j.message || 'Ошибка'); }
    if (j.ai) A = j.ai;
    render();
  }
  async function gen() {
    const text = ($('aiP').value || '').trim();
    if (text.length < 3 || busy) return;
    draft = text; busy = true; render();
    const j = await act('ai_image', { prompt: text, tid: newTid() });
    busy = false;
    if (j.ok && j.image) { imgs.unshift({ src: j.image, prompt: text }); imgs = imgs.slice(0, 6); draft = ''; }
    else notice(j.message || 'Ошибка');
    if (j.ai) A = j.ai;
    render();
  }
  function onClick(e) {
    const t = e.target.closest('[data-a]');
    if (!t || t.disabled) return;
    if (t.dataset.a === 'mode') { if (!busy) { draft = ''; mode = t.dataset.m; render(); } }
    else if (t.dataset.a === 'send') sendChat();
    else if (t.dataset.a === 'gen') gen();
  }

  const wait = setInterval(() => { if (loaded) { clearInterval(wait); render(); } }, 400);
})();
