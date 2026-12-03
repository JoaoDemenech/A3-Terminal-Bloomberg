// Mapa e painel de rastreamento aéreo em tempo real (adsb.lol + CorsProxy)
const hubs = {
  ny:     { nome: 'Nova York', lat: 40.71,  lon: -74.00 },
  london: { nome: 'Londres',   lat: 51.50,  lon: -0.12  },
  seoul:  { nome: 'Seul',      lat: 37.56,  lon: 126.98 },
  sp:     { nome: 'São Paulo', lat: -23.55, lon: -46.63 }
};

const mapa = BLApp.criarMapa('flightMap', [40.71, -74.00], 6);
let marcadores = [];

function limparMarcadores() {
  marcadores.forEach(m => mapa.removeLayer(m));
  marcadores = [];
}

function renderizarVoos(voos) {
  limparMarcadores();

  const htmlLista = voos.map(voo => {
    const codigo = (voo.flight || voo.r || voo.hex || 'UNKNOWN').trim();
    const altitude = voo.alt_baro === 'ground' ? 'SOLO' : `${BLApp.number(voo.alt_baro, 0)} ft`;
    const velocidade = `${Math.round(Number(voo.gs || 0))} kt`;

    marcadores.push(
      L.circleMarker([Number(voo.lat), Number(voo.lon)], {
        radius: 5,
        color: '#ff9900',
        fillColor: '#ff9900',
        fillOpacity: 0.85
      })
        .bindPopup(`<b>${BLApp.safe(codigo)}</b><br>Altitude: ${altitude}<br>Velocidade: ${velocidade}`)
        .addTo(mapa)
    );

    return `
      <div class="watch-row">
        <div>
          <b class="orange">${BLApp.safe(codigo)}</b>
          <div>ALT ${altitude}</div>
          <div>SPD ${velocidade}</div>
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('flightList').innerHTML = htmlLista || '<p class="muted">Nenhum voo encontrado na área.</p>';
}

async function carregarRadar(chaveHub = 'ny') {
  const hub = hubs[chaveHub] || hubs.ny;
  mapa.setView([hub.lat, hub.lon], 6);
  limparMarcadores();
  document.getElementById('flightList').innerHTML = `<p class="muted">Consultando radar em ${hub.nome}...</p>`;

  const apiUrl = `https://api.adsb.lol/v2/point/${hub.lat}/${hub.lon}/250`;
  const proxyKey = BLApp.cfg().corsProxyKey;
  const url = proxyKey
    ? `https://corsproxy.io/?key=${encodeURIComponent(proxyKey)}&url=${encodeURIComponent(apiUrl)}`
    : apiUrl;

  try {
    const dados = await BLApp.json(url);
    const voos = (dados.ac || [])
      .filter(v => Number.isFinite(Number(v.lat)) && Number.isFinite(Number(v.lon)))
      .slice(0, 60);

    Terminal.setApiStatus('logistica', true);
    renderizarVoos(voos);
  } catch (e) {
    Terminal.setApiStatus('logistica', false);
    document.getElementById('flightList').innerHTML = `<p class="negative">Radar indisponível (${BLApp.safe(e.message)}).</p>`;
  }
}

document.querySelectorAll('.hub').forEach(btn => {
  btn.onclick = () => carregarRadar(btn.dataset.hub);
});

carregarRadar('ny');