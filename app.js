const API_URL = 'https://script.google.com/macros/s/AKfycby9-VqZR4xY_CkkRe3t_n97SOMmo4QJw8UH3g4h8ZB_9PiBzGiYhURxdWQhbTIwOQC0/exec';
const AUTO_REFRESH_MS = 5 * 60 * 1000; // 5 minutos

const COACH_TABS = [
  ['home', 'HOME'],
  ['portal', 'PORTAL'],
  ['caixa', 'CAIXA'],
  ['relatorio', 'RELATORIO'],
  ['jogos', 'JOGOS'],
  ['atuacoes', 'ATUACOES'],
  ['folha', 'FOLHA'],
  ['financas', 'FINANCAS'],
  ['base_aval', 'BASE_AVAL'],
  ['metas', 'METAS'],
  ['trofeus', 'TROFEUS'],
  ['elenco', 'ELENCO'],
  ['estrelas', 'ESTRELAS'],
  ['comissao', 'COMISSAO'],
  ['funcionarios', 'FUNCIONARIOS'],
  ['clube', 'CLUBE'],
  ['estadio', 'ESTADIO'],
  ['base', 'BASE'],
  ['temporadas', 'TEMPORADAS']
];

const state = {
  publicData: null,
  coachData: null,
  activeCoachTab: 'home',
  refreshTimer: null
};

const el = (id) => document.getElementById(id);

/* =========================================================
 * INICIALIZAÇÃO E EVENTOS
 * ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  bindEvents();
  initApp();
});

function bindEvents() {
  // Abas públicas
  document.querySelectorAll('#public-tabs .tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#public-tabs .tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('#public-view .tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      el(btn.dataset.tab).classList.add('active');
    });
  });

  // Botões principais
  el('btn-refresh').addEventListener('click', () => initApp(true));
  el('btn-open-login').addEventListener('click', () => {
    el('login-error').classList.add('hidden');
    el('login-modal').classList.remove('hidden');
    el('login-user').focus();
  });
  el('btn-close-login').addEventListener('click', () => el('login-modal').classList.add('hidden'));
  el('btn-logout').addEventListener('click', logout);
  el('login-form').addEventListener('submit', handleLoginSubmit);

  // Filtros de busca
  el('search-pub-elenco').addEventListener('input', (e) => renderPublicElenco(e.target.value));
  el('search-pub-jogos').addEventListener('input', (e) => renderPublicJogos(e.target.value));
  el('search-coach-table').addEventListener('input', (e) => renderCoachTable(state.activeCoachTab, e.target.value));
}

async function initApp(forceNoCache = false) {
  const token = sessionStorage.getItem('vmc_token');
  if (token) {
    await loadCoachData(token);
  } else {
    await loadPublicData(forceNoCache);
  }

  if (state.refreshTimer) clearInterval(state.refreshTimer);
  state.refreshTimer = setInterval(() => {
    const t = sessionStorage.getItem('vmc_token');
    if (t) loadCoachData(t);
    else loadPublicData(false);
  }, AUTO_REFRESH_MS);
}

function setSyncStatus(text, kind = '') {
  const pill = el('sync-status');
  pill.textContent = text;
  pill.className = 'status-pill' + (kind ? ' ' + kind : '');
}

/* =========================================================
 * MODO PÚBLICO
 * ========================================================= */
async function loadPublicData(forceNoCache = false) {
  setSyncStatus('Sincronizando...');
  try {
    const url = `${API_URL}?mode=public${forceNoCache ? '&nocache=1' : ''}`;
    const res = await fetch(url);
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || 'Erro ao carregar dados públicos.');

    state.publicData = json.data;
    showPublicView();
    renderPublicData();
    setSyncStatus('Atualizado às ' + formatTime(json.data?.meta?.ultima_sincronizacao), 'ok');
  } catch (err) {
    setSyncStatus('Erro na sincronização', 'err');
    el('club-subtitle').textContent = err.message;
  }
}

function showPublicView() {
  el('public-view').classList.remove('hidden');
  el('coach-view').classList.add('hidden');
  el('btn-open-login').classList.remove('hidden');
  el('btn-logout').classList.add('hidden');
}

function renderPublicData() {
  const d = state.publicData;
  if (!d) return;

  el('club-title').textContent = d.meta?.clube || 'Verify My Club 3.1';
  el('club-subtitle').textContent = `${d.meta?.estadio || ''} · Temporada ${d.meta?.temporada || ''}`;
  el('pub-next-match').textContent = d.proximo_jogo || 'Sem partida agendada';

  // KPIs calculados apenas a partir dos jogos retornados
  const encerrados = (d.jogos || []).filter(j => String(j.situacao).toLowerCase() === 'encerrado');
  const v = encerrados.filter(j => j.resultado === 'V').length;
  const e = encerrados.filter(j => j.resultado === 'E').length;
  const der = encerrados.filter(j => j.resultado === 'D').length;
  const pts = encerrados.reduce((s, j) => s + (Number(j.pontos) || 0), 0);
  const gf = encerrados.reduce((s, j) => s + (Number(j.gf) || 0), 0);
  const gc = encerrados.reduce((s, j) => s + (Number(j.gc) || 0), 0);
  const aprov = encerrados.length ? ((pts / (encerrados.length * 3)) * 100).toFixed(1) + '%' : '0%';

  el('pub-kpis').innerHTML = [
    ['Jogos', encerrados.length],
    ['Vitórias / Empates / Derrotas', `${v} / ${e} / ${der}`],
    ['Pontos', pts],
    ['Aproveitamento', aprov],
    ['Gols Pró / Contra', `${gf} / ${gc}`],
    ['Saldo', gf - gc]
  ].map(([label, val]) => `
    <div class="kpi-card">
      <div class="kpi-label">${escapeHtml(label)}</div>
      <div class="kpi-value">${escapeHtml(String(val))}</div>
    </div>
  `).join('');

  // Últimos 5 resultados
  const ultimos = [...encerrados].slice(-5).reverse();
  renderObjectTable(
    'pub-last-matches',
    ultimos,
    [
      ['data', 'Data'],
      ['competicao', 'Competição'],
      ['mando', 'Mando'],
      ['adversario', 'Adversário'],
      ['gf', 'GF'],
      ['gc', 'GC'],
      ['resultado', 'Res.']
    ]
  );

  renderPublicElenco(el('search-pub-elenco').value);
  renderPublicJogos(el('search-pub-jogos').value);
  renderRawTable('pub-trofeus-table', d.trofeus || []);
}

function renderPublicElenco(query = '') {
  const q = query.trim().toLowerCase();
  const rows = (state.publicData?.elenco || []).filter(r =>
    !q || String(r.nome).toLowerCase().includes(q) || String(r.posicao).toLowerCase().includes(q)
  );
  renderObjectTable('pub-elenco-table', rows, [
    ['id', 'ID'],
    ['nome', 'Nome'],
    ['posicao', 'Pos.'],
    ['situacao', 'Situação'],
    ['overall', 'OVR'],
    ['jogos', 'J'],
    ['gols', 'G'],
    ['assistencias', 'A'],
    ['nota_media', 'Nota'],
    ['minutos', 'Min'],
    ['amarelos', 'CA'],
    ['vermelhos', 'CV']
  ]);
}

function renderPublicJogos(query = '') {
  const q = query.trim().toLowerCase();
  const rows = [...(state.publicData?.jogos || [])].reverse().filter(r =>
    !q || String(r.adversario).toLowerCase().includes(q) || String(r.competicao).toLowerCase().includes(q)
  );
  renderObjectTable('pub-jogos-table', rows, [
    ['id', 'ID'],
    ['data', 'Data'],
    ['competicao', 'Competição'],
    ['rodada', 'Rod.'],
    ['mando', 'Mando'],
    ['adversario', 'Adversário'],
    ['gf', 'GF'],
    ['gc', 'GC'],
    ['resultado', 'Res.'],
    ['situacao', 'Situação'],
    ['pagantes', 'Público'],
    ['relato', 'Relato']
  ]);
}

/* =========================================================
 * AUTENTICAÇÃO E ÁREA DO TREINADOR
 * ========================================================= */
async function handleLoginSubmit(e) {
  e.preventDefault();
  const btn = el('btn-submit-login');
  const errBox = el('login-error');
  errBox.classList.add('hidden');
  btn.disabled = true;
  btn.textContent = 'Validando...';

  try {
    const user = el('login-user').value.trim();
    const password = el('login-pass').value;

    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'login', user, password })
    });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || 'Usuário ou senha inválidos.');

    sessionStorage.setItem('vmc_token', json.token);
    sessionStorage.setItem('vmc_clube', json.clube);

    el('login-form').reset();
    el('login-modal').classList.add('hidden');
    await loadCoachData(json.token);
  } catch (err) {
    errBox.textContent = err.message;
    errBox.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Entrar';
  }
}

async function logout() {
  const token = sessionStorage.getItem('vmc_token');
  sessionStorage.removeItem('vmc_token');
  sessionStorage.removeItem('vmc_clube');
  state.coachData = null;
  if (token) {
    fetch(`${API_URL}?mode=logout&token=${encodeURIComponent(token)}`).catch(() => {});
  }
  await loadPublicData(false);
}

async function loadCoachData(token) {
  setSyncStatus('Carregando área do treinador...');
  try {
    const res = await fetch(`${API_URL}?mode=coach&token=${encodeURIComponent(token)}`);
    const json = await res.json();

    if (!json.ok) {
      sessionStorage.removeItem('vmc_token');
      sessionStorage.removeItem('vmc_clube');
      setSyncStatus('Sessão expirada', 'err');
      await loadPublicData(false);
      return;
    }

    state.coachData = json.data;
    showCoachView(json.clube);
    buildCoachSidebar();
    renderCoachTable(state.activeCoachTab, el('search-coach-table').value);
    setSyncStatus('Atualizado às ' + formatTime(json.data?.meta?.ultima_sincronizacao), 'ok');
  } catch (err) {
    setSyncStatus('Erro ao carregar painel', 'err');
  }
}

function showCoachView(clube) {
  el('public-view').classList.add('hidden');
  el('coach-view').classList.remove('hidden');
  el('btn-open-login').classList.add('hidden');
  el('btn-logout').classList.remove('hidden');

  el('club-title').textContent = clube || 'Área do Treinador';
  el('club-subtitle').textContent = 'Modo Treinador · Visão Integral';
  el('coach-club-label').textContent = `Clube: ${clube || ''}`;
  el('coach-sheet-label').textContent = state.coachData?.meta?.planilha ? ` · Planilha: ${state.coachData.meta.planilha}` : '';
}

function buildCoachSidebar() {
  const sidebar = el('coach-sidebar');
  sidebar.innerHTML = COACH_TABS.map(([key, label]) => `
    <button class="${state.activeCoachTab === key ? 'active' : ''}" data-key="${key}">
      ${escapeHtml(label)}
    </button>
  `).join('');

  sidebar.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeCoachTab = btn.dataset.key;
      el('search-coach-table').value = '';
      sidebar.querySelectorAll('button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      el('coach-tab-title').textContent = btn.textContent.trim();
      renderCoachTable(state.activeCoachTab, '');
    });
  });
}

function renderCoachTable(tabKey, query = '') {
  const rows = state.coachData?.[tabKey] || [];
  renderRawTable('coach-table-container', rows, query);
}

/* =========================================================
 * RENDERIZAÇÃO GENÉRICA DE TABELAS
 * ========================================================= */
function renderObjectTable(containerId, rows, columns) {
  const target = el(containerId);
  if (!rows || rows.length === 0) {
    target.innerHTML = '<p class="muted">Nenhum registro encontrado.</p>';
    return;
  }

  const head = columns.map(([, label]) => `<th>${escapeHtml(label)}</th>`).join('');
  const body = rows.map(row => `
    <tr>
      ${columns.map(([key]) => `<td>${escapeHtml(row[key] ?? '')}</td>`).join('')}
    </tr>
  `).join('');

  target.innerHTML = `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

function renderRawTable(containerId, rows, query = '') {
  const target = el(containerId);
  if (!rows || rows.length === 0) {
    target.innerHTML = '<p class="muted">Aba vazia ou sem dados.</p>';
    return;
  }

  const q = query.trim().toLowerCase();
  const filtered = q
    ? rows.filter((row, idx) => idx === 0 || row.some(cell => String(cell ?? '').toLowerCase().includes(q)))
    : rows;

  const maxCols = filtered.reduce((m, r) => Math.max(m, r.length), 0);
  const body = filtered.map((row, rIdx) => {
    const cells = [];
    for (let c = 0; c < maxCols; c++) {
      const tag = rIdx === 0 ? 'th' : 'td';
      cells.push(`<${tag}>${escapeHtml(row[c] ?? '')}</${tag}>`);
    }
    return `<tr>${cells.join('')}</tr>`;
  }).join('');

  target.innerHTML = `<table><tbody>${body}</tbody></table>`;
}

function formatTime(iso) {
  if (!iso) return '--:--';
  const d = new Date(iso);
  if (isNaN(d)) return '--:--';
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(val) {
  return String(val)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
