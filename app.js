const API_URL = 'https://script.google.com/macros/s/AKfycby9-VqZR4xY_CkkRe3t_n97SOMmo4QJw8UH3g4h8ZB_9PiBzGiYhURxdWQhbTIwOQC0/exec';
const AUTO_REFRESH_MS = 5 * 60 * 1000;
const PROFILE_STORAGE_KEY = 'vmc_coach_profile_v1';

const CLUB_LOGOS = {
  'Leeds United': 'leeds.png',
  'leeds': 'leeds.png'
};

const PUBLIC_COMPS = [
  { key: 'Premier League', label: 'Premier League', type: 'Pontos Corridos', logo: 'premier-league.png', isLeague: true },
  { key: 'Carabao Cup', label: 'Carabao Cup', type: 'Mata-Mata', logo: 'carabao-cup.png', isLeague: false },
  { key: 'FA Cup', label: 'FA Cup', type: 'Mata-Mata', logo: 'fa-cup.png', isLeague: false },
  { key: 'FA Community Shield', label: 'Community Shield', type: 'Supercopa', logo: 'community-shield.png', isLeague: false },
  { key: 'Champions League', label: 'Champions League', type: 'Europeia', logo: 'champions-league.png', isLeague: false },
  { key: 'Europa League', label: 'Europa League', type: 'Europeia', logo: 'europa-league.png', isLeague: false },
  { key: 'Conference League', label: 'Conference League', type: 'Europeia', logo: 'conference-league.png', isLeague: false },
  { key: 'UEFA Super Cup', label: 'UEFA Super Cup', type: 'Supercopa', logo: 'uefa-super-cup.png', isLeague: false },
  { key: 'Intercontinental', label: 'Intercontinental', type: 'Mundial', logo: 'intercontinental.png', isLeague: false },
  { key: 'Mundial de Clubes', label: 'Mundial de Clubes', type: 'Mundial', logo: 'mundial-clubes.png', isLeague: false }
];

const TROPHY_COMPETITIONS = [
  { key: 'premier league', label: 'Premier League', img: 'trofeu-premier-league.png', isLeague: true },
  { key: 'fa cup', label: 'FA Cup', img: 'trofeu-fa-cup.png', isLeague: false },
  { key: 'carabao cup', label: 'Carabao Cup', img: 'trofeu-carabao-cup.png', isLeague: false },
  { key: 'community shield', label: 'FA Community Shield', img: 'trofeu-community-shield.png', isLeague: false },
  { key: 'champions league', label: 'Champions League', img: 'trofeu-champions-league.png', isLeague: false },
  { key: 'europa league', label: 'Europa League', img: 'trofeu-europa-league.png', isLeague: false },
  { key: 'conference league', label: 'Conference League', img: 'trofeu-conference-league.png', isLeague: false },
  { key: 'super cup', label: 'UEFA Super Cup', img: 'trofeu-uefa-super-cup.png', isLeague: false },
  { key: 'intercontinental', label: 'Intercontinental de Clubes', img: 'trofeu-intercontinental.png', isLeague: false },
  { key: 'mundial de clubes', label: 'Mundial de Clubes', img: 'trofeu-mundial-clubes.png', isLeague: false }
];

const COACH_GROUPS = [
  {
    label: 'Painéis',
    tabs: [
      ['resumo', 'Resumo Executivo'],
      ['caixa', 'Caixa de Mensagens'],
      ['relatorio', 'Relatório']
    ]
  },
  {
    label: 'Futebol',
    tabs: [
      ['elenco', 'Elenco Completo'],
      ['jogos', 'Jogos & Bilheteria'],
      ['competicoes', 'Competições'],
      ['atuacoes', 'Súmulas / Atuações'],
      ['estrelas', 'Estrelas']
    ]
  },
  {
    label: 'Financeiro',
    tabs: [
      ['financas', 'Finanças & Contratos'],
      ['folha', 'Folha Mensal']
    ]
  },
  {
    label: 'Clube & Gestão',
    tabs: [
      ['comissao', 'Comissão Técnica'],
      ['funcionarios', 'Funcionários'],
      ['clube', 'Clube'],
      ['estadio', 'Estádio'],
      ['base', 'Base'],
      ['base_aval', 'Avaliações Base'],
      ['metas', 'Metas'],
      ['trofeus', 'Troféus'],
      ['temporadas', 'Temporadas']
    ]
  }
];

const MARCO_TITLES = [
  { match: 'primeiro jogo', title: 'Estreante' },
  { match: 'primeira vitória', title: 'Vencedor' },
  { match: '10ª vitória', title: 'Estrategista' },
  { match: '25ª vitória', title: 'Comandante' },
  { match: '50ª vitória', title: 'Mestre Tático' },
  { match: '100ª vitória', title: 'Lenda da Casamata' },
  { match: '250ª vitória', title: 'Imortal' },
  { match: '50º jogo', title: 'Veterano' },
  { match: '100º jogo', title: 'Centurião' },
  { match: '200º jogo', title: 'Ícone do Clube' },
  { match: '250º jogo', title: 'Lenda Eterna' },
  { match: '50º gol', title: 'Ataque Letal' },
  { match: '100º gol', title: 'Máquina de Gols' },
  { match: '250º gol', title: 'Imparável' },
  { match: '5 vitórias seguidas', title: 'Embalado' },
  { match: '10 invictos', title: 'Muralha Invicta' }
];

const state = {
  publicData: null,
  coachData: null,
  coachClub: 'Leeds United',
  activeCoachTab: 'resumo',
  refreshTimer: null
};

let tempAvatarDataUrl = null;
let activePublicComp = 'Premier League';
const el = (id) => document.getElementById(id);

document.addEventListener('DOMContentLoaded', () => {
  applyClubLogo('Leeds United');
  bindEvents();
  setupMobileCoachNav();
  initApp();
});

function bindEvents() {
  document.querySelectorAll('#public-tabs .tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#public-tabs .tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('#public-view .tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      el(btn.dataset.tab)?.classList.add('active');
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    });
  });

  el('btn-refresh')?.addEventListener('click', () => initApp(true));
  el('btn-open-login')?.addEventListener('click', () => {
    el('login-error')?.classList.add('hidden');
    el('login-modal')?.classList.remove('hidden');
    el('login-user')?.focus();
  });
  el('btn-close-login')?.addEventListener('click', () => el('login-modal')?.classList.add('hidden'));
  el('btn-logout')?.addEventListener('click', logout);
  el('login-form')?.addEventListener('submit', handleLoginSubmit);

  el('btn-close-player')?.addEventListener('click', () => el('player-modal')?.classList.add('hidden'));
  el('player-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'player-modal') el('player-modal')?.classList.add('hidden');
  });

  el('btn-close-profile')?.addEventListener('click', () => el('profile-modal')?.classList.add('hidden'));
  el('profile-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'profile-modal') el('profile-modal')?.classList.add('hidden');
  });
  el('profile-form')?.addEventListener('submit', handleProfileSave);
  el('pf-avatar-file')?.addEventListener('change', handleAvatarUpload);
  el('pf-avatar-reset')?.addEventListener('click', () => {
    tempAvatarDataUrl = '';
    updateAvatarPreview('');
  });

  el('btn-close-match')?.addEventListener('click', () => el('match-modal')?.classList.add('hidden'));
  el('match-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'match-modal') el('match-modal')?.classList.add('hidden');
  });

  el('search-pub-elenco')?.addEventListener('input', (e) => renderPublicElenco(e.target.value));
  el('search-pub-jogos')?.addEventListener('input', (e) => renderPublicJogos(e.target.value));
  el('search-coach-table')?.addEventListener('input', (e) => renderCoachTab(state.activeCoachTab, e.target.value));

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    ['login-modal', 'player-modal', 'match-modal', 'profile-modal'].forEach(id => {
      el(id)?.classList.add('hidden');
    });
    closeMobileSidebar();
  });
}

/* =========================================================
 * NAVEGAÇÃO MOBILE (ÁREA DO TREINADOR)
 * ========================================================= */
function setupMobileCoachNav() {
  const coachView = el('coach-view');
  const sidebar = el('coach-sidebar');
  if (!coachView || !sidebar || el('mobile-coach-bar')) return;

  const bar = document.createElement('div');
  bar.id = 'mobile-coach-bar';
  bar.className = 'mobile-coach-bar';
  bar.innerHTML = `
    <button type="button" id="btn-mobile-menu" class="mobile-menu-btn" aria-label="Abrir menu">
      ☰ Menu
    </button>
    <span id="mobile-active-tab-lbl" class="mobile-active-tab-lbl">Resumo Executivo</span>
  `;
  coachView.insertBefore(bar, coachView.firstChild);

  const backdrop = document.createElement('div');
  backdrop.id = 'mobile-sidebar-backdrop';
  backdrop.className = 'mobile-sidebar-backdrop hidden';
  document.body.appendChild(backdrop);

  el('btn-mobile-menu')?.addEventListener('click', () => {
    sidebar.classList.toggle('mobile-open');
    backdrop.classList.toggle('hidden', !sidebar.classList.contains('mobile-open'));
  });

  backdrop.addEventListener('click', closeMobileSidebar);
}

function closeMobileSidebar() {
  el('coach-sidebar')?.classList.remove('mobile-open');
  el('mobile-sidebar-backdrop')?.classList.add('hidden');
}

function getLogoForClub(clubName) {
  if (!clubName) return CLUB_LOGOS['Leeds United'];
  const key = Object.keys(CLUB_LOGOS).find(k => String(clubName).toLowerCase().includes(k.toLowerCase()));
  return key ? CLUB_LOGOS[key] : null;
}

function applyClubLogo(clubName) {
  const src = getLogoForClub(clubName);
  ['header-club-logo', 'hero-club-logo', 'coach-club-logo', 'modal-club-logo'].forEach(id => {
    const img = el(id);
    if (!img) return;
    if (!src) {
      img.classList.add('hidden');
      return;
    }
    img.onerror = () => {
      img.classList.add('hidden');
      if (id === 'header-club-logo') el('header-logo-fallback')?.classList.remove('hidden');
    };
    img.onload = () => {
      img.classList.remove('hidden');
      if (id === 'header-club-logo') el('header-logo-fallback')?.classList.add('hidden');
    };
    img.src = src;
  });
}

async function initApp(forceNoCache = false) {
  const token = sessionStorage.getItem('vmc_token');
  if (token) await loadCoachData(token);
  else await loadPublicData(forceNoCache);

  if (state.refreshTimer) clearInterval(state.refreshTimer);
  state.refreshTimer = setInterval(() => {
    const t = sessionStorage.getItem('vmc_token');
    if (t) loadCoachData(t);
    else loadPublicData(false);
  }, AUTO_REFRESH_MS);
}

function setSyncStatus(text, kind = '') {
  const pill = el('sync-status');
  if (!pill) return;
  pill.textContent = text;
  pill.className = 'status-pill' + (kind ? ' ' + kind : '');
}

/* =========================================================
 * MODO PÚBLICO
 * ========================================================= */
async function loadPublicData(forceNoCache = false) {
  setSyncStatus('Sincronizando...');
  try {
    const res = await fetch(`${API_URL}?mode=public${forceNoCache ? '&nocache=1' : ''}`);
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || 'Erro ao carregar dados públicos.');

    state.publicData = json.data;
    showPublicView();
    renderPublicData();
    setSyncStatus('Atualizado às ' + formatTime(json.data?.meta?.ultima_sincronizacao), 'ok');
  } catch (err) {
    setSyncStatus('Erro na sincronização', 'err');
    if (el('club-subtitle')) el('club-subtitle').textContent = err.message;
  }
}

function showPublicView() {
  el('public-view')?.classList.remove('hidden');
  el('coach-view')?.classList.add('hidden');
  el('btn-open-login')?.classList.remove('hidden');
  el('btn-logout')?.classList.add('hidden');
  closeMobileSidebar();
}

function renderPublicData() {
  const d = state.publicData;
  if (!d) return;

  const clubName = d.meta?.clube || 'Leeds United';
  applyClubLogo(clubName);

  if (el('club-title')) el('club-title').textContent = clubName;
  if (el('club-subtitle')) el('club-subtitle').textContent = `${d.meta?.estadio || ''} · Temporada ${d.meta?.temporada || ''}`;
  if (el('hero-club-name')) el('hero-club-name').textContent = clubName;
  if (el('hero-club-meta')) el('hero-club-meta').textContent = `${d.meta?.estadio || ''} · Temporada ${d.meta?.temporada || ''}`;
  if (el('pub-next-match')) el('pub-next-match').textContent = d.proximo_jogo || 'Sem partida agendada';

  const encerrados = (d.jogos || []).filter(j => String(j?.situacao || '').toLowerCase() === 'encerrado');
  const v = encerrados.filter(j => j.resultado === 'V').length;
  const e = encerrados.filter(j => j.resultado === 'E').length;
  const der = encerrados.filter(j => j.resultado === 'D').length;
  const pts = encerrados.reduce((s, j) => s + (Number(j.pontos) || 0), 0);
  const gf = encerrados.reduce((s, j) => s + (Number(j.gf) || 0), 0);
  const gc = encerrados.reduce((s, j) => s + (Number(j.gc) || 0), 0);
  const aprov = encerrados.length ? ((pts / (encerrados.length * 3)) * 100).toFixed(1).replace('.', ',') + '%' : '0%';

  if (el('pub-kpis')) {
    el('pub-kpis').innerHTML = [
      ['Jogos', encerrados.length, 'Partidas encerradas', false],
      ['Pontos', pts, `${v}V · ${e}E · ${der}D`, true],
      ['Aproveitamento', aprov, 'Na temporada', false],
      ['Gols Pró / Contra', `${gf} / ${gc}`, `Saldo: ${gf - gc >= 0 ? '+' : ''}${gf - gc}`, false]
    ].map(([label, val, sub, accent]) => `
      <div class="kpi-card${accent ? ' accent' : ''}">
        <div class="kpi-label">${escapeHtml(label)}</div>
        <div class="kpi-value">${escapeHtml(String(val))}</div>
        <div class="kpi-sub">${escapeHtml(sub)}</div>
      </div>
    `).join('');
  }

  renderPublicStarsAndLevel();

  renderObjectTable('pub-last-matches', [...encerrados].slice(-5).reverse(), [
    ['data', 'Data'],
    ['competicao', 'Competição'],
    ['mando', 'Mando'],
    ['adversario', 'Adversário'],
    ['placar', 'Placar'],
    ['resultado', 'Res.']
  ]);

  renderPublicElenco(el('search-pub-elenco')?.value || '');
  renderPublicJogos(el('search-pub-jogos')?.value || '');
  renderMilestonesTab('pub-trofeus-table', state.coachData || {}, state.publicData);
}

function renderPublicStarsAndLevel() {
  const pubKpis = el('pub-kpis');
  if (!pubKpis) return;
  el('pub-status-strip')?.remove();

  const dCoach = state.coachData || {};
  const dPub = state.publicData || {};
  const profile = getSavedProfile(dCoach);
  const lv = dCoach.metas?.length ? getLevelInfo(dCoach) : calcLevelFromPublic(dPub);
  const starInfo = getStarInfoFromPublicOrCoach(dCoach, dPub);

  const full = Math.floor(starInfo.stars);
  const half = starInfo.stars - full >= 0.25 && starInfo.stars - full < 0.75;
  const empty = Math.max(0, 5 - full - (half ? 1 : 0));
  const starsHtml =
    '★'.repeat(full) +
    (half ? '<span style="opacity:.65">★</span>' : '') +
    '<span class="star-empty">★</span>'.repeat(empty);

  const strip = document.createElement('div');
  strip.id = 'pub-status-strip';
  strip.className = 'pub-status-strip';
  strip.innerHTML = `
    <div class="pub-mini-card">
      <div>
        <div class="kpi-label">Força do Time</div>
        <div class="pub-stars-text">${starsHtml}</div>
      </div>
      <div style="text-align:right;">
        <div class="kpi-value" style="font-size:1.55rem;">${starInfo.ovr}</div>
        <div class="kpi-sub">${starInfo.stars.toFixed(1).replace('.', ',')} estrelas</div>
      </div>
    </div>
    <div class="pub-mini-card">
      <div style="flex:1;min-width:0;">
        <div class="kpi-label">${escapeHtml(profile.title)} · ${escapeHtml(profile.name)}</div>
        <div class="level-bar-track" style="margin-top:0.45rem;">
          <div class="level-bar-fill" style="width:${lv.pct}%"></div>
        </div>
        <div class="kpi-sub" style="margin-top:0.3rem;">${lv.xp.toLocaleString('pt-BR')} / ${lv.meta.toLocaleString('pt-BR')} XP</div>
      </div>
      <div style="text-align:right; min-width:56px;">
        <div class="kpi-label">Nível</div>
        <div class="kpi-value" style="font-size:1.65rem; color:#38bdf8;">${lv.level}</div>
      </div>
    </div>
  `;
  pubKpis.parentNode.insertBefore(strip, pubKpis);
}

function calcLevelFromPublic(dPub) {
  const jogos = (dPub?.jogos || []).filter(j => String(j?.situacao || '').toLowerCase() === 'encerrado');
  const v = jogos.filter(j => j.resultado === 'V').length;
  const e = jogos.filter(j => j.resultado === 'E').length;
  const gf = jogos.reduce((s, j) => s + (Number(j.gf) || 0), 0);
  const xp = v * 30 + e * 10 + gf * 2;
  const level = Math.floor(xp / 200) + 1;
  const meta = level * 200;
  const pct = Math.min(100, Math.round((xp / meta) * 100));
  return { xp, level, prevLevel: Math.max(1, level - 1), nextLevel: level + 1, remaining: Math.max(0, meta - xp), meta, pct };
}

function getStarInfoFromPublicOrCoach(dCoach, dPub) {
  const sourceEstrelas = (dCoach?.estrelas?.length ? dCoach.estrelas : dPub?.estrelas) || [];
  const row = sourceEstrelas.find(r => String(r?.[0] ?? '').toUpperCase().startsWith('GERAL'));
  if (row) {
    const ovr = Math.round(parseFloat(String(row[1] ?? '0').replace(',', '.')) || 0);
    return { ovr, stars: ovrToStars(ovr) };
  }
  const elenco = dPub?.elenco || [];
  if (elenco.length) {
    const avg = elenco.reduce((s, p) => s + (Number(p?.overall) || 0), 0) / elenco.length;
    const ovr = Math.round(avg);
    return { ovr, stars: ovrToStars(ovr) };
  }
  return { ovr: 79, stars: 4.5 };
}

function renderPublicElenco(query = '') {
  const q = query.trim().toLowerCase();
  const rows = (state.publicData?.elenco || [])
    .filter(r => !q || String(r?.nome || '').toLowerCase().includes(q) || String(r?.posicao || '').toLowerCase().includes(q));
  renderObjectTable('pub-elenco-table', rows, [
    ['nome', 'Atleta'],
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

function normalizeCompName(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (s.includes('carabao') || s.includes('efl')) return 'Carabao Cup';
  if (s.includes('community')) return 'FA Community Shield';
  if (s.includes('fa cup') || s === 'fa') return 'FA Cup';
  if (s.includes('champions')) return 'Champions League';
  if (s.includes('europa')) return 'Europa League';
  if (s.includes('conference')) return 'Conference League';
  if (s.includes('super cup') || s.includes('supercopa')) return 'UEFA Super Cup';
  if (s.includes('intercontinental')) return 'Intercontinental';
  if (s.includes('mundial')) return 'Mundial de Clubes';
  return 'Premier League';
}

function getCompStatusInfo(compObj, compGames) {
  const finished = compGames.filter(j => String(j?.situacao || '').toLowerCase() === 'encerrado');
  if (compObj.isLeague) {
    return { text: `Na disputa · ${finished.length} jogo(s) encerrado(s)`, active: true };
  }
  if (!finished.length) {
    return { text: 'Aguardando estreia na competição', active: true };
  }
  const last = finished[finished.length - 1];
  const res = String(last.resultado || '').toUpperCase();
  const penLost = last.pen_pro != null && last.pen_contra != null && Number(last.pen_pro) < Number(last.pen_contra);
  const penWon = last.pen_pro != null && last.pen_contra != null && Number(last.pen_pro) > Number(last.pen_contra);

  if (res === 'D' || penLost) {
    return { text: `Eliminado por ${last.adversario || 'adversário'} (${last.fase || 'Mata-Mata'})`, active: false };
  }
  if (penWon) {
    return { text: `Classificado nos pênaltis (${last.fase || 'Mata-Mata'})`, active: true };
  }
  return { text: `Na disputa · Última fase: ${last.fase || 'Mata-Mata'}`, active: true };
}

function getStartersForComp(compGames) {
  const elenco = state.publicData?.elenco || [];
  const atuacoes = state.publicData?.atuacoes || [];
  const finished = compGames.filter(j => String(j?.situacao || '').toLowerCase() === 'encerrado');
  const lastMatch = finished[finished.length - 1] || null;
  const safeName = (obj) => String(obj?.nome || obj?.atleta || obj?.jogador || '').trim();

  let starters = [];
  if (lastMatch && atuacoes.length) {
    const matchRows = atuacoes.filter(a => String(a?.id_jogo ?? '') === String(lastMatch?.id ?? ''));
    const tRows = matchRows.filter(a => {
      const t = String(a?.titular || '').toLowerCase();
      return t === 'sim' || t === 's' || t === '1' || t.includes('titular');
    });
    const pick = tRows.length >= 11 ? tRows.slice(0, 11) : matchRows.slice(0, 11);
    starters = pick.map(a => {
      const aNome = safeName(a);
      const p = elenco.find(e => safeName(e).toLowerCase() === aNome.toLowerCase()) || {};
      return {
        nome: safeName(p) || aNome || 'Atleta',
        posicao: p.posicao || a.posicao || 'MC',
        overall: p.overall || 75,
        jogos: p.jogos || 0,
        minutos: p.minutos || 0,
        nota_media: p.nota_media || 0,
        gols: p.gols || 0,
        assistencias: p.assistencias || 0
      };
    });
  }

  if (starters.length < 11 && elenco.length) {
    const valid = elenco
      .filter(e => safeName(e))
      .map(e => ({ ...e, nome: safeName(e) }))
      .sort((a, b) => (Number(b.titular) || 0) - (Number(a.titular) || 0) || (Number(b.overall) || 0) - (Number(a.overall) || 0));
    starters = valid.slice(0, 11);
  }
  return { starters, lastMatch };
}

function splitFormationLines(starters) {
  const gk = [], def = [], mid = [], att = [];
  const up = (p) => String(p?.posicao || '').toUpperCase();
  starters.forEach(p => {
    const pos = up(p);
    if (pos.includes('GOL') || pos === 'GK') gk.push(p);
    else if (['ZAG', 'CB', 'LD', 'LE', 'RB', 'LB', 'ADD', 'ADE', 'DEF'].some(k => pos.includes(k))) def.push(p);
    else if (['ATA', 'ST', 'CA', 'PD', 'PE', 'RW', 'LW', 'CF', 'SS'].some(k => pos.includes(k))) att.push(p);
    else mid.push(p);
  });
  if (!gk.length && starters.length) gk.push(starters[0]);
  return { gk: gk.slice(0, 1), def, mid, att };
}

/* ===== POP-UP MELHORADO DO JOGADOR (CENTRALIZADO) ===== */
function openPublicPlayerCard(p) {
  let modal = el('pub-player-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'pub-player-modal';
    modal.className = 'pub-modal-overlay';
    modal.innerHTML = `
      <div class="pub-modal-card" role="dialog" aria-modal="true">
        <button class="pub-modal-close" id="btn-close-pub-player" type="button" aria-label="Fechar">✕</button>
        <div id="pub-player-modal-body"></div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => {
      if (e.target.id === 'pub-player-modal') modal.classList.add('hidden');
    });
    el('btn-close-pub-player').addEventListener('click', () => modal.classList.add('hidden'));
  }

  const fullName = String(p?.nome || 'Atleta').trim();
  const initials = fullName.split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || 'LU';
  const ovr = Number(p?.overall || 0);
  const nota = Number(p?.nota_media || 0);
  const notaPct = Math.max(0, Math.min(100, nota * 10));
  const ovrPct = Math.max(0, Math.min(100, ovr));

  el('pub-player-modal-body').innerHTML = `
    <div class="pub-pm-head">
      <div class="pub-pm-identity">
        <div class="pub-pm-avatar">${escapeHtml(initials)}</div>
        <div>
          <span class="pub-pm-pos">${escapeHtml(p?.posicao || '—')}</span>
          <h3 class="pub-pm-name">${escapeHtml(fullName)}</h3>
        </div>
      </div>
      <div class="pub-pm-ovr-box">
        <span class="pub-pm-ovr-lbl">OVR</span>
        <span class="pub-pm-ovr-val">${escapeHtml(ovr)}</span>
      </div>
    </div>

    <div class="pub-pm-bars">
      <div class="pub-pm-bar-item">
        <div class="pub-pm-bar-top"><span>Força Geral</span><strong>${ovr}</strong></div>
        <div class="pub-pm-bar-track"><div class="pub-pm-bar-fill gold" style="width:${ovrPct}%"></div></div>
      </div>
      <div class="pub-pm-bar-item">
        <div class="pub-pm-bar-top"><span>Nota Média</span><strong>${nota.toFixed(2).replace('.', ',')}</strong></div>
        <div class="pub-pm-bar-track"><div class="pub-pm-bar-fill blue" style="width:${notaPct}%"></div></div>
      </div>
    </div>

    <div class="pub-pm-stats">
      <div class="pub-pm-stat"><span>Partidas</span><strong>${escapeHtml(p?.jogos || 0)}</strong></div>
      <div class="pub-pm-stat"><span>Minutos</span><strong>${escapeHtml(p?.minutos || 0)}</strong></div>
      <div class="pub-pm-stat"><span>Gols</span><strong>${escapeHtml(p?.gols || 0)}</strong></div>
      <div class="pub-pm-stat"><span>Assistências</span><strong>${escapeHtml(p?.assistencias || 0)}</strong></div>
    </div>
  `;
  modal.classList.remove('hidden');
}

/* ===== JOGOS & RESULTADOS (CAMPINHO + CARDS "SAIBA COMO FOI") ===== */
function renderPublicJogos(query = '') {
  const target = el('pub-jogos-table');
  if (!target) return;

  const q = query.trim().toLowerCase();
  const allJogos = (state.publicData?.jogos || []).filter(j =>
    !q || String(j?.adversario || '').toLowerCase().includes(q)
  );

  const compIdx = Math.max(0, PUBLIC_COMPS.findIndex(c => c.key === activePublicComp));
  const compObj = PUBLIC_COMPS[compIdx];
  const compGames = allJogos.filter(j => normalizeCompName(j?.competicao) === compObj.key);

  const clubName = state.publicData?.meta?.clube || 'Leeds United';
  const clubLogo = getLogoForClub(clubName) || 'leeds.png';

  const findSectorOvr = (prefix, fallback) => {
    const row = (state.publicData?.estrelas || []).find(r => String(r?.[0] || '').toUpperCase().startsWith(prefix));
    return row ? Math.round(parseFloat(String(row[1] ?? '0').replace(',', '.')) || fallback) : fallback;
  };
  const starInfo = getStarInfoFromPublicOrCoach(state.coachData || state.publicData || {}, state.publicData || {});
  const attOvr = findSectorOvr('ATAQUE', starInfo.ovr);
  const midOvr = findSectorOvr('MEIO', starInfo.ovr);
  const defOvr = findSectorOvr('DEFESA', starInfo.ovr);
  const full = Math.floor(starInfo.stars);
  const half = starInfo.stars - full >= 0.25 && starInfo.stars - full < 0.75;
  const empty = Math.max(0, 5 - full - (half ? 1 : 0));
  const starsHtml = '★'.repeat(full) + (half ? '<span style="opacity:.6">★</span>' : '') + '<span style="opacity:.25">★</span>'.repeat(empty);

  const compStatus = getCompStatusInfo(compObj, compGames);
  const { starters, lastMatch } = getStartersForComp(compGames);
  const lines = splitFormationLines(starters);

  const renderNode = (p, isGk = false) => {
    const fullName = String(p?.nome || 'Atleta').trim();
    const shortName = fullName.split(' ').filter(Boolean).slice(-1)[0] || fullName;
    return `
      <button type="button" class="ea-node" data-pname="${escapeHtml(fullName)}" title="Ver ficha de ${escapeHtml(fullName)}">
        <span class="ea-node-dot ${isGk ? 'gk' : ''}">${escapeHtml(p?.overall || 0)}</span>
        <span class="ea-node-chip ${isGk ? 'gk' : ''}">${escapeHtml(p?.posicao || '')} · ${escapeHtml(shortName)}</span>
      </button>
    `;
  };

  const showcaseHtml = `
    <div class="ea-showcase">
      <div class="ea-team-card">
        <div class="ea-team-body">
          <div class="ea-team-name">${escapeHtml(clubName)}</div>
          <div class="ea-crest-wrap">
            <img src="${escapeHtml(clubLogo)}" alt="${escapeHtml(clubName)}" class="ea-crest-img" onerror="this.style.display='none'" />
          </div>
          <div class="ea-stars">${starsHtml}</div>
          <div class="ea-sectors">
            <div><div class="ea-sector-lbl">ATA</div><div class="ea-sector-val">${attOvr}</div></div>
            <div><div class="ea-sector-lbl">MED</div><div class="ea-sector-val">${midOvr}</div></div>
            <div><div class="ea-sector-lbl">DEF</div><div class="ea-sector-val">${defOvr}</div></div>
          </div>
        </div>
        <div class="ea-comp-bar">
          <button type="button" class="ea-arrow-btn" id="ea-prev-comp" aria-label="Competição anterior">◀</button>
          <div class="ea-comp-center">
            <img src="${escapeHtml(compObj.logo)}" alt="${escapeHtml(compObj.label)}" class="ea-comp-logo" onerror="this.style.display='none'" />
            <span class="ea-comp-name">${escapeHtml(compObj.label)}</span>
          </div>
          <button type="button" class="ea-arrow-btn" id="ea-next-comp" aria-label="Próxima competição">▶</button>
        </div>
        <div class="ea-comp-status ${compStatus.active ? 'active' : 'out'}">${escapeHtml(compStatus.text)}</div>
      </div>

      <div class="ea-pitch-card">
        <div class="ea-pitch-head">
          <span class="ea-pitch-title">11 Titulares · ${escapeHtml(compObj.label)}</span>
          <span class="ea-pitch-sub">${lastMatch ? `Último jogo: vs ${escapeHtml(lastMatch.adversario || '')} (${escapeHtml(formatDateBR(lastMatch.data))})` : 'Clique em um jogador para ver a ficha'}</span>
        </div>
        <div class="ea-pitch">
          <div class="ea-pitch-markings" aria-hidden="true">
            <span class="ea-line-half"></span>
            <span class="ea-circle-center"></span>
            <span class="ea-box-top"></span>
            <span class="ea-box-bottom"></span>
          </div>
          <div class="ea-pitch-row">${lines.att.map(p => renderNode(p)).join('')}</div>
          <div class="ea-pitch-row">${lines.mid.map(p => renderNode(p)).join('')}</div>
          <div class="ea-pitch-row">${lines.def.map(p => renderNode(p)).join('')}</div>
          <div class="ea-pitch-row">${lines.gk.map(p => renderNode(p, true)).join('')}</div>
        </div>
      </div>
    </div>
  `;

  const lastGames = [...compGames].slice(-10).reverse();
  let listHtml = '<p class="muted" style="padding:1rem;">Nenhum jogo registrado nesta competição ainda.</p>';

  if (lastGames.length) {
    listHtml = `
      <div class="ko-list">
        ${lastGames.map((j, i) => {
          const hasPen = j.pen_pro != null && j.pen_contra != null;
          const penHtml = hasPen ? `<span class="ko-pen">(${escapeHtml(j.pen_pro)} × ${escapeHtml(j.pen_contra)})</span>` : '';
          const badgeTxt = compObj.isLeague
            ? (j.rodada ? `Rodada ${j.rodada}` : 'Premier League')
            : (j.fase || compObj.type || 'Mata-Mata');
          const venue = String(j.mando || '').toLowerCase() === 'casa' ? 'Elland Road' : 'Fora de casa';
          const resCls = j.resultado === 'V' ? 'res-v' : j.resultado === 'D' ? 'res-d' : j.resultado === 'E' ? 'res-e' : '';
          return `
            <div class="ko-card ${resCls} clickable-row" data-midx="${i}">
              <span class="ko-phase-pill">${escapeHtml(badgeTxt)}</span>
              <div class="ko-meta">${venue} · <strong>${escapeHtml(formatDateBR(j.data))}</strong></div>
              <div class="ko-score-row">
                <span class="ko-team home">${escapeHtml(clubName)}</span>
                <span class="ko-score">${escapeHtml(j.gf ?? 0)} ${penHtml} <span class="ko-x">×</span> ${escapeHtml(j.gc ?? 0)}</span>
                <span class="ko-team away">${escapeHtml(j.adversario || '')}</span>
              </div>
              <span class="ko-cta">Saiba como foi</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  target.innerHTML = showcaseHtml + listHtml;

  el('ea-prev-comp')?.addEventListener('click', () => {
    activePublicComp = PUBLIC_COMPS[(compIdx - 1 + PUBLIC_COMPS.length) % PUBLIC_COMPS.length].key;
    renderPublicJogos(query);
  });
  el('ea-next-comp')?.addEventListener('click', () => {
    activePublicComp = PUBLIC_COMPS[(compIdx + 1) % PUBLIC_COMPS.length].key;
    renderPublicJogos(query);
  });

  target.querySelectorAll('.ea-node').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = starters.find(x => x.nome === btn.dataset.pname);
      if (p) openPublicPlayerCard(p);
    });
  });

  target.querySelectorAll('.clickable-row').forEach(node => {
    node.addEventListener('click', () => openMatchModal(lastGames[Number(node.dataset.midx)]));
  });
}

function extractLeedsScorers(match) {
  const gf = Number(match?.gf ?? 0);
  if (gf <= 0) return [];
  const text = String(match?.relato || '');
  const m = text.match(/Gols?:\s*([^\.]+)\./i);
  if (!m) return [];
  return m[1].split(',').map(s => s.trim()).filter(Boolean);
}

function openMatchModal(match) {
  if (!match || !el('match-modal')) return;
  const phase = match.fase || (match.rodada ? `Rodada ${match.rodada}` : '');
  if (el('mm-comp')) el('mm-comp').textContent = `${match.competicao || 'Partida'} ${phase ? '· ' + phase : ''}`;
  if (el('mm-title')) el('mm-title').textContent = 'Resultado da Partida';
  if (el('mm-gf')) el('mm-gf').textContent = match.gf ?? 0;
  if (el('mm-gc')) el('mm-gc').textContent = match.gc ?? 0;
  if (el('mm-opp')) el('mm-opp').textContent = match.adversario || 'Adversário';
  if (el('mm-date')) el('mm-date').textContent = formatDateBR(match.data);
  if (el('mm-venue')) el('mm-venue').textContent = match.mando || '';
  if (el('mm-badge')) el('mm-badge').innerHTML = formatBadge(match.resultado);

  const parseList = (raw) => String(raw || '').split(/[;\n,]+/).map(s => s.trim()).filter(Boolean);

  // Cruzamento automático com a aba ATUACOES pela chave id_jogo
  const matchAtuacoes = (state.publicData?.atuacoes || []).filter(
    a => String(a.id_jogo ?? '').trim() === String(match.id ?? '').trim() && String(match.id ?? '').trim() !== ''
  );

  const fmtStat = (arr, field) => arr
    .filter(a => Number(a[field]) > 0)
    .map(a => Number(a[field]) > 1 ? `${a.nome} (${a[field]})` : a.nome);

  const autoGolsLeeds = fmtStat(matchAtuacoes, 'gols');
  const autoAssLeeds  = fmtStat(matchAtuacoes, 'assistencias');

  // Fallback caso o jogo não tenha detalhes na ATUACOES
  const golsLeeds = autoGolsLeeds.length ? autoGolsLeeds : (parseList(match.gols_leeds).length ? parseList(match.gols_leeds) : extractLeedsScorers(match));
  const assLeeds  = autoAssLeeds.length ? autoAssLeeds : parseList(match.assistencias_leeds);

  // Adversário vem direto da aba JOGOS
  const golsAdv = parseList(match.gols_adversario);
  const assAdv  = parseList(match.assistencias_adversario);

  const sec = el('mm-scorers-section');
  const list = el('mm-scorers-list');
  if (sec && list) {
    const blocks = [];
    if (golsLeeds.length) {
      blocks.push(`<li><strong>⚽ Gols Leeds:</strong> ${escapeHtml(golsLeeds.join(' · '))}</li>`);
    }
    if (assLeeds.length) {
      blocks.push(`<li><strong>🎯 Assistências Leeds:</strong> ${escapeHtml(assLeeds.join(' · '))}</li>`);
    }
    if (golsAdv.length) {
      blocks.push(`<li><strong>⚽ Gols ${escapeHtml(match.adversario || 'Adversário')}:</strong> ${escapeHtml(golsAdv.join(' · '))}</li>`);
    }
    if (assAdv.length) {
      blocks.push(`<li><strong>🎯 Assistências ${escapeHtml(match.adversario || 'Adversário')}:</strong> ${escapeHtml(assAdv.join(' · '))}</li>`);
    }

    if (blocks.length) {
      list.innerHTML = blocks.join('');
      sec.classList.remove('hidden');
    } else {
      list.innerHTML = '';
      sec.classList.add('hidden');
    }
  }
  el('match-modal').classList.remove('hidden');
}

/* =========================================================
 * AUTENTICAÇÃO E ÁREA DO TREINADOR
 * ========================================================= */
async function handleLoginSubmit(e) {
  e.preventDefault();
  const btn = el('btn-submit-login');
  const errBox = el('login-error');
  errBox?.classList.add('hidden');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Validando...';
  }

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
    el('login-form')?.reset();
    el('login-modal')?.classList.add('hidden');
    await loadCoachData(json.token);
  } catch (err) {
    if (errBox) {
      errBox.textContent = err.message;
      errBox.classList.remove('hidden');
    }
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Entrar';
    }
  }
}

async function logout() {
  const token = sessionStorage.getItem('vmc_token');
  sessionStorage.removeItem('vmc_token');
  sessionStorage.removeItem('vmc_clube');
  state.coachData = null;
  if (token) fetch(`${API_URL}?mode=logout&token=${encodeURIComponent(token)}`).catch(() => {});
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
    state.coachClub = json.clube || 'Leeds United';
    applyClubLogo(state.coachClub);
    showCoachView(state.coachClub);
    buildCoachSidebar();
    renderCoachTab(state.activeCoachTab, el('search-coach-table')?.value || '');
    setSyncStatus('Atualizado às ' + formatTime(json.data?.meta?.ultima_sincronizacao), 'ok');
  } catch (err) {
    setSyncStatus('Erro ao carregar painel', 'err');
  }
}

function showCoachView(clube) {
  el('public-view')?.classList.add('hidden');
  el('coach-view')?.classList.remove('hidden');
  el('btn-open-login')?.classList.add('hidden');
  el('btn-logout')?.classList.remove('hidden');

  if (el('club-title')) el('club-title').textContent = clube;
  if (el('club-subtitle')) el('club-subtitle').textContent = 'Área do Treinador · Visão Completa';
  if (el('coach-club-label')) el('coach-club-label').textContent = clube;
  if (el('coach-sheet-label')) {
    el('coach-sheet-label').textContent = state.coachData?.meta?.planilha ? ` · ${state.coachData.meta.planilha}` : '';
  }
}

function buildCoachSidebar() {
  const sidebar = el('coach-sidebar');
  if (!sidebar) return;

  sidebar.innerHTML = COACH_GROUPS.map(g => `
    <div class="sidebar-group">${escapeHtml(g.label)}</div>
    ${g.tabs.map(([key, label]) => `
      <button class="${state.activeCoachTab === key ? 'active' : ''}" data-key="${key}">
        <span>${escapeHtml(label)}</span>
        ${key === 'caixa' && getPendingInboxCount() > 0 ? `<span class="nav-badge">${getPendingInboxCount()}</span>` : ''}
      </button>
    `).join('')}
  `).join('');

  sidebar.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeCoachTab = btn.dataset.key;
      if (el('search-coach-table')) el('search-coach-table').value = '';
      sidebar.querySelectorAll('button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      closeMobileSidebar();
      renderCoachTab(state.activeCoachTab, '');
    });
  });
}

function renderCoachTab(tabKey, query = '') {
  const summary = el('coach-summary-panel');
  const tableCard = el('coach-table-card');
  const label = COACH_GROUPS.flatMap(g => g.tabs).find(([k]) => k === tabKey)?.[1] || tabKey.toUpperCase();
  if (el('coach-tab-title')) el('coach-tab-title').textContent = label;
  if (el('mobile-active-tab-lbl')) el('mobile-active-tab-lbl').textContent = label;

  if (tabKey === 'resumo') {
    summary?.classList.remove('hidden');
    tableCard?.classList.add('hidden');
    renderCoachExecutiveSummary();
    return;
  }

  if (tabKey === 'elenco') {
    summary?.classList.add('hidden');
    tableCard?.classList.remove('hidden');
    const count = renderCoachElencoLean(state.coachData?.elenco || [], query);
    if (el('coach-tab-count')) {
      el('coach-tab-count').textContent = `${count} atleta(s) · clique em um jogador para abrir a ficha completa`;
    }
    return;
  }

  if (tabKey === 'competicoes') {
    summary?.classList.remove('hidden');
    tableCard?.classList.add('hidden');
    renderCoachCompeticoes(state.coachData?.competicoes || [], query);
    return;
  }

  if (tabKey === 'estrelas') {
    summary?.classList.remove('hidden');
    tableCard?.classList.add('hidden');
    renderCoachEstrelas(state.coachData?.estrelas || []);
    return;
  }

  if (tabKey === 'trofeus') {
    summary?.classList.add('hidden');
    tableCard?.classList.remove('hidden');
    renderMilestonesTab('coach-table-container', state.coachData, state.publicData);
    if (el('coach-tab-count')) el('coach-tab-count').textContent = 'Troféus e marcos da carreira';
    return;
  }

  if (tabKey === 'caixa') {
    summary?.classList.add('hidden');
    tableCard?.classList.remove('hidden');
    const pending = renderCoachCaixaInteractive('coach-table-container', state.coachData?.caixa || []);
    if (el('coach-tab-count')) el('coach-tab-count').textContent = `${pending} mensagem(ns) pendente(s) · respostas atualizam a moral e a planilha`;
    return;
  }

  summary?.classList.add('hidden');
  tableCard?.classList.remove('hidden');

  const rawRows = state.coachData?.[tabKey] || [];

  if (tabKey === 'financas') {
    const finContainer = document.getElementById('coach-table-container');
    if (finContainer && typeof renderFinancas === 'function') {
      renderFinancas(finContainer, rawRows);
      if (el('coach-tab-count')) el('coach-tab-count').textContent = 'Painel financeiro & contratos';
      return;
    }
  }

  if (tabKey === 'folha') {
    const folhaContainer = document.getElementById('coach-table-container');
    if (folhaContainer && typeof renderFolhaMensal === 'function') {
      renderFolhaMensal(folhaContainer, rawRows);
      if (el('coach-tab-count')) el('coach-tab-count').textContent = 'Controle mensal de pagamentos';
      return;
    }
  }

  const count = renderCleanRawTable('coach-table-container', rawRows, query);
  if (el('coach-tab-count')) el('coach-tab-count').textContent = `${count} linha(s) exibida(s)`;
}

/* =========================================================
 * ABA COMPETIÇÕES (CARDS COM LOGOS E NÚMEROS FORMATADOS)
 * ========================================================= */
function formatPercentSmart(val) {
  if (val === '' || val === null || val === undefined) return '0,0%';
  const raw = String(val).trim();
  if (raw.includes('%')) {
    const n = parseFloat(raw.replace('%', '').replace(',', '.'));
    return isNaN(n) ? raw : `${n.toFixed(1).replace('.', ',')}%`;
  }
  const n = typeof val === 'number' ? val : parseFloat(raw.replace(',', '.'));
  if (isNaN(n)) return '0,0%';
  const pct = n >= 0 && n <= 1 ? n * 100 : n;
  return `${pct.toFixed(1).replace('.', ',')}%`;
}

function formatSaldoSmart(val) {
  const n = Math.round(toNum(val));
  if (n > 0) return `+${n}`;
  return String(n);
}

function renderCoachCompeticoes(rawRows, query = '') {
  const panel = el('coach-summary-panel');
  if (!panel) return;

  const q = query.trim().toLowerCase();

  const findCompRow = (name) => {
    const target = name.toLowerCase();
    for (let i = 0; i < rawRows.length; i++) {
      const r = rawRows[i];
      if (!Array.isArray(r)) continue;
      const first = String(r[0] || '').trim().toLowerCase();
      if (first === target) return r;
    }
    return null;
  };

  const cardsHtml = PUBLIC_COMPS
    .filter(c => !q || c.label.toLowerCase().includes(q) || c.type.toLowerCase().includes(q))
    .map(comp => {
      const row = findCompRow(comp.key);
      if (!row && !['Premier League', 'Carabao Cup', 'FA Cup'].includes(comp.key)) return '';

      const j = row ? Math.round(toNum(row[1])) : 0;
      const v = row ? Math.round(toNum(row[2])) : 0;
      const e = row ? Math.round(toNum(row[3])) : 0;
      const d = row ? Math.round(toNum(row[4])) : 0;
      const col5 = row ? row[5] : 0;
      const col6 = row ? row[6] : 0;
      const col7 = row ? row[7] : 0;
      const col8 = row ? row[8] : 0;
      const col9 = row ? row[9] : (comp.isLeague ? 0 : '-');

      const stats = comp.isLeague
        ? [
            { label: 'Jogos', val: j },
            { label: 'Pontos', val: Math.round(toNum(col5)), highlight: true },
            { label: 'Aproveit.', val: formatPercentSmart(col6), accent: true },
            { label: 'Gols Pró', val: Math.round(toNum(col7)) },
            { label: 'Gols Contra', val: Math.round(toNum(col8)) },
            { label: 'Saldo', val: formatSaldoSmart(col9), saldo: Math.round(toNum(col9)) }
          ]
        : [
            { label: 'Jogos', val: j },
            { label: 'Pênaltis', val: Math.round(toNum(col5)) },
            { label: 'Gols Pró', val: Math.round(toNum(col6)) },
            { label: 'Gols Contra', val: Math.round(toNum(col7)) },
            { label: 'Saldo', val: formatSaldoSmart(col8), saldo: Math.round(toNum(col8)) },
            { label: 'Última Fase', val: String(col9 || '—').trim() || '—' }
          ];

      const pctBar = comp.isLeague
        ? Math.max(0, Math.min(100, toNum(col6) <= 1 ? toNum(col6) * 100 : toNum(col6)))
        : (j > 0 ? Math.round((v / j) * 100) : 0);

      const statusText = j === 0
        ? 'Aguardando estreia'
        : comp.isLeague
          ? `${j} partida(s) disputada(s)`
          : (d > 0 ? 'Eliminado' : 'Em andamento');

      const statusCls = j === 0 ? 'neutral' : (!comp.isLeague && d > 0) ? 'out' : 'active';

      return `
        <article class="comp-card">
          <div class="comp-card-head">
            <div class="comp-card-brand">
              <div class="comp-logo-box">
                <img src="${escapeHtml(comp.logo)}" alt="${escapeHtml(comp.label)}" class="comp-logo-img" onerror="this.style.display='none'" />
              </div>
              <div>
                <h3 class="comp-card-title">${escapeHtml(comp.label)}</h3>
                <span class="comp-type-pill">${escapeHtml(comp.type)}</span>
              </div>
            </div>
            <span class="comp-status-pill ${statusCls}">${escapeHtml(statusText)}</span>
          </div>

          <div class="comp-ved-row">
            <span class="ved-chip win"><strong>${v}</strong> Vitórias</span>
            <span class="ved-chip draw"><strong>${e}</strong> Empates</span>
            <span class="ved-chip loss"><strong>${d}</strong> Derrotas</span>
          </div>

          <div class="comp-stats-grid">
            ${stats.map(s => {
              let cls = 'comp-stat-box';
              if (s.highlight) cls += ' highlight';
              if (s.accent) cls += ' accent';
              if (typeof s.saldo === 'number') {
                cls += s.saldo > 0 ? ' pos' : s.saldo < 0 ? ' neg' : '';
              }
              return `
                <div class="${cls}">
                  <span class="comp-stat-lbl">${escapeHtml(s.label)}</span>
                  <strong class="comp-stat-val">${escapeHtml(String(s.val))}</strong>
                </div>
              `;
            }).join('')}
          </div>

          <div class="comp-progress-wrap">
            <div class="comp-progress-top">
              <span>${comp.isLeague ? 'Aproveitamento na Liga' : 'Taxa de Vitórias'}</span>
              <strong>${pctBar.toFixed(1).replace('.', ',')}%</strong>
            </div>
            <div class="comp-progress-track">
              <div class="comp-progress-fill" style="width:${pctBar}%"></div>
            </div>
          </div>
        </article>
      `;
    }).join('');

  panel.innerHTML = `
    <div class="comp-section-head">
      <div>
        <h2 style="margin:0;font-size:1.1rem;">Resumo por Competição</h2>
        <p class="muted" style="margin:0.2rem 0 0;font-size:0.84rem;">Temporada ${escapeHtml(state.coachData?.meta?.temporada || '2026/2027')}</p>
      </div>
    </div>
    <div class="comp-cards-grid">${cardsHtml || '<p class="muted">Nenhuma competição encontrada.</p>'}</div>
  `;
}

/* =========================================================
 * RESUMO EXECUTIVO DO TREINADOR + CARD DE NÍVEL/XP
 * ========================================================= */
function renderCoachExecutiveSummary() {
  const d = state.coachData || {};
  const jogos = parseTable(d.jogos, -1);
  const encerrados = jogos.filter(j => String(j?.['Situação'] || '').toLowerCase() === 'encerrado');
  const v = encerrados.filter(j => j['V / E / D'] === 'V').length;
  const e = encerrados.filter(j => j['V / E / D'] === 'E').length;
  const der = encerrados.filter(j => j['V / E / D'] === 'D').length;
  const pts = encerrados.reduce((s, j) => s + (Number(j['Pontos']) || 0), 0);
  const bilheteria = encerrados.reduce((s, j) => s + toNum(j['Bilheteria']), 0);
  const elenco = (d.elenco || []).slice(1).filter(r => r && r[1] !== '' && r[1] !== null && r[1] !== undefined);
  const caixa = (d.caixa || []).slice(2).filter(r => r.some(c => c !== '' && c !== null));
  const urgentes = caixa.filter(r => String(r[0] || '').toLowerCase().includes('urgente'));

  const kpisHtml = `
    <div class="kpi-grid">
      <div class="kpi-card accent">
        <div class="kpi-label">Pontos</div>
        <div class="kpi-value">${pts}</div>
        <div class="kpi-sub">${v}V · ${e}E · ${der}D (${encerrados.length} J)</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Atletas no Elenco</div>
        <div class="kpi-value">${elenco.length || '—'}</div>
        <div class="kpi-sub">Total cadastrado</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Bilheteria Acumulada</div>
        <div class="kpi-value">${formatBRL(bilheteria)}</div>
        <div class="kpi-sub">Soma de JOGOS</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Alertas Urgentes</div>
        <div class="kpi-value">${urgentes.length}</div>
        <div class="kpi-sub">${caixa.length} mensagens na Caixa</div>
      </div>
    </div>
  `;

  const alertsHtml = urgentes.length
    ? urgentes.slice(0, 6).map(r => `
        <div class="alert-item">
          <strong>${escapeHtml(r[1] || 'Alerta')} — ${escapeHtml(r[0] || '')}</strong>
          <span>${escapeHtml(r[2] || '')}</span>
        </div>
      `).join('')
    : '<p class="muted">Nenhum alerta urgente no momento.</p>';

  const lastMatchesHtml = buildMiniMatchesHtml([...encerrados].slice(-5).reverse());

  el('coach-summary-panel').innerHTML = `
    ${buildLevelCardHtml(d)}
    ${buildMoralDashboardHtml(d)}
    ${kpisHtml}
    <div class="summary-grid">
      <div class="card">
        <h2>Últimos 5 Jogos</h2>
        <div class="table-wrap">${lastMatchesHtml}</div>
      </div>
      <div class="card">
        <h2>Alertas Urgentes (CAIXA)</h2>
        <div class="alert-list">${alertsHtml}</div>
      </div>
    </div>
  `;

  el('btn-edit-profile')?.addEventListener('click', () => openProfileModal(d));
  el('level-avatar-trigger')?.addEventListener('click', () => openProfileModal(d));
}

function buildMiniMatchesHtml(rows) {
  if (!rows.length) return '<p class="muted">Sem jogos encerrados.</p>';
  return `
    <table>
      <thead><tr><th>Data</th><th>Adversário</th><th>Placar</th><th>Res.</th><th>Público</th></tr></thead>
      <tbody>
        ${rows.map(r => `
          <tr>
            <td>${escapeHtml(formatDateBR(r['Data']))}</td>
            <td>${escapeHtml(r['Adversário'] || '')}</td>
            <td><strong>${escapeHtml(r['GF'] ?? '')} × ${escapeHtml(r['GC'] ?? '')}</strong></td>
            <td>${formatBadge(r['V / E / D'] || '')}</td>
            <td>${r['Pagantes'] ? Number(r['Pagantes']).toLocaleString('pt-BR') : '—'}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

/* =========================================================
 * PERFIL, NÍVEL/XP E TÍTULOS
 * ========================================================= */
function getSavedProfile(d) {
  let defaultName = 'Nicolas Silveira';
  const clubeRows = d?.clube || [];
  const idIdx = clubeRows.findIndex(r => String(r?.[0] ?? '').trim().toLowerCase() === 'clube');
  if (idIdx >= 0 && clubeRows[idIdx + 1]?.[1]) defaultName = String(clubeRows[idIdx + 1][1]).trim();
  const base = { name: defaultName, title: 'Treinador', avatar: '' };
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || 'null');
    return saved ? { ...base, ...saved } : base;
  } catch {
    return base;
  }
}

function getLevelInfo(d) {
  const rows = d?.metas || [];
  const findVal = (label) => {
    const row = rows.find(r => String(r?.[0] ?? '').toLowerCase().includes(label));
    return row ? toNum(row[1]) : 0;
  };
  const xp = findVal('experiência') || findVal('experiencia');
  const level = findVal('nível do treinador') || findVal('nivel do treinador') || 1;
  const remaining = findVal('próximo nível') || findVal('proximo nivel');
  const meta = xp + remaining || 100;
  const pct = Math.max(0, Math.min(100, Math.round((xp / meta) * 100)));
  return { xp, level, prevLevel: Math.max(1, level - 1), nextLevel: level + 1, remaining, meta, pct };
}

function getMilestoneTitles(d) {
  const rows = d?.trofeus || [];
  const unlocked = [{ title: 'Treinador', marco: 'Padrão', unlocked: true }];
  const all = [{ title: 'Treinador', marco: 'Padrão', unlocked: true }];

  MARCO_TITLES.forEach(item => {
    const row = rows.find(r => String(r?.[0] ?? '').toLowerCase().includes(item.match));
    const statusText = row ? `${row[1] ?? ''} ${row[2] ?? ''}`.toLowerCase() : 'a conquistar';
    const isUnlocked = !!row && !statusText.includes('a conquistar') && statusText.trim() !== '';
    const entry = { title: item.title, marco: row?.[0] || item.match, unlocked: isUnlocked };
    all.push(entry);
    if (isUnlocked) unlocked.push(entry);
  });

  return { unlocked, all };
}

function buildLevelCardHtml(d) {
  const profile = getSavedProfile(d);
  const lv = getLevelInfo(d);
  const initials = String(profile?.name || 'TR').split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || 'TR';
  const clubLogo = getLogoForClub(state.coachClub || 'Leeds United');
  const avatarSrc = profile.avatar || clubLogo;

  const avatarHtml = avatarSrc
    ? `<img src="${escapeHtml(avatarSrc)}" alt="${escapeHtml(profile.name)}" class="level-avatar-img"
         onerror="this.style.display='none'; this.nextElementSibling.style.display='inline';" />
       <span class="level-avatar-fallback" style="display:none;">${escapeHtml(initials)}</span>`
    : `<span class="level-avatar-fallback">${escapeHtml(initials)}</span>`;

  return `
    <div class="level-card">
      <div class="level-top">
        <div class="level-identity">
          <div class="level-avatar-ring" id="level-avatar-trigger" title="Clique para editar perfil">
            ${avatarHtml}
          </div>
          <div class="level-meta">
            <span class="level-title-pill">${escapeHtml(profile.title)}</span>
            <div class="level-name-row">
              <span class="level-name">${escapeHtml(profile.name)}</span>
              <button id="btn-edit-profile" class="btn-edit-pencil" title="Editar perfil">✎</button>
            </div>
          </div>
        </div>
        <div class="level-badge-box">
          <span class="level-badge-lbl">Nível atual</span>
          <span class="level-badge-num">${lv.level}</span>
        </div>
      </div>

      <div class="level-progress-head">
        <div>
          <span class="level-side-lbl">Anterior</span>
          <span class="level-side-val">Nv. ${lv.prevLevel}</span>
        </div>
        <div class="level-xp-center">
          ${lv.xp.toLocaleString('pt-BR')} / ${lv.meta.toLocaleString('pt-BR')} XP (${lv.pct}%)
        </div>
        <div style="text-align:right;">
          <span class="level-side-lbl">Próximo</span>
          <span class="level-side-val next">Nv. ${lv.nextLevel}</span>
        </div>
      </div>

      <div class="level-bar-row">
        <span class="level-bar-num">${lv.prevLevel}</span>
        <div class="level-bar-track">
          <div class="level-bar-fill" style="width:${lv.pct}%"></div>
        </div>
        <span class="level-bar-num next">${lv.nextLevel}</span>
      </div>

      <div class="level-progress-foot">
        <span>Faltam ${lv.remaining.toLocaleString('pt-BR')} XP</span>
        <span>Meta: ${lv.meta.toLocaleString('pt-BR')} XP</span>
      </div>
    </div>
  `;
}

function openProfileModal(d) {
  if (!el('profile-modal')) return;
  const profile = getSavedProfile(d);
  const { unlocked, all } = getMilestoneTitles(d);
  tempAvatarDataUrl = profile.avatar || '';

  if (el('pf-name-input')) el('pf-name-input').value = profile.name;
  if (el('pf-title-select')) {
    el('pf-title-select').innerHTML = unlocked
      .map(t => `<option value="${escapeHtml(t.title)}" ${t.title === profile.title ? 'selected' : ''}>${escapeHtml(t.title)} (${escapeHtml(t.marco)})</option>`)
      .join('');
  }
  if (el('pf-titles-grid')) {
    el('pf-titles-grid').innerHTML = all
      .map(t => `<span class="pf-title-chip ${t.unlocked ? 'unlocked' : 'locked'}" title="${escapeHtml(t.marco)}">${t.unlocked ? '★ ' : '🔒 '}${escapeHtml(t.title)}</span>`)
      .join('');
  }

  updateAvatarPreview(tempAvatarDataUrl);
  el('profile-modal').classList.remove('hidden');
}

function handleAvatarUpload(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    tempAvatarDataUrl = String(reader.result || '');
    updateAvatarPreview(tempAvatarDataUrl);
  };
  reader.readAsDataURL(file);
}

function updateAvatarPreview(src) {
  const img = el('pf-avatar-preview');
  const fb = el('pf-avatar-fallback');
  const name = String(el('pf-name-input')?.value.trim() || 'TR');
  if (fb) fb.textContent = name.split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || 'TR';

  if (src) {
    if (img) {
      img.src = src;
      img.classList.remove('hidden');
    }
    fb?.classList.add('hidden');
  } else {
    if (img) {
      img.src = '';
      img.classList.add('hidden');
    }
    fb?.classList.remove('hidden');
  }
}

function handleProfileSave(e) {
  e.preventDefault();
  const payload = {
    name: el('pf-name-input')?.value.trim() || 'Treinador',
    title: el('pf-title-select')?.value || 'Treinador',
    avatar: tempAvatarDataUrl ?? ''
  };
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    alert('Imagem muito grande para salvar na memória do navegador. Tente uma imagem menor.');
    return;
  }
  el('profile-modal')?.classList.add('hidden');
  renderCoachExecutiveSummary();
}

/* =========================================================
 * ELENCO COMPLETO ENXUTO + MODAL DO JOGADOR (TREINADOR)
 * ========================================================= */
function renderCoachElencoLean(rawRows, query = '') {
  const target = el('coach-table-container');
  if (!rawRows || rawRows.length < 2) {
    target.innerHTML = '<p class="muted" style="padding:1rem;">Sem dados de elenco.</p>';
    return 0;
  }

  const players = rawRows.slice(1)
    .filter(r => r && r[1] !== '' && r[1] !== null && r[1] !== undefined)
    .map(r => ({
      id: r[0] ?? '',
      nome: String(r[1] ?? ''),
      pos: String(r[2] ?? ''),
      situacao: String(r[3] ?? ''),
      ovr: r[4] ?? '',
      pot: r[5] ?? '',
      moralBase: r[6] ?? '',
      jogos: r[7] ?? 0,
      gols: r[8] ?? 0,
      assist: r[9] ?? 0,
      nota: r[10] ?? 0,
      minutos: r[11] ?? 0,
      titular: r[12] ?? 0,
      ca: r[13] ?? 0,
      cv: r[14] ?? 0,
      ajuste: r[15] ?? 0,
      moralAtual: r[16] ?? '',
      valorInit: r[17] ?? 0,
      valorCurr: r[18] ?? 0,
      scoutMin: r[19] ?? 0,
      scoutMax: r[20] ?? 0,
      contrato: String(r[21] ?? '—'),
      rp: String(r[22] ?? '')
    }));

  const q = query.trim().toLowerCase();
  const filtered = q
    ? players.filter(p =>
        p.nome.toLowerCase().includes(q) ||
        p.pos.toLowerCase().includes(q) ||
        p.situacao.toLowerCase().includes(q)
      )
    : players;

  if (!filtered.length) {
    target.innerHTML = '<p class="muted" style="padding:1rem;">Nenhum atleta encontrado.</p>';
    return 0;
  }

  const body = filtered.map((p, i) => `
    <tr class="clickable-row" data-pidx="${i}">
      <td class="player-name-cell">${escapeHtml(p.nome)}</td>
      <td><strong>${escapeHtml(p.pos)}</strong></td>
      <td>${formatBadge(p.situacao)}</td>
      <td><strong>${escapeHtml(p.ovr)}</strong></td>
      <td>${escapeHtml(p.pot)}</td>
      <td>${formatDec(p.moralBase)}</td>
      <td><strong>${formatDec(p.moralAtual)}</strong></td>
    </tr>
  `).join('');

  target.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Nome</th><th>Posição</th><th>Situação</th><th>OVR</th><th>POT</th><th>Moral Base</th><th>Moral Atual</th>
        </tr>
      </thead>
      <tbody>${body}</tbody>
    </table>
  `;

  target.querySelectorAll('tr.clickable-row').forEach(tr => {
    tr.addEventListener('click', () => openPlayerModal(filtered[Number(tr.dataset.pidx)]));
  });

  return filtered.length;
}

function openPlayerModal(p) {
  if (!el('player-modal')) return;
  const parts = String(p?.rp || '').split('·').map(s => s.trim()).filter(Boolean);
  const age = parts[0] || '—';
  const foot = parts[1] || '—';
  const height = parts[2] || '';
  const country = parts[3] || '';
  const initials = String(p?.nome || 'JG').split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();

  el('pm-avatar').textContent = initials || 'JG';
  el('pm-id').textContent = `ID ${p.id}`;
  el('pm-name').textContent = p.nome;
  el('pm-age').textContent = `Idade: ${age}`;
  el('pm-pos-short').textContent = p.pos || '—';
  el('pm-foot').textContent = `Pé: ${foot}`;
  el('pm-rp-meta').textContent = [height, country].filter(Boolean).join(' · ') || 'Sem notas de RP';
  el('pm-ovr').textContent = p.ovr;
  el('pm-pot-sub').textContent = `POT ${p.pot}`;
  el('pm-role-title').textContent = `${p.pos} — ${p.nome}`;
  el('pm-status-badge').innerHTML = formatBadge(p.situacao);
  el('pm-cards').textContent = `CA: ${p.ca || 0} · CV: ${p.cv || 0}`;
  el('pm-contract').innerHTML = formatBadge(p.contrato);
  el('pm-val-init').textContent = formatBRL(p.valorInit);
  el('pm-val-curr').textContent = formatBRL(p.valorCurr);
  el('pm-scout').textContent = `${formatBRL(p.scoutMin)} – ${formatBRL(p.scoutMax)}`;

  const ovr = toNum(p.ovr);
  const pot = toNum(p.pot);
  const gap = Math.max(0, pot - ovr);
  const growthPct = pot > 0 ? Math.min(100, Math.round((ovr / pot) * 100)) : 0;
  el('pm-growth-from').textContent = `OVR ${ovr}`;
  el('pm-growth-to').textContent = `POT ${pot}`;
  el('pm-growth-gap').textContent = gap > 0 ? `Potencial restante: +${gap}` : 'No auge';
  el('pm-growth-bar').style.width = `${growthPct}%`;

  const mBase = toNum(p.moralBase);
  const mCurr = toNum(p.moralAtual);
  const mAdj = toNum(p.ajuste);
  const nota = toNum(p.nota);

  el('pm-mbase-val').textContent = formatDec(mBase);
  el('pm-mbase-bar').style.width = `${Math.max(0, Math.min(100, mBase))}%`;
  el('pm-mcurr-val').textContent = formatDec(mCurr);
  el('pm-mcurr-bar').style.width = `${Math.max(0, Math.min(100, mCurr))}%`;
  el('pm-madj-val').textContent = (mAdj > 0 ? '+' : '') + formatDec(mAdj);
  el('pm-madj-bar').style.width = `${Math.max(5, Math.min(100, Math.abs(mAdj) * 10))}%`;
  el('pm-rating-val').textContent = nota.toFixed(2);
  el('pm-rating-bar').style.width = `${Math.max(0, Math.min(100, nota * 10))}%`;

  el('pm-st-j').textContent = p.jogos || 0;
  el('pm-st-g').textContent = p.gols || 0;
  el('pm-st-a').textContent = p.assist || 0;
  el('pm-st-t').textContent = p.titular || 0;
  el('pm-st-m').textContent = p.minutos || 0;
  el('pm-st-n').textContent = nota.toFixed(1);

  el('player-modal').classList.remove('hidden');
}

/* =========================================================
 * ABA ESTRELAS
 * ========================================================= */
function renderCoachEstrelas(rawRows) {
  const clubName = String(state.coachClub || state.publicData?.meta?.clube || 'Leeds United');
  const findSector = (prefix) => {
    const row = (rawRows || []).find(r => String(r?.[0] ?? '').trim().toUpperCase().startsWith(prefix));
    if (!row) return { avg: 0, starsText: '' };
    return {
      avg: parseFloat(String(row[1] ?? '0').replace(',', '.')) || 0,
      starsText: String(row[2] ?? '')
    };
  };

  const ata = findSector('ATAQUE');
  const med = findSector('MEIO');
  const def = findSector('DEFESA');
  const ger = findSector('GERAL');

  const curr = {
    ata: Number(ata.avg.toFixed(2)),
    med: Number(med.avg.toFixed(2)),
    def: Number(def.avg.toFixed(2)),
    ger: Number(ger.avg.toFixed(2))
  };

  const storageKey = `vmc_stars_hist_${clubName.toLowerCase().replace(/\s+/g, '_')}`;
  let hist = { values: null, trends: { ata: 0, med: 0, def: 0, ger: 0 } };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (saved && saved.values) hist = saved;
  } catch {}

  if (hist.values) {
    ['ata', 'med', 'def', 'ger'].forEach(k => {
      const diff = Number((curr[k] - (hist.values[k] ?? curr[k])).toFixed(2));
      if (diff !== 0) hist.trends[k] = diff;
    });
  }
  hist.values = curr;
  try { localStorage.setItem(storageKey, JSON.stringify(hist)); } catch {}

  const starMatch = ger.starsText.match(/\(([\d,.]+)\)/);
  const starScore = starMatch ? parseFloat(starMatch[1].replace(',', '.')) : ovrToStars(curr.ger);
  const fullStars = Math.floor(starScore);
  const hasHalf = starScore - fullStars >= 0.25 && starScore - fullStars < 0.75;
  const emptyStars = Math.max(0, 5 - fullStars - (hasHalf ? 1 : 0));
  const starsHtml =
    '★'.repeat(fullStars) +
    (hasHalf ? '<span class="star-half">★</span>' : '') +
    '<span class="star-empty">★</span>'.repeat(emptyStars);

  const logoSrc = getLogoForClub(clubName);
  const initials = clubName.split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || 'LU';
  const crestHtml = logoSrc
    ? `<img src="${escapeHtml(logoSrc)}" alt="${escapeHtml(clubName)}" class="stars-crest"
         onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
       <div class="stars-crest-fallback" style="display:none;">${escapeHtml(initials)}</div>`
    : `<div class="stars-crest-fallback">${escapeHtml(initials)}</div>`;

  const sectorHtml = (label, key) => {
    const val = Math.round(curr[key]);
    const diff = hist.trends[key] || 0;
    const arrow = diff > 0 ? '<span class="trend-up">▲</span>' : diff < 0 ? '<span class="trend-down">▼</span>' : '';
    const diffLine = diff > 0 ? `<span class="trend-diff up">+${diff.toFixed(1)}</span>` : diff < 0 ? `<span class="trend-diff down">${diff.toFixed(1)}</span>` : '';
    return `
      <div class="sector-box">
        <div class="sector-lbl">${label}</div>
        <div class="sector-val-row"><span class="sector-num">${val}</span>${arrow}</div>
        ${diffLine}
      </div>
    `;
  };

  const gDiff = hist.trends.ger || 0;
  const gArrow = gDiff > 0 ? '<span class="trend-up">▲</span>' : gDiff < 0 ? '<span class="trend-down">▼</span>' : '';

  el('coach-summary-panel').innerHTML = `
    <div class="stars-wrap">
      <div class="stars-card">
        <div class="stars-club-name">${escapeHtml(clubName)}</div>
        ${crestHtml}
        <div class="stars-rating-row" aria-label="${starScore} estrelas">${starsHtml}</div>
        <div class="stars-general-line">
          Geral: <strong>${Math.round(curr.ger)}</strong> ${gArrow} (${starScore.toFixed(1).replace('.', ',')}★)
        </div>
        <div class="stars-sectors">
          ${sectorHtml('ATA', 'ata')}
          ${sectorHtml('MED', 'med')}
          ${sectorHtml('DEF', 'def')}
        </div>
      </div>
    </div>
  `;
}

function ovrToStars(ovr) {
  if (ovr >= 83) return 5;
  if (ovr >= 79) return 4.5;
  if (ovr >= 75) return 4;
  if (ovr >= 72) return 3.5;
  if (ovr >= 69) return 3;
  if (ovr >= 66) return 2.5;
  if (ovr >= 63) return 2;
  if (ovr >= 60) return 1.5;
  if (ovr >= 55) return 1;
  return 0.5;
}

/* =========================================================
 * GALERIA DE TROFÉUS & MARCOS (SEPARADOS)
 * ========================================================= */
function extractTrophyHistory(dCoach, dPub) {
  const trofeusRaw = (dCoach?.trofeus?.length ? dCoach.trofeus : dPub?.trofeus) || [];
  const tempRaw = dCoach?.temporadas || [];
  const jogos = dPub?.jogos || [];

  const stats = {};
  TROPHY_COMPETITIONS.forEach(c => {
    stats[c.key] = {
      participacoes: 0,
      titulos: [],
      vices: [],
      terceiros: [],
      classificou: false
    };
  });

  const activeComps = new Set(
    jogos.map(j => String(j?.competicao || '').toLowerCase()).filter(Boolean)
  );
  const currentSeason = dPub?.meta?.temporada || dCoach?.meta?.temporada || '2026/2027';
  TROPHY_COMPETITIONS.forEach(c => {
    if ([...activeComps].some(name => name.includes(c.key))) {
      stats[c.key].participacoes = 1;
      stats[c.key].classificou = true;
    }
  });

  trofeusRaw.forEach(row => {
    if (!Array.isArray(row)) return;
    const joined = row.map(c => String(c || '').trim()).join(' | ').toLowerCase();
    const seasonMatch = joined.match(/\b(20\d{2}\s*\/\s*20\d{2}|20\d{2})\b/);
    const season = seasonMatch ? seasonMatch[1].replace(/\s+/g, '') : currentSeason;

    TROPHY_COMPETITIONS.forEach(c => {
      if (!joined.includes(c.key)) return;
      const st = stats[c.key];
      if (joined.includes('campeão') || joined.includes('campeao') || joined.includes('título') || joined.includes('titulo') || joined.includes('1º')) {
        if (!st.titulos.includes(season)) st.titulos.push(season);
        st.participacoes = Math.max(st.participacoes, st.titulos.length + st.vices.length + st.terceiros.length);
        st.classificou = true;
      } else if (joined.includes('vice') || joined.includes('2º') || joined.includes('segundo')) {
        if (!st.vices.includes(season)) st.vices.push(season);
        st.participacoes = Math.max(st.participacoes, st.titulos.length + st.vices.length + st.terceiros.length);
        st.classificou = true;
      } else if (c.isLeague && (joined.includes('3º') || joined.includes('terceiro'))) {
        if (!st.terceiros.includes(season)) st.terceiros.push(season);
        st.participacoes = Math.max(st.participacoes, st.titulos.length + st.vices.length + st.terceiros.length);
        st.classificou = true;
      } else if (joined.includes('classific') || joined.includes('particip')) {
        st.classificou = true;
        st.participacoes = Math.max(st.participacoes, 1);
      }
    });
  });

  if (tempRaw.length > 1) {
    const tempText = tempRaw.slice(1).map(r => (r || []).join(' ').toLowerCase());
    TROPHY_COMPETITIONS.forEach(c => {
      const hits = tempText.filter(t => t.includes(c.key)).length;
      if (hits > stats[c.key].participacoes) {
        stats[c.key].participacoes = hits;
        stats[c.key].classificou = true;
      }
    });
  }

  return stats;
}

function renderMilestonesTab(containerId, dCoach, dPub, filter = 'all', subTab = 'trofeus') {
  const target = el(containerId);
  if (!target) return;

  const trophyStats = extractTrophyHistory(dCoach, dPub);
  const totalTitles = Object.values(trophyStats).reduce((s, x) => s + x.titulos.length, 0);
  const totalVices = Object.values(trophyStats).reduce((s, x) => s + x.vices.length, 0);
  const totalPodiumsPL = trophyStats['premier league'].titulos.length + trophyStats['premier league'].vices.length + trophyStats['premier league'].terceiros.length;

  const jogos = (dPub?.jogos || []).filter(j => String(j?.situacao || '').toLowerCase() === 'encerrado');
  const totalJ = jogos.length;
  const totalV = jogos.filter(j => j.resultado === 'V').length;
  const totalG = jogos.reduce((s, j) => s + (Number(j.gf) || 0), 0);
  const lv = dCoach?.metas?.length ? getLevelInfo(dCoach) : calcLevelFromPublic(dPub);

  let maxWinStreak = 0, curW = 0, maxInv = 0, curI = 0;
  jogos.forEach(j => {
    if (j.resultado === 'V') { curW++; maxWinStreak = Math.max(maxWinStreak, curW); } else curW = 0;
    if (j.resultado !== 'D') { curI++; maxInv = Math.max(maxInv, curI); } else curI = 0;
  });

  const fmtSeasons = (arr) => arr.length ? arr.join(', ') : '—';
  const trophiesHtml = `
    <div class="trophy-summary-strip">
      <div class="trophy-sum-pill gold">🏆 <strong>${totalTitles}</strong> Título(s)</div>
      <div class="trophy-sum-pill silver">🥈 <strong>${totalVices}</strong> Vice(s)</div>
      <div class="trophy-sum-pill bronze">🥉 <strong>${trophyStats['premier league'].terceiros.length}</strong> 3º lugar (PL)</div>
    </div>
    <div class="trophy-grid">
      ${TROPHY_COMPETITIONS.map(c => {
        const st = trophyStats[c.key];
        const hasTitle = st.titulos.length > 0;
        return `
          <article class="trophy-card ${hasTitle ? 'won' : ''}">
            <div class="trophy-img-wrap">
              <img src="${escapeHtml(c.img)}" alt="${escapeHtml(c.label)}" class="trophy-img"
                   onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
              <div class="trophy-img-fallback" style="display:none;">🏆</div>
            </div>
            <h3 class="trophy-name">${escapeHtml(c.label)}</h3>
            <div class="trophy-stats-list">
              <div class="trophy-stat-row">
                <span>Participações</span>
                <strong>${st.participacoes}</strong>
              </div>
              <div class="trophy-stat-row gold">
                <span>Títulos</span>
                <strong>${st.titulos.length}</strong>
              </div>
              <div class="trophy-season-line">Temp.: ${escapeHtml(fmtSeasons(st.titulos))}</div>
              <div class="trophy-stat-row silver">
                <span>Vices</span>
                <strong>${st.vices.length}</strong>
              </div>
              <div class="trophy-season-line">Temp.: ${escapeHtml(fmtSeasons(st.vices))}</div>
              ${c.isLeague ? `
                <div class="trophy-stat-row bronze">
                  <span>3º Lugar</span>
                  <strong>${st.terceiros.length}</strong>
                </div>
                <div class="trophy-season-line">Temp.: ${escapeHtml(fmtSeasons(st.terceiros))}</div>
              ` : ''}
            </div>
          </article>
        `;
      }).join('')}
    </div>
  `;

  const cupTitles = trophyStats['fa cup'].titulos.length + trophyStats['carabao cup'].titulos.length + trophyStats['community shield'].titulos.length;
  const euroTitles = trophyStats['champions league'].titulos.length + trophyStats['europa league'].titulos.length + trophyStats['conference league'].titulos.length + trophyStats['super cup'].titulos.length;
  const worldTitles = trophyStats['intercontinental'].titulos.length + trophyStats['mundial de clubes'].titulos.length;

  const defs = [
    { icon: '⚽', cat: 'Partidas', title: 'Primeiro Jogo', desc: 'Estreie no comando do Leeds United', reward: 'Título Estreante', cur: totalJ, goal: 1, unit: 'jogo' },
    { icon: '📅', cat: 'Partidas', title: 'Veterano', desc: 'Complete 50 jogos à frente do clube', reward: 'Título Veterano', cur: totalJ, goal: 50, unit: 'jogos' },
    { icon: '💯', cat: 'Partidas', title: 'Centurião', desc: 'Alcance 100 partidas oficiais pelo clube', reward: 'Título Centurião', cur: totalJ, goal: 100, unit: 'jogos' },
    { icon: '🏛️', cat: 'Partidas', title: 'Ícone do Clube', desc: 'Comande o time em 200 jogos oficiais', reward: 'Título Ícone', cur: totalJ, goal: 200, unit: 'jogos' },
    { icon: '👑', cat: 'Partidas', title: 'Lenda Eterna', desc: 'Alcance a marca histórica de 250 jogos', reward: 'Título Lenda Eterna', cur: totalJ, goal: 250, unit: 'jogos' },

    { icon: '🏆', cat: 'Vitórias', title: 'Primeira Vitória', desc: 'Vença sua primeira partida oficial', reward: 'Título Vencedor', cur: totalV, goal: 1, unit: 'vitória' },
    { icon: '🎖️', cat: 'Vitórias', title: 'Estrategista', desc: 'Conquiste 10 vitórias na carreira', reward: 'Título Estrategista', cur: totalV, goal: 10, unit: 'vitórias' },
    { icon: '⚡', cat: 'Vitórias', title: 'Comandante', desc: 'Conquiste 25 vitórias oficiais', reward: 'Título Comandante', cur: totalV, goal: 25, unit: 'vitórias' },
    { icon: '🧠', cat: 'Vitórias', title: 'Mestre Tático', desc: 'Alcance 50 vitórias no comando', reward: 'Título Mestre Tático', cur: totalV, goal: 50, unit: 'vitórias' },
    { icon: '⭐', cat: 'Vitórias', title: 'Lenda da Casamata', desc: 'Alcance 100 vitórias pelo clube', reward: 'Título Lenda', cur: totalV, goal: 100, unit: 'vitórias' },
    { icon: '🌟', cat: 'Vitórias', title: 'Imortal', desc: 'Conquiste impressionantes 250 vitórias', reward: 'Título Imortal', cur: totalV, goal: 250, unit: 'vitórias' },

    { icon: '💥', cat: 'Gols', title: 'Ataque Letal', desc: 'Marque 50 gols sob seu comando', reward: 'Título Ataque Letal', cur: totalG, goal: 50, unit: 'gols' },
    { icon: '🎯', cat: 'Gols', title: 'Máquina de Gols', desc: 'Marque 100 gols na carreira', reward: 'Título Máquina de Gols', cur: totalG, goal: 100, unit: 'gols' },
    { icon: '🚀', cat: 'Gols', title: 'Imparável', desc: 'Alcance 250 gols marcados pelo clube', reward: 'Título Imparável', cur: totalG, goal: 250, unit: 'gols' },
    { icon: '🔥', cat: 'Sequência', title: 'Embalado', desc: 'Engate 5 vitórias seguidas', reward: 'Título Embalado', cur: maxWinStreak, goal: 5, unit: 'seguidas' },
    { icon: '🛡️', cat: 'Sequência', title: 'Muralha Invicta', desc: 'Fique 10 jogos seguidos sem perder', reward: 'Título Muralha Invicta', cur: maxInv, goal: 10, unit: 'invicto' },

    { icon: '🥉', cat: 'Liga', title: 'No Pódio Inglês', desc: 'Termine no Top 3 da Premier League', reward: 'Badge Pódio PL', cur: totalPodiumsPL, goal: 1, unit: 'pódio' },
    { icon: '🥈', cat: 'Liga', title: 'Potência Inglesa', desc: 'Fique 3 vezes entre os 3 primeiros da Premier League', reward: 'Badge Potência PL', cur: totalPodiumsPL, goal: 3, unit: 'pódios' },

    { icon: '🟢', cat: 'Classificação', title: 'Rumo à Conference', desc: 'Classifique o clube para a Conference League', reward: 'Vaga Europeia', cur: trophyStats['conference league'].classificou ? 1 : 0, goal: 1, unit: 'vaga' },
    { icon: '🟠', cat: 'Classificação', title: 'Noite de Europa League', desc: 'Classifique o clube para a Europa League', reward: 'Vaga Europeia', cur: trophyStats['europa league'].classificou ? 1 : 0, goal: 1, unit: 'vaga' },
    { icon: '⭐', cat: 'Classificação', title: 'Elite da Champions', desc: 'Classifique o clube para a Champions League', reward: 'Hino na Elland Road', cur: trophyStats['champions league'].classificou ? 1 : 0, goal: 1, unit: 'vaga' },
    { icon: '🌎', cat: 'Classificação', title: 'Vaga no Intercontinental', desc: 'Classifique-se para o Intercontinental de Clubes', reward: 'Vaga Intercontinental', cur: trophyStats['intercontinental'].classificou ? 1 : 0, goal: 1, unit: 'vaga' },
    { icon: '🌍', cat: 'Classificação', title: 'Vaga no Mundial de Clubes', desc: 'Classifique-se para o Mundial de Clubes', reward: 'Vaga Mundial', cur: trophyStats['mundial de clubes'].classificou ? 1 : 0, goal: 1, unit: 'vaga' },

    { icon: '🥇', cat: 'Títulos', title: 'Primeiro Troféu', desc: 'Levante sua primeira taça oficial pelo clube', reward: 'Título Campeão', cur: totalTitles, goal: 1, unit: 'título' },
    { icon: '🏴', cat: 'Títulos', title: 'Rei da Inglaterra', desc: 'Conquiste o título da Premier League', reward: 'Campeão Inglês', cur: trophyStats['premier league'].titulos.length, goal: 1, unit: 'título' },
    { icon: '🛡️', cat: 'Títulos', title: 'Supercampeão Inglês', desc: 'Conquiste a FA Community Shield', reward: 'Campeão da Supercopa', cur: trophyStats['community shield'].titulos.length, goal: 1, unit: 'título' },
    { icon: '🏆', cat: 'Títulos', title: 'Rei das Copas', desc: 'Vença a FA Cup, Carabao Cup ou Community Shield', reward: 'Copeiro', cur: cupTitles, goal: 1, unit: 'copa' },
    { icon: '⭐', cat: 'Títulos', title: 'Supercampeão Europeu', desc: 'Conquiste a UEFA Super Cup', reward: 'Campeão da Supercopa Europeia', cur: trophyStats['super cup'].titulos.length, goal: 1, unit: 'título' },
    { icon: '✨', cat: 'Títulos', title: 'Glória Europeia', desc: 'Conquiste um título europeu (UCL, UEL, UECL ou Super Cup)', reward: 'Campeão Europeu', cur: euroTitles, goal: 1, unit: 'título' },
    { icon: '🌐', cat: 'Títulos', title: 'Dono do Mundo', desc: 'Vença o Intercontinental ou o Mundial de Clubes', reward: 'Campeão Mundial', cur: worldTitles, goal: 1, unit: 'título' }
  ];

  const items = defs.map(m => {
    const status = m.cur >= m.goal ? 'unlocked' : m.cur > 0 ? 'progress' : 'locked';
    const pct = Math.min(100, Math.round((m.cur / m.goal) * 100));
    return { ...m, status, pct };
  });

  const unlockedCount = items.filter(i => i.status === 'unlocked').length;
  const shown = filter === 'all' ? items : items.filter(i => i.status === filter);

  const milestonesHtml = `
    <div class="milestones-topbar">
      <div class="ms-seg-tabs">
        <span class="ms-counter-pill">🎖️ Marcos ${unlockedCount}/${items.length}</span>
        <span class="ms-xp-pill">XP Total: ${lv.xp.toLocaleString('pt-BR')}</span>
      </div>
      <select class="ms-filter-select" id="ms-filter-${containerId}">
        <option value="all" ${filter === 'all' ? 'selected' : ''}>Todos</option>
        <option value="unlocked" ${filter === 'unlocked' ? 'selected' : ''}>Desbloqueados</option>
        <option value="progress" ${filter === 'progress' ? 'selected' : ''}>Em progresso</option>
        <option value="locked" ${filter === 'locked' ? 'selected' : ''}>Bloqueados</option>
      </select>
    </div>
    <div class="ms-grid">
      ${shown.map(m => {
        const badgeTxt = m.status === 'unlocked' ? '✓ Desbloqueado' : m.status === 'progress' ? 'Em progresso' : 'Bloqueado';
        return `
          <div class="ms-card ${m.status}">
            <div class="ms-card-head">
              <div class="ms-icon-box">${m.icon}</div>
              <div class="ms-title-wrap">
                <div class="ms-title-row">
                  <span class="ms-title">${escapeHtml(m.title)}</span>
                  <span class="ms-badge ${m.status}">${badgeTxt}</span>
                </div>
                <span class="ms-cat-pill">${escapeHtml(m.cat)}</span>
                <div class="ms-desc">${escapeHtml(m.desc)}</div>
              </div>
            </div>
            <div class="ms-foot-row">
              <span class="ms-reward">🎁 ${escapeHtml(m.reward)}</span>
              <span class="ms-prog-txt">${Math.min(m.cur, m.goal)} / ${m.goal} ${escapeHtml(m.unit)}</span>
            </div>
            <div class="ms-bar-track">
              <div class="ms-bar-fill" style="width:${m.pct}%"></div>
            </div>
          </div>
        `;
      }).join('') || '<p class="muted">Nenhum marco neste filtro.</p>'}
    </div>
  `;

  target.innerHTML = `
    <div class="tm-switch-bar">
      <button type="button" class="tm-switch-btn ${subTab === 'trofeus' ? 'active' : ''}" data-subtab="trofeus">
        🏆 Troféus <span class="tm-count">${totalTitles}</span>
      </button>
      <button type="button" class="tm-switch-btn ${subTab === 'marcos' ? 'active' : ''}" data-subtab="marcos">
        🎖️ Marcos <span class="tm-count">${unlockedCount}/${items.length}</span>
      </button>
    </div>
    ${subTab === 'trofeus' ? trophiesHtml : milestonesHtml}
  `;

  target.querySelectorAll('.tm-switch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      renderMilestonesTab(containerId, dCoach, dPub, filter, btn.dataset.subtab);
    });
  });

  el(`ms-filter-${containerId}`)?.addEventListener('change', (e) => {
    renderMilestonesTab(containerId, dCoach, dPub, e.target.value, 'marcos');
  });
}

/* =========================================================
 * TABELAS E UTILITÁRIOS
 * ========================================================= */
function renderObjectTable(containerId, rows, columns) {
  const target = el(containerId);
  if (!target) return;
  if (!rows || !rows.length) {
    target.innerHTML = '<p class="muted" style="padding:1rem;">Nenhum registro encontrado.</p>';
    return;
  }

  const head = columns.map(([, label]) => `<th>${escapeHtml(label)}</th>`).join('');
  const body = rows.map(row => `
    <tr>
      ${columns.map(([key]) => {
        if (key === 'placar') return `<td><strong>${escapeHtml(row.gf ?? 0)} × ${escapeHtml(row.gc ?? 0)}</strong></td>`;
        if (key === 'data') return `<td>${escapeHtml(formatDateBR(row[key]))}</td>`;
        if (key === 'resultado' || key === 'situacao') return `<td>${formatBadge(row[key])}</td>`;
        if (key === 'pagantes') return `<td>${row[key] ? Number(row[key]).toLocaleString('pt-BR') : '—'}</td>`;
        if (key === 'nota_media') return `<td>${Number(row[key] || 0).toFixed(2).replace('.', ',')}</td>`;
        if (key === 'relato') return `<td class="wrap-cell">${escapeHtml(row[key] ?? '')}</td>`;
        return `<td>${escapeHtml(row[key] ?? '')}</td>`;
      }).join('')}
    </tr>
  `).join('');

  target.innerHTML = `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

function renderCleanRawTable(containerId, rawRows, query = '') {
  const target = el(containerId);
  if (!target) return 0;
  if (!rawRows || !rawRows.length) {
    target.innerHTML = '<p class="muted" style="padding:1rem;">Aba vazia ou sem dados.</p>';
    return 0;
  }

  const maxCols = rawRows.reduce((m, r) => Math.max(m, r.length), 0);
  const activeCols = [];
  for (let c = 0; c < maxCols; c++) {
    if (rawRows.some(r => r[c] !== '' && r[c] !== null && r[c] !== undefined)) activeCols.push(c);
  }

  const q = query.trim().toLowerCase();
  const filtered = q
    ? rawRows.filter((row, idx) => idx === 0 || activeCols.some(c => String(row[c] ?? '').toLowerCase().includes(q)))
    : rawRows;

  const body = filtered.map((row, rIdx) => {
    const cells = activeCols.map(c => {
      const val = row[c] ?? '';
      if (rIdx === 0) return `<th>${escapeHtml(cleanHeader(val))}</th>`;
      const isLong = String(val).length > 55;
      return `<td class="${isLong ? 'wrap-cell' : ''}">${formatCellSmart(val)}</td>`;
    });
    return `<tr>${cells.join('')}</tr>`;
  }).join('');

  target.innerHTML = `<table><tbody>${body}</tbody></table>`;
  return Math.max(0, filtered.length - 1);
}

function parseTable(rawRows, headerIdx = -1) {
  if (!rawRows || !rawRows.length) return [];
  let hIdx = headerIdx;
  if (hIdx < 0) {
    hIdx = rawRows.findIndex(r => {
      if (!Array.isArray(r)) return false;
      const joined = r.map(c => String(c || '').trim().toLowerCase()).join('|');
      return (joined.includes('adversário') || joined.includes('adversario')) &&
             (joined.includes('situação') || joined.includes('situacao') || joined.includes('competição'));
    });
    if (hIdx < 0) hIdx = 0;
  }
  if (rawRows.length <= hIdx) return [];
  const headers = rawRows[hIdx].map(h => String(h || '').trim());
  return rawRows.slice(hIdx + 1)
    .filter(row => Array.isArray(row) && row.some(c => c !== '' && c !== null && c !== undefined))
    .map(row => {
      const obj = {};
      headers.forEach((h, i) => { if (h) obj[h] = row[i]; });
      return obj;
    });
}

function formatCellSmart(val) {
  if (val === '' || val === null || val === undefined) return '';
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) return escapeHtml(formatDateBR(val));
  const s = String(val).trim();
  if (['V', 'E', 'D', 'Apto', 'Lesionado', 'Suspenso', 'Renovar', 'Vencido', 'OK', 'Vigente'].includes(s) || s.includes('Urgente')) {
    return formatBadge(s);
  }
  return escapeHtml(s);
}

function formatBadge(val) {
  const s = String(val ?? '').trim();
  if (!s) return '';
  let cls = 'pill-info';
  if (['V', 'Apto', 'OK', 'Vigente', 'Em dia'].includes(s)) cls = 'pill-win';
  else if (['E', 'Dúvida', 'A vencer'].includes(s)) cls = 'pill-draw';
  else if (['D', 'Lesionado', 'Suspenso', 'Vencido'].includes(s) || s.includes('Urgente')) cls = 'pill-loss';
  else if (['Renovar'].includes(s) || s.includes('Alta')) cls = 'pill-warn';
  return `<span class="pill ${cls}">${escapeHtml(s)}</span>`;
}

function cleanHeader(val) {
  const s = String(val ?? '').trim();
  return s.includes('/') ? s.split('/').pop().trim() : s;
}

function formatDateBR(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(String(iso))) return iso || '';
  const [y, m, d] = String(iso).slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

function formatBRL(num) {
  return Number(num || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
}

function formatDec(v) {
  const n = toNum(v);
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace('.', ',');
}

function toNum(v) {
  if (typeof v === 'number') return v;
  const n = Number(String(v || '').replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, ''));
  return isNaN(n) ? 0 : n;
}

function formatTime(iso) {
  if (!iso) return '--:--';
  const d = new Date(iso);
  return isNaN(d) ? '--:--' : d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(val) {
  return String(val)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// ===== FINANÇAS & CONTRATOS (Parser dinâmico Verify 3.1) =====
const finState = {
  section: 'overview',
  payrollFilter: 'Todos',
  payrollQuery: '',
  contractFilter: 'Todos',
  charts: { fixos: null, fluxo: null },
};

function escFin(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseNum(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (v == null || v === '') return 0;
  let s = String(v).trim().replace(/[R$\s%]/g, '');
  if (!s) return 0;
  if (s.includes(',') && s.includes('.')) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (s.includes(',')) {
    s = s.replace(',', '.');
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

function fmtBRL(v) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(parseNum(v));
}

function fmtPct(v) {
  const n = parseNum(v);
  const pct = Math.abs(n) <= 2 ? n * 100 : n;
  return `${pct.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

function openFinModal(title, rows) {
  const modal = document.getElementById('fin-modal');
  const titleEl = document.getElementById('fin-modal-title');
  const bodyEl = document.getElementById('fin-modal-body');
  if (!modal || !titleEl || !bodyEl) return;
  titleEl.textContent = title;
  bodyEl.innerHTML = `<div class="fin-kv-list">${rows
    .map(([k, v]) => `<div class="fin-kv-row"><span>${escFin(k)}</span><strong>${escFin(v)}</strong></div>`)
    .join('')}</div>`;
  modal.classList.remove('hidden');
}

function closeFinModal() {
  document.getElementById('fin-modal')?.classList.add('hidden');
}

document.addEventListener('click', (e) => {
  if (e.target?.hasAttribute?.('data-fin-close')) closeFinModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeFinModal();
});

function parseFinancasRows(matrix) {
  const fixos = {};
  const verba = {};
  const mov = {};
  const composicao = {};
  const folha = [];
  const contratos = [];
  const transferencias = [];

  let inFolha = false;

  for (let i = 0; i < matrix.length; i++) {
    const r = matrix[i] || [];
    const c0 = String(r[0] ?? '').trim();
    const c4 = String(r[4] ?? '').trim();
    const c7 = String(r[7] ?? '').trim();
    const c10 = String(r[10] ?? '').trim();

    if (inFolha && (/^05\b/.test(c0) || /^06\b/.test(c0) || /^Os três técnicos/i.test(c0))) {
      inFolha = false;
    }

    if (c0 === 'ID' && String(r[1] ?? '').trim() === 'Grupo' && String(r[2] ?? '').trim() === 'Nome') {
      inFolha = true;
      continue;
    }

    if (inFolha && r[1] && r[2]) {
      folha.push({
        id: r[0],
        grupo: String(r[1]).trim(),
        nome: String(r[2]).trim(),
        funcao: String(r[3] ?? '').trim(),
        fim: r[4] ? String(Math.trunc(parseNum(r[4]))) : 'Sem prazo',
        bruto: parseNum(r[5]),
        cota: parseNum(r[6]),
        bonus: parseNum(r[7]),
        parteClube: parseNum(r[8]),
        total: parseNum(r[9]),
        contrato: String(r[10] ?? '').trim(),
        validacao: String(r[11] ?? '').trim(),
      });
      continue;
    }

    if (/^(CT|PAT)-\d+/i.test(c0)) {
      contratos.push({
        id: c0,
        natureza: String(r[1] ?? '').trim(),
        categoria: String(r[2] ?? '').trim(),
        nome: String(r[3] ?? '').trim(),
        fim: r[4] ? String(Math.trunc(parseNum(r[4]))) : 'Indefinido',
        valor: parseNum(r[5]),
        frequencia: String(r[6] ?? '').trim(),
        situacao: String(r[7] ?? '').trim(),
        relacao: r[8] != null && r[8] !== '' ? parseNum(r[8]) : null,
        mensal: parseNum(r[9]),
        validacao: String(r[10] ?? '').trim(),
      });
      continue;
    }

    if (/^NEG-\d+/i.test(c0)) {
      transferencias.push({
        id: c0,
        data: String(r[1] ?? '').trim(),
        tipo: String(r[2] ?? '').trim(),
        categoria: String(r[3] ?? '').trim(),
        idAtleta: r[4],
        valor: parseNum(r[5]),
        situacao: String(r[6] ?? '').trim(),
        contraparte: String(r[7] ?? '').trim(),
        fluxo: parseNum(r[8]),
        efeitoVerba: parseNum(r[9]),
        validacao: String(r[10] ?? '').trim(),
        detalhe: String(r[11] ?? '').trim(),
        temporada: String(r[12] ?? '').trim(),
      });
      continue;
    }

    if (['Atletas', 'Comissão', 'Gestão', 'Base', 'Folha total', 'Outros fixos', 'Custo total', 'Renda recorrente', 'Saldo mensal¹'].includes(c0)) {
      fixos[c0.replace('¹', '')] = { mensal: parseNum(r[1]), anual: parseNum(r[2]) };
    }
    if (['Inicial', 'Reinvestir', 'Vendas', 'Compras', 'Disponível', 'Contratos', 'Vencidos', 'A renovar', 'Pendências', 'Base mensal'].includes(c4)) {
      verba[c4] = r[5];
    }
    if (['Bilheteria + consumo', 'Vendas', 'Outras entradas', 'Compras', 'Outras saídas', 'Saldo avulso', 'Bruto da folha', 'Cota de terceiros', 'Bônus mensais', 'Diferença²'].includes(c7)) {
      mov[c7.replace('²', '')] = parseNum(r[8]);
    }
    if (['Atletas', 'Comissão', 'Gestão', 'Base', 'Outros fixos'].includes(c10) && r[11] != null) {
      composicao[c10] = parseNum(r[11]);
    }
  }

  return { fixos, verba, mov, composicao, folha, contratos, transferencias };
}

function renderFinancas(container, matrix) {
  if (!container) return;
  const data = parseFinancasRows(matrix);
  const verbaDisp = parseNum(data.verba['Disponível']);
  const saldoMensal = data.fixos['Saldo mensal']?.mensal ?? 0;
  const custoTotal = data.fixos['Custo total']?.mensal ?? 0;
  const aRenovar = parseNum(data.verba['A renovar']);
  const pendencias = parseNum(data.verba['Pendências']);

  const badgeVerba = verbaDisp < 0 ? 'is-neg' : 'is-pos';
  const badgeSaldo = saldoMensal < 0 ? 'is-neg' : 'is-pos';

  container.innerHTML = `
    <div class="fin-wrap">
      <div class="fin-kpi-grid">
        <div class="fin-kpi ${badgeVerba}">
          <span class="fin-kpi-label">Verba disponível</span>
          <span class="fin-kpi-val">${fmtBRL(verbaDisp)}</span>
          <span class="fin-kpi-sub">Reinvestir: ${fmtPct(data.verba['Reinvestir'])}</span>
        </div>
        <div class="fin-kpi ${badgeSaldo}">
          <span class="fin-kpi-label">Saldo mensal</span>
          <span class="fin-kpi-val">${fmtBRL(saldoMensal)}</span>
          <span class="fin-kpi-sub">12 meses: ${fmtBRL(data.fixos['Saldo mensal']?.anual ?? saldoMensal * 12)}</span>
        </div>
        <div class="fin-kpi is-accent">
          <span class="fin-kpi-label">Custo fixo / mês</span>
          <span class="fin-kpi-val">${fmtBRL(custoTotal)}</span>
          <span class="fin-kpi-sub">Renda: ${fmtBRL(data.fixos['Renda recorrente']?.mensal ?? 0)}</span>
        </div>
        <div class="fin-kpi ${aRenovar > 0 || pendencias > 0 ? 'is-warn' : 'is-pos'}">
          <span class="fin-kpi-label">Atenção contratual</span>
          <span class="fin-kpi-val">${aRenovar} a renovar</span>
          <span class="fin-kpi-sub">${pendencias} pendência(s) • ${parseNum(data.verba['Vencidos'])} vencidos</span>
        </div>
      </div>

      <nav class="fin-subnav" id="fin-subnav">
        ${[
          ['overview', 'Visão Geral'],
          ['folha', `Folha (${data.folha.length})`],
          ['contratos', `Contratos & CT (${data.contratos.length})`],
          ['transferencias', `Transferências (${data.transferencias.length})`],
          ['auditoria', 'Auditoria'],
        ].map(([id, label]) => `<button type="button" class="fin-chip ${finState.section === id ? 'active' : ''}" data-fin-sec="${id}">${escFin(label)}</button>`).join('')}
      </nav>

      <div id="fin-section-body"></div>
    </div>
  `;

  container.querySelectorAll('[data-fin-sec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      finState.section = btn.dataset.finSec;
      renderFinancas(container, matrix);
    });
  });

  const body = container.querySelector('#fin-section-body');
  if (finState.section === 'overview') renderFinOverview(body, data);
  if (finState.section === 'folha') renderFinFolha(body, data);
  if (finState.section === 'contratos') renderFinContratos(body, data);
  if (finState.section === 'transferencias') renderFinTransferencias(body, data);
  if (finState.section === 'auditoria') renderFinAuditoria(body, data);
}

function renderFinOverview(body, data) {
  body.innerHTML = `
    <div class="fin-split">
      <section class="fin-block">
        <div class="fin-block-title"><span>Composição dos custos fixos</span><span class="fin-badge neutral">Toque na fatia</span></div>
        <div class="fin-chart-box"><canvas id="fin-chart-fixos"></canvas></div>
      </section>
      <section class="fin-block">
        <div class="fin-block-title"><span>Balanço mensal recorrente</span><span class="fin-badge neutral">Toque na barra</span></div>
        <div class="fin-chart-box"><canvas id="fin-chart-fluxo"></canvas></div>
      </section>
    </div>
    <section class="fin-block">
      <div class="fin-block-title"><span>Resumo da temporada</span></div>
      <div class="fin-kv-list">
        <div class="fin-kv-row"><span>Bilheteria + consumo</span><strong>${fmtBRL(data.mov['Bilheteria + consumo'])}</strong></div>
        <div class="fin-kv-row"><span>Compras confirmadas</span><strong>${fmtBRL(data.mov['Compras'])}</strong></div>
        <div class="fin-kv-row"><span>Vendas confirmadas</span><strong>${fmtBRL(data.mov['Vendas'])}</strong></div>
        <div class="fin-kv-row"><span>Saldo avulso</span><strong>${fmtBRL(data.mov['Saldo avulso'])}</strong></div>
        <div class="fin-kv-row"><span>Custo mensal da base</span><strong>${fmtBRL(data.verba['Base mensal'])}</strong></div>
      </div>
    </section>
  `;

  if (typeof Chart === 'undefined') return;
  finState.charts.fixos?.destroy();
  finState.charts.fluxo?.destroy();

  const compLabels = Object.keys(data.composicao);
  const compValues = compLabels.map((k) => data.composicao[k]);
  finState.charts.fixos = new Chart(body.querySelector('#fin-chart-fixos'), {
    type: 'doughnut',
    data: {
      labels: compLabels,
      datasets: [{ data: compValues, backgroundColor: ['#eab308', '#38bdf8', '#a78bfa', '#34d399', '#f97316'], borderWidth: 0 }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: '#cbd5e1', boxWidth: 10 } } },
      onClick: (_, els) => {
        if (!els.length) return;
        const label = compLabels[els[0].index];
        const val = compValues[els[0].index];
        openFinModal(`Custo fixo: ${label}`, [
          ['Mensal', fmtBRL(val)],
          ['Projeção 12 meses', fmtBRL(val * 12)],
        ]);
      },
    },
  });

  const fluxoLabels = ['Renda rec.', 'Folha total', 'Outros fixos', 'Saldo mensal'];
  const fluxoVals = [
    data.fixos['Renda recorrente']?.mensal ?? 0,
    data.fixos['Folha total']?.mensal ?? 0,
    data.fixos['Outros fixos']?.mensal ?? 0,
    data.fixos['Saldo mensal']?.mensal ?? 0,
  ];
  finState.charts.fluxo = new Chart(body.querySelector('#fin-chart-fluxo'), {
    type: 'bar',
    data: {
      labels: fluxoLabels,
      datasets: [{ data: fluxoVals, backgroundColor: ['#34d399', '#f87171', '#f97316', fluxoVals[3] < 0 ? '#ef4444' : '#34d399'], borderRadius: 6 }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#cbd5e1' }, grid: { display: false } },
        y: { ticks: { color: '#8b96a9', callback: (v) => `${(v / 1e6).toFixed(1)}M` }, grid: { color: 'rgba(38,48,67,0.5)' } },
      },
      onClick: (_, els) => {
        if (!els.length) return;
        const label = fluxoLabels[els[0].index];
        const val = fluxoVals[els[0].index];
        openFinModal(label, [
          ['Valor mensal', fmtBRL(val)],
          ['Projeção 12 meses', fmtBRL(val * 12)],
        ]);
      },
    },
  });
}

function renderFinFolha(body, data) {
  const filters = ['Todos', 'Atleta', 'Comissão', 'Gestão', 'Base', 'Renovar'];
  const renderList = () => {
    const q = finState.payrollQuery.toLowerCase();
    const list = data.folha.filter((p) => {
      const okFilter =
        finState.payrollFilter === 'Todos' ||
        (finState.payrollFilter === 'Renovar' ? p.contrato === 'Renovar' : p.grupo === finState.payrollFilter);
      const okQuery = !q || p.nome.toLowerCase().includes(q) || p.funcao.toLowerCase().includes(q);
      return okFilter && okQuery;
    });

    const listEl = body.querySelector('#fin-folha-list');
    listEl.innerHTML = list.length
      ? list
          .map((p) => {
            const bClass = p.contrato === 'Renovar' ? 'warn' : p.contrato === 'Sem prazo' ? 'neutral' : 'ok';
            return `<button type="button" class="fin-row-card">
              <div class="fin-row-main">
                <span class="fin-row-title">${escFin(p.nome)}</span>
                <span class="fin-row-meta">${escFin(p.grupo)} • ${escFin(p.funcao)} • Fim: ${escFin(p.fim)}</span>
              </div>
              <div class="fin-row-right">
                <span class="fin-row-val">${fmtBRL(p.total)}</span>
                <span class="fin-badge ${bClass}">${escFin(p.contrato)}</span>
              </div>
            </button>`;
          })
          .join('')
      : '<p class="muted">Nenhum registro encontrado.</p>';

    listEl.querySelectorAll('.fin-row-card').forEach((card, idx) => {
      card.addEventListener('click', () => {
        const p = list[idx];
        openFinModal(p.nome, [
          ['Grupo / Função', `${p.grupo} — ${p.funcao}`],
          ['Fim do contrato', p.fim],
          ['Salário bruto', fmtBRL(p.bruto)],
          ['Cota do clube', fmtPct(p.cota)],
          ['Bônus mensal', fmtBRL(p.bonus)],
          ['Total pago pelo clube', fmtBRL(p.total)],
          ['Situação / Validação', `${p.contrato} (${p.validacao})`],
        ]);
      });
    });
  };

  body.innerHTML = `
    <section class="fin-block">
      <div class="fin-toolbar">
        <input id="fin-folha-search" class="fin-search" type="search" placeholder="Buscar atleta, comissão ou setor..." value="${escFin(finState.payrollQuery)}" />
        <div class="fin-filter-row">
          ${filters.map((f) => `<button type="button" class="fin-chip ${finState.payrollFilter === f ? 'active' : ''}" data-pf="${f}">${f}</button>`).join('')}
        </div>
      </div>
      <div id="fin-folha-list" class="fin-list"></div>
    </section>
  `;

  body.querySelector('#fin-folha-search').addEventListener('input', (e) => {
    finState.payrollQuery = e.target.value;
    renderList();
  });
  body.querySelectorAll('[data-pf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      finState.payrollFilter = btn.dataset.pf;
      body.querySelectorAll('[data-pf]').forEach((b) => b.classList.toggle('active', b === btn));
      renderList();
    });
  });
  renderList();
}

function renderFinContratos(body, data) {
  const filters = ['Todos', 'Receita', 'Despesa', 'Atenção'];
  const list = data.contratos.filter((c) => {
    if (finState.contractFilter === 'Todos') return true;
    if (finState.contractFilter === 'Atenção') return c.situacao !== 'Ativo' || c.validacao !== 'OK';
    return c.natureza === finState.contractFilter;
  });

  body.innerHTML = `
    <section class="fin-block">
      <div class="fin-filter-row">
        ${filters.map((f) => `<button type="button" class="fin-chip ${finState.contractFilter === f ? 'active' : ''}" data-cf="${f}">${f}</button>`).join('')}
      </div>
      <div class="fin-list" id="fin-contratos-list">
        ${list
          .map((c) => {
            const isRec = c.natureza === 'Receita';
            const warn = c.situacao !== 'Ativo' || c.validacao !== 'OK';
            return `<button type="button" class="fin-row-card">
              <div class="fin-row-main">
                <span class="fin-row-title">${escFin(c.nome)}</span>
                <span class="fin-row-meta">${escFin(c.id)} • ${escFin(c.categoria)} • Fim: ${escFin(c.fim)}</span>
              </div>
              <div class="fin-row-right">
                <span class="fin-row-val ${isRec ? 'pos' : 'neg'}">${isRec ? '+' : '-'}${fmtBRL(c.mensal)}</span>
                <span class="fin-badge ${warn ? 'warn' : 'ok'}">${escFin(warn ? c.validacao : c.situacao)}</span>
              </div>
            </button>`;
          })
          .join('')}
      </div>
    </section>
  `;

  body.querySelectorAll('[data-cf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      finState.contractFilter = btn.dataset.cf;
      renderFinContratos(body, data);
    });
  });
  body.querySelectorAll('#fin-contratos-list .fin-row-card').forEach((card, idx) => {
    card.addEventListener('click', () => {
      const c = list[idx];
      openFinModal(`${c.id} — ${c.nome}`, [
        ['Natureza / Categoria', `${c.natureza} • ${c.categoria}`],
        ['Situação', c.situacao],
        ['Valor mensal', fmtBRL(c.mensal)],
        ['Frequência', c.frequencia],
        ['Término', c.fim],
        ['Validação', c.validacao],
      ]);
    });
  });
}

function renderFinTransferencias(body, data) {
  body.innerHTML = `
    <section class="fin-block">
      <div class="fin-block-title"><span>Livro de transferências</span><span class="fin-badge neutral">${data.transferencias.length} registro(s)</span></div>
      <div class="fin-list" id="fin-neg-list">
        ${data.transferencias
          .map((t) => `<button type="button" class="fin-row-card">
            <div class="fin-row-main">
              <span class="fin-row-title">${escFin(t.tipo)} • ${escFin(t.contraparte)}</span>
              <span class="fin-row-meta">${escFin(t.id)} • ${escFin(t.data)} • ${escFin(t.temporada)}</span>
            </div>
            <div class="fin-row-right">
              <span class="fin-row-val ${t.fluxo < 0 ? 'neg' : 'pos'}">${fmtBRL(t.fluxo)}</span>
              <span class="fin-badge ok">${escFin(t.situacao)}</span>
            </div>
          </button>`)
          .join('')}
      </div>
    </section>
  `;

  body.querySelectorAll('#fin-neg-list .fin-row-card').forEach((card, idx) => {
    card.addEventListener('click', () => {
      const t = data.transferencias[idx];
      openFinModal(`${t.id} — ${t.tipo}`, [
        ['Contraparte', t.contraparte],
        ['Data', t.data],
        ['Valor', fmtBRL(t.valor)],
        ['Efeito na verba', fmtBRL(t.efeitoVerba)],
        ['Situação', `${t.situacao} (${t.validacao})`],
        ['Detalhe', t.detalhe || '—'],
      ]);
    });
  });
}

function renderFinAuditoria(body, data) {
  const diff = data.mov['Diferença'] ?? 0;
  body.innerHTML = `
    <section class="fin-block">
      <div class="fin-block-title"><span>Conferência contábil</span><span class="fin-badge ${diff === 0 ? 'ok' : 'neg'}">${diff === 0 ? 'Bateu (0)' : 'Verificar'}</span></div>
      <div class="fin-kv-list">
        <div class="fin-kv-row"><span>Bruto da folha</span><strong>${fmtBRL(data.mov['Bruto da folha'])}</strong></div>
        <div class="fin-kv-row"><span>Cota de terceiros</span><strong>${fmtBRL(data.mov['Cota de terceiros'])}</strong></div>
        <div class="fin-kv-row"><span>Bônus mensais</span><strong>${fmtBRL(data.mov['Bônus mensais'])}</strong></div>
        <div class="fin-kv-row"><span>Diferença² (deve ser 0)</span><strong>${fmtBRL(diff)}</strong></div>
        <div class="fin-kv-row"><span>Contratos vencidos</span><strong>${parseNum(data.verba['Vencidos'])}</strong></div>
        <div class="fin-kv-row"><span>Pendências de revisão</span><strong>${parseNum(data.verba['Pendências'])}</strong></div>
      </div>
    </section>
  `;
}

// ===== FOLHA MENSAL (Verify 3.1 — aba FOLHA) =====
const folhaState = { filter: 'Todos' };

function fmtMesFolha(v) {
  if (!v) return '—';
  const s = String(v).trim();
  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) {
    return d.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  }
  return s;
}

function parseFolhaMensalRows(matrix) {
  const resumo = {};
  const meses = [];
  let inMeses = false;

  for (let i = 0; i < matrix.length; i++) {
    const r = matrix[i] || [];
    const c0 = String(r[0] ?? '').trim();
    const c4 = String(r[4] ?? '').trim();

    if (c0 === 'Mês' && String(r[1] ?? '').trim() === 'Situação') {
      inMeses = true;
      continue;
    }

    if (inMeses) {
      if (!c0) continue;
      meses.push({
        mes: fmtMesFolha(r[0]),
        situacao: String(r[1] ?? '').trim(),
        folhaPrev: parseNum(r[2]),
        fixosPrev: parseNum(r[3]),
        compras: parseNum(r[4]),
        folhaPaga: r[5] !== '' && r[5] != null ? parseNum(r[5]) : null,
        fixosPagos: r[6] !== '' && r[6] != null ? parseNum(r[6]) : null,
        jaGasto: parseNum(r[7]),
        aindaGastar: parseNum(r[8]),
        divida: parseNum(r[9]),
        status: String(r[10] ?? '').trim(),
      });
      continue;
    }

    if (['Controlar a partir de', 'Mês atual do jogo', 'Temporada', 'Atraso agora (R$)'].includes(c0)) {
      resumo[c0] = r[2];
    }
    if (['Já gasto na temporada (R$)', 'Ainda vai gastar (R$)', 'Salários em atraso?', 'Meses em atraso', 'Custo mensal previsto (R$)'].includes(c4)) {
      resumo[c4] = r[7];
    }
  }

  return { resumo, meses };
}

function renderFolhaMensal(container, matrix) {
  if (!container) return;
  const { resumo, meses } = parseFolhaMensalRows(matrix);
  const jaGasto = parseNum(resumo['Já gasto na temporada (R$)']);
  const aindaGastar = parseNum(resumo['Ainda vai gastar (R$)']);
  const atraso = parseNum(resumo['Atraso agora (R$)']);
  const custoMensal = parseNum(resumo['Custo mensal previsto (R$)']);
  const mesesAtraso = parseNum(resumo['Meses em atraso']);

  const filters = ['Todos', 'Em dia', 'Em atraso', 'Não controlado'];
  const list = meses.filter((m) => {
    if (folhaState.filter === 'Todos') return true;
    return m.status.toLowerCase().includes(folhaState.filter.toLowerCase());
  });

  container.innerHTML = `
    <div class="fin-wrap">
      <div class="fin-kpi-grid">
        <div class="fin-kpi is-accent">
          <span class="fin-kpi-label">Já gasto na temporada</span>
          <span class="fin-kpi-val">${fmtBRL(jaGasto)}</span>
          <span class="fin-kpi-sub">Temporada ${escFin(resumo['Temporada'] || '—')}</span>
        </div>
        <div class="fin-kpi is-warn">
          <span class="fin-kpi-label">Ainda vai gastar</span>
          <span class="fin-kpi-val">${fmtBRL(aindaGastar)}</span>
          <span class="fin-kpi-sub">Projeção restante</span>
        </div>
        <div class="fin-kpi ${atraso > 0 ? 'is-neg' : 'is-pos'}">
          <span class="fin-kpi-label">Atraso agora</span>
          <span class="fin-kpi-val">${fmtBRL(atraso)}</span>
          <span class="fin-kpi-sub">${mesesAtraso} mês(es) em atraso</span>
        </div>
        <div class="fin-kpi">
          <span class="fin-kpi-label">Custo mensal previsto</span>
          <span class="fin-kpi-val">${fmtBRL(custoMensal)}</span>
          <span class="fin-kpi-sub">Mês atual: ${escFin(fmtMesFolha(resumo['Mês atual do jogo']))}</span>
        </div>
      </div>

      <section class="fin-block">
        <div class="fin-block-title">
          <span>Calendário de pagamentos</span>
          <span class="fin-badge neutral">${list.length} mês(es)</span>
        </div>
        <div class="fin-filter-row">
          ${filters.map((f) => `<button type="button" class="fin-chip ${folhaState.filter === f ? 'active' : ''}" data-fm-filter="${escFin(f)}">${escFin(f)}</button>`).join('')}
        </div>
        <div class="fin-list" id="fm-list">
          ${list.length
            ? list.map((m) => {
                const isBad = m.divida > 0 || m.status.toLowerCase().includes('atraso');
                const isOk = m.status.toLowerCase().includes('dia') || m.status.toLowerCase().includes('pago');
                const bClass = isBad ? 'neg' : isOk ? 'ok' : 'neutral';
                return `<button type="button" class="fin-row-card">
                  <div class="fin-row-main">
                    <span class="fin-row-title">${escFin(m.mes)}</span>
                    <span class="fin-row-meta">${escFin(m.situacao)} • Previsto: ${fmtBRL(m.folhaPrev + m.fixosPrev)}</span>
                  </div>
                  <div class="fin-row-right">
                    <span class="fin-row-val ${m.divida > 0 ? 'neg' : ''}">${fmtBRL(m.jaGasto)}</span>
                    <span class="fin-badge ${bClass}">${escFin(m.status || '—')}</span>
                  </div>
                </button>`;
              }).join('')
            : '<p class="muted">Nenhum mês neste filtro.</p>'}
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('[data-fm-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      folhaState.filter = btn.dataset.fmFilter;
      renderFolhaMensal(container, matrix);
    });
  });

  container.querySelectorAll('#fm-list .fin-row-card').forEach((card, idx) => {
    card.addEventListener('click', () => {
      const m = list[idx];
      openFinModal(`Folha — ${m.mes}`, [
        ['Situação / Status', `${m.situacao} • ${m.status}`],
        ['Folha prevista', fmtBRL(m.folhaPrev)],
        ['Fixos previstos', fmtBRL(m.fixosPrev)],
        ['Compras no mês', fmtBRL(m.compras)],
        ['Folha paga', m.folhaPaga != null ? fmtBRL(m.folhaPaga) : 'Não informado'],
        ['Fixos pagos', m.fixosPagos != null ? fmtBRL(m.fixosPagos) : 'Não informado'],
        ['Já gasto', fmtBRL(m.jaGasto)],
        ['Ainda vai gastar', fmtBRL(m.aindaGastar)],
        ['Dívida acumulada', fmtBRL(m.divida)],
      ]);
    });
  });
}


/* =========================================================
 * DASHBOARD DE MORAL (CLUBE · ELENCO · TORCIDA) & NOTIFICAÇÕES
 * ========================================================= */
const INBOX_LOCAL_KEY = 'vmc_inbox_replies_v1';

const INBOX_TEMPLATES = {
  renovacao: {
    tag: 'Renovação',
    options: [
      { id: 1, tone: 'Valorizar', impact: 14, text: 'Você é peça fundamental do nosso projeto. Vamos ajustar seus valores e valorizar seu papel no clube.' },
      { id: 2, tone: 'Estratégico', impact: 5, text: 'Valorizo sua entrega, mas precisamos equilibrar o teto salarial com metas de títulos e bônus.' },
      { id: 3, tone: 'Firme', impact: -18, text: 'Você já é bem remunerado e tem contrato vigente. Primeiro mostre regularidade na próxima temporada.' }
    ]
  },
  minutos: {
    tag: 'Tempo de Jogo',
    options: [
      { id: 1, tone: 'Valorizar', impact: 12, text: 'Entendo sua vontade de jogar. Você terá mais oportunidades nos próximos jogos para provar seu valor.' },
      { id: 2, tone: 'Estratégico', impact: 4, text: 'A temporada é longa e todos serão importantes. Mantenha o foco nos treinos que a chance vai chegar.' },
      { id: 3, tone: 'Firme', impact: -14, text: 'Escalação se conquista em campo e no treino. Siga trabalhando sem cobrar vaga publicamente.' }
    ]
  },
  diretoria: {
    tag: 'Diretoria',
    options: [
      { id: 1, tone: 'Valorizar', impact: 10, text: 'Estamos totalmente alinhados com as metas da temporada e o elenco está fechado para entregar.' },
      { id: 2, tone: 'Estratégico', impact: 5, text: 'Seguimos evoluindo dentro do orçamento. Pedimos paciência enquanto os resultados consolidam.' },
      { id: 3, tone: 'Firme', impact: -10, text: 'Preciso de autonomia no departamento de futebol para tomar as decisões que o clube precisa.' }
    ]
  }
};

function getSavedInboxReplies() {
  try { return JSON.parse(localStorage.getItem(INBOX_LOCAL_KEY) || '{}'); }
  catch { return {}; }
}

function saveInboxReplyLocal(msgId, payload) {
  const all = getSavedInboxReplies();
  all[msgId] = payload;
  localStorage.setItem(INBOX_LOCAL_KEY, JSON.stringify(all));
}

function getPendingInboxCount() {
  const caixa = (state.coachData?.caixa || []).slice(2).filter(r => r && r.some(c => c !== '' && c !== null));
  const saved = getSavedInboxReplies();
  if (!caixa.length) return 0;
  return caixa.filter((r, idx) => {
    const id = String(r[0] || `MSG-${idx + 1}`) + '-' + idx;
    const status = String(r[3] || '').toLowerCase();
    return !saved[id] && !status.includes('respondida');
  }).length;
}

function calcMoralPillars(d) {
  const jogos = parseTable(d?.jogos, -1);
  const enc = jogos.filter(j => String(j?.['Situação'] || '').toLowerCase() === 'encerrado');
  const v = enc.filter(j => j['V / E / D'] === 'V').length;
  const e = enc.filter(j => j['V / E / D'] === 'E').length;
  const aprov = enc.length ? ((v * 3 + e) / (enc.length * 3)) * 100 : 60;

  // Elenco: média da coluna Moral atual se existir, senão estima pelo aproveitamento
  const elencoRows = parseTable(d?.elenco, -1);
  const morais = elencoRows.map(r => toNum(r['Moral atual'] ?? r['Moral Atual'] ?? r['Moral'])).filter(n => n > 0 && n <= 100);
  const savedReplies = Object.values(getSavedInboxReplies());
  const replyDelta = savedReplies.reduce((s, x) => s + (Number(x.impact) || 0), 0);

  const elenco = Math.max(0, Math.min(100, Math.round((morais.length ? morais.reduce((a, b) => a + b, 0) / morais.length : 68) + replyDelta * 0.25)));
  const torcida = Math.max(0, Math.min(100, Math.round(45 + aprov * 0.55)));
  const clube = Math.max(0, Math.min(100, Math.round(50 + aprov * 0.4 + replyDelta * 0.15)));
  return { clube, elenco, torcida };
}

function moralMeta(val) {
  if (val >= 70) return { cls: 'good', label: 'Alta' };
  if (val >= 45) return { cls: 'warn', label: 'Estável' };
  return { cls: 'bad', label: 'Alerta' };
}

function buildMoralDashboardHtml(d) {
  const { clube, elenco, torcida } = calcMoralPillars(d);
  const items = [
    { key: 'Clube (Diretoria)', val: clube },
    { key: 'Elenco', val: elenco },
    { key: 'Torcida', val: torcida }
  ];
  return `
    <div class="moral-dash">
      <div class="moral-dash-head">
        <h3>Dashboard de Moral</h3>
        <span class="moral-dash-sub">Atualizado com jogos e respostas da Caixa</span>
      </div>
      <div class="moral-grid">
        ${items.map(it => {
          const m = moralMeta(it.val);
          return `
            <div class="moral-card">
              <div class="moral-card-top">
                <span class="moral-label">${escapeHtml(it.key)}</span>
                <span class="moral-status ${m.cls}">${m.label}</span>
              </div>
              <div class="moral-val">${it.val}%</div>
              <div class="moral-track"><div class="moral-fill ${m.cls}" style="width:${it.val}%"></div></div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderCoachCaixaInteractive(containerId, rawRows) {
  const container = el(containerId);
  if (!container) return 0;
  const rows = (rawRows || []).slice(2).filter(r => r && r.some(c => c !== '' && c !== null));
  const saved = getSavedInboxReplies();

  if (!rows.length) {
    container.innerHTML = '<p class="muted">Nenhuma mensagem na Caixa no momento.</p>';
    return 0;
  }

  const msgs = rows.map((r, idx) => {
    const prioridade = String(r[0] || 'Geral');
    const titulo = String(r[1] || 'Comunicado');
    const corpo = String(r[2] || '').trim();
    const id = `${prioridade}-${idx}`;
    const lower = (titulo + ' ' + corpo).toLowerCase();
    const tplKey = lower.includes('contrato') || lower.includes('salár') || lower.includes('renov')
      ? 'renovacao'
      : (lower.includes('diretor') || lower.includes('meta') || lower.includes('orçament') ? 'diretoria' : 'minutos');
    const tpl = INBOX_TEMPLATES[tplKey];
    const reply = saved[id] || null;
    return { id, prioridade, titulo, corpo, tpl, reply };
  });

  const pendingCount = msgs.filter(m => !m.reply).length;

  container.innerHTML = `
    <div class="inbox-wrap">
      <div class="inbox-toolbar">
        <div class="inbox-filters">
          <button type="button" class="inbox-chip active" data-inbox-filter="all">Todas (${msgs.length})</button>
          <button type="button" class="inbox-chip" data-inbox-filter="pending">Pendentes (${pendingCount})</button>
          <button type="button" class="inbox-chip" data-inbox-filter="done">Respondidas (${msgs.length - pendingCount})</button>
        </div>
      </div>
      <div id="inbox-list" class="inbox-wrap"></div>
    </div>
  `;

  const renderList = (filter) => {
    const list = el('inbox-list');
    if (!list) return;
    const filtered = msgs.filter(m => filter === 'all' ? true : (filter === 'pending' ? !m.reply : !!m.reply));
    if (!filtered.length) {
      list.innerHTML = '<p class="muted">Nenhuma mensagem neste filtro.</p>';
      return;
    }
    list.innerHTML = filtered.map(m => {
      const baseMoral = 68;
      const curMoral = Math.max(0, Math.min(100, baseMoral + (m.reply ? Number(m.reply.impact) : 0)));
      const initials = m.titulo.split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || 'CM';
      return `
        <article class="inbox-card" data-msg-id="${escapeHtml(m.id)}">
          <div class="inbox-card-head">
            <div class="inbox-avatar">${escapeHtml(initials)}</div>
            <div class="inbox-sender-info">
              <div class="inbox-sender-top">
                <span class="inbox-sender-name">${escapeHtml(m.titulo)}</span>
                <span class="inbox-pill">${escapeHtml(m.tpl.tag)}</span>
                <span class="inbox-pill ${m.prioridade.toLowerCase().includes('urgente') ? 'gold' : 'neutral'}">${escapeHtml(m.prioridade)}</span>
              </div>
              <div class="inbox-sender-meta">${m.reply ? 'Respondida' : 'Aguardando resposta do treinador'}</div>
            </div>
          </div>

          <div class="inbox-meters">
            <div>
              <div class="inbox-meter-head"><span>Impacto na moral</span><strong>${curMoral}%</strong></div>
              <div class="moral-track"><div class="moral-fill ${moralMeta(curMoral).cls}" style="width:${curMoral}%"></div></div>
            </div>
          </div>

          <div class="inbox-bubble">
            <div class="inbox-bubble-top">
              <strong>${escapeHtml(m.titulo)}</strong>
              <span>Caixa de Mensagens</span>
            </div>
            <p>“${escapeHtml(m.corpo || 'Sem detalhes adicionais.')}”</p>
          </div>

          <div class="inbox-options">
            ${m.tpl.options.map(opt => {
              const isSelected = m.reply && Number(m.reply.choice) === opt.id;
              return `
                <button type="button" class="inbox-opt-btn ${isSelected ? 'selected' : ''}" data-msg="${escapeHtml(m.id)}" data-choice="${opt.id}" data-impact="${opt.impact}" ${m.reply ? 'disabled' : ''}>
                  <span class="inbox-opt-text">${escapeHtml(opt.text)}</span>
                  <span class="inbox-opt-tags">
                    <span class="inbox-tone">${escapeHtml(opt.tone)}</span>
                    <span class="inbox-impact ${opt.impact >= 0 ? 'pos' : 'neg'}">${opt.impact >= 0 ? '+' : ''}${opt.impact}</span>
                  </span>
                </button>
              `;
            }).join('')}
          </div>

          ${m.reply ? `<div class="inbox-feedback">Resposta registrada (impacto ${m.reply.impact >= 0 ? '+' : ''}${m.reply.impact} na moral).</div>` : ''}
        </article>
      `;
    }).join('');

    list.querySelectorAll('.inbox-opt-btn:not(:disabled)').forEach(btn => {
      btn.addEventListener('click', () => handleInboxReply(btn));
    });
  };

  container.querySelectorAll('.inbox-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      container.querySelectorAll('.inbox-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      renderList(chip.dataset.inboxFilter);
    });
  });

  renderList('all');
  return pendingCount;
}

async function handleInboxReply(btn) {
  const msgId = btn.dataset.msg;
  const choice = Number(btn.dataset.choice);
  const impact = Number(btn.dataset.impact);
  saveInboxReplyLocal(msgId, { choice, impact, at: new Date().toISOString() });

  // Tenta sincronizar com o Code.gs (caso replyInbox esteja implantado)
  const token = sessionStorage.getItem('vmc_token');
  if (token) {
    try {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'replyInbox', token, messageId: msgId, choice, impact })
      });
    } catch (_) {
      // Mantém salvo localmente sem quebrar a UX
    }
  }

  buildCoachSidebar();
  renderCoachCaixaInteractive('coach-table-container', state.coachData?.caixa || []);
}
