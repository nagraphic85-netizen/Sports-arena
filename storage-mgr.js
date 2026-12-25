/* ============================================================================
   Sports Arena v2.0 — ধাপ ৫: স্টোরেজ ও মিডিয়া ম্যানেজার
   - গোছানো ফোল্ডার কাঠামো: media/{year}/{event}/{unit}/{kind}/{cleanName}
   - নাম/চেস্ট/ধরন/ইউনিট দিয়ে সার্চ, থাম্বনেইল প্রিভিউ ও মোট সাইজ হিসাব
   - সিঙ্গেল ও বাল্ক ডিলিট (ডেটাবেস + Supabase Storage দু'জায়গা থেকেই অটো-ডিলিট)
   - এক-ক্লিক ডকুমেন্ট ক্লিনআপ (প্রতিযোগিতা শেষে বাচ্চাদের ডকুমেন্ট নিরাপদে সরানো)
   - অপ্রয়োজনীয় (Orphan) ফাইল স্ক্যান ও পরিষ্কার + নোটিশ ও গ্যালারি আপলোড
   ============================================================================ */
(function (global) {
  'use strict';

  const SA = (global.SA = global.SA || {});
  const $ = id => document.getElementById(id);

  const KIND_LABELS = {
    photo:   '📷 বাচ্চার ছবি',
    doc:     '🪪 ডকুমেন্ট প্রুফ',
    notice:  '📎 নোটিশ / PDF',
    gallery: '🖼️ গ্যালারি ছবি',
    audio:   '🎵 অডিও / MP3',
    logo:    '✍️ স্বাক্ষর / লোগো'
  };

  const ST = {
    q: '',
    kind: '',
    unitId: '',
    selected: new Set()
  };

  function fmtSize(bytes) {
    const b = Number(bytes) || 0;
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
    return (b / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function scopedMedia() {
    const me = SA.Auth.getCurrentUnit();
    if (!me) return [];
    const scopeIds = SA.Auth.scopeUnitIds(me);
    const list = SA.DB.state.media || [];
    if (me.role === 'owner') return list;
    return list.filter(m => !m.unit_id || scopeIds.includes(m.unit_id));
  }

  function filteredMedia() {
    const qLow = ST.q.trim().toLowerCase();
    const aths = SA.DB.state.athletes || [];
    return scopedMedia().filter(m => {
      if (ST.kind && m.kind !== ST.kind) return false;
      if (ST.unitId && String(m.unit_id || '') !== String(ST.unitId)) return false;
      if (qLow) {
        const ath = m.athlete_id ? aths.find(a => String(a.id) === String(m.athlete_id)) : null;
        const hay = `${m.original_name || ''} ${m.storage_path || ''} ${(ath && ath.name) || ''} ${(ath && ath.chest) || ''}`.toLowerCase();
        if (!hay.includes(qLow)) return false;
      }
      return true;
    });
  }

  function findOrphans() {
    const athIds = new Set((SA.DB.state.athletes || []).map(a => String(a.id)));
    const athUrls = new Set();
    (SA.DB.state.athletes || []).forEach(a => {
      if (a.photo_url) athUrls.add(a.photo_url);
      if (a.doc_url) athUrls.add(a.doc_url);
    });
    return scopedMedia().filter(m => {
      if (m.kind === 'photo' || m.kind === 'doc') {
        if (m.athlete_id && !athIds.has(String(m.athlete_id))) return true;
        if (!athUrls.has(m.public_url)) return true;
      }
      return false;
    });
  }

  function renderStorageSubTab() {
    const all = scopedMedia();
    const list = filteredMedia();
    const totalBytes = all.reduce((s, m) => s + (Number(m.size_bytes) || 0), 0);
    const docCount = all.filter(m => m.kind === 'doc').length;
    const orphanCount = findOrphans().length;
    const units = (SA.DB.state.units || []).filter(u => u.role !== 'owner');
    const aths = SA.DB.state.athletes || [];

    return `
      <h2>🗂️ স্টোরেজ ও মিডিয়া ম্যানেজার</h2>
      <p class="mu">এখান থেকেই সব ছবি, ডকুমেন্ট, নোটিশ PDF ও গ্যালারি খুঁজুন এবং ১ ক্লিকে ডেটাবেস ও স্টোরেজ — দু'জায়গা থেকেই স্থায়ীভাবে মুছুন।</p>

      <div class="grid-4" style="margin:10px 0">
        <div class="stat-card"><div class="lbl">মোট ফাইল</div><div class="val">${all.length}</div></div>
        <div class="stat-card"><div class="lbl">মোট জায়গা</div><div class="val" style="font-size:20px">${fmtSize(totalBytes)}</div></div>
        <div class="stat-card"><div class="lbl">ডকুমেন্ট প্রুফ</div><div class="val" style="color:var(--warn)">${docCount}</div></div>
        <div class="stat-card"><div class="lbl">অপ্রয়োজনীয় (Orphan)</div><div class="val" style="color:var(--err)">${orphanCount}</div></div>
      </div>

      <!-- দ্রুত আপলোড: নোটিশ PDF ও হোম গ্যালারি -->
      <div class="grid-2" style="margin:10px 0">
        <div class="unit-card" style="margin:0">
          <b>📎 অফিশিয়াল নোটিশ / PDF আপলোড</b>
          <div class="mu" style="margin:2px 0 6px">হোম পেজ ও সব অ্যাডমিন প্যানেলে নোটিশ হিসেবে দেখাবে।</div>
          <label class="b s p" style="cursor:pointer">
            ⬆ নোটিশ (PDF / ছবি) আপলোড
            <input type="file" accept="application/pdf,image/*" style="display:none" onchange="SA.StorageMgr.uploadNotice(this)">
          </label>
        </div>
        <div class="unit-card" style="margin:0">
          <b>🖼️ হোম গ্যালারি ছবি আপলোড (একসাথে ৫টি পর্যন্ত)</b>
          <div class="mu" style="margin:2px 0 6px">অটো-কমপ্রেস হয়ে হোমের «গ্যালারি» ট্যাবে যুক্ত হবে।</div>
          <label class="b s p" style="cursor:pointer">
            ⬆ গ্যালারি ছবি যোগ করুন
            <input type="file" accept="image/*" multiple style="display:none" onchange="SA.StorageMgr.uploadGallery(this)">
          </label>
        </div>
      </div>

      <!-- ক্লিনআপ ও বাল্ক অ্যাকশন -->
      <div class="row-gap" style="margin:10px 0">
        <button type="button" class="b s d" onclick="SA.StorageMgr.deleteSelected()" ${ST.selected.size ? '' : 'disabled'}>🗑 নির্বাচিত (${ST.selected.size}) মুছুন</button>
        <button type="button" class="b s" onclick="SA.StorageMgr.cleanOrphans()">🧹 অপ্রয়োজনীয় ফাইল পরিষ্কার (${orphanCount})</button>
        <button type="button" class="b s" onclick="SA.StorageMgr.cleanAllDocs()">🪪 সব জন্ম-প্রমাণপত্র মুছুন (${docCount})</button>
        <button type="button" class="b s" onclick="SA.StorageMgr.selectAllVisible()">☑ দৃশ্যমান সব সিলেক্ট</button>
      </div>

      <!-- সার্চ ও ফিল্টার -->
      <div class="grid-3" style="margin:8px 0">
        <input value="${SA.esc(ST.q)}" placeholder="🔍 ফাইল নাম, প্রতিযোগীর নাম বা চেস্ট..." oninput="SA.StorageMgr.setFilter('q',this.value)">
        <select onchange="SA.StorageMgr.setFilter('kind',this.value)">
          <option value="">সব ধরনের ফাইল</option>
          ${Object.entries(KIND_LABELS).map(([k, v]) => `<option value="${k}"${ST.kind === k ? ' selected' : ''}>${v}</option>`).join('')}
        </select>
        <select onchange="SA.StorageMgr.setFilter('unitId',this.value)">
          <option value="">সব ইউনিট</option>
          ${units.map(u => `<option value="${SA.esc(u.id)}"${ST.unitId === u.id ? ' selected' : ''}>${SA.esc(u.name)}</option>`).join('')}
        </select>
      </div>

      ${list.length ? `
        <div class="tw">
          <table>
            <tr><th style="width:34px">✓</th><th>প্রিভিউ</th><th>ফাইল ও ফোল্ডার পাথ</th><th>ধরন ও সংযোগ</th><th>সাইজ</th><th>অ্যাকশন</th></tr>
            ${list.map(m => {
              const isImg = /^image\//i.test(m.mime_type || '') || /\.(webp|png|jpg|jpeg)$/i.test(m.storage_path || '');
              const ath = m.athlete_id ? aths.find(a => String(a.id) === String(m.athlete_id)) : null;
              const checked = ST.selected.has(String(m.id));
              return `
                <tr>
                  <td style="text-align:center"><input type="checkbox" style="width:18px;min-height:18px;margin:0" ${checked ? 'checked' : ''} onchange="SA.StorageMgr.toggleSel('${SA.esc(m.id)}',this.checked)"></td>
                  <td>
                    ${isImg
                      ? `<a href="${SA.esc(m.public_url)}" target="_blank"><img class="ath-avatar" src="${SA.esc(m.public_url)}" alt=""></a>`
                      : `<a href="${SA.esc(m.public_url)}" target="_blank" class="ath-avatar-ph" style="text-decoration:none">📄</a>`}
                  </td>
                  <td style="max-width:260px;word-break:break-all">
                    <b>${SA.esc(m.original_name || 'file')}</b><br>
                    <span class="mu" style="font-size:11.5px">${SA.esc(m.storage_path || '')}</span>
                  </td>
                  <td>
                    <span class="badge info">${KIND_LABELS[m.kind] || m.kind}</span>
                    ${ath ? `<br><span class="mu">#${SA.esc(ath.chest || '-')} ${SA.esc(ath.name)}</span>` : ''}
                  </td>
                  <td style="white-space:nowrap">${fmtSize(m.size_bytes)}</td>
                  <td style="white-space:nowrap">
                    <a class="b s" style="text-decoration:none" href="${SA.esc(m.public_url)}" target="_blank">👁️</a>
                    <button type="button" class="b s d" onclick="SA.StorageMgr.deleteOne('${SA.esc(m.id)}')">🗑</button>
                  </td>
                </tr>`;
            }).join('')}
          </table>
        </div>` : '<p class="mu">কোনো মিডিয়া ফাইল পাওয়া যায়নি।</p>'}
    `;
  }

  SA.StorageMgr = {
    renderStorageSubTab,
    setFilter(k, v) { ST[k] = v; SA.Shell.render(); },
    toggleSel(id, v) { if (v) ST.selected.add(String(id)); else ST.selected.delete(String(id)); SA.Shell.render(); },
    selectAllVisible() {
      const vis = filteredMedia();
      const allSel = vis.length && vis.every(m => ST.selected.has(String(m.id)));
      ST.selected.clear();
      if (!allSel) vis.forEach(m => ST.selected.add(String(m.id)));
      SA.Shell.render();
    },

    async deleteOne(id) {
      const m = (SA.DB.state.media || []).find(x => String(x.id) === String(id));
      if (!m) return;
      if (!confirm(`"${m.original_name || m.storage_path}" ফাইলটি ডেটাবেস ও স্টোরেজ থেকে স্থায়ীভাবে মুছবেন?`)) return;
      await SA.DB.hardDeleteMedia(m);
      // যদি কোনো প্রতিযোগীর ছবি বা ডক হয়ে থাকে তবে তার লিংকও পরিষ্কার করা
      if (m.athlete_id) {
        const a = (SA.DB.state.athletes || []).find(x => String(x.id) === String(m.athlete_id));
        if (a) {
          let ch = false;
          if (a.photo_url === m.public_url) { a.photo_url = ''; ch = true; }
          if (a.doc_url === m.public_url) { a.doc_url = ''; ch = true; }
          if (ch) await SA.DB.upsert('sa_athletes', a);
        }
      }
      ST.selected.delete(String(id));
      SA.toast('ফাইল ও স্টোরেজ পরিষ্কার হয়েছে ✔');
      SA.Shell.render();
    },

    async deleteSelected() {
      const ids = [...ST.selected];
      if (!ids.length) return;
      if (!confirm(`নির্বাচিত ${ids.length}টি ফাইল স্টোরেজ থেকে স্থায়ীভাবে মুছবেন?`)) return;
      let cnt = 0;
      for (const id of ids) {
        const m = (SA.DB.state.media || []).find(x => String(x.id) === String(id));
        if (m) { await SA.DB.hardDeleteMedia(m); cnt++; }
      }
      ST.selected.clear();
      await SA.DB.logAudit(SA.Auth.session, 'media_bulk_delete', 'sa_media_files', 'bulk', { count: cnt });
      SA.toast(`${cnt}টি ফাইল স্টোরেজ থেকে মোছা হয়েছে ✔`);
      SA.Shell.render();
    },

    async cleanOrphans() {
      const list = findOrphans();
      if (!list.length) return SA.toast('কোনো অপ্রয়োজনীয় (Orphan) ফাইল পাওয়া যায়নি ✔');
      if (!confirm(`${list.length}টি অপ্রয়োজনীয় (লিংকবিহীন) ফাইল পাওয়া গেছে। সবগুলো স্টোরেজ থেকে মুছবেন?`)) return;
      for (const m of list) await SA.DB.hardDeleteMedia(m);
      SA.toast(`${list.length}টি অপ্রয়োজনীয় ফাইল পরিষ্কার হয়েছে ✔`);
      SA.Shell.render();
    },

    async cleanAllDocs() {
      const docs = scopedMedia().filter(m => m.kind === 'doc');
      if (!docs.length) return SA.toast('মোছার মতো কোনো ডকুমেন্ট প্রুফ নেই।');
      if (!confirm(`প্রতিযোগিতা শেষ হলে ${docs.length}টি জন্ম-প্রমাণপত্র/ডকুমেন্ট প্রুফ স্টোরেজ থেকে মুছে জায়গা খালি করবেন? (প্রতিযোগীর নাম, ফলাফল ও সার্টিফিকেট অক্ষত থাকবে)`)) return;
      for (const m of docs) {
        await SA.DB.hardDeleteMedia(m);
      }
      for (const a of (SA.DB.state.athletes || [])) {
        if (a.doc_url) { a.doc_url = ''; await SA.DB.upsert('sa_athletes', a); }
      }
      await SA.DB.logAudit(SA.Auth.session, 'docs_session_cleanup', 'sa_media_files', 'docs', { count: docs.length });
      SA.toast(`${docs.length}টি ডকুমেন্ট নিরাপদে সরানো হয়েছে ✔`);
      SA.Shell.render();
    },

    async uploadNotice(inp) {
      const f = inp && inp.files && inp.files[0];
      const me = SA.Auth.getCurrentUnit();
      if (!f || !me) return;
      if (f.size > 15 * 1024 * 1024) return SA.toast('ফাইলের সাইজ ১৫MB-এর বেশি!');
      SA.toast('নোটিশ আপলোড হচ্ছে...');
      const ext = (f.name.split('.').pop() || 'pdf').toLowerCase();
      await SA.DB.uploadMedia(f, {
        unitId: me.id, unitName: me.name, kind: 'notice', ext,
        label: f.name.replace(/\.[^.]+$/, ''), originalName: f.name
      });
      inp.value = '';
      SA.toast('অফিশিয়াল নোটিশ যুক্ত হয়েছে ✔');
      SA.Shell.render();
    },

    async uploadGallery(inp) {
      const files = inp && inp.files ? [...inp.files].slice(0, 5) : [];
      const me = SA.Auth.getCurrentUnit();
      if (!files.length || !me) return;
      SA.toast(`${files.length}টি গ্যালারি ছবি কমপ্রেস ও আপলোড হচ্ছে...`);
      for (const f of files) {
        const comp = await SA.Media.compressImage(f, { passport: false, maxWidth: 1080, quality: 0.78 });
        await SA.DB.uploadMedia(comp.blob, {
          unitId: me.id, unitName: me.name, kind: 'gallery', ext: comp.ext,
          label: f.name.replace(/\.[^.]+$/, ''), originalName: f.name
        });
      }
      inp.value = '';
      SA.toast(`${files.length}টি গ্যালারি ছবি যুক্ত হয়েছে ✔`);
      SA.Shell.render();
    }
  };
})(window);
