(function () {
  const paginaAtual = location.pathname.split('/').pop() || 'index.html';

  if (paginaAtual !== 'login.html' && sessionStorage.getItem('blt_authenticated') !== 'true') {
    location.replace('login.html');
    return;
  }

  const paginas = [
    ['index.html', 'MERCADOS'],
    ['stocks.html', 'AÇÕES'],
    ['portfolio.html', 'PORTFÓLIO'],
    ['macro.html', 'MACRO'],
    ['news.html', 'NOTÍCIAS'],
    ['planes.html', 'AVIÕES'],
    ['ships.html', 'NAVIOS']
  ];

  const shell = document.getElementById('app-shell');
  if (!shell) return;

  shell.innerHTML = `
    <header class="terminal-header">
      <div class="topline">
        <a href="index.html" class="brand text-decoration-none">Bloomberg<span>/</span> Terminal</a>
        <nav class="navbar-terminal">
          ${paginas.map(([url, nome], i) => `
            <a href="${url}" class="${paginaAtual === url ? 'active' : ''}" title="Alt+${i + 1}">${nome}</a>
          `).join('')}
        </nav>
        <div class="d-flex align-items-center gap-2">
          <div class="cash-pill">CAIXA: <span id="navCash">R$ 100.000,00</span></div>
          ${paginaAtual !== 'login.html' ? '<button id="logoutBtn" type="button" class="btn btn-outline-terminal btn-sm">SAIR</button>' : ''}
        </div>
      </div>
      <div class="ticker-wrap">
        <div class="ticker-track">
          <span>AGUARDANDO COTAÇÕES AO VIVO...</span>
        </div>
      </div>
      <div class="market-clocks" id="marketClocks"></div>
    </header>
  `;

  const rodape = document.createElement('footer');
  rodape.className = 'site-footer';
  rodape.innerHTML = `
    <span>BLOOMBERG LITE · PROJETO ACADÊMICO · DADOS EM TEMPO REAL</span>
    <div class="api-statuses">
      <span class="badge-api offline" data-api="mercados">MERCADOS: AGUARDANDO</span>
      <span class="badge-api offline" data-api="cambio">CÂMBIO: AGUARDANDO</span>
      <span class="badge-api offline" data-api="logistica">LOGÍSTICA: AGUARDANDO</span>
      <span class="badge-api offline" data-api="macro">MACRO: AGUARDANDO</span>
      <span class="badge-api offline" data-api="noticias">NOTÍCIAS: AGUARDANDO</span>
    </div>
  `;
  shell.appendChild(rodape);

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.onclick = () => {
      sessionStorage.removeItem('blt_authenticated');
      location.replace('login.html');
    };
  }

  const obterSaldo = () => Number(localStorage.getItem('blt_cash') || 100000);

  window.Terminal = {
    setApiStatus(nome, online) {
      const badge = document.querySelector(`[data-api="${nome}"]`);
      if (badge) {
        badge.classList.toggle('offline', !online);
        badge.textContent = `${nome.toUpperCase()}: ${online ? 'ONLINE' : 'OFFLINE'}`;
      }
    },
    cash: obterSaldo,
    formatMoney(valor) {
      return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    },
    refreshCash() {
      const el = document.getElementById('navCash');
      if (el) el.textContent = this.formatMoney(obterSaldo());
    }
  };

  function atualizarRelogios() {
    const bolsas = [
      ['B3', 'America/Sao_Paulo', 10, 17],
      ['NYSE', 'America/New_York', 9.5, 16],
      ['KRX', 'Asia/Seoul', 9, 15.5]
    ];
    const agora = new Date();

    document.getElementById('marketClocks').innerHTML = bolsas.map(([sigla, fuso, abre, fecha]) => {
      const partes = new Intl.DateTimeFormat('en-GB', {
        timeZone: fuso,
        hour: '2-digit',
        minute: '2-digit',
        weekday: 'short',
        hourCycle: 'h23'
      }).formatToParts(agora);

      const pegar = tipo => partes.find(p => p.type === tipo)?.value;
      const horaDecimal = Number(pegar('hour')) + Number(pegar('minute')) / 60;
      const aberta = !['Sat', 'Sun'].includes(pegar('weekday')) && horaDecimal >= abre && horaDecimal < fecha;

      return `<span><strong>${sigla}</strong> ${pegar('hour')}:${pegar('minute')} <b class="${aberta ? 'status-open' : 'status-closed'}">${aberta ? 'ABERTA' : 'FECHADA'}</b></span>`;
    }).join(' · ');
  }

  atualizarRelogios();
  setInterval(atualizarRelogios, 30000);
  Terminal.refreshCash();

  document.addEventListener('keydown', e => {
    const atalho = /^Digit([1-7])$/.exec(e.code);
    if (e.altKey && atalho) {
      e.preventDefault();
      location.href = paginas[Number(atalho[1]) - 1][0];
    }
  });
})();