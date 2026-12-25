(function () {
  if (!window.SA || !SA.EVENTS) return;

  const LEGACY_INTER_KEY = 'sa_inter_school_events_v1';
  const STORAGE_KEY = 'sa_intra_school_events_v2';

  try { localStorage.removeItem(LEGACY_INTER_KEY); } catch (_e) {}
  if (SA.EVENTS.INTER_SCHOOL_DIVISIONS) {
    try { delete SA.EVENTS.INTER_SCHOOL_DIVISIONS; } catch (_e) {}
  }

  const CLASS_SUBGROUPS = [
    'L.K.G',
    'U.K.G',
    'STD I',
    'STD II',
    'STD III',
    'STD IV',
    'STD V + VI',
    'STD VII + VIII'
  ];

  SA.EVENTS.INTRA_DIVISIONS = {
    boys: {
      label: 'বালক',
      subgroups: CLASS_SUBGROUPS.slice()
    },
    girls: {
      label: 'বালিকা',
      subgroups: CLASS_SUBGROUPS.slice()
    },
    common_girls: {
      label: 'কমন গার্লস',
      subgroups: ['সকল শ্রেণি']
    },
    marathon: {
      label: 'ম্যারাথন রেস',
      subgroups: ['বালক', 'বালিকা']
    },
    teachers: {
      label: 'শিক্ষক-শিক্ষিকা',
      subgroups: ['সকল শিক্ষক-শিক্ষিকা']
    }
  };

  function normalizeStage(stage) {
    const s = String(stage || '').trim();
    if (s === 'V + VI') return 'STD V + VI';
    if (s === 'VII + VIII') return 'STD VII + VIII';
    return s;
  }

  function buildDefaultIntraState() {
    const baseStages = (SA.EVENTS.INTER_SCHOOL_SHEET_EVENTS || []).map(r => ({
      stage: normalizeStage(r.stage),
      boys: (r.boys || []).slice(),
      girls: (r.girls || []).slice()
    }));

    return {
      boys: Object.fromEntries(baseStages.map(s => [s.stage, s.boys.slice()])),
      girls: Object.fromEntries(baseStages.map(s => [s.stage, s.girls.slice()])),
      common_girls: {
        'সকল শ্রেণি': []
      },
      marathon: {
        'বালক': ['সার্বজনীন ম্যারাথন রেস'],
        'বালিকা': ['সার্বজনীন ম্যারাথন রেস']
      },
      teachers: {
        'সকল শিক্ষক-শিক্ষিকা': ['মিউজিক্যাল চেয়ার']
      }
    };
  }

  function normalizeState(parsed) {
    const def = buildDefaultIntraState();
    const out = {
      boys: Object.assign({}, def.boys),
      girls: Object.assign({}, def.girls),
      common_girls: Object.assign({}, def.common_girls),
      marathon: Object.assign({}, def.marathon),
      teachers: Object.assign({}, def.teachers)
    };
    if (!parsed || typeof parsed !== 'object') return out;

    ['boys', 'girls', 'common_girls', 'marathon', 'teachers'].forEach(divKey => {
      const src = parsed[divKey];
      if (!src || typeof src !== 'object') return;
      Object.keys(src).forEach(sub => {
        const cleanSub = normalizeStage(sub);
        if (Array.isArray(src[sub])) {
          out[divKey][cleanSub] = src[sub].map(x => String(x || '').trim()).filter(Boolean);
        }
      });
    });
    return out;
  }

  SA.EVENTS.getIntraEvents = function () {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return buildDefaultIntraState();
      return normalizeState(JSON.parse(raw));
    } catch (_e) {
      return buildDefaultIntraState();
    }
  };

  SA.EVENTS.saveIntraEvents = function (state) {
    const norm = normalizeState(state);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(norm)); } catch (_e) {}
    if (window.SA && SA.Rules && typeof SA.Rules.syncEventMaps === 'function') {
      try { SA.Rules.syncEventMaps(); } catch (_e) {}
    }
    if (window.SA && SA.Shell && typeof SA.Shell.render === 'function') {
      try { setTimeout(function () { SA.Shell.render(); }, 0); } catch (_e) {}
    }
    return norm;
  };

  SA.EVENTS.resetIntraEvents = function () {
    try { localStorage.removeItem(STORAGE_KEY); } catch (_e) {}
    const def = buildDefaultIntraState();
    if (window.SA && SA.Rules && typeof SA.Rules.syncEventMaps === 'function') {
      try { SA.Rules.syncEventMaps(); } catch (_e) {}
    }
    if (window.SA && SA.Shell && typeof SA.Shell.render === 'function') {
      try { setTimeout(function () { SA.Shell.render(); }, 0); } catch (_e) {}
    }
    return def;
  };

  SA.EVENTS.addIntraEvent = function (divKey, subgroup, eventName) {
    const state = SA.EVENTS.getIntraEvents();
    const cleanEv = String(eventName || '').trim();
    const cleanSub = normalizeStage(subgroup);
    if (!state[divKey] || !cleanSub || !cleanEv) return state;
    state[divKey][cleanSub] = state[divKey][cleanSub] || [];
    if (!state[divKey][cleanSub].includes(cleanEv)) {
      state[divKey][cleanSub].push(cleanEv);
    }
    return SA.EVENTS.saveIntraEvents(state);
  };

  SA.EVENTS.editIntraEvent = function (divKey, subgroup, index, newName) {
    const state = SA.EVENTS.getIntraEvents();
    const cleanEv = String(newName || '').trim();
    const cleanSub = normalizeStage(subgroup);
    const arr = state[divKey] && state[divKey][cleanSub];
    if (!Array.isArray(arr) || !arr[index] || !cleanEv) return state;
    arr[index] = cleanEv;
    return SA.EVENTS.saveIntraEvents(state);
  };

  SA.EVENTS.deleteIntraEvent = function (divKey, subgroup, index) {
    const state = SA.EVENTS.getIntraEvents();
    const cleanSub = normalizeStage(subgroup);
    const arr = state[divKey] && state[divKey][cleanSub];
    if (!Array.isArray(arr)) return state;
    arr.splice(index, 1);
    return SA.EVENTS.saveIntraEvents(state);
  };

  SA.EVENTS.renderIntraEventsManager = function (containerId) {
    const host = typeof containerId === 'string' ? document.getElementById(containerId) : containerId;
    if (!host) return;
    const divs = SA.EVENTS.INTRA_DIVISIONS;
    const esc = SA.esc || (s => String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])));

    host.innerHTML = `
      <div class="row-between" style="margin-bottom:8px;gap:8px;flex-wrap:wrap">
        <strong>🏅 ইন্ট্রা-স্কুল বিভাগ, উপবিভাগ ও প্রতিযোগিতা তালিকা</strong>
        <button type="button" class="b s" id="intraResetBtn">♻️ ডিফল্ট রিসেট</button>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
        <select id="intraDivSel">
          ${Object.entries(divs).map(([k, d]) => `<option value="${k}">${esc(d.label)}</option>`).join('')}
        </select>
        <select id="intraSubSel"></select>
        <input type="text" id="intraNewEvInput" placeholder="নতুন প্রতিযোগিতা (যেমন: মিউজিক্যাল চেয়ার)">
        <button type="button" class="b s p" id="intraAddBtn">➕ যুক্ত করুন</button>
      </div>
      <div id="intraListWrap"></div>
    `;

    const divSel = host.querySelector('#intraDivSel');
    const subSel = host.querySelector('#intraSubSel');
    const input = host.querySelector('#intraNewEvInput');
    const listWrap = host.querySelector('#intraListWrap');

    function syncSubgroups() {
      const dk = divSel.value;
      const subs = (divs[dk] && divs[dk].subgroups) || [];
      subSel.innerHTML = subs.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
    }

    function paint() {
      const cur = SA.EVENTS.getIntraEvents();
      listWrap.innerHTML = Object.entries(divs).map(([dk, d]) => {
        const blocks = (d.subgroups || []).map(sub => {
          const items = (cur[dk] && cur[dk][sub]) || [];
          return `
            <div style="margin:6px 0;padding:6px 8px;border:1px solid var(--bd);border-radius:8px">
              <b>${esc(sub)}</b>
              <div style="margin-top:4px;display:flex;gap:6px;flex-wrap:wrap">
                ${items.length ? items.map((ev, idx) => `
                  <span class="chip">
                    ${esc(ev)}
                    <button type="button" data-act="edit" data-dk="${dk}" data-sub="${esc(sub)}" data-idx="${idx}" title="সংশোধন">✏️</button>
                    <button type="button" data-act="del" data-dk="${dk}" data-sub="${esc(sub)}" data-idx="${idx}" title="মুছুন">🗑️</button>
                  </span>
                `).join('') : '<span class="mu">কোনো ইভেন্ট নেই</span>'}
              </div>
            </div>
          `;
        }).join('');
        return `<div style="margin-bottom:10px"><h4 style="margin:0 0 4px">${esc(d.label)}</h4>${blocks}</div>`;
      }).join('');
    }

    divSel.addEventListener('change', syncSubgroups);
    host.querySelector('#intraAddBtn').addEventListener('click', () => {
      if (!input.value.trim()) return;
      SA.EVENTS.addIntraEvent(divSel.value, subSel.value, input.value);
      input.value = '';
      paint();
    });
    host.querySelector('#intraResetBtn').addEventListener('click', () => {
      SA.EVENTS.resetIntraEvents();
      paint();
    });
    listWrap.addEventListener('click', e => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const { act, dk, sub, idx } = btn.dataset;
      const i = Number(idx);
      const cur = SA.EVENTS.getIntraEvents();
      if (act === 'del') {
        SA.EVENTS.deleteIntraEvent(dk, sub, i);
        paint();
      } else if (act === 'edit') {
        const oldVal = (cur[dk] && cur[dk][sub] && cur[dk][sub][i]) || '';
        const nextVal = prompt('প্রতিযোগিতার নাম সংশোধন করুন:', oldVal);
        if (nextVal && nextVal.trim()) {
          SA.EVENTS.editIntraEvent(dk, sub, i, nextVal);
          paint();
        }
      }
    });

    syncSubgroups();
    paint();
  };

  SA.EVENTS.getIntraFlatEventNames = function () {
    const state = SA.EVENTS.getIntraEvents();
    const set = new Set();
    Object.keys(state).forEach(dk => {
      const subs = state[dk] || {};
      Object.keys(subs).forEach(sub => {
        (subs[sub] || []).forEach(ev => {
          if (ev) set.add(String(ev).trim());
        });
      });
    });
    return Array.from(set);
  };

  SA.EVENTS.getIntraSheetRows = function () {
    const state = SA.EVENTS.getIntraEvents();
    const subs = (SA.EVENTS.INTRA_DIVISIONS && SA.EVENTS.INTRA_DIVISIONS.boys && SA.EVENTS.INTRA_DIVISIONS.boys.subgroups) || [];
    return subs.map(stage => ({
      stage,
      boys: (state.boys && state.boys[stage]) ? state.boys[stage].slice() : [],
      girls: (state.girls && state.girls[stage]) ? state.girls[stage].slice() : [],
      common_girls: (state.common_girls && state.common_girls['সকল শ্রেণি']) ? state.common_girls['সকল শ্রেণি'].slice() : [],
      marathon: {
        boys: (state.marathon && state.marathon['বালক']) ? state.marathon['বালক'].slice() : [],
        girls: (state.marathon && state.marathon['বালিকা']) ? state.marathon['বালিকা'].slice() : []
      },
      teachers: (state.teachers && state.teachers['সকল শিক্ষক-শিক্ষিকা']) ? state.teachers['সকল শিক্ষক-শিক্ষিকা'].slice() : []
    }));
  };
})();
