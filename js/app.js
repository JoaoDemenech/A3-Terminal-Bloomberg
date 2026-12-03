// Funções compartilhadas: chamadas às APIs, formatação e criação de mapas
window.BLApp = {
  cfg() {
    return window.TERMINAL_CONFIG || {};
  },

  async json(url) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: ctrl.signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  },

  money(valor, moeda = 'BRL') {
    return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: moeda });
  },

  number(valor, casas = 2) {
    return Number(valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
  },

  safe(texto) {
    return String(texto ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  },

  isBrTicker(ticker) {
    return /^[A-Z]{4}\d{1,2}$/.test(ticker) || ticker.startsWith('^');
  },

  criarMapa(elementId, coords, zoom) {
    const mapa = L.map(elementId).setView(coords, zoom);
    const cartoKey = this.cfg().cartoKey;
    const tileUrl = cartoKey
      ? `https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(cartoKey)}`
      : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';

    L.tileLayer(tileUrl, { attribution: '© OpenStreetMap © CARTO / Esri', maxZoom: 16 }).addTo(mapa);
    return mapa;
  },

  async fxFull() {
    try {
      const dados = await this.json('https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL,KRW-BRL,BTC-BRL');
      Terminal.setApiStatus('cambio', true);
      return dados;
    } catch (e) {
      Terminal.setApiStatus('cambio', false);
      return null;
    }
  },

  async fx() {
    const dados = await this.fxFull();
    if (!dados) return null;
    return {
      USD: +dados.USDBRL.bid,
      EUR: +dados.EURBRL.bid,
      KRW: +dados.KRWBRL.bid,
      BTC: +dados.BTCBRL.bid
    };
  },

  async stock(ticker) {
    const sym = String(ticker || '').trim().toUpperCase();
    const { brapiToken, finnhubToken } = this.cfg();

    if (this.isBrTicker(sym)) {
      try {
        const url = `https://brapi.dev/api/quote/${encodeURIComponent(sym)}${brapiToken ? '?token=' + encodeURIComponent(brapiToken) : ''}`;
        const dados = await this.json(url);
        const ativo = dados.results?.[0];
        if (ativo?.regularMarketPrice) {
          Terminal.setApiStatus('mercados', true);
          return { price: ativo.regularMarketPrice, change: ativo.regularMarketChangePercent || 0, source: 'Brapi' };
        }
      } catch (e) {}
    } else if (finnhubToken) {
      try {
        const dados = await this.json(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(sym)}&token=${encodeURIComponent(finnhubToken)}`);
        if (dados.c) {
          Terminal.setApiStatus('mercados', true);
          return { price: dados.c, change: dados.dp || 0, source: 'Finnhub' };
        }
      } catch (e) {}
    }

    Terminal.setApiStatus('mercados', false);
    return null;
  },

  async idx() {
    const { brapiToken, finnhubToken } = this.cfg();
    const indices = {};

    if (brapiToken) {
      try {
        const dados = await this.json('https://brapi.dev/api/quote/%5EBVSP?token=' + encodeURIComponent(brapiToken));
        const ibov = dados.results?.[0];
        if (ibov?.regularMarketPrice) {
          indices.IBOV = { price: ibov.regularMarketPrice, change: ibov.regularMarketChangePercent || 0 };
        }
      } catch (e) {}
    }

    if (finnhubToken) {
      for (const [nome, sym] of [['S&P 500', 'SPY'], ['KOSPI', 'EWY']]) {
        try {
          const dados = await this.json(`https://finnhub.io/api/v1/quote?symbol=${sym}&token=${encodeURIComponent(finnhubToken)}`);
          if (dados.c) indices[nome] = { price: dados.c, change: dados.dp || 0, proxy: sym };
        } catch (e) {}
      }
    }

    Terminal.setApiStatus('mercados', Object.keys(indices).length > 0);
    return indices;
  },

  async rates() {
    try {
      const dados = await this.json('https://brasilapi.com.br/api/taxas/v1');
      const taxa = nome => dados.find(x => x.nome === nome)?.valor;
      Terminal.setApiStatus('macro', true);
      return { Selic: taxa('Selic'), CDI: taxa('CDI'), IPCA: taxa('IPCA') };
    } catch (e) {
      Terminal.setApiStatus('macro', false);
      return null;
    }
  },

  async news() {
    const { finnhubToken } = this.cfg();

    if (finnhubToken) {
      try {
        const dados = await this.json('https://finnhub.io/api/v1/news?category=general&token=' + encodeURIComponent(finnhubToken));
        if (dados.length) {
          Terminal.setApiStatus('noticias', true);
          return dados.slice(0, 30).map(n => ({
            title: n.headline,
            source: n.source,
            link: n.url,
            sum: n.summary,
            date: n.datetime * 1000
          }));
        }
      } catch (e) {}
    }

    try {
      const feeds = [
        ['BBC Business', 'https://feeds.bbci.co.uk/news/business/rss.xml'],
        ['G1 Economia', 'https://g1.globo.com/rss/g1/economia/']
      ];
      const resultados = await Promise.allSettled(
        feeds.map(([fonte, url]) =>
          this.json('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(url)).then(d =>
            d.items.map(i => ({
              title: i.title,
              source: fonte,
              link: i.link,
              sum: (i.description || '').replace(/<[^>]*>/g, '').slice(0, 160),
              date: new Date(String(i.pubDate).replace(' ', 'T') + 'Z').getTime()
            }))
          )
        )
      );
      const lista = resultados.flatMap(r => r.value || []).sort((a, b) => b.date - a.date);
      if (lista.length) {
        Terminal.setApiStatus('noticias', true);
        return lista;
      }
    } catch (e) {}

    Terminal.setApiStatus('noticias', false);
    return null;
  },

  async ticker() {
    const [cambio, indices] = await Promise.all([this.fxFull(), this.idx()]);
    const itens = Object.entries(indices).map(([nome, v]) => [nome, v.price, v.change]);

    if (cambio) {
      [['USD/BRL', 'USDBRL'], ['EUR/BRL', 'EURBRL'], ['BTC/BRL', 'BTCBRL']].forEach(([nome, par]) => {
        if (cambio[par]) itens.push([nome, +cambio[par].bid, +cambio[par].pctChange]);
      });
    }

    const faixa = document.querySelector('.ticker-track');
    if (faixa && itens.length) {
      faixa.innerHTML = itens.map(([nome, valor, varPct]) =>
        `<span>${nome} ${this.number(valor)} <b class="${varPct >= 0 ? 'positive' : 'negative'}">${varPct >= 0 ? '▲' : '▼'} ${this.number(Math.abs(varPct))}%</b></span>`
      ).join('');
    }
  }
};

BLApp.ticker();
setInterval(() => BLApp.ticker(), 60000);