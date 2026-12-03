// Pesquisa, filtros e gráfico histórico dos ativos listados
const CATALOGO_INICIAL = [
  // Brasil (B3)
  { symbol: 'PETR4', name: 'Petrobras PN',       market: 'B3',     marketLabel: 'BRASIL (B3)',   currency: 'BRL' },
  { symbol: 'VALE3', name: 'Vale ON',            market: 'B3',     marketLabel: 'BRASIL (B3)',   currency: 'BRL' },
  { symbol: 'ITUB4', name: 'Itaú Unibanco PN',   market: 'B3',     marketLabel: 'BRASIL (B3)',   currency: 'BRL' },
  { symbol: 'BBAS3', name: 'Banco do Brasil ON', market: 'B3',     marketLabel: 'BRASIL (B3)',   currency: 'BRL' },
  { symbol: 'WEGE3', name: 'WEG ON',             market: 'B3',     marketLabel: 'BRASIL (B3)',   currency: 'BRL' },
  { symbol: 'MGLU3', name: 'Magazine Luiza ON',  market: 'B3',     marketLabel: 'BRASIL (B3)',   currency: 'BRL' },

  // EUA (NASDAQ)
  { symbol: 'AAPL',  name: 'Apple Inc.',         market: 'NASDAQ', marketLabel: 'EUA (NASDAQ)',  currency: 'USD' },
  { symbol: 'NVDA',  name: 'NVIDIA Corp.',       market: 'NASDAQ', marketLabel: 'EUA (NASDAQ)',  currency: 'USD' },
  { symbol: 'MSFT',  name: 'Microsoft Corp.',    market: 'NASDAQ', marketLabel: 'EUA (NASDAQ)',  currency: 'USD' },
  { symbol: 'AMZN',  name: 'Amazon.com Inc.',    market: 'NASDAQ', marketLabel: 'EUA (NASDAQ)',  currency: 'USD' },
  { symbol: 'TSLA',  name: 'Tesla Inc.',         market: 'NASDAQ', marketLabel: 'EUA (NASDAQ)',  currency: 'USD' },

  // EUA (NYSE)
  { symbol: 'JPM',   name: 'JPMorgan Chase',     market: 'NYSE',   marketLabel: 'EUA (NYSE)',    currency: 'USD' },
  { symbol: 'V',     name: 'Visa Inc.',          market: 'NYSE',   marketLabel: 'EUA (NYSE)',    currency: 'USD' },
  { symbol: 'WMT',   name: 'Walmart Inc.',       market: 'NYSE',   marketLabel: 'EUA (NYSE)',    currency: 'USD' },
  { symbol: 'KO',    name: 'Coca-Cola Co.',      market: 'NYSE',   marketLabel: 'EUA (NYSE)',    currency: 'USD' },

  // Global (ADRs Ásia / Europa)
  { symbol: 'TSM',   name: 'TSMC (Taiwan)',      market: 'GLOBAL', marketLabel: 'GLOBAL · ÁSIA', currency: 'USD' },
  { symbol: 'BABA',  name: 'Alibaba (China)',    market: 'GLOBAL', marketLabel: 'GLOBAL · ÁSIA', currency: 'USD' },
  { symbol: 'ASML',  name: 'ASML (Holanda)',     market: 'GLOBAL', marketLabel: 'GLOBAL · EUR',  currency: 'USD' },
  { symbol: 'SONY',  name: 'Sony Group (Japão)', market: 'GLOBAL', marketLabel: 'GLOBAL · ÁSIA', currency: 'USD' }
];

let acoes = CATALOGO_INICIAL.map(item => ({ ...item, price: null, change: null }));
let chartInstance = null;

const estado = {
  mercado: 'ALL',
  busca: '',
  selecionada: 'PETR4',
  periodo: '1mo'
};

function obterAcao(symbol) {
  return acoes.find(a => a.symbol === symbol) || acoes[0];
}

function renderizarLista() {
  const termo = estado.busca.trim().toLowerCase();

  const filtradas = acoes.filter(a => {
    const passaMercado = estado.mercado === 'ALL' || a.market === estado.mercado;
    const passaBusca = !termo ||
      a.symbol.toLowerCase().includes(termo) ||
      a.name.toLowerCase().includes(termo);
    return passaMercado && passaBusca;
  });

  document.getElementById('stockCount').textContent = `${filtradas.length} ativo${filtradas.length === 1 ? '' : 's'}`;

  const tbody = document.getElementById('stockListBody');
  if (!filtradas.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="3" class="text-center muted py-4">
          Nenhum ativo encontrado no filtro atual. Pressione <b>BUSCAR</b> para consultar o ticker na API.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtradas.map(a => {
    const ativa = a.symbol === estado.selecionada ? 'active-stock' : '';
    const temDados = a.price !== null;
    const pos = (a.change || 0) >= 0;

    return `
      <tr class="stock-row ${ativa}" data-symbol="${BLApp.safe(a.symbol)}">
        <td>
          <div class="d-flex align-items-center gap-2">
            <b class="orange">${BLApp.safe(a.symbol)}</b>
            <span class="market-badge">${BLApp.safe(a.market)}</span>
          </div>
          <div class="small-stat">${BLApp.safe(a.name)}</div>
        </td>
        <td class="text-end fw-semibold">${temDados ? BLApp.money(a.price, a.currency) : '—'}</td>
        <td class="text-end">
          ${temDados
            ? `<span class="${pos ? 'positive' : 'negative'}">${pos ? '▲' : '▼'} ${BLApp.number(Math.abs(a.change))}%</span>`
            : '<span class="muted">—</span>'}
        </td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('.stock-row').forEach(row => {
    row.onclick = () => selecionarAcao(row.dataset.symbol);
  });
}

async function carregarHistorico(acao, periodo) {
  const sym = acao.symbol;
  const { brapiToken, finnhubToken } = BLApp.cfg();
  const dias = { '7d': 7, '1mo': 30, '3mo': 90 }[periodo] || 30;

  try {
    if (BLApp.isBrTicker(sym)) {
      const url = `https://brapi.dev/api/quote/${encodeURIComponent(sym)}?range=${periodo}&interval=1d${brapiToken ? '&token=' + encodeURIComponent(brapiToken) : ''}`;
      const d = await BLApp.json(url);
      const hist = d.results?.[0]?.historicalDataPrice;
      if (hist?.length > 1) {
        return {
          labels: hist.map(x => new Date(x.date * 1000).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })),
          valores: hist.map(x => x.close)
        };
      }
    } else if (finnhubToken) {
      const agora = Math.floor(Date.now() / 1000);
      const d = await BLApp.json(`https://finnhub.io/api/v1/stock/candle?symbol=${encodeURIComponent(sym)}&resolution=D&from=${agora - dias * 86400}&to=${agora}&token=${encodeURIComponent(finnhubToken)}`);
      if (d.c?.length > 1) {
        return {
          labels: d.t.map(x => new Date(x * 1000).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })),
          valores: d.c
        };
      }
    }
  } catch (e) {}

  return null;
}

async function selecionarAcao(symbol) {
  estado.selecionada = symbol;
  renderizarLista();

  const acao = obterAcao(symbol);
  if (!acao) return;

  const temDados = acao.price !== null;
  const pos = (acao.change || 0) >= 0;

  document.getElementById('chartTicker').textContent = acao.symbol;
  document.getElementById('chartMarket').textContent = acao.marketLabel;
  document.getElementById('chartName').textContent = acao.name;
  document.getElementById('chartPrice').textContent = temDados ? BLApp.money(acao.price, acao.currency) : '—';
  document.getElementById('chartChange').innerHTML = temDados
    ? `<span class="${pos ? 'positive' : 'negative'}">${pos ? '▲' : '▼'} ${BLApp.number(Math.abs(acao.change))}% hoje</span>`
    : '<span class="muted">Sem cotação ao vivo</span>';
  document.getElementById('chartSource').textContent = temDados ? '● AO VIVO' : '';
  document.getElementById('tradeLink').href = `portfolio.html?symbol=${encodeURIComponent(acao.symbol)}`;

  const hist = await carregarHistorico(acao, estado.periodo);
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }

  if (!hist) return;

  chartInstance = new Chart(document.getElementById('stockChart'), {
    type: 'line',
    data: {
      labels: hist.labels,
      datasets: [{
        label: `${acao.symbol} (${acao.currency})`,
        data: hist.valores,
        borderColor: pos ? '#22c55e' : '#ef4444',
        backgroundColor: pos ? 'rgba(34, 197, 94, 0.14)' : 'rgba(239, 68, 68, 0.14)',
        borderWidth: 2,
        pointRadius: 2,
        pointHoverRadius: 5,
        fill: true,
        tension: 0.25
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#d6dee3' } }
      },
      scales: {
        x: { ticks: { color: '#8d989f' }, grid: { color: '#1d252b' } },
        y: { ticks: { color: '#8d989f' }, grid: { color: '#1d252b' } }
      }
    }
  });
}

async function atualizarCotacoesAoVivo() {
  const { brapiToken, finnhubToken } = BLApp.cfg();
  let algumaOnline = false;

  const brTickers = acoes
    .filter(a => a.market === 'B3' && (brapiToken || ['PETR4', 'VALE3', 'ITUB4', 'MGLU3'].includes(a.symbol)))
    .map(a => a.symbol);

  const usTickers = finnhubToken
    ? acoes.filter(a => a.market !== 'B3').map(a => a.symbol)
    : [];

  const requisicoes = [
    ...brTickers.map(async sym => {
      const url = `https://brapi.dev/api/quote/${encodeURIComponent(sym)}${brapiToken ? '?token=' + encodeURIComponent(brapiToken) : ''}`;
      const d = await BLApp.json(url);
      const q = d.results?.[0];
      const alvo = acoes.find(a => a.symbol === sym);
      if (alvo && q?.regularMarketPrice) {
        alvo.price = q.regularMarketPrice;
        alvo.change = q.regularMarketChangePercent || 0;
        if (q.shortName) alvo.name = q.shortName;
        algumaOnline = true;
      }
    }),
    ...usTickers.map(async sym => {
      const d = await BLApp.json(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(sym)}&token=${encodeURIComponent(finnhubToken)}`);
      const alvo = acoes.find(a => a.symbol === sym);
      if (alvo && d.c) {
        alvo.price = d.c;
        alvo.change = d.dp || 0;
        algumaOnline = true;
      }
    })
  ];

  await Promise.allSettled(requisicoes);

  Terminal.setApiStatus('mercados', algumaOnline);
  renderizarLista();
  selecionarAcao(estado.selecionada);
}

document.querySelectorAll('#marketFilters [data-market]').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('#marketFilters [data-market]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    estado.mercado = btn.dataset.market;
    renderizarLista();
  };
});

document.getElementById('stockSearchInput').oninput = e => {
  estado.busca = e.target.value;
  renderizarLista();
};

document.getElementById('stockSearchForm').onsubmit = async e => {
  e.preventDefault();
  const sym = document.getElementById('stockSearchInput').value.trim().toUpperCase();
  if (!sym) return;

  let existente = acoes.find(a => a.symbol === sym);
  if (!existente) {
    const q = await BLApp.stock(sym);
    if (!q) {
      alert(`Ticker "${sym}" não encontrado ou API indisponível no momento.`);
      return;
    }
    const isBr = BLApp.isBrTicker(sym);
    existente = {
      symbol: sym,
      name: isBr ? `${sym} (B3)` : `${sym} (Global)`,
      market: isBr ? 'B3' : 'GLOBAL',
      marketLabel: isBr ? 'BRASIL (B3)' : 'GLOBAL',
      currency: isBr ? 'BRL' : 'USD',
      price: q.price,
      change: q.change
    };
    acoes.unshift(existente);
  }

  estado.mercado = 'ALL';
  estado.busca = sym;
  document.querySelectorAll('#marketFilters [data-market]').forEach(b => {
    b.classList.toggle('active', b.dataset.market === 'ALL');
  });

  renderizarLista();
  selecionarAcao(sym);
};

document.querySelectorAll('#rangeButtons [data-range]').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('#rangeButtons [data-range]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    estado.periodo = btn.dataset.range;
    selecionarAcao(estado.selecionada);
  };
});

renderizarLista();
selecionarAcao('PETR4');
atualizarCotacoesAoVivo();