/* ============================================================================
   Sports Arena v2.0 — ধাপ ৪: ফলাফল এন্ট্রি, মাল্টি-জাজ গড়, যুগ্ম স্থান,
   ব্যক্তিগত চ্যাম্পিয়ন, ৩-পিডিএফ প্যাক, DD-MM-YYYY এক্সেল ও ৬-স্তরের প্রমোশন সিঙ্ক
   ============================================================================ */
(function (global) {
  'use strict';

  const SA = (global.SA = global.SA || {});
  const $ = id => document.getElementById(id);

  const ST = {
    resSub: 'entry', // 'entry' | 'report' | 'share' | 'promo'
    cat: 'boys',
    sec: 'A',
    ev: '',
    slots: [
      { pos: 1, chest: '', val: '' },
      { pos: 2, chest: '', val: '' },
      { pos: 3, chest: '', val: '' },
      { pos: 4, chest: '', val: '' }
    ],
    calcOpen: false,
    calcJudgeCount: 4,
    // Report & Excel
    xlsTopN: 1,
    // Promotion state
    promoTopN: 1,
    replacements: {} // { "cat|sec|ev|slotIdx": athleteId }
  };

  function scopedAthletes() {
    const me = SA.Auth.getCurrentUnit();
    if (!me) return [];
    const ids = SA.Auth.scopeUnitIds(me);
    return (SA.DB.state.athletes || []).filter(a => ids.includes(a.unit_id));
  }

  function scopedResults() {
    const me = SA.Auth.getCurrentUnit();
    if (!me) return [];
    const ids = SA.Auth.scopeUnitIds(me);
    return (SA.DB.state.results || []).filter(r => ids.includes(r.unit_id));
  }

  function ensureEventSelection() {
    const validSecs = SA.Rules.secs(ST.cat);
    if (!validSecs.includes(ST.sec)) ST.sec = validSecs[0];
    const evList = SA.Rules.eventsFor(ST.cat, ST.sec);
    if (!evList.includes(ST.ev)) ST.ev = evList[0] || '';
    return evList;
  }

  function findAthleteForEvent(chest, cat, sec, evName) {
    const ch = String(chest || '').trim().toUpperCase();
    if (!ch) return null;
    const list = scopedAthletes();
    // প্রথমেexact ইভেন্টে খুঁজবে, না পেলে বিভাগ মিলিয়ে খুঁজবে
    return list.find(a => String(a.chest || '').toUpperCase() === ch && a.cat === cat && (a.sec || '') === (sec || '') && (a.events || []).includes(evName))
        || list.find(a => String(a.chest || '').toUpperCase() === ch && a.cat === cat)
        || null;
  }

  /* ---------- ১. ব্যক্তিগত চ্যাম্পিয়ন ও ইউনিট পয়েন্ট হিসাব (যুগ্ম স্থানসহ) ---------- */
  function computeStandings() {
    const rs = scopedResults();
    const aths = scopedAthletes();
    const unitPts = {};
    const athPts = {};

    rs.forEach(r => {
      (r.winners || []).forEach(w => {
        const pt = SA.CONFIG.POINTS[(w.pos || 4) - 1] || 0;
        const uk = w.school || w.unit_name || 'অন্যান্য';
        unitPts[uk] = unitPts[uk] || { name: uk, pts: 0, p1: 0, p2: 0, p3: 0 };
        unitPts[uk].pts += pt;
        if (w.pos === 1) unitPts[uk].p1++;
        else if (w.pos === 2) unitPts[uk].p2++;
        else if (w.pos === 3) unitPts[uk].p3++;

        if (r.cat !== 'teach') {
          const ak = String(w.pid || `${r.cat}|${w.chest}`);
          const a = aths.find(x => String(x.id) === String(w.pid) || String(x.chest) === String(w.chest));
          if (!athPts[ak]) {
            athPts[ak] = {
              pid: (a && a.id) || w.pid || '',
              cat: r.cat,
              sec: r.sec || '',
              chest: w.chest || (a && a.chest) || '',
              name: w.name || (a && a.name) || '',
              name_bn: (a && a.name_bn) || '',
              school: w.school || (a && a.origin && a.origin.school) || '',
              photo_url: (a && a.photo_url) || '',
              pts: 0, p1: 0, p2: 0, p3: 0, events: []
            };
          }
          athPts[ak].pts += pt;
          if (w.pos === 1) athPts[ak].p1++;
          else if (w.pos === 2) athPts[ak].p2++;
          else if (w.pos === 3) athPts[ak].p3++;
          athPts[ak].events.push(`${r.ev} (${w.pos}ম)`);
        }
      });
    });

    const sortCmp = (a, b) => b.pts - a.pts || b.p1 - a.p1 || b.p2 - a.p2 || a.name.localeCompare(b.name);
    const unitsRanked = Object.values(unitPts).sort(sortCmp);
    const bestByCat = {};
    ['boys', 'girls', 'cult'].forEach(c => {
      const list = Object.values(athPts).filter(x => x.cat === c && x.pts > 0).sort(sortCmp);
      if (list.length) bestByCat[c] = list[0];
    });
    return { unitsRanked, bestByCat, allAthRanked: Object.values(athPts).sort(sortCmp) };
  }

  /* ---------- ২. সাব-ট্যাব ১: ফলাফল এন্ট্রি + মাল্টি-জাজ গড় ক্যালকুলেটর ---------- */
  function renderEntrySubTab() {
    const evList = ensureEventSelection();
    const isGym = /জিমন/.test(ST.ev);
    const isCult = ST.cat === 'cult';
    const isField = /লম্ফন|ছোঁড়া/.test(ST.ev);
    const valPh = isGym ? 'গড় স্কোর (যেমন: 16.85)' : isCult ? 'গড় নম্বর (যেমন: 44.5/50)' : isField ? 'দূরত্ব/উচ্চতা (যেমন: 3.45m)' : 'সময় (যেমন: 13.82s)';

    const eventAthletes = scopedAthletes()
      .filter(a => a.cat === ST.cat && (a.sec || '') === ST.sec && (a.events || []).includes(ST.ev))
      .sort((x, y) => String(x.chest || '').localeCompare(String(y.chest || ''), undefined, { numeric: true }));

    const published = scopedResults();

    return `
      <div class="row-between">
        <h2>📝 ফলাফল এন্ট্রি (QR স্ক্যান + যুগ্ম স্থান + মাল্টি-জাজ গড়)</h2>
        <div class="row-gap">
          <button type="button" class="b s p" onclick="SA.ResultsPromo.scanEventQr()">📷 ইভেন্ট QR স্ক্যান</button>
          <button type="button" class="b s${ST.calcOpen ? ' on' : ''}" onclick="SA.ResultsPromo.toggleCalc()">🧮 মাল্টি-জাজ গড় ক্যালকুলেটর</button>
        </div>
      </div>

      <div class="grid-3" style="margin-top:8px">
        <select onchange="SA.ResultsPromo.setEvField('cat',this.value)">
          ${SA.Rules.getCategories().map(c => `<option value="${SA.esc(c.id)}"${c.id === ST.cat ? ' selected' : ''}>${SA.esc(c.label)}</option>`).join('')}
        </select>
        ${SA.Rules.getCategory(ST.cat).noSec ? `<div class="stat-card" style="padding:8px">${SA.esc(SA.Rules.catLabel(ST.cat))}</div>` : `
          <select onchange="SA.ResultsPromo.setEvField('sec',this.value)">
            ${SA.Rules.secs(ST.cat).map(s => `<option value="${s}"${s === ST.sec ? ' selected' : ''}>${SA.Rules.secLabel(ST.cat, s)}</option>`).join('')}
          </select>`}
        <select onchange="SA.ResultsPromo.setEvField('ev',this.value)">
          ${evList.map(e => `<option value="${SA.esc(e)}"${e === ST.ev ? ' selected' : ''}>${SA.esc(e)}</option>`).join('')}
        </select>
      </div>

      <!-- মাল্টি-জাজ গড় ক্যালকুলেটর (জিমন্যাস্টিক্স ৪-জাজ D+E ও সাংস্কৃতিক ব্লাইন্ড কোড A-F / M-R) -->
      ${ST.calcOpen ? `
        <div class="unit-card" style="border-color:var(--acc)">
          <div class="row-between">
            <h3>🧮 মাল্টি-জাজ গড় ক্যালকুলেটর — ${SA.esc(ST.ev)} ${isCult ? '(গোপন কোড → আসল চেস্ট অটো-ডিকোড)' : isGym ? '(D+E ৪ জন বিচারক)' : ''}</h3>
            <select style="width:auto;min-height:34px;margin:0" onchange="SA.ResultsPromo.setJudgeCount(+this.value)">
              <option value="3"${ST.calcJudgeCount === 3 ? ' selected' : ''}>৩ জন বিচারক</option>
              <option value="4"${ST.calcJudgeCount === 4 ? ' selected' : ''}>৪ জন বিচারক</option>
            </select>
          </div>
          ${eventAthletes.length ? `
            <div class="tw" style="margin:8px 0">
              <table>
                <tr>
                  <th>${isCult ? 'গোপন কোড / চেস্ট' : 'চেস্ট ও নাম'}</th>
                  ${Array.from({ length: ST.calcJudgeCount }, (_, j) => `<th>বিচারক ${j + 1}${isGym ? ' (D+E)' : ''}</th>`).join('')}
                  <th>গড় (Avg)</th>
                </tr>
                ${eventAthletes.map((a, idx) => `
                  <tr>
                    <td>
                      ${isCult && a.blind_code ? `<span class="badge warn">কোড: ${SA.esc(a.blind_code)}</span> ` : ''}
                      <b>${SA.esc(a.chest || '—')}</b> ${SA.esc(a.name)}
                    </td>
                    ${Array.from({ length: ST.calcJudgeCount }, (_, j) => `
                      <td><input type="number" step="0.01" id="mj-${idx}-${j}" style="min-height:34px;padding:4px;margin:0" placeholder="0" oninput="SA.ResultsPromo.recalcJudgeRow(${idx})"></td>
                    `).join('')}
                    <td><b id="mj-avg-${idx}" style="color:var(--h)">—</b></td>
                  </tr>`).join('')}
              </table>
            </div>
            <button type="button" class="b s p" onclick="SA.ResultsPromo.applyJudgeAvgToSlots()">✅ গড় হিসাব করে ১ম–৪র্থ স্থানে বসান</button>
          ` : '<p class="mu">এই ইভেন্টে এখনো কোনো প্রতিযোগী নেই।</p>'}
        </div>` : ''}

      <!-- ৪+ বিজয়ী স্লট (যুগ্ম স্থান সাপোর্টসহ) -->
      <div style="margin-top:8px">
        ${ST.slots.map((sl, idx) => {
          const found = sl.chest ? findAthleteForEvent(sl.chest, ST.cat, ST.sec, ST.ev) : null;
          const u = found ? SA.Auth.getUnit(found.unit_id) : null;
          const sch = found ? ((found.origin && found.origin.school) || (u && u.name) || '') : '';
          return `
            <div class="unit-card" style="padding:10px">
              <div class="grid-3" style="align-items:center">
                <div class="row-gap">
                  <select style="width:92px;margin:0" onchange="SA.ResultsPromo.setSlotField(${idx},'pos',+this.value)">
                    ${[1, 2, 3, 4].map(p => `<option value="${p}"${sl.pos === p ? ' selected' : ''}>${p}ম স্থান</option>`).join('')}
                  </select>
                  <input value="${SA.esc(sl.chest)}" placeholder="চেস্ট নং" style="flex:1;min-width:90px;margin:0;font-weight:800" oninput="SA.ResultsPromo.setSlotField(${idx},'chest',this.value)">
                  <button type="button" class="b s" onclick="SA.ResultsPromo.scanChestForSlot(${idx})" title="QR স্ক্যান">📷</button>
                </div>
                <div>
                  <input value="${SA.esc(sl.val)}" placeholder="${valPh}" style="margin:0" oninput="SA.ResultsPromo.setSlotField(${idx},'val',this.value)">
                </div>
                <div class="row-between">
                  <span style="font-size:13px">${found ? `<b style="color:var(--ok)">✔ ${SA.esc(found.name)}</b><br><span class="mu">${SA.esc(sch)}</span>` : (sl.chest ? '<span class="badge err">পাওয়া যায়নি</span>' : '<span class="mu">ফাঁকা</span>')}</span>
                  ${idx >= 4 ? `<button type="button" class="b s d" onclick="SA.ResultsPromo.removeSlot(${idx})">✕</button>` : ''}
                </div>
              </div>
            </div>`;
        }).join('')}
      </div>

      <div class="row-gap" style="margin:10px 0 14px">
        <button type="button" class="b p" onclick="SA.ResultsPromo.publishResult()">🏆 ফলাফল প্রকাশ (Publish)</button>
        <button type="button" class="b s" onclick="SA.ResultsPromo.addTieSlot()">+ যুগ্ম স্থান (Tie) স্লট যোগ</button>
        <button type="button" class="b s" onclick="SA.ResultsPromo.clearSlots()">↺ ফর্ম পরিষ্কার</button>
      </div>

      <!-- লাইভ মাইক স্টুডিও: BGM ব্যাকগ্রাউন্ড মিউজিক, উচ্চারণ ডিকশনারি ও সিঙ্কড ভয়েস -->
      ${SA.LiveTTS && SA.LiveTTS.renderVoiceStudioBar ? SA.LiveTTS.renderVoiceStudioBar() : ''}

      <!-- প্রকাশিত ফলাফল তালিকা -->
      <h3>📋 প্রকাশিত ফলাফল (${published.length}টি ইভেন্ট)</h3>
      ${published.length ? published.map(r => `
        <div class="unit-card">
          <div class="row-between">
            <b>${SA.Rules.catLabel(r.cat)}${r.sec ? ' ' + SA.Rules.secLabel(r.cat, r.sec) : ''} — ${SA.esc(r.ev)}</b>
            <div class="row-gap">
              <button type="button" class="b s" onclick="SA.LiveTTS.announceResultById('${SA.esc(r.id)}',false)" title="ফ্যানফেয়ার ও করতালিসহ মাইকে ফলাফল ঘোষণা">📢 মাইকে ঘোষণা</button>
              <button type="button" class="b s p" onclick="SA.CardsShare.openEventCardModal('${SA.esc(r.id)}')">🖼️ ছবিসহ PNG</button>
              <button type="button" class="b s" onclick="SA.ResultsPromo.loadResultToForm('${SA.esc(r.id)}')">✏ এডিট</button>
              <button type="button" class="b s d" onclick="SA.ResultsPromo.deleteResult('${SA.esc(r.id)}')">🗑</button>
            </div>
          </div>
          <div style="margin-top:6px;font-size:13.5px">
            ${(r.winners || []).map(w => `<div><b>${w.pos}ম${w.tie ? ' (যুগ্ম)' : ''}:</b> ${SA.esc(w.chest)} ${SA.esc(w.name)} — <span class="mu">${(!isOwnSchool && w.school) ? SA.esc(w.school) + (w.val ? ' • ' : '') : ''}${w.val ? SA.esc(w.val) : ''}</span></div>`).join('')}
          </div>
        </div>`).join('') : '<p class="mu">এখনও কোনো ফলাফল প্রকাশিত হয়নি।</p>'}
    `;
  }

  /* ---------- ৩. সাব-ট্যাব ২: পয়েন্ট, ব্যক্তিগত চ্যাম্পিয়ন, ৩-পিডিএফ ও DD-MM-YYYY এক্সেল ---------- */
  function renderReportSubTab() {
    const { unitsRanked, bestByCat } = computeStandings();
    const rs = scopedResults();

    return `
      <h2>📊 পয়েন্ট তালিকা, ব্যক্তিগত চ্যাম্পিয়ন ও এক্সপোর্ট</h2>

      <!-- ব্যক্তিগত চ্যাম্পিয়ন (Best Athlete) -->
      <div class="grid-3" style="margin:10px 0">
        ${['boys', 'girls', 'cult'].map(c => {
          const b = bestByCat[c];
          const lbl = { boys: '👦 সেরা বালক (Best Boy)', girls: '👧 সেরা বালিকা (Best Girl)', cult: '🎨 সেরা সাংস্কৃতিক' }[c];
          return `
            <div class="unit-card" style="margin:0;text-align:center">
              <div class="badge warn" style="margin-bottom:6px">${lbl}</div>
              ${b ? `
                <div style="font-size:16px;font-weight:800;color:var(--h)">${SA.esc(b.name)}</div>
                <div class="mu">${SA.esc(b.chest)} • ${SA.esc(b.school)}</div>
                <div style="margin:4px 0"><b>${b.pts} পয়েন্ট</b> (${b.p1}টি ১ম)</div>
                <button type="button" class="b s p" onclick="SA.ResultsPromo.openBestAthleteCard('${c}')">🌟 ছবিসহ স্পটলাইট PNG</button>
              ` : '<div class="mu">এখনও নির্ধারিত হয়নি</div>'}
            </div>`;
        }).join('')}
      </div>

      <!-- ৩-পিডিএফ প্যাক ও A4 রিপোর্ট -->
      <div class="unit-card">
        <h3>🖨️ A4 প্রিন্ট ও ৩টি আলাদা PDF প্যাক</h3>
        <div class="row-gap" style="margin:8px 0">
          <button type="button" class="b p" onclick="SA.ResultsPromo.previewCatPdf('boys')">👦 ১. বালক ফলাফল PDF</button>
          <button type="button" class="b p" onclick="SA.ResultsPromo.previewCatPdf('girls')">👧 ২. বালিকা ফলাফল PDF</button>
          <button type="button" class="b p" onclick="SA.ResultsPromo.previewCatPdf('cult_teach')">🎨 ৩. সাংস্কৃতিক ও শিক্ষক PDF</button>
          <button type="button" class="b" onclick="SA.ResultsPromo.previewAllEventRes()">📋 সব ফলাফল একসাথে (ইভেন্ট অনুযায়ী)</button>
          <button type="button" class="b" onclick="SA.ResultsPromo.previewPointsChart()">📊 পয়েন্ট টেবিল (A4)</button>
        </div>
      </div>

      <!-- DD-MM-YYYY এক্সেল এক্সপোর্ট -->
      <div class="unit-card">
        <h3>📥 বিজয়ী তালিকা Excel এক্সপোর্ট (সঠিক DD-MM-YYYY তারিখসহ)</h3>
        <div class="row-gap" style="margin-top:6px">
          <select style="width:auto;min-height:36px;margin:0" onchange="SA.ResultsPromo.setXlsTopN(+this.value)">
            <option value="1"${ST.xlsTopN === 1 ? ' selected' : ''}>শুধু ১ম স্থানাধিকারী (Top 1)</option>
            <option value="2"${ST.xlsTopN === 2 ? ' selected' : ''}>১ম ও ২য় (Top 2)</option>
            <option value="3"${ST.xlsTopN === 3 ? ' selected' : ''}>১ম, ২য় ও ৩য় (Top 3)</option>
            <option value="4"${ST.xlsTopN === 4 ? ' selected' : ''}>১ম থেকে ৪র্থ (Top 4)</option>
          </select>
          <button type="button" class="b p" onclick="SA.ResultsPromo.exportExcel()">⬇ Excel (.xlsx) ডাউনলোড</button>
        </div>
      </div>

      <!-- ইউনিট / বিদ্যালয় পয়েন্ট টেবিল -->
      <h3>🏆 ইউনিট / বিদ্যালয় ভিত্তিক পয়েন্ট (${rs.length}টি ইভেন্ট সম্পন্ন)</h3>
      ${unitsRanked.length ? `
        <div class="tw">
          <table>
            <tr><th>ক্রম</th><th>বিদ্যালয় / ইউনিট</th><th>১ম (৫)</th><th>২য় (৩)</th><th>৩য় (১)</th><th>মোট পয়েন্ট</th></tr>
            ${unitsRanked.map((u, i) => `
              <tr>
                <td><b>${i + 1}</b></td>
                <td><b>${SA.esc(u.name)}</b></td>
                <td>${u.p1}</td><td>${u.p2}</td><td>${u.p3}</td>
                <td><b style="color:var(--h);font-size:15px">${u.pts}</b></td>
              </tr>`).join('')}
          </table>
        </div>` : '<p class="mu">এখনও কোনো পয়েন্ট জমা হয়নি।</p>'}
      <div id="sa-pv-host" style="margin-top:10px"></div>
    `;
  }

  /* ---------- ৪. সাব-ট্যাব ৪: ৬-স্তরের চেইন প্রমোশন সিঙ্ক (ওপরে পাঠানো ও গ্রহণ) ---------- */
  function buildPromotionCandidates(topN) {
    const rs = scopedResults();
    const aths = scopedAthletes();
    const out = [];
    rs.forEach(r => {
      (r.winners || []).filter(w => w.pos <= topN).forEach((w, idx) => {
        const slotKey = `${r.cat}|${r.sec || ''}|${r.ev}|${w.pos}|${idx}`;
        const repId = ST.replacements[slotKey];
        const origAth = aths.find(a => String(a.id) === String(w.pid) || String(a.chest) === String(w.chest));
        const finalAth = repId ? (aths.find(a => String(a.id) === String(repId)) || origAth) : origAth;
        if (finalAth) {
          out.push({
            slotKey,
            cat: r.cat,
            sec: r.sec || '',
            ev: r.ev,
            pos: w.pos,
            isReplacement: !!(repId && origAth && String(repId) !== String(origAth.id)),
            replacedName: origAth ? origAth.name : w.name,
            athlete: finalAth
          });
        }
      });
    });
    return out;
  }

  function renderPromoSubTab() {
    const ev = SA.DB.getActiveEvent() || {};
    const me = SA.Auth.getCurrentUnit();
    if (!me) return '';

    if (ev.mode && ev.mode !== 'chain') {
      return `
        <div class="alert-box">ℹ️ বর্তমান আয়োজনটি <b>${SA.MODES[ev.mode].label}</b> মোডে আছে। ওপরের স্তরে প্রমোশন কেবল <b>সরকারি চেইন মোডে (স্কুল → রাজ্য)</b> ব্যবহৃত হয়।</div>`;
    }

    const parent = me.parent_id ? SA.Auth.getUnit(me.parent_id) : null;
    const candidates = buildPromotionCandidates(ST.promoTopN);
    const incoming = (SA.DB.state.promotions || []).filter(p => String(p.to_unit_id) === String(me.id));
    const outgoing = (SA.DB.state.promotions || []).filter(p => String(p.from_unit_id) === String(me.id));

    return `
      <h2>⬆️ ৬-স্তরের চেইন প্রমোশন ও সিঙ্ক (স্কুল → জিপি → সার্কেল → মহকুমা → জেলা → রাজ্য)</h2>

      <!-- ১. ওপরের স্তরে বিজয়ী পাঠান -->
      <div class="unit-card">
        <h3>📤 ওপরের স্তরে বিজয়ী পাঠান (Promote Winners)</h3>
        ${parent ? `
          <div class="alert-box ok">🎯 গন্তব্য ওপরের ইউনিট: <b>${SA.esc(parent.name)}</b> (${SA.CHAIN.LABELS[parent.role] || parent.role})</div>
          <div class="row-gap" style="margin-bottom:8px">
            <label class="mu" style="font-weight:700">প্রতি ইভেন্ট থেকে কতজন পাঠাবেন:</label>
            <select style="width:auto;min-height:36px;margin:0" onchange="SA.ResultsPromo.setPromoTopN(+this.value)">
              <option value="1"${ST.promoTopN === 1 ? ' selected' : ''}>শুধু ১ম (Top 1)</option>
              <option value="2"${ST.promoTopN === 2 ? ' selected' : ''}>১ম ও ২য় (Top 2)</option>
              <option value="3"${ST.promoTopN === 3 ? ' selected' : ''}>১ম–৩য় (Top 3)</option>
              <option value="4"${ST.promoTopN === 4 ? ' selected' : ''}>১ম–৪র্থ (Top 4)</option>
            </select>
            <button type="button" class="b p" onclick="SA.ResultsPromo.sendPromotion()">⬆️ ওপরের স্তরে পাঠান (${candidates.length} এন্ট্রি)</button>
          </div>
          ${candidates.length ? `
            <div class="tw">
              <table>
                <tr><th>ইভেন্ট</th><th>স্থান</th><th>প্রমোটেড প্রতিযোগী</th><th>মূল বিদ্যালয় ও অবস্থা</th><th>বদলি (Replacement)</th></tr>
                ${candidates.map(c => `
                  <tr>
                    <td><b>${SA.Rules.catLabel(c.cat)} ${SA.Rules.secLabel(c.cat, c.sec, false)}</b><br>${SA.esc(c.ev)}</td>
                    <td><b>${c.pos}ম</b></td>
                    <td>
                      <b>${SA.esc(c.athlete.name)}</b> (${SA.esc(c.athlete.chest || '-')})
                      ${c.isReplacement ? `<br><span class="badge warn">🔄 বদলি (${SA.esc(c.replacedName)}-এর স্থানে)</span>` : ''}
                    </td>
                    <td>
                      ${SA.esc((c.athlete.origin && c.athlete.origin.school) || '—')}
                      ${c.athlete.verified ? '<br><span class="badge ok">✓ ভেরিফাইড</span>' : ''}
                      ${c.athlete.photo_url ? ' <span class="badge info">📷 ছবি</span>' : ''}
                    </td>
                    <td><button type="button" class="b s" onclick="SA.ResultsPromo.openReplaceModal('${SA.esc(c.slotKey)}','${SA.esc(c.cat)}','${SA.esc(c.sec)}','${SA.esc(c.ev)}')">🔄 বদলি দিন</button></td>
                  </tr>`).join('')}
              </table>
            </div>` : '<p class="mu">ওপরে পাঠানোর মতো কোনো প্রকাশিত ফলাফল এখনো নেই।</p>'}
        ` : `<p class="mu">আপনার ইউনিটটি শীর্ষ স্তরে আছে (${SA.CHAIN.LABELS[me.role] || me.role}) — এর ওপরে কোনো প্যারেন্ট ইউনিট যুক্ত নেই।</p>`}

        ${outgoing.length ? `
          <div style="margin-top:10px">
            <b>পূর্বে পাঠানো প্রমোশন ব্যাচ:</b>
            ${outgoing.map(p => `<div class="mu">• ${SA.esc(String(p.created_at || '').slice(0, 16))} — Top ${p.top_n} (${(p.payload || []).length} জন) — <span class="badge ${p.status === 'accepted' ? 'ok' : p.status === 'rejected' ? 'err' : 'warn'}">${p.status === 'accepted' ? '✅ গৃহীত' : p.status === 'rejected' ? '❌ ফেরত' : '⏳ অপেক্ষমাণ'}</span></div>`).join('')}
          </div>` : ''}
      </div>

      <!-- ২. নিচের স্তর থেকে আগত প্রমোশন গ্রহণ (Accept Sync) -->
      <div class="unit-card">
        <h3>📥 নিচের স্তর থেকে আগত প্রমোশন (${incoming.length}টি ব্যাচ)</h3>
        <p class="mu">নিচের ইউনিটগুলো খেলা শেষে বিজয়ীদের পাঠালে এখানে দেখাবে। <b>«গ্রহণ করুন»</b> চাপলেই প্রতিযোগীর ছবি, ডকুমেন্ট, ভেরিফাইড স্ট্যাটাস ও মূল স্কুল-জিপি-সার্কেল পরিচয়সহ আপনার তালিকায় যুক্ত হয়ে যাবে।</p>
        ${incoming.length ? incoming.map(p => {
          const fromU = SA.Auth.getUnit(p.from_unit_id);
          return `
            <div class="unit-card ${p.status === 'accepted' ? 'locked' : 'open'}">
              <div class="row-between">
                <div>
                  <b>${SA.esc((fromU && fromU.name) || p.from_unit_id)}</b>
                  <span class="badge info">Top ${p.top_n} • ${(p.payload || []).length} জন</span>
                  <span class="badge ${p.status === 'accepted' ? 'ok' : p.status === 'rejected' ? 'err' : 'warn'}">${p.status === 'accepted' ? '✅ গৃহীত' : p.status === 'rejected' ? '❌ ফেরত' : '⏳ অপেক্ষমাণ'}</span>
                </div>
                ${p.status === 'pending' ? `
                  <div class="row-gap">
                    <button type="button" class="b s p" onclick="SA.ResultsPromo.acceptPromotion('${SA.esc(p.id)}')">✅ গ্রহণ করুন (Accept Sync)</button>
                    <button type="button" class="b s d" onclick="SA.ResultsPromo.rejectPromotion('${SA.esc(p.id)}')">✕ ফেরত পাঠান</button>
                  </div>` : ''}
              </div>
              <details style="margin-top:6px">
                <summary class="mu" style="cursor:pointer">তালিকা দেখুন (${(p.payload || []).length} জন)</summary>
                <div style="margin-top:6px;font-size:13px">
                  ${(p.payload || []).map((x, i) => `<div>${i + 1}. <b>${SA.esc(x.name)}</b> — ${SA.Rules.catLabel(x.cat)} ${SA.Rules.secLabel(x.cat, x.sec, false)} (${SA.esc((x.events || []).join(', '))}) • মূল স্কুল: ${SA.esc((x.origin && x.origin.school) || '—')}</div>`).join('')}
                </div>
              </details>
            </div>`;
        }).join('') : '<p class="mu">নিচের স্তর থেকে এখনো কোনো প্রমোশন আসেনি।</p>'}
      </div>`;
  }

  /* ---------- ৫. A4 ফলাফল রিপোর্ট ও ৩-পিডিএফ প্যাক বিল্ডার ---------- */
  function buildResultsPdfHtml(mode) {
    const rs = scopedResults();
    const me = SA.Auth.getCurrentUnit() || {};
    const ev = SA.DB.getActiveEvent() || {};
    const logo = new URL('assets/logo-na.png', global.location.href).href;

    let list = rs.slice();
    let title = 'চূড়ান্ত ফলাফল (সব ইভেন্ট)';
    if (mode === 'boys') { list = rs.filter(r => r.cat === 'boys'); title = 'বালক বিভাগ — চূড়ান্ত ফলাফল'; }
    else if (mode === 'girls') { list = rs.filter(r => r.cat === 'girls'); title = 'বালিকা বিভাগ — চূড়ান্ত ফলাফল'; }
    else if (mode === 'cult_teach') { list = rs.filter(r => r.cat === 'cult' || r.cat === 'teach'); title = 'সাংস্কৃতিক ও শিক্ষক/শিক্ষিকা — চূড়ান্ত ফলাফল'; }

    if (!list.length) return null;
    const isOwnSchool = !!(me && me.level === 'school');
    let chkMap = {};
    try { chkMap = JSON.parse(localStorage.getItem('sa_v2_res_chk') || '{}') || {}; } catch (_e) { chkMap = {}; }
    const posBn = ['প্রথম', 'দ্বিতীয়', 'তৃতীয়', 'চতুর্থ'];
    const tables = list.map((r, i) => {
      const evKey = `ev_${r.id || i}`;
      const evChecked = chkMap[evKey] ? ' checked' : '';
      return `
      <div style="break-inside:avoid;margin-bottom:6mm">
        <div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:12px;margin-bottom:2px">
          <span>ইভেন্ট ${i + 1}: ${SA.Rules.catLabel(r.cat)}${r.sec ? ' ' + SA.Rules.secLabel(r.cat, r.sec, false) + ' বিভাগ' : ''} — ${SA.esc(r.ev)}</span>
          <label style="font-size:11px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px">
            <input type="checkbox" class="res-chk" data-k="${SA.esc(evKey)}"${evChecked} onchange="SA.ResultsPromo.togglePdfCheck('${SA.esc(evKey)}',this.checked)" style="width:14px;height:14px;accent-color:#1e40af;cursor:pointer"> ঘোষণা সম্পন্ন
          </label>
        </div>
        <table>
          <thead><tr>
            <th style="width:11%">স্থান</th>
            <th style="width:10%">চেস্ট</th>
            <th style="width:${isOwnSchool ? '45%' : '26%'}">প্রতিযোগীর নাম</th>
            ${isOwnSchool ? '' : '<th style="width:23%">বিদ্যালয় / ইউনিট</th>'}
            <th style="width:11%">মান/সময়</th>
            <th style="width:8%">পয়েন্ট</th>
            <th style="width:${isOwnSchool ? '15%' : '11%'}">✓ ঘোষণা / পুরস্কার</th>
          </tr></thead>
          <tbody>
            ${(r.winners || []).map((w, wi) => {
              const wKey = `w_${r.id || i}_${w.chest || wi}_${w.pos || wi}`;
              const wChecked = chkMap[wKey] ? ' checked' : '';
              return `<tr>
              <td><b>${posBn[(w.pos || 4) - 1] || (w.pos + 'ম')}${w.tie ? ' (যুগ্ম)' : ''}</b></td>
              <td style="text-align:center;font-weight:700">${SA.esc(w.chest || '')}</td>
              <td><b>${SA.esc(w.name)}</b></td>
              ${isOwnSchool ? '' : `<td>${SA.esc(w.school || '')}</td>`}
              <td>${SA.esc(w.val || '')}</td>
              <td style="text-align:center">${SA.CONFIG.POINTS[(w.pos || 4) - 1] || 0}</td>
              <td style="text-align:center"><input type="checkbox" class="res-chk" data-k="${SA.esc(wKey)}"${wChecked} onchange="SA.ResultsPromo.togglePdfCheck('${SA.esc(wKey)}',this.checked)" style="width:15px;height:15px;accent-color:#1e40af;cursor:pointer;vertical-align:middle"></td>
            </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;
    }).join('');

    const qrSrc = SA.QR.toSvgDataUrl(JSON.stringify({ t: 'sa_res', u: me.name || '', m: mode }), 2);
    return `<style>@page{size:A4 portrait;margin:7mm}</style>
      <div class="pg">
        ${SA.Print && SA.Print.renderLetterhead ? SA.Print.renderLetterhead({
          title: SA.esc(me.heading || ev.name || 'Sports Arena'),
          sub1: `${SA.esc(me.name || '')}${me.event_date ? ' • ' + SA.esc(me.event_date) : ''}`,
          sub2: title,
          rightHtml: `<img class="tri-qr" src="${qrSrc}" alt="QR">`
        }) : `<div class="ttl"><img class="ttl-logo" src="${logo}" alt=""><div class="ttl-mid"><b>${SA.esc(me.heading || ev.name || 'Sports Arena')}</b><br>${title}</div></div>`}
        ${tables}
        <div class="sg"><div>সম্পাদক / কনভেনার</div><div>প্রধান বিচারক</div><div>সভাপতি</div></div>
      </div>`;
  }

  function buildPointsTablePdfHtml() {
    const { unitsRanked, bestByCat } = computeStandings();
    if (!unitsRanked.length) return null;
    const me = SA.Auth.getCurrentUnit() || {};
    const ev = SA.DB.getActiveEvent() || {};
    const logo = new URL('assets/logo-na.png', global.location.href).href;
    const qrSrc = SA.QR.toSvgDataUrl(JSON.stringify({ t: 'sa_pts', u: me.name || '' }), 2);
    return `<style>@page{size:A4 portrait;margin:7mm}</style>
      <div class="pg">
        ${SA.Print && SA.Print.renderLetterhead ? SA.Print.renderLetterhead({
          title: SA.esc(me.heading || ev.name || 'Sports Arena'),
          sub1: `${SA.esc(me.name || '')}${me.event_date ? ' • ' + SA.esc(me.event_date) : ''}`,
          sub2: 'পয়েন্ট তালিকা ও ব্যক্তিগত চ্যাম্পিয়ন (Points & Best Athletes)',
          rightHtml: `<img class="tri-qr" src="${qrSrc}" alt="QR">`
        }) : `<div class="ttl"><img class="ttl-logo" src="${logo}" alt=""><div class="ttl-mid"><b>${SA.esc(me.heading || ev.name || 'Sports Arena')}</b></div></div>`}
        <table>
          <thead><tr><th>ক্রম</th><th>বিদ্যালয় / ইউনিট</th><th>১ম (৫)</th><th>২য় (৩)</th><th>৩য় (১)</th><th>মোট পয়েন্ট</th></tr></thead>
          <tbody>${unitsRanked.map((u, i) => `<tr><td style="text-align:center">${i + 1}</td><td><b>${SA.esc(u.name)}</b></td><td style="text-align:center">${u.p1}</td><td style="text-align:center">${u.p2}</td><td style="text-align:center">${u.p3}</td><td style="text-align:center;font-weight:800">${u.pts}</td></tr>`).join('')}</tbody>
        </table>
        <h3 style="margin-top:8mm">ব্যক্তিগত চ্যাম্পিয়ন (Best Athletes)</h3>
        <table>
          <thead><tr><th>বিভাগ</th><th>বিজয়ীর নাম</th><th>চেস্ট</th>${me.level === 'school' ? '' : '<th>বিদ্যালয়</th>'}<th>মোট পয়েন্ট</th><th>ইভেন্ট</th></tr></thead>
          <tbody>
            ${['boys', 'girls', 'cult'].map(c => {
              const b = bestByCat[c];
              return b ? `<tr><td><b>${SA.Rules.catLabel(c)}</b></td><td><b>${SA.esc(b.name)}</b></td><td>${SA.esc(b.chest)}</td>${me.level === 'school' ? '' : `<td>${SA.esc(b.school)}</td>`}<td style="text-align:center"><b>${b.pts}</b></td><td>${SA.esc(b.events.join(', '))}</td></tr>` : '';
            }).join('')}
          </tbody>
        </table>
        <div class="sg"><div>সম্পাদক</div><div>প্রধান বিচারক</div><div>সভাপতি</div></div>
      </div>`;
  }

  /* ---------- ৬. পাবলিক কন্ট্রোলার ---------- */
  SA.ResultsPromo = {
    renderResultsTab() {
      const sub = `
        <div class="subtabs">
          <button type="button" class="b s${ST.resSub === 'entry' ? ' on' : ''}" onclick="SA.ResultsPromo.setSub('entry')">📝 ফলাফল এন্ট্রি</button>
          <button type="button" class="b s${ST.resSub === 'report' ? ' on' : ''}" onclick="SA.ResultsPromo.setSub('report')">📊 পয়েন্ট, ৩-PDF ও Excel</button>
          <button type="button" class="b s${ST.resSub === 'share' ? ' on' : ''}" onclick="SA.ResultsPromo.setSub('share')">📤 বাল্ক শেয়ার ও PNG কার্ড</button>
          <button type="button" class="b s${ST.resSub === 'promo' ? ' on' : ''}" onclick="SA.ResultsPromo.setSub('promo')">⬆️ প্রমোশন সিঙ্ক</button>
        </div>`;

      let body = '';
      if (ST.resSub === 'report') body = renderReportSubTab();
      else if (ST.resSub === 'share') body = SA.CardsShare.renderShareSubTab();
      else if (ST.resSub === 'promo') body = renderPromoSubTab();
      else body = renderEntrySubTab();
      return `<div class="cd">${sub}${body}</div>`;
    },

    setSub(s) { ST.resSub = s; SA.Shell.render(); },
    setEvField(k, v) { ST[k] = v; ensureEventSelection(); SA.Shell.render(); },
    setSlotField(idx, k, v) {
      if (!ST.slots[idx]) return;
      ST.slots[idx][k] = v;
      if (k === 'chest') {
        const el = document.activeElement;
        const card = el && el.closest ? el.closest('.unit-card') : null;
        const infoEl = card && card.querySelector ? card.querySelector('.sa-slot-match') : null;
        if (infoEl) {
          const found = String(v || '').trim() ? findAthleteForEvent(v, ST.cat, ST.sec, ST.ev) : null;
          if (found) {
            const u = SA.Auth.getUnit(found.unit_id);
            const sch = (found.origin && found.origin.school) || (u && u.name) || '';
            infoEl.innerHTML = `<span class="badge ok">✓ ${SA.esc(found.name)}</span> <span class="mu">${SA.esc(sch)}</span>`;
          } else if (String(v || '').trim()) {
            infoEl.innerHTML = `<span class="badge warn">চেস্ট নম্বর মেলেনি</span>`;
          } else {
            infoEl.innerHTML = '';
          }
        }
        return;
      }
      SA.Shell.render();
    },
    addTieSlot() { ST.slots.push({ pos: 1, chest: '', val: '' }); SA.Shell.render(); },
    removeSlot(idx) { ST.slots.splice(idx, 1); SA.Shell.render(); },
    clearSlots() {
      ST.slots = [{ pos: 1, chest: '', val: '' }, { pos: 2, chest: '', val: '' }, { pos: 3, chest: '', val: '' }, { pos: 4, chest: '', val: '' }];
      SA.Shell.render();
    },
    toggleCalc() { ST.calcOpen = !ST.calcOpen; SA.Shell.render(); },
    setJudgeCount(n) { ST.calcJudgeCount = n; SA.Shell.render(); },
    setXlsTopN(n) { ST.xlsTopN = n; SA.Shell.render(); },
    setPromoTopN(n) { ST.promoTopN = n; SA.Shell.render(); },

    scanEventQr() {
      SA.QR.openScanner('event', parsed => {
        if (parsed.type === 'event') {
          ST.cat = parsed.cat; ST.sec = parsed.sec || ''; ST.ev = parsed.ev;
          SA.toast(`ইভেন্ট সিলেক্ট হয়েছে: ${parsed.ev}`);
          SA.Shell.render();
        } else {
          SA.toast('এটি কোনো ইভেন্ট শিটের QR নয়।');
        }
      });
    },

    scanChestForSlot(idx) {
      SA.QR.openScanner('chest', parsed => {
        const ch = parsed.chest || (parsed.type === 'unknown' ? parsed.raw : '');
        if (ch && ST.slots[idx]) {
          ST.slots[idx].chest = String(ch).toUpperCase();
          SA.toast(`চেস্ট ${ST.slots[idx].chest} বসানো হয়েছে ✔`);
          SA.Shell.render();
        }
      });
    },

    recalcJudgeRow(idx) {
      const vals = [];
      for (let j = 0; j < ST.calcJudgeCount; j++) {
        const el = $(`mj-${idx}-${j}`);
        if (el && el.value !== '') {
          const num = parseFloat(el.value);
          if (!isNaN(num)) vals.push(num);
        }
      }
      const out = $(`mj-avg-${idx}`);
      if (out) out.textContent = vals.length ? (vals.reduce((s, v) => s + v, 0) / vals.length).toFixed(2) : '—';
    },

    applyJudgeAvgToSlots() {
      const aths = scopedAthletes()
        .filter(a => a.cat === ST.cat && (a.sec || '') === ST.sec && (a.events || []).includes(ST.ev))
        .sort((x, y) => String(x.chest || '').localeCompare(String(y.chest || ''), undefined, { numeric: true }));
      const scored = [];
      aths.forEach((a, idx) => {
        const out = $(`mj-avg-${idx}`);
        const v = out ? parseFloat(out.textContent) : NaN;
        if (!isNaN(v)) scored.push({ a, avg: v });
      });
      if (!scored.length) return SA.toast('অন্তত একজন প্রতিযোগীর বিচারক নম্বর বসান।');
      scored.sort((x, y) => y.avg - x.avg);
      // যুগ্ম স্থান (Tie) সহ র‍্যাঙ্কিং: সমান স্কোর হলে একই পজিশন, পরের জন ক্রমানুযায়ী
      const newSlots = [];
      let rank = 1;
      for (let i = 0; i < scored.length && rank <= 4; i++) {
        if (i > 0 && scored[i].avg < scored[i - 1].avg) rank = i + 1;
        if (rank > 4) break;
        newSlots.push({ pos: rank, chest: scored[i].a.chest || '', val: scored[i].avg.toFixed(2) });
      }
      while (newSlots.length < 4) newSlots.push({ pos: newSlots.length + 1, chest: '', val: '' });
      ST.slots = newSlots;
      ST.calcOpen = false;
      SA.toast('বিচারকদের গড় হিসাব করে ১ম–৪র্থ স্থানে বসানো হয়েছে ✔');
      SA.Shell.render();
    },

    async publishResult() {
      const me = SA.Auth.getCurrentUnit();
      if (!me) return;
      ensureEventSelection();
      const winners = [];
      const posCounts = {};
      for (const sl of ST.slots) {
        if (!String(sl.chest || '').trim()) continue;
        const a = findAthleteForEvent(sl.chest, ST.cat, ST.sec, ST.ev);
        if (!a) return SA.modal('চেস্ট নম্বর পাওয়া যায়নি', `<p>চেস্ট নম্বর <b>${SA.esc(sl.chest)}</b> এই বিভাগে খুঁজে পাওয়া যায়নি।</p>`);
        const u = SA.Auth.getUnit(a.unit_id);
        posCounts[sl.pos] = (posCounts[sl.pos] || 0) + 1;
        winners.push({
          pos: Number(sl.pos) || 1,
          chest: a.chest,
          name: a.name,
          name_bn: a.name_bn || '',
          school: (a.origin && a.origin.school) || (u && u.name) || '',
          unit_name: (u && u.name) || me.name,
          pid: a.id,
          val: String(sl.val || '').trim(),
          tie: false
        });
      }
      if (!winners.length) return SA.toast('কমপক্ষে একজন বিজয়ীর চেস্ট নম্বর দিন।');
      winners.forEach(w => { if (posCounts[w.pos] > 1) w.tie = true; });
      winners.sort((a, b) => a.pos - b.pos);

      const rid = `${me.id}|${ST.cat}|${ST.sec}|${ST.ev}`;
      const row = {
        id: rid,
        event_id: SA.DB.state.eventId || 1,
        unit_id: me.id,
        unit_name: me.name,
        cat: ST.cat,
        sec: ST.sec,
        ev: ST.ev,
        winners,
        judge_scores: {},
        published_by: SA.Auth.session ? SA.Auth.session.name : 'admin',
        ts: Date.now()
      };
      await SA.DB.upsert('sa_results', row);
      await SA.DB.logAudit(SA.Auth.session, 'result_publish', 'sa_results', rid, { ev: ST.ev, winners: winners.length });
      SA.toast('ফলাফল প্রকাশিত হয়েছে ✔');
      SA.Shell.render();
    },

    loadResultToForm(rid) {
      const r = (SA.DB.state.results || []).find(x => String(x.id) === String(rid));
      if (!r) return;
      ST.cat = r.cat; ST.sec = r.sec || ''; ST.ev = r.ev;
      ST.slots = (r.winners || []).map(w => ({ pos: w.pos, chest: w.chest || '', val: w.val || '' }));
      while (ST.slots.length < 4) ST.slots.push({ pos: ST.slots.length + 1, chest: '', val: '' });
      ST.resSub = 'entry';
      SA.Shell.render();
    },

    async deleteResult(rid) {
      if (!confirm('এই ইভেন্টের প্রকাশিত ফলাফল মুছবেন?')) return;
      await SA.DB.softDelete('sa_results', rid);
      await SA.DB.logAudit(SA.Auth.session, 'result_delete', 'sa_results', rid, {});
      SA.toast('ফলাফল মুছে ফেলা হয়েছে');
      SA.Shell.render();
    },

    openBestAthleteCard(cat) {
      const { bestByCat } = computeStandings();
      const b = bestByCat[cat];
      if (!b) return;
      const badge = { boys: '🏆 সেরা বালক (Best Boy)', girls: '🏆 সেরা বালিকা (Best Girl)', cult: '🎨 সেরা সাংস্কৃতিক' }[cat];
      SA.CardsShare.openSpotlightModal({
        pid: b.pid, badge, name: b.name, name_bn: b.name_bn, chest: b.chest,
        school: b.school, photo_url: b.photo_url,
        subtitle: `মোট ${b.pts} পয়েন্ট  •  ${b.events.join(', ')}`
      });
    },

    previewCatPdf(mode) { SA.Print.showPreview(buildResultsPdfHtml(mode), `ফলাফল (${mode})`); },
    togglePdfCheck(key, checked) {
      let m = {};
      try { m = JSON.parse(localStorage.getItem('sa_v2_res_chk') || '{}') || {}; } catch (_e) { m = {}; }
      if (checked) m[key] = 1; else delete m[key];
      try { localStorage.setItem('sa_v2_res_chk', JSON.stringify(m)); } catch (_e) {}
    },
    previewAllEventRes() { SA.Print.showPreview(buildResultsPdfHtml('all'), 'চূড়ান্ত ফলাফল (সব ইভেন্ট)'); },
    previewPointsChart() { SA.Print.showPreview(buildPointsTablePdfHtml(), 'পয়েন্ট তালিকা ও ব্যক্তিগত চ্যাম্পিয়ন'); },

    /* DD-MM-YYYY ফরম্যাটে বিজয়ী এক্সেল এক্সপোর্ট */
    exportExcel() {
      const rs = scopedResults();
      const aths = scopedAthletes();
      if (!rs.length) return SA.toast('এক্সপোর্ট করার মতো ফলাফল নেই।');
      const map = new Map();
      rs.forEach(r => (r.winners || []).filter(w => w.pos <= ST.xlsTopN).forEach(w => {
        const a = aths.find(x => String(x.id) === String(w.pid) || String(x.chest) === String(w.chest));
        const key = a ? a.id : `${w.name}|${w.school}|${r.cat}|${r.sec}`;
        if (!map.has(key)) map.set(key, { a, w, cat: r.cat, sec: r.sec || '', evs: [] });
        const entry = map.get(key);
        if (!entry.evs.includes(r.ev)) entry.evs.push(r.ev);
      }));

      const headers = ['Unit', 'Name', 'NameBn', 'Father', 'DOB(DD-MM-YYYY)', 'Class', 'PEN', 'Category', 'Group', 'Event1', 'Event2', 'School', 'Mobile'];
      const me = SA.Auth.getCurrentUnit() || {};
      const rows = [headers];
      map.forEach(({ a, w, cat, sec, evs }) => {
        rows.push([
          me.name || '',
          (a && a.name) || w.name || '',
          (a && a.name_bn) || w.name_bn || '',
          (a && a.father) || '',
          SA.Bn.fmtDob(a && a.dob),
          (a && a.cls) || '',
          (a && a.pen) || '',
          cat, sec,
          evs[0] || '',
          cat === 'teach' ? '' : (evs[1] || ''),
          (a && a.origin && a.origin.school) || w.school || '',
          (a && a.mob) || ''
        ]);
      });

      if (typeof global.XLSX !== 'undefined') {
        const wb = global.XLSX.utils.book_new();
        const ws = global.XLSX.utils.aoa_to_sheet(rows);
        global.XLSX.utils.book_append_sheet(wb, ws, 'Winners');
        global.XLSX.writeFile(wb, `winners-top${ST.xlsTopN}-${new Date().toISOString().slice(0, 10)}.xlsx`);
      } else {
        const csv = rows.map(r => r.map(v => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `winners-top${ST.xlsTopN}.csv`;
        a.click();
      }
      SA.toast(`Top ${ST.xlsTopN} এক্সেল ডাউনলোড সম্পন্ন (DD-MM-YYYY) ✔`);
    },

    /* বদলি (Replacement) ও চেইন প্রমোশন সিঙ্ক */
    openReplaceModal(slotKey, cat, sec, evName) {
      const pool = scopedAthletes().filter(a => a.cat === cat && (a.sec || '') === (sec || '') && (a.events || []).includes(evName));
      const mb = $('mb');
      mb.className = '';
      mb.innerHTML = `
        <h2>🔄 বদলি প্রতিযোগী নির্বাচন</h2>
        <p class="mu">কোনো বিজয়ী অসুস্থ বা অনুপস্থিত থাকলে একই ইভেন্ট থেকে অন্য প্রতিযোগীকে ওপরের স্তরে পাঠাতে পারবেন।</p>
        <select id="rep-sel">
          <option value="">— মূল বিজয়ীকেই রাখুন —</option>
          ${pool.map(a => `<option value="${SA.esc(a.id)}"${ST.replacements[slotKey] === a.id ? ' selected' : ''}>${SA.esc(a.chest || '-')} ${SA.esc(a.name)} (${SA.esc((a.origin && a.origin.school) || '')})</option>`).join('')}
        </select>
        <div class="row-gap" style="margin-top:12px;justify-content:flex-end">
          <button type="button" class="b" onclick="document.getElementById('md').style.display='none'">বাতিল</button>
          <button type="button" class="b p" onclick="SA.ResultsPromo.saveReplacement('${SA.esc(slotKey)}')">সেভ করুন</button>
        </div>`;
      $('md').style.display = 'flex';
    },

    saveReplacement(slotKey) {
      const val = $('rep-sel') ? $('rep-sel').value : '';
      if (val) ST.replacements[slotKey] = val;
      else delete ST.replacements[slotKey];
      $('md').style.display = 'none';
      SA.toast('বদলি আপডেট হয়েছে ✔');
      SA.Shell.render();
    },

    async sendPromotion() {
      const me = SA.Auth.getCurrentUnit();
      if (!me || !me.parent_id) return SA.toast('ওপরের কোনো প্যারেন্ট ইউনিট যুক্ত নেই।');
      const candidates = buildPromotionCandidates(ST.promoTopN);
      if (!candidates.length) return SA.toast('পাঠানোর মতো কোনো বিজয়ী পাওয়া যায়নি।');

      // এক প্রতিযোগী একাধিক ইভেন্ট জিতলে তার ইভেন্টগুলো একত্রিত করে payload বানানো
      const byAth = new Map();
      candidates.forEach(c => {
        const a = c.athlete;
        if (!byAth.has(a.id)) {
          byAth.set(a.id, {
            source_athlete_id: a.id,
            name: a.name,
            name_bn: a.name_bn || '',
            father: a.father || '',
            dob: a.dob || null,
            cls: a.cls || '',
            pen: a.pen || '',
            mob: a.mob || '',
            cat: a.cat,
            sec: a.sec || '',
            events: [],
            origin: Object.assign({}, a.origin || {}, { [me.role]: me.name }),
            photo_url: a.photo_url || '',
            doc_url: a.doc_url || '',
            verified: !!a.verified
          });
        }
        const rec = byAth.get(a.id);
        if (!rec.events.includes(c.ev)) rec.events.push(c.ev);
      });

      const payload = [...byAth.values()];
      const promoId = `promo_${me.id}_to_${me.parent_id}_${Date.now().toString(36)}`;
      const row = {
        id: promoId,
        event_id: SA.DB.state.eventId || 1,
        from_unit_id: me.id,
        to_unit_id: me.parent_id,
        top_n: ST.promoTopN,
        payload,
        status: 'pending',
        created_by: SA.Auth.session ? SA.Auth.session.name : me.name,
        created_at: new Date().toISOString()
      };
      await SA.DB.upsert('sa_promotions', row);
      await SA.DB.logAudit(SA.Auth.session, 'promotion_send', 'sa_promotions', promoId, { to: me.parent_id, count: payload.length, topN: ST.promoTopN });
      SA.modal('⬆️ ওপরের স্তরে প্রমোশন পাঠানো হয়েছে ✔', `<p><b>${payload.length} জন</b> বিজয়ী প্রতিযোগীর তালিকা (ছবি, ডকুমেন্ট ও মূল পরিচয়সহ) ওপরের স্তরে সিঙ্ক করা হয়েছে।</p>`);
      SA.Shell.render();
    },

    async acceptPromotion(promoId) {
      const me = SA.Auth.getCurrentUnit();
      const p = (SA.DB.state.promotions || []).find(x => String(x.id) === String(promoId));
      if (!me || !p) return;
      let added = 0;
      for (const item of (p.payload || [])) {
        const newId = `pr_${me.id}_${item.source_athlete_id}`;
        const row = {
          id: newId,
          event_id: SA.DB.state.eventId || 1,
          unit_id: p.from_unit_id, // ওপরের স্তরের স্কোপে নিচের ইউনিটের নামেই থাকবে
          name: item.name,
          name_bn: item.name_bn || '',
          father: item.father || '',
          dob: item.dob || null,
          cls: item.cls || '',
          pen: item.pen || '',
          mob: item.mob || '',
          cat: item.cat,
          sec: item.sec || '',
          events: item.events || [],
          chest: '', // ওপরের স্তরের নতুন চেস্ট নম্বর জেনারেট হবে
          blind_code: '',
          origin: item.origin || {},
          photo_url: item.photo_url || '',
          doc_url: item.doc_url || '',
          verified: !!item.verified
        };
        await SA.DB.upsert('sa_athletes', row);
        added++;
      }
      p.status = 'accepted';
      p.accepted_by = SA.Auth.session ? SA.Auth.session.name : me.name;
      await SA.DB.upsert('sa_promotions', p);
      await SA.DB.logAudit(SA.Auth.session, 'promotion_accept', 'sa_promotions', p.id, { count: added });
      SA.toast(`${added} জন প্রমোটেড প্রতিযোগী গ্রহণ ও সিঙ্ক হয়েছে ✔`);
      SA.Shell.render();
    },

    async rejectPromotion(promoId) {
      const p = (SA.DB.state.promotions || []).find(x => String(x.id) === String(promoId));
      if (!p) return;
      p.status = 'rejected';
      await SA.DB.upsert('sa_promotions', p);
      SA.toast('প্রমোশন ব্যাচ ফেরত পাঠানো হয়েছে');
      SA.Shell.render();
    }
  };
})(window);


  SA.ResultsPromo.renderPublishedHomeCards = function(resultsList) {
    const list = Array.isArray(resultsList) ? resultsList.slice(0, 12) : [];
    if (!list.length) return '';
    return `<div class="cd" style="margin-top:12px">
      <h3>🏅 প্রকাশিত ফলাফল — PNG কার্ড ও WhatsApp শেয়ার</h3>
      <div class="row-gap" style="flex-wrap:wrap;gap:8px;margin-top:8px">
        ${list.map((r, idx) => {
          const title = SA.esc(`${r.cat || ''} ${r.sec || ''} — ${r.ev || 'ইভেন্ট'}`);
          const p1 = (r.p1 && (r.p1.name || r.p1)) || '-';
          const p2 = (r.p2 && (r.p2.name || r.p2)) || '-';
          const p3 = (r.p3 && (r.p3.name || r.p3)) || '-';
          return `<div class="stat-card" style="min-width:240px;flex:1;padding:10px">
            <div style="font-weight:700">${title}</div>
            <div class="mu" style="font-size:12px;margin-top:4px">🥇 ${SA.esc(String(p1))} • 🥈 ${SA.esc(String(p2))} • 🥉 ${SA.esc(String(p3))}</div>
            <div class="row-gap" style="margin-top:8px">
              <button type="button" class="b s p" onclick="SA.ResultsPromo.shareResultPngWhatsapp(${idx})">📲 WhatsApp PNG</button>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  };
  SA.ResultsPromo.shareResultPngWhatsapp = async function(idx) {
    const list = (SA.DB && SA.DB.state && SA.DB.state.results) || [];
    const r = list[idx];
    if (!r) return SA.toast('ফলাফল পাওয়া যায়নি');
    const c = document.createElement('canvas');
    c.width = 1080; c.height = 1080;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 1080, 1080);
    g.addColorStop(0, '#240E4F'); g.addColorStop(0.55, '#4C1D95'); g.addColorStop(1, '#120829');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1080);
    ctx.strokeStyle = '#E9C77B'; ctx.lineWidth = 10; ctx.strokeRect(36, 36, 1008, 1008);
    ctx.fillStyle = '#FDE68A'; ctx.font = 'bold 46px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('OFFICIAL SPORTS RESULT', 540, 140);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 54px sans-serif';
    ctx.fillText(`${r.cat || ''} ${r.sec || ''} — ${r.ev || ''}`, 540, 230);
    const items = [['1ST PLACE', r.p1, '#FACC15'], ['2ND PLACE', r.p2, '#E2E8F0'], ['3RD PLACE', r.p3, '#FDBA74']];
    items.forEach(([lbl, obj, col], i) => {
      const y = 360 + i * 195;
      ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(110, y, 860, 150);
      ctx.fillStyle = col; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(lbl, 150, y + 60);
      const chest = (obj && obj.chest) ? String(obj.chest).replace(/^#+/, '').trim() : '';
      const name = (obj && (obj.name || obj)) || '-';
      const clsSec = [obj && obj.class_label, obj && obj.section_label].filter(Boolean).join(' ');
      const meta = clsSec ? ` (${clsSec})` : '';
      ctx.fillStyle = '#FDE68A'; ctx.font = '900 54px sans-serif';
      if (chest) {
        ctx.fillText(chest, 150, y + 122);
        ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 40px sans-serif';
        ctx.fillText(`${name}${meta}`, 290, y + 118);
      } else {
        ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 40px sans-serif';
        ctx.fillText(`${name}${meta}`, 150, y + 118);
      }
    });
    const blob = await new Promise(res => c.toBlob(res, 'image/png'));
    const txt = `🏆 ফলাফল: ${r.cat || ''} ${r.sec || ''} — ${r.ev || ''}\n🥇 ১ম: ${(r.p1 && r.p1.name) || r.p1 || '-'}\n🥈 ২য়: ${(r.p2 && r.p2.name) || r.p2 || '-'}\n🥉 ৩য়: ${(r.p3 && r.p3.name) || r.p3 || '-'}`;
    try {
      const file = new File([blob], 'result-card.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Sports Result', text: txt });
        return;
      }
    } catch (_e) {}
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'result-card.png'; a.click();
    window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank');
  };


if (typeof window !== 'undefined' && !window.SA_shouldSkipSchoolInAnnouncement) {
  window.SA_shouldSkipSchoolInAnnouncement = function(mode, ev) {
    return String(mode || (ev && ev.mode) || '').toLowerCase() === 'intra';
  };
}


if (typeof window !== 'undefined' && window.SA_MicCheck && typeof window.addEventListener === 'function') {
  window.addEventListener('beforeprint', function() {
    window.SA_MicCheck.syncBeforePrint();
  });
}
