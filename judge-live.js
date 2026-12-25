/* ============================================================================
   Sports Arena v2.0 — কাগজবিহীন লাইভ ডিজিটাল জাজিং কনসোল (মোবাইল ও অনলাইন)
   বিচারকরা কোনো কাগজপত্র ছাড়াই সরাসরি নিজেদের ফোন দিয়ে খেলা পরিচালনা করতে পারবেন:
   - ট্র্যাক (দৌড়): ডিজিটাল স্টপওয়াচ + ১-ট্যাপ ফিনিশ টাইম ও র‍্যাঙ্কিং
   - দীর্ঘ লম্ফন / বল ছোঁড়া: ৩ সুযোগ (Attempt 1/2/3 + ফাউল) ও স্বয়ংক্রিয় সর্বোচ্চ দূরত্ব
   - উচ্চ লম্ফন: উচ্চতা ধাপ (O / X / -) ট্যাপ ও স্বয়ংক্রিয় কাউন্টব্যাক র‍্যাঙ্কিং
   - যোগাসন: আসন হোল্ড টাইমার (ক: 20/20/15/10/10s, খ/গ: 30/30/20/10/10s) + ৫ আসনে ৫০ নম্বর
   - জিমন্যাস্টিক্স: ৯০ সেকেন্ড টাইমার (৭০ সে. সতর্ক বেল) + ৯টি এলিমেন্টের ছবিসহ গাইড + ৪-জাজ D/E গড়
   - সাংস্কৃতিক (অঙ্কন/আবৃত্তি): ব্লাইন্ড মোড (গোপন কোড A-F / M-R) + রুব্রিক (৫০ নম্বর) ও অটো-ডিকোড
   - ১-ক্লিক অনলাইন ফলাফল প্রকাশ (Supabase সিঙ্ক / অফলাইন Outbox) + অফলাইন JSON ডাউনলোড
   ============================================================================ */
(function (global) {
  'use strict';

  const SA = (global.SA = global.SA || {});
  const $ = id => document.getElementById(id);

  const GYM_GUIDE_ITEMS = {
    boys: [
      ['1', 'One-leg Handspring (B) → Round off (A) → Backflip (C)', '1.20', 'b1.webp'],
      ['2', 'Split sit in three directions (left, frontal, right)', '1.20', 'b2.webp'],
      ['3', 'Press Handstand from frontal split (hold 2s)', '0.80', 'b3.webp'],
      ['4', 'Handstand → Forward roll → stand up', '0.80', 'b4.webp'],
      ['5', 'T-Balance (hold 2s)', '0.60', 'b5.webp'],
      ['6', 'Backward roll to Prone position (hold 2s)', '0.80', 'b6.webp'],
      ['7', 'Jump straight 360° turn', '0.60', 'b7.webp'],
      ['8', 'Dive Roll or Fly Handspring (2-3 steps)', '0.80', 'b8.webp'],
      ['9', 'Forward / Backward Salto Tuck', '1.00', 'b9.webp']
    ],
    girls: [
      ['1', 'One-leg Handspring (B) → Round off (A) → Backflip (C)', '1.20', 'b1.webp'],
      ['2', 'Split sit in three directions (left, frontal, right)', '1.20', 'b2.webp'],
      ['3', 'Press Handstand from frontal split (hold 2s)', '0.80', 'b3.webp'],
      ['4', 'Handstand → Forward roll → stand up', '0.80', 'b4.webp'],
      ['5', 'T-Balance (hold 2s)', '0.60', 'b5.webp'],
      ['6', 'Backward roll to Prone position (hold 2s)', '0.80', 'b6.webp'],
      ['7', 'One-leg 360° turn', '0.60', 'g7.webp'],
      ['8', 'Two different Leap Jumps (2-3 steps)', '0.80', 'g8.webp'],
      ['9', 'Forward / Backward Salto Tuck', '1.00', 'b9.webp']
    ]
  };

  const ST = {
    cat: 'boys',
    sec: 'A',
    ev: '',
    blindMode: false, // সাংস্কৃতিক ব্লাইন্ড মোড (নাম/চেস্ট গোপন, শুধু A-F / M-R)
    // ইভেন্ট অনুযায়ী স্কোর ডেটা স্টোর (লোকাল মেমোরি + sessionStorage অটো-ব্যাকআপ)
    // scores[evKey][athleteId] = { absent, trTime, trOrder, lj:[v1,v2,v3], hj:{ "1.10": "O"|"X"|"-" }, yg:[...5], gy:[[d,e]...4], cu:[...4/5] }
    scores: {},
    hjHeights: {}, // { evKey: ['1.10', '1.15', '1.20', '1.25'] }
    // ডিজিটাল স্টপওয়াচ ও কাউন্টডাউন টাইমার
    swRunning: false,
    swStart: 0,
    swElapsed: 0,
    swTimerId: null,
    cdRunning: false,
    cdTotal: 90,
    cdRemain: 90,
    cdWarned: false,
    cdTimerId: null
  };

  try {
    const saved = sessionStorage.getItem('sa_v2_judge_scores');
    if (saved) ST.scores = JSON.parse(saved) || {};
  } catch (_e) {}

  function persistScores() {
    try { sessionStorage.setItem('sa_v2_judge_scores', JSON.stringify(ST.scores)); } catch (_e) {}
  }

  function evType(evName) {
    if (/দীর্ঘ|বল/.test(evName)) return 'lj';
    if (/উচ্চ/.test(evName)) return 'hj';
    if (/যোগ/.test(evName)) return 'yg';
    if (/জিমন/.test(evName)) return 'gy';
    if (/আবৃত্তি/.test(evName)) return 'rec';
    if (/অঙ্কন/.test(evName)) return 'drw';
    return 'tr';
  }

  function ensureSelection() {
    const secs = SA.Rules.secs(ST.cat);
    if (!secs.includes(ST.sec)) ST.sec = secs[0];
    const list = SA.Rules.eventsFor(ST.cat, ST.sec);
    if (!list.includes(ST.ev)) ST.ev = list[0] || '';
    return list;
  }

  function evKey() {
    return `${ST.cat}|${ST.sec || ''}|${ST.ev}`;
  }

  function getHjHeights() {
    const k = evKey();
    if (!ST.hjHeights[k]) {
      const base = (ST.cat === 'boys' ? (ST.sec === 'C' ? 1.15 : 1.10) : (ST.sec === 'C' ? 1.05 : 1.00));
      ST.hjHeights[k] = [0, 1, 2, 3].map(i => (base + i * 0.05).toFixed(2));
    }
    return ST.hjHeights[k];
  }

  function getScoreRec(aid) {
    const k = evKey();
    ST.scores[k] = ST.scores[k] || {};
    if (!ST.scores[k][aid]) {
      ST.scores[k][aid] = {
        absent: false,
        trTime: '',
        trRankManual: '',
        lj: ['', '', ''],
        hj: {},
        yg: ['', '', '', '', ''],
        gy: [['', ''], ['', ''], ['', ''], ['', '']],
        cu: ['', '', '', '', '']
      };
    }
    return ST.scores[k][aid];
  }

  function eventRoster() {
    const me = SA.Auth.getCurrentUnit();
    const ids = me ? SA.Auth.scopeUnitIds(me) : null;
    const all = (SA.DB.state.athletes || []).filter(a => (!ids || ids.includes(a.unit_id)));
    const list = all
      .filter(a => a.cat === ST.cat && (a.sec || '') === (ST.sec || '') && (a.events || []).includes(ST.ev))
      .sort((x, y) => {
        const nx = parseInt(String(x.chest || '').replace(/\D/g, ''), 10) || 99999;
        const ny = parseInt(String(y.chest || '').replace(/\D/g, ''), 10) || 99999;
        return nx - ny || String(x.name || '').localeCompare(String(y.name || ''));
      });
    const pool = ST.sec === 'A'
      ? ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']
      : ['M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X'];
    return list.map((a, i) => ({
      a,
      blindCode: a.blind_code || pool[i] || `${ST.sec || 'C'}${i + 1}`
    }));
  }

  /* ---------- ১. স্বয়ংক্রিয় র‍্যাঙ্কিং ক্যালকুলেটর (সব ধরনের ইভেন্টের জন্য) ---------- */
  function computeRanking() {
    const ty = evType(ST.ev);
    const roster = eventRoster();
    const entries = [];

    roster.forEach(({ a, blindCode }) => {
      const sc = getScoreRec(a.id);
      if (sc.absent) return;

      if (ty === 'tr') {
        const t = parseFloat(sc.trTime);
        const mRank = parseInt(sc.trRankManual, 10);
        if (!isNaN(mRank) && mRank >= 1 && mRank <= 4) {
          entries.push({ a, blindCode, sortPrimary: mRank, sortTie: isNaN(t) ? 9999 : t, val: !isNaN(t) ? `${t.toFixed(2)}s` : '', forcePos: mRank });
        } else if (!isNaN(t) && t > 0) {
          entries.push({ a, blindCode, sortPrimary: t, sortTie: 0, val: `${t.toFixed(2)}s` });
        }
      } else if (ty === 'lj') {
        const nums = (sc.lj || []).map(v => parseFloat(v)).filter(n => !isNaN(n) && n > 0).sort((x, y) => y - x);
        if (nums.length) {
          entries.push({ a, blindCode, sortPrimary: -nums[0], sortTie: -(nums[1] || 0), val: `${nums[0].toFixed(2)}m` });
        }
      } else if (ty === 'hj') {
        const heights = getHjHeights();
        let bestH = 0, misses = 0;
        heights.forEach(h => {
          const mark = (sc.hj || {})[h] || '';
          if (mark === 'O') bestH = Math.max(bestH, parseFloat(h));
          else if (mark === 'X') misses++;
        });
        if (bestH > 0) {
          entries.push({ a, blindCode, sortPrimary: -bestH, sortTie: misses, val: `${bestH.toFixed(2)}m` });
        }
      } else if (ty === 'yg') {
        const vals = (sc.yg || []).map(v => parseFloat(v)).filter(n => !isNaN(n));
        if (vals.length) {
          const sum = vals.reduce((s, v) => s + v, 0);
          entries.push({ a, blindCode, sortPrimary: -sum, sortTie: 0, val: `${sum.toFixed(1)}/50` });
        }
      } else if (ty === 'gy') {
        const jTots = (sc.gy || []).map(([d, e]) => {
          const dn = parseFloat(d), en = parseFloat(e);
          if (isNaN(dn) && isNaN(en)) return NaN;
          return (isNaN(dn) ? 0 : dn) + (isNaN(en) ? 0 : en);
        }).filter(n => !isNaN(n));
        if (jTots.length) {
          const avg = jTots.reduce((s, v) => s + v, 0) / jTots.length;
          entries.push({ a, blindCode, sortPrimary: -avg, sortTie: 0, val: `${avg.toFixed(2)}/20` });
        }
      } else {
        // rec / drw (৫০ নম্বর)
        const vals = (sc.cu || []).map(v => parseFloat(v)).filter(n => !isNaN(n));
        if (vals.length) {
          const sum = vals.reduce((s, v) => s + v, 0);
          entries.push({ a, blindCode, sortPrimary: -sum, sortTie: 0, val: `${sum.toFixed(1)}/50` });
        }
      }
    });

    entries.sort((x, y) => x.sortPrimary - y.sortPrimary || x.sortTie - y.sortTie);

    // ১ম–৪র্থ র‍্যাঙ্ক (যুগ্ম স্থানসহ)
    const ranked = [];
    let pos = 1;
    for (let i = 0; i < entries.length; i++) {
      const cur = entries[i];
      if (cur.forcePos) {
        ranked.push(Object.assign({}, cur, { pos: cur.forcePos }));
        continue;
      }
      if (i > 0 && (cur.sortPrimary !== entries[i - 1].sortPrimary || cur.sortTie !== entries[i - 1].sortTie)) {
        pos = i + 1;
      }
      if (pos > 4) break;
      ranked.push(Object.assign({}, cur, { pos }));
    }
    const posCounts = {};
    ranked.forEach(r => { posCounts[r.pos] = (posCounts[r.pos] || 0) + 1; });
    ranked.forEach(r => { r.tie = posCounts[r.pos] > 1; });
    return ranked;
  }

  /* ---------- ২. বেল ও টাইমার হেল্পার ---------- */
  function beepTone(freq = 920, dur = 0.25) {
    try {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.22, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + dur + 0.02);
    } catch (_e) {}
  }

  function fmtSw(ms) {
    const sec = Math.floor(ms / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}` : `${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}s`;
  }

  function currentSwMs() {
    return ST.swRunning ? (ST.swElapsed + (performance.now() - ST.swStart)) : ST.swElapsed;
  }

  /* ---------- ৩. মূল পেপারলেস জাজ UI রেন্ডারার ---------- */
  function renderJudgeConsole() {
    const evList = ensureSelection();
    const ty = evType(ST.ev);
    const roster = eventRoster();
    const ranked = computeRanking();
    const isCult = ST.cat === 'cult';
    const isGym = ty === 'gy';
    const isYoga = ty === 'yg';
    const isTrack = ty === 'tr';
    const isLj = ty === 'lj';
    const isHj = ty === 'hj';

    const typeBadge = {
      tr: '🏃 ট্র্যাক (স্টপওয়াচ ও ফিনিশ ট্যাপ)',
      lj: '📏 দীর্ঘ লম্ফন / বল ছোঁড়া (৩ সুযোগ)',
      hj: '🦘 উচ্চ লম্ফন (O / X / -)',
      yg: '🧘 যোগাসন (টাইমার + ৫ আসন / ৫০)',
      gy: '🤸 জিমন্যাস্টিক্স (৯০সে. টাইমার + ৪-জাজ D/E)',
      rec: '🎙️ আবৃত্তি (৫০ নম্বর রুব্রিক)',
      drw: '🎨 অঙ্কন (৫০ নম্বর রুব্রিক)'
    }[ty];

    // ইভেন্ট-ভিত্তিক টপ টুলবার (স্টপওয়াচ / টাইমার / উচ্চতা যোগ / ব্লাইন্ড মোড)
    let toolBox = '';
    if (isTrack) {
      toolBox = `
        <div class="unit-card" style="background:var(--pale);text-align:center">
          <div class="mu" style="font-weight:700">⏱️ ডিজিটাল রেস স্টপওয়াচ — রেস শুরু করে নিচে প্রতিযোগীর «🏁 ফিনিশ» চাপুন</div>
          <div id="jl-sw-disp" style="font:900 34px/1.2 monospace;color:var(--h);margin:4px 0">${fmtSw(currentSwMs())}</div>
          <div class="row-gap" style="justify-content:center">
            <button type="button" class="b p" onclick="SA.JudgeLive.toggleSw()">${ST.swRunning ? '⏸ পজ করুন' : '▶ স্টার্ট রেস'}</button>
            <button type="button" class="b s" onclick="SA.JudgeLive.resetSw()">↺ রিসেট</button>
          </div>
        </div>`;
    } else if (isGym || isYoga) {
      const presets = isGym ? [[90, '৯০ সেকেন্ড (জিমন্যাস্টিক্স)']] : (ST.sec === 'A' ? [[20, '২০সে'], [15, '১৫সে'], [10, '১০সে']] : [[30, '৩০সে'], [20, '২০সে'], [10, '১০সে']]);
      toolBox = `
        <div class="unit-card" style="background:var(--pale);text-align:center">
          <div class="row-between">
            <span class="mu" style="font-weight:700">⏱️ ${isGym ? '৯০ সেকেন্ড ফ্লোর টাইমার (৭০সে. সতর্ক বেল)' : 'যোগাসন হোল্ড টাইমার'}</span>
            ${isGym ? `<button type="button" class="b s p" onclick="SA.JudgeLive.openGymGuide()">📖 ৯টি এলিমেন্টের ছবিসহ গাইড</button>` : ''}
          </div>
          <div id="jl-cd-disp" style="font:900 34px/1.2 monospace;color:var(--h);margin:4px 0">${ST.cdRemain}s</div>
          <div class="row-gap" style="justify-content:center">
            ${presets.map(([sec, lbl]) => `<button type="button" class="b s" onclick="SA.JudgeLive.setCountdown(${sec})">${lbl}</button>`).join('')}
            <button type="button" class="b p s" onclick="SA.JudgeLive.toggleCountdown()">${ST.cdRunning ? '⏸ থামান' : '▶ টাইমার চালু'}</button>
            <button type="button" class="b s" onclick="SA.JudgeLive.resetCountdown()">↺ রিসেট</button>
          </div>
        </div>`;
    } else if (isHj) {
      const hs = getHjHeights();
      toolBox = `
        <div class="unit-card" style="background:var(--pale)">
          <div class="row-between">
            <div><b>🦘 উচ্চতা ধাপ:</b> ${hs.map(h => `<span class="badge info">${h}m</span>`).join(' ')}</div>
            <button type="button" class="b s p" onclick="SA.JudgeLive.addHjHeight()">+ ৫ সেমি উচ্চতা যোগ</button>
          </div>
          <div class="mu" style="margin-top:4px">প্রতিটি উচ্চতায় ট্যাপ করে বদলান: <b>ফাঁকা → O (সফল) → X (ব্যর্থ) → - (বাদ)</b></div>
        </div>`;
    } else if (isCult) {
      toolBox = `
        <div class="unit-card" style="background:var(--pale)">
          <div class="row-between">
            <div>
              <b>🕵️ ব্লাইন্ড জাজিং মোড:</b>
              <span class="mu">${ST.blindMode ? 'চালু আছে — নাম, চেস্ট ও স্কুল গোপন রেখে কেবল গোপন কোড দেখাবে' : 'বন্ধ আছে — নাম ও চেস্ট দেখাবে'}</span>
            </div>
            <button type="button" class="b s${ST.blindMode ? ' on' : ''}" onclick="SA.JudgeLive.toggleBlind()">${ST.blindMode ? '🕵️ ব্লাইন্ড মোড: চালু' : '👁️ ব্লাইন্ড মোড চালু করুন'}</button>
          </div>
        </div>`;
    }

    // প্রতিটি প্রতিযোগীর স্কোরিং কার্ড
    const cards = roster.length ? roster.map(({ a, blindCode }) => {
      const sc = getScoreRec(a.id);
      const u = SA.Auth.getUnit(a.unit_id);
      const sch = (a.origin && a.origin.school) || (u && u.name) || '';
      const rFound = ranked.find(x => String(x.a.id) === String(a.id));
      const hideId = isCult && ST.blindMode;

      let controls = '';
      if (!sc.absent) {
        if (isTrack) {
          controls = `
            <div class="row-gap" style="margin-top:6px">
              <button type="button" class="b s p" onclick="SA.JudgeLive.tapFinish('${SA.esc(a.id)}')">🏁 ফিনিশ ট্যাপ</button>
              <input value="${SA.esc(sc.trTime)}" placeholder="সময় (সে.)" style="width:96px;min-height:34px;margin:0" onchange="SA.JudgeLive.setField('${SA.esc(a.id)}','trTime',this.value)">
              <select style="width:105px;min-height:34px;margin:0" onchange="SA.JudgeLive.setField('${SA.esc(a.id)}','trRankManual',this.value)">
                <option value="">অটো স্থান</option>
                ${[1, 2, 3, 4].map(p => `<option value="${p}"${String(sc.trRankManual) === String(p) ? ' selected' : ''}>${p}ম স্থান</option>`).join('')}
              </select>
            </div>`;
        } else if (isLj) {
          const best = (sc.lj || []).map(v => parseFloat(v)).filter(n => !isNaN(n) && n > 0).sort((x, y) => y - x)[0];
          controls = `
            <div class="grid-4" style="margin-top:6px;gap:6px">
              ${[0, 1, 2].map(i => `
                <div>
                  <label class="mu" style="font-size:11.5px">${i + 1}ম সুযোগ (মি.)</label>
                  <div style="display:flex;gap:3px">
                    <input value="${SA.esc((sc.lj || [])[i] || '')}" placeholder="0.00" style="min-height:34px;margin:0;padding:4px 6px" onchange="SA.JudgeLive.setArr('${SA.esc(a.id)}','lj',${i},this.value)">
                    <button type="button" class="b s d" style="padding:2px 6px" title="ফাউল" onclick="SA.JudgeLive.setArr('${SA.esc(a.id)}','lj',${i},'F')">F</button>
                  </div>
                </div>`).join('')}
              <div class="stat-card" style="padding:6px;text-align:center"><div class="lbl">সর্বোচ্চ</div><b style="color:var(--h)">${best ? best.toFixed(2) + 'm' : '—'}</b></div>
            </div>`;
        } else if (isHj) {
          const hs = getHjHeights();
          controls = `
            <div class="row-gap" style="margin-top:6px">
              ${hs.map(h => {
                const mk = (sc.hj || {})[h] || '';
                const cls = mk === 'O' ? ' on' : mk === 'X' ? ' d' : '';
                return `<button type="button" class="b s${cls}" onclick="SA.JudgeLive.cycleHj('${SA.esc(a.id)}','${h}')">${h}m: <b>${mk || '·'}</b></button>`;
              }).join('')}
            </div>`;
        } else if (isYoga) {
          const w = ST.sec === 'A' ? [20, 20, 15, 10, 10] : [30, 30, 20, 10, 10];
          const tot = (sc.yg || []).map(v => parseFloat(v)).filter(n => !isNaN(n)).reduce((s, v) => s + v, 0);
          controls = `
            <div class="row-gap" style="margin-top:6px">
              ${w.map((sec, i) => `
                <div style="width:76px">
                  <label class="mu" style="font-size:11px">আসন ${i + 1} (${sec}s)</label>
                  <input type="number" min="0" max="10" step="0.5" value="${SA.esc((sc.yg || [])[i] || '')}" placeholder="/10" style="min-height:34px;margin:0;padding:4px" onchange="SA.JudgeLive.setArr('${SA.esc(a.id)}','yg',${i},this.value)">
                </div>`).join('')}
              <div class="stat-card" style="padding:6px 10px;text-align:center"><div class="lbl">মোট/৫০</div><b style="color:var(--h)">${tot.toFixed(1)}</b></div>
            </div>`;
        } else if (isGym) {
          const jTots = (sc.gy || []).map(([d, e]) => {
            const dn = parseFloat(d), en = parseFloat(e);
            return (isNaN(dn) && isNaN(en)) ? NaN : ((isNaN(dn) ? 0 : dn) + (isNaN(en) ? 0 : en));
          });
          const valid = jTots.filter(n => !isNaN(n));
          const avg = valid.length ? (valid.reduce((s, v) => s + v, 0) / valid.length).toFixed(2) : '—';
          const jLabels = ['১ম বিচারক', '২য় বিচারক', '৩য় বিচারক', 'প্রধান বিচারক'];
          controls = `
            <div class="grid-4" style="margin-top:6px;gap:6px">
              ${jLabels.map((jl, j) => `
                <div class="stat-card" style="padding:6px">
                  <div class="lbl">${jl} (${isNaN(jTots[j]) ? '—' : jTots[j].toFixed(2)})</div>
                  <div style="display:flex;gap:4px;margin-top:3px">
                    <input type="number" min="0" max="10" step="0.1" value="${SA.esc(((sc.gy || [])[j] || [])[0] || '')}" placeholder="D" style="min-height:32px;margin:0;padding:3px" onchange="SA.JudgeLive.setGym('${SA.esc(a.id)}',${j},0,this.value)">
                    <input type="number" min="0" max="10" step="0.1" value="${SA.esc(((sc.gy || [])[j] || [])[1] || '')}" placeholder="E" style="min-height:32px;margin:0;padding:3px" onchange="SA.JudgeLive.setGym('${SA.esc(a.id)}',${j},1,this.value)">
                  </div>
                </div>`).join('')}
            </div>
            <div class="mu" style="margin-top:4px">৪-বিচারকের চূড়ান্ত গড়: <b style="color:var(--h);font-size:15px">${avg} / 20</b></div>`;
        } else {
          const rubric = ty === 'rec'
            ? [['উচ্চারণ', 15], ['ছন্দ', 10], ['ভাবপ্রকাশ', 10], ['নির্ভুলতা', 10], ['উপস্থাপনা', 5]]
            : (ST.sec === 'A'
              ? [['রঙের পছন্দ', 15], ['দাগের নির্ভুলতা', 15], ['মসৃণতা', 10], ['পরিচ্ছন্নতা', 10]]
              : [['বিষয়বস্তু', 15], ['অঙ্কন দক্ষতা', 15], ['রঙের ব্যবহার', 10], ['পরিচ্ছন্নতা', 10]]);
          const tot = (sc.cu || []).slice(0, rubric.length).map(v => parseFloat(v)).filter(n => !isNaN(n)).reduce((s, v) => s + v, 0);
          controls = `
            <div class="row-gap" style="margin-top:6px">
              ${rubric.map(([lbl, max], i) => `
                <div style="width:92px">
                  <label class="mu" style="font-size:11px">${lbl} (${max})</label>
                  <input type="number" min="0" max="${max}" step="0.5" value="${SA.esc((sc.cu || [])[i] || '')}" placeholder="/${max}" style="min-height:34px;margin:0;padding:4px" onchange="SA.JudgeLive.setArr('${SA.esc(a.id)}','cu',${i},this.value)">
                </div>`).join('')}
              <div class="stat-card" style="padding:6px 10px;text-align:center"><div class="lbl">মোট/৫০</div><b style="color:var(--h)">${tot.toFixed(1)}</b></div>
            </div>`;
        }
      }

      return `
        <div class="unit-card" style="padding:10px;${sc.absent ? 'opacity:.55' : ''}${rFound ? ';border-color:#22c55e' : ''}">
          <div class="row-between">
            <div class="row-gap">
              ${hideId
                ? `<span class="badge warn" style="font-size:15px;padding:4px 10px">গোপন কোড: ${SA.esc(blindCode)}</span>`
                : `${a.photo_url ? `<img class="ath-avatar" src="${SA.esc(a.photo_url)}" alt="">` : '<div class="ath-avatar-ph">👤</div>'}
                   <div>
                     <b>#${SA.esc(a.chest || '—')} ${SA.esc(a.name)}</b>${a.name_bn ? ` <span class="mu">(${SA.esc(a.name_bn)})</span>` : ''}
                     <div class="mu">${SA.esc(sch)}</div>
                   </div>`}
              ${rFound ? `<span class="badge ok">🏆 ${rFound.pos}ম${rFound.tie ? ' (যুগ্ম)' : ''} (${SA.esc(rFound.val)})</span>` : ''}
            </div>
            <div class="row-gap">
              ${hideId ? '' : `<button type="button" class="b s" onclick="SA.EntryEdit && SA.EntryEdit.openVerifyModal('${SA.esc(a.id)}')" title="ছবি ও ডকুমেন্ট যাচাই">🪪</button>`}
              <button type="button" class="b s${sc.absent ? ' d' : ''}" onclick="SA.JudgeLive.toggleAbsent('${SA.esc(a.id)}')">${sc.absent ? 'অনুপস্থিত (ABS)' : '✓ উপস্থিত'}</button>
            </div>
          </div>
          ${controls}
        </div>`;
    }).join('') : '<p class="mu">এই ইভেন্টে এখনো কোনো প্রতিযোগী নেই।</p>';

    return `
      <div class="row-between">
        <h2 style="margin:0">📱 কাগজবিহীন লাইভ ডিজিটাল জাজিং</h2>
        <div class="row-gap">
          <button type="button" class="b s p" onclick="SA.JudgeLive.scanEventQr()">📷 ইভেন্ট QR</button>
          <button type="button" class="b s" onclick="SA.QR.openScanner('auto')">🪪 চেস্ট ফটো যাচাই</button>
        </div>
      </div>
      <p class="mu">কোনো কাগজের শিট ছাড়াই সরাসরি ফোনে উপস্থিতি, টাইমার, স্কোরিং ও চূড়ান্ত ফলাফল প্রকাশ করুন।</p>

      <div style="margin:8px 0 6px">
        <label class="mu" style="font-weight:700">📅 মাস্টার শিডিউল অনুযায়ী ইভেন্ট বাছুন (১, ২, ৩... সিঙ্কড):</label>
        <select onchange="SA.JudgeLive.selectFromMaster(this.value)">
          ${SA.Rules.allEvents().map(([c, s, e], idx) => {
            const m = SA.Rules.eventScheduleMeta(c, s, e);
            const st = SA.Rules.getEventStatus(c, s, e);
            const stIco = { pending: '⬜', calling: '🟡', running: '🔵', done: '✅' }[st] || '⬜';
            const sel = c === ST.cat && (s || '') === (ST.sec || '') && e === ST.ev;
            return `<option value="${SA.esc(c + '|' + (s || '') + '|' + e)}"${sel ? ' selected' : ''}>${stIco} #${m ? m.seqNo : idx + 1} (${m ? m.displayTime : ''}) • ${SA.esc(SA.Rules.catLabel(c))}${s ? ' ' + SA.esc(SA.Rules.secLabel(c, s, false)) : ''} — ${SA.esc(e)}</option>`;
          }).join('')}
        </select>
      </div>
      <div class="grid-3" style="margin:4px 0 8px">
        <select onchange="SA.JudgeLive.setSel('cat',this.value)">
          ${SA.Rules.getCategories().map(c => `<option value="${SA.esc(c.id)}"${c.id === ST.cat ? ' selected' : ''}>${SA.esc(c.label)}</option>`).join('')}
        </select>
        ${SA.Rules.getCategory(ST.cat).noSec ? `<div class="stat-card" style="padding:8px">${SA.esc(SA.Rules.catLabel(ST.cat))}</div>` : `
          <select onchange="SA.JudgeLive.setSel('sec',this.value)">
            ${SA.Rules.secs(ST.cat).map(s => `<option value="${s}"${s === ST.sec ? ' selected' : ''}>${SA.Rules.secLabel(ST.cat, s)}</option>`).join('')}
          </select>`}
        <select onchange="SA.JudgeLive.setSel('ev',this.value)">
          ${evList.map(e => `<option value="${SA.esc(e)}"${e === ST.ev ? ' selected' : ''}>${SA.esc(e)}</option>`).join('')}
        </select>
      </div>

      <div class="badge info" style="margin-bottom:8px">${typeBadge} • মোট প্রতিযোগী: ${roster.length} জন</div>
      ${toolBox}
      ${cards}

      <!-- লাইভ ১ম–৪র্থ সারসংক্ষেপ ও ১-ক্লিক সাবমিট -->
      <div class="unit-card" style="border-color:var(--ok);margin-top:12px">
        <h3>🏆 স্বয়ংক্রিয় চূড়ান্ত ফলাফল প্রিভিউ (${ranked.length} জন)</h3>
        ${ranked.length ? ranked.map(r => `
          <div style="padding:3px 0">
            <b>${r.pos}ম${r.tie ? ' (যুগ্ম)' : ''}:</b>
            ${isCult && ST.blindMode
              ? `<span class="badge warn">কোড: ${SA.esc(r.blindCode)}</span> (প্রকাশ করলে আসল চেস্ট ও নামে সেভ হবে)`
              : `#${SA.esc(r.a.chest || '-')} <b>${SA.esc(r.a.name)}</b>`}
            ${r.val ? ` — <span class="badge info">${SA.esc(r.val)}</span>` : ''}
          </div>`).join('') : '<p class="mu">ওপরে স্কোর বা ফিনিশ ট্যাপ করলেই এখানে ১ম–৪র্থ স্থান স্বয়ংক্রিয়ভাবে সাজানো দেখাবে।</p>'}

        <div class="row-gap" style="margin-top:10px">
          <button type="button" class="b p" onclick="SA.JudgeLive.publishLiveResult()">🏆 ফলাফল প্রকাশ ও অনলাইন সিঙ্ক করুন</button>
          <button type="button" class="b s" onclick="SA.JudgeLive.exportEventJson()">💾 অফলাইন রেজাল্ট (.json) ডাউনলোড</button>
          <button type="button" class="b s d" onclick="SA.JudgeLive.clearEventScores()">↺ এই ইভেন্ট রিসেট</button>
        </div>
      </div>`;
  }

  SA.JudgeLive = {
    renderJudgeConsole,

    selectFromMaster(keyStr) {
      const parts = String(keyStr || '').split('|');
      if (parts.length < 3) return;
      ST.cat = parts[0];
      ST.sec = parts[1] || '';
      ST.ev = parts.slice(2).join('|');
      ensureSelection();
      this.resetSw(true);
      this.resetCountdown(true);
      SA.Shell.render();
    },

    setSel(k, v) {
      ST[k] = v;
      ensureSelection();
      this.resetSw(true);
      this.resetCountdown(true);
      SA.Shell.render();
    },
    toggleBlind() { ST.blindMode = !ST.blindMode; SA.Shell.render(); },
    toggleAbsent(aid) {
      const sc = getScoreRec(aid);
      sc.absent = !sc.absent;
      persistScores();
      SA.Shell.render();
    },
    setField(aid, field, val) {
      const sc = getScoreRec(aid);
      sc[field] = String(val || '').trim();
      persistScores();
      SA.Shell.render();
    },
    setArr(aid, key, idx, val) {
      const sc = getScoreRec(aid);
      sc[key] = sc[key] || [];
      sc[key][idx] = String(val || '').trim();
      persistScores();
      SA.Shell.render();
    },
    setGym(aid, jIdx, deIdx, val) {
      const sc = getScoreRec(aid);
      sc.gy = sc.gy || [['', ''], ['', ''], ['', ''], ['', '']];
      sc.gy[jIdx] = sc.gy[jIdx] || ['', ''];
      sc.gy[jIdx][deIdx] = String(val || '').trim();
      persistScores();
      SA.Shell.render();
    },
    cycleHj(aid, h) {
      const sc = getScoreRec(aid);
      sc.hj = sc.hj || {};
      const order = ['', 'O', 'X', '-'];
      const nxt = order[(order.indexOf(sc.hj[h] || '') + 1) % order.length];
      sc.hj[h] = nxt;
      persistScores();
      SA.Shell.render();
    },
    addHjHeight() {
      const hs = getHjHeights();
      const last = parseFloat(hs[hs.length - 1] || '1.10');
      hs.push((last + 0.05).toFixed(2));
      SA.Shell.render();
    },

    /* স্টপওয়াচ কন্ট্রোল */
    toggleSw() {
      if (ST.swRunning) {
        ST.swElapsed += performance.now() - ST.swStart;
        ST.swRunning = false;
        if (ST.swTimerId) { clearInterval(ST.swTimerId); ST.swTimerId = null; }
      } else {
        beepTone(1046, 0.2);
        ST.swStart = performance.now();
        ST.swRunning = true;
        ST.swTimerId = setInterval(() => {
          const el = $('jl-sw-disp');
          if (el) el.textContent = fmtSw(currentSwMs());
        }, 50);
      }
      SA.Shell.render();
    },
    resetSw(silent) {
      ST.swRunning = false;
      ST.swElapsed = 0;
      if (ST.swTimerId) { clearInterval(ST.swTimerId); ST.swTimerId = null; }
      if (!silent) SA.Shell.render();
    },
    tapFinish(aid) {
      const ms = currentSwMs();
      if (ms <= 0) return SA.toast('আগে «▶ স্টার্ট রেস» চাপুন!');
      const sc = getScoreRec(aid);
      sc.trTime = (ms / 1000).toFixed(2);
      beepTone(1320, 0.1);
      persistScores();
      SA.Shell.render();
    },

    /* কাউন্টডাউন টাইমার (জিমন্যাস্টিক্স ৯০সে. ও যোগাসন) */
    setCountdown(sec) {
      this.resetCountdown(true);
      ST.cdTotal = sec;
      ST.cdRemain = sec;
      SA.Shell.render();
    },
    toggleCountdown() {
      if (ST.cdRunning) {
        ST.cdRunning = false;
        if (ST.cdTimerId) { clearInterval(ST.cdTimerId); ST.cdTimerId = null; }
      } else {
        if (ST.cdRemain <= 0) ST.cdRemain = ST.cdTotal;
        beepTone(880, 0.2);
        ST.cdRunning = true;
        ST.cdWarned = false;
        ST.cdTimerId = setInterval(() => {
          ST.cdRemain = Math.max(0, ST.cdRemain - 1);
          const el = $('jl-cd-disp');
          if (el) el.textContent = ST.cdRemain + 's';
          // জিমন্যাস্টিক্সে ৭০ সেকেন্ড হলে (অর্থাৎ ২০ সেকেন্ড বাকি) সতর্ক বেল
          if (ST.cdTotal === 90 && ST.cdRemain === 20 && !ST.cdWarned) {
            ST.cdWarned = true;
            beepTone(1174, 0.35);
            SA.toast('🔔 ৭০ সেকেন্ড পূর্ণ — আর ২০ সেকেন্ড বাকি!');
          }
          if (ST.cdRemain <= 0) {
            clearInterval(ST.cdTimerId); ST.cdTimerId = null; ST.cdRunning = false;
            beepTone(660, 0.6);
            SA.toast('🔔 সময় সমাপ্ত!');
            SA.Shell.render();
          }
        }, 1000);
      }
      SA.Shell.render();
    },
    resetCountdown(silent) {
      ST.cdRunning = false;
      ST.cdRemain = ST.cdTotal;
      ST.cdWarned = false;
      if (ST.cdTimerId) { clearInterval(ST.cdTimerId); ST.cdTimerId = null; }
      if (!silent) SA.Shell.render();
    },

    openGymGuide() {
      const items = GYM_GUIDE_ITEMS[ST.cat === 'girls' ? 'girls' : 'boys'] || GYM_GUIDE_ITEMS.boys;
      const mb = $('mb');
      mb.className = 'wide';
      mb.innerHTML = `
        <div class="row-between" style="margin-bottom:8px">
          <h2 style="margin:0">🤸 জিমন্যাস্টিক্স ৯টি এলিমেন্ট গাইড (${ST.cat === 'girls' ? 'বালিকা' : 'বালক'})</h2>
          <button type="button" class="b s d" onclick="document.getElementById('md').style.display='none'">✕</button>
        </div>
        <div class="tw">
          <table>
            <tr><th>#</th><th>এলিমেন্ট</th><th>Pts</th><th>ছবি</th></tr>
            ${items.map(([n, t, p, img]) => `<tr><td><b>${n}</b></td><td style="font-size:12.5px">${t}</td><td><b>${p}</b></td><td><img src="${img}" style="height:44px;max-width:140px;object-fit:contain;background:#fff;padding:2px;border-radius:4px"></td></tr>`).join('')}
          </table>
        </div>`;
      $('md').style.display = 'flex';
    },

    scanEventQr() {
      SA.QR.openScanner('event', parsed => {
        if (parsed.type === 'event') {
          ST.cat = parsed.cat; ST.sec = parsed.sec || ''; ST.ev = parsed.ev;
          SA.toast(`ইভেন্ট লোড হয়েছে: ${parsed.ev}`);
          SA.Shell.render();
        } else {
          SA.toast('ইভেন্ট শিটের QR স্ক্যান করুন।');
        }
      });
    },

    buildResultObject() {
      const ranked = computeRanking();
      if (!ranked.length) return null;
      const me = SA.Auth.getCurrentUnit() || (SA.DB.state.units || []).find(u => u.role === 'owner') || { id: 'judge', name: 'Field Judge' };
      const winners = ranked.map(r => {
        const u = SA.Auth.getUnit(r.a.unit_id);
        return {
          pos: r.pos,
          chest: r.a.chest || '',
          name: r.a.name,
          name_bn: r.a.name_bn || '',
          school: (r.a.origin && r.a.origin.school) || (u && u.name) || '',
          unit_name: (u && u.name) || me.name,
          pid: r.a.id,
          val: r.val || '',
          tie: !!r.tie
        };
      });
      return {
        id: `${me.id}|${ST.cat}|${ST.sec}|${ST.ev}`,
        event_id: SA.DB.state.eventId || 1,
        unit_id: me.id,
        unit_name: me.name,
        cat: ST.cat,
        sec: ST.sec || '',
        ev: ST.ev,
        winners,
        judge_scores: ST.scores[evKey()] || {},
        published_by: SA.Auth.session ? SA.Auth.session.name : 'Live Mobile Judge',
        ts: Date.now()
      };
    },

    async publishLiveResult() {
      const row = this.buildResultObject();
      if (!row) return SA.toast('অন্তত একজন প্রতিযোগীর স্কোর বা ফিনিশ সময় বসান।');
      if (!confirm(`${SA.Rules.catLabel(row.cat)} ${SA.Rules.secLabel(row.cat, row.sec, false)} — ${row.ev}-এর ফলাফল অনলাইনে প্রকাশ করবেন?`)) return;
      await SA.DB.upsert('sa_results', row);
      await SA.DB.logAudit(SA.Auth.session || { id: 'judge', name: 'Mobile Judge', role: 'judge' }, 'live_judge_publish', 'sa_results', row.id, { ev: row.ev, winners: row.winners.length });
      SA.modal('🏆 ফলাফল প্রকাশিত ও সিঙ্ক হয়েছে ✔', `
        <p><b>${SA.Rules.catLabel(row.cat)} ${SA.Rules.secLabel(row.cat, row.sec, false)} — ${SA.esc(row.ev)}</b></p>
        ${row.winners.map(w => `<div><b>${w.pos}ম${w.tie ? ' (যুগ্ম)' : ''}:</b> #${SA.esc(w.chest)} ${SA.esc(w.name)} (${SA.esc(w.val || '—')})</div>`).join('')}
        <p class="mu" style="margin-top:8px">অ্যাডমিন ড্যাশবোর্ড ও লাইভ স্কোরবোর্ডে ফলাফল সাথে সাথে যুক্ত হয়ে গেছে।</p>`);
      SA.Shell.render();
    },

    exportEventJson() {
      const row = this.buildResultObject();
      if (!row) return SA.toast('এক্সপোর্ট করার মতো স্কোর নেই।');
      const blob = new Blob([JSON.stringify({ app: 'Sports Arena v2.0 Judge', results: [row] }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `judge-${SA.slug(row.cat + '-' + row.sec + '-' + row.ev)}.json`;
      a.click();
      SA.toast('অফলাইন জাজ ফলাফল JSON ডাউনলোড হয়েছে ✔');
    },

    syncFromCallingRoom(cat, sec, evName, attMap) {
      ST.cat = cat;
      ST.sec = sec || '';
      ST.ev = evName;
      ensureSelection();
      const roster = eventRoster();
      roster.forEach(({ a }) => {
        const sc = getScoreRec(a.id);
        sc.absent = (attMap && attMap[a.id] === 'P') ? false : true;
      });
      persistScores();
    },

    clearEventScores() {
      if (!confirm('এই ইভেন্টের সমস্ত ডিজিটাল স্কোর মুছে নতুন করে শুরু করবেন?')) return;
      delete ST.scores[evKey()];
      persistScores();
      this.resetSw(true);
      this.resetCountdown(true);
      SA.Shell.render();
    }
  };

  /* ============================================================================
     SA.CallingFlow — জোন-ভিত্তিক লাইভ ইভেন্ট ফ্লো + ইভেন্ট-লক র‍্যাপিড কলিং স্ক্যানার
     ============================================================================ */
  const CF = {
    zone: 'track',
    lockedCat: '',
    lockedSec: '',
    lockedEv: '',
    lastMsg: null // { tone, text }
  };

  function cfScopedAthletes() {
    const me = SA.Auth.getCurrentUnit();
    const ids = me ? SA.Auth.scopeUnitIds(me) : null;
    return (SA.DB.state.athletes || []).filter(a => !ids || ids.includes(a.unit_id));
  }

  function cfRoster(cat, sec, evName) {
    return cfScopedAthletes()
      .filter(a => a.cat === cat && (a.sec || '') === (sec || '') && (a.events || []).includes(evName))
      .sort((x, y) => {
        const nx = parseInt(String(x.chest || '').replace(/\D/g, ''), 10) || 99999;
        const ny = parseInt(String(y.chest || '').replace(/\D/g, ''), 10) || 99999;
        return nx - ny || String(x.name || '').localeCompare(String(y.name || ''));
      });
  }

  SA.CallingFlow = {
    setZone(z) { CF.zone = z; SA.Shell.render(); },

    lockEvent(cat, sec, evName) {
      CF.lockedCat = cat;
      CF.lockedSec = sec || '';
      CF.lockedEv = evName;
      CF.zone = SA.Rules.zoneOf(cat, evName);
      CF.lastMsg = { tone: 'info', text: `🔒 কলিং ইভেন্ট লক করা হয়েছে: ${SA.Rules.catLabel(cat)} ${SA.Rules.secLabel(cat, sec)} — ${evName}` };
      this.setStatus(cat, sec, evName, 'calling', true);
      SA.Shell.render();
    },

    unlockEvent() {
      CF.lockedCat = ''; CF.lockedSec = ''; CF.lockedEv = '';
      CF.lastMsg = null;
      SA.Shell.render();
    },

    lockAndOpen(cat, sec, evName, openRapid) {
      this.lockEvent(cat, sec, evName);
      if (SA.Auth.isAdminSession()) {
        SA.Print.setFieldSub('flow');
        SA.Shell.setTab('field');
      }
      if (openRapid) setTimeout(() => this.openRapidChestScanner(), 150);
    },

    async setStatus(cat, sec, evName, status, silent) {
      const ev = SA.DB.getActiveEvent();
      if (!ev) return;
      ev.config = ev.config || {};
      ev.config.eventFlow = ev.config.eventFlow || {};
      const k = `${cat}|${sec || ''}|${evName}`;
      ev.config.eventFlow[k] = status;
      await SA.DB.upsert('sa_events', ev);
      if (!silent) {
        const stBn = { pending: '⬜ বাকি', calling: '🟡 কলিং চলছে', running: '🔵 মাঠে চলছে', done: '✅ সম্পন্ন' }[status] || status;
        SA.toast(`${evName}: ${stBn}`);
        SA.Shell.render();
      }
    },

    async toggleAttendance(cat, sec, evName, athleteId, forceVal) {
      const ev = SA.DB.getActiveEvent();
      if (!ev) return;
      ev.config = ev.config || {};
      ev.config.attendance = ev.config.attendance || {};
      const k = `${cat}|${sec || ''}|${evName}`;
      ev.config.attendance[k] = ev.config.attendance[k] || {};
      const cur = ev.config.attendance[k][athleteId] || '';
      const next = forceVal !== undefined ? forceVal : (cur === 'P' ? '' : 'P');
      if (next) ev.config.attendance[k][athleteId] = next;
      else delete ev.config.attendance[k][athleteId];
      await SA.DB.upsert('sa_events', ev);
      SA.Shell.render();
    },

    /* লক করা ইভেন্টে চেস্ট কার্ড স্ক্যান / ম্যানুয়াল ইনপুট হ্যান্ডলার (ডাবল-ইভেন্ট ও ভুল লাইন প্রোটেকশন!) */
    handleLockedChestScan(parsed) {
      if (!CF.lockedEv) return { tone: 'err', msg: 'আগে একটি ইভেন্ট লক করুন!' };
      if (parsed.type === 'event') {
        this.lockEvent(parsed.cat, parsed.sec, parsed.ev);
        return { tone: 'info', msg: `🔄 নতুন ইভেন্ট লক হয়েছে: ${SA.Rules.catLabel(parsed.cat)} ${SA.Rules.secLabel(parsed.cat, parsed.sec)} — ${parsed.ev}` };
      }
      const list = cfScopedAthletes();
      let a = null;
      if (parsed.id) a = list.find(x => String(x.id) === String(parsed.id));
      if (!a && parsed.chest) {
        const ch = String(parsed.chest).toUpperCase();
        a = list.find(x => String(x.chest || '').toUpperCase() === ch);
      }
      if (!a) {
        CF.lastMsg = { tone: 'err', text: `❌ পাওয়া যায়নি: "${parsed.raw || ''}" চেস্ট নম্বরের কোনো প্রতিযোগী নেই।` };
        SA.Shell.render();
        return { tone: 'err', msg: CF.lastMsg.text };
      }

      const inThisEvent = (a.cat === CF.lockedCat) && ((a.sec || '') === (CF.lockedSec || '')) && (a.events || []).includes(CF.lockedEv);
      if (!inThisEvent) {
        const theirEvs = `${SA.Rules.catLabel(a.cat)} ${SA.Rules.secLabel(a.cat, a.sec)} — ${(a.events || []).join(', ')}`;
        CF.lastMsg = { tone: 'err', text: `⚠️ ভুল লাইন! #${a.chest || '-'} ${a.name} এই ইভেন্টে (${CF.lockedEv}) নেই। এর ইভেন্ট: ${theirEvs}` };
        SA.Shell.render();
        return { tone: 'err', msg: CF.lastMsg.text };
      }

      const attMap = SA.Rules.getAttendanceMap(CF.lockedCat, CF.lockedSec, CF.lockedEv);
      if (attMap[a.id] === 'P') {
        CF.lastMsg = { tone: 'warn', text: `🔁 #${a.chest} ${a.name} ইতিমধ্যেই ${CF.lockedEv}-এ উপস্থিত হয়েছে!` };
        SA.Shell.render();
        return { tone: 'warn', msg: CF.lastMsg.text };
      }

      // কেবল লক করা ইভেন্টেই উপস্থিতি মার্ক (২য় ইভেন্ট স্পর্শ করা হবে না!)
      this.toggleAttendance(CF.lockedCat, CF.lockedSec, CF.lockedEv, a.id, 'P');
      const otherEvs = (a.events || []).filter(e => e !== CF.lockedEv);
      const otherNote = otherEvs.length ? `  |  ℹ️ ২য় ইভেন্ট: ${otherEvs.join(', ')} (বাকি)` : '';
      CF.lastMsg = { tone: 'ok', text: `✅ #${a.chest} ${a.name} — ${CF.lockedEv}-এ উপস্থিত ✔${otherNote}` };
      SA.Shell.render();
      return { tone: 'ok', msg: CF.lastMsg.text };
    },

    scanEventToLock() {
      SA.QR.openScanner('event', parsed => {
        if (parsed.type === 'event') {
          this.lockEvent(parsed.cat, parsed.sec, parsed.ev);
          SA.toast(`🔒 লকড: ${parsed.ev}`);
        } else {
          SA.toast('জোন QR কন্ট্রোল কার্ড বা ইভেন্ট শিটের QR স্ক্যান করুন।');
        }
      }, { title: '🎯 ইভেন্ট QR স্ক্যান (কলিং লক)' });
    },

    openRapidChestScanner() {
      if (!CF.lockedEv) return SA.toast('প্রথমে নিচে থেকে একটি ইভেন্ট লক করুন।');
      const titleLbl = `${SA.Rules.catLabel(CF.lockedCat)} ${SA.Rules.secLabel(CF.lockedCat, CF.lockedSec)} — ${CF.lockedEv}`;
      SA.QR.openScanner('chest', parsed => this.handleLockedChestScan(parsed), {
        continuous: true,
        centerCrop: true,
        title: '📞 র‍্যাপিড চেস্ট কার্ড স্ক্যানার',
        subtitle: `🔒 সক্রিয় ইভেন্ট: ${titleLbl} (শুধু এই ইভেন্টেই উপস্থিতি বসবে)`
      });
    },

    manualChestCheckIn() {
      const el = $('cf-manual-ch');
      const v = (el ? el.value : '').trim();
      if (!v) return;
      el.value = '';
      this.handleLockedChestScan(SA.QR.parsePayload(v));
    },

    async sendLockedToField() {
      if (!CF.lockedEv) return;
      const attMap = SA.Rules.getAttendanceMap(CF.lockedCat, CF.lockedSec, CF.lockedEv);
      const roster = cfRoster(CF.lockedCat, CF.lockedSec, CF.lockedEv);
      const presentCnt = roster.filter(a => attMap[a.id] === 'P').length;
      if (!presentCnt && !confirm('এখনো কারও উপস্থিতি দেওয়া হয়নি। তবুও কি মাঠে পাঠাবেন?')) return;

      await this.setStatus(CF.lockedCat, CF.lockedSec, CF.lockedEv, 'running', true);
      if (SA.JudgeLive && SA.JudgeLive.syncFromCallingRoom) {
        SA.JudgeLive.syncFromCallingRoom(CF.lockedCat, CF.lockedSec, CF.lockedEv, attMap);
      }
      CF.lastMsg = { tone: 'ok', text: `🚀 মাঠে পাঠানো হয়েছে! উপস্থিত: ${presentCnt} জন • অনুপস্থিত (ABS): ${roster.length - presentCnt} জন। বিচারকের লাইভ কনসোলে সিঙ্ক হয়েছে ✔` };
      SA.toast(`🚀 ${CF.lockedEv} মাঠে পাঠানো হয়েছে (${presentCnt}/${roster.length} জন উপস্থিত) ✔`);
      SA.Shell.render();
    },

    openLockedInJudge() {
      if (!CF.lockedEv) return;
      const attMap = SA.Rules.getAttendanceMap(CF.lockedCat, CF.lockedSec, CF.lockedEv);
      if (SA.JudgeLive && SA.JudgeLive.syncFromCallingRoom) {
        SA.JudgeLive.syncFromCallingRoom(CF.lockedCat, CF.lockedSec, CF.lockedEv, attMap);
      }
      SA.Print.setFieldSub('livejudge');
    },

    goToNextEventInZone() {
      const allEv = SA.Rules.allEvents().filter(([c, , e]) => SA.Rules.zoneOf(c, e) === CF.zone);
      const next = allEv.find(([c, s, e]) => SA.Rules.getEventStatus(c, s, e) === 'pending');
      if (!next) return SA.toast('এই জোনে আর কোনো বাকি (Pending) ইভেন্ট নেই ✔');
      this.lockEvent(next[0], next[1], next[2]);
      SA.toast(`⏭️ পরবর্তী ইভেন্ট লকড: ${next[2]}`);
    },

    renderCallingFlowUI() {
      const zones = SA.EVENTS.ZONES || [];
      const allEv = SA.Rules.allEvents();
      const zoneEvs = allEv.filter(([c, , e]) => SA.Rules.zoneOf(c, e) === CF.zone);
      const nextPending = zoneEvs.find(([c, s, e]) => SA.Rules.getEventStatus(c, s, e) === 'pending');

      const lockedRoster = CF.lockedEv ? cfRoster(CF.lockedCat, CF.lockedSec, CF.lockedEv) : [];
      const lockedAtt = CF.lockedEv ? SA.Rules.getAttendanceMap(CF.lockedCat, CF.lockedSec, CF.lockedEv) : {};
      const presentCnt = lockedRoster.filter(a => lockedAtt[a.id] === 'P').length;

      return `
        <!-- ১. ইভেন্ট-লক কলিং রুম ও র‍্যাপিড চেস্ট কার্ড স্ক্যানার -->
        <div class="unit-card" style="border:2px solid ${CF.lockedEv ? '#16a34a' : 'var(--acc)'}">
          <div class="row-between">
            <h3 style="margin:0">📞 কলিং রুম: ইভেন্ট-লক ও র‍্যাপিড চেস্ট স্ক্যানার</h3>
            <div class="row-gap">
              <button type="button" class="b s p" onclick="SA.CallingFlow.scanEventToLock()">🎯 ইভেন্ট QR স্ক্যান করে লক</button>
              ${CF.lockedEv ? `<button type="button" class="b s" onclick="SA.CallingFlow.unlockEvent()">🔓 আনলক</button>` : ''}
            </div>
          </div>

          ${CF.lockedEv ? `
            <div class="alert-box ok" style="margin:8px 0">
              🔒 <b>সক্রিয় কলিং ইভেন্ট:</b> ${SA.esc(SA.Rules.catLabel(CF.lockedCat))} ${SA.esc(SA.Rules.secLabel(CF.lockedCat, CF.lockedSec))} — <b>${SA.esc(CF.lockedEv)}</b>
              <span class="badge ok" style="margin-left:6px">উপস্থিত: ${presentCnt} / ${lockedRoster.length} জন</span>
            </div>
            ${CF.lastMsg ? `<div class="alert-box ${CF.lastMsg.tone === 'err' ? 'err' : CF.lastMsg.tone === 'ok' ? 'ok' : ''}" style="margin:6px 0">${SA.esc(CF.lastMsg.text)}</div>` : ''}

            <div class="row-gap" style="margin:8px 0">
              <button type="button" class="b p" onclick="SA.CallingFlow.openRapidChestScanner()">📷 র‍্যাপিড চেস্ট স্ক্যানার চালু (একটানা)</button>
              <input id="cf-manual-ch" placeholder="চেস্ট নং লিখে এন্টার (যেমন: 201)" style="width:205px;min-height:38px;margin:0" onkeydown="if(event.key==='Enter')SA.CallingFlow.manualChestCheckIn()">
              <button type="button" class="b s" onclick="SA.CallingFlow.manualChestCheckIn()">✔ উপস্থিতি</button>
              <button type="button" class="b s" style="background:#dcfce7;border-color:#16a34a;color:#14532d" onclick="SA.CallingFlow.sendLockedToField()">🚀 মাঠে পাঠান (${presentCnt} জন)</button>
              <button type="button" class="b s" onclick="SA.CallingFlow.openLockedInJudge()">📱 লাইভ জাজে খুলুন</button>
              <button type="button" class="b s" onclick="SA.CallingFlow.goToNextEventInZone()">⏭️ পরের ইভেন্ট</button>
            </div>

            ${lockedRoster.length ? `
              <div class="tw" style="margin-top:8px">
                <table>
                  <tr><th>চেস্ট</th><th>প্রতিযোগী ও স্কুল</th><th>অন্য ইভেন্ট (ডাবল-ইভেন্ট চেক)</th><th>উপস্থিতি</th></tr>
                  ${lockedRoster.map(a => {
                    const isP = lockedAtt[a.id] === 'P';
                    const otherEvs = (a.events || []).filter(e => e !== CF.lockedEv);
                    const u = SA.Auth.getUnit(a.unit_id);
                    const sch = (a.origin && a.origin.school) || (u && u.name) || '';
                    return `
                      <tr style="${isP ? 'background:rgba(22,163,74,.10)' : ''}">
                        <td><b style="font-size:15px">#${SA.esc(a.chest || '—')}</b></td>
                        <td><b>${SA.esc(a.name)}</b>${a.name_bn ? ' (' + SA.esc(a.name_bn) + ')' : ''}<br><span class="mu">${SA.esc(sch)}</span></td>
                        <td>${otherEvs.length ? `<span class="badge info">২য়: ${SA.esc(otherEvs.join(', '))}</span>` : '<span class="mu">—</span>'}</td>
                        <td>
                          <button type="button" class="b s${isP ? ' on' : ''}" onclick="SA.CallingFlow.toggleAttendance('${SA.esc(CF.lockedCat)}','${SA.esc(CF.lockedSec)}','${SA.esc(CF.lockedEv)}','${SA.esc(a.id)}')">${isP ? '✅ উপস্থিত' : '⬜ বাকি'}</button>
                        </td>
                      </tr>`;
                  }).join('')}
                </table>
              </div>` : '<p class="mu">এই ইভেন্টে এখনো কোনো প্রতিযোগী নেই।</p>'}
          ` : `
            <p class="mu" style="margin:6px 0 0">কোনো ইভেন্ট লক করা নেই। ২-ইভেন্টের প্রতিযোগীর উপস্থিতি নির্ভুল রাখতে ওপরের <b>«🎯 ইভেন্ট QR স্ক্যান করে লক»</b> চাপুন অথবা নিচের জোন তালিকা থেকে যেকোনো ইভেন্টের <b>«📞 লক»</b> বাটনে ট্যাপ করুন।</p>
          `}
        </div>

        <!-- ২. জোন-ভিত্তিক লাইভ ইভেন্ট ফ্লো (কোনটার পর কোনটা) -->
        <div class="unit-card">
          <div class="row-between">
            <h3 style="margin:0">🚦 জোন-ভিত্তিক লাইভ ইভেন্ট ফ্লো (কোনটার পর কোনটা ডাকবেন)</h3>
            ${nextPending ? `<button type="button" class="b s p" onclick="SA.CallingFlow.lockEvent('${SA.esc(nextPending[0])}','${SA.esc(nextPending[1])}','${SA.esc(nextPending[2])}')">⏭️ পরবর্তী ডাক: ${SA.esc(SA.Rules.catLabel(nextPending[0]))} ${SA.esc(SA.Rules.secLabel(nextPending[0], nextPending[1], false))} — ${SA.esc(nextPending[2])}</button>` : '<span class="badge ok">✅ এই জোনের সব ইভেন্ট সম্পন্ন!</span>'}
          </div>
          <div class="chip-row" style="margin:8px 0">
            ${zones.map(z => {
              const cnt = allEv.filter(([c, , e]) => SA.Rules.zoneOf(c, e) === z.id).length;
              const doneCnt = allEv.filter(([c, s, e]) => SA.Rules.zoneOf(c, e) === z.id && SA.Rules.getEventStatus(c, s, e) === 'done').length;
              return `<button type="button" class="b s${CF.zone === z.id ? ' on' : ''}" onclick="SA.CallingFlow.setZone('${z.id}')">${z.icon} ${SA.esc(z.label)} (${doneCnt}/${cnt})</button>`;
            }).join('')}
          </div>

          ${zoneEvs.length ? `
            <div class="tw">
              <table>
                <tr><th>#</th><th>ইভেন্ট ও বিভাগ</th><th>উপস্থিতি</th><th>অবস্থা</th><th>দ্রুত অ্যাকশন</th></tr>
                ${zoneEvs.map(([c, s, e], idx) => {
                  const st = SA.Rules.getEventStatus(c, s, e);
                  const isNext = nextPending && nextPending[0] === c && nextPending[1] === s && nextPending[2] === e;
                  const isLocked = CF.lockedCat === c && CF.lockedSec === (s || '') && CF.lockedEv === e;
                  const ros = cfRoster(c, s, e);
                  const att = SA.Rules.getAttendanceMap(c, s, e);
                  const pCnt = ros.filter(a => att[a.id] === 'P').length;
                  const badgeCls = { pending: '', calling: 'warn', running: 'info', done: 'ok' }[st] || '';
                  const stTxt = { pending: '⬜ বাকি', calling: '🟡 কলিং', running: '🔵 চলছে', done: '✅ শেষ' }[st] || '⬜ বাকি';
                  return `
                    <tr style="${isLocked ? 'background:rgba(22,163,74,.14)' : isNext ? 'background:rgba(245,158,11,.10)' : ''}">
                      <td><b>#${(SA.Rules.eventScheduleMeta(c, s, e) || { seqNo: idx + 1 }).seqNo}</b></td>
                      <td>
                        <b>${SA.esc(SA.Rules.catLabel(c))}${s ? ' ' + SA.esc(SA.Rules.secLabel(c, s)) : ''} — ${SA.esc(e)}</b>
                        ${isNext ? ' <span class="badge warn">⏭️ পরের ডাক</span>' : ''}
                        ${isLocked ? ' <span class="badge ok">🔒 লকড</span>' : ''}
                      </td>
                      <td style="text-align:center"><b>${pCnt}/${ros.length}</b></td>
                      <td><span class="badge ${badgeCls}">${stTxt}</span></td>
                      <td style="white-space:nowrap">
                        <button type="button" class="b s p" onclick="SA.CallingFlow.lockEvent('${SA.esc(c)}','${SA.esc(s || '')}','${SA.esc(e)}')">📞 লক</button>
                        <button type="button" class="b s" title="কলিং শুরু" onclick="SA.CallingFlow.setStatus('${SA.esc(c)}','${SA.esc(s || '')}','${SA.esc(e)}','calling')">🟡</button>
                        <button type="button" class="b s" title="মাঠে চলছে" onclick="SA.CallingFlow.setStatus('${SA.esc(c)}','${SA.esc(s || '')}','${SA.esc(e)}','running')">🔵</button>
                        <button type="button" class="b s" title="সম্পন্ন" onclick="SA.CallingFlow.setStatus('${SA.esc(c)}','${SA.esc(s || '')}','${SA.esc(e)}','done')">✅</button>
                      </td>
                    </tr>`;
                }).join('')}
              </table>
            </div>` : '<p class="mu">এই জোনে কোনো ইভেন্ট নেই।</p>'}
        </div>`;
    }
  };
})(window);


/* === NA Graphic Patch: Live Full-Screen Competitor List & Results + Home Lock Removal === */
(function(){
  function stripHomeLock(){
    ['homeLock','home-lock','biometricLock','biometric-lock','appLockOverlay','lockScreen','screenLock'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });
    document.querySelectorAll('[data-home-lock="true"], .home-lock-overlay, .biometric-lock-modal').forEach(el => el.remove());
  }

  function collectEventsAndEntries(){
    const state = window.state || window.appState || window.SA_STATE || {};
    const entries = Array.isArray(state.entries) ? state.entries
      : Array.isArray(window.entries) ? window.entries
      : [];
    const results = Array.isArray(state.results) ? state.results
      : Array.isArray(window.results) ? window.results
      : [];
    const events = Array.isArray(state.events) ? state.events
      : Array.isArray(window.events) ? window.events
      : [];
    return { entries, results, events };
  }

  function renderLiveFullScreenPanel(container){
    if (!container || container.dataset.naLiveEnhanced === '1') return;
    container.dataset.naLiveEnhanced = '1';

    const panel = document.createElement('div');
    panel.id = 'na-live-fs-panel';
    panel.style.cssText = 'margin:12px 0;padding:14px;border-radius:14px;background:rgba(255,255,255,0.94);color:#1A1033;border:1px solid #D4C5F2;box-shadow:0 8px 24px rgba(76,29,149,0.12);';
    panel.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:10px;">
        <strong style="font-size:15px;color:#4C1D95;">লাইভ ডিসপ্লে — প্রতিযোগীদের তালিকা ও ফলাফল</strong>
        <div style="display:flex;gap:6px;">
          <button type="button" id="na-live-tab-list" style="padding:6px 12px;border-radius:8px;border:0;background:#4C1D95;color:#fff;cursor:pointer;font-weight:700;">প্রতিযোগীদের তালিকা</button>
          <button type="button" id="na-live-tab-res" style="padding:6px 12px;border-radius:8px;border:1px solid #4C1D95;background:#fff;color:#4C1D95;cursor:pointer;font-weight:700;">ফলাফল</button>
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <select id="na-live-group" style="padding:6px 10px;border-radius:8px;border:1px solid #C4B5FD;"><option value="">সব বিভাগ</option></select>
        <select id="na-live-event" style="padding:6px 10px;border-radius:8px;border:1px solid #C4B5FD;"><option value="">সব ইভেন্ট</option></select>
      </div>
      <div id="na-live-body" style="overflow-x:auto;"></div>
    `;
    container.prepend(panel);

    const { entries, results } = collectEventsAndEntries();
    const grpSel = panel.querySelector('#na-live-group');
    const evtSel = panel.querySelector('#na-live-event');
    const body = panel.querySelector('#na-live-body');
    const btnList = panel.querySelector('#na-live-tab-list');
    const btnRes = panel.querySelector('#na-live-tab-res');
    let mode = 'list';

    const groups = [...new Set(entries.map(e => e.group || e.category || e.division || '').filter(Boolean))];
    groups.forEach(g => { const o = document.createElement('option'); o.value = g; o.textContent = g; grpSel.appendChild(o); });

    function refreshEvents(){
      const g = grpSel.value;
      const evts = [...new Set(entries.filter(e => !g || (e.group||e.category||e.division) === g).map(e => e.event || e.eventName || '').filter(Boolean))];
      evtSel.innerHTML = '<option value="">সব ইভেন্ট</option>';
      evts.forEach(ev => { const o = document.createElement('option'); o.value = ev; o.textContent = ev; evtSel.appendChild(o); });
    }

    function render(){
      const g = grpSel.value;
      const ev = evtSel.value;
      if (mode === 'list'){
        const rows = entries.filter(e => (!g || (e.group||e.category||e.division) === g) && (!ev || (e.event||e.eventName) === ev));
        if (!rows.length){ body.innerHTML = '<p style="margin:6px 0;color:#594A78;">নির্বাচিত ইভেন্টে কোনো প্রতিযোগী পাওয়া যায়নি।</p>'; return; }
        body.innerHTML = '<table style="width:100%;border-collapse:collapse;font-size:13px;"><thead><tr style="background:#EDE6FD;color:#240E4F;"><th style="padding:6px;border:1px solid #D4C5F2;">ক্রমিক</th><th style="padding:6px;border:1px solid #D4C5F2;">নাম</th><th style="padding:6px;border:1px solid #D4C5F2;">চেস্ট নং</th><th style="padding:6px;border:1px solid #D4C5F2;">বিভাগ / ইভেন্ট</th></tr></thead><tbody>' +
          rows.map((r, i) => `<tr><td style="padding:6px;border:1px solid #D4C5F2;text-align:center;">${i+1}</td><td style="padding:6px;border:1px solid #D4C5F2;">${r.name || r.athlete || ''}</td><td style="padding:6px;border:1px solid #D4C5F2;text-align:center;">${r.chestNo || r.chest || '-'}</td><td style="padding:6px;border:1px solid #D4C5F2;">${(r.group||r.category||'') + ' / ' + (r.event||r.eventName||'')}</td></tr>`).join('') +
          '</tbody></table>';
      } else {
        const src = results.length ? results : entries.filter(e => e.rank || e.position || e.score);
        const rows = src.filter(e => (!g || (e.group||e.category||e.division) === g) && (!ev || (e.event||e.eventName) === ev));
        if (!rows.length){ body.innerHTML = '<p style="margin:6px 0;color:#594A78;">এখনো কোনো ফলাফল প্রকাশিত হয়নি।</p>'; return; }
        body.innerHTML = '<table style="width:100%;border-collapse:collapse;font-size:13px;"><thead><tr style="background:#EDE6FD;color:#240E4F;"><th style="padding:6px;border:1px solid #D4C5F2;">স্থান</th><th style="padding:6px;border:1px solid #D4C5F2;">নাম</th><th style="padding:6px;border:1px solid #D4C5F2;">চেস্ট নং</th><th style="padding:6px;border:1px solid #D4C5F2;">ইভেন্ট</th></tr></thead><tbody>' +
          rows.map((r, i) => `<tr><td style="padding:6px;border:1px solid #D4C5F2;text-align:center;">${r.rank || r.position || (i+1)}</td><td style="padding:6px;border:1px solid #D4C5F2;">${r.name || r.athlete || ''}</td><td style="padding:6px;border:1px solid #D4C5F2;text-align:center;">${r.chestNo || r.chest || '-'}</td><td style="padding:6px;border:1px solid #D4C5F2;">${r.event || r.eventName || ''}</td></tr>`).join('') +
          '</tbody></table>';
      }
    }

    btnList.onclick = () => { mode = 'list'; btnList.style.background='#4C1D95'; btnList.style.color='#fff'; btnRes.style.background='#fff'; btnRes.style.color='#4C1D95'; render(); };
    btnRes.onclick = () => { mode = 'res'; btnRes.style.background='#4C1D95'; btnRes.style.color='#fff'; btnList.style.background='#fff'; btnList.style.color='#4C1D95'; render(); };
    grpSel.onchange = () => { refreshEvents(); render(); };
    evtSel.onchange = render;
    refreshEvents();
    render();
  }

  function injectRoleBiometricButtons(){
    document.querySelectorAll('form, .login-box, .auth-modal, [data-role-login]').forEach(box => {
      if (box.dataset.naBioInjected === '1') return;
      const txt = (box.textContent || '').toLowerCase();
      if (txt.includes('admin') || txt.includes('owner') || txt.includes('pin') || txt.includes('পিন')){
        box.dataset.naBioInjected = '1';
        const role = txt.includes('owner') ? 'owner' : (txt.includes('super') ? 'super_admin' : 'admin');
        const wrap = document.createElement('div');
        wrap.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;';
        wrap.innerHTML = `
          <button type="button" class="na-bio-login-btn" style="padding:7px 12px;border-radius:8px;border:1px solid #4C1D95;background:#EDE6FD;color:#240E4F;font-weight:700;cursor:pointer;">ফিঙ্গারপ্রিন্ট দিয়ে লগইন</button>
          <button type="button" class="na-bio-setup-btn" style="padding:7px 12px;border-radius:8px;border:1px solid #D4A24C;background:#FFFBEB;color:#78350F;font-weight:700;cursor:pointer;">ফিঙ্গারপ্রিন্ট সেট করুন</button>
        `;
        wrap.querySelector('.na-bio-login-btn').onclick = () => window.NAAuthBiometric && window.NAAuthBiometric.loginWithFingerprint(role);
        wrap.querySelector('.na-bio-setup-btn').onclick = () => window.NAAuthBiometric && window.NAAuthBiometric.setupFingerprint(role);
        box.appendChild(wrap);
      }
    });
  }

  const obs = new MutationObserver(() => {
    stripHomeLock();
    injectRoleBiometricButtons();
    const fs = document.querySelector('#liveFullScreen, .live-fullscreen, [data-live-fullscreen="true"], .fullscreen-scoreboard');
    if (fs) renderLiveFullScreenPanel(fs);
  });
  document.addEventListener('DOMContentLoaded', () => {
    stripHomeLock();
    injectRoleBiometricButtons();
    obs.observe(document.body, { childList: true, subtree: true });
  });
})();
