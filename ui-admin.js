/* ============================================================================
   Sports Arena v2.0 — ধাপ ২: অ্যাডমিন ড্যাশবোর্ড, ৬-স্তরের ইউনিট ও ডুয়েল পিন,
   আয়োজন/ইন্ট্রা-ইন্টার স্কুল মোড, কাস্টম ইভেন্ট, ৩০ দিনের রিসাইকেল বিন ও অডিট লগ
   ============================================================================ */
(function (global) {
  'use strict';

  const SA = (global.SA = global.SA || {});
  const $ = id => document.getElementById(id);

  const ST = {
    dashSub: 'units', // 'units' | 'events' | 'meet' | 'storage' | 'trash' | 'audit'
    newRole: '',
    newParent: '',
    mgrCat: 'boys',
    mgrSec: 'A'
  };

  function renderDashUnits(me) {
    const ev = SA.DB.getActiveEvent() || {};
    const scopeIds = SA.Auth.scopeUnitIds(me);
    const allUnits = (SA.DB.state.units || []).filter(u => scopeIds.includes(u.id) && u.role !== 'owner');
    const aths = (SA.DB.state.athletes || []).filter(a => scopeIds.includes(a.unit_id));
    const verifiedCnt = aths.filter(a => a.verified).length;
    const lockedUnits = allUnits.filter(u => u.locked).length;
    const activeUnits = allUnits.filter(u => !u.locked && aths.some(a => a.unit_id === u.id)).length;

    const defaultChild = SA.Auth.childRoleFor(me.role, me);
    const allowedRoles = SA.Auth.allowedRolesForEvent().filter(r => r !== 'owner');
    const chosenRole = me.role === 'owner' ? (ST.newRole && allowedRoles.includes(ST.newRole) ? ST.newRole : allowedRoles[0]) : defaultChild;

    // প্যারেন্ট অপশন (অনারের জন্য)
    const parentRole = SA.CHAIN.PARENT[chosenRole];
    const parentCandidates = (ev.mode === 'inter' && chosenRole === 'school')
      ? (SA.DB.state.units || []).filter(u => u.role === 'school' && !u.parent_id)
      : (ev.mode === 'intra' && chosenRole === 'house')
        ? (SA.DB.state.units || []).filter(u => u.role === 'school')
        : (parentRole ? (SA.DB.state.units || []).filter(u => u.role === parentRole) : []);

    return `
      <!-- স্ট্যাটাস ড্যাশবোর্ড -->
      <div class="grid-4" style="margin-bottom:12px">
        <div class="stat-card"><div class="lbl">মোট অধীন ইউনিট</div><div class="val">${allUnits.length}</div></div>
        <div class="stat-card"><div class="lbl">জমা সম্পন্ন (লকড)</div><div class="val" style="color:var(--ok)">${lockedUnits}</div></div>
        <div class="stat-card"><div class="lbl">কাজ চলছে / বাকি</div><div class="val" style="color:var(--warn)">${activeUnits} / ${Math.max(0, allUnits.length - lockedUnits - activeUnits)}</div></div>
        <div class="stat-card"><div class="lbl">মোট প্রতিযোগী (যাচাইকৃত)</div><div class="val">${aths.length} <span class="mu">(${verifiedCnt})</span></div></div>
      </div>

      <!-- নতুন ইউনিট তৈরি (অ্যাডমিন পিন + এন্ট্রি-অ্যাডমিন পিন একসাথে) -->
      ${chosenRole ? `
        <div class="unit-card">
          <h3>➕ নতুন ইউনিট তৈরি (${SA.MODES[ev.mode || 'chain'].label})</h3>
          <div class="grid-3">
            ${me.role === 'owner' ? `
              <div>
                <label class="mu">স্তর / ভূমিকা</label>
                <select id="nu-role" onchange="SA.AdminUI.setNewRole(this.value)">
                  ${allowedRoles.map(r => `<option value="${r}"${r === chosenRole ? ' selected' : ''}>${SA.CHAIN.LABELS[r] || r}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="mu">অভিভাবক (Parent) ইউনিট</label>
                <select id="nu-parent">
                  <option value="">${ev.mode === 'inter' && chosenRole === 'school' ? '— সরাসরি আয়োজক স্কুল (৬-ট্যাব অ্যাডমিন) —' : '— সরাসরি মূল স্তর —'}</option>
                  ${parentCandidates.map(p => `<option value="${SA.esc(p.id)}">${SA.esc(p.name)} (${SA.esc(p.id)})</option>`).join('')}
                </select>
              </div>` : ''}
            <div>
              <label class="mu">${SA.CHAIN.LABELS[chosenRole] || chosenRole}-এর নাম *</label>
              <input id="nu-name" placeholder="যেমন: NARAJOLE-1 CIRCLE / DASPUR PS" style="text-transform:uppercase" oninput="this.value=this.value.toUpperCase()">
            </div>
          </div>
          <button type="button" class="b p s" onclick="SA.AdminUI.createUnit()">✅ তৈরি করুন (অ্যাডমিন + এন্ট্রি পিন)</button>
        </div>` : ''}

      <!-- অধীন ইউনিটের তালিকা -->
      <h3>🏛️ ইউনিট ও ডুয়েল-পিন তালিকা (${allUnits.length}টি)</h3>
      ${allUnits.length ? `
        <div class="tw">
          <table>
            <tr><th>স্তর</th><th>নাম ও আইডি</th><th>অভিভাবক</th><th>অবস্থা</th><th>অ্যাকশন</th></tr>
            ${allUnits.map(u => {
              const par = u.parent_id ? SA.Auth.getUnit(u.parent_id) : null;
              const isOrgSch = SA.Auth.isStandaloneSchoolAdmin(u);
              const isLeaf = (u.role === 'house') || (u.role === 'school' && !isOrgSch);
              const roleBadge = isOrgSch ? (ev.mode === 'intra' ? 'আয়োজক স্কুল (৬-ট্যাব)' : 'হোস্ট স্কুল (৬-ট্যাব)') : (SA.CHAIN.LABELS[u.role] || u.role);
              return `
                <tr>
                  <td><span class="badge info">${roleBadge}</span></td>
                  <td><b>${SA.esc(u.name)}</b><br><span class="mu">${SA.esc(u.id)}</span></td>
                  <td>${par ? SA.esc(par.name) : '—'}</td>
                  <td>
                    <span class="badge ${u.blocked ? 'err' : u.locked ? 'ok' : 'warn'}">${u.blocked ? '⛔ ব্লকড' : u.locked ? '🔒 লকড' : '🔓 সক্রিয়'}</span>
                  </td>
                  <td style="white-space:nowrap">
                    <button type="button" class="b s" onclick="SA.AdminUI.toggleLock('${SA.esc(u.id)}',${u.locked ? 'false' : 'true'})">${u.locked ? '🔓 আনলক' : '🔒 লক'}</button>
                    <button type="button" class="b s" onclick="SA.AdminUI.resetPin('${SA.esc(u.id)}','admin')">🔑 ${isLeaf ? 'পিন রিসেট' : 'অ্যাডমিন পিন'}</button>
                    ${isLeaf ? '' : `<button type="button" class="b s" onclick="SA.AdminUI.resetPin('${SA.esc(u.id)}','entry')">✍️ এন্ট্রি পিন</button>`}
                    <button type="button" class="b s" onclick="SA.AdminUI.toggleBlock('${SA.esc(u.id)}')">${u.blocked ? 'আনব্লক' : 'ব্লক'}</button>
                    <button type="button" class="b s d" onclick="SA.AdminUI.deleteUnitAthletesWithPin('${SA.esc(u.id)}')" title="পিন দিয়ে এই ইউনিটের সব প্রতিযোগীর তালিকা মুছুন">🧹 তালিকা (PIN)</button>
                    <button type="button" class="b s d" onclick="SA.AdminUI.trashUnit('${SA.esc(u.id)}')">🗑</button>
                  </td>
                </tr>`;
            }).join('')}
          </table>
        </div>` : '<p class="mu">এখনো কোনো অধীন ইউনিট তৈরি করা হয়নি।</p>'}
    `;
  }

  function renderMeetSettings(me) {
    const ev = SA.DB.getActiveEvent() || {};
    const events = SA.DB.state.events || [];
    const custom = (ev.custom_events && Array.isArray(ev.custom_events.add)) ? ev.custom_events.add : [];

    return `
      <!-- ফিঙ্গারপ্রিন্ট লগইন ও অ্যাপ লক -->
      ${SA.Biometric ? SA.Biometric.renderSettingsCard() : ''}

      <!-- নিজের ইউনিটের হেডিং, ভেন্যু ও তারিখ -->
      <div class="unit-card">
        <h3>📝 আপনার ইউনিটের হেডিং, ভেন্যু ও তারিখ (${SA.esc(me.name)})</h3>
        <div class="grid-2">
          <div>
            <label class="mu">প্রিন্ট হেডিং</label>
            <input id="us-h" value="${SA.esc(me.heading || ev.name || '')}">
            <label class="mu">ভেন্যু / মাঠের নাম</label>
            <input id="us-v" value="${SA.esc(me.venue || '')}" placeholder="যেমন: দাসপুর ফুটবল ময়দান">
          </div>
          <div>
            <label class="mu">সাব-হেডিং</label>
            <input id="us-s" value="${SA.esc(me.sub_heading || ev.sub_heading || '')}">
            <label class="mu">প্রতিযোগিতার তারিখ</label>
            <input id="us-d" value="${SA.esc(me.event_date || '')}" placeholder="DD-MM-YYYY">
          </div>
        </div>
        <button type="button" class="b p s" onclick="SA.AdminUI.saveUnitProfile()">💾 সেভ করুন</button>
      </div>

      ${me.role === 'owner' ? `
        <!-- আয়োজন সুইচ ও নতুন আয়োজন (সরকারি চেইন / ইন্ট্রা-স্কুল / ইন্টার-স্কুল) -->
        <div class="unit-card">
          <h3>🏟️ আয়োজন ও মোড পরিচালনা (চেইন / ইন্ট্রা / ইন্টার-স্কুল)</h3>
          <label class="mu">সক্রিয় আয়োজন বদলান</label>
          <div class="row-gap">
            <select id="ev-switch" style="flex:1;min-width:220px" onchange="SA.AdminUI.switchEvent(+this.value)">
              ${events.map(x => `<option value="${x.id}"${String(x.id) === String(ev.id) ? ' selected' : ''}>${SA.esc(x.name)} (${x.event_year}) — ${SA.MODES[x.mode || 'chain'].label}</option>`).join('')}
            </select>
          </div>

          <hr style="border:0;border-top:1px solid var(--bd);margin:12px 0">
          <h3>➕ নতুন আয়োজন তৈরি করুন</h3>
          <div class="grid-3">
            <div>
              <label class="mu">আয়োজনের মোড *</label>
              <select id="ne-mode">
                ${Object.values(SA.MODES).map(m => `<option value="${m.id}">${m.label}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="mu">আয়োজনের নাম *</label>
              <input id="ne-name" placeholder="যেমন: দাসপুর প্রাথমিক বিদ্যালয় বার্ষিক ক্রীড়া ২০২৭">
            </div>
            <div>
              <label class="mu">বছর ও বয়সের কাট-অফ তারিখ</label>
              <input id="ne-cutoff" type="date" value="${new Date().getFullYear() + 1}-01-01">
            </div>
          </div>
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;margin-top:6px;cursor:pointer">
            <input type="checkbox" id="ne-empty" style="width:auto;min-height:auto;margin:0">
            ইন্ট্রা/ইন্টার স্কুলের জন্য ডিফল্ট ইভেন্ট বাদ দিয়ে ফাঁকা তালিকা নিয়ে শুরু করুন
          </label>
          <div style="margin-top:6px">
            <button type="button" class="b p s" onclick="SA.AdminUI.createMeet()">✅ নতুন আয়োজন তৈরি</button>
          </div>
        </div>

        <!-- বিদ্যমান আয়োজন তালিকা ও ডিলিট -->
        <div class="unit-card">
          <h3>📋 বিদ্যমান আয়োজন তালিকা (${events.length}টি)</h3>
          <div class="tw" style="margin:8px 0">
            <table>
              <tr>
                <th>নাম</th>
                <th>মোড</th>
                <th>কোড</th>
                <th style="text-align:right">অ্যাকশন</th>
              </tr>
              ${events.map(e => `
                <tr>
                  <td><b>${SA.esc(e.name || '')}</b>${String(e.id) === String(ev.id) ? ' <span class="badge ok">সক্রিয়</span>' : ''}</td>
                  <td>${SA.esc(e.mode || '')}</td>
                  <td><code>${SA.esc(e.code || '')}</code></td>
                  <td style="text-align:right;white-space:nowrap">
                    <button type="button" class="b s" onclick="SA.AdminUI.switchEvent(${e.id})">সুইচ</button>
                    <button type="button" class="b s d" onclick="SA.AdminUI.deleteMeet(${e.id})">🗑️ ডিলিট</button>
                  </td>
                </tr>
              `).join('')}
            </table>
          </div>
        </div>

        <!-- অনার মাস্টার পাসওয়ার্ড পরিবর্তন -->
        <div class="unit-card">
          <h3>🔐 অনার মাস্টার পাসওয়ার্ড পরিবর্তন</h3>
          <div class="row-gap">
            <input id="ow-new-pin" type="password" placeholder="নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)" style="flex:1;min-width:220px">
            <button type="button" class="b s p" onclick="SA.AdminUI.changeOwnerPin()">আপডেট করুন</button>
          </div>
        </div>
      ` : ''}

      <!-- ইন্টার-স্কুল শ্রেণিভিত্তিক (L.K.G - VII+VIII) ইভেন্ট তালিকা -->
      <div class="unit-card">
        <div class="row-between">
          <div>
            <h3 style="margin:0">🏫 ইন্টার-স্কুল শ্রেণিভিত্তিক ইভেন্ট তালিকা (L.K.G – VII+VIII)</h3>
            <div class="mu">হাতের লেখার শিট অনুযায়ী বালক ও বালিকা উভয় বিভাগের ইভেন্টগুলো এখান থেকে দেখে বা কাস্টম ইভেন্টে যুক্ত করতে পারবেন।</div>
          </div>
          <button type="button" class="b s p" onclick="SA.AdminUI.showInterSchoolSheetModal()">📋 তালিকা দেখুন</button>
        </div>
      </div>

      <!-- ধরনভিত্তিক ইভেন্ট শিট কপি সংখ্যা সেটআপ (ট্র্যাক / ফিল্ড / যোগা-জিম / সাংস্কৃতিক) -->
      <div class="unit-card">
        <div class="row-between">
          <div>
            <h3 style="margin:0">📄 ইভেন্ট শিট কপি সংখ্যা সেটআপ (ট্র্যাক / ফিল্ড / যোগা-জিম / সাংস্কৃতিক)</h3>
            <div class="mu">কোন ধরনের ইভেন্টে অফিস, কলিং, স্টার্টার, ব্যক্তিগত বিচারক ও ফাইনাল জাজমেন্ট কপি কটা করে প্রিন্ট হবে (০ = প্রিন্ট হবে না, ১–৫ কপি) তা এখান থেকে স্থায়ীভাবে সেট করুন।</div>
          </div>
          <button type="button" class="b s" onclick="SA.AdminUI.resetSheetCopies()">♻️ ডিফল্ট</button>
        </div>
        ${(() => {
          const scMap = SA.Rules.getSheetCopies();
          const zones = SA.EVENTS.ZONES || [];
          const cols = [
            ['office',  'অফিস কপি'],
            ['calling', 'কলিং কপি'],
            ['starter', 'স্টার্টার'],
            ['judge',   'ব্যক্তিগত জাজ'],
            ['final',   'ফাইনাল জাজ']
          ];
          return `
            <div class="tw" style="margin:8px 0">
              <table>
                <tr>
                  <th>ইভেন্টের ধরন / জোন</th>
                  ${cols.map(([, lbl]) => `<th style="text-align:center">${lbl}</th>`).join('')}
                </tr>
                ${zones.map(z => {
                  const row = scMap[z.id] || {};
                  return `
                    <tr>
                      <td><b>${z.icon} ${SA.esc(z.label)}</b></td>
                      ${cols.map(([ck]) => `
                        <td style="text-align:center">
                          <select id="sc-${z.id}-${ck}" style="width:66px;min-height:34px;margin:0;padding:4px;text-align:center;font-weight:800">
                            ${[0, 1, 2, 3, 4, 5].map(n => `<option value="${n}"${Number(row[ck]) === n ? ' selected' : ''}>${n === 0 ? '0 (না)' : n}</option>`).join('')}
                          </select>
                        </td>`).join('')}
                    </tr>`;
                }).join('')}
              </table>
            </div>`;
        })()}
        <div class="row-gap">
          <button type="button" class="b p s" onclick="SA.AdminUI.saveSheetCopies()">💾 শিট কপি সংখ্যা সেভ করুন</button>
          <span class="mu">টিপস: ব্যক্তিগত জাজে ৩ সেট করলে স্বয়ংক্রিয়ভাবে বিচারক ১, ২ ও ৩-এর আলাদা পাতা প্রিন্ট হবে।</span>
        </div>
      </div>

      <!-- ওনার/অ্যাডমিন কন্ট্রোলড আলাদা ট্যাব: বিদ্যালয় অনুষ্ঠান পরিচালনা (নন-কম্পিটিশন) -->
      <div class="unit-card" style="border-color:var(--acc)">
        ${(() => {
          const ev = SA.DB.getActiveEvent() || {};
          const cfg = ev.config || {};
          const stOn = typeof cfg.stageProgramEnabled === 'boolean'
            ? cfg.stageProgramEnabled
            : (function(){ try { return localStorage.getItem('sa_v2_stage_enabled') === '1'; } catch(_e){ return false; } })();
          const stScope = cfg.stageProgramScope || (function(){ try { return localStorage.getItem('sa_v2_stage_scope') || 'admin'; } catch(_e){ return 'admin'; } })();
          return `
            <div class="row-between">
              <div>
                <h3 style="margin:0">🎭 বিদ্যালয় অনুষ্ঠান পরিচালনা ট্যাব (নন-কম্পিটিশন / সাংস্কৃতিক ম্যানেজমেন্ট)</h3>
                <div class="mu">এটি চালু করলে মূল মেনুতে আলাদা <b>«🎭 অনুষ্ঠান পরিচালনা»</b> ট্যাব যুক্ত হবে (গান, তবলা সহযোগী, নৃত্য, আবৃত্তি, নাটক, VIP/সাধারণ অতিথি বরণ ও উদ্বোধনী প্রোটোকল)। বন্ধ থাকলে কেবল খেলার প্রতিযোগিতার ট্যাবগুলো দেখাবে।</div>
              </div>
              <span class="badge ${stOn ? 'ok' : 'warn'}">${stOn ? '✓ চালু আছে' : 'বন্ধ আছে'}</span>
            </div>
            <div class="grid-2" style="margin-top:8px">
              <div class="row-gap">
                <button type="button" class="b s${stOn ? ' on' : ' p'}" onclick="SA.AdminUI.toggleStageProgramTab()">${stOn ? '🔴 ট্যাবটি বন্ধ করুন' : '🟢 অনুষ্ঠান পরিচালনা ট্যাব চালু করুন'}</button>
                ${stOn ? `<button type="button" class="b s" onclick="SA.Shell.setTab('stage')">🎭 এখনই ট্যাবে যান</button>` : ''}
              </div>
              <div>
                <label class="mu">কারা এই ট্যাবটি দেখতে পাবেন?</label>
                <select onchange="SA.AdminUI.setStageProgramScope(this.value)">
                  <option value="admin"${stScope === 'admin' ? ' selected' : ''}>শুধু ওনার ও অ্যাডমিন লগইনে</option>
                  <option value="all"${stScope === 'all' ? ' selected' : ''}>অ্যাডমিন ও এন্ট্রি/বিদ্যালয় — উভয় লগইনেই</option>
                </select>
              </div>
            </div>`;
        })()}
      </div>

      <div class="unit-card">
        <h3>🎯 বিভাগ, শ্রেণি/বয়স ও প্রতিযোগিতার তালিকা কাস্টমাইজ করুন</h3>
        <p class="mu">ডিফল্ট ইভেন্ট ডিলিট করে সম্পূর্ণ নিজস্ব ইভেন্ট তালিকা, নতুন বিভাগ/উপ-বিভাগ এবং প্রতি বিভাগে কোন শ্রেণি ও বয়স যুক্ত হবে তা সেট করতে ম্যানেজার খুলুন।</p>
        <button type="button" class="b p s" onclick="SA.AdminUI.setDashSub('events')">🎯 বিভাগ ও ইভেন্ট ম্যানেজার খুলুন</button>
      </div>
    `;
  }

  function renderEventsManager(me) {
    SA.Rules.syncEventMaps();
    const ev = SA.DB.getActiveEvent() || {};
    const sc = SA.Rules.getSchema(ev);
    const cats = SA.Rules.getCategories();
    if (cats.length && !cats.some(c => c.id === ST.mgrCat)) ST.mgrCat = cats[0].id;
    const curCat = SA.Rules.getCategory(ST.mgrCat);
    const curSecs = SA.Rules.getSections(ST.mgrCat);
    if (curSecs.length && !curSecs.some(s => s.id === ST.mgrSec)) ST.mgrSec = curSecs[0].id;
    const activeEvs = curCat ? SA.Rules.eventsDetailedFor(ST.mgrCat, ST.mgrSec) : [];
    const stdClasses = SA.EVENTS.ALL_STD_CLASSES || [];
    const intraCardHtml = (ev.mode === 'intra' && window.SA && SA.EVENTS && typeof SA.EVENTS.renderIntraEventsManager === 'function')
      ? `<div class="unit-card" id="intraEventsCard"></div>`
      : '';
    if (ev.mode === 'intra' && window.SA && SA.EVENTS && typeof SA.EVENTS.renderIntraEventsManager === 'function') {
      setTimeout(() => {
        const el = document.getElementById('intraEventsCard');
        if (el) SA.EVENTS.renderIntraEventsManager(el);
      }, 0);
    }

    return `
      ${intraCardHtml}
      <!-- বয়স কাট-অফ তারিখ ও কুইক রিসেট -->
      <div class="unit-card" style="background:var(--pale)">
        <div class="row-between">
          <div>
            <h3 style="margin:0">🎯 বিভাগ, শ্রেণি/বয়স ও ইভেন্ট তালিকা ম্যানেজার</h3>
            <div class="mu">অ্যাডমিন এখান থেকে ডিফল্ট ইভেন্ট ও বিভাগ ডিলিট করতে, নিজের মতো নতুন বিভাগ/শ্রেণি/বয়স তৈরি করতে এবং জমা তালিকা ও ইভেন্ট শিটে শ্রেণি/বয়স দেখানো নিয়ন্ত্রণ করতে পারবেন।</div>
          </div>
          <button type="button" class="b s" onclick="SA.AdminUI.restoreDefaultCatalog()">♻️ ডিফল্ট ফিরিয়ে আনুন</button>
        </div>
        <div class="row-gap" style="margin-top:8px">
          <label class="mu" style="font-weight:700">📅 বয়স হিসাবের কাট-অফ তারিখ:</label>
          <input id="mgr-cutoff" type="date" value="${SA.esc((ev.cutoff_date || SA.Rules.getCutoffDate().iso).slice(0, 10))}" style="width:auto;min-width:170px;margin:0">
          <button type="button" class="b s p" onclick="SA.AdminUI.saveCutoffDate()">💾 তারিখ সেভ</button>
        </div>
      </div>

      <!-- ১. বিভাগ (Category) পরিচালনা -->
      <div class="unit-card">
        <h3>📂 ১. বিভাগ (Category) তৈরি ও ডিলিট (${cats.length}টি সক্রিয়)</h3>
        <div class="chip-row" style="margin-bottom:8px">
          ${cats.map(c => `
            <span class="badge ${c.id === ST.mgrCat ? 'ok' : 'info'}" style="padding:4px 10px;font-size:13px">
              <a href="javascript:void(0)" style="color:inherit;text-decoration:none" onclick="SA.AdminUI.setMgrCat('${SA.esc(c.id)}')">${c.icon || '🏅'} <b>${SA.esc(c.label)}</b> (${c.noSec ? 'উপ-বিভাগ ছাড়া' : 'সর্বোচ্চ ' + (c.maxEv || 2) + ' ইভেন্ট'})</a>
              <a href="javascript:void(0)" title="এই বিভাগটি মুছুন" style="color:var(--err);text-decoration:none;margin-left:6px;font-weight:900" onclick="SA.AdminUI.deleteCategory('${SA.esc(c.id)}')">✕</a>
            </span>`).join('')}
        </div>
        <div class="grid-3">
          <div>
            <label class="mu">নতুন বিভাগের নাম *</label>
            <input id="mc-label" placeholder="যেমন: কনিষ্ঠ বালক / উন্মুক্ত (Open)">
          </div>
          <div>
            <label class="mu">উপ-বিভাগ (ক/খ/গ) থাকবে?</label>
            <select id="mc-nosec">
              <option value="no">হ্যাঁ (উপ-বিভাগ থাকবে)</option>
              <option value="yes">না (সরাসরি একক বিভাগ)</option>
            </select>
          </div>
          <div>
            <label class="mu">সর্বোচ্চ ইভেন্ট সংখ্যা</label>
            <select id="mc-maxev">
              <option value="2">সর্বোচ্চ ২টি ইভেন্ট</option>
              <option value="1">সর্বোচ্চ ১টি ইভেন্ট</option>
              <option value="3">সর্বোচ্চ ৩টি ইভেন্ট</option>
            </select>
          </div>
        </div>
        <button type="button" class="b p s" onclick="SA.AdminUI.addCategory()">+ নতুন বিভাগ তৈরি করুন</button>
      </div>

      <!-- ২. উপ-বিভাগ (Group), শ্রেণি ও বয়সের সীমা সেটআপ -->
      ${cats.length ? `
      <div class="unit-card">
        <div class="row-between">
          <h3 style="margin:0">🏷️ ২. উপ-বিভাগ, অনুমোদিত শ্রেণি ও বয়স সীমা — ${SA.esc(curCat.label)}</h3>
          <select style="width:auto;min-width:170px;margin:0" onchange="SA.AdminUI.setMgrCat(this.value)">
            ${cats.map(c => `<option value="${SA.esc(c.id)}"${c.id === ST.mgrCat ? ' selected' : ''}>বিভাগ: ${SA.esc(c.label)}</option>`).join('')}
          </select>
        </div>
        ${curCat.noSec ? `<p class="mu" style="margin-top:6px">এই বিভাগটি উপ-বিভাগ ছাড়া একক বিভাগ হিসেবে সেট করা আছে।</p>` : `
          <p class="mu" style="margin:4px 0 8px">প্রতিটি উপ-বিভাগে কোন কোন শ্রেণি ও কত বয়স যুক্ত হবে তা টিক দিয়ে সেভ করুন। <b>«জমা তালিকা ও ইভেন্ট শিটে দেখান»</b> চালু রাখলে প্রিন্ট করা তালিকা ও ৪-কপি ইভেন্ট শিটে শ্রেণি ও বয়সের নিয়ম স্বয়ংক্রিয়ভাবে দেখাবে।</p>
          ${curSecs.map(s => {
            const extraCls = (s.classes || []).filter(k => !stdClasses.some(x => x[0] === k)).join(', ');
            const metaPrev = SA.Rules.secMetaText(ST.mgrCat, s.id, true) || 'সব শ্রেণি অনুমোদিত • বয়স সীমা নেই';
            return `
              <div class="unit-card" style="margin:8px 0;padding:10px;background:var(--pale)">
                <div class="row-between">
                  <div><b>${SA.esc(SA.Rules.secLabel(ST.mgrCat, s.id))}</b> <span class="badge info">কোড: ${SA.esc(s.id)}</span> <span class="mu">(${SA.esc(metaPrev)})</span></div>
                  <button type="button" class="b s d" onclick="SA.AdminUI.deleteSection('${SA.esc(ST.mgrCat)}','${SA.esc(s.id)}')">🗑 উপ-বিভাগ মুছুন</button>
                </div>
                <div class="grid-3" style="margin-top:6px">
                  <div>
                    <label class="mu">উপ-বিভাগের নাম</label>
                    <input id="ms-lbl-${SA.esc(s.id)}" value="${SA.esc(s.label)}" placeholder="যেমন: ক / সিনিয়র">
                  </div>
                  <div>
                    <label class="mu">সর্বনিম্ন বয়স (ফাঁকা = নেই)</label>
                    <input id="ms-min-${SA.esc(s.id)}" type="number" min="0" max="60" value="${s.minAge != null ? s.minAge : ''}" placeholder="যেমন: 3">
                  </div>
                  <div>
                    <label class="mu">সর্বোচ্চ বয়স (ফাঁকা = বয়স সীমা বন্ধ)</label>
                    <input id="ms-max-${SA.esc(s.id)}" type="number" min="0" max="60" value="${s.maxAge != null ? s.maxAge : ''}" placeholder="যেমন: 7 / 9 / 11">
                  </div>
                </div>
                <label class="mu" style="display:block;margin-top:4px;font-weight:700">এই উপ-বিভাগে অনুমোদিত শ্রেণি বেছে নিন (কিছুই টিক না দিলে সব শ্রেণি চলবে):</label>
                <div class="chip-row" style="margin:4px 0">
                  ${stdClasses.map(([code]) => `
                    <label style="display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border:1px solid var(--bd);border-radius:8px;background:var(--cd-solid);cursor:pointer;font-size:12.5px;font-weight:700">
                      <input type="checkbox" class="ms-cls-${SA.esc(s.id)}" value="${SA.esc(code)}" style="width:auto;min-height:auto;margin:0"${(s.classes || []).includes(code) ? ' checked' : ''}>
                      ${SA.esc(code)}
                    </label>`).join('')}
                </div>
                <div class="grid-2" style="align-items:center;margin-top:4px">
                  <input id="ms-xcls-${SA.esc(s.id)}" value="${SA.esc(extraCls)}" placeholder="অন্যান্য কাস্টম শ্রেণি (কমা দিয়ে, যেমন: Nursery, KG)" style="margin:0">
                  <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;cursor:pointer">
                    <input type="checkbox" id="ms-show-${SA.esc(s.id)}" style="width:auto;min-height:auto;margin:0"${s.showMeta !== false ? ' checked' : ''}>
                    জমা তালিকা ও ইভেন্ট শিটে শ্রেণি/বয়স দেখান
                  </label>
                </div>
                <div style="margin-top:8px">
                  <button type="button" class="b s p" onclick="SA.AdminUI.saveSectionRule('${SA.esc(ST.mgrCat)}','${SA.esc(s.id)}')">💾 এই উপ-বিভাগের নিয়ম সেভ করুন</button>
                </div>
              </div>`;
          }).join('')}

          <div class="unit-card" style="border-style:dashed;margin-top:10px">
            <b>➕ ${SA.esc(curCat.label)} বিভাগে নতুন উপ-বিভাগ যোগ করুন</b>
            <div class="grid-3" style="margin-top:6px">
              <input id="ns-lbl" placeholder="উপ-বিভাগের নাম * (যেমন: ঘ / সিনিয়র)">
              <input id="ns-cls" placeholder="শ্রেণি (কমা দিয়ে, যেমন: VI, VII, VIII)">
              <input id="ns-max" type="number" min="0" max="60" placeholder="সর্বোচ্চ বয়স (ঐচ্ছিক, যেমন: 14)">
            </div>
            <div class="row-gap">
              <button type="button" class="b s p" onclick="SA.AdminUI.addSection('${SA.esc(ST.mgrCat)}')">+ নতুন উপ-বিভাগ যোগ</button>
              <button type="button" class="b s" onclick="SA.AdminUI.applyKhaGaSections('${SA.esc(ST.mgrCat)}')">🔤 ক / খ / গ সেট করুন</button>
            </div>
          </div>
        `}
      </div>

      <!-- ৩. প্রতিযোগিতার ইভেন্ট তালিকা (ডিফল্ট ডিলিট + নিজস্ব ইভেন্ট তৈরি) -->
      <div class="unit-card">
        <div class="row-between">
          <h3 style="margin:0">🏃 ৩. প্রতিযোগিতার ইভেন্ট তালিকা — ${SA.esc(curCat.label)}${ST.mgrSec ? ' • ' + SA.esc(SA.Rules.secLabel(ST.mgrCat, ST.mgrSec)) : ''} (${activeEvs.length}টি)</h3>
          <div class="row-gap">
            <select style="width:auto;min-width:140px;margin:0" onchange="SA.AdminUI.setMgrCat(this.value)">
              ${cats.map(c => `<option value="${SA.esc(c.id)}"${c.id === ST.mgrCat ? ' selected' : ''}>${SA.esc(c.label)}</option>`).join('')}
            </select>
            ${curCat.noSec ? '' : `
              <select style="width:auto;min-width:130px;margin:0" onchange="SA.AdminUI.setMgrSec(this.value)">
                ${curSecs.map(s => `<option value="${SA.esc(s.id)}"${s.id === ST.mgrSec ? ' selected' : ''}>${SA.esc(SA.Rules.secLabel(ST.mgrCat, s.id))}</option>`).join('')}
              </select>`}
          </div>
        </div>
        <p class="mu" style="margin:4px 0 8px">নিচের যেকোনো ডিফল্ট বা কাস্টম ইভেন্ট <b>✕</b> বাটনে চাপ দিয়ে ডিলিট করতে পারবেন এবং নিচে থেকে নিজের নতুন ইভেন্ট যোগ করতে পারবেন।</p>

        ${activeEvs.length ? `
          <div class="chip-row" style="margin-bottom:10px">
            ${activeEvs.map(e => `
              <span class="badge ${e.isDefault ? 'info' : 'ok'}" style="padding:5px 10px;font-size:13px">
                ${SA.esc(e.name)}${e.en ? ' (' + SA.esc(e.en) + ')' : ''}${e.exclusive ? ' 🔒' : ''}
                <small style="opacity:.75;margin-left:3px">[${e.isDefault ? 'ডিফল্ট' : 'কাস্টম'}]</small>
                <a href="javascript:void(0)" title="এই ইভেন্টটি মুছুন" style="color:var(--err);text-decoration:none;margin-left:6px;font-weight:900" onclick="SA.AdminUI.deleteEventItem('${SA.esc(ST.mgrCat)}','${SA.esc(curCat.noSec ? '' : ST.mgrSec)}','${SA.esc(e.name)}')">✕</a>
              </span>`).join('')}
          </div>` : `<div class="alert-box">এই বিভাগে এখন কোনো ইভেন্ট নেই। নিচ থেকে নতুন ইভেন্ট যোগ করুন।</div>`}

        <div class="grid-3">
          <input id="ce-name" placeholder="নতুন ইভেন্টের নাম (বাংলা) * যেমন: ম্যারাথন দৌড়">
          <input id="ce-en" placeholder="ইংরেজি নাম (ঐচ্ছিক) যেমন: Marathon Race">
          <div class="row-gap" style="flex-wrap:wrap">
            <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;cursor:pointer">
              <input type="checkbox" id="ce-excl" style="width:auto;min-height:auto;margin:0">
              একক ইভেন্ট
            </label>
            <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;cursor:pointer">
              <input type="checkbox" id="ce-nosec" style="width:auto;min-height:auto;margin:0">
              উপ-বিভাগ ছাড়া (ম্যারাথন)
            </label>
          </div>
        </div>
        <div class="row-gap" style="margin-top:6px">
          <button type="button" class="b p s" onclick="SA.AdminUI.addCustomEvent()">+ এই বিভাগে ইভেন্ট যোগ</button>
          <button type="button" class="b s" onclick="SA.AdminUI.addPresetEvents()">⚡ স্কুল প্রিসেট যোগ</button>
          <button type="button" class="b s d" onclick="SA.AdminUI.clearAllDefaultEvents()">🗑️ সব ডিফল্ট ইভেন্ট মুছুন</button>
          ${sc.clearDefaults || sc.off.length ? `<button type="button" class="b s" onclick="SA.AdminUI.restoreDefaultEventsOnly()">♻️ ডিফল্ট ইভেন্ট ফেরান</button>` : ''}
        </div>
      </div>` : ''}
    `;
  }

  function renderTrashView() {
    const tr = SA.DB.state.trash || { units: [], athletes: [], escorts: [], media: [] };
    const athList = tr.athletes || [];
    const unitList = tr.units || [];
    const totalCount = athList.length + unitList.length;
    return `
      <div class="row-between" style="flex-wrap:wrap;gap:6px">
        <h3 style="margin:0">🗑️ রিসাইকেল বিন (৩০ দিন পর্যন্ত পুনরুদ্ধারযোগ্য)</h3>
        <div class="row-gap" style="gap:6px">
          ${totalCount ? `<button type="button" class="b s d" onclick="SA.AdminUI.emptyRecycleBin()">🧹 পুরো রিসাইকেল বিন খালি করুন (${totalCount})</button>` : ''}
          <button type="button" class="b s" onclick="SA.AdminUI.reloadTrash()">🔄 রিফ্রেশ</button>
        </div>
      </div>
      <p class="mu">ভুল করে ডিলিট হয়ে যাওয়া প্রতিযোগী বা ইউনিট ১ ক্লিকে ফিরিয়ে আনুন, অথবা টিক দিয়ে একসাথে একাধিক / সব স্থায়ীভাবে মুছুন।</p>

      <div class="row-between" style="flex-wrap:wrap;gap:6px;margin-top:8px">
        <h4 style="margin:0">মুছে ফেলা প্রতিযোগী (${athList.length})</h4>
        ${athList.length ? `
          <div class="row-gap" style="gap:5px">
            <button type="button" class="b s p" onclick="SA.AdminUI.bulkTrashAction('sa_athletes','restore')">♻️ নির্বাচিতগুলো রিস্টোর</button>
            <button type="button" class="b s d" onclick="SA.AdminUI.bulkTrashAction('sa_athletes','delete')">❌ নির্বাচিতগুলো স্থায়ী মুছুন</button>
          </div>` : ''}
      </div>
      ${athList.length ? `
        <div class="tw" style="margin-top:6px">
          <table>
            <tr>
              <th style="width:34px;text-align:center"><input type="checkbox" id="tr-all-ath" onchange="SA.AdminUI.toggleTrashSelectAll('sa_athletes',this.checked)" title="সব প্রতিযোগী বাছুন" style="width:16px;height:16px;min-height:16px;margin:0;cursor:pointer"></th>
              <th>নাম</th><th>বিভাগ</th><th>মোছার তারিখ</th><th>অ্যাকশন</th>
            </tr>
            ${athList.map(a => `
              <tr>
                <td style="text-align:center"><input type="checkbox" class="tr-chk-sa_athletes" value="${SA.esc(a.id)}" style="width:16px;height:16px;min-height:16px;margin:0;cursor:pointer"></td>
                <td><b>${SA.esc(a.name)}</b></td>
                <td>${SA.Rules.catLabel(a.cat)} ${SA.Rules.secLabel(a.cat, a.sec, false)}</td>
                <td>${SA.esc(String(a.deleted_at || '').slice(0, 10))}</td>
                <td style="white-space:nowrap">
                  <button type="button" class="b s p" onclick="SA.AdminUI.restoreItem('sa_athletes','${SA.esc(a.id)}')">♻️ রিস্টোর</button>
                  <button type="button" class="b s d" onclick="SA.AdminUI.hardDeleteItem('sa_athletes','${SA.esc(a.id)}')">❌ স্থায়ী মুছুন</button>
                </td>
              </tr>`).join('')}
          </table>
        </div>` : '<p class="mu">কোনো মোছা প্রতিযোগী নেই।</p>'}

      <div class="row-between" style="flex-wrap:wrap;gap:6px;margin-top:14px">
        <h4 style="margin:0">মুছে ফেলা ইউনিট (${unitList.length})</h4>
        ${unitList.length ? `
          <div class="row-gap" style="gap:5px">
            <button type="button" class="b s p" onclick="SA.AdminUI.bulkTrashAction('sa_units','restore')">♻️ নির্বাচিতগুলো রিস্টোর</button>
            <button type="button" class="b s d" onclick="SA.AdminUI.bulkTrashAction('sa_units','delete')">❌ নির্বাচিতগুলো স্থায়ী মুছুন</button>
          </div>` : ''}
      </div>
      ${unitList.length ? `
        <div class="tw" style="margin-top:6px">
          <table>
            <tr>
              <th style="width:34px;text-align:center"><input type="checkbox" id="tr-all-unit" onchange="SA.AdminUI.toggleTrashSelectAll('sa_units',this.checked)" title="সব ইউনিট বাছুন" style="width:16px;height:16px;min-height:16px;margin:0;cursor:pointer"></th>
              <th>নাম</th><th>স্তর</th><th>অ্যাকশন</th>
            </tr>
            ${unitList.map(u => `
              <tr>
                <td style="text-align:center"><input type="checkbox" class="tr-chk-sa_units" value="${SA.esc(u.id)}" style="width:16px;height:16px;min-height:16px;margin:0;cursor:pointer"></td>
                <td><b>${SA.esc(u.name)}</b> (${SA.esc(u.id)})</td>
                <td>${SA.CHAIN.LABELS[u.role] || u.role}</td>
                <td style="white-space:nowrap">
                  <button type="button" class="b s p" onclick="SA.AdminUI.restoreItem('sa_units','${SA.esc(u.id)}')">♻️ রিস্টোর</button>
                  <button type="button" class="b s d" onclick="SA.AdminUI.hardDeleteItem('sa_units','${SA.esc(u.id)}')">❌ স্থায়ী মুছুন</button>
                </td>
              </tr>`).join('')}
          </table>
        </div>` : '<p class="mu">কোনো মোছা ইউনিট নেই।</p>'}
    `;
  }

  function renderAuditView() {
    const logs = SA.DB.state.audits || [];
    return `
      <h3>📜 অ্যাডমিন অডিট লগ (সর্বশেষ ${logs.length}টি অ্যাকশন)</h3>
      <p class="mu">কে কখন বিভাগ বদলালেন, চেস্ট তৈরি করলেন, ভেরিফাই বা ডিলিট করলেন তার রেকর্ড।</p>
      ${logs.length ? `
        <div class="tw">
          <table>
            <tr><th>সময়</th><th>ব্যবহারকারী</th><th>অ্যাকশন</th><th>বিস্তারিত</th></tr>
            ${logs.slice(0, 60).map(l => `
              <tr>
                <td style="white-space:nowrap">${SA.esc(String(l.created_at || '').replace('T', ' ').slice(0, 16))}</td>
                <td><b>${SA.esc(l.actor_name || l.actor_id)}</b><br><span class="mu">${SA.esc(l.actor_role)}</span></td>
                <td><span class="badge info">${SA.esc(l.action)}</span></td>
                <td style="font-size:12.5px">${SA.esc(JSON.stringify(l.details || {})).slice(0, 140)}</td>
              </tr>`).join('')}
          </table>
        </div>` : '<p class="mu">এখনও কোনো অডিট লগ জমা হয়নি।</p>'}
    `;
  }

  SA.AdminUI = {
    renderDashTab() {
      const me = SA.Auth.getCurrentUnit();
      if (!me) return '';
      const sub = `
        <div class="subtabs">
          <button type="button" class="b s${ST.dashSub === 'units' ? ' on' : ''}" onclick="SA.AdminUI.setDashSub('units')">🏛️ ড্যাশবোর্ড ও ইউনিট</button>
          <button type="button" class="b s${ST.dashSub === 'events' ? ' on' : ''}" onclick="SA.AdminUI.setDashSub('events')">🎯 বিভাগ ও ইভেন্ট ম্যানেজার</button>
          <button type="button" class="b s${ST.dashSub === 'meet' ? ' on' : ''}" onclick="SA.AdminUI.setDashSub('meet')">⚙️ আয়োজন ও সেটিংস</button>
          <button type="button" class="b s${ST.dashSub === 'storage' ? ' on' : ''}" onclick="SA.AdminUI.setDashSub('storage')">🗂️ স্টোরেজ ও মিডিয়া</button>
          <button type="button" class="b s${ST.dashSub === 'trash' ? ' on' : ''}" onclick="SA.AdminUI.setDashSub('trash')">🗑️ রিসাইকেল বিন</button>
          <button type="button" class="b s${ST.dashSub === 'audit' ? ' on' : ''}" onclick="SA.AdminUI.setDashSub('audit')">📜 অডিট লগ</button>
        </div>`;

      let body = '';
      if (ST.dashSub === 'events') body = renderEventsManager(me);
      else if (ST.dashSub === 'meet') body = renderMeetSettings(me);
      else if (ST.dashSub === 'storage') body = SA.StorageMgr.renderStorageSubTab();
      else if (ST.dashSub === 'trash') body = renderTrashView();
      else if (ST.dashSub === 'audit') body = renderAuditView();
      else body = renderDashUnits(me);

      return `<div class="cd">${sub}${body}</div>`;
    },

    setDashSub(s) {
      ST.dashSub = s;
      if (s === 'trash') SA.DB.loadTrash().then(() => SA.Shell.render());
      else SA.Shell.render();
    },

    async deleteMeet(evId) {
      if (!evId) return;
      const events = SA.DB.state.events || [];
      const target = events.find(e => String(e.id) === String(evId));
      const label = target ? target.name : evId;
      if (!confirm(`"${label}" আয়োজনটি স্থায়ীভাবে ডিলিট করতে চান?`)) return;
      try {
        if (SA.DB.removeEventCascade) await SA.DB.removeEventCascade('sa_events', evId);
        else if (SA.DB.remove) await SA.DB.remove('sa_events', evId);
        else if (SA.DB.hardDelete) await SA.DB.hardDelete('sa_events', evId);
      } catch (_e) {}
      SA.DB.state.events = events.filter(e => String(e.id) !== String(evId));
      if (String(SA.DB.state.eventId) === String(evId)) {
        const nextEv = SA.DB.state.events[0] || null;
        SA.DB.state.eventId = nextEv ? nextEv.id : null;
        if (nextEv && SA.DB.loadUnitsForEvent) {
          await SA.DB.loadUnitsForEvent(nextEv.id);
        }
      }
      if (SA.DB.state) {
        if (Array.isArray(SA.DB.state.units)) {
          SA.DB.state.units = SA.DB.state.units.filter(u => String(u.event_id || u.eventId || '') !== String(evId));
        }
        if (Array.isArray(SA.DB.state.entries)) {
          SA.DB.state.entries = SA.DB.state.entries.filter(en => String(en.event_id || en.eventId || '') !== String(evId));
        }
      }
      SA.toast(`"${label}" আয়োজন ডিলিট হয়েছে ✔`);
      SA.Shell.render();
    },
    setNewRole(r) { ST.newRole = r; SA.Shell.render(); },

    async createUnit() {
      const me = SA.Auth.getCurrentUnit();
      if (!me) return;
      const name = ($('nu-name') ? $('nu-name').value : '').trim();
      const role = me.role === 'owner'
        ? ($('nu-role') ? $('nu-role').value : SA.Auth.childRoleFor('owner', me))
        : SA.Auth.childRoleFor(me.role, me);
      const parentId = me.role === 'owner'
        ? (($('nu-parent') && $('nu-parent').value) || null)
        : me.id;

      try {
        const res = await SA.Auth.createUnit({ name, role, parentId });
        SA.modal('নতুন ইউনিট তৈরি হয়েছে ✔', `
          <p><b>নাম:</b> ${SA.esc(res.unit.name)} (${SA.CHAIN.LABELS[res.unit.role] || res.unit.role})</p>
          <p><b>ইউনিট আইডি:</b> <code style="font-size:16px;font-weight:800">${SA.esc(res.unit.id)}</code></p>
          ${res.isLeaf
            ? `<p><b>এন্ট্রি পিন (৪-ডিজিট):</b> <b style="font-size:18px">${res.entryPin}</b></p>`
            : `<p><b>ইউনিট অ্যাডমিন পিন (নিজের খেলা পরিচালনা):</b> <b style="font-size:18px">${res.adminPin}</b></p>
               <p><b>এন্ট্রি-অ্যাডমিন পিন (ওপরের স্তরে পাঠানো):</b> <b style="font-size:18px">${res.entryPin}</b></p>`}
          <p class="mu">এই পিনগুলো এখনই লিখে রাখুন — নিরাপত্তার জন্য এগুলো হ্যাশ করে সেভ হয়েছে।</p>
        `);
        SA.Shell.render();
      } catch (err) {
        SA.toast(err.message);
      }
    },

    async resetPin(unitId, kind) {
      if (!confirm(`নতুন ৪-ডিজিট ${kind === 'entry' ? 'এন্ট্রি-অ্যাডমিন' : 'অ্যাডমিন'} পিন তৈরি করবেন?`)) return;
      const pin = await SA.Auth.resetPin(unitId, kind);
      const u = SA.Auth.getUnit(unitId);
      SA.modal('নতুন পিন তৈরি ✔', `<p><b>${SA.esc(u.name)}</b> (${SA.esc(u.id)})<br>নতুন ${kind === 'entry' ? 'এন্ট্রি-অ্যাডমিন' : 'অ্যাডমিন'} পিন: <b style="font-size:20px">${pin}</b></p>`);
      SA.Shell.render();
    },

    async toggleLock(unitId, lockVal) {
      const u = SA.Auth.getUnit(unitId);
      if (!u) return;
      u.locked = !!lockVal;
      u.locked_at = lockVal ? new Date().toISOString() : null;
      await SA.DB.upsert('sa_units', u);
      await SA.DB.logAudit(SA.Auth.session, lockVal ? 'unit_lock' : 'unit_unlock', 'sa_units', u.id, { name: u.name });
      SA.toast(lockVal ? `${u.name} লক করা হয়েছে 🔒` : `${u.name} আনলক করা হয়েছে 🔓`);
      SA.Shell.render();
    },

    async toggleBlock(unitId) {
      const u = SA.Auth.getUnit(unitId);
      if (!u) return;
      u.blocked = !u.blocked;
      await SA.DB.upsert('sa_units', u);
      await SA.DB.logAudit(SA.Auth.session, u.blocked ? 'unit_block' : 'unit_unblock', 'sa_units', u.id, { name: u.name });
      SA.toast(u.blocked ? 'ইউনিট ব্লক করা হয়েছে' : 'ব্লক সরানো হয়েছে');
      SA.Shell.render();
    },

    async trashUnit(unitId) {
      const u = SA.Auth.getUnit(unitId);
      if (!u) return;
      if (!confirm(`"${u.name}" ইউনিটটিকে রিসাইকেল বিনে (৩০ দিন) পাঠাবেন?`)) return;
      await SA.DB.softDelete('sa_units', u.id);
      await SA.DB.logAudit(SA.Auth.session, 'unit_trash', 'sa_units', u.id, { name: u.name });
      SA.toast('ইউনিট রিসাইকেল বিনে সরানো হয়েছে');
      SA.Shell.render();
    },

    async deleteUnitAthletesWithPin(unitId) {
      const me = SA.Auth.getCurrentUnit();
      if (!me || !SA.Auth.isAdminSession()) {
        return SA.toast('শুধু অ্যাডমিন বা সুপার অ্যাডমিন এই কাজটি করতে পারবেন।');
      }
      const targetUnit = unitId ? SA.Auth.getUnit(unitId) : null;
      const scopeIds = targetUnit ? [targetUnit.id] : SA.Auth.scopeUnitIds(me);
      const list = (SA.DB.state.athletes || []).filter(a => scopeIds.includes(a.unit_id));
      if (!list.length) return SA.toast('মুছে ফেলার মতো কোনো প্রতিযোগী নেই।');

      const label = targetUnit ? `"${targetUnit.name}" ইউনিটের` : 'সমস্ত অধীন ইউনিটের';
      const pin = prompt(`⚠️ নিরাপত্তা যাচাই: ${label} মোট ${list.length} জন প্রতিযোগী মুছে ফেলতে আপনার অ্যাডমিন / সুপার অ্যাডমিন পিন দিন:`);
      if (pin === null) return;
      const cleanPin = String(pin).trim();
      if (!cleanPin) return SA.toast('পিন দেওয়া হয়নি।');

      let pinOk = false;
      try {
        const hashed = await SA.hashPin(cleanPin);
        if (me.admin_pin_hash && hashed === me.admin_pin_hash) pinOk = true;
        else if (me.pin_hash && hashed === me.pin_hash) pinOk = true;
        else if (me.role === 'owner' && SA.CONFIG && SA.CONFIG.OWNER_DEFAULT_PIN && cleanPin === SA.CONFIG.OWNER_DEFAULT_PIN && !me.admin_pin_hash) pinOk = true;
      } catch (_e) {}

      if (!pinOk) {
        return SA.modal('❌ ভুল পিন', '<p>আপনার দেওয়া পিনটি সঠিক নয়। তালিকা মুছে ফেলা বাতিল করা হয়েছে।</p>');
      }

      if (!confirm(`পিন যাচাই সফল ✔

নিশ্চিতভাবে ${label} ${list.length} জন প্রতিযোগীকে রিসাইকেল বিনে (৩০ দিন) পাঠাবেন?`)) return;

      for (const a of list) {
        await SA.DB.softDelete('sa_athletes', a.id);
      }
      await SA.DB.logAudit(SA.Auth.session, 'unit_athletes_bulk_trash', 'sa_athletes', targetUnit ? targetUnit.id : me.id, {
        unitName: targetUnit ? targetUnit.name : 'ALL_SCOPED',
        count: list.length
      });
      SA.toast(`🗑️ ${label} ${list.length} জন প্রতিযোগী রিসাইকেল বিনে সরানো হয়েছে ✔`);
      SA.Shell.render();
    },

    async saveSheetCopies() {
      const ev = SA.DB.getActiveEvent();
      if (!ev) return;
      ev.config = ev.config || {};
      const next = {};
      (SA.EVENTS.ZONES || []).forEach(z => {
        next[z.id] = {};
        ['office', 'calling', 'starter', 'judge', 'final'].forEach(ck => {
          const el = $(`sc-${z.id}-${ck}`);
          next[z.id][ck] = el ? Math.max(0, Math.min(5, Number(el.value) || 0)) : 0;
        });
      });
      ev.config.sheetCopies = next;
      await SA.DB.upsert('sa_events', ev);
      SA.toast('ধরনভিত্তিক ইভেন্ট শিট কপি সংখ্যা সেভ হয়েছে ✔');
      SA.Shell.render();
    },

    async toggleStageProgramTab() {
      const ev = SA.DB.getActiveEvent();
      let cur = false;
      if (ev && ev.config && typeof ev.config.stageProgramEnabled === 'boolean') cur = ev.config.stageProgramEnabled;
      else { try { cur = localStorage.getItem('sa_v2_stage_enabled') === '1'; } catch (_e) {} }
      const next = !cur;
      try { localStorage.setItem('sa_v2_stage_enabled', next ? '1' : '0'); } catch (_e) {}
      if (ev) {
        ev.config = ev.config || {};
        ev.config.stageProgramEnabled = next;
        if (!SA.DEMO_LOCAL_ONLY) await SA.DB.upsert('sa_events', ev);
      }
      SA.toast(next ? '🎭 বিদ্যালয় অনুষ্ঠান পরিচালনা ট্যাব চালু হয়েছে ✔' : 'অনুষ্ঠান পরিচালনা ট্যাব বন্ধ করা হয়েছে');
      SA.Shell.render();
    },

    async setStageProgramScope(scope) {
      const val = scope === 'all' ? 'all' : 'admin';
      try { localStorage.setItem('sa_v2_stage_scope', val); } catch (_e) {}
      const ev = SA.DB.getActiveEvent();
      if (ev) {
        ev.config = ev.config || {};
        ev.config.stageProgramScope = val;
        if (!SA.DEMO_LOCAL_ONLY) await SA.DB.upsert('sa_events', ev);
      }
      SA.toast('অনুষ্ঠান পরিচালনা ট্যাবের অ্যাক্সেস আপডেট হয়েছে ✔');
      SA.Shell.render();
    },

    async resetSheetCopies() {
      const ev = SA.DB.getActiveEvent();
      if (!ev) return;
      ev.config = ev.config || {};
      ev.config.sheetCopies = JSON.parse(JSON.stringify(SA.EVENTS.DEFAULT_SHEET_COPIES));
      await SA.DB.upsert('sa_events', ev);
      SA.toast('শিট কপি সংখ্যা ডিফল্টে ফিরিয়ে আনা হয়েছে ✔');
      SA.Shell.render();
    },

    async saveUnitProfile() {
      const me = SA.Auth.getCurrentUnit();
      if (!me) return;
      me.heading = $('us-h').value.trim();
      me.sub_heading = $('us-s').value.trim();
      me.venue = $('us-v').value.trim();
      me.event_date = $('us-d').value.trim();
      await SA.DB.upsert('sa_units', me);
      SA.toast('ইউনিট তথ্য সেভ হয়েছে ✔');
      SA.Shell.render();
    },

    async createMeet() {
      const mode = $('ne-mode').value;
      const name = $('ne-name').value.trim();
      const cutoff = $('ne-cutoff').value || null;
      if (!name) return SA.toast('আয়োজনের নাম দিন');
      const year = cutoff ? Number(cutoff.slice(0, 4)) - 1 : new Date().getFullYear();
      const code = `${mode.toUpperCase()}-${SA.slug(name).slice(0, 10).toUpperCase()}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
      const startEmpty = !!($('ne-empty') && $('ne-empty').checked);
      const newEv = {
        id: Date.now(),
        code, name,
        sub_heading: SA.MODES[mode].label,
        event_year: year,
        mode,
        cutoff_date: cutoff,
        custom_events: { add: [], off: [], clearDefaults: startEmpty },
        config: {}
      };
      const res = await SA.DB.upsert('sa_events', newEv);
      const savedEv = (res.data && res.data[0]) || newEv;
      SA.DB.state.eventId = savedEv.id;
      await SA.Auth.ensureOwnerUnit(savedEv.id);
      SA.toast(`নতুন আয়োজন "${name}" তৈরি হয়েছে ✔`);
      SA.Shell.render();
    },

    async switchEvent(evId) {
      SA.DB.state.eventId = evId;
      await SA.DB.loadUnitsForEvent(evId);
      await SA.Auth.ensureOwnerUnit(evId);
      const ownerU = (SA.DB.state.units || []).find(u => u.role === 'owner');
      if (ownerU && SA.Auth.session && SA.Auth.session.role === 'owner') {
        SA.Auth.session.unitId = ownerU.id;
        SA.Auth.session.id = ownerU.id;
        SA.Auth.session.eventId = evId;
      }
      await SA.DB.loadUnitScope(evId, null);
      SA.toast('আয়োজন পরিবর্তন হয়েছে ✔');
      SA.Shell.render();
    },

    setMgrCat(c) {
      ST.mgrCat = c;
      const secs = SA.Rules.secs(c);
      ST.mgrSec = secs[0] || '';
      SA.Shell.render();
    },
    setMgrSec(s) {
      ST.mgrSec = s;
      SA.Shell.render();
    },

    async _mutateEventSchema(fn, toastMsg) {
      const ev = SA.DB.getActiveEvent();
      if (!ev) return;
      ev.custom_events = SA.Rules.getSchema(ev);
      const ok = await fn(ev, ev.custom_events);
      if (ok === false) return;
      await SA.DB.upsert('sa_events', ev);
      SA.Rules.syncEventMaps();
      if (toastMsg) SA.toast(toastMsg);
      SA.Shell.render();
    },

    async saveCutoffDate() {
      const val = ($('mgr-cutoff') ? $('mgr-cutoff').value : '').trim();
      if (!val) return SA.toast('সঠিক তারিখ বেছে নিন');
      await this._mutateEventSchema(ev => { ev.cutoff_date = val; }, 'বয়স হিসাবের কাট-অফ তারিখ সেভ হয়েছে ✔');
    },

    async addCategory() {
      const label = ($('mc-label') ? $('mc-label').value : '').trim();
      if (!label) return SA.toast('বিভাগের নাম লিখুন');
      const noSec = $('mc-nosec') && $('mc-nosec').value === 'yes';
      const maxEv = Number(($('mc-maxev') && $('mc-maxev').value) || 2);
      const id = SA.slug(label).replace(/-/g, '').slice(0, 10) || ('cat' + Date.now().toString(36).slice(-4));
      await this._mutateEventSchema((_ev, sc) => {
        const cur = SA.Rules.getCategories();
        const finalId = cur.some(c => c.id === id) ? `${id}_${Date.now().toString(36).slice(-3)}` : id;
        sc.cats = cur.concat([{ id: finalId, label, icon: '🏅', noSec, isTeach: false, maxEv }]);
        sc.hiddenCats = sc.hiddenCats.filter(x => x !== finalId);
        if (!noSec) {
          sc.sections[finalId] = [{ id: 'A', label: 'ক', classes: [], minAge: null, maxAge: null, showMeta: true }];
        }
        ST.mgrCat = finalId;
        ST.mgrSec = noSec ? '' : 'A';
      }, `নতুন বিভাগ "${label}" তৈরি হয়েছে ✔`);
    },

    async deleteCategory(catId) {
      const lbl = SA.Rules.catLabel(catId);
      if (!confirm(`"${lbl}" বিভাগটি তালিকা থেকে মুছে ফেলবেন? (আগে এন্ট্রি করা প্রতিযোগী মুছবে না)`)) return;
      await this._mutateEventSchema((_ev, sc) => {
        const cur = SA.Rules.getCategories().filter(c => c.id !== catId);
        sc.cats = cur;
        if (!sc.hiddenCats.includes(catId)) sc.hiddenCats.push(catId);
        if (ST.mgrCat === catId) {
          ST.mgrCat = cur[0] ? cur[0].id : '';
          ST.mgrSec = ST.mgrCat ? (SA.Rules.secs(ST.mgrCat)[0] || '') : '';
        }
      }, `"${lbl}" বিভাগ মুছে ফেলা হয়েছে`);
    },

    async addSection(catId) {
      const lbl = ($('ns-lbl') ? $('ns-lbl').value : '').trim();
      if (!lbl) return SA.toast('উপ-বিভাগের নাম লিখুন');
      const clsRaw = ($('ns-cls') ? $('ns-cls').value : '').trim();
      const classes = clsRaw ? clsRaw.split(',').map(x => x.trim().toUpperCase()).filter(Boolean) : [];
      const maxRaw = ($('ns-max') ? $('ns-max').value : '').trim();
      const maxAge = maxRaw ? Number(maxRaw) : null;
      await this._mutateEventSchema((_ev, sc) => {
        const cur = SA.Rules.getSections(catId);
        const alpha = ['A','B','C','D','E','F','G','H'];
        let code = alpha.find(ch => !cur.some(x => x.id === ch)) || ('G' + (cur.length + 1));
        cur.push({ id: code, label: lbl, classes, minAge: null, maxAge, showMeta: true });
        sc.sections[catId] = cur;
        sc.hiddenSecs = sc.hiddenSecs.filter(x => x !== `${catId}|${code}`);
        ST.mgrSec = code;
      }, `নতুন উপ-বিভাগ "${lbl}" যুক্ত হয়েছে ✔`);
    },

    async saveSectionRule(catId, secId) {
      const lblEl = $(`ms-lbl-${secId}`);
      const minEl = $(`ms-min-${secId}`);
      const maxEl = $(`ms-max-${secId}`);
      const xclsEl = $(`ms-xcls-${secId}`);
      const showEl = $(`ms-show-${secId}`);
      const checked = [...document.querySelectorAll(`.ms-cls-${secId}:checked`)].map(el => el.value);
      const extras = (xclsEl ? xclsEl.value : '').split(',').map(x => x.trim().toUpperCase()).filter(Boolean);
      const classes = [...new Set(checked.concat(extras))];
      const minAge = (minEl && minEl.value.trim() !== '') ? Number(minEl.value) : null;
      const maxAge = (maxEl && maxEl.value.trim() !== '') ? Number(maxEl.value) : null;
      const label = (lblEl ? lblEl.value.trim() : '') || secId;
      const showMeta = showEl ? !!showEl.checked : true;

      await this._mutateEventSchema((_ev, sc) => {
        const cur = SA.Rules.getSections(catId);
        const idx = cur.findIndex(x => x.id === secId);
        const nextObj = { id: secId, label, classes, minAge, maxAge, showMeta };
        if (idx >= 0) cur[idx] = nextObj;
        else cur.push(nextObj);
        sc.sections[catId] = cur;
      }, `"${label}" উপ-বিভাগের শ্রেণি ও বয়স নিয়ম সেভ হয়েছে ✔`);
    },

    async deleteSection(catId, secId) {
      const lbl = SA.Rules.secLabel(catId, secId);
      if (!confirm(`"${lbl}" মুছে ফেলবেন?`)) return;
      await this._mutateEventSchema((_ev, sc) => {
        const cur = SA.Rules.getSections(catId).filter(x => x.id !== secId);
        sc.sections[catId] = cur;
        if (!sc.hiddenSecs.includes(`${catId}|${secId}`)) sc.hiddenSecs.push(`${catId}|${secId}`);
        if (ST.mgrSec === secId) ST.mgrSec = cur[0] ? cur[0].id : '';
      }, `"${lbl}" মুছে ফেলা হয়েছে`);
    },

    async addCustomEvent() {
      const name = ($('ce-name') ? $('ce-name').value : '').trim();
      const en = ($('ce-en') ? $('ce-en').value : '').trim();
      const exclusive = !!($('ce-excl') && $('ce-excl').checked);
      const evNoSec = !!($('ce-nosec') && $('ce-nosec').checked);
      if (!name) return SA.toast('ইভেন্টের নাম লিখুন');
      const cat = ST.mgrCat;
      const catObj = SA.Rules.getCategory(cat);
      const sec = (catObj && catObj.noSec) || evNoSec ? '' : ST.mgrSec;
      await this._mutateEventSchema((_ev, sc) => {
        const key = `${cat}|${sec}|${name}`;
        sc.off = sc.off.filter(k => k !== key);
        if (!sc.add.some(x => x.cat === cat && String(x.sec || '') === sec && x.name === name)) {
          sc.add.push({ cat, sec, name, en, exclusive, noSec: evNoSec });
        }
      }, `"${name}" ইভেন্ট যোগ হয়েছে ✔`);
    },

    async deleteEventItem(cat, sec, name) {
      await this._mutateEventSchema((_ev, sc) => {
        sc.add = sc.add.filter(x => !(x.cat === cat && String(x.sec || '') === String(sec || '') && x.name === name));
        const key = `${cat}|${sec || ''}|${name}`;
        if (!sc.off.includes(key)) sc.off.push(key);
      }, `"${name}" ইভেন্ট মুছে ফেলা হয়েছে`);
    },

    async clearAllDefaultEvents() {
      if (!confirm('সব ডিফল্ট ইভেন্ট মুছে দিয়ে কেবল নিজের তৈরি ইভেন্ট তালিকা রাখবেন? (পরে যেকোনো সময় ডিফল্ট ফিরিয়ে আনা যাবে)')) return;
      await this._mutateEventSchema((_ev, sc) => {
        sc.clearDefaults = true;
      }, 'সব ডিফল্ট ইভেন্ট মুছে ফেলা হয়েছে — এখন নিজের ইভেন্ট যোগ করুন ✔');
    },

    async restoreDefaultEventsOnly() {
      await this._mutateEventSchema((_ev, sc) => {
        sc.clearDefaults = false;
        sc.off = [];
      }, 'সব ডিফল্ট ইভেন্ট ফিরে এসেছে ✔');
    },

    async restoreDefaultCatalog() {
      if (!confirm('সব ডিফল্ট বিভাগ, উপ-বিভাগ ও ইভেন্ট তালিকা পুনরুদ্ধার করবেন? (আপনার কাস্টম ইভেন্ট থেকে যাবে)')) return;
      await this._mutateEventSchema((_ev, sc) => {
        sc.cats = null;
        sc.sections = {};
        sc.hiddenCats = [];
        sc.hiddenSecs = [];
        sc.off = [];
        sc.clearDefaults = false;
      }, 'ডিফল্ট বিভাগ ও ইভেন্ট তালিকা পুনরুদ্ধার হয়েছে ✔');
    },

    async applyKhaGaSections(catId) {
      await this._mutateEventSchema((_ev, sc) => {
        sc.sections[catId] = [
          { id: 'A', label: 'ক', classes: [], minAge: null, maxAge: null, showMeta: true },
          { id: 'B', label: 'খ', classes: [], minAge: null, maxAge: null, showMeta: true },
          { id: 'C', label: 'গ', classes: [], minAge: null, maxAge: null, showMeta: true }
        ];
        sc.hiddenSecs = (sc.hiddenSecs || []).filter(k => !k.startsWith(catId + '|'));
        ST.mgrSec = 'A';
      }, 'ক / খ / গ উপ-বিভাগ সেট হয়েছে ✔');
    },
    async addPresetEvents() {
      const ev = SA.DB.getActiveEvent() || {};
      const list = (ev.mode === 'inter' && SA.EVENTS.INTER_PRESETS) ? SA.EVENTS.INTER_PRESETS : SA.EVENTS.CUSTOM_PRESETS;
      await this._mutateEventSchema((_ev, sc) => {
        list.forEach(p => {
          if (!sc.add.some(x => x.cat === p.cat && String(x.sec || '') === String(p.sec || '') && x.name === p.name)) {
            sc.add.push({ cat: p.cat, sec: p.sec, name: p.name, en: p.en || '', exclusive: !!p.exclusive, noSec: !!p.noSec });
          }
        });
      }, 'স্কুল কাস্টম ইভেন্ট প্রিসেট যোগ হয়েছে ✔');
    },

    async removeCustomEvent(idx) {
      await this._mutateEventSchema((_ev, sc) => {
        sc.add.splice(idx, 1);
      });
    },

    showInterSchoolSheetModal() {
      const list = (SA.EVENTS && SA.EVENTS.INTER_SCHOOL_SHEET_EVENTS) || [];
      const rows = list.map(r => `
        <tr>
          <td><b>${SA.esc(r.stage)}</b></td>
          <td>${SA.esc((r.boys || []).join(', '))}</td>
          <td>${SA.esc((r.girls || []).join(', '))}</td>
          <td>${SA.esc(r.distance || '')}</td>
        </tr>
      `).join('');
      SA.modal('ইন্টার-স্কুল শ্রেণিভিত্তিক ইভেন্ট (L.K.G – VII+VIII)', `
        <div style="overflow:auto;max-height:60vh">
          <table class="tbl">
            <thead><tr><th>শ্রেণি</th><th>বালক</th><th>বালিকা</th><th>দূরত্ব</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      `);
    },

    async changeOwnerPin() {
      const me = SA.Auth.getCurrentUnit();
      const v = ($('ow-new-pin') ? $('ow-new-pin').value : '').trim();
      if (!me || v.length < 6) return SA.toast('কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন');
      me.admin_pin_hash = await SA.hashPin(v);
      await SA.DB.upsert('sa_units', me);
      SA.toast('মাস্টার পাসওয়ার্ড আপডেট হয়েছে ✔');
      $('ow-new-pin').value = '';
    },

    async reloadTrash() {
      await SA.DB.loadTrash();
      SA.Shell.render();
    },

    async restoreItem(table, id) {
      await SA.DB.restore(table, id);
      SA.toast('পুনরুদ্ধার (Restore) সম্পন্ন ✔');
      SA.Shell.render();
    },

    async hardDeleteItem(table, id) {
      if (!confirm('এটি স্থায়ীভাবে মুছে যাবে এবং আর ফেরত পাওয়া যাবে না। নিশ্চিত?')) return;
      if (table === 'sa_athletes') {
        const linked = (SA.DB.state.media || []).filter(m => String(m.athlete_id) === String(id));
        for (const m of linked) await SA.DB.hardDeleteMedia(m);
      }
      await SA.DB.hardDelete(table, id);
      SA.toast('স্থায়ীভাবে মুছে ফেলা হয়েছে');
      SA.Shell.render();
    },

    toggleTrashSelectAll(table, checked) {
      document.querySelectorAll('.tr-chk-' + table).forEach(el => { el.checked = !!checked; });
    },

    async bulkTrashAction(table, action) {
      const ids = [...document.querySelectorAll('.tr-chk-' + table + ':checked')].map(el => el.value).filter(Boolean);
      if (!ids.length) return SA.toast('আগে অন্তত ১টি আইটেম টিক দিয়ে নির্বাচন করুন।');
      const lbl = table === 'sa_athletes' ? 'প্রতিযোগী' : 'ইউনিট';
      if (action === 'restore') {
        if (!confirm(`নির্বাচিত ${ids.length}টি ${lbl} রিসাইকেল বিন থেকে পুনরুদ্ধার (Restore) করবেন?`)) return;
        for (const id of ids) await SA.DB.restore(table, id);
        SA.toast(`♻️ ${ids.length}টি ${lbl} পুনরুদ্ধার সম্পন্ন ✔`);
      } else {
        if (!confirm(`⚠️ নির্বাচিত ${ids.length}টি ${lbl} স্থায়ীভাবে মুছে যাবে এবং আর ফেরত পাওয়া যাবে না। নিশ্চিত?`)) return;
        for (const id of ids) {
          if (table === 'sa_athletes') {
            const linked = (SA.DB.state.media || []).filter(m => String(m.athlete_id) === String(id));
            for (const m of linked) await SA.DB.hardDeleteMedia(m);
          }
          await SA.DB.hardDelete(table, id);
        }
        SA.toast(`🗑️ ${ids.length}টি ${lbl} স্থায়ীভাবে মুছে ফেলা হয়েছে ✔`);
      }
      await SA.DB.loadTrash();
      SA.Shell.render();
    },

    async emptyRecycleBin() {
      const tr = SA.DB.state.trash || { units: [], athletes: [] };
      const aths = tr.athletes || [];
      const units = tr.units || [];
      const total = aths.length + units.length;
      if (!total) return SA.toast('রিসাইকেল বিন ইতিমধ্যেই খালি।');
      if (!confirm(`⚠️ রিসাইকেল বিনের সব ${total}টি আইটেম (${aths.length} জন প্রতিযোগী ও ${units.length}টি ইউনিট) স্থায়ীভাবে মুছে ফেলতে চান? এগুলো আর ফেরত পাওয়া যাবে না!`)) return;
      for (const a of aths) {
        const linked = (SA.DB.state.media || []).filter(m => String(m.athlete_id) === String(a.id));
        for (const m of linked) await SA.DB.hardDeleteMedia(m);
        await SA.DB.hardDelete('sa_athletes', a.id);
      }
      for (const u of units) {
        await SA.DB.hardDelete('sa_units', u.id);
      }
      await SA.DB.loadTrash();
      SA.toast(`🧹 পুরো রিসাইকেল বিন (${total}টি আইটেম) স্থায়ীভাবে খালি করা হয়েছে ✔`);
      SA.Shell.render();
    }
  };
})(window);


// Intra-school announcement school-name skip setting helper
if (typeof window !== 'undefined') {
  window.SA_AdminAnnounce = window.SA_AdminAnnounce || {
    getSkipSchoolInIntra: function(ev) {
      if (ev && typeof ev.announceSkipSchoolInIntra === 'boolean') return ev.announceSkipSchoolInIntra;
      try {
        const v = localStorage.getItem('sa_announce_skip_school_intra');
        if (v === '0' || v === 'false') return false;
        if (v === '1' || v === 'true') return true;
      } catch(_){}
      return (ev && ev.mode === 'intra') ? true : false;
    },
    setSkipSchoolInIntra: function(val) {
      const b = !!val;
      try { localStorage.setItem('sa_announce_skip_school_intra', b ? '1' : '0'); } catch(_){}
      return b;
    }
  };
}


if (typeof window !== 'undefined' && window.SA) {
  const _origAdminRender = SA.UI && SA.UI.renderAdmin;
  if (typeof _origAdminRender === 'function') {
    SA.UI.renderAdmin = function () {
      const html = _origAdminRender.apply(this, arguments);
      setTimeout(function () {
        try {
          if (SA.IntraEntryForm && typeof SA.IntraEntryForm.apply === 'function') {
            SA.IntraEntryForm.apply(window.ST || {});
          }
        } catch (_e) {}
      }, 0);
      return html;
    };
  }
}
