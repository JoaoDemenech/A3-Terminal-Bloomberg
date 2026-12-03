const PK = 'blt_positions';
const HK = 'blt_history';

const getP = () => JSON.parse(localStorage.getItem(PK) || '{}');
const getH = () => JSON.parse(localStorage.getItem(HK) || '[]');

if (!localStorage.getItem('blt_cash')) {
  localStorage.setItem('blt_cash', '100000');
}

function render() {
  Terminal.refreshCash();
  document.getElementById('cashBalance').textContent = Terminal.formatMoney(Terminal.cash());

  const p = getP();
  document.getElementById('positions').innerHTML = Object.entries(p).map(([s, x]) => {
    const q = DemoData.stocks[s]?.price || x.avg;
    const r = (q - x.avg) * x.qty;
    return `
      <tr>
        <td class="orange">${BLApp.safe(s)}</td>
        <td>${x.qty}</td>
        <td>${BLApp.number(x.avg)}</td>
        <td>${BLApp.number(q)}</td>
        <td class="${r >= 0 ? 'positive' : 'negative'}">${BLApp.money(r)}</td>
      </tr>
    `;
  }).join('') || '<tr><td colspan="5" class="muted">Nenhuma posição aberta.</td></tr>';

  document.getElementById('history').innerHTML = getH().slice().reverse().map(x => `
    <tr>
      <td>${new Date(x.time).toLocaleString('pt-BR')}</td>
      <td class="orange">${BLApp.safe(x.s)}</td>
      <td>${x.side}</td>
      <td>${x.qty}</td>
      <td>${BLApp.number(x.price)}</td>
      <td>${BLApp.money(x.total)}</td>
    </tr>
  `).join('') || '<tr><td colspan="6" class="muted">Nenhuma operação.</td></tr>';
}

document.getElementById('tradeForm').onsubmit = async e => {
  e.preventDefault();

  const s = document.getElementById('tradeSymbol').value.trim().toUpperCase();
  const side = document.getElementById('tradeSide').value;
  const qty = +document.getElementById('tradeQty').value;
  const q = await BLApp.stock(s);
  const price = q.price;
  const total = qty * price;
  let cash = Terminal.cash();
  const p = getP();

  if (side === 'BUY') {
    if (total > cash) {
      document.getElementById('tradeMessage').innerHTML = '<span class="negative">Saldo insuficiente.</span>';
      return;
    }
    cash -= total;
    const o = p[s] || { qty: 0, avg: 0 };
    p[s] = {
      qty: o.qty + qty,
      avg: (o.qty * o.avg + total) / (o.qty + qty)
    };
  } else {
    if (!p[s] || p[s].qty < qty) {
      document.getElementById('tradeMessage').innerHTML = '<span class="negative">Quantidade insuficiente para venda.</span>';
      return;
    }
    p[s].qty -= qty;
    cash += total;
    if (!p[s].qty) delete p[s];
  }

  localStorage.setItem('blt_cash', cash);
  localStorage.setItem(PK, JSON.stringify(p));

  const h = getH();
  h.push({
    time: new Date().toISOString(),
    s,
    side,
    qty,
    price,
    total
  });
  localStorage.setItem(HK, JSON.stringify(h));

  document.getElementById('tradeMessage').innerHTML = '<span class="positive">ORDEM SIMULADA REGISTRADA.</span>';
  render();
};

document.getElementById('confirmDeposit').onclick = () => {
  const n = +document.getElementById('depositAmount').value;
  if (n > 0) {
    localStorage.setItem('blt_cash', Terminal.cash() + n);
    render();
    bootstrap.Modal.getInstance(document.getElementById('depositModal')).hide();
  }
};

document.getElementById('resetAccount').onclick = () => {
  if (confirm('Resetar saldo e carteira?')) {
    localStorage.setItem('blt_cash', '100000');
    localStorage.removeItem(PK);
    localStorage.removeItem(HK);
    render();
  }
};

const sym = new URLSearchParams(location.search).get('symbol');
if (sym) document.getElementById('tradeSymbol').value = sym.toUpperCase();

render();