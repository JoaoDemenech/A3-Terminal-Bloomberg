// Exibe os principais índices e cotações do painel de mercados
const MOEDAS = {
  USD: 'Dólar americano',
  EUR: 'Euro',
  KRW: 'Won sul-coreano',
  BTC: 'Bitcoin'
};

const formatarVariacao = pct =>
  `<span class="${pct >= 0 ? 'positive' : 'negative'}">${pct >= 0 ? '▲' : '▼'} ${Math.abs(pct).toFixed(2)}%</span>`;

async function carregarIndices() {
  const indices = await BLApp.idx();
  const lista = Object.entries(indices);
  const elSentimento = document.getElementById('marketSentiment');

  if (!lista.length) {
    document.getElementById('indexCards').innerHTML = `
      <div class="col-12">
        <div class="metric-card muted">Índices indisponíveis (verifique os tokens da Brapi e Finnhub em js/config.js).</div>
      </div>
    `;
    if (elSentimento) elSentimento.textContent = '—';
    return;
  }

  document.getElementById('indexCards').innerHTML = lista.map(([nome, dados]) => `
    <div class="col-md-4">
      <div class="metric-card">
        <div class="label">${nome}${dados.proxy ? ' (ETF ' + dados.proxy + ')' : ''}</div>
        <div class="value">${BLApp.number(dados.price)}</div>
        ${formatarVariacao(dados.change)} <span class="muted">AO VIVO</span>
      </div>
    </div>
  `).join('');

  if (elSentimento) {
    const altas = lista.filter(([, d]) => d.change >= 0).length;
    elSentimento.textContent = altas === lista.length ? 'ALTA' : altas === 0 ? 'BAIXA' : 'MISTO';
  }
}

async function carregarCambio() {
  const cotacoes = await BLApp.fxFull();

  if (!cotacoes) {
    document.getElementById('fxTable').innerHTML =
      '<tr><td colspan="4" class="muted">Cotações de câmbio indisponíveis no momento.</td></tr>';
    return;
  }

  document.getElementById('fxTable').innerHTML = Object.entries(MOEDAS).map(([moeda, descricao]) => {
    const live = cotacoes[moeda + 'BRL'];
    if (!live) return '';
    return `
      <tr>
        <td class="orange">${moeda}</td>
        <td>${descricao}</td>
        <td>R$ ${BLApp.number(Number(live.bid), moeda === 'KRW' ? 5 : 2)}</td>
        <td>${formatarVariacao(Number(live.pctChange))}</td>
      </tr>
    `;
  }).join('');

  document.getElementById('lastUpdated').textContent = new Date().toLocaleTimeString('pt-BR');
}

function atualizarPainel() {
  carregarIndices();
  carregarCambio();
}

document.getElementById('refreshFeed').onclick = atualizarPainel;
atualizarPainel();
setInterval(atualizarPainel, 60000);