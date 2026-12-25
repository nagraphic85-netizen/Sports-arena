/* ============================================================================
   Sports Arena v2.0 — ধাপ ২: ৬-স্তরের চেইন, ডুয়েল রোল লগইন, স্বতন্ত্র মোড,
   বাংলা স্বয়ংক্রিয় বানান ও বয়স/বিভাগ নিয়মাবলী
   ============================================================================ */
(function (global) {
  'use strict';

  const SA = (global.SA = global.SA || {});

  /* ---------- ১. বাংলা নাম স্বয়ংক্রিয় রূপান্তর (index (8).html থেকে পরিচ্ছন্ন পোর্ট) ---------- */
  const BCo = [
    ['chh', ['ছ']], ['kh', ['খ']], ['gh', ['ঘ']], ['ch', ['চ', 'ছ']], ['jh', ['ঝ']],
    ['th', ['থ', 'ঠ']], ['dh', ['ধ', 'ঢ']], ['ph', ['ফ']], ['bh', ['ভ']],
    ['sh', ['শ', 'ষ', 'স']], ['ng', ['ং', 'ঙ']],
    ['k', ['ক']], ['g', ['গ']], ['c', ['ক', 'চ']], ['j', ['জ']], ['t', ['ত', 'ট']],
    ['d', ['দ', 'ড']], ['n', ['ন', 'ণ']], ['p', ['প']], ['f', ['ফ']], ['b', ['ব']],
    ['v', ['ভ']], ['m', ['ম']], ['y', ['য়', 'য']], ['r', ['র']], ['l', ['ল']],
    ['s', ['স', 'শ']], ['h', ['হ']], ['z', ['জ']], ['w', ['ও', 'ব']], ['x', ['ক্স']], ['q', ['ক']]
  ];
  const BVo = [
    ['oi', ['ৈ'], ['ঐ']], ['ou', ['ৌ'], ['ঔ']], ['aa', ['া'], ['আ']], ['ee', ['ী'], ['ঈ']],
    ['oo', ['ু', 'ূ'], ['উ', 'ঊ']], ['a', ['া', ''], ['আ', 'অ']], ['i', ['ি', 'ী'], ['ই', 'ঈ']],
    ['u', ['ু', 'ূ'], ['উ', 'ঊ']], ['e', ['ে'], ['এ']], ['o', ['', 'ো'], ['ও', 'অ']]
  ];

  function bnTok(w) {
    const T = [];
    let i = 0;
    w = String(w || '').toLowerCase();
    while (i < w.length) {
      let m = null;
      for (const [k, o] of BCo) if (k.length >= 2 && w.startsWith(k, i)) { m = { t: 'c', o, l: k.length }; break; }
      if (!m) for (const [k, d, n] of BVo) if (k.length === 2 && w.startsWith(k, i)) { m = { t: 'v', d, n, l: 2 }; break; }
      if (!m) for (const [k, o] of BCo) if (k.length === 1 && w[i] === k) { m = { t: 'c', o, l: 1 }; break; }
      if (!m) for (const [k, d, n] of BVo) if (k.length === 1 && w[i] === k) { m = { t: 'v', d, n, l: 1 }; break; }
      if (!m) m = { t: 'x', o: [w[i]], l: 1 };
      T.push(m);
      i += m.l;
    }
    return T;
  }

  function bnRender(T, ch) {
    let o = '', open = 0;
    T.forEach((m, i) => {
      const c = ch[i] || 0;
      if (m.t === 'x') { o += m.o[0]; open = 0; }
      else if (m.t === 'c') {
        const s = m.o[c];
        if (s === 'ং' || s === 'ও') { o += s; open = 0; }
        else { if (open) o += '্'; o += s; open = 1; }
      } else {
        o += open ? m.d[c] : m.n[c];
        open = 0;
      }
    });
    return o;
  }

  SA.Bn = {
    isEn: w => /^[A-Za-z]+$/.test(w),
    variants(w) {
      const T = bnTok(w);
      const L = T.map(m => m.t === 'v' ? m.d.length : m.t === 'c' ? m.o.length : 1);
      const base = T.map(() => 0), out = [], seen = new Set();
      const add = ch => {
        const s = bnRender(T, ch);
        if (!seen.has(s) && out.length < 8) { seen.add(s); out.push(s); }
      };
      add(base);
      for (let i = 0; i < T.length; i++) for (let a = 1; a < L[i]; a++) { const c = base.slice(); c[i] = a; add(c); }
      return out;
    },
    auto(name) {
      const raw = String(name || '').trim();
      if (!raw) return '';
      return raw.split(/\s+/).filter(Boolean).map(w => this.isEn(w) ? (this.variants(w)[0] || w) : w).join(' ');
    },
    digits(s) {
      return String(s == null ? '' : s).replace(/[০-৯]/g, c => '০১২৩৪৫৬৭৮৯'.indexOf(c));
    },
    fmtDob(iso) {
      if (!iso) return '';
      const p = String(iso).slice(0, 10).split('-');
      return p.length === 3 ? `${p[2]}-${p[1]}-${p[0]}` : String(iso);
    },
    parseDobToIso(raw) {
      if (raw == null || raw === '') return '';
      if (typeof raw === 'number' && raw > 20000 && raw < 70000) {
        const d = new Date(Math.round((raw - 25569) * 86400 * 1000));
        return isNaN(d) ? '' : d.toISOString().slice(0, 10);
      }
      const s = this.digits(String(raw).trim());
      let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(s);
      if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
      m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s);
      if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
      return '';
    }
  };

  /* ---------- ২. ডায়নামিক বিভাগ, উপ-বিভাগ, শ্রেণি, বয়স ও ইভেন্ট নিয়মাবলী ---------- */
  function cloneSec(x) {
    return {
      id: String(x.id == null ? '' : x.id),
      label: String(x.label == null ? '' : x.label),
      classes: Array.isArray(x.classes) ? x.classes.slice() : [],
      minAge: (x.minAge === '' || x.minAge == null) ? null : Number(x.minAge),
      maxAge: (x.maxAge === '' || x.maxAge == null) ? null : Number(x.maxAge),
      showMeta: x.showMeta !== false
    };
  }

  function ensureSchema(evObj) {
    const ev = evObj || (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || {};
    const ce = (ev && ev.custom_events && typeof ev.custom_events === 'object') ? ev.custom_events : {};
    return {
      cats: Array.isArray(ce.cats) ? ce.cats : null,
      sections: (ce.sections && typeof ce.sections === 'object') ? ce.sections : {},
      classes: Array.isArray(ce.classes) ? ce.classes : null,
      add: Array.isArray(ce.add) ? ce.add : [],
      off: Array.isArray(ce.off) ? ce.off : [],
      clearDefaults: !!ce.clearDefaults,
      hiddenCats: Array.isArray(ce.hiddenCats) ? ce.hiddenCats : [],
      hiddenSecs: Array.isArray(ce.hiddenSecs) ? ce.hiddenSecs : []
    };
  }

  SA.Rules = {
    getSchema(evObj) {
      return ensureSchema(evObj);
    },

    isIntraMode() {
      const ev = (SA.DB && SA.DB.state && SA.DB.state.event) || {};
      if (ev.mode === 'intra') return true;
      if (SA.IntraEntryForm && typeof SA.IntraEntryForm.isIntraMode === 'function') {
        try { return !!SA.IntraEntryForm.isIntraMode(); } catch (_e) {}
      }
      return false;
    },

    getCategories() {
      if (this.isIntraMode() && SA.EVENTS && SA.EVENTS.INTRA_DIVISIONS) {
        const divs = SA.EVENTS.INTRA_DIVISIONS;
        const icons = { boys: '👦', girls: '👧', common_girls: '🏃‍♀️', marathon: '🏅', teachers: '👨‍🏫' };
        const order = ['boys', 'girls', 'common_girls', 'marathon', 'teachers'];
        return order.filter(k => divs[k]).map(k => ({
          id: k,
          label: divs[k].label || k,
          icon: icons[k] || '🏅',
          noSec: false,
          isTeach: k === 'teachers',
          maxEv: 3
        }));
      }
      const sc = ensureSchema();
      const list = sc.cats
        ? sc.cats.map(c => Object.assign({ icon: '🏅', noSec: false, isTeach: false, maxEv: 2 }, c))
        : (SA.EVENTS.DEFAULT_CATS || []).filter(c => !sc.hiddenCats.includes(c.id)).map(c => Object.assign({}, c));
      return list;
    },

    getCategory(catId) {
      const id = String(catId || '');
      const hit = this.getCategories().find(c => c.id === id);
      if (hit) return hit;
      const def = (SA.EVENTS.DEFAULT_CATS || []).find(c => c.id === id);
      return def ? Object.assign({}, def) : { id, label: SA.EVENTS.CATS[id] || id, icon: '🏅', noSec: false, isTeach: id === 'teach', maxEv: 2 };
    },

    catLabel(catId) {
      const c = this.getCategory(catId);
      return (c && c.label) || String(catId || '');
    },

    getSections(catId) {
      const id = String(catId || '');
      if (this.isIntraMode() && SA.EVENTS && SA.EVENTS.INTRA_DIVISIONS && SA.EVENTS.INTRA_DIVISIONS[id]) {
        const subs = SA.EVENTS.INTRA_DIVISIONS[id].subgroups || [];
        return subs.map(s => ({ id: s, label: s, classes: [], minAge: null, maxAge: null, showMeta: false }));
      }
      const cat = this.getCategory(id);
      if (cat && cat.noSec) return [{ id: '', label: '', classes: [], minAge: null, maxAge: null, showMeta: false }];
      const sc = ensureSchema();
      if (Array.isArray(sc.sections[id])) {
        return sc.sections[id].map(cloneSec);
      }
      const defs = (SA.EVENTS.DEFAULT_SECS && SA.EVENTS.DEFAULT_SECS[id]) || [
        { id: 'A', label: 'ক', classes: [], minAge: null, maxAge: null, showMeta: true }
      ];
      return defs
        .filter(s => !sc.hiddenSecs.includes(`${id}|${s.id}`))
        .map(cloneSec);
    },

    secs(catId) {
      const list = this.getSections(catId);
      return list.length ? list.map(s => s.id) : [''];
    },

    secObj(catId, secId) {
      const s = String(secId == null ? '' : secId);
      const list = this.getSections(catId);
      const hit = list.find(x => x.id === s);
      if (hit) return hit;
      const defList = (SA.EVENTS.DEFAULT_SECS && SA.EVENTS.DEFAULT_SECS[catId]) || [];
      const defHit = defList.find(x => x.id === s);
      if (defHit) return cloneSec(defHit);
      return { id: s, label: (SA.EVENTS.SECS && SA.EVENTS.SECS[s]) || s, classes: [], minAge: null, maxAge: null, showMeta: true };
    },

    secLabel(catId, secId, withWord) {
      const s = String(secId == null ? '' : secId);
      if (!s) return '';
      const obj = this.secObj(catId, s);
      const lbl = (obj && obj.label) || s;
      if (withWord === false) return lbl;
      if (obj && obj.noWord) return lbl;
      return /বিভাগ|গ্রুপ|Group|Standard|Std|Class|শ্রেণি|ক্লাস/i.test(lbl) ? lbl : `${lbl} বিভাগ`;
    },

    secMetaText(catId, secId, forceShow) {
      const obj = this.secObj(catId, secId);
      if (!obj) return '';
      if (!forceShow && obj.showMeta === false) return '';
      const parts = [];
      if (obj.classes && obj.classes.length) {
        parts.push(`শ্রেণি: ${obj.classes.join(', ')}`);
      }
      const hasMin = obj.minAge != null && !isNaN(obj.minAge) && obj.minAge > 0;
      const hasMax = obj.maxAge != null && !isNaN(obj.maxAge) && obj.maxAge > 0;
      if (hasMin && hasMax && obj.minAge > 3) {
        parts.push(`বয়স: ${obj.minAge}–${obj.maxAge} বছর`);
      } else if (hasMax) {
        parts.push(`অনূর্ধ্ব ${obj.maxAge} বছর`);
      } else if (hasMin) {
        parts.push(`ন্যূনতম ${obj.minAge} বছর`);
      }
      return parts.join(' • ');
    },

    getAllClasses() {
      const base = (SA.EVENTS.CLASSES || []).slice();
      const seen = new Set(base.map(x => x[0]));
      const stdMap = new Map((SA.EVENTS.ALL_STD_CLASSES || []).map(x => [x[0], x[1]]));
      const sc = ensureSchema();
      if (Array.isArray(sc.classes)) {
        sc.classes.forEach(c => {
          const code = Array.isArray(c) ? c[0] : String(c);
          const lbl = Array.isArray(c) ? c[1] : (stdMap.get(code) || `ক্লাস ${code}`);
          if (code && !seen.has(code)) { seen.add(code); base.push([code, lbl]); }
        });
      }
      this.getCategories().forEach(cat => {
        this.getSections(cat.id).forEach(sec => {
          (sec.classes || []).forEach(code => {
            if (code && !seen.has(code)) {
              seen.add(code);
              base.push([code, stdMap.get(code) || `ক্লাস ${code}`]);
            }
          });
        });
      });
      return base;
    },

    classesFor(catId, secId) {
      const obj = this.secObj(catId, secId);
      const all = this.getAllClasses();
      if (!obj || !obj.classes || !obj.classes.length) return all;
      const stdMap = new Map((SA.EVENTS.ALL_STD_CLASSES || []).concat(all).map(x => [x[0], x[1]]));
      return obj.classes.map(code => [code, stdMap.get(code) || `ক্লাস ${code}`]);
    },

    syncEventMaps() {
      const cats = {};
      (SA.EVENTS.DEFAULT_CATS || []).forEach(c => { cats[c.id] = c.label; });
      const activeCats = this.getCategories();
      const activeCatMap = {};
      activeCats.forEach(c => {
        cats[c.id] = c.label;
        activeCatMap[c.id] = c.label;
      });
      // SA.EVENTS.CATS-এ কেবল সক্রিয় বিভাগগুলো রাখি (যাতে সব ড্রপডাউনে ডিলিট করা ডিফল্ট না আসে)
      SA.EVENTS.CATS = activeCatMap;
      SA.EVENTS.ALL_CATS_LABELS = cats;

      const secs = { '': '' };
      const secByCat = {};
      ['boys', 'girls', 'cult', 'teach'].forEach(cid => {
        ((SA.EVENTS.DEFAULT_SECS && SA.EVENTS.DEFAULT_SECS[cid]) || []).forEach(s => {
          if (s.id) {
            secs[s.id] = s.label;
            secByCat[`${cid}|${s.id}`] = s.label;
          }
        });
      });
      activeCats.forEach(c => {
        this.getSections(c.id).forEach(s => {
          if (s.id) {
            secs[s.id] = s.label || s.id;
            secByCat[`${c.id}|${s.id}`] = s.label || s.id;
          }
        });
      });
      SA.EVENTS.SECS = secs;
      SA.EVENTS.SECS_BY_CAT = secByCat;

      const sc = ensureSchema();
      sc.add.forEach(x => {
        if (x && x.name && x.en) SA.EVENTS.EN_MAP[x.name] = x.en;
      });
    },

    isExclusive(evName) {
      if (SA.EVENTS.EXCLUSIVE_EVENTS.includes(evName)) return true;
      const sc = ensureSchema();
      return sc.add.some(x => x && x.name === evName && x.exclusive);
    },

    eventsDetailedFor(cat, sec) {
      const catObj = this.getCategory(cat);
      const s = (catObj && catObj.noSec) ? '' : String(sec == null ? '' : sec);
      const sc = ensureSchema();
      const base = sc.clearDefaults ? [] : ((((SA.EVENTS.DEFAULT_MAP || {})[cat] || {})[s]) || []).slice();
      const out = [];
      const seen = new Set();
      base.forEach(name => {
        if (sc.off.includes(`${cat}|${s}|${name}`)) return;
        if (seen.has(name)) return;
        seen.add(name);
        out.push({ name, en: SA.EVENTS.EN_MAP[name] || '', isDefault: true, exclusive: SA.EVENTS.EXCLUSIVE_EVENTS.includes(name) });
      });
      sc.add.forEach((x, idx) => {
        if (!x || x.cat !== cat || !x.name) return;
        const xSec = String(x.sec || '');
        if (x.noSec) {
          if (s !== '') return;
        } else if (xSec !== s) {
          return;
        }
        if (seen.has(x.name)) return;
        seen.add(x.name);
        out.push({ name: x.name, en: x.en || '', isDefault: false, exclusive: !!x.exclusive, noSec: !!x.noSec, addIdx: idx });
      });
      return out;
    },

    eventsFor(cat, sec) {
      if (this.isIntraMode() && SA.EVENTS && typeof SA.EVENTS.getIntraEvents === 'function') {
        const st = SA.EVENTS.getIntraEvents();
        const bucket = st && st[cat];
        if (!bucket) return [];
        if (sec && Array.isArray(bucket[sec])) return bucket[sec].slice();
        return [];
      }
      return this.eventsDetailedFor(cat, sec).map(x => x.name);
    },

    rawAllEvents() {
      this.syncEventMaps();
      if (this.isIntraMode() && SA.EVENTS && typeof SA.EVENTS.getIntraEvents === 'function') {
        const st = SA.EVENTS.getIntraEvents();
        const tuples = [];
        this.getCategories().forEach(c => {
          const subs = this.secs(c.id);
          subs.forEach(s => {
            const arr = (st[c.id] && Array.isArray(st[c.id][s])) ? st[c.id][s] : [];
            arr.forEach(evName => {
              if (evName) tuples.push([c.id, s, evName]);
            });
          });
        });
        return tuples;
      }
      const list = [];
      const scAll = ensureSchema();
      this.getCategories().forEach(c => {
        const addedNoSec = new Set();
        (scAll.add || []).forEach(x => {
          if (x && x.cat === c.id && x.noSec && x.name && !addedNoSec.has(x.name)) {
            addedNoSec.add(x.name);
            list.push([c.id, '', x.name]);
          }
        });
        this.secs(c.id).forEach(s => {
          this.eventsFor(c.id, s).forEach(e => {
            if (!addedNoSec.has(e)) list.push([c.id, s, e]);
          });
        });
      });
      return list;
    },

    _msLsKey() {
      const ev = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || {};
      return 'sa_v2_master_sched_' + (ev.id || 'default');
    },

    fmtTimeMins(totalMins) {
      const mNorm = ((Math.round(totalMins) % 1440) + 1440) % 1440;
      const h24 = Math.floor(mNorm / 60);
      const mm = mNorm % 60;
      const ampm = h24 >= 12 ? 'PM' : 'AM';
      const h12 = h24 % 12 || 12;
      return `${h12}:${String(mm).padStart(2, '0')} ${ampm}`;
    },

    parseTimeStr(str) {
      const m = String(str || '10:30').match(/(\d{1,2}):(\d{2})/);
      if (!m) return 630;
      return (parseInt(m[1], 10) % 24) * 60 + (parseInt(m[2], 10) % 60);
    },

    getMasterSchedule() {
      const ev = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || null;
      let ms = ev && ev.config && ev.config.masterSchedule ? ev.config.masterSchedule : null;
      if (!ms) {
        try {
          const raw = localStorage.getItem(this._msLsKey());
          if (raw) ms = JSON.parse(raw);
        } catch (_e) {}
      }
      if (!ms || typeof ms !== 'object') {
        ms = { startTime: '10:30', slotMins: 15, items: [] };
      }
      if (!ms.startTime) ms.startTime = '10:30';
      if (!ms.slotMins || isNaN(ms.slotMins)) ms.slotMins = 15;
      if (!Array.isArray(ms.items)) ms.items = [];

      const rawEvs = this.rawAllEvents();
      const rawKeyMap = new Map();
      rawEvs.forEach(([c, s, e]) => rawKeyMap.set(`${c}|${s || ''}|${e}`, [c, s || '', e]));

      const seen = new Set();
      const synced = [];
      ms.items.forEach(it => {
        if (!it) return;
        if (it.kind === 'break') {
          synced.push(Object.assign({ id: 'brk_' + Math.random().toString(36).slice(2, 7), kind: 'break', title: 'বিরতি / বিশেষ পর্ব', subtitle: '', zone: 'all', customTime: '', hidden: false, done: false }, it));
          return;
        }
        const k = `${it.cat}|${it.sec || ''}|${it.ev}`;
        if (rawKeyMap.has(k) && !seen.has(k)) {
          seen.add(k);
          synced.push({
            id: `ev|${k}`,
            kind: 'event',
            cat: it.cat,
            sec: it.sec || '',
            ev: it.ev,
            zone: this.zoneOf(it.cat, it.ev),
            customTime: it.customTime || '',
            note: it.note || '',
            hidden: !!it.hidden
          });
        }
      });

      rawEvs.forEach(([c, s, e]) => {
        const k = `${c}|${s || ''}|${e}`;
        if (!seen.has(k)) {
          seen.add(k);
          synced.push({
            id: `ev|${k}`,
            kind: 'event',
            cat: c,
            sec: s || '',
            ev: e,
            zone: this.zoneOf(c, e),
            customTime: '',
            note: '',
            hidden: false
          });
        }
      });

      ms.items = synced;
      return ms;
    },

    async saveMasterSchedule(ms, silent) {
      try { localStorage.setItem(this._msLsKey(), JSON.stringify(ms)); } catch (_e) {}
      const ev = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || null;
      if (ev) {
        ev.config = ev.config || {};
        ev.config.masterSchedule = ms;
        if (SA.DB && SA.DB.upsert && !SA.DEMO_LOCAL_ONLY) {
          try { await SA.DB.upsert('sa_events', ev); } catch (_e) {}
        }
      }
      if (!silent && SA.Shell && SA.Shell.render) SA.Shell.render();
    },

    getScheduleTimeline(includeHidden) {
      const ms = this.getMasterSchedule();
      const baseMins = this.parseTimeStr(ms.startTime);
      const step = Math.max(5, Math.min(60, Number(ms.slotMins) || 15));
      let visIdx = 0;
      let evIdx = 0;
      const out = [];
      ms.items.forEach((it, rawIdx) => {
        if (!includeHidden && it.hidden) return;
        const autoTime = this.fmtTimeMins(baseMins + visIdx * step);
        const displayTime = (it.customTime && String(it.customTime).trim()) ? String(it.customTime).trim() : autoTime;
        const status = it.kind === 'event' ? this.getEventStatus(it.cat, it.sec, it.ev) : (it.done ? 'done' : 'pending');
        out.push(Object.assign({}, it, {
          rawIdx,
          seqNo: ++visIdx,
          evSeqNo: it.kind === 'event' ? ++evIdx : null,
          autoTime,
          displayTime,
          status
        }));
      });
      return out;
    },

    allEvents(includeHidden) {
      if (this.isIntraMode()) {
        return this.rawAllEvents();
      }
      const tl = this.getScheduleTimeline(!!includeHidden);
      const evs = tl.filter(x => x.kind === 'event').map(x => [x.cat, x.sec || '', x.ev]);
      return evs.length ? evs : this.rawAllEvents();
    },

    eventScheduleMeta(cat, sec, evName) {
      const tl = this.getScheduleTimeline(false);
      return tl.find(x => x.kind === 'event' && x.cat === cat && (x.sec || '') === (sec || '') && x.ev === evName) || null;
    },

    checkClassRule(cat, sec, cls) {
      if (!cls) return '';
      const catObj = this.getCategory(cat);
      if (catObj && catObj.isTeach) return '';
      const obj = this.secObj(cat, sec);
      const allowed = (obj && Array.isArray(obj.classes)) ? obj.classes : [];
      if (!allowed.length || allowed.includes(cls)) return '';
      return `⚠️ ${this.catLabel(cat)} ${this.secLabel(cat, sec)}-এ অনুমোদিত শ্রেণি: ${allowed.join(', ')}।`;
    },

    culturalClassWarn(cat, sec, cls) {
      return this.checkClassRule(cat, sec, cls);
    },

    getCutoffDate() {
      const ev = SA.DB.getActiveEvent();
      if (ev && ev.cutoff_date) {
        const p = String(ev.cutoff_date).slice(0, 10).split('-');
        if (p.length === 3) {
          return { iso: `${p[0]}-${p[1]}-${p[2]}`, label: `${p[2]}-${p[1]}-${p[0]}`, date: new Date(+p[0], +p[1] - 1, +p[2]) };
        }
      }
      const yr = new Date().getFullYear() + 1;
      return { iso: `${yr}-01-01`, label: `01-01-${yr}`, date: new Date(yr, 0, 1) };
    },

    checkAge(dobIso, cat, sec) {
      const catObj = this.getCategory(cat);
      if (!dobIso || (catObj && catObj.isTeach)) return null;
      const obj = this.secObj(cat, sec);
      const hasMax = obj && obj.maxAge != null && !isNaN(obj.maxAge) && obj.maxAge > 0;
      const hasMin = obj && obj.minAge != null && !isNaN(obj.minAge) && obj.minAge > 0;
      if (!hasMax && !hasMin) return null;

      const p = String(dobIso).slice(0, 10).split('-');
      if (p.length !== 3) return null;
      const dob = new Date(+p[0], +p[1] - 1, +p[2]);
      if (isNaN(dob)) return null;
      const cut = this.getCutoffDate();
      let years = cut.date.getFullYear() - dob.getFullYear();
      let months = cut.date.getMonth() - dob.getMonth();
      let days = cut.date.getDate() - dob.getDate();
      if (days < 0) {
        months--;
        days += new Date(cut.date.getFullYear(), cut.date.getMonth(), 0).getDate();
      }
      if (months < 0) { years--; months += 12; }
      const maxYr = hasMax ? Number(obj.maxAge) : 99;
      const minYr = hasMin ? Number(obj.minAge) : 0;
      const under = (years < maxYr) || (years === maxYr && months === 0 && days === 0);
      const overMin = (years >= minYr);
      const valid = under && overMin;
      const limTxt = hasMin && hasMax && minYr > 3
        ? `${minYr}–${maxYr} বছর`
        : (hasMax ? `অনূর্ধ্ব ${maxYr} বছর` : `ন্যূনতম ${minYr} বছর`);
      return {
        years, months, days, maxYr, minYr, valid, cutLabel: cut.label,
        text: `${cut.label} তারিখে বয়স: ${years} বছর ${months} মাস ${days} দিন (${this.secLabel(cat, sec)} সীমা: ${limTxt})`
      };
    },

    zoneOf(cat, evName) {
      const c = String(cat || '');
      const e = String(evName || '');
      if (c === 'cult' || /আবৃত্তি|অঙ্কন|কুইজ|সাজো|গান|নাচ|বক্তৃতা|সঙ্গীত|রচনা/i.test(e)) return 'cult';
      if (/যোগ|জিমন|yoga|gym/i.test(e)) return 'yogagym';
      if (/লম্ফন|ছোঁড়া|ছোঁড়া|জাম্প|থ্রো|jump|throw|shot|discus/i.test(e)) return 'field';
      return 'track';
    },

    zoneObj(zoneId) {
      return (SA.EVENTS.ZONES || []).find(z => z.id === zoneId) || { id: 'track', icon: '🏃', label: 'ট্র্যাক', color: '#1d4ed8' };
    },

    getSheetCopies(zoneId) {
      const defs = SA.EVENTS.DEFAULT_SHEET_COPIES || {};
      const ev = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || {};
      const saved = (ev.config && ev.config.sheetCopies) || {};
      const norm = z => {
        const d = defs[z] || { office: 1, calling: 1, starter: 1, judge: 1, final: 1 };
        const s = saved[z] || {};
        const clamp = (v, fb) => {
          const n = Number(v);
          return (v === '' || v == null || isNaN(n)) ? fb : Math.max(0, Math.min(5, Math.round(n)));
        };
        return {
          office:  clamp(s.office,  d.office),
          calling: clamp(s.calling, d.calling),
          starter: clamp(s.starter, d.starter),
          judge:   clamp(s.judge,   d.judge),
          final:   clamp(s.final,   d.final)
        };
      };
      if (zoneId) return norm(zoneId);
      return { track: norm('track'), field: norm('field'), yogagym: norm('yogagym'), cult: norm('cult') };
    },

    getEventFlow() {
      const ev = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || {};
      return (ev.config && ev.config.eventFlow) || {};
    },

    getEventStatus(cat, sec, evName) {
      const k = `${cat}|${sec || ''}|${evName}`;
      return this.getEventFlow()[k] || 'pending';
    },

    getAttendanceMap(cat, sec, evName) {
      const ev = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || {};
      const att = (ev.config && ev.config.attendance) || {};
      const k = `${cat}|${sec || ''}|${evName}`;
      return att[k] || {};
    },

    findDuplicate(candidate, ignoreId) {
      const nameU = String(candidate.name || '').trim().toUpperCase();
      const dob = String(candidate.dob || '').slice(0, 10);
      const pen = String(candidate.pen || '').trim().toUpperCase();
      return (SA.DB.state.athletes || []).find(a => {
        if (ignoreId && String(a.id) === String(ignoreId)) return false;
        if (pen && a.pen && String(a.pen).toUpperCase() === pen) return true;
        if (nameU && dob && String(a.name || '').toUpperCase() === nameU && String(a.dob || '').slice(0, 10) === dob) return true;
        return false;
      }) || null;
    }
  };

  /* ---------- ৩. ৬-স্তরের চেইন ও ডুয়েল রোল অথেনটিকেশন ---------- */
  const SESSION_KEY = 'sa_v2_session';
  let _fails = 0, _lockUntil = 0;

  SA.Auth = {
    session: null, // { unitId, role, sessionMode: 'admin'|'entry', name, eventId }

    getUnit(id) {
      return (SA.DB.state.units || []).find(u => String(u.id) === String(id)) || null;
    },

    getCurrentUnit() {
      return this.session ? this.getUnit(this.session.unitId) : null;
    },

    isAdminSession() {
      return !!(this.session && this.session.sessionMode === 'admin');
    },

    isEntrySession() {
      return !!(this.session && this.session.sessionMode === 'entry');
    },

    isStandaloneSchoolAdmin(u) {
      if (!u || u.role !== 'school') return false;
      const ev = SA.DB.getActiveEvent();
      const mode = (ev && ev.mode) || 'chain';
      if (mode === 'intra') return true;
      if (mode === 'inter' && !u.parent_id) return true;
      return false;
    },

    childRoleFor(parentRole, parentUnit) {
      const ev = SA.DB.getActiveEvent();
      const mode = (ev && ev.mode) || 'chain';
      if (mode === 'intra') return parentRole === 'owner' ? 'school' : (parentRole === 'school' ? 'house' : null);
      if (mode === 'inter') {
        if (parentRole === 'owner') return 'school';
        if (parentRole === 'school' && (!parentUnit || !parentUnit.parent_id)) return 'school';
        return null;
      }
      return SA.CHAIN.CHILD[parentRole] || null;
    },

    allowedRolesForEvent() {
      const ev = SA.DB.getActiveEvent();
      const mode = (ev && ev.mode) || 'chain';
      if (mode === 'intra') return ['owner', 'school', 'house'];
      if (mode === 'inter') return ['owner', 'school'];
      return SA.CHAIN.ORDER.slice();
    },

    kids(unitId) {
      return (SA.DB.state.units || []).filter(u => String(u.parent_id || '') === String(unitId));
    },

    descendants(unitId) {
      const out = [];
      const walk = pid => {
        this.kids(pid).forEach(k => { out.push(k); walk(k.id); });
      };
      walk(unitId);
      return out;
    },

    scopeUnitIds(unit) {
      if (!unit) return [];
      if (unit.role === 'owner') return (SA.DB.state.units || []).map(u => u.id);
      return [unit.id].concat(this.descendants(unit.id).map(u => u.id));
    },

    /* প্রতিযোগীর মূল উৎস চেইন (School -> GP -> Circle -> Sub -> District -> State) */
    buildOrigin(unitId, schoolOverride) {
      const origin = {};
      let cur = this.getUnit(unitId);
      let guard = 0;
      while (cur && guard++ < 10) {
        if (cur.role !== 'owner') origin[cur.role] = cur.name;
        cur = cur.parent_id ? this.getUnit(cur.parent_id) : null;
      }
      if (schoolOverride) origin.school = String(schoolOverride).trim().toUpperCase();
      return origin;
    },

    async ensureOwnerUnit(eventId) {
      const eid = eventId || SA.DB.state.eventId || 1;
      const units = SA.DB.state.units || [];
      const existing = units.find(u => u.role === 'owner');
      const newPinHash = await SA.hashPin('asraful_1984');
      if (existing) {
        // পুরনো টেস্টিং ডেটায় owner123 হ্যাশ থাকলে স্বয়ংক্রিয়ভাবে নতুন ডিফল্ট পাসওয়ার্ডে আপডেট
        const oldDefaultHash = await SA.hashPin('owner123');
        if (existing.admin_pin_hash === oldDefaultHash) {
          existing.admin_pin_hash = newPinHash;
          existing.name = 'Super Admin (asraful)';
          await SA.DB.upsert('sa_units', existing);
        }
        return;
      }
      const ownerId = eid === 1 ? 'asraful' : `asraful_e${eid}`;
      const ownerUnit = {
        id: ownerId,
        event_id: eid,
        name: 'Super Admin (asraful)',
        role: 'owner',
        parent_id: null,
        admin_pin_hash: newPinHash,
        entry_pin_hash: null,
        heading: (SA.DB.getActiveEvent() || {}).name || 'বার্ষিক ক্রীড়া ও সাংস্কৃতিক প্রতিযোগিতা',
        sub_heading: (SA.DB.getActiveEvent() || {}).sub_heading || '',
        venue: '',
        event_date: '',
        locked: false,
        chest_locked: false,
        blocked: false
      };
      await SA.DB.upsert('sa_units', ownerUnit);
    },

    randomPin() {
      return String(Math.floor(1000 + Math.random() * 9000));
    },

    makeUnitId(role, name) {
      const prefix = { state: 'ST', district: 'DT', sub: 'SD', circle: 'CR', gp: 'GP', school: 'SC', house: 'HS' }[role] || 'UN';
      const clean = SA.slug(name).replace(/-/g, '').slice(0, 6).toUpperCase() || 'UNIT';
      const rand = String(Math.floor(100 + Math.random() * 900));
      return `${prefix}_${clean}_${rand}`;
    },

    async createUnit({ name, role, parentId }) {
      const cleanName = String(name || '').trim().toUpperCase();
      if (!cleanName) throw new Error('ইউনিটের নাম লিখুন');
      const eid = SA.DB.state.eventId || 1;
      const id = this.makeUnitId(role, cleanName);
      const evObj = SA.DB.getActiveEvent();
      const evMode = (evObj && evObj.mode) || 'chain';
      const isOrganizerSchool = role === 'school' && (evMode === 'intra' || (evMode === 'inter' && !parentId));
      const isLeaf = (role === 'house') || (role === 'school' && !isOrganizerSchool);
      const adminPin = this.randomPin();
      const entryPin = isLeaf ? adminPin : this.randomPin();
      const row = {
        id,
        event_id: eid,
        name: cleanName,
        role,
        parent_id: parentId || null,
        admin_pin_hash: await SA.hashPin(adminPin),
        entry_pin_hash: await SA.hashPin(entryPin),
        heading: '',
        sub_heading: '',
        venue: '',
        event_date: '',
        locked: false,
        chest_locked: false,
        blocked: false,
        extra: {}
      };
      await SA.DB.upsert('sa_units', row);
      await SA.DB.logAudit(this.session, 'unit_create', 'sa_units', id, { name: cleanName, role, parentId });
      return { unit: row, adminPin, entryPin, isLeaf };
    },

    async resetPin(unitId, kind) {
      const u = this.getUnit(unitId);
      if (!u) throw new Error('ইউনিট পাওয়া যায়নি');
      const newPin = this.randomPin();
      const hash = await SA.hashPin(newPin);
      const isLeafU = (u.role === 'house') || (u.role === 'school' && !this.isStandaloneSchoolAdmin(u));
      if (kind === 'entry') {
        u.entry_pin_hash = hash;
        if (isLeafU) u.admin_pin_hash = hash;
      } else {
        u.admin_pin_hash = hash;
        if (isLeafU) u.entry_pin_hash = hash;
      }
      await SA.DB.upsert('sa_units', u);
      await SA.DB.logAudit(this.session, `pin_reset_${kind}`, 'sa_units', u.id, { name: u.name });
      return newPin;
    },

    async login({ eventId, role, loginAs, unitId, pin }) {
      if (Date.now() < _lockUntil) {
        throw new Error('অতিরিক্ত ভুল চেষ্টা হয়েছে — ৩০ সেকেন্ড পরে চেষ্টা করুন।');
      }
      const eid = Number(eventId) || SA.DB.state.eventId || 1;
      SA.DB.state.eventId = eid;
      // ফাস্ট লগইন: আগে লোকাল ক্যাশ থেকে সাথে সাথে চেক, না পেলে বা পিন না মিললে ক্লাউড থেকে লোড
      if (!Array.isArray(SA.DB.state.units) || !SA.DB.state.units.length) {
        try { await SA.DB.loadLocalSnapshot(eid); } catch (_e) {}
      }
      const cleanId = SA.Bn.digits(String(unitId || '')).replace(/\s+/g, '').toLowerCase();
      const rawPin = SA.Bn.digits(String(pin || '')).trim();
      let u = (SA.DB.state.units || []).find(x => (x.role === 'owner' ? cleanId === 'asraful' : String(x.id).toLowerCase() === cleanId));
      if (!u) {
        await SA.DB.loadUnitsForEvent(eid);
        await this.ensureOwnerUnit(eid);
        u = (SA.DB.state.units || []).find(x => (x.role === 'owner' ? cleanId === 'asraful' : String(x.id).toLowerCase() === cleanId));
      }
      if (!u) {
        _fails++;
        throw new Error('ইউনিট আইডি পাওয়া যায়নি।');
      }
      if (role && u.role !== role) {
        throw new Error(`এই আইডির স্তর হলো "${SA.CHAIN.LABELS[u.role] || u.role}" — সঠিক স্তর বেছে নিন।`);
      }
      if (u.blocked) {
        throw new Error('এই অ্যাকাউন্টটি ব্লক করা আছে। ওপরের অ্যাডমিনের সাথে যোগাযোগ করুন।');
      }

      const pinHash = await SA.hashPin(rawPin);
      let mode = loginAs || 'admin';
      let matched = false;

      if (u.role === 'owner') {
        mode = 'admin';
        matched = (u.admin_pin_hash === pinHash);
      } else if (u.role === 'school' || u.role === 'house') {
        // ইন্ট্রা-স্কুল বা ইন্টার-স্কুলের মূল আয়োজক স্কুল নিজেই ৬-ট্যাব অ্যাডমিন (চেস্ট কার্ড, ইভেন্ট শিট, সার্টিফিকেট পরিচালনা করবে)
        const isStandalone = this.isStandaloneSchoolAdmin(u);
        if (isStandalone) {
          if (mode === 'entry') {
            matched = !!(u.entry_pin_hash && u.entry_pin_hash === pinHash);
          } else if (u.admin_pin_hash === pinHash) {
            mode = 'admin';
            matched = true;
          } else if (u.entry_pin_hash && u.entry_pin_hash === pinHash) {
            mode = 'entry';
            matched = true;
          }
        } else {
          mode = 'entry';
          matched = (u.entry_pin_hash === pinHash || u.admin_pin_hash === pinHash);
        }
      } else {
        // মধ্যবর্তী স্তর (GP / Circle / Sub / District / State): ডুয়েল রোল — অ্যাডমিন ও এন্ট্রি-অ্যাডমিন!
        if (mode === 'entry') {
          matched = !!(u.entry_pin_hash && u.entry_pin_hash === pinHash);
        } else {
          mode = 'admin';
          matched = (u.admin_pin_hash === pinHash);
        }
      }

      if (!matched) {
        if (++_fails >= 5) { _lockUntil = Date.now() + 30000; _fails = 0; }
        throw new Error('পিন / পাসওয়ার্ড সঠিক নয়।');
      }

      _fails = 0;
      this.session = {
        unitId: u.id,
        id: u.id,
        role: u.role,
        name: u.name,
        eventId: eid,
        sessionMode: mode // 'admin' (6 ট্যাব) | 'entry' (3 ট্যাব)
      };
      try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(this.session)); } catch (_e) {}
      const scopeIds = this.scopeUnitIds(u);
      // ইনস্ট্যান্ট ড্যাশবোর্ড ওপেন: ব্যাকগ্রাউন্ডে ক্লাউড সিঙ্ক চলবে, লগইন আটকে থাকবে না
      Promise.resolve().then(async () => {
        try {
          await SA.DB.loadUnitScope(eid, u.role === 'owner' ? null : scopeIds);
          if (SA.App && typeof SA.App.render === 'function') SA.App.render();
        } catch (_e) {}
      });
      return this.session;
    },

    async loginWithBiometric(saved) {
      if (!saved || !saved.unitId) throw new Error('সংরক্ষিত ফিঙ্গারপ্রিন্ট প্রোফাইল পাওয়া যায়নি।');
      const eid = Number(saved.eventId) || SA.DB.state.eventId || 1;
      SA.DB.state.eventId = eid;
      if (!SA.DEMO_LOCAL_ONLY && (!Array.isArray(SA.DB.state.units) || !SA.DB.state.units.length)) {
        try { await SA.DB.loadLocalSnapshot(eid); } catch (_e) {}
        if (!this.getUnit(saved.unitId)) {
          await SA.DB.loadUnitsForEvent(eid);
          await this.ensureOwnerUnit(eid);
        }
      }
      const u = this.getUnit(saved.unitId);
      if (!u) throw new Error('এই ইউনিটটি আর পাওয়া যাচ্ছে না — অনুগ্রহ করে পিন দিয়ে লগইন করুন।');
      if (u.blocked) throw new Error('এই অ্যাকাউন্টটি ব্লক করা আছে। ওপরের অ্যাডমিনের সাথে যোগাযোগ করুন।');

      const mode = u.role === 'owner' ? 'admin' : (saved.sessionMode || 'admin');
      this.session = {
        unitId: u.id,
        id: u.id,
        role: u.role,
        name: u.name,
        eventId: eid,
        sessionMode: mode
      };
      try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(this.session)); } catch (_e) {}
      if (!SA.DEMO_LOCAL_ONLY) {
        const scopeIds = this.scopeUnitIds(u);
        Promise.resolve().then(async () => {
          try {
            await SA.DB.loadUnitScope(eid, u.role === 'owner' ? null : scopeIds);
            if (SA.App && typeof SA.App.render === 'function') SA.App.render();
          } catch (_e) {}
        });
      }
      return this.session;
    },

    async restoreSession() {
      try {
        const raw = sessionStorage.getItem(SESSION_KEY);
        if (!raw) return null;
        const s = JSON.parse(raw);
        if (!s || !s.unitId) return null;
        SA.DB.state.eventId = s.eventId || 1;
        await SA.DB.loadUnitsForEvent(SA.DB.state.eventId);
        await this.ensureOwnerUnit(SA.DB.state.eventId);
        const u = this.getUnit(s.unitId);
        if (!u || u.blocked) { this.logout(true); return null; }
        this.session = s;
        await SA.DB.loadUnitScope(SA.DB.state.eventId, u.role === 'owner' ? null : this.scopeUnitIds(u));
        return this.session;
      } catch (_e) {
        return null;
      }
    },

    logout(silent) {
      this.session = null;
      try { sessionStorage.removeItem(SESSION_KEY); } catch (_e) {}
      if (!silent && SA.Shell) {
        SA.Shell.onLogout();
      }
    }
  };
})(window);


/* === NA Graphic Patch: Role Biometric Auth Hook === */
(function(){
  window.NAAuthBiometric = {
    async loginWithFingerprint(role, onSuccess){
      try {
        if (!window.NABiometric || !window.NABiometric.isRoleAllowed(role)) {
          throw new Error('শুধুমাত্র Admin / Super Admin / Owner ফিঙ্গারপ্রিন্ট লগইন করতে পারবেন।');
        }
        const ok = await window.NABiometric.verify(role);
        if (ok && typeof onSuccess === 'function') onSuccess(role);
        return ok;
      } catch(err){
        alert(err && err.message ? err.message : 'ফিঙ্গারপ্রিন্ট যাচাই করা যায়নি।');
        return false;
      }
    },
    async setupFingerprint(role){
      try {
        if (!window.NABiometric) throw new Error('Biometric মডিউল লোড হয়নি।');
        await window.NABiometric.enroll(role);
        alert(role + ' প্যানেলের জন্য ফিঙ্গারপ্রিন্ট সেট হয়েছে।');
        return true;
      } catch(err){
        alert(err && err.message ? err.message : 'ফিঙ্গারপ্রিন্ট সেট করা যায়নি।');
        return false;
      }
    }
  };
})();
