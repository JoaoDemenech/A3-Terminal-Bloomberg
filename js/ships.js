// Mapa e tabela de rastreamento marítimo de petroleiros (Digitraffic AIS)
const mapa = BLApp.criarMapa('shipMap', [60.2, 24.9], 5);
let marcadores = [];
let navios = [];

function renderizarNavios(lista) {
  marcadores.forEach(m => mapa.removeLayer(m));
  marcadores = [];
  navios = lista;

  document.getElementById('shipTable').innerHTML = navios.map(navio => {
    marcadores.push(
      L.circleMarker([navio.lat, navio.lon], {
        radius: 6,
        color: '#ff9900',
        fillColor: '#ff9900',
        fillOpacity: 0.85
      })
        .bindPopup(`<b>${BLApp.safe(navio.name)}</b><br>MMSI ${BLApp.safe(navio.mmsi)}<br>${BLApp.safe(navio.destination)}`)
        .addTo(mapa)
    );

    return `
      <tr>
        <td class="orange">${BLApp.safe(navio.name)}</td>
        <td>${BLApp.safe(navio.mmsi)}</td>
        <td>${BLApp.number(navio.speed, 1)}</td>
        <td>${BLApp.safe(navio.destination)}</td>
        <td>${navio.lat.toFixed(4)}</td>
        <td>${navio.lon.toFixed(4)}</td>
      </tr>
    `;
  }).join('') || '<tr><td colspan="6" class="muted">Nenhum petroleiro encontrado no momento.</td></tr>';
}

async function carregarNavios() {
  document.getElementById('shipTable').innerHTML = '<tr><td colspan="6" class="muted">Consultando radar marítimo...</td></tr>';

  try {
    const [posicoes, embarcacoes] = await Promise.all([
      BLApp.json('https://meri.digitraffic.fi/api/ais/v1/locations'),
      BLApp.json('https://meri.digitraffic.fi/api/ais/v1/vessels')
    ]);

    const petroleiros = new Map(
      embarcacoes.filter(v => v.shipType >= 80 && v.shipType <= 89).map(v => [v.mmsi, v])
    );

    const lista = (posicoes.features || [])
      .filter(f => petroleiros.has(f.properties.mmsi) && f.geometry)
      .map(f => {
        const info = petroleiros.get(f.properties.mmsi);
        return {
          name: info.name || 'VESSEL',
          mmsi: String(info.mmsi || ''),
          speed: Number(f.properties.sog || 0),
          destination: info.destination || 'N/D',
          lon: Number(f.geometry.coordinates[0]),
          lat: Number(f.geometry.coordinates[1])
        };
      })
      .filter(s => Number.isFinite(s.lat) && Number.isFinite(s.lon));

    Terminal.setApiStatus('logistica', true);
    renderizarNavios(lista);
  } catch (e) {
    Terminal.setApiStatus('logistica', false);
    renderizarNavios([]);
    document.getElementById('shipTable').innerHTML = `<tr><td colspan="6" class="negative">Radar marítimo indisponível (${BLApp.safe(e.message)}).</td></tr>`;
  }
}

document.getElementById('exportCsv').onclick = () => {
  const linhas = [
    ['Nome', 'MMSI', 'Velocidade', 'Destino', 'Latitude', 'Longitude'],
    ...navios.map(s => [s.name, s.mmsi, s.speed, s.destination, s.lat, s.lon])
  ];
  const csv = linhas.map(l => l.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' }));
  link.download = 'radar-navios.csv';
  link.click();
  URL.revokeObjectURL(link.href);
};

carregarNavios();