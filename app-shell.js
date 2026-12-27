
/* === Public Safe Athletes Loader (for Home Full-Screen List & Home PNG Photo Sync) === */
window.SA = window.SA || {};
SA.ensurePublicAthletesLoaded = async function (forceEventId) {
  try {
    const eid = Number(forceEventId || (SA.DB && SA.DB.state && SA.DB.state.eventId) || 1);
    const curAths = (SA.DB && SA.DB.state && SA.DB.state.athletes) || [];
    const hasForEv = curAths.some(a => !a.event_id || String(a.event_id) === String(eid));
    if (hasForEv && curAths.length > 0) return curAths;

    // 1. Try Supabase REST (safe public columns only: no phone/DOB/personal data)
    const cfg = SA.CONFIG || {};
    const supaUrl = cfg.SUPABASE_URL || cfg.SB_URL || cfg.supaUrl || (SA.DB && SA.DB.url) || '';
    const supaKey = cfg.SUPABASE_KEY || cfg.SB_KEY || cfg.SB_ANON_KEY || cfg.supaKey || (SA.DB && SA.DB.key) || '';
    if (supaUrl && supaKey) {
      try {
        const url = `${supaUrl}/rest/v1/sa_athletes?event_id=eq.${encodeURIComponent(eid)}&select=id,event_id,unit_id,name,name_bn,chest,cat,sec,cls,events,photo_url,origin&limit=1500`;
        const r = await fetch(url, {
          cache: 'no-store',
          headers: { apikey: supaKey, Authorization: `Bearer ${supaKey}` }
        });
        if (r && r.ok) {
          const rows = await r.json();
          if (Array.isArray(rows) && rows.length) {
            SA.DB.state.athletes = rows;
            return rows;
          }
        }
      } catch (_fe) {}
    }

    // 2. Fallback: IndexedDB local snapshot
    if (SA.IDB && SA.IDB.getAll) {
      const localRows = await SA.IDB.getAll('sa_athletes');
      if (Array.isArray(localRows) && localRows.length) {
        const filtered = localRows.filter(a => !a.event_id || String(a.event_id) === String(eid));
        if (filtered.length) {
          SA.DB.state.athletes = filtered;
          return filtered;
        }
      }
    }
  } catch (_e) {}
  return (SA.DB && SA.DB.state && SA.DB.state.athletes) || [];
};


/* === Global safety guard for isOwnSchool (fixes ReferenceError in Results tab) === */
try {
  if (typeof Object.getOwnPropertyDescriptor(window, 'isOwnSchool') === 'undefined') {
    Object.defineProperty(window, 'isOwnSchool', {
      configurable: true,
      get: function () {
        try {
          var ev = window.SA && SA.DB && SA.DB.getActiveEvent ? SA.DB.getActiveEvent() : null;
          return !!(ev && ev.mode === 'intra');
        } catch (_e) { return false; }
      }
    });
  }
} catch (_e) { window.isOwnSchool = false; }

/* ============================================================================
   Sports Arena v2.0 — ধাপ ২: কেন্দ্রীয় রাউটার, ডুয়েল লগইন ও ৬-ট্যাব / ৩-ট্যাব শেল
   ============================================================================ */
(function (global) {
  'use strict';

  const SA = (global.SA = global.SA || {});
  const $ = id => document.getElementById(id);

  const UI = {
    activeHome: 'home',
    activeTab: 'dash',
    loginEventId: 1,
    loginRole: 'owner',
    loginAs: 'admin',
    resSearch: ''
  };

  SA.toast = function (msg) {
    const el = $('sa-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(UI._toastT);
    UI._toastT = setTimeout(() => el.classList.remove('show'), 2800);
  };

  SA.modal = function (title, html) {
    const mb = $('mb');
    mb.className = '';
    mb.innerHTML = `<h2>${SA.esc(title)}</h2><div>${html}</div><div style="margin-top:14px;text-align:right"><button class="b p" onclick="document.getElementById('md').style.display='none'">ঠিক আছে</button></div>`;
    $('md').style.display = 'flex';
  };

  function updateHeader() {
    const ev = SA.DB.getActiveEvent();
    const s = SA.Auth.session;
    const tEl = $('sa-app-title'), subEl = $('sa-app-sub'), userSlot = $('sa-user-slot');
    if (tEl && ev) tEl.textContent = ev.name || 'বার্ষিক ক্রীড়া ও সাংস্কৃতিক প্রতিযোগিতা';
    if (subEl && ev) subEl.textContent = `${ev.sub_heading || 'Sports Arena'}${ev.event_year ? ' • ' + ev.event_year : ''}`;
    if (userSlot) {
      userSlot.innerHTML = s
        ? `<span class="badge info">${SA.CHAIN.LABELS[s.role] || s.role} (${s.sessionMode === 'entry' ? 'এন্ট্রি' : 'অ্যাডমিন'}): ${SA.esc(s.name)}</span>
           <button type="button" class="b s d" onclick="SA.Auth.logout()">লগআউট</button>`
        : '';
    }
    const syncPill = $('sa-sync-pill');
    if (syncPill) syncPill.style.display = s ? 'inline-flex' : 'none';
    if (SA.Biometric) SA.Biometric.updateTopbarButton();
  }

  function buildHomeContent(isPublic) {
    const events = SA.DB.state.events || [];
    const curEv = SA.DB.getActiveEvent() || {};
    const allRes = SA.DB.state.results || [];
    const allVenues = SA.DB.state.venues || [];
    const allMedia = SA.DB.state.media || [];
    const allNotices = allMedia.filter(m => m.kind === 'notice');
    const allGallery = allMedia.filter(m => m.kind === 'gallery');
    const curUnit = (SA.Auth && SA.Auth.getCurrentUnit && SA.Auth.getCurrentUnit()) || null;
    const modeInfo = SA.MODES[(curEv && curEv.mode) || 'chain'] || { label: 'চেইন মোড' };
    const venueTxt = (curUnit && curUnit.venue) || (allVenues[0] && allVenues[0].venue) || curEv.venue || '';
    const dateTxt = (curUnit && curUnit.event_date) || (allVenues[0] && allVenues[0].event_date) || curEv.event_date || '';
    const stageOn = !!(SA.StageProgram && SA.StageProgram.isTabEnabled && SA.StageProgram.isTabEnabled());
    const subParts = [
      curEv.sub_heading || venueTxt || '',
      dateTxt || (curEv.event_year ? String(curEv.event_year) : '')
    ].filter(Boolean);
    const heroSubLine = subParts.join(' • ') || 'Sports Arena';

    // পয়েন্ট লিডারবোর্ড হিসাব (ড্যাশবোর্ড ও ফলাফল ট্যাবের জন্য)
    const ptMap = {};
    const ptArr = (SA.CONFIG && SA.CONFIG.POINTS) || [5, 3, 1];
    allRes.forEach(r => {
      (r.winners || []).forEach(w => {
        const sch = String(w.school || w.unit || w.unit_name || '').trim();
        if (!sch) return;
        const p = ptArr[(Number(w.pos) || 4) - 1] || 0;
        ptMap[sch] = ptMap[sch] || { name: sch, pts: 0, p1: 0, p2: 0, p3: 0 };
        ptMap[sch].pts += p;
        if (Number(w.pos) === 1) ptMap[sch].p1++;
        else if (Number(w.pos) === 2) ptMap[sch].p2++;
        else if (Number(w.pos) === 3) ptMap[sch].p3++;
      });
    });
    const rankedUnits = Object.values(ptMap).sort((a, b) => (b.pts - a.pts) || (b.p1 - a.p1) || a.name.localeCompare(b.name));
    const topUnit = rankedUnits[0] || null;
    const maxPts = topUnit ? Math.max(1, topUnit.pts) : 1;

    // লগইন থাকা অবস্থায় হোম ট্যাবে গেলে পাবলিক ড্যাশবোর্ড/ফলাফল/বিচারক/গ্যালারি দেখার ৪টি টাইল
    const authFeedTiles = isPublic
      ? ''
      : `<div class="tiles">${SA.TABS.homeTiles.filter(t => t.id !== 'login').map(t =>
          `<button type="button" class="tile${UI.activeHome === t.id ? ' on' : ''}" onclick="SA.Shell.setHome('${t.id}')"><span class="ti">${t.icon}</span>${t.label}</button>`
        ).join('')}</div>`;

    // হোমে কিছুই খোলা থাকবে না — সম্পূর্ণ প্লেন ও মিনিমাল থাকবে; যেকোনো ট্যাবে চাপলে ভেতরের তথ্য খুলবে
    let panel = '';
    if (!UI.activeHome || UI.activeHome === 'home') {
      panel = `
        <div class="hm-micro-bar">
          <div class="hm-micro-left">
            <span>🏟️ Sports Arena</span>
            <span class="hm-micro-sep"></span>
            <span class="mu" style="font-weight:700">v${SA.esc((SA.CONFIG && SA.CONFIG.VERSION) || '2.25')}</span>
            ${events.length > 1 ? `<select onchange="SA.Shell.switchPublicEvent(+this.value)" style="width:auto;max-width:210px;min-height:28px;padding:2px 6px;margin:0;font-size:11.5px;font-weight:700;border-radius:8px;border:1px solid var(--acc);background:var(--cd-solid);color:var(--h)">${events.map(e => `<option value="${e.id}"${String(e.id) === String(curEv.id) ? ' selected' : ''}>🏟️ ${SA.esc(e.name)}</option>`).join('')}</select>` : ''}
            ${allRes.length ? `<button type="button" class="hm-micro-link" onclick="SA.Shell.setHome('overview')">📊 ${allRes.length}টি ফলাফল</button>` : ''}
            ${allNotices.length ? `<button type="button" class="hm-micro-link" onclick="SA.Shell.setHome('gal')">📎 ${allNotices.length} নোটিশ</button>` : ''}
            ${(SA.LiveTTS && SA.LiveTTS.openScoreboard && (!SA.LiveTTS.isPublicLiveEnabled || SA.LiveTTS.isPublicLiveEnabled())) ? `<button type="button" class="hm-micro-link" style="background:var(--a1);color:#fff;border-color:var(--acc);font-weight:700" onclick="SA.LiveTTS.openScoreboard()">📺 লাইভ ফুল স্ক্রিন</button>` : ''}
          </div>
          <div class="row-gap">
            <button type="button" class="hm-micro-link" onclick="SA.CrowdShield && SA.CrowdShield.manualRefresh()" title="সর্বশেষ ফলাফল আপডেট করুন">🔄 আপডেট</button>
            <a class="hm-micro-link" target="_blank" href="https://wa.me/${SA.CONFIG.CONTACT_WA}">💬 সহায়তা</a>
            <a class="hm-micro-link" href="tel:+${SA.CONFIG.CONTACT_WA}">📞 কল</a>
          </div>
        </div>`;
    } else if (UI.activeHome === 'overview') {
      // '📊 লাইভ ড্যাশবোর্ড' ট্যাবে চাপলেই আগের সব ওভারভিউ তথ্য, KPI, পডিয়াম, লিডারবোর্ড ও গ্যালারি খুলবে
      const latestRes = allRes.slice(-3).reverse();
      const fourthAction = SA.Auth.session
        ? `<button type="button" class="hm-action" onclick="SA.Shell.setTab('${stageOn ? 'stage' : (SA.Auth.isAdminSession() ? 'dash' : 'entry')}')">
            <span class="hm-act-ico">${stageOn ? '🎭' : (SA.Auth.isAdminSession() ? '🏛️' : '✍️')}</span>
            <span class="hm-act-body">
              <div class="hm-act-title">${stageOn ? 'অনুষ্ঠান পরিচালনা' : (SA.Auth.isAdminSession() ? 'অ্যাডমিন ড্যাশবোর্ড' : 'প্রতিযোগী এন্ট্রি')}</div>
              <div class="hm-act-desc">${stageOn ? 'মঞ্চ সূচি, বরণ ও মাইকিং' : 'ইউনিট, চেস্ট ও শিট পরিচালনা'}</div>
            </span>
            <span class="hm-act-arr">→</span>
          </button>`
        : `<button type="button" class="hm-action" onclick="SA.Shell.setHome('login')">
            <span class="hm-act-ico">🔐</span>
            <span class="hm-act-body">
              <div class="hm-act-title">অ্যাডমিন / এন্ট্রি লগইন</div>
              <div class="hm-act-desc">পিন বা ১-ট্যাপ ফিঙ্গারপ্রিন্ট</div>
            </span>
            <span class="hm-act-arr">→</span>
          </button>`;

      panel = `
        <div class="hm-panel">
          <div class="hm-panel-head">
            <div>
              <h2>📊 লাইভ ড্যাশবোর্ড ও সারসংক্ষেপ</h2>
              <div class="mu">${SA.esc(modeInfo.label)}${venueTxt ? ' • ' + SA.esc(venueTxt) : ''}${dateTxt ? ' • ' + SA.esc(dateTxt) : ''}</div>
            </div>
            <div class="row-gap" style="gap:6px"><button type="button" class="b s p" onclick="SA.LiveTTS && SA.LiveTTS.openScoreboard()">📺 লাইভ ফুল স্ক্রিন</button><button type="button" class="b s" onclick="SA.Shell.goHome()">✕ বন্ধ</button></div>
          </div>

          <!-- ৪টি প্লেন স্ট্যাটাস কার্ড -->
          <div class="hm-stats">
            <div class="hm-kpi" onclick="SA.Shell.setHome('res')">
              <div class="hm-kpi-top">
                <span class="hm-kpi-lbl">প্রকাশিত ফলাফল</span>
                <span class="hm-kpi-ico">🏆</span>
              </div>
              <div class="hm-kpi-val">${allRes.length}টি ইভেন্ট</div>
              <div class="hm-kpi-sub">${allRes.length ? 'বিস্তারিত ফলাফল দেখুন →' : 'ফলাফল প্রকাশ হলেই দেখাবে'}</div>
            </div>

            <div class="hm-kpi" onclick="SA.Shell.setHome('res')">
              <div class="hm-kpi-top">
                <span class="hm-kpi-lbl">শীর্ষ বিদ্যালয় / ইউনিট</span>
                <span class="hm-kpi-ico">🥇</span>
              </div>
              <div class="hm-kpi-val" title="${SA.esc(topUnit ? topUnit.name : '')}">${topUnit ? SA.esc(topUnit.name) : 'স্কোরবোর্ড প্রস্তুত'}</div>
              <div class="hm-kpi-sub">${topUnit ? `মোট ${topUnit.pts} পয়েন্ট • ${topUnit.p1} স্বর্ণ` : 'প্রথম ফলাফল এলেই র‍্যাঙ্কিং'}</div>
            </div>

            <div class="hm-kpi" onclick="SA.Shell.setHome('res')">
              <div class="hm-kpi-top">
                <span class="hm-kpi-lbl">ভেন্যু ও তারিখ</span>
                <span class="hm-kpi-ico">📍</span>
              </div>
              <div class="hm-kpi-val" title="${SA.esc(venueTxt)}">${venueTxt ? SA.esc(venueTxt) : 'ভেন্যু সূচি'}</div>
              <div class="hm-kpi-sub">${dateTxt ? '📅 ' + SA.esc(dateTxt) : (allVenues.length ? allVenues.length + 'টি ভেন্যু যুক্ত' : modeInfo.label)}</div>
            </div>

            <div class="hm-kpi" onclick="SA.Shell.setHome('gal')">
              <div class="hm-kpi-top">
                <span class="hm-kpi-lbl">নোটিশ ও গ্যালারি</span>
                <span class="hm-kpi-ico">🖼️</span>
              </div>
              <div class="hm-kpi-val">${allNotices.length} নোটিশ • ${allGallery.length} ছবি</div>
              <div class="hm-kpi-sub">অফিশিয়াল বিজ্ঞপ্তি ও অ্যালবাম</div>
            </div>
          </div>

          <!-- ৪টি কুইক অ্যাকশন কার্ড -->
          <div class="hm-act-grid">
            <button type="button" class="hm-action" onclick="SA.Shell.setHome('res')">
              <span class="hm-act-ico">🏆</span>
              <span class="hm-act-body">
                <div class="hm-act-title">লাইভ ফলাফল ও সার্চ</div>
                <div class="hm-act-desc">ইভেন্টভিত্তিক বিজয়ী ও ভেন্যু</div>
              </span>
              <span class="hm-act-arr">→</span>
            </button>

            <button type="button" class="hm-action" onclick="SA.Shell.setHome('panel')">
              <span class="hm-act-ico">⚖️</span>
              <span class="hm-act-body">
                <div class="hm-act-title">বিচারক ও কলিং প্যানেল</div>
                <div class="hm-act-desc">পিন দিয়ে সরাসরি নম্বর এন্ট্রি</div>
              </span>
              <span class="hm-act-arr">→</span>
            </button>

            <button type="button" class="hm-action" onclick="SA.QR.openScanner('auto')">
              <span class="hm-act-ico">📷</span>
              <span class="hm-act-body">
                <div class="hm-act-title">QR যাচাই ও স্ক্যান</div>
                <div class="hm-act-desc">চেস্ট কার্ড ও সার্টিফিকেট যাচাই</div>
              </span>
              <span class="hm-act-arr">→</span>
            </button>

            ${fourthAction}
          </div>

          <hr class="hm-divider">

          <!-- সর্বশেষ ফলাফল ও লাইভ লিডারবোর্ড -->
          <div class="hm-split">
            <div>
              <div class="hm-sec-head">
                <h3>🏅 সর্বশেষ প্রকাশিত ফলাফল</h3>
                <button type="button" class="b s" onclick="SA.Shell.setHome('res')">সব দেখুন →</button>
              </div>
              ${latestRes.length ? latestRes.map(r => `
                <div class="hm-pod-card" style="cursor:pointer" onclick="SA.ResultCardPopup && SA.ResultCardPopup.openById('${SA.esc(r.id)}')">
                  <div class="hm-pod-ev">
                    <span>${SA.Rules.catLabel(r.cat)} ${SA.Rules.secLabel(r.cat, r.sec, false)} — ${SA.esc(r.ev)}</span>
                    <span class="row-gap" style="gap:4px">
                      ${r.unit_name ? `<span class="badge">${SA.esc(r.unit_name)}</span>` : ''}
                      <span class="badge ok" style="font-size:10.5px">🖼️ PNG কার্ড</span>
                    </span>
                  </div>
                  ${(r.winners || []).slice(0, 3).map(w => `
                    <div class="hm-pod-row">
                      <span class="hm-pod-pos">${w.pos === 1 ? '🥇 ১ম' : w.pos === 2 ? '🥈 ২য়' : '🥉 ৩য়'}</span>
                      <span class="hm-pod-name">${w.chest ? '#' + SA.esc(w.chest) + ' ' : ''}${SA.esc(w.name_bn || w.name || '')}</span>
                      ${curEv && curEv.mode === 'intra' ? '' : `<span class="hm-pod-sch">${SA.esc(w.school || w.unit || '')}</span>`}
                    </div>`).join('')}
                </div>`).join('') : `
                <div class="hm-pod-card" style="text-align:center;padding:18px 12px">
                  <div style="font-size:26px;margin-bottom:4px">🏁</div>
                  <div style="font-weight:800;color:var(--h)">ফলাফল প্রকাশের জন্য প্রস্তুত</div>
                  <div class="mu" style="margin:4px 0 10px">বিচারকেরা ফলাফল প্রকাশ করলেই এখানে ১ম, ২য় ও ৩য় স্থানাধিকারীর তালিকা চলে আসবে।</div>
                  <button type="button" class="b s p" onclick="SA.Shell.setHome('panel')">⚖️ বিচারক প্যানেলে যান</button>
                </div>`}
            </div>

            <div>
              <div class="hm-sec-head">
                <h3>📈 লাইভ পয়েন্ট লিডারবোর্ড</h3>
                <span class="badge">${rankedUnits.length ? 'শীর্ষ ' + Math.min(4, rankedUnits.length) : 'লাইভ'}</span>
              </div>
              ${rankedUnits.length ? rankedUnits.slice(0, 4).map((u, idx) => `
                <div class="hm-lb-row">
                  <div class="hm-lb-top">
                    <span><b>${idx + 1}.</b> ${SA.esc(u.name)}</span>
                    <span class="badge">${u.pts} পয়েন্ট</span>
                  </div>
                  <div class="hm-lb-track"><div class="hm-lb-bar" style="width:${Math.max(12, Math.round((u.pts / maxPts) * 100))}%"></div></div>
                </div>`).join('') : `
                <div class="hm-lb-row">
                  <div class="hm-lb-top"><span>🥇 ১ম = ৫ পয়েন্ট • 🥈 ২য় = ৩ • 🥉 ৩য় = ১</span></div>
                  <div class="mu" style="margin-top:4px">ফলাফল প্রকাশ হলেই বিদ্যালয়/ইউনিট অনুযায়ী পয়েন্ট বার এখানে স্বয়ংক্রিয়ভাবে আপডেট হবে।</div>
                </div>`}

              ${allNotices.length ? `
                <hr class="hm-divider">
                <div class="hm-sec-head">
                  <h3>📎 সাম্প্রতিক নোটিশ</h3>
                  <button type="button" class="b s" onclick="SA.Shell.setHome('gal')">সব নোটিশ</button>
                </div>
                ${allNotices.slice(0, 3).map(n => `
                  <a class="hm-notice-item" href="${SA.esc(n.public_url)}" target="_blank">
                    <span>📄</span>
                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${SA.esc(n.original_name || 'অফিশিয়াল নোটিশ')}</span>
                  </a>`).join('')}` : ''}
            </div>
          </div>

          ${allGallery.length ? `
            <hr class="hm-divider">
            <div class="hm-sec-head">
              <h3>🖼️ গ্যালারি প্রিভিউ</h3>
              <button type="button" class="b s" onclick="SA.Shell.setHome('gal')">সব ছবি (${allGallery.length}) →</button>
            </div>
            <div class="hm-gal-row">
              ${allGallery.slice(0, 4).map(g => `<a href="${SA.esc(g.public_url)}" target="_blank"><img class="hm-gal-thumb" src="${SA.esc(g.public_url)}" loading="lazy" alt="Gallery"></a>`).join('')}
            </div>` : ''}

          <hr class="hm-divider">
          <div class="row-between">
            <div class="mu">সহায়তা ও নতুন সেটআপ: <b>${SA.esc(SA.CONFIG.CONTACT_WA)}</b></div>
            <div class="row-gap">
              <a class="b s p" style="text-decoration:none" target="_blank" href="https://wa.me/${SA.CONFIG.CONTACT_WA}">💬 WhatsApp</a>
              <a class="b s" style="text-decoration:none" href="tel:+${SA.CONFIG.CONTACT_WA}">📞 কল করুন</a>
              <button type="button" class="b s" onclick="SA.Theme.openPicker()">🎨 ৫টি থিম</button>
            </div>
          </div>
        </div>`;
    } else if (UI.activeHome === 'login') {
      const roles = SA.Auth.allowedRolesForEvent();
      if (!roles.includes(UI.loginRole)) UI.loginRole = roles[0];
      const showDual = !['owner', 'school', 'house'].includes(UI.loginRole) || ((curEv.mode === 'intra' || curEv.mode === 'inter') && UI.loginRole === 'school');

      const bioCfg = SA.Biometric ? SA.Biometric.getConfig() : {};
      const bioQl = (SA.Biometric && SA.Biometric.hasQuickLogin()) ? bioCfg.quickLogin : null;
      panel = `
        <div class="hm-panel">
          <div class="hm-panel-head">
            <h2>🔐 অ্যাডমিন ও এন্ট্রি-অ্যাডমিন লগইন</h2>
            <button type="button" class="b s" onclick="SA.Shell.goHome()">✕ বন্ধ</button>
          </div>
          ${bioQl ? `
            <div class="bio-quick-box">
              <div>
                <div style="font-weight:700;color:var(--h)">👆 ফিঙ্গারপ্রিন্ট কুইক-লগইন প্রস্তুত</div>
                <div class="mu">${SA.esc(bioQl.name)} • ${SA.CHAIN.LABELS[bioQl.role] || bioQl.role} (${bioQl.sessionMode === 'entry' ? 'এন্ট্রি' : 'অ্যাডমিন'})</div>
              </div>
              <button type="button" class="b p" onclick="SA.Biometric.loginWithFingerprint()">👆 ফিঙ্গারপ্রিন্ট দিয়ে লগইন</button>
            </div>` : ''}
          <p class="mu" style="margin-top:0">একই ইউনিটের জন্য অ্যাডমিন পিন দিয়ে নিজের খেলা পরিচালনা এবং এন্ট্রি পিন দিয়ে ওপরের স্তরে তথ্য ও প্রমোশন সিঙ্ক করা যাবে।</p>
          <div class="grid-2">
            <div>
              <label class="mu">আয়োজন নির্বাচন করুন</label>
              <select id="lg-ev" onchange="SA.Shell.onLoginEventChange(+this.value)">
                ${events.map(e => `<option value="${e.id}"${String(e.id) === String(curEv.id) ? ' selected' : ''}>${SA.esc(e.name)} (${SA.MODES[e.mode || 'chain'].label})</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="mu">আপনার স্তর</label>
              <select id="lg-role" onchange="SA.Shell.onLoginRoleChange(this.value)">
                ${roles.map(r => `<option value="${r}"${r === UI.loginRole ? ' selected' : ''}>${SA.CHAIN.LABELS[r] || r}${r === 'owner' ? ' (মাস্টার পাসওয়ার্ড)' : ' (৪-ডিজিট পিন)'}</option>`).join('')}
              </select>
            </div>
          </div>

          ${showDual ? `
            <div class="chip-row" style="margin:6px 0 8px">
              <span class="mu" style="font-weight:700">লগইন ভূমিকা:</span>
              <button type="button" class="b s${UI.loginAs === 'admin' ? ' on' : ''}" onclick="SA.Shell.setLoginAs('admin')">🏛️ ইউনিট অ্যাডমিন (৬ ট্যাব — চেস্ট/ইভেন্ট শিট)</button>
              <button type="button" class="b s${UI.loginAs === 'entry' ? ' on' : ''}" onclick="SA.Shell.setLoginAs('entry')">✍️ এন্ট্রি-অ্যাডমিন (৩ ট্যাব — তালিকা জমা)</button>
            </div>
            ${(curEv.mode === 'intra' || curEv.mode === 'inter') && UI.loginRole === 'school' ? `<div class="mu" style="margin-bottom:6px">💡 ${curEv.mode === 'intra' ? 'ইন্ট্রা-স্কুল মোডে স্কুল নিজেই ৬-ট্যাব অ্যাডমিন হিসেবে চেস্ট কার্ড, ইভেন্ট শিট ও সার্টিফিকেট পরিচালনা করবে।' : 'ইন্টার-স্কুল মোডে আয়োজক স্কুল ৬-ট্যাব অ্যাডমিন এবং অংশগ্রহণকারী স্কুলগুলো ৩-ট্যাব এন্ট্রি-অ্যাডমিন হিসেবে লগইন করবে।'}</div>` : ''}` : ''}

          <div class="grid-2">
            <input id="lg-id" placeholder="${UI.loginRole === 'owner' ? 'অ্যাডমিন আইডি (যেমন: asraful)' : 'ইউনিট আইডি (যেমন: GP_DASPUR_101)'}" value="${UI.loginRole === 'owner' ? 'asraful' : ''}" autocapitalize="off" autocomplete="off">
            <input id="lg-pin" type="password" placeholder="${UI.loginRole === 'owner' ? 'মাস্টার পাসওয়ার্ড দিন' : '৪-ডিজিট পিন দিন'}" onkeydown="if(event.key==='Enter')SA.Shell.doLogin()">
          </div>
          <div class="row-gap">
            <button type="button" class="b p" onclick="SA.Shell.doLogin()">🔐 লগইন করুন</button>
            <button type="button" class="b s" onclick="SA.Biometric.openSettingsModal()">👆 ফিঙ্গারপ্রিন্ট / অ্যাপ লক</button>
            <button type="button" class="b s" onclick="SA.Shell.checkDb()">🔌 Supabase v2 যাচাই</button>
          </div>
          <p class="mu" style="margin-top:8px;margin-bottom:0">টিপস: একবার পিন দিয়ে লগইন করার পর পাশের <b>"👆 ফিঙ্গারপ্রিন্ট / অ্যাপ লক"</b> বাটনে ক্লিক করে ১-ট্যাপ ফিঙ্গারপ্রিন্ট লগইন ও অ্যাপ লক চালু করতে পারবেন।</p>
        </div>`;
    } else if (UI.activeHome === 'res') {
      const q = String(UI.resSearch || '').trim().toLowerCase();
      const filteredRes = q ? allRes.filter(r => {
        const hay = [
          r.ev, r.unit_name, SA.Rules.catLabel(r.cat), SA.Rules.secLabel(r.cat, r.sec, false),
          ...(r.winners || []).map(w => `${w.chest || ''} ${w.name || ''} ${w.name_bn || ''} ${w.school || ''} ${w.unit || ''}`)
        ].join(' ').toLowerCase();
        return hay.includes(q);
      }) : allRes;

      panel = `
        <div class="hm-panel">
          <div class="hm-panel-head">
            <div>
              <h2>🏆 লাইভ পাবলিক ফলাফল, লিডারবোর্ড ও ভেন্যু</h2>
              <div class="mu">এখানে শুধু ফলাফল ও ভেন্যু দেখাবে — ব্যক্তিগত তথ্য পাবলিক ফিডে দেখানো হয় না।</div>
            </div>
            <button type="button" class="b s" onclick="SA.Shell.goHome()">✕ বন্ধ</button>
          </div>

          <input id="hm-res-q" value="${SA.esc(UI.resSearch)}" placeholder="🔍 প্রতিযোগী, চেস্ট নম্বর, বিদ্যালয় বা ইভেন্টের নাম লিখে খুঁজুন..." oninput="SA.Shell.setResSearch(this.value)">

          <div class="hm-split" style="margin-top:10px">
            <div>
              <div class="hm-sec-head">
                <h3>🏅 প্রকাশিত ফলাফল (${filteredRes.length})</h3>
              </div>
              ${filteredRes.length ? filteredRes.slice().reverse().map(r => `
                <div class="hm-pod-card" style="cursor:pointer" onclick="SA.ResultCardPopup && SA.ResultCardPopup.openById('${SA.esc(r.id)}')">
                  <div class="hm-pod-ev">
                    <span>${SA.Rules.catLabel(r.cat)} ${SA.Rules.secLabel(r.cat, r.sec, false)} — ${SA.esc(r.ev)}</span>
                    <span class="row-gap" style="gap:4px">
                      ${r.unit_name ? `<span class="badge">${SA.esc(r.unit_name)}</span>` : ''}
                      <span class="badge ok" style="font-size:10.5px">🖼️ PNG কার্ড</span>
                    </span>
                  </div>
                  ${(r.winners || []).map(w => `
                    <div class="hm-pod-row">
                      <span class="hm-pod-pos">${w.pos === 1 ? '🥇 ১ম' : w.pos === 2 ? '🥈 ২য়' : w.pos === 3 ? '🥉 ৩য়' : (w.pos + 'ম')}</span>
                      <span class="hm-pod-name">${w.chest ? '#' + SA.esc(w.chest) + ' ' : ''}${SA.esc(w.name_bn || w.name || '')}</span>
                      <span class="hm-pod-sch">${SA.esc(w.school || w.unit || '')}</span>
                    </div>`).join('')}
                </div>`).join('') : `<p class="mu">${q ? 'এই খোঁজে কোনো ফলাফল পাওয়া যায়নি।' : 'এখনও কোনো ফলাফল প্রকাশিত হয়নি।'}</p>`}
            </div>

            <div>
              <div class="hm-sec-head">
                <h3>📊 লাইভ পয়েন্ট লিডারবোর্ড</h3>
              </div>
              ${rankedUnits.length ? rankedUnits.slice(0, 8).map((u, idx) => `
                <div class="hm-lb-row">
                  <div class="hm-lb-top">
                    <span><b>${idx + 1}.</b> ${SA.esc(u.name)}</span>
                    <span class="badge">${u.pts} পয়েন্ট</span>
                  </div>
                  <div class="hm-lb-track"><div class="hm-lb-bar" style="width:${Math.max(12, Math.round((u.pts / maxPts) * 100))}%"></div></div>
                </div>`).join('') : '<p class="mu">ফলাফল প্রকাশ হলেই পয়েন্ট তালিকা এখানে দেখাবে।</p>'}

              ${allVenues.length ? `
                <hr class="hm-divider">
                <div class="hm-sec-head"><h3>📍 ভেন্যু ও তারিখ</h3></div>
                ${allVenues.map(v => `
                  <div class="hm-pod-card" style="padding:9px 11px">
                    <b>${SA.esc(v.name)}</b> <span class="badge">${SA.CHAIN.LABELS[v.role] || v.role}</span><br>
                    <span class="mu">ভেন্যু: ${SA.esc(v.venue)} • তারিখ: ${SA.esc(v.event_date)}</span>
                  </div>`).join('')}` : ''}
            </div>
          </div>
        </div>`;
    } else if (UI.activeHome === 'panel') {
      panel = SA.LiveTTS.renderHomePanelTile();
    } else {
      panel = `
        <div class="hm-panel">
          <div class="hm-panel-head">
            <h2>🖼️ নোটিশ, গ্যালারি ও যোগাযোগ</h2>
            <button type="button" class="b s" onclick="SA.Shell.goHome()">✕ বন্ধ</button>
          </div>
          ${allNotices.length ? `
            <div class="hm-sec-head"><h3>📎 অফিশিয়াল নোটিশ (${allNotices.length})</h3></div>
            ${allNotices.map(n => `
              <a class="hm-notice-item" href="${SA.esc(n.public_url)}" target="_blank">
                <span>📄</span>
                <span>${SA.esc(n.original_name || 'Notice')}</span>
              </a>`).join('')}
            <hr class="hm-divider">` : ''}

          <div class="hm-sec-head"><h3>🖼️ গ্যালারি (${allGallery.length})</h3></div>
          ${allGallery.length ? `<div class="grid-3">${allGallery.map(g => `<a href="${SA.esc(g.public_url)}" target="_blank"><img src="${SA.esc(g.public_url)}" loading="lazy" style="width:100%;height:175px;object-fit:cover;border-radius:12px;border:1px solid var(--bd)"></a>`).join('')}</div>` : '<p class="mu">অ্যাডমিন গ্যালারি ছবি আপলোড করলে এখানে দেখাবে।</p>'}

          <hr class="hm-divider">
          <div class="hm-sec-head"><h3>☎️ যোগাযোগ ও অ্যাপ সহায়তা</h3></div>
          <p class="mu" style="margin:0 0 8px">যেকোনো সহায়তা বা নতুন স্কুল/জিপি/সার্কেল সেটআপের জন্য যোগাযোগ করুন: <b>${SA.CONFIG.CONTACT_WA}</b></p>
          <div class="row-gap">
            <a class="b s p" style="text-decoration:none" target="_blank" href="https://wa.me/${SA.CONFIG.CONTACT_WA}">💬 WhatsApp</a>
            <a class="b s" style="text-decoration:none" href="tel:+${SA.CONFIG.CONTACT_WA}">📞 কল করুন</a>
          </div>
        </div>`;
    }

    const tabIconColors = {
      home: 'ico-purple',
      overview: 'ico-cyan',
      res: 'ico-gold',
      login: 'ico-pink',
      panel: 'ico-teal',
      gal: 'ico-blue',
      super: 'ico-gold'
    };
    const publicTabs = isPublic
      ? `<div class="tabs sa-glass-tabs${(SA.TABS.homeTiles.length + 1) % 2 === 1 ? ' odd-count' : ''}">
          <button type="button" class="b sa-glass-tab home-tab${(!UI.activeHome || UI.activeHome === 'home') ? ' on' : ''}" data-tab-id="home" data-sa-home-tab="1" onclick="SA.Shell.goHome()">
            <span class="sa-tab-ico ico-purple">🏠</span>
            <span class="sa-tab-lbl">হোম</span>
          </button>
          ${SA.TABS.homeTiles.map(t =>
            `<button type="button" class="b sa-glass-tab${UI.activeHome === t.id ? ' on' : ''}" data-tab-id="${t.id}" onclick="SA.Shell.setHome('${t.id}')">
              <span class="sa-tab-ico ${tabIconColors[t.id] || 'ico-purple'}">${t.icon}</span>
              <span class="sa-tab-lbl">${t.label}</span>
            </button>`
          ).join('')}
        </div>`
      : '';

    const heroYear = curEv.event_year ? String(curEv.event_year) : String(new Date().getFullYear());
    const heroShortTitle = curEv.name ? SA.esc(curEv.name) : 'ক্রীড়া ও সাংস্কৃতিক প্রতিযোগিতা';

    return `
      <div class="cd hero sa-hero-v3" data-sa-home-shell="1">
        <div class="sa-hero-swoosh" aria-hidden="true"></div>
        <div class="runw sa-hero-runners">
          <span class="kid-wrap b-wrap">
            <img class="kid" src="${SA.Theme.resolveAsset('runner-boy.webp')}" alt="Boy Runner">
            <span class="kid-shd b-shd"></span>
          </span>
          <span class="kid-wrap g-wrap">
            <img class="kid g" src="${SA.Theme.resolveAsset('runner-girl.webp')}" alt="Girl Runner">
            <span class="kid-shd g-shd"></span>
          </span>
        </div>
        <div class="tx sa-hero-copy">
          <div class="sa-hero-trophy" aria-hidden="true">🏆</div>
          <div class="sa-hero-trophy-bar" aria-hidden="true"></div>
          <div class="sa-hero-main-title">${heroShortTitle}</div>
          <div class="sa-hero-year-pill">${SA.esc(heroYear)}</div>
        </div>
      </div>
      ${publicTabs}
      ${authFeedTiles}
      ${panel}`;
  }

  function renderHome() {
    const base = buildHomeContent(true);
    try {
      const resList = (SA.DB && SA.DB.state && SA.DB.state.results) || [];
      const cards = (SA.ResultCardPopup && SA.ResultCardPopup.renderHomeGrid)
        ? SA.ResultCardPopup.renderHomeGrid(resList)
        : ((SA.ResultsPromo && SA.ResultsPromo.renderPublishedHomeCards) ? SA.ResultsPromo.renderPublishedHomeCards(resList) : '');
      return base + cards;
    } catch (_e) { return base; }
  }

  function renderAuthenticated() {
    const isAdmin = SA.Auth.isAdminSession();
    const curSess = (SA.Auth && SA.Auth.session) || null;
    const isSuper = !!(curSess && curSess.role === 'owner');
    const baseTabs = isAdmin ? SA.TABS.admin : SA.TABS.entry;
    let tabs = (isAdmin && SA.StageProgram && SA.StageProgram.isTabEnabled())
      ? baseTabs.concat([{ id: 'stage', icon: '🎭', label: 'অনুষ্ঠান পরিচালনা' }])
      : baseTabs;
    if (isSuper) {
      tabs = tabs.concat([{ id: 'super', icon: '👑', label: 'সুপার অ্যাডমিন' }]);
    }
    if (!tabs.some(t => t.id === UI.activeTab)) UI.activeTab = tabs[0].id;

    const nav = `<div class="tabs${tabs.length % 2 === 1 ? ' odd-count' : ''}">${tabs.map(t =>
      `<button type="button" class="b${t.id === 'home' ? ' home-tab' : ''}${UI.activeTab === t.id ? ' on' : ''}" data-tab-id="${t.id}"${t.id === 'home' ? ' data-sa-home-tab="1"' : ''} onclick="SA.Shell.setTab('${t.id}')">${t.icon} ${t.label}</button>`
    ).join('')}</div>`;

    let body = '';
    if (UI.activeTab === 'home') {
      body = buildHomeContent(false);
    } else if (UI.activeTab === 'stage' && SA.StageProgram && SA.StageProgram.isTabEnabled()) {
      body = SA.StageProgram.renderStageTab();
    } else if (isAdmin) {
      if (UI.activeTab === 'super') {
      const uList = (SA.DB && SA.DB.state && SA.DB.state.units) || [];
      const unlockedCnt = uList.filter(u => u && u.role !== 'owner' && !u.locked).length;
      const chestLockedCnt = uList.filter(u => u && u.chest_locked).length;
      const blockedCnt = uList.filter(u => u && u.blocked).length;
      const evObj = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || {};
      const sheetRows = ((SA.EVENTS && SA.EVENTS.INTER_SCHOOL_SHEET_EVENTS) || []).map(r =>
        `<tr><td><b>${SA.esc(r.stage)}</b></td><td>${SA.esc((r.boys || []).join(', '))}</td><td>${SA.esc((r.girls || []).join(', '))}</td><td>${SA.esc(r.distance || '')}</td></tr>`
      ).join('');
      html += `
        <div class="card">
          <div class="row-between">
            <div>
              <h2 style="margin:0">👑 সুপার অ্যাডমিন কন্ট্রোল (Owner)</h2>
              <div class="mu">সক্রিয় ইভেন্ট: <b>${SA.esc(evObj.name || evObj.title || '—')}</b> • মোট ইউনিট: <b>${uList.length}</b> • আনলকড: <b>${unlockedCnt}</b> • চেস্ট লকড: <b>${chestLockedCnt}</b> • ব্লকড: <b>${blockedCnt}</b></div>
            </div>
            <div class="row-gap">
              <button type="button" class="b s p" onclick="SA.Shell.setTab('dash')">🏛️ ড্যাশবোর্ড ও ইউনিট</button>
              <button type="button" class="b s" onclick="SA.AdminUI && SA.AdminUI.showInterSchoolSheetModal && SA.AdminUI.showInterSchoolSheetModal()">📋 L.K.G–VII+VIII শিট</button>
            </div>
          </div>
          <div class="grid-3" style="margin-top:12px;gap:10px">
            <div class="unit-card">
              <div class="mu">মাস্টার পাসওয়ার্ড</div>
              <div class="row-gap" style="margin-top:6px">
                <input id="super-new-pin" type="password" placeholder="নতুন পাসওয়ার্ড (৬+ অক্ষর)" style="flex:1;min-width:140px">
                <button type="button" class="b s p" onclick="var inp=document.getElementById('super-new-pin');var o=document.getElementById('ow-new-pin');if(inp&&o){o.value=inp.value;}if(SA.AdminUI&&SA.AdminUI.changeOwnerPin)SA.AdminUI.changeOwnerPin();">আপডেট</button>
              </div>
            </div>
            <div class="unit-card">
              <div class="mu">রেজাল্ট ও চেস্ট এন্ট্রি</div>
              <div class="row-gap" style="margin-top:6px">
                <button type="button" class="b s p" onclick="SA.Shell.setTab('res')">🏆 রেজাল্ট এন্ট্রি</button>
                <button type="button" class="b s" onclick="SA.Shell.setTab('entry')">✍️ এন্ট্রি</button>
              </div>
            </div>
            <div class="unit-card">
              <div class="mu">সেশন ও সিস্টেম</div>
              <div class="row-gap" style="margin-top:6px">
                <button type="button" class="b s" onclick="SA.Shell.setTab('home')">🏠 হোম</button>
                <button type="button" class="b s err" onclick="SA.Auth && SA.Auth.logout && SA.Auth.logout()">লগআউট</button>
              </div>
            </div>
          </div>
          <div style="margin-top:14px">
            <h3 style="margin:0 0 8px 0">🏫 ইন্টার-স্কুল শ্রেণিভিত্তিক ইভেন্ট তালিকা (L.K.G – VII+VIII)</h3>
            <div style="overflow:auto;max-height:360px">
              <table class="tbl">
                <thead><tr><th>শ্রেণি</th><th>বালক</th><th>বালিকা</th><th>দূরত্ব</th></tr></thead>
                <tbody>${sheetRows}</tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    } else if (UI.activeTab === 'dash') body = SA.AdminUI.renderDashTab();
      else if (UI.activeTab === 'ath') body = SA.EntryEdit.renderAdminAthletesTab();
      else if (UI.activeTab === 'field') body = SA.Print.renderFieldTab();
      else if (UI.activeTab === 'res') {
        const qrBar = `<div class="cd" style="padding:8px 12px;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px"><b style="color:var(--h);font-size:13.5px">📷 দ্রুত QR স্ক্যান (রেজাল্ট এন্ট্রি)</b><div class="row-gap" style="gap:6px"><button type="button" class="b s p" onclick="SA.QR && SA.QR.openScanner('event')">📷 ইভেন্ট QR স্ক্যান</button><button type="button" class="b s" onclick="SA.QR && SA.QR.openScanner('auto')">📷 চেস্ট QR স্ক্যান</button></div></div>`;
        body = qrBar + SA.ResultsPromo.renderResultsTab();
      }
      else if (UI.activeTab === 'live') body = SA.LiveTTS.renderLiveTab();
      else if (UI.activeTab === 'cert') body = SA.Print.renderCertTab();
      else {
        const nextSteps = {
          field: ['📋 মাঠ ও শিট (ধাপ ৩)', 'মাস্টার শিডিউল, ৪-কপি ইভেন্ট শিট, অঙ্কনের A–F/M–R স্ক্যানযোগ্য ব্লাইন্ড QR ও ২ রকম শিট এবং জিমন্যাস্টিক্স ছবিসহ ৪-জাজ শিট এখানে যুক্ত হবে।'],
          res: ['🏆 ফলাফল ও প্রমোশন (ধাপ ৪)', 'ফলাফল এন্ট্রি, মাল্টি-জাজ গড়, যুগ্ম স্থান, ১-ক্লিক ওপরের স্তরে প্রমোশন সিঙ্ক, বাল্ক WhatsApp শেয়ার ও ছবিসহ PNG রেজাল্ট কার্ড এখানে যুক্ত হবে।'],
          live: ['📢 লাইভ ও মাইকিং (ধাপ ৫)', 'অক্ষত সার্ভার ভয়েস (ভাস্কর/প্রদীপ/তনিষা), উন্নত অটো-ডাকিং ব্যাকগ্রাউন্ড মিউজিক, শপথ, স্টোরেজ ম্যানেজার ও লাইভ স্কোরবোর্ড এখানে যুক্ত হবে।'],
          cert: ['🎓 সার্টিফিকেট (ধাপ ৩)', 'সার্টিফিকেট টেক্সট ও স্বাক্ষর সেটআপ, ঐচ্ছিক বাচ্চার ছবি ও বড় QR-সহ A4 প্রিন্ট এবং ডিজিটাল পোর্টাল এখানে যুক্ত হবে।']
        }[UI.activeTab] || ['মডিউল', 'পরবর্তী ধাপে যুক্ত হবে।'];
        body = `<div class="cd"><h2>${nextSteps[0]}</h2><p>${nextSteps[1]}</p><p class="mu">ধাপ ২-এর ড্যাশবোর্ড, ৬-স্তরের ইউনিট, স্বতন্ত্র স্কুল মোড, অ্যাডমিন ও এন্ট্রি-অ্যাডমিন সংশোধন এবং ছবি/ডকুমেন্ট আপলোড ইতিমধ্যে সম্পূর্ণ সচল রয়েছে।</p></div>`;
      }
    } else {
      if (UI.activeTab === 'list') body = SA.EntryEdit.renderEntryList();
      else body = SA.EntryEdit.renderEntryForm();
    }
    const lockBanner = (SA.EntryUnlock && SA.EntryUnlock.renderBannerIfLocked) ? SA.EntryUnlock.renderBannerIfLocked() : '';
    return nav + lockBanner + body;
  }

  SA.Shell = {
    render() {
      try {
        if (SA.Rules && SA.Rules.syncEventMaps) SA.Rules.syncEventMaps();
        updateHeader();
        const root = $('app-main');
        if (!root) return;
        root.innerHTML = SA.Auth.session ? renderAuthenticated() : renderHome();
        // মাইকিং বা অনুষ্ঠান পরিচালনা ট্যাবে থাকলে নিচে ফ্লোটিং করতালি ও সাউন্ড বার দেখাবে
        let fbHost = $('sa-float-bar-host');
        if (!fbHost) {
          fbHost = document.createElement('div');
          fbHost.id = 'sa-float-bar-host';
          document.body.appendChild(fbHost);
        }
        const showFloat = SA.LiveTTS && SA.LiveTTS.renderFloatingSoundBar && (
          (SA.Auth.session && (UI.activeTab === 'live' || UI.activeTab === 'stage')) ||
          (!SA.Auth.session && UI.activeHome === 'panel')
        );
        fbHost.innerHTML = showFloat ? SA.LiveTTS.renderFloatingSoundBar() : '';
      } catch (err) {
        console.error('SA.Shell.render error:', err);
        const root = $('app-main');
        if (root) {
          root.innerHTML = `<div class="cd"><div class="alert-box err">ট্যাব লোড করতে সমস্যা হয়েছে: ${SA.esc(err && err.message ? err.message : String(err))}</div><button type="button" class="b p" onclick="SA.Shell.goHome()">🏠 হোমে ফিরুন</button></div>`;
        }
      }
    },
    goHome() {
      const md = $('md');
      if (md) md.style.display = 'none';
      UI.activeHome = 'home';
      if (SA.Auth.session) UI.activeTab = SA.Auth.isAdminSession() ? 'home' : 'entry';
      this.render();
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (_e) {}
    },
    setHome(id) {
      UI.activeHome = (UI.activeHome === id) ? 'home' : id;
      this.render();
    },
    setTab(id) {
      if (id === 'home') return this.goHome();
      UI.activeTab = id;
      this.render();
    },
    setLoginAs(m) { UI.loginAs = m; this.render(); },
    setResSearch(v) {
      UI.resSearch = String(v || '');
      this.render();
      const inp = $('hm-res-q');
      if (inp) { inp.focus(); try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (_e) {} }
    },
    onLoginRoleChange(r) {
      UI.loginRole = r;
      const ev = SA.DB.getActiveEvent();
      const mode = (ev && ev.mode) || 'chain';
      UI.loginAs = (r === 'house' || (r === 'school' && mode === 'chain')) ? 'entry' : 'admin';
      this.render();
    },
    async onLoginEventChange(evId) {
      SA.DB.state.eventId = evId;
      await SA.DB.loadPublicScope(evId);
      this.render();
    },
    async switchPublicEvent(evId) {
      SA.DB.state.eventId = evId;
      try { localStorage.setItem('sa_v2_public_ev_id', String(evId)); } catch (_e) {}
      try { await SA.DB.loadPublicScope(evId); } catch (_e) {}
      try { await SA.ensurePublicAthletesLoaded(evId); } catch (_e) {}
      this.render();
    },
    async doLogin() {
      try {
        const s = await SA.Auth.login({
          eventId: $('lg-ev') ? $('lg-ev').value : SA.DB.state.eventId,
          role: $('lg-role') ? $('lg-role').value : UI.loginRole,
          loginAs: UI.loginAs,
          unitId: $('lg-id') ? $('lg-id').value : '',
          pin: $('lg-pin') ? $('lg-pin').value : ''
        });
        UI.activeTab = s.sessionMode === 'admin' ? 'dash' : 'entry';
        SA.toast(`স্বাগতম, ${s.name} ✔`);
        this.render();
      } catch (err) {
        SA.modal('লগইন ব্যর্থ', `<p>${SA.esc(err.message)}</p>`);
      }
    },
    onLogout() {
      UI.activeHome = 'home';
      SA.toast('লগআউট সম্পন্ন');
      this.render();
    },
    async checkDb() {
      SA.toast('Supabase v2 যাচাই হচ্ছে...');
      const res = await SA.DB.testConnection();
      if (res.ok) {
        await SA.DB.loadPublicScope();
        SA.modal('Supabase v2 সংযুক্ত ✔', `<p>নতুন রিলেশনাল টেবিল চালু আছে। পাওয়া আয়োজন: <b>${res.count}টি</b>।</p>`);
      } else {
        SA.modal('অফলাইন / লোকাল মোড সক্রিয়', `<p>Supabase v2 টেবিল এখনো রান না হয়ে থাকলে <code>sql/supabase-v2.sql</code> রান করুন। ততক্ষণ আপনি লোকাল IndexedDB মোডেই সব ফিচার পরীক্ষা করতে পারবেন।</p><p class="mu">${SA.esc(res.error)}</p>`);
      }
      this.render();
    },
    async init() {
      SA.Theme.apply(SA.Theme.get());
      if (SA.Biometric) SA.Biometric.init();
      /* ৩.৫ সেকেন্ডের স্বচ্ছ ব্যাকগ্রাউন্ড, ছোট লোগো ও ১২-১৫ মিমি ওয়েভ স্প্ল্যাশ শেষে লোগো হেডারে বসবে */
      const closeSplash = () => {
        const spl = $('spl');
        if (!spl || spl.dataset.closing) return;
        spl.dataset.closing = '1';
        const img = $('sa-spl-img');
        const target = document.querySelector('.brand-logo');
        if (img && target && img.animate) {
          try {
            const r = img.getBoundingClientRect();
            const q = target.getBoundingClientRect();
            const dx = (q.left + q.width / 2) - (r.left + r.width / 2);
            const dy = (q.top + q.height / 2) - (r.top + r.height / 2);
            const sc = q.width / Math.max(1, r.width);
            img.style.animation = 'none';
            img.animate(
              [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(${sc})`, opacity: 0.9 }],
              { duration: 750, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }
            );
          } catch (_e) {}
        }
        spl.classList.add('off');
        setTimeout(() => { if (spl.parentNode) spl.style.display = 'none'; }, 820);
      };
      const skipBtn = $('sa-spl-skip');
      if (skipBtn) skipBtn.addEventListener('click', closeSplash);
      setTimeout(closeSplash, 3500);

      // প্রথমেই লোকাল ডেটা দিয়ে সাথে সাথে UI রেন্ডার (যাতে ট্যাব ও বাটন এক মুহূর্তের জন্যেও আটকে না থাকে)
      try { await SA.DB.loadLocalSnapshot(); } catch (_e) {}
      try { await SA.DB.ensureDefaultEventLocal(); } catch (_e) {}
      this.render();

      try { await SA.DB.refreshPendingCount(); } catch (_e) {}
      try { await SA.DB.testConnection(); } catch (_e) {}
      if (!SA.DEMO_LOCAL_ONLY) {
        let restored = null;
        try { restored = await SA.Auth.restoreSession(); } catch (_e) {}
        if (!SA.DEMO_LOCAL_ONLY) {
          if (!restored && !SA.Auth.session) {
            try {
              const qp = new URLSearchParams(global.location.search || '');
              const urlEv = Number(qp.get('event') || 0);
              const savedEv = Number((function(){ try { return localStorage.getItem('sa_v2_public_ev_id') || '0'; } catch(_e){ return '0'; } })());
              const targetEv = urlEv || savedEv || undefined;
              if (targetEv) SA.DB.state.eventId = targetEv;
              await SA.DB.loadPublicScope(targetEv);
              await SA.ensurePublicAthletesLoaded(targetEv);
            } catch (_e) {}
          } else if (restored) {
            UI.activeTab = restored.sessionMode === 'admin' ? 'dash' : 'entry';
          }
          this.render();
        }
      }
      if ('serviceWorker' in navigator && /^https?:$/i.test(global.location.protocol)) {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      }
      if (SA.QR && /^#verify=/.test(global.location.hash || '')) {
        SA.QR.showCertVerifyModal(global.location.hash.replace(/^#verify=/, ''));
      }
    }
  };

  document.addEventListener('DOMContentLoaded', () => SA.Shell.init());
})(window);


if (typeof window !== 'undefined' && window.SA) {
  const _targetShell = SA.Shell || SA.App;
  const _origRender = _targetShell && _targetShell.render;
  if (typeof _origRender === 'function' && !_targetShell._saIntraHooked) {
    _targetShell.render = function () {
      const out = _origRender.apply(this, arguments);
      setTimeout(function () {
        try {
          if (SA.Rules && typeof SA.Rules.syncEventMaps === 'function') SA.Rules.syncEventMaps();
          if (SA.IntraEntryForm && typeof SA.IntraEntryForm.apply === 'function') {
            SA.IntraEntryForm.apply(window.ST || {});
          }
        } catch (_e) {}
      }, 0);
      return out;
    };
    _targetShell._saIntraHooked = true;
  }
}


/* ============================================================================
   SA.ResultCardPopup — পোর্ট্রেট ক্রীড়া প্রতিযোগিতা PNG ফলাফল কার্ড (1086x1448)
   - নতুন পোর্ট্রেট ডিজাইন result-card-bg.webp (76990.png — 'চেস্ট কার্ড নম্বর :')
   - সমস্ত লেখা (প্রতিযোগিতার নাম, গ্রুপ, বিজয়ীর নাম ও চেস্ট নম্বর) ১০০% ইংরেজিতে
   - বুলেটপ্রুফ ফটো সিঙ্ক: sa_athletes + IDB + Supabase (সব কলাম ও CORS-সেফ Blob)
   ============================================================================ */
;(function (global) {
  'use strict';
  const SA = (global.SA = global.SA || {});
  const $ = id => document.getElementById(id);

  const W = 1086, H = 1448;
  let _bgImgPromise = null;
  let _curDataUrl = '';
  let _curBlob = null;
  let _curRes = null;

  function loadImgDirect(url, withCors) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      if (withCors && !/^data:|^blob:/i.test(url)) img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  }

  async function loadImgSafe(url, bustCache) {
    if (!url) throw new Error('empty url');
    const raw = String(url).trim();
    if (/^data:|^blob:/i.test(raw)) {
      return await loadImgDirect(raw, false);
    }
    let fetchUrl = raw;
    if (bustCache && /^https?:\/\//i.test(fetchUrl)) {
      const sep = fetchUrl.includes('?') ? '&' : '?';
      fetchUrl = `${fetchUrl}${sep}_cb=${Date.now()}`;
    }
    // 1. Fetch as Blob -> ObjectURL (completely CORS-safe, never taints canvas!)
    if (/^https?:\/\//i.test(fetchUrl)) {
      try {
        const res = await fetch(fetchUrl, { mode: 'cors', cache: 'no-store' });
        if (res && res.ok) {
          const blob = await res.blob();
          const objUrl = URL.createObjectURL(blob);
          try {
            const im = await loadImgDirect(objUrl, false);
            setTimeout(() => { try { URL.revokeObjectURL(objUrl); } catch (_e) {} }, 20000);
            return im;
          } catch (_e2) {
            try { URL.revokeObjectURL(objUrl); } catch (_e3) {}
          }
        }
      } catch (_fe) {}
    }
    // 2. Fallback: load with crossOrigin='anonymous' (never load without CORS on exportable canvas)
    return await loadImgDirect(fetchUrl, true);
  }

  function getBgImg() {
    if (!_bgImgPromise) {
      const url = (typeof global.SA_ASSET === 'function' && global.SA_ASSET('result-card-bg.webp')) || 'result-card-bg.webp';
      _bgImgPromise = loadImgSafe(url, false).catch(() => null);
    }
    return _bgImgPromise;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawCenteredFittedText(ctx, text, cx, cy, maxW, baseSize, color, bold) {
    const str = String(text || '').trim();
    if (!str) return;
    let sz = baseSize;
    ctx.fillStyle = color;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    while (sz > 15) {
      ctx.font = `${bold ? '800' : '700'} ${sz}px "Plus Jakarta Sans","Montserrat","Hind Siliguri",sans-serif`;
      if (ctx.measureText(str).width <= maxW) break;
      sz -= 1;
    }
    ctx.fillText(str, cx, cy);
  }

  function normName(s) {
    return String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function normChest(c) {
    return String(c || '').replace(/^#+/, '').trim().toUpperCase();
  }

  function pickPhotoField(obj) {
    if (!obj || typeof obj !== 'object') return '';
    return obj.photo_url || obj.photo || obj.photo_data || obj.img || obj.avatar || '';
  }

  function toEnCategory(cat) {
    const c = String(cat || '').toLowerCase();
    if (c === 'boys') return 'Boys';
    if (c === 'girls') return 'Girls';
    if (c === 'cult') return 'Cultural';
    if (c === 'teach') return 'Teachers';
    return String(cat || '').toUpperCase();
  }

  function toEnSection(cat, sec) {
    if (!sec) return '';
    const rawSec = String(sec).trim();
    const lbl = (SA.Rules && SA.Rules.secLabel) ? String(SA.Rules.secLabel(cat, sec, false) || '').trim() : '';
    // If settings label is already English (e.g., L.K.G, U.K.G, STD-I, Group A), use it directly!
    if (lbl && !/[\u0980-\u09FF]/.test(lbl)) return lbl;
    // Map Bengali ক/খ/গ or raw A/B/C to clean English
    if (rawSec === 'A' || /ক/.test(lbl)) return 'Group A';
    if (rawSec === 'B' || /খ/.test(lbl)) return 'Group B';
    if (rawSec === 'C' || /গ/.test(lbl)) return 'Group C';
    return rawSec;
  }

  function toEnDigits(str) {
    const bn = '০১২৩৪৫৬৭৮৯';
    return String(str || '').replace(/[০-৯]/g, d => String(bn.indexOf(d)));
  }

  async function resolveWinnerPhoto(w) {
    if (!w) return '';
    const wPid = w.pid ? String(w.pid) : '';
    const wChest = normChest(w.chest);
    const wName = normName(w.name || w.name_bn || '');

    const matchAth = a =>
      (wPid && String(a.id) === wPid) ||
      (wChest && normChest(a.chest) === wChest) ||
      (wName && (normName(a.name) === wName || normName(a.name_bn) === wName));

    // 1. Check latest in-memory athletes FIRST
    const aths = (SA.DB && SA.DB.state && SA.DB.state.athletes) || [];
    if (aths.length) {
      const hit = aths.find(matchAth);
      const u = pickPhotoField(hit);
      if (u) return u;
    }

    // 2. Check local IndexedDB snapshot (works offline & after refresh)
    try {
      if (SA.IDB && SA.IDB.getAll) {
        const localAths = await SA.IDB.getAll('sa_athletes');
        if (Array.isArray(localAths) && localAths.length) {
          const lHit = localAths.find(matchAth);
          const u = pickPhotoField(lHit);
          if (u) return u;
        }
      }
    } catch (_e) {}

    // 3. Query Supabase sa_athletes fresh (checks all possible config key names!)
    try {
      const cfg = SA.CONFIG || {};
      const supaUrl = cfg.SUPABASE_URL || cfg.SB_URL || cfg.supaUrl || (SA.DB && SA.DB.url) || '';
      const supaKey = cfg.SUPABASE_KEY || cfg.SB_KEY || cfg.SB_ANON_KEY || cfg.supaKey || (SA.DB && SA.DB.key) || '';
      const eid = (SA.DB && SA.DB.state && SA.DB.state.eventId) || 1;
      if (supaUrl && supaKey) {
        const queries = [];
        if (wPid) queries.push(`id=eq.${encodeURIComponent(wPid)}&select=id,photo_url&limit=1`);
        if (wChest) queries.push(`event_id=eq.${encodeURIComponent(eid)}&chest=eq.${encodeURIComponent(wChest)}&select=id,photo_url&limit=1`);
        if (w.name) queries.push(`event_id=eq.${encodeURIComponent(eid)}&name=eq.${encodeURIComponent(w.name)}&select=id,photo_url&limit=1`);
        for (const q of queries) {
          const r = await fetch(`${supaUrl}/rest/v1/sa_athletes?${q}`, {
            cache: 'no-store',
            headers: { apikey: supaKey, Authorization: `Bearer ${supaKey}` }
          });
          if (r && r.ok) {
            const rows = await r.json();
            const u = pickPhotoField(rows && rows[0]);
            if (u) return u;
          }
        }
      }
    } catch (_e) {}

    // 4. Fallback to photo stored directly on the winner record
    return pickPhotoField(w);
  }

  async function renderResultPngCanvas(resObj) {
    const cvs = document.createElement('canvas');
    cvs.width = W;
    cvs.height = H;
    const ctx = cvs.getContext('2d');

    const bg = await getBgImg();
    if (bg) {
      ctx.drawImage(bg, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#FFFDF5';
      ctx.fillRect(0, 0, W, H);
    }

    const curEv = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || {};
    const isIntra = curEv.mode === 'intra';

    // 1. Competition Name in ENGLISH (White box: x=66..1021, y=305..366)
    const evTitleEn = (SA.EVENTS && SA.EVENTS.EN_MAP && SA.EVENTS.EN_MAP[resObj.ev]) || resObj.ev || '';
    drawCenteredFittedText(ctx, evTitleEn, 543, 336, 900, 38, '#0F172A', true);

    // 2. Group in ENGLISH (White box: x=127..956, y=450..495)
    const catEn = toEnCategory(resObj.cat);
    const secEn = toEnSection(resObj.cat, resObj.sec);
    const grpTextEn = `${catEn}${secEn ? ' • ' + secEn : ''}`.trim();
    drawCenteredFittedText(ctx, grpTextEn, 542, 473, 780, 32, '#4C1D95', true);

    // 3. Winners (2nd = left, 1st = center, 3rd = right)
    const winners = Array.isArray(resObj.winners) ? resObj.winners : [];
    const w1 = winners.find(x => Number(x.pos) === 1) || winners[0] || null;
    const w2 = winners.find(x => Number(x.pos) === 2) || winners[1] || null;
    const w3 = winners.find(x => Number(x.pos) === 3) || winners[2] || null;

    const slots = [
      {
        w: w2,
        photo: { x: 68, y: 726, w: 261, h: 297, r: 24 },
        name:  { cx: 185, cy: 1117, maxW: 274, sz: 29, col: '#0F2A6B' },
        chest: { cx: 186, cy: 1246, maxW: 272, sz: 36, col: '#0F2A6B' },
        ribbonCol: 'rgba(15, 42, 107, 0.88)'
      },
      {
        w: w1,
        photo: { x: 385, y: 726, w: 314, h: 295, r: 24 },
        name:  { cx: 542, cy: 1117, maxW: 302, sz: 31, col: '#7F1D1D' },
        chest: { cx: 542, cy: 1246, maxW: 305, sz: 38, col: '#7F1D1D' },
        ribbonCol: 'rgba(127, 29, 29, 0.88)'
      },
      {
        w: w3,
        photo: { x: 755, y: 726, w: 262, h: 297, r: 24 },
        name:  { cx: 900, cy: 1117, maxW: 275, sz: 29, col: '#14532D' },
        chest: { cx: 900, cy: 1248, maxW: 275, sz: 36, col: '#14532D' },
        ribbonCol: 'rgba(20, 83, 45, 0.88)'
      }
    ];

    for (const sl of slots) {
      const win = sl.w;
      if (!win) {
        drawCenteredFittedText(ctx, '—', sl.name.cx, sl.name.cy, sl.name.maxW, 26, sl.name.col, true);
        drawCenteredFittedText(ctx, '—', sl.chest.cx, sl.chest.cy, sl.chest.maxW, 26, sl.chest.col, true);
        continue;
      }

      // English Name & English Chest No.
      const dispName = (win.name || win.name_bn || '—').trim();
      const dispChest = win.chest ? toEnDigits(win.chest) : '—';
      drawCenteredFittedText(ctx, dispName, sl.name.cx, sl.name.cy, sl.name.maxW, sl.name.sz, sl.name.col, true);
      drawCenteredFittedText(ctx, dispChest, sl.chest.cx, sl.chest.cy, sl.chest.maxW, sl.chest.sz, sl.chest.col, true);

      // Draw fresh synced winner photo clipped cleanly inside rounded photo frame
      const phUrl = await resolveWinnerPhoto(win);
      if (phUrl) {
        try {
          const pImg = await loadImgSafe(phUrl, true);
          ctx.save();
          roundRectPath(ctx, sl.photo.x, sl.photo.y, sl.photo.w, sl.photo.h, sl.photo.r);
          ctx.clip();
          const scale = Math.max(sl.photo.w / pImg.width, sl.photo.h / pImg.height);
          const dw = pImg.width * scale;
          const dh = pImg.height * scale;
          const dx = sl.photo.x + (sl.photo.w - dw) / 2;
          const dy = sl.photo.y + (sl.photo.h - dh) / 2.8;
          ctx.drawImage(pImg, dx, dy, dw, dh);
          ctx.restore();
        } catch (_e) {}
      }

      // In Inter-School / Chain mode, show School Name ribbon cleanly at bottom of photo frame
      const sch = !isIntra ? String(win.school || win.unit_name || '').trim() : '';
      if (sch) {
        ctx.save();
        roundRectPath(ctx, sl.photo.x, sl.photo.y, sl.photo.w, sl.photo.h, sl.photo.r);
        ctx.clip();
        const rh = 34;
        const ry = sl.photo.y + sl.photo.h - rh;
        ctx.fillStyle = sl.ribbonCol;
        ctx.fillRect(sl.photo.x, ry, sl.photo.w, rh);
        drawCenteredFittedText(ctx, sch, sl.photo.x + sl.photo.w / 2, ry + rh / 2, sl.photo.w - 14, 18, '#FFFFFF', true);
        ctx.restore();
      }
    }

    return cvs;
  }

  function ensurePopupEl() {
    let ov = $('sa-rcp-ov');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'sa-rcp-ov';
      ov.style.cssText = 'position:fixed;inset:0;z-index:2700;display:none;align-items:center;justify-content:center;padding:12px;background:rgba(15,23,42,0.82);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)';
      ov.addEventListener('click', e => { if (e.target === ov) SA.ResultCardPopup.close(); });
      document.body.appendChild(ov);
    }
    return ov;
  }

  function buildShareCaption(r) {
    if (!r) return 'Sports Arena Result';
    const ev = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || {};
    const evTitleEn = (SA.EVENTS && SA.EVENTS.EN_MAP && SA.EVENTS.EN_MAP[r.ev]) || r.ev || '';
    const grpEn = `${toEnCategory(r.cat)}${r.sec ? ' • ' + toEnSection(r.cat, r.sec) : ''}`;
    const lines = [
      `🏆 *${ev.name || 'Annual Sports Meet'}*`,
      `📌 Event: *${evTitleEn}* (${grpEn})`,
      ''
    ];
    (r.winners || []).slice(0, 3).forEach(w => {
      const m = w.pos === 1 ? '🥇 1st' : w.pos === 2 ? '🥈 2nd' : '🥉 3rd';
      lines.push(`${m}: ${w.name || w.name_bn || ''} ${w.chest ? '(Chest #' + toEnDigits(w.chest) + ')' : ''}${w.school && ev.mode !== 'intra' ? ' — ' + w.school : ''}`);
    });
    return lines.join('\n');
  }

  SA.ResultCardPopup = {
    renderHomeGrid(resList) {
      const list = Array.isArray(resList) ? resList.slice().reverse() : [];
      if (!list.length) return '';
      const curEv = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || {};
      const isIntra = curEv.mode === 'intra';
      return `
        <div class="hm-panel" style="margin-top:10px">
          <div class="hm-sec-head" style="margin-bottom:8px">
            <h3 style="margin:0">🏆 প্রকাশিত ফলাফল কার্ড (${list.length}টি)</h3>
            <span class="badge ok" style="font-size:11px">👆 টাচ করলেই PNG কার্ড পপ-আপ</span>
          </div>
          <div class="grid-2" style="gap:10px">
            ${list.map(r => {
              const evEn = (SA.EVENTS && SA.EVENTS.EN_MAP && SA.EVENTS.EN_MAP[r.ev]) || r.ev || '';
              const grpEn = `${toEnCategory(r.cat)}${r.sec ? ' • ' + toEnSection(r.cat, r.sec) : ''}`;
              return `
                <div class="hm-pod-card" style="cursor:pointer;border:1.5px solid var(--acc);transition:transform .15s" onclick="SA.ResultCardPopup.openById('${SA.esc(r.id)}')">
                  <div class="hm-pod-ev">
                    <span><b>${SA.esc(evEn)}</b> (${SA.esc(grpEn)})</span>
                    <span class="badge ok" style="font-size:10.5px">🖼️ PNG দেখুন</span>
                  </div>
                  ${(r.winners || []).slice(0, 3).map(w => `
                    <div class="hm-pod-row">
                      <span class="hm-pod-pos">${w.pos === 1 ? '🥇 1st' : w.pos === 2 ? '🥈 2nd' : '🥉 3rd'}</span>
                      <span class="hm-pod-name">${w.chest ? '#' + SA.esc(toEnDigits(w.chest)) + ' ' : ''}${SA.esc(w.name || w.name_bn || '')}</span>
                      ${isIntra ? '' : `<span class="hm-pod-sch">${SA.esc(w.school || w.unit_name || '')}</span>`}
                    </div>`).join('')}
                </div>`;
            }).join('')}
          </div>
        </div>`;
    },

    openById(resId) {
      const list = (SA.DB && SA.DB.state && SA.DB.state.results) || [];
      const r = list.find(x => String(x.id) === String(resId));
      if (!r) return SA.toast && SA.toast('ফলাফল পাওয়া যায়নি।');
      this.open(r);
    },

    async open(resObj) {
      if (!resObj) return;
      _curRes = resObj;
      _curDataUrl = '';
      _curBlob = null;
      const ov = ensurePopupEl();
      const evEn = (SA.EVENTS && SA.EVENTS.EN_MAP && SA.EVENTS.EN_MAP[resObj.ev]) || resObj.ev || 'Result Card';
      const grpEn = `${toEnCategory(resObj.cat)}${resObj.sec ? ' • ' + toEnSection(resObj.cat, resObj.sec) : ''}`;

      ov.style.display = 'flex';
      ov.innerHTML = `
        <div style="width:100%;max-width:560px;max-height:95vh;overflow-y:auto;background:var(--cd-solid);color:var(--tx);border:2px solid var(--acc);border-radius:18px;padding:12px 14px;box-shadow:0 24px 60px rgba(0,0,0,.60)">
          <div class="row-between" style="gap:8px;margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid var(--bd)">
            <div>
              <div style="font-size:15px;font-weight:800;color:var(--h)">🏆 ${SA.esc(evEn)}</div>
              <div class="mu" style="font-size:11.5px">${SA.esc(grpEn)} — High-Quality PNG Card</div>
            </div>
            <button type="button" class="b s" onclick="SA.ResultCardPopup.close()">✕ বন্ধ</button>
          </div>
          <div id="sa-rcp-stage" style="text-align:center;min-height:240px;display:flex;align-items:center;justify-content:center;background:#0f172a;border-radius:12px;padding:8px;margin-bottom:10px">
            <span style="color:#e2e8f0;font-weight:700">⏳ ছবি সিঙ্ক ও PNG কার্ড তৈরি হচ্ছে...</span>
          </div>
          <div class="row-gap" style="justify-content:center;gap:8px;flex-wrap:wrap">
            <button type="button" class="b p" style="background:linear-gradient(135deg,#16a34a,#15803d);border-color:#15803d" onclick="SA.ResultCardPopup.shareWhatsApp()">💬 WhatsApp-এ শেয়ার</button>
            <button type="button" class="b p" onclick="SA.ResultCardPopup.downloadPng()">⬇️ PNG ডাউনলোড</button>
            <button type="button" class="b s" onclick="SA.ResultCardPopup.close()">✕ বন্ধ</button>
          </div>
        </div>`;

      try {
        try { if (SA.ensurePublicAthletesLoaded) await SA.ensurePublicAthletesLoaded(); } catch (_e) {}
        const cvs = await renderResultPngCanvas(resObj);
        _curDataUrl = cvs.toDataURL('image/png');
        _curBlob = await new Promise(res => cvs.toBlob(b => res(b), 'image/png'));
        const stg = $('sa-rcp-stage');
        if (stg) {
          stg.innerHTML = `<img src="${_curDataUrl}" alt="Result Card PNG" style="max-width:100%;max-height:70vh;border-radius:10px;display:block;margin:0 auto;box-shadow:0 8px 24px rgba(0,0,0,.45)">`;
        }
      } catch (err) {
        const stg = $('sa-rcp-stage');
        if (stg) stg.innerHTML = `<p style="color:#fca5a5">কার্ড রেন্ডার করতে সমস্যা হয়েছে।</p>`;
      }
    },

    downloadPng() {
      if (!_curDataUrl) return SA.toast && SA.toast('কার্ড এখনো প্রস্তুত হয়নি।');
      const a = document.createElement('a');
      a.href = _curDataUrl;
      const slug = (SA.slug && _curRes && _curRes.ev) ? SA.slug(_curRes.ev) : 'result-card';
      a.download = `Result-${slug}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (SA.toast) SA.toast('PNG ফলাফল কার্ড ডাউনলোড হয়েছে ✔');
    },

    async shareWhatsApp() {
      if (!_curRes) return;
      const caption = buildShareCaption(_curRes);
      const slug = (SA.slug && _curRes.ev) ? SA.slug(_curRes.ev) : 'result-card';
      if (_curBlob && navigator.share && navigator.canShare) {
        try {
          const file = new File([_curBlob], `Result-${slug}.png`, { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              files: [file],
              title: _curRes.ev || 'Sports Arena Result',
              text: caption
            });
            return;
          }
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      this.downloadPng();
      const waUrl = `https://wa.me/?text=${encodeURIComponent(caption)}`;
      global.open(waUrl, '_blank');
      if (SA.toast) SA.toast('PNG সেভ হয়েছে — WhatsApp-এ অ্যাটাচ করে পাঠিয়ে দিন ✔');
    },

    close() {
      const ov = $('sa-rcp-ov');
      if (ov) ov.style.display = 'none';
    }
  };

  if (SA.Cards) {
    SA.Cards.openResultCardModal = function (r) { SA.ResultCardPopup.open(r); };
    SA.Cards.showResultCard = function (r) { SA.ResultCardPopup.open(r); };
  }
})(window);


/* === Auto-Embed Winner photo_url & Strict Event-Mismatch Guard on sa_results Save === */
(function () {
  function attachResultPhotoHook() {
    if (!window.SA || !SA.DB || typeof SA.DB.upsert !== 'function' || SA.DB._saPhotoHooked) return;
    const origUpsert = SA.DB.upsert.bind(SA.DB);
    SA.DB.upsert = function (table, row) {
      try {
        if (table === 'sa_results' && row && Array.isArray(row.winners) && row.winners.length) {
          const aths = (SA.DB.state && SA.DB.state.athletes) || [];
          const normC = c => String(c || '').replace(/^#+/, '').trim().toUpperCase();
          const normN = n => String(n || '').trim().toLowerCase().replace(/\s+/g, ' ');
          const normEv = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
          const enMap = (SA.EVENTS && SA.EVENTS.EN_MAP) || {};
          const targetEv = normEv(row.ev);
          const targetEvEn = normEv(enMap[row.ev] || '');
          const targetCat = String(row.cat || '').trim().toLowerCase();

          const mismatches = [];
          row.winners = row.winners.map(w => {
            if (!w) return w;
            const hit = aths.find(a =>
              (w.pid && String(a.id) === String(w.pid)) ||
              (w.chest && normC(a.chest) === normC(w.chest)) ||
              (w.name && (normN(a.name) === normN(w.name) || normN(a.name_bn) === normN(w.name)))
            );
            if (hit && targetEv && !row._skipEventGuard) {
              const hitEvs = Array.isArray(hit.events) ? hit.events : [];
              if (hitEvs.length) {
                const evMatch = hitEvs.some(e => {
                  const ne = normEv(e);
                  const neEn = normEv(enMap[e] || '');
                  return ne === targetEv || (targetEvEn && ne === targetEvEn) || (neEn && neEn === targetEv) || (targetEvEn && neEn && neEn === targetEvEn);
                });
                const hitCat = String(hit.cat || '').trim().toLowerCase();
                const catMismatch = targetCat && hitCat && hitCat !== targetCat;
                if (!evMatch || catMismatch) {
                  mismatches.push({
                    chest: hit.chest || w.chest || '—',
                    name: hit.name_bn || hit.name || w.name || '',
                    events: hitEvs.join(', ')
                  });
                }
              }
            }
            if (w.photo_url) return w;
            const ph = hit && (hit.photo_url || hit.photo || hit.photo_data || '');
            return ph ? Object.assign({}, w, { photo_url: ph }) : w;
          });

          if (mismatches.length) {
            const listHtml = mismatches.map(m =>
              `<li style="margin:4px 0"><b>#${SA.esc(m.chest)} ${SA.esc(m.name)}</b> — এই ইভেন্টে (<b>${SA.esc(row.ev)}</b>) নেই!<br><span style="color:#0f766e">নির্ধারিত ইভেন্ট: <b>${SA.esc(m.events)}</b></span></li>`
            ).join('');
            if (SA.modal) {
              SA.modal('⚠️ ভুল ইভেন্টে ফলাফল সেভ আটকানো হয়েছে!', `<p>নিচের প্রতিযোগী(রা) <b>${SA.esc(row.ev)}</b> ইভেন্টে নিবন্ধিত নন। অনুগ্রহ করে ওপর থেকে সঠিক ইভেন্টটি বাছাই করে তারপর ফলাফল সেভ করুন:</p><ul style="padding-left:18px;margin:8px 0">${listHtml}</ul>`);
            }
            if (SA.toast) SA.toast(`⚠️ ভুল ইভেন্ট! ${mismatches[0].name} (${row.ev}) ইভেন্টে নেই।`);
            return Promise.resolve(null);
          }
        }
      } catch (_e) {}
      return origUpsert(table, row);
    };
    SA.DB._saPhotoHooked = true;
  }
  attachResultPhotoHook();
  document.addEventListener('DOMContentLoaded', attachResultPhotoHook);
})();

/* === SA.Dict — Zero-Lag Lazy-Loaded O(1) Map Dictionary (dict-names.json & dict-tts.json) === */
(function (global) {
  'use strict';
  const SA = (global.SA = global.SA || {});
  const nameMap = new Map();
  const ttsMap = new Map();
  let _loaded = false;

  function loadObjIntoMap(obj, map, upperKey) {
    if (!obj || typeof obj !== 'object') return;
    Object.keys(obj).forEach(k => {
      const key = upperKey ? String(k).trim().toUpperCase() : String(k).trim();
      if (key) map.set(key, String(obj[k]));
    });
  }

  async function initDicts() {
    if (_loaded) return;
    _loaded = true;
    const loadOne = async (url, idbKey, map, upperKey) => {
      try {
        if (SA.IDB && SA.IDB.get) {
          const cached = await SA.IDB.get('kv', idbKey);
          if (cached && cached.data) loadObjIntoMap(cached.data, map, upperKey);
        }
      } catch (_e) {}
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (res && res.ok) {
          const data = await res.json();
          loadObjIntoMap(data, map, upperKey);
          if (SA.IDB && SA.IDB.put) {
            SA.IDB.put('kv', { data, ts: Date.now() }, idbKey).catch(() => {});
          }
        }
      } catch (_e) {}
    };
    await Promise.all([
      loadOne('./dict-names.json', 'sa_dict_names_v1', nameMap, true),
      loadOne('./dict-tts.json', 'sa_dict_tts_v1', ttsMap, false)
    ]);
  }

  function lookupNameWord(w) {
    if (!w) return '';
    const raw = String(w).trim();
    const up = raw.toUpperCase();
    if (nameMap.has(up)) return nameMap.get(up);
    const clean = up.replace(/[^A-Z0-9.]/g, '');
    if (clean && nameMap.has(clean)) return nameMap.get(clean);
    const noDot = clean.replace(/\./g, '');
    if (noDot && nameMap.has(noDot)) return nameMap.get(noDot);
    return '';
  }

  function lookupTtsWord(w) {
    if (!w) return '';
    const raw = String(w).trim();
    if (ttsMap.has(raw)) return ttsMap.get(raw);
    const up = raw.toUpperCase();
    if (ttsMap.has(up)) return ttsMap.get(up);
    const clean = up.replace(/[^A-Z0-9.]/g, '');
    if (clean && ttsMap.has(clean)) return ttsMap.get(clean);
    return '';
  }

  SA.Dict = {
    init: initDicts,
    nameMap,
    ttsMap,
    lookupNameWord,
    lookupTtsWord,
    translateName(str, fallbackFn) {
      let s = String(str || '').trim();
      if (!s) return '';
      if (/[\u0980-\u09FF]/.test(s)) return s;
      const stdMap = { I:'ওয়ান', II:'টু', III:'থ্রি', IV:'ফোর', V:'ফাইভ', VI:'সিক্স', VII:'সেভেন', VIII:'এইট', IX:'নাইন', X:'টেন', XI:'ইলেভেন', XII:'টুয়েলভ', '1':'ওয়ান', '2':'টু', '3':'থ্রি', '4':'ফোর', '5':'ফাইভ', '6':'সিক্স', '7':'সেভেন', '8':'এইট', '9':'নাইন', '10':'টেন', '11':'ইলেভেন', '12':'টুয়েলভ' };
      s = s.replace(/\b(?:S\s*\.?\s*T\s*\.?\s*D|S\s*\.?\s*N\s*\.?\s*D|STND|STANDARD)\.?\s*[-–—]?\s*(XII|XI|IX|VIII|VII|VI|IV|III|II|I|X|V|12|11|10|[1-9])\b/gi, (_, r) => 'স্ট্যান্ডার্ড ' + (stdMap[String(r).toUpperCase()] || r));
      s = s.replace(/\bL\s*\.\s*K\s*\.\s*G\s*\.?/gi, 'এল কে জি').replace(/\bU\s*\.\s*K\s*\.\s*G\s*\.?/gi, 'ইউ কে জি');
      // Handle spaced abbreviations like "S K" or "M D"
      const norm = s.replace(/S\.?\s+K\.?/gi, 'SK').replace(/M\.?\s+D\.?/gi, 'MD');
      return norm.split(/\s+/).map(tok => {
        const hit = lookupNameWord(tok);
        if (hit) return hit;
        return typeof fallbackFn === 'function' ? fallbackFn(tok) : tok;
      }).join(' ');
    },
    applyTtsMap(text) {
      if (!text || (!ttsMap.size && !nameMap.size)) return text;
      return String(text).split(/(\s+)/).map(tok => {
        if (!tok || /^\s+$/.test(tok)) return tok;
        const m = /^([(\["']*)([^)\]"',।!?:;]+)([)\]"',।!?:;]*)$/.exec(tok);
        if (!m) return tok;
        const pre = m[1], core = m[2], post = m[3];
        const hit = lookupTtsWord(core) || (/^[A-Za-z.]{2,}$/.test(core) ? lookupNameWord(core) : '');
        return hit ? (pre + hit + post) : tok;
      }).join('');
    }
  };

  // Hook SA.Bn.auto so English->Bengali name conversion everywhere uses O(1) Map first
  function hookBnAuto() {
    if (SA.Bn && typeof SA.Bn.auto === 'function' && !SA.Bn._saDictHooked) {
      const origAuto = SA.Bn.auto.bind(SA.Bn);
      SA.Bn.auto = function (str) {
        if (!str || /[ঀ-৿]/.test(String(str))) return origAuto(str);
        return SA.Dict.translateName(str, origAuto);
      };
      SA.Bn._saDictHooked = true;
    }
  }

  hookBnAuto();
  initDicts();
  document.addEventListener('DOMContentLoaded', () => { hookBnAuto(); initDicts(); });
})(window);

/* === SA.CrowdShield — ২-মিনিট পাবলিক অটো-ক্যাশ (১০০০–২০০০+ দর্শকের চাপ ও Supabase ডেটা সাশ্রয়) === */
(function (global) {
  'use strict';
  const SA = (global.SA = global.SA || {});
  const PUBLIC_TTL_MS = 2 * 60 * 1000; // ২ মিনিট (১২০ সেকেন্ড)
  const MANUAL_COOLDOWN_MS = 30 * 1000; // ম্যানুয়াল রিফ্রেশ কুলডাউন ৩০ সেকেন্ড

  function isLoggedIn() {
    return !!(SA.Auth && SA.Auth.session);
  }

  function cacheKey(prefix, eid) {
    return `sa_cs_${prefix}_ev_${eid || 1}`;
  }

  function getTs(key) {
    try { return Number(localStorage.getItem(key) || '0') || 0; } catch (_e) { return 0; }
  }

  function setTs(key, val) {
    try { localStorage.setItem(key, String(val || Date.now())); } catch (_e) {}
  }

  function hookPublicScopeCache() {
    if (!SA.DB || typeof SA.DB.loadPublicScope !== 'function' || SA.DB._saCrowdShieldHooked) return;
    const origLoadPublic = SA.DB.loadPublicScope.bind(SA.DB);

    SA.DB.loadPublicScope = async function (evId, opts) {
      const force = !!(opts && opts.force);
      const eid = Number(evId || (SA.DB.state && SA.DB.state.eventId) || 1);
      const tsKey = cacheKey('pub_ts', eid);

      // লগইন করা অ্যাডমিন/এন্ট্রি ইউজার হলে সরাসরি লাইভ ডেটা আনবে
      if (isLoggedIn() || force) {
        const res = await origLoadPublic(evId);
        setTs(tsKey, Date.now());
        return res;
      }

      const lastTs = getTs(tsKey);
      const age = Date.now() - lastTs;
      const hasLocalData = !!(SA.DB.state && ((SA.DB.state.events && SA.DB.state.events.length) || (SA.DB.state.results && SA.DB.state.results.length)));

      // ২ মিনিটের মধ্যে রিফ্রেশ করলে Supabase-এ নতুন কল না করে লোকাল ক্যাশ থেকেই দেখাবে
      if (lastTs > 0 && age < PUBLIC_TTL_MS && hasLocalData) {
        return SA.DB.state;
      }

      const res = await origLoadPublic(evId);
      setTs(tsKey, Date.now());
      return res;
    };

    SA.DB._saCrowdShieldHooked = true;
  }

  function hookPublicAthletesCache() {
    if (typeof SA.ensurePublicAthletesLoaded !== 'function' || SA._saAthShieldHooked) return;
    const origEnsure = SA.ensurePublicAthletesLoaded;

    SA.ensurePublicAthletesLoaded = async function (forceEventId, opts) {
      const force = !!(opts && opts.force);
      const eid = Number(forceEventId || (SA.DB && SA.DB.state && SA.DB.state.eventId) || 1);
      const tsKey = cacheKey('ath_ts', eid);

      if (!isLoggedIn() && !force) {
        const lastTs = getTs(tsKey);
        if (lastTs > 0 && (Date.now() - lastTs) < PUBLIC_TTL_MS) {
          const curAths = (SA.DB && SA.DB.state && SA.DB.state.athletes) || [];
          if (curAths.some(a => !a.event_id || String(a.event_id) === String(eid))) {
            return curAths;
          }
          if (SA.IDB && SA.IDB.getAll) {
            try {
              const localRows = await SA.IDB.getAll('sa_athletes');
              const filtered = (localRows || []).filter(a => !a.event_id || String(a.event_id) === String(eid));
              if (filtered.length) {
                SA.DB.state.athletes = filtered;
                return filtered;
              }
            } catch (_e) {}
          }
        }
      }

      const rows = await origEnsure(forceEventId);
      if (Array.isArray(rows) && rows.length) setTs(tsKey, Date.now());
      return rows;
    };

    SA._saAthShieldHooked = true;
  }

  SA.CrowdShield = {
    TTL_MS: PUBLIC_TTL_MS,
    async manualRefresh() {
      const eid = Number((SA.DB && SA.DB.state && SA.DB.state.eventId) || 1);
      const cdKey = cacheKey('manual_cd', eid);
      const remain = MANUAL_COOLDOWN_MS - (Date.now() - getTs(cdKey));
      if (!isLoggedIn() && remain > 0) {
        const sec = Math.ceil(remain / 1000);
        if (SA.toast) SA.toast(`⏳ ${sec} সেকেন্ড পর আবার রিফ্রেশ করুন (সার্ভার সেফ মোড)`);
        return;
      }
      setTs(cdKey, Date.now());
      if (SA.toast) SA.toast('🔄 সর্বশেষ ফলাফল আপডেট হচ্ছে...');
      try {
        if (SA.DB && SA.DB.loadPublicScope) await SA.DB.loadPublicScope(eid, { force: true });
        if (SA.ensurePublicAthletesLoaded) await SA.ensurePublicAthletesLoaded(eid, { force: true });
        if (SA.Shell && SA.Shell.render) SA.Shell.render();
        if (SA.toast) SA.toast('✅ সর্বশেষ ফলাফল আপডেট হয়েছে');
      } catch (_e) {
        if (SA.toast) SA.toast('অফলাইন ক্যাশ থেকে দেখানো হচ্ছে');
      }
    }
  };

  hookPublicScopeCache();
  hookPublicAthletesCache();
  document.addEventListener('DOMContentLoaded', () => {
    hookPublicScopeCache();
    hookPublicAthletesCache();
  });
})(window);

/* === SA.PhotoCompressor — অটো-কম্প্রেশন ইঞ্জিন (মোবাইল ক্যামেরা/গ্যালারি ছবি সর্বোচ্চ ৫০ KB) === */
(function (global) {
  'use strict';
  const SA = (global.SA = global.SA || {});
  const MAX_BYTES = 50 * 1024; // সর্বোচ্চ ৫০ KB
  const TARGET_BYTES = 38 * 1024; // আদর্শ ৩০–৪৫ KB

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = err => { URL.revokeObjectURL(url); reject(err); };
      img.src = url;
    });
  }

  function canvasToBlob(cvs, mime, quality) {
    return new Promise(resolve => {
      try { cvs.toBlob(b => resolve(b), mime, quality); }
      catch (_e) { resolve(null); }
    });
  }

  async function compressImageFile(file, opts) {
    if (!file || !(file instanceof Blob)) return file;
    const type = String(file.type || '').toLowerCase();
    const name = String(file.name || 'photo.jpg');
    const isImg = type.startsWith('image/') || /\.(jpe?g|png|webp|heic|bmp)$/i.test(name);
    if (!isImg) return file;

    // আগে থেকেই ৫০ KB-এর নিচে হলে আর কমপ্রেস করার দরকার নেই
    if (file.size <= MAX_BYTES) return file;

    // লোগো/সিগনেচার PNG স্বচ্ছতা নষ্ট না করতে চাইলে skip করা যায়, তবে পাসপোর্ট/প্রতিযোগীর ছবি সবসময় কমপ্রেস হবে
    const kind = String((opts && opts.kind) || '').toLowerCase();
    if (kind === 'sig' || kind === 'logo') return file;

    try {
      const img = await loadImageFromFile(file);
      let maxSide = (kind === 'gallery' || kind === 'notice') ? 900 : 480;
      const maxTarget = (kind === 'gallery' || kind === 'notice') ? 120 * 1024 : MAX_BYTES;

      // WebP সাপোর্ট চেক (WebP সবচেয়ে কম সাইজে ঝকঝকে ছবি দেয়)
      const testCvs = document.createElement('canvas');
      testCvs.width = 2; testCvs.height = 2;
      const supportsWebp = testCvs.toDataURL('image/webp').startsWith('data:image/webp');
      const outMime = supportsWebp ? 'image/webp' : 'image/jpeg';
      const outExt = supportsWebp ? '.webp' : '.jpg';

      let bestBlob = null;
      for (let attempt = 0; attempt < 4; attempt++) {
        const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(80, Math.round((img.width || 400) * scale));
        const h = Math.max(80, Math.round((img.height || 400) * scale));
        const cvs = document.createElement('canvas');
        cvs.width = w;
        cvs.height = h;
        const ctx = cvs.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        for (let q = 0.78; q >= 0.34; q -= 0.11) {
          const blob = await canvasToBlob(cvs, outMime, q);
          if (!blob) continue;
          bestBlob = blob;
          if (blob.size <= maxTarget) {
            const newName = name.replace(/\.[^.]+$/, '') + outExt;
            try { return new File([blob], newName, { type: outMime, lastModified: Date.now() }); }
            catch (_e) { return blob; }
          }
        }
        maxSide = Math.round(maxSide * 0.78);
      }
      if (bestBlob && bestBlob.size < file.size) {
        const newName = name.replace(/\.[^.]+$/, '') + outExt;
        try { return new File([bestBlob], newName, { type: outMime, lastModified: Date.now() }); }
        catch (_e) { return bestBlob; }
      }
    } catch (_e) {}
    return file;
  }

  function hookUploadMedia() {
    if (!SA.DB || typeof SA.DB.uploadMedia !== 'function' || SA.DB._saPhotoCompHooked) return;
    const origUpload = SA.DB.uploadMedia.bind(SA.DB);
    SA.DB.uploadMedia = async function (file, opts) {
      let finalFile = file;
      try {
        finalFile = await compressImageFile(file, opts || {});
        if (finalFile !== file && opts && finalFile.type === 'image/webp') {
          opts = Object.assign({}, opts, { ext: 'webp' });
        }
      } catch (_e) {}
      return origUpload(finalFile, opts);
    };
    SA.DB._saPhotoCompHooked = true;
  }

  // যদি সরাসরি dataURL (Base64) হিসেবে sa_athletes-এ ছবি সেভ হয়, সেটাও <= ৫০ KB করে দেবে
  function hookBase64AthletePhoto() {
    if (!SA.DB || typeof SA.DB.upsert !== 'function' || SA.DB._saB64CompHooked) return;
    const origUpsert = SA.DB.upsert.bind(SA.DB);
    SA.DB.upsert = async function (table, row) {
      try {
        if (table === 'sa_athletes' && row && typeof row.photo_url === 'string' && row.photo_url.startsWith('data:image/') && row.photo_url.length > 68000) {
          const res = await fetch(row.photo_url);
          const blob = await res.blob();
          const comp = await compressImageFile(blob, { kind: 'athlete' });
          if (comp && comp.size < blob.size) {
            row.photo_url = await new Promise(r => {
              const fr = new FileReader();
              fr.onload = () => r(fr.result);
              fr.readAsDataURL(comp);
            });
          }
        }
      } catch (_e) {}
      return origUpsert(table, row);
    };
    SA.DB._saB64CompHooked = true;
  }

  SA.PhotoCompressor = { compressImageFile, MAX_BYTES, TARGET_BYTES };
  hookUploadMedia();
  hookBase64AthletePhoto();
  document.addEventListener('DOMContentLoaded', () => {
    hookUploadMedia();
    hookBase64AthletePhoto();
  });
})(window);

/* === SA.EntryUnlock & Intra Mode Helper (v184) === */
(function (global) {
  'use strict';
  const SA = (global.SA = global.SA || {});

  SA.isIntraMode = function () {
    try {
      const ev = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || {};
      const m = String(ev.mode || '').toLowerCase();
      return m === 'intra' || m.includes('intra') || m.includes('ইন্ট্রা');
    } catch (_e) { return false; }
  };

  SA.EntryUnlock = {
    async unlockCurrentUnit() {
      const me = (SA.Auth && SA.Auth.getCurrentUnit && SA.Auth.getCurrentUnit()) || null;
      if (!me) return SA.toast && SA.toast('ইউনিট পাওয়া যায়নি।');
      me.locked = false;
      me.submitted = false;
      if (SA.DB && typeof SA.DB.upsert === 'function') {
        try { await SA.DB.upsert('sa_units', me); } catch (_e) {}
      }
      if (SA.DB && typeof SA.DB.saveLocal === 'function') {
        try { SA.DB.saveLocal(); } catch (_e) {}
      }
      if (SA.Auth && SA.Auth.session) {
        SA.Auth.session.locked = false;
      }
      if (SA.toast) SA.toast(`🔓 "${me.name}" আনলক করা হয়েছে — এখন প্রতিযোগী যোগ করতে পারবেন`);
      if (SA.Shell && SA.Shell.render) SA.Shell.render();
    },
    renderBannerIfLocked() {
      const me = (SA.Auth && SA.Auth.getCurrentUnit && SA.Auth.getCurrentUnit()) || null;
      if (!me || !me.locked) return '';
      return `<div class="alert-box warn" style="margin:6px 0 10px;padding:8px 12px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
        <span>🔒 <b>${SA.esc(me.name)}</b> ফাইনাল সাবমিট (লক) অবস্থায় আছে।</span>
        <button type="button" class="b s p" onclick="SA.EntryUnlock && SA.EntryUnlock.unlockCurrentUnit()">🔓 এন্ট্রি আনলক করুন</button>
      </div>`;
    }
  };
})(window);

/* === SA.BrandAssets (v188 — NA GRAPHIC Logo & Watermark Sync) === */
(function () {
  const SA = (window.SA = window.SA || {});
  SA.BrandAssets = {
    logoMain: './logo-na.png',
    logoHeader: './logo-na-royal-blue.png',
    watermark: './watermark-na.png',
    apply() {
      if (document.body) document.body.classList.add('sa-wm-active');
      document.querySelectorAll('img[data-sa-logo]').forEach((img) => {
        const mode = img.getAttribute('data-sa-logo');
        img.src = mode === 'header' ? this.logoHeader : this.logoMain;
      });
    }
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => SA.BrandAssets.apply());
  } else {
    SA.BrandAssets.apply();
  }
})();
