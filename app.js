/**
 * LJVFR Watchtower — Root PWA Entry & Application Controller
 */

import { DEPARTMENT_CONFIG, QRH_CARDS } from './data/qrh-cards.js';
import { normalizeCadPayload, matchCardFromCallType, parseCadFromUrl } from './js/cad-parser.js';

const STORAGE_KEYS = {
  CHECKS: 'ljvfr_watchtower_checks_v1',
  GAS_URL: 'ljvfr_watchtower_gas_url_v1',
  LAST_CAD: 'ljvfr_watchtower_last_cad_v1'
};

const state = {
  selectedCardId: QRH_CARDS[0].id,
  categoryFilter: 'ALL',
  searchQuery: '',
  specialActive: true,
  checkedItems: JSON.parse(localStorage.getItem(STORAGE_KEYS.CHECKS) || '{}'),
  cadAlert: null,
  gasUrl: localStorage.getItem(STORAGE_KEYS.GAS_URL) || '',
  pollTimer: null
};

const els = {
  searchInput: document.getElementById('searchInput'),
  categoryPills: document.getElementById('categoryPills'),
  runSelectorGrid: document.getElementById('runSelectorGrid'),
  qrhDetailContainer: document.getElementById('qrhDetailContainer'),
  cadBanner: document.getElementById('cadBanner'),
  resetChecksBtn: document.getElementById('resetChecksBtn'),
  cadSetupBtn: document.getElementById('cadSetupBtn'),
  feedStatusDot: document.getElementById('feedStatusDot'),
  cadModal: document.getElementById('cadModal'),
  closeCadModalBtn: document.getElementById('closeCadModalBtn'),
  webhookUrlInput: document.getElementById('webhookUrlInput'),
  saveWebhookBtn: document.getElementById('saveWebhookBtn'),
  testCadBtn: document.getElementById('testCadBtn'),
  clearCadBtn: document.getElementById('clearCadBtn'),
  toast: document.getElementById('toast')
};

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('opacity-0', 'translate-y-2');
  els.toast.classList.add('opacity-100', 'translate-y-0');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    els.toast.classList.remove('opacity-100', 'translate-y-0');
    els.toast.classList.add('opacity-0', 'translate-y-2');
  }, 2400);
}

function updateFeedIndicator(connected) {
  if (!els.feedStatusDot) return;
  if (!state.gasUrl) {
    els.feedStatusDot.className = 'inline-block w-2 h-2 rounded-full bg-slate-500';
  } else if (connected) {
    els.feedStatusDot.className = 'inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse';
  } else {
    els.feedStatusDot.className = 'inline-block w-2 h-2 rounded-full bg-amber-400';
  }
}

function getSelectedCard() {
  return QRH_CARDS.find(c => c.id === state.selectedCardId) || QRH_CARDS[0];
}

function selectCard(cardId, preserveSpecialState = false) {
  state.selectedCardId = cardId;
  const card = getSelectedCard();
  if (!preserveSpecialState) {
    state.specialActive = card.specialConsiderations ? card.specialConsiderations.defaultActive : false;
  }
  renderSelectorGrid();
  renderActiveCard();
}

function applyIncomingCad(rawPayload, sourceLabel = 'Active911 / Post 5') {
  const cad = normalizeCadPayload(rawPayload);
  if (!cad.callType && !cad.address && !cad.notes) return;

  state.cadAlert = { ...cad, sourceLabel };
  localStorage.setItem(STORAGE_KEYS.LAST_CAD, JSON.stringify(state.cadAlert));

  const matched = matchCardFromCallType(cad.callType);
  if (matched) {
    selectCard(matched.id);
  } else {
    renderSelectorGrid();
    renderActiveCard();
  }
  renderCadBanner();
}

function renderCadBanner() {
  const cad = state.cadAlert;
  if (!cad) {
    els.cadBanner.classList.add('hidden');
    els.cadBanner.innerHTML = '';
    return;
  }

  const matched = matchCardFromCallType(cad.callType);
  const mapsUrl = cad.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cad.address)}`
    : '';

  els.cadBanner.classList.remove('hidden');
  els.cadBanner.innerHTML = `
    <div class="wt-cad-alert bg-red-950/80 border-2 border-red-500 rounded-xl p-3.5 shadow-lg">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-red-500/30 pb-2 mb-2.5">
        <div class="flex items-center gap-2">
          <span class="inline-flex h-2.5 w-2.5 rounded-full bg-red-500 animate-ping"></span>
          <span class="text-xs font-extrabold uppercase tracking-wider text-red-300">
            LIVE CAD / POST 5 DISPATCH
          </span>
          ${cad.incidentId ? `<span class="text-xs font-mono bg-red-900/80 text-red-200 px-2 py-0.5 rounded">#${escapeHtml(cad.incidentId)}</span>` : ''}
        </div>
        <div class="flex items-center gap-2">
          <span class="text-[11px] font-mono text-slate-300">${formatTime(cad.timestamp)}</span>
          <button id="dismissCadBtn" class="text-xs text-slate-300 hover:text-white bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700">
            Dismiss
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
        <div class="md:col-span-5 space-y-1">
          <div class="text-[11px] uppercase tracking-wider text-red-300 font-bold">Call Nature</div>
          <div class="text-lg font-black text-white leading-tight">${escapeHtml(cad.callType || 'UNSPECIFIED CALL')}</div>
          ${matched
            ? `<div class="text-xs text-emerald-300 font-semibold">Auto-Matched: ${matched.code} — ${matched.title}</div>`
            : `<div class="text-xs text-amber-300 font-semibold">Select matching QRH card below</div>`
          }
        </div>

        <div class="md:col-span-7 space-y-1">
          <div class="text-[11px] uppercase tracking-wider text-red-300 font-bold">Incident Location / Address</div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-base font-bold text-white">${escapeHtml(cad.address || 'No address provided')}</span>
            ${mapsUrl ? `<a href="${mapsUrl}" target="_blank" rel="noopener" class="text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white px-2.5 py-1 rounded-md">Map ↗</a>` : ''}
          </div>
          ${cad.crossStreet ? `<div class="text-xs text-slate-300">Cross: <span class="font-semibold text-white">${escapeHtml(cad.crossStreet)}</span></div>` : ''}
        </div>
      </div>

      ${cad.notes ? `
        <div class="mt-2.5 pt-2.5 border-t border-red-500/30">
          <div class="text-[11px] uppercase tracking-wider text-amber-300 font-bold mb-1">Post 5 / CAD Narrative & Notes</div>
          <div class="text-sm font-mono text-slate-100 bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 whitespace-pre-wrap leading-relaxed">${escapeHtml(cad.notes)}</div>
        </div>
      ` : ''}

      ${cad.units ? `
        <div class="mt-2 text-xs text-slate-300">
          <span class="font-bold text-slate-400 uppercase">CAD Dispatched Units:</span>
          <span class="font-mono text-cyan-300 font-semibold">${escapeHtml(cad.units)}</span>
        </div>
      ` : ''}
    </div>
  `;

  document.getElementById('dismissCadBtn')?.addEventListener('click', () => {
    state.cadAlert = null;
    localStorage.removeItem(STORAGE_KEYS.LAST_CAD);
    renderCadBanner();
  });
}

function renderSelectorGrid() {
  const q = state.searchQuery.toLowerCase().trim();
  const filtered = QRH_CARDS.filter(card => {
    const matchesCat = state.categoryFilter === 'ALL' || card.category === state.categoryFilter;
    const matchesQuery = !q ||
      card.title.toLowerCase().includes(q) ||
      card.code.toLowerCase().includes(q) ||
      (card.cadAliases || []).some(a => a.toLowerCase().includes(q));
    return matchesCat && matchesQuery;
  });

  if (filtered.length === 0) {
    els.runSelectorGrid.innerHTML = `
      <div class="col-span-full text-center py-6 text-slate-400 bg-slate-900/60 rounded-xl border border-slate-800">
        No QRH cards match "${escapeHtml(state.searchQuery)}".
      </div>
    `;
    return;
  }

  els.runSelectorGrid.innerHTML = filtered.map(card => {
    const active = card.id === state.selectedCardId;
    return `
      <button
        data-card-id="${card.id}"
        class="wt-run-tile text-left p-3 rounded-xl border transition-all active:scale-[0.98] ${
          active
            ? 'bg-red-600/20 border-red-500 ring-2 ring-red-500/40 shadow-md'
            : 'bg-slate-900 hover:bg-slate-800/90 border-slate-800'
        }"
      >
        <div class="flex items-center justify-between gap-1 mb-1">
          <span class="text-[11px] font-mono font-bold ${active ? 'text-red-300' : 'text-slate-400'}">${card.code}</span>
          <span class="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
            1st: ${card.firstDue}
          </span>
        </div>
        <div class="font-extrabold text-sm sm:text-base leading-snug ${active ? 'text-white' : 'text-slate-100'}">
          ${escapeHtml(card.title)}
        </div>
      </button>
    `;
  }).join('');

  els.runSelectorGrid.querySelectorAll('button[data-card-id]').forEach(btn => {
    btn.addEventListener('click', () => selectCard(btn.dataset.cardId));
  });
}

function buildRunOrderString(card) {
  const parts = [`${card.title.toUpperCase()} (${card.code})`, `1ST DUE: ${card.firstDue}`];
  if (card.specialConsiderations && state.specialActive) {
    parts.push(`SPECIAL: ${card.specialConsiderations.unit}`);
  }
  if (card.additionalUnits && card.additionalUnits.length > 0) {
    parts.push(`ADDL: ${card.additionalUnits.join(', ')}`);
  }
  if (state.cadAlert?.address) {
    parts.push(`LOC: ${state.cadAlert.address}`);
  }
  return parts.join(' | ');
}

function renderActiveCard() {
  const card = getSelectedCard();
  const hasSpecial = Boolean(card.specialConsiderations);

  const unitBadge = (unitId, roleLabel, tone) => {
    const info = DEPARTMENT_CONFIG.apparatus[unitId] || { label: `Unit ${unitId}`, role: roleLabel };
    const styles = {
      red: 'bg-red-950/80 border-red-500 text-red-100',
      amber: 'bg-amber-950/80 border-amber-500 text-amber-100',
      sky: 'bg-sky-950/70 border-sky-500/70 text-sky-100',
      muted: 'bg-slate-900/60 border-slate-700 text-slate-500 line-through'
    }[tone];

    return `
      <div class="wt-unit-badge border-2 ${styles} rounded-xl px-3.5 py-2.5 flex flex-col justify-between min-w-[115px]">
        <div class="text-[10px] font-bold uppercase tracking-wider opacity-80">${escapeHtml(roleLabel)}</div>
        <div class="text-2xl font-black font-mono tracking-tight leading-none my-1">${escapeHtml(unitId)}</div>
        <div class="text-[11px] opacity-90 leading-tight">${escapeHtml(info.label)}</div>
      </div>
    `;
  };

  els.qrhDetailContainer.innerHTML = `
    <div class="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
      <div class="bg-slate-950/90 border-b border-slate-800 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="flex items-center gap-2">
            <span class="text-xs font-mono font-extrabold bg-red-600 text-white px-2 py-0.5 rounded">${card.code}</span>
            <span class="text-xs font-bold uppercase tracking-wider text-slate-400">${card.category}</span>
          </div>
          <h2 class="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">${escapeHtml(card.title)}</h2>
        </div>

        <button
          id="copyRunOrderBtn"
          class="bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-white text-xs sm:text-sm font-bold px-3.5 py-2.5 rounded-xl border border-slate-700 flex items-center gap-2 transition"
        >
          <span>📋 Copy Run Order</span>
        </button>
      </div>

      <div class="p-4 sm:p-5 border-b border-slate-800 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-xs font-extrabold uppercase tracking-widest text-slate-400">
            1 // Apparatus Assignment
          </h3>
          ${hasSpecial ? `
            <button
              id="toggleSpecialBtn"
              class="text-xs font-bold px-3 py-1 rounded-lg border transition ${
                state.specialActive
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }"
            >
              Special (${card.specialConsiderations.unit}): ${state.specialActive ? 'ACTIVE' : 'BYPASSED'}
            </button>
          ` : ''}
        </div>

        <div class="flex flex-wrap gap-2.5">
          ${unitBadge(card.firstDue, '1st Due', 'red')}
          ${hasSpecial ? unitBadge(
            card.specialConsiderations.unit,
            'Special Consid.',
            state.specialActive ? 'amber' : 'muted'
          ) : ''}
          ${(card.additionalUnits || []).map(u => unitBadge(u, 'Additional', 'sky')).join('')}
        </div>

        ${hasSpecial ? `
          <div class="text-xs bg-amber-950/40 border border-amber-500/40 text-amber-200 rounded-lg px-3 py-2">
            <span class="font-extrabold uppercase">Special Consideration (${card.specialConsiderations.unit}):</span>
            ${escapeHtml(card.specialConsiderations.condition)}
          </div>
        ` : ''}
      </div>

      <div class="p-4 sm:p-5 border-b border-slate-800 space-y-3">
        <h3 class="text-xs font-extrabold uppercase tracking-widest text-slate-400">
          2 // Tactical Decision Matrix (IF → THEN)
        </h3>
        <div class="space-y-2">
          ${card.decisionMatrix.map(row => `
            <div class="grid grid-cols-1 md:grid-cols-12 rounded-xl overflow-hidden border border-slate-800 bg-slate-950/60">
              <div class="md:col-span-5 p-3 bg-amber-950/25 border-b md:border-b-0 md:border-r border-slate-800">
                <span class="text-[10px] font-black uppercase tracking-wider text-amber-400 block mb-0.5">IF // Condition</span>
                <span class="text-sm font-bold text-slate-100 leading-snug">${escapeHtml(row.condition)}</span>
              </div>
              <div class="md:col-span-7 p-3 bg-emerald-950/20">
                <span class="text-[10px] font-black uppercase tracking-wider text-emerald-400 block mb-0.5">THEN // Required Action</span>
                <span class="text-sm font-semibold text-white leading-snug">${escapeHtml(row.action)}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="p-4 sm:p-5 space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="text-xs font-extrabold uppercase tracking-widest text-slate-400">
            3 // Size-Up & Tactical Considerations
          </h3>
          <span class="text-xs text-slate-400">Tap item to check off</span>
        </div>

        <div class="space-y-2">
          ${card.checklist.map((item, idx) => {
            const key = `${card.id}_${idx}`;
            const checked = Boolean(state.checkedItems[key]);
            return `
              <button
                data-check-key="${key}"
                class="wt-check-item w-full text-left p-3 rounded-xl border transition flex items-start gap-3 ${
                  checked
                    ? 'bg-emerald-950/30 border-emerald-600/50 text-slate-400'
                    : 'bg-slate-950/70 hover:bg-slate-800/70 border-slate-800 text-slate-100'
                }"
              >
                <span class="mt-0.5 flex-shrink-0 w-5 h-5 rounded-md border flex items-center justify-center text-xs font-black ${
                  checked
                    ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                    : 'border-slate-600 text-transparent'
                }">✓</span>
                <div class="flex-1">
                  <span class="inline-block text-[10px] font-mono font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 mr-1.5">
                    ${escapeHtml(item.phase)}
                  </span>
                  <span class="text-sm font-medium ${checked ? 'line-through opacity-75' : ''}">
                    ${escapeHtml(item.text)}
                  </span>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;

  document.getElementById('copyRunOrderBtn')?.addEventListener('click', async () => {
    const str = buildRunOrderString(card);
    try {
      await navigator.clipboard.writeText(str);
      showToast('Copied run order to clipboard');
    } catch {
      showToast(str);
    }
  });

  document.getElementById('toggleSpecialBtn')?.addEventListener('click', () => {
    state.specialActive = !state.specialActive;
    renderActiveCard();
  });

  els.qrhDetailContainer.querySelectorAll('button[data-check-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.checkKey;
      state.checkedItems[k] = !state.checkedItems[k];
      localStorage.setItem(STORAGE_KEYS.CHECKS, JSON.stringify(state.checkedItems));
      renderActiveCard();
    });
  });
}

async function fetchGasLatest(baseUrl) {
  const url = new URL(baseUrl);
  url.searchParams.set('_ts', Date.now().toString());

  try {
    const res = await fetch(url.toString(), { method: 'GET', cache: 'no-store' });
    if (res.ok) return await res.json();
  } catch {
    // Fallback to JSONP for Apps Script redirect environments
  }

  return new Promise((resolve, reject) => {
    const cbName = `__ljvfrGasCb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement('script');
    const jsonpUrl = new URL(baseUrl);
    jsonpUrl.searchParams.set('callback', cbName);
    jsonpUrl.searchParams.set('_ts', Date.now().toString());

    const cleanup = () => {
      delete window[cbName];
      script.remove();
    };

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('Apps Script timeout'));
    }, 6000);

    window[cbName] = data => {
      clearTimeout(timer);
      cleanup();
      resolve(data);
    };

    script.onerror = () => {
      clearTimeout(timer);
      cleanup();
      reject(new Error('Apps Script load error'));
    };

    script.src = jsonpUrl.toString();
    document.body.appendChild(script);
  });
}

async function pollGasEndpoint() {
  if (!state.gasUrl) {
    updateFeedIndicator(false);
    return;
  }
  try {
    const data = await fetchGasLatest(state.gasUrl);
    updateFeedIndicator(true);
    if (!data || (!data.callType && !data.address && !data.type && !data.notes)) return;

    const incomingSig = JSON.stringify([data.incidentId || data.id, data.timestamp, data.address, data.callType || data.type]);
    const currentSig = state.cadAlert
      ? JSON.stringify([state.cadAlert.incidentId, state.cadAlert.timestamp, state.cadAlert.address, state.cadAlert.callType])
      : '';

    if (incomingSig !== currentSig) {
      applyIncomingCad(data, 'Active911 / GAS Feed');
      showToast('New Post 5 / Active911 Dispatch Received');
    }
  } catch {
    updateFeedIndicator(false);
  }
}

function startPolling() {
  clearInterval(state.pollTimer);
  if (state.gasUrl) {
    pollGasEndpoint();
    state.pollTimer = setInterval(pollGasEndpoint, 7000);
  } else {
    updateFeedIndicator(false);
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"');
}

function formatTime(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch {
    return '';
  }
}

els.searchInput.addEventListener('input', e => {
  state.searchQuery = e.target.value;
  renderSelectorGrid();
});

els.categoryPills.querySelectorAll('button[data-cat]').forEach(btn => {
  btn.addEventListener('click', () => {
    state.categoryFilter = btn.dataset.cat;
    els.categoryPills.querySelectorAll('button[data-cat]').forEach(b => {
      const isAct = b.dataset.cat === state.categoryFilter;
      b.className = `px-3 py-1.5 rounded-lg text-xs font-bold transition ${
        isAct ? 'bg-red-600 text-white' : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
      }`;
    });
    renderSelectorGrid();
  });
});

els.resetChecksBtn.addEventListener('click', () => {
  state.checkedItems = {};
  localStorage.removeItem(STORAGE_KEYS.CHECKS);
  renderActiveCard();
  showToast('All checklist items cleared');
});

els.cadSetupBtn.addEventListener('click', () => {
  els.webhookUrlInput.value = state.gasUrl;
  els.cadModal.classList.remove('hidden');
});

els.closeCadModalBtn.addEventListener('click', () => {
  els.cadModal.classList.add('hidden');
});

els.saveWebhookBtn.addEventListener('click', () => {
  state.gasUrl = els.webhookUrlInput.value.trim();
  localStorage.setItem(STORAGE_KEYS.GAS_URL, state.gasUrl);
  startPolling();
  els.cadModal.classList.add('hidden');
  showToast(state.gasUrl ? 'Google Apps Script Feed Connected' : 'GAS URL cleared');
});

els.testCadBtn.addEventListener('click', () => {
  applyIncomingCad({
    id: '26-0842',
    type: 'Structure Fire',
    address: '4210 Ballardsville Rd, Smithfield, KY',
    cross_street: 'Lake Jericho Rd / Hwy 53',
    notes: 'POST 5: CALLER ADVISES SMOKE & FLAMES FROM BARN ROOF. NO HYDRANTS IN AREA. 2 HORSES REMOVED.',
    units: '6635, 6622, 6691, 6677, 6688'
  }, 'Simulated Post 5 Dispatch');
  els.cadModal.classList.add('hidden');
  showToast('Loaded sample Post 5 dispatch');
});

els.clearCadBtn.addEventListener('click', () => {
  state.cadAlert = null;
  localStorage.removeItem(STORAGE_KEYS.LAST_CAD);
  renderCadBanner();
  els.cadModal.classList.add('hidden');
  showToast('Active CAD banner cleared');
});

(function init() {
  const urlCad = parseCadFromUrl();
  if (urlCad) {
    applyIncomingCad(urlCad, 'Active911 Direct URL');
  } else {
    const savedCad = localStorage.getItem(STORAGE_KEYS.LAST_CAD);
    if (savedCad) {
      try {
        state.cadAlert = JSON.parse(savedCad);
        const matched = matchCardFromCallType(state.cadAlert.callType);
        if (matched) state.selectedCardId = matched.id;
      } catch {}
    }
    renderCadBanner();
    renderSelectorGrid();
    renderActiveCard();
  }

  startPolling();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();
