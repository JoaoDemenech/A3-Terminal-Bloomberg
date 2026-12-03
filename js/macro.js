const MOEDAS = {
  USD: { nome: 'Dólar Americano', demo: 5.72, casas: 2 },
  EUR: { nome: 'Euro', demo: 6.18, casas: 2 },
  GBP: { nome: 'Libra Esterlina', demo: 7.35, casas: 2 },
  JPY: { nome: 'Iene Japonês', demo: 0.038, casas: 2 },
  CHF: { nome: 'Franco Suíço', demo: 6.48, casas: 2 },
  CAD: { nome: 'Dólar Canadense', demo: 4.12, casas: 2 },
  AUD: { nome: 'Dólar Australiano', demo: 3.74, casas: 2 },
  CNY: { nome: 'Yuan Chinês', demo: 0.79, casas: 2 },
  ARS: { nome: 'Peso Argentino', demo: 0.0055, casas: 2 },
  KRW: { nome: 'Won Sul-Coreano', demo: 0.0042, casas: 2 },
  BTC: { nome: 'Bitcoin', demo: 551200, casas: 8 },
  ETH: { nome: 'Ethereum', demo: 18500, casas: 6 }
};

const PRINCIPAIS = ['USD', 'EUR', 'KRW', 'BTC'];
let cotacoesCache = null;

async function obterCotacoes(forcarAtualizacao = false) {
  if (cotacoesCache && !forcarAtualizacao) return cotacoesCache;

  const pares = Object.keys(MOEDAS).map(k => `${k}-BRL`).join(',');
  const taxas = {};

  try {
    const d = await BLApp.json(`https://economia.awesomeapi.com.br/json/last/${pares}`);
    for (const k of Object.keys(MOEDAS)) {
      const bid = Number(d[k + 'BRL']?.bid);
      taxas[k] = bid > 0 ? bid : MOEDAS[k].demo;
    }
    Terminal.setApiStatus('cambio', true);
  } catch (e) {
    for (const k of Object.keys(MOEDAS)) {
      taxas[k] = MOEDAS[k].demo;
    }
    Terminal.setApiStatus('cambio', false);
  }

  cotacoesCache = taxas;
  return taxas;
}

function renderizarConversoes(taxas) {
  const valorBrl = Math.max(0, Number(document.getElementById('brlAmount').value) || 0);
  const moedaSel = document.getElementById('targetCurrency').value;
  const infoSel = MOEDAS[moedaSel] || MOEDAS.USD;
  const cotacaoSel = taxas[moedaSel] || infoSel.demo;
  const convertidoSel = valorBrl / cotacaoSel;
  const cotacaoFormatada = cotacaoSel < 0.1
    ? `R$ ${BLApp.number(cotacaoSel, 4)}`
    : BLApp.money(cotacaoSel);

  document.getElementById('directConversionResult').innerHTML = `
    <div class="d-flex justify-content-between align-items-center">
      <div>
        <div class="small-stat">${BLApp.safe(infoSel.nome)} (<span class="orange">${moedaSel}</span>)</div>
        <div class="small-stat">1 ${moedaSel} = ${cotacaoFormatada}</div>
      </div>
      <div class="value orange" style="font-size:22px;margin:0;">
        ${BLApp.number(convertidoSel, infoSel.casas)} ${moedaSel}
      </div>
    </div>
  `;

  document.getElementById('conversionResults').innerHTML = PRINCIPAIS.map(k => {
    const info = MOEDAS[k];
    const cotacao = taxas[k] || info.demo;
    return `
      <div class="watch-row">
        <span>${info.nome} <b class="orange">${k}</b></span>
        <b>${BLApp.number(valorBrl / cotacao, info.casas)} ${k}</b>
      </div>
    `;
  }).join('');
}

async function convert(forcarApi = false) {
  const taxas = await obterCotacoes(forcarApi);
  renderizarConversoes(taxas);
}

document.getElementById('convertBtn').onclick = () => convert(true);
document.getElementById('targetCurrency').onchange = () => convert(false);
document.getElementById('brlAmount').oninput = () => convert(false);

convert(true);

(async () => {
  const r = await BLApp.rates();
  if (!r) return;
  [['selic', 'Selic'], ['cdi', 'CDI'], ['ipca', 'IPCA']].forEach(([i, k]) => {
    if (r[k] != null) {
      document.getElementById(i).textContent = BLApp.number(r[k]) + '%';
      document.getElementById(i + 'S').textContent = 'BrasilAPI · último valor divulgado';
    }
  });
})();