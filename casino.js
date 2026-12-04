// Elbas Bank Casino: слоты, рулетка, скретч, лотерея (игровая валюта ELB).
// Подключение: в index.html после <script src="bank-plus.js"></script> добавьте  <script src="casino.js"></script>
(function () {
  const $ = (id) => document.getElementById(id);
  const tabs = document.querySelector('.tabs'), tag = document.querySelector('.simulator-tag');
  const INP = 'padding:8px;border-radius:10px;border:1px solid #22322a;background:#0f1512;color:#eaf3ee;font-size:13px;';
  const SYMS = ['🍒', '🍋', '🔔', '⭐', '7️⃣'], NAMES = { slots: 'Слоты', roulette: 'Рулетка', scratch: 'Скретч' };
  let C = null, busy = false, B = 10, R = { slots: '', roulette: '', scratch: '' };

  const b = document.createElement('button');
  b.className = 'tab-btn'; b.dataset.tab = 'casino'; b.textContent = 'Казино';
  tabs.insertBefore(b, $('tabAdmin'));
  const pc = document.createElement('div');
  pc.className = 'tab-panel'; pc.id = 'tab-casino';
  tag.parentNode.insertBefore(pc, tag);
  b.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((x) => x.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach((x) => x.classList.remove('active'));
    b.classList.add('active'); pc.classList.add('active'); load();
  });
  pc.addEventListener('click', onClick);

  const betV = () => { const el = $('cbet'); if (el) B = Math.floor(Number(el.value) || 0); return B; };
  async function post(a, pr) {
    if (busy) return null;
    busy = true; const j = await act(a, pr || {}); busy = false;
    if (!j.ok) { notice(j.message || 'Ошибка'); return null; }
    if (j.casino) C = j.casino;
    return j;
  }
  async function load() { await post('casino'); render(); }
  async function play(game, x) { const j = await post('play', Object.assign({ game, bet: betV(), tid: newTid() }, x || {})); return j && j.play; }
  const msg = (r) => r.payout === 0 ? '<span style="color:#e9736f;">Проигрыш −' + r.bet + ' ELB</span>'
    : r.payout > r.bet ? '<span style="color:#3ecf8e;">Выигрыш +' + (r.payout - r.bet) + ' ELB 🎉</span>' : 'Ставка возвращена';
  const box = (html) => '<div style="text-align:center;margin:10px 0;">' + html + '</div>';

  function render() {
    if (!C) return;
    const L = C.lottery, left = Math.max(0, C.next - Date.now()), h = Math.floor(left / 3600000), m = Math.floor(left % 3600000 / 60000);
    pc.innerHTML =
      '<div class="card"><p class="hist-title">Казино Elbas</p><p class="sub">ELB — игровая валюта без реальной стоимости. Играйте ради удовольствия. Ставка до ' + C.maxBet + ' ELB.</p>'
      + '<div class="acct-row" style="margin-top:10px;"><input id="cbet" type="number" min="1" max="' + C.maxBet + '" value="' + B + '" style="flex:1;min-width:0;' + INP + '">'
      + [10, 50, 100, 500].map((v) => '<button data-a="chip" data-v="' + v + '">' + v + '</button>').join('') + '</div></div>'

      + '<div class="card"><p class="hist-title">🎰 Слоты</p>' + box('<div id="rsl" style="font-size:38px;">' + (R.slots || '❔ ❔ ❔') + '</div>')
      + '<button data-a="slots" style="width:100%;">Крутить</button><p class="sub">Три одинаковых: 🍒×5 🍋×8 🔔×15 ⭐×30 7️⃣×100. Две 🍒 — ×2. Возврат ≈94%.</p></div>'

      + '<div class="card"><p class="hist-title">🎡 Рулетка</p>' + box(R.roulette || '<div style="font-size:30px;">🎡</div>')
      + '<div class="acct-row"><button data-a="red" style="flex:1;">🔴 Красное ×2</button><button data-a="black" style="flex:1;">⚫ Чёрное ×2</button></div>'
      + '<div class="acct-row" style="margin-top:8px;"><input id="cnum" type="number" min="0" max="36" placeholder="Число 0–36" style="flex:1;min-width:0;' + INP + '"><button data-a="num">На число ×36</button></div>'
      + '<p class="sub">Европейская рулетка 0–36. Зелёное 0 — выигрывает банк.</p></div>'

      + '<div class="card"><p class="hist-title">🪙 Скретч-карта</p>' + box(R.scratch || '<div style="font-size:30px;">▫️ ▫️ ▫️</div>')
      + '<button data-a="scratch" style="width:100%;">Стереть защитный слой</button><p class="sub">Призы от ×1 до ×100, шанс приза ≈36%.</p></div>'

      + '<div class="card"><p class="hist-title">🎟 Лотерея</p>'
      + '<div class="fund-meta"><span>Банк тиража: <b>' + fmt(L.pool) + ' ELB</b></span><span>Билетов: <b>' + L.total + '</b></span></div>'
      + '<div class="fund-meta"><span>Ваши: <b>' + L.mine + '/' + C.maxTickets + '</b></span><span>До тиража: <b>' + h + ' ч ' + m + ' мин</b></span></div>'
      + '<div class="acct-row" style="margin-top:10px;"><input id="ltn" type="number" min="1" max="10" value="1" style="width:70px;' + INP + '"><button data-a="lbuy" style="flex:1;">Купить билеты (' + C.price + ' ELB / шт.)</button></div>'
      + (L.last ? '<p class="sub">Прошлый тираж: ' + esc(L.last.winner) + (L.last.mine ? ' (это вы! 🎉)' : '') + ' выиграл ' + fmt(L.last.prize) + ' ELB</p>' : '')
      + '<p class="sub">Один победитель в сутки получает 90% банка.</p></div>'

      + '<div class="card"><p class="hist-title">Ваши последние игры</p>'
      + (C.log.length ? C.log.map((g) => { const n = g.payout - g.bet;
        return '<div class="fund-meta"><span>' + (NAMES[g.game] || g.game) + ' · ставка ' + g.bet + '</span><b style="color:' + (n > 0 ? '#3ecf8e' : n === 0 ? '#7a8c81' : '#e9736f') + ';">' + (n > 0 ? '+' : '') + n + '</b></div>'; }).join('')
        : '<p class="empty">Игр пока не было</p>') + '</div>';
  }

  async function onClick(e) {
    const t = e.target.closest('[data-a]');
    if (!t || busy) return;
    const a = t.dataset.a;
    if (a === 'chip') { B = Number(t.dataset.v); $('cbet').value = B; return; }
    if (a === 'lbuy') { await post('lottery_buy', { count: Number($('ltn').value), tid: newTid() }); return render(); }
    if (a === 'slots') {
      const el = $('rsl');
      const iv = setInterval(() => { el.textContent = [0, 1, 2].map(() => SYMS[Math.floor(Math.random() * 5)]).join(' '); }, 80);
      const r = await play('slots'); clearInterval(iv);
      if (r) R.slots = r.result.reels.join(' ') + '<div class="sub">' + msg(r) + '</div>';
    } else if (a === 'red' || a === 'black' || a === 'num') {
      const r = await play('roulette', { kind: a, num: Number($('cnum').value) });
      if (r) R.roulette = '<div style="font-size:30px;">' + { red: '🔴', black: '⚫', green: '🟢' }[r.result.color] + ' ' + r.result.n + '</div><div class="sub">' + msg(r) + '</div>';
    } else if (a === 'scratch') {
      const r = await play('scratch');
      if (r) R.scratch = '<div style="font-size:30px;">' + (r.mult ? '✨ ×' + r.mult + ' ✨' : '▫️ ▫️ ▫️') + '</div><div class="sub">' + msg(r) + '</div>';
    }
    render();
  }

  const wait = setInterval(() => { if (loaded) { clearInterval(wait); load(); } }, 400);
})();
