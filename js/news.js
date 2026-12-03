const notes = document.getElementById('operatorNotes');
notes.value = localStorage.getItem('blt_notes') || '';

notes.oninput = () => {
  localStorage.setItem('blt_notes', notes.value);
  document.getElementById('noteSaved').textContent = 'Salvo ' + new Date().toLocaleTimeString('pt-BR');
};

document.getElementById('clearNotes').onclick = () => {
  notes.value = '';
  localStorage.removeItem('blt_notes');
};

let items = [];

function draw() {
  const f = document.getElementById('newsFilter').value.toLowerCase();
  const a = items.filter(n => (n.title + n.source).toLowerCase().includes(f));

  document.getElementById('newsList').innerHTML = a.map((n, i) => `
    <article class="watch-row align-items-start">
      <div>
        <div class="eyebrow">
          WIRE ${String(i + 1).padStart(2, '0')} · ${BLApp.safe(n.source)}${n.date ? ' · ' + new Date(n.date).toLocaleString('pt-BR') : ''}
        </div>
        <div style="font-size:14px">
          ${n.link && /^https?:/.test(n.link)
            ? `<a class="orange" href="${BLApp.safe(n.link)}" target="_blank" rel="noopener">${BLApp.safe(n.title)}</a>`
            : BLApp.safe(n.title)}
        </div>
        <div class="small-stat">${BLApp.safe(n.sum || '')}</div>
      </div>
      <span class="orange">●</span>
    </article>
  `).join('') || '<p class="muted">Nenhuma manchete encontrada.</p>';
}

async function load() {
  document.getElementById('newsList').innerHTML = '<p class="muted">Carregando...</p>';
  const r = await BLApp.news();
  items = r || DemoData.news.map(x => ({
    title: x.headline,
    source: x.source,
    link: '',
    sum: 'Resumo demonstrativo (feed offline)',
    date: 0
  }));
  draw();
}

document.getElementById('newsFilter').oninput = draw;
document.getElementById('reloadNews').onclick = load;

load();