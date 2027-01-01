/* ============================================================================
   Sports Arena v2.0 — ধাপ ২: প্রতিযোগী এন্ট্রি, ছবি ও ডকুমেন্ট আপলোড,
   ইউনিফায়েড অ্যাডমিন ও এন্ট্রি-অ্যাডমিন সংশোধন (বিভাগ ও ক/খ/গ বদলসহ) ও চেস্ট জেনারেটর
   ============================================================================ */
(function (global) {
  'use strict';

  const SA = (global.SA = global.SA || {});
  const $ = id => document.getElementById(id);


  const SA_BN_TO_EN_EV_FALLBACK = {
    '৫০ মিটার দৌড়': '50m Race',
    '৭৫ মিটার দৌড়': '75m Race',
    '১০০ মিটার দৌড়': '100m Race',
    '২০০ মিটার দৌড়': '200m Race',
    '৪০০ মিটার দৌড়': '400m Race',
    'শাটল দৌড়': 'Shuttle Run',
    'দীর্ঘ লম্ফন': 'Long Jump',
    'দীর্ঘ লম্ফ': 'Long Jump',
    'উচ্চ লম্ফন': 'High Jump',
    'উচ্চ লম্ফ': 'High Jump',
    'যোগাসন': 'Yogasana',
    'জিমন্যাস্টিক্স': 'Gymnastics',
    'অঙ্কন': 'Drawing',
    'আবৃত্তি': 'Recitation',
    'ম্যারাথন দৌড়': 'Marathon Race',
    'ম্যারাথন রেস': 'Marathon Race',
    'চকোলেট দৌড়': 'Chocolate Race',
    'বল ঝুড়ির হুড়োহুড়ি': 'Ball & Basket Race',
    'ফুটপ্রিন্ট রেস': 'Footprint Race',
    'আপেল দৌড়': 'Apple Race',
    'বাধা দৌড়': 'Hurdle Race',
    'কাপ ও বল': 'Cup & Ball',
    'মিউজিক্যাল চেয়ার': 'Musical Chair',
    'মিউজিক্যাল চেয়ার': 'Musical Chair',
    'বল ছোঁড়া': 'Ball Throw',
    'জিলিপি দৌড়': 'Jalebi Race',
    'বুক ব্যালেন্স দৌড়': 'Book Balance Race',
    'বৃষ্টি এলো ঘরে': 'Rain Come Home',
    'বলের ভারসাম্য রক্ষা': 'Ball Balancing',
    'শট পাট': 'Shot Put',
    'আলু দৌড়': 'Potato Race',
    'বিস্কুট দৌড়': 'Biscuit Race',
    'বস্তা দৌড়': 'Sack Race',
    'অঙ্ক দৌড়': 'Math Race',
    'চামচ গুলি দৌড়': 'Spoon & Marble Race',
    'যেমন খুশি সাজো': 'Go As You Like'
  };
  function toEnEventName(evName) {
    const raw = String(evName || '').trim();
    if (!raw) return '';
    // বাংলা-ইংরেজি মিশ্র সংখ্যা (যেমন ২00m বা 2০০ মিটার) ঠিক করা
    const asciiRaw = raw.replace(/[০-৯]/g, d => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
    const bnDigitRaw = raw.replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[Number(d)]);
    if (SA.EVENTS && SA.EVENTS.EN_MAP && SA.EVENTS.EN_MAP[bnDigitRaw]) return SA.EVENTS.EN_MAP[bnDigitRaw];
    if (/^\d+\s*m\b/i.test(asciiRaw)) return asciiRaw.replace(/\s+/g, ' ');
    if (SA.EVENTS && SA.EVENTS.EN_MAP && SA.EVENTS.EN_MAP[raw]) return SA.EVENTS.EN_MAP[raw];
    const norm = raw.normalize('NFC').replace(/\u09DC/g, '\u09A1\u09BC').replace(/\u09DD/g, '\u09A2\u09BC').replace(/\u09DF/g, '\u09AF\u09BC').replace(/\s+/g, ' ').trim();
    if (SA_BN_TO_EN_EV_FALLBACK[norm]) return SA_BN_TO_EN_EV_FALLBACK[norm];
    if (SA.EVENTS && SA.EVENTS.EN_MAP) {
      for (const k of Object.keys(SA.EVENTS.EN_MAP)) {
        const kn = k.normalize('NFC').replace(/\u09DC/g, '\u09A1\u09BC').replace(/\u09DD/g, '\u09A2\u09BC').replace(/\u09DF/g, '\u09AF\u09BC').replace(/\s+/g, ' ').trim();
        if (kn === norm) return SA.EVENTS.EN_MAP[k];
      }
    }
    return raw;
  }
  function toEnCatName(catId, fallback) {
    const m = {
      boys: 'Boys',
      girls: 'Girls',
      cult: 'Cultural',
      cultural: 'Cultural',
      teach: 'Teacher',
      teachers: 'Teachers',
      common_girls: 'Common Girls',
      marathon: 'Marathon'
    };
    const low = String(catId || '').trim().toLowerCase();
    if (m[low]) return m[low];
    return String(fallback || catId || '').trim();
  }
  function toEnSecName(catId, secId) {
    if (!secId) return '';
    const raw = String((SA.Rules && SA.Rules.secLabel && SA.Rules.secLabel(catId, secId, false)) || secId).trim();
    const cleaned = raw.replace(/\s*বিভাগ\s*/g, '').trim();
    const bnMap = { 'ক': 'Group A', 'খ': 'Group B', 'গ': 'Group C', 'ঘ': 'Group D', 'A': 'Group A', 'B': 'Group B', 'C': 'Group C' };
    if (bnMap[cleaned]) return bnMap[cleaned];
    return cleaned || String(secId);
  }

  /* ---------- ১. বাচ্চার ছবি ও ডকুমেন্ট অটো-ক্রপ ও কমপ্রেশন ---------- */
  SA.Media = {
    async compressImage(file, opts) {
      if (file && (file.type === 'application/pdf' || /\.pdf$/i.test(file.name || ''))) {
        const previewUrl = URL.createObjectURL(file);
        return {
          blob: file,
          ext: 'pdf',
          isPdf: true,
          fileName: file.name || 'document.pdf',
          sizeKB: Math.max(1, Math.round((file.size || 1024) / 1024)),
          previewUrl
        };
      }
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        const u = URL.createObjectURL(file);
        im.onload = () => { URL.revokeObjectURL(u); resolve(im); };
        im.onerror = e => { URL.revokeObjectURL(u); reject(e); };
        im.src = u;
      });
      const cvs = document.createElement('canvas');
      const ctx = cvs.getContext('2d');

      if (opts.passport) {
        // পাসপোর্ট ৫:৬ অনুপাত (300×360 px) — মুখ বিকৃত না করে সেন্টার-ক্রপ
        const tw = opts.width || 300, th = opts.height || 360;
        cvs.width = tw; cvs.height = th;
        const srcRatio = img.width / img.height;
        const dstRatio = tw / th;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (srcRatio > dstRatio) {
          sw = img.height * dstRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / dstRatio;
          sy = Math.max(0, (img.height - sh) * 0.25); // মাথার ওপরের অংশ বেশি ধরে
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, tw, th);
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, tw, th);
      } else {
        // ডকুমেন্ট বা লোগো: স্বচ্ছতা চাইলে সাদা ফিল বাদ দিয়ে ক্লিয়ার ক্যানভাস
        const maxW = opts.maxWidth || 960;
        const scale = Math.min(1, maxW / img.width);
        cvs.width = Math.round(img.width * scale);
        cvs.height = Math.round(img.height * scale);
        if (opts.transparent) {
          ctx.clearRect(0, 0, cvs.width, cvs.height);
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, cvs.width, cvs.height);
        }
        ctx.drawImage(img, 0, 0, cvs.width, cvs.height);
      }

      const tryBlob = (mime, q) => new Promise(res => cvs.toBlob(b => res(b), mime, q));
      let blob = await tryBlob('image/webp', opts.quality || 0.78);
      let ext = 'webp';
      if (!blob || blob.size === 0) {
        if (opts.transparent) {
          blob = await tryBlob('image/png');
          ext = 'png';
        } else {
          blob = await tryBlob('image/jpeg', opts.quality || 0.8);
          ext = 'jpg';
        }
      }
      const previewUrl = URL.createObjectURL(blob);
      return { blob, ext, sizeKB: Math.max(1, Math.round(blob.size / 1024)), previewUrl };
    }
  };

  /* ---------- ২. ফর্ম ও ফিল্টার স্টেট ---------- */
  const ST = {
    cat: 'boys',
    sec: 'A',
    bnWords: [],
    bnManual: false,
    draftPhoto: null, // { blob, ext, previewUrl, sizeKB }
    draftDoc: null,
    lastSchool: '',
    // Admin Tab 2 sub-tabs & filters
    athSub: 'list', // 'list' | 'chest' | 'escort'
    q: '',
    fCat: '',
    fSec: '',
    fVer: '',
    chestOpt: 2,
    // Edit Modal transient state
    editPhoto: null,
    editDoc: null,
    editRemovePhoto: false,
    editRemoveDoc: false
  };

  function needsSchoolField(unit) {
    if (!unit) return false;
    return ['gp', 'circle', 'sub', 'district', 'state'].includes(unit.role);
  }

  /* ---------- ৩. এন্ট্রি ফর্ম (এন্ট্রি-অ্যাডমিনের ট্যাব ১) ---------- */
  function renderEntryForm() {
    const me = SA.Auth.getCurrentUnit();
    if (!me) return '';
    if (me.locked && SA.Auth.isEntrySession()) {
      const lockedRows = (SA.DB.state.athletes || []).filter(a => String(a.unit_id) === String(me.id));
      return `
        <div class="cd">
          <div class="row-between">
            <h2>🔒 জমা তালিকা ফাইনালাইজ (ফাইনাল সাবমিট) সম্পন্ন হয়েছে</h2>
            <span class="badge ok">মোট ${lockedRows.length} জন</span>
          </div>
          <p class="mu">এন্ট্রি লক করা আছে। কোনো সংশোধনের প্রয়োজন হলে ওপরের স্তরের অ্যাডমিন সরাসরি «জমা তালিকা» থেকে সংশোধন করতে পারবেন বা আপনার ইউনিট আনলক করে দিতে পারবেন।</p>
          <div class="row-gap" style="margin-bottom:10px">
            ${lockedRows.length ? `<button type="button" class="b p" onclick="SA.Print.previewUnitList('${SA.esc(me.id)}')">👁️ জমা তালিকা প্রিন্ট প্রিভিউ</button>` : ''}
            ${lockedRows.length ? `<button type="button" class="b" onclick="SA.Print.printUnitList('${SA.esc(me.id)}')">🖨️ সরাসরি প্রিন্ট / PDF</button>` : ''}
          </div>
          ${renderAthleteTable(lockedRows, false, false)}
        </div>
        <div id="sa-pv-host"></div>`;
    }

    SA.Rules.syncEventMaps();
    const cats = SA.Rules.getCategories();
    if (cats.length && !cats.some(c => c.id === ST.cat)) ST.cat = cats[0].id;
    const catObj = SA.Rules.getCategory(ST.cat);
    const validSecs = SA.Rules.secs(ST.cat);
    if (!validSecs.includes(ST.sec)) ST.sec = validSecs[0] || '';
    const secVal = catObj.noSec ? '' : ST.sec;
    const evList = SA.Rules.eventsFor(ST.cat, secVal).concat(secVal ? SA.Rules.eventsFor(ST.cat, '') : []).filter((e, i, a) => a.indexOf(e) === i);
    const isTeach = !!catObj.isTeach;
    const allowEv2 = !isTeach && (catObj.maxEv || 2) >= 2;
    const isCult = !allowEv2;
    const needSch = needsSchoolField(me);
    const myAthletesCount = (SA.DB.state.athletes || []).filter(a => String(a.unit_id) === String(me.id)).length;
    const secMeta = SA.Rules.secMetaText(ST.cat, secVal, true);
    const classOpts = SA.Rules.classesFor(ST.cat, secVal);

    const intraTabsHtml = (SA.IntraEntryForm && SA.IntraEntryForm.isIntraMode()) ? SA.IntraEntryForm.renderTabsHTML(ST.cat) : '';
    const catBtns = cats.map(c =>
      `<button type="button" class="b s${ST.cat === c.id ? ' on' : ''}" onclick="SA.EntryEdit.setCat('${SA.esc(c.id)}')">${c.icon || '🏅'} ${SA.esc(c.label)}</button>`
    ).join('');

    const secBtns = catObj.noSec ? '' : `<div class="chip-row" style="align-items:center"><span class="mu" style="font-weight:700">উপ-বিভাগ:</span>${SA.Rules.getSections(ST.cat).map(s => {
      const m = SA.Rules.secMetaText(ST.cat, s.id, false);
      return `<button type="button" class="b s${ST.sec === s.id ? ' on' : ''}" onclick="SA.EntryEdit.setSec('${SA.esc(s.id)}')">${SA.esc(SA.Rules.secLabel(ST.cat, s.id))}${m ? ` <small style="opacity:.82">(${SA.esc(m)})</small>` : ''}</button>`;
    }).join('')}</div>`;

    return `
      <div class="cd">
        <div class="row-between">
          <h2>✍️ প্রতিযোগী এন্ট্রি (#${myAthletesCount + 1}) — ${SA.esc(me.name)}</h2>
          <div class="row-gap" style="align-items:center">
            <span class="badge info">${SA.esc(catObj.label)}${secVal ? ' • ' + SA.esc(SA.Rules.secLabel(ST.cat, secVal)) : ''}${secMeta ? ' (' + SA.esc(secMeta) + ')' : ''}</span>
            <button type="button" class="b s" onclick="SA.EntryEdit.cancelEntry()" title="এন্ট্রি না করে ফিরে যান">← ফিরে যান / বাতিল</button>
          </div>
        </div>
        <div class="mu" style="margin-top:2px;font-size:12.5px">💡 একটি নাম যোগ করলেই নিচে <b>এডিট তালিকা</b> আপডেট হবে এবং পরবর্তী প্রতিযোগী (#${myAthletesCount + 2}) যোগ করার ফর্ম স্বয়ংক্রিয়ভাবে প্রস্তুত হয়ে যাবে।</div>
        ${intraTabsHtml}<div class="chip-row"${(SA.IntraEntryForm && SA.IntraEntryForm.isIntraMode()) ? ' style="display:none"' : ''}>${catBtns}</div>
        ${secBtns}
        ${secMeta ? `<div class="alert-box ok" style="margin:6px 0 4px;padding:6px 10px;font-size:12.5px">📌 <b>${SA.esc(catObj.label)} ${SA.esc(SA.Rules.secLabel(ST.cat, secVal))} নিয়ম:</b> ${SA.esc(secMeta)}</div>` : ''}

        <div class="grid-2" style="margin-top:8px">
          <div>
            <label class="mu">প্রতিযোগীর নাম (ইংরেজি, বড় হাতের) *</label>
            <input id="en-name" placeholder="যেমন: UMA KHARA" style="text-transform:uppercase" autocomplete="off" oninput="SA.EntryEdit.onEnInput(this)">
            <div id="en-bn-chips"></div>

            <label class="mu">প্রতিযোগীর নাম (বাংলা — স্বয়ংক্রিয়, প্রয়োজনে ঠিক করুন)</label>
            <input id="en-bn" placeholder="যেমন: উমা খাঁড়া" oninput="SA.EntryEdit.onBnManual(this.value)">

            ${isTeach ? '' : `
              <label class="mu">পিতার নাম (ইংরেজি)</label>
              <input id="en-father" placeholder="FATHER'S NAME" style="text-transform:uppercase" autocomplete="off" oninput="this.value=this.value.toUpperCase()">
            `}
            ${needSch ? `
              <label class="mu">মূল বিদ্যালয়ের নাম (ইংরেজি) *</label>
              <input id="en-school" value="${SA.esc(ST.lastSchool)}" placeholder="PRIMARY SCHOOL NAME" style="text-transform:uppercase" oninput="this.value=this.value.toUpperCase()">
            ` : ''}
          </div>

          <div>
            ${isTeach ? '' : `
              <label class="mu">জন্ম তারিখ</label>
              <input id="en-dob" type="date" onchange="SA.EntryEdit.refreshEntryHints()">
              <div id="en-age-hint"></div>

              <label class="mu">শ্রেণি (Class)</label>
              <select id="en-cls" onchange="SA.EntryEdit.refreshEntryHints()">
                <option value="">— শ্রেণি বেছে নিন —</option>
                ${classOpts.map(c => `<option value="${SA.esc(c[0])}">${SA.esc(c[1])}</option>`).join('')}
              </select>
              <div id="en-cult-warn"></div>

              <label class="mu">PEN / স্টুডেন্ট আইডি (ঐচ্ছিক)</label>
              <input id="en-pen" placeholder="PEN নম্বর" style="text-transform:uppercase" oninput="this.value=this.value.toUpperCase()">
            `}

            <label class="mu">ইভেন্ট ১ *</label>
            <select id="en-ev1" onchange="SA.EntryEdit.syncEntryEv2()">
              <option value="">— ইভেন্ট বাছুন —</option>
              ${evList.map(e => `<option value="${SA.esc(e)}">${SA.esc(e)}</option>`).join('')}
            </select>

            ${(isCult || isTeach) ? '' : `
              <label class="mu">ইভেন্ট ২ (ঐচ্ছিক)</label>
              <select id="en-ev2" disabled>
                <option value="">— ইভেন্ট ২ (ঐচ্ছিক) —</option>
                ${evList.filter(e => !SA.Rules.isExclusive(e)).map(e => `<option value="${SA.esc(e)}">${SA.esc(e)}</option>`).join('')}
              </select>
              <div id="en-ev2-hint" class="mu"></div>
            `}

            <label class="mu">মোবাইল নম্বর (ঐচ্ছিক)</label>
            <input id="en-mob" type="tel" placeholder="১০ ডিজিটের মোবাইল নম্বর">
          </div>
        </div>

        <!-- বাচ্চার ছবি ও ডকুমেন্ট প্রুফ (ক্যামেরা + গ্যালারি উভয় অপশন + অটো-ক্রপ ও কমপ্রেশন) -->
        <div class="grid-2" style="margin-top:6px">
          <div class="photo-box">
            ${ST.draftPhoto
              ? `<img src="${ST.draftPhoto.previewUrl}" alt="Photo">`
              : `<div class="ath-avatar-ph" style="width:64px;height:76px;font-size:26px">📷</div>`}
            <div style="flex:1;min-width:0">
              <b>বাচ্চার পাসপোর্ট ছবি (ঐচ্ছিক)</b>
              <div class="mu">${ST.draftPhoto ? `প্রস্তুত ✔ (~${ST.draftPhoto.sizeKB} KB)` : 'ক্যামেরা দিয়ে তুলুন অথবা গ্যালারি থেকে বেছে নিন (অটো-ক্রপ)'}</div>
              <div class="row-gap" style="margin-top:6px">
                <label class="b s p" style="cursor:pointer" title="মোবাইল ক্যামেরায় সরাসরি ছবি তুলুন">
                  📷 ক্যামেরা
                  <input type="file" accept="image/*" capture="user" style="display:none" onchange="SA.EntryEdit.pickDraftFile(this,'photo')">
                </label>
                <label class="b s" style="cursor:pointer" title="ফোন গ্যালারি / ফাইল থেকে ছবি বাছুন">
                  🖼️ গ্যালারি
                  <input type="file" accept="image/*" style="display:none" onchange="SA.EntryEdit.pickDraftFile(this,'photo')">
                </label>
                ${ST.draftPhoto ? `<button type="button" class="b s d" onclick="SA.EntryEdit.clearDraftFile('photo')">মুছুন</button>` : ''}
              </div>
            </div>
          </div>

          <div class="photo-box">
            ${ST.draftDoc
              ? (ST.draftDoc.isPdf
                  ? `<div class="ath-avatar-ph" style="width:64px;height:76px;font-size:13px;font-weight:800;color:var(--h);flex-direction:column">📄<span>PDF</span></div>`
                  : `<img src="${ST.draftDoc.previewUrl}" alt="Doc">`)
              : `<div class="ath-avatar-ph" style="width:64px;height:76px;font-size:26px">🪪</div>`}
            <div style="flex:1;min-width:0">
              <b>জন্ম শংসাপত্র / স্কুল আইডি প্রুফ (ঐচ্ছিক)</b>
              <div class="mu">${ST.draftDoc ? `প্রস্তুত ✔ ${ST.draftDoc.isPdf ? '(PDF • ' : '(~'}${ST.draftDoc.sizeKB} KB)` : 'ক্যামেরা দিয়ে তুলুন অথবা গ্যালারি / PDF ফাইল বেছে নিন'}</div>
              <div class="row-gap" style="margin-top:6px">
                <label class="b s" style="cursor:pointer" title="ক্যামেরায় ডকুমেন্টের ছবি তুলুন">
                  📷 ক্যামেরা
                  <input type="file" accept="image/*" capture="environment" style="display:none" onchange="SA.EntryEdit.pickDraftFile(this,'doc')">
                </label>
                <label class="b s" style="cursor:pointer" title="গ্যালারি বা ফাইল থেকে ছবি/PDF বাছুন">
                  📁 গ্যালারি / PDF
                  <input type="file" accept="image/*,application/pdf" style="display:none" onchange="SA.EntryEdit.pickDraftFile(this,'doc')">
                </label>
                ${ST.draftDoc ? `<button type="button" class="b s d" onclick="SA.EntryEdit.clearDraftFile('doc')">মুছুন</button>` : ''}
              </div>
            </div>
          </div>
        </div>

        <div class="row-gap" style="margin-top:10px;align-items:center">
          <button type="button" class="b p" id="en-save-btn" onclick="SA.EntryEdit.saveNewAthlete()">✅ প্রতিযোগী যোগ করুন ও পরের ফর্ম খুলুন</button>
          <button type="button" class="b" onclick="SA.EntryEdit.cancelEntry()">← ফিরে যান / বাতিল</button>
          <span class="badge ok">এখন পর্যন্ত যুক্ত: ${myAthletesCount} জন</span>
        </div>
      </div>

      <!-- যোগ করার সাথে সাথেই নিচে এডিট তালিকা, প্রিন্ট প্রিভিউ ও জমা তালিকা ফাইনালাইজ -->
      ${(() => {
        const myRows = (SA.DB.state.athletes || []).filter(a => String(a.unit_id) === String(me.id));
        const canEdit = !me.locked;
        return `
        <div class="cd" id="sa-inline-entry-list">
          <div class="row-between">
            <h2>📑 এডিট তালিকা ও জমা তালিকা (${myRows.length} জন)</h2>
            <div class="row-gap">
              ${me.locked
                ? `<span class="badge ok">🔒 ফাইনালাইজড</span>`
                : `<span class="badge warn">🔓 এন্ট্রি চলছে (সংশোধনযোগ্য)</span>`}
              ${myRows.length ? `<button type="button" class="b s p" onclick="SA.Print.previewUnitList('${SA.esc(me.id)}')">👁️ প্রিন্ট প্রিভিউ</button>` : ''}
            </div>
          </div>
          <p class="mu" style="margin-top:4px">যোগ করা প্রতিটি প্রতিযোগীর নাম নিচে দেখা যাবে। যেকোনো সময় <b>✏ এডিট</b> করে সংশোধন করুন, <b>প্রিন্ট প্রিভিউ</b> দেখুন এবং সব নাম যোগ হয়ে গেলে <b>জমা তালিকা ফাইনালাইজ</b> করুন।</p>
          ${renderAthleteTable(myRows, canEdit, false)}
          <div class="alert-box info" style="margin-top:12px;padding:12px">
            <div style="font-weight:800;margin-bottom:8px;color:var(--h)">📌 প্রিন্ট প্রিভিউ ও জমা তালিকা ফাইনালাইজ অপশন</div>
            <div class="row-gap">
              ${myRows.length ? `<button type="button" class="b" onclick="SA.Print.previewUnitList('${SA.esc(me.id)}')">👁️ A4 প্রিন্ট প্রিভিউ নিচে দেখুন</button>` : ''}
              ${myRows.length ? `<button type="button" class="b" onclick="SA.Print.printUnitList('${SA.esc(me.id)}')">🖨️ সরাসরি প্রিন্ট / PDF</button>` : ''}
              ${canEdit && myRows.length ? `<button type="button" class="b p" onclick="SA.EntryEdit.finalSubmit()">🔒 জমা তালিকা ফাইনালাইজ (ফাইনাল সাবমিট) করুন</button>` : ''}
              ${!myRows.length ? `<span class="mu">প্রথমে অন্তত ১ জন প্রতিযোগী যোগ করলে প্রিন্ট প্রিভিউ ও ফাইনালাইজ অপশন সক্রিয় হবে।</span>` : ''}
            </div>
          </div>
        </div>
        <div id="sa-pv-host"></div>`;
      })()}

      <!-- এক্সেল বাল্ক এন্ট্রি -->
      <div class="cd">
        <h2>📥 এক্সেল বাল্ক এন্ট্রি (.xlsx / .csv)</h2>
        <div class="row-gap" style="margin-bottom:8px">
          <button type="button" class="b s" onclick="SA.EntryEdit.downloadTemplate('blank')">📄 ব্ল্যাঙ্ক টেমপ্লেট</button>
          <button type="button" class="b s p" onclick="SA.EntryEdit.downloadTemplate('filled')">👥 নামসহ এক্সেল (${myAthletesCount})</button>
        </div>
        <div class="mu" style="margin-bottom:6px">জন্মতারিখ <b>DD-MM-YYYY</b> (যেমন 15-03-2016) বা YYYY-MM-DD যেকোনো ফরম্যাটে দিতে পারবেন। ডুপ্লিকেট (একই নাম + জন্মতারিখ বা একই PEN) স্বয়ংক্রিয়ভাবে চিহ্নিত হবে।</div>
        <input type="file" accept=".xlsx,.xls,.csv" onchange="SA.EntryEdit.importExcel(this)">
      </div>

      ${renderEscortBox(me, false)}
    `;
  }

  /* ---------- ৪. এসকর্ট / স্কোয়াড বক্স ---------- */
  function renderEscortBox(me, showAllInScope) {
    const scopeIds = showAllInScope ? SA.Auth.scopeUnitIds(me) : [me.id];
    const list = (SA.DB.state.escorts || []).filter(e => scopeIds.includes(e.unit_id));
    const isAdminView = showAllInScope && SA.Auth.isAdminSession();
    const locked = me.locked && SA.Auth.isEntrySession();

    return `
      <div class="cd">
        <h2>🛡️ এসকর্ট / স্কোয়াড (${list.length} জন)</h2>
        ${locked ? '' : `
          <div class="grid-3">
            ${isAdminView ? `<input id="esc-unit" placeholder="ইউনিট / বিদ্যালয়ের নাম (ঐচ্ছিক)">` : ''}
            <input id="esc-name" placeholder="এসকর্টের নাম (ইংরেজি)" style="text-transform:uppercase" oninput="this.value=this.value.toUpperCase()">
            <input id="esc-mob" type="tel" placeholder="মোবাইল নম্বর (১০ ডিজিট)">
          </div>
          <button type="button" class="b s p" onclick="SA.EntryEdit.addEscort(${isAdminView ? 'true' : 'false'})">+ এসকর্ট যোগ করুন</button>
        `}
        ${list.length ? `
          <div class="tw" style="margin-top:10px">
            <table>
              <tr><th>ক্রম</th>${isAdminView ? '<th>ইউনিট</th>' : ''}<th>নাম</th><th>মোবাইল</th>${locked ? '' : '<th></th>'}</tr>
              ${list.map((e, i) => {
                const u = SA.Auth.getUnit(e.unit_id);
                return `<tr>
                  <td>${i + 1}</td>
                  ${isAdminView ? `<td>${SA.esc(e.child_unit_name || (u && u.name) || '')}</td>` : ''}
                  <td>${SA.esc(e.name)}</td>
                  <td><a href="tel:${SA.esc(e.mob)}" style="color:var(--h);font-weight:700">${SA.esc(e.mob)}</a></td>
                  ${locked ? '' : `<td><button type="button" class="b s d" onclick="SA.EntryEdit.deleteEscort('${SA.esc(e.id)}')">মুছুন</button></td>`}
                </tr>`;
              }).join('')}
            </table>
          </div>` : `<p class="mu" style="margin-top:8px">কোনো এসকর্ট এখনো যোগ করা হয়নি।</p>`}
      </div>`;
  }

  /* ---------- ৫. এন্ট্রি-অ্যাডমিনের তালিকা ও ফাইনাল সাবমিট (ট্যাব ২) ---------- */
  function renderEntryList() {
    const me = SA.Auth.getCurrentUnit();
    if (!me) return '';
    const rows = (SA.DB.state.athletes || []).filter(a => String(a.unit_id) === String(me.id));
    const canEdit = !me.locked;

    return `
      <div class="cd">
        <div class="row-between">
          <h2>📑 আমাদের প্রতিযোগী ও জমা তালিকা (${rows.length} জন)</h2>
          <div class="row-gap">
            ${me.locked
              ? `<span class="badge ok">🔒 ফাইনাল সাবমিট সম্পন্ন</span>`
              : `<span class="badge warn">🔓 এন্ট্রি চলছে (সংশোধনযোগ্য)</span>`}
            ${rows.length ? `<button type="button" class="b s p" onclick="SA.Print.previewUnitList('${SA.esc(me.id)}')">👁️ জমা তালিকা প্রিভিউ ও প্রিন্ট</button>` : ''}
          </div>
        </div>
        <p class="mu">ফাইনাল সাবমিটের আগে বা পরে যেকোনো সময় আপনার ইউনিটের সম্পূর্ণ জমা তালিকা A4 লেটারহেডসহ প্রিভিউ ও প্রিন্ট / PDF করতে পারবেন। কোনো ভুল মনে হলে আনলক থাকা অবস্থায় <b>✏ এডিট</b> করে সংশোধন করুন।</p>
        ${renderAthleteTable(rows, canEdit, false)}
        <div class="alert-box info" style="margin-top:12px;padding:12px">
          <div style="font-weight:800;margin-bottom:8px;color:var(--h)">📌 জমা তালিকা প্রিভিউ ও ফাইনালাইজ অপশন</div>
          <div class="row-gap">
            ${rows.length ? `<button type="button" class="b" onclick="SA.Print.previewUnitList('${SA.esc(me.id)}')">👁️ A4 জমা তালিকা প্রিন্ট প্রিভিউ</button>` : ''}
            ${rows.length ? `<button type="button" class="b" onclick="SA.Print.printUnitList('${SA.esc(me.id)}')">🖨️ সরাসরি প্রিন্ট / PDF</button>` : ''}
            ${canEdit && rows.length ? `<button type="button" class="b p" onclick="SA.EntryEdit.finalSubmit()">🔒 জমা তালিকা ফাইনালাইজ (ফাইনাল সাবমিট) করুন</button>` : ''}
          </div>
        </div>
      </div>
      <div id="sa-pv-host"></div>`;
  }

  /* ---------- ৬. এন্ট্রি-অ্যাডমিনের ফলাফল ও সার্টিফিকেট (ট্যাব ৩) ---------- */
  function renderEntryMine() {
    const me = SA.Auth.getCurrentUnit();
    if (!me) return '';
    const parent = me.parent_id ? SA.Auth.getUnit(me.parent_id) : null;
    const myRes = (SA.DB.state.results || []).map(r => {
      const wins = (r.winners || []).filter(w =>
        String(w.school || '').toUpperCase() === String(me.name || '').toUpperCase() ||
        String(w.unit_name || '').toUpperCase() === String(me.name || '').toUpperCase()
      );
      return Object.assign({}, r, { winners: wins });
    }).filter(r => r.winners.length);

    let pts = 0;
    myRes.forEach(r => r.winners.forEach(w => { pts += SA.CONFIG.POINTS[(w.pos || 4) - 1] || 0; }));

    return `
      ${parent && (parent.venue || parent.event_date) ? `
        <div class="cd">
          <h2>📍 প্রতিযোগিতার স্থান ও তারিখ</h2>
          <div><b>${SA.esc(parent.name)}</b> (${SA.CHAIN.LABELS[parent.role] || parent.role})</div>
          <div class="mu">ভেন্যু: ${SA.esc(parent.venue || '—')} • তারিখ: ${SA.esc(parent.event_date || '—')}</div>
        </div>` : ''}
      <div class="cd">
        <div class="row-between">
          <h2>🏆 আমাদের ফলাফল — ${SA.esc(me.name)}</h2>
          <span class="badge ok">মোট পয়েন্ট: ${pts}</span>
        </div>
        ${myRes.length ? myRes.map(r => `
          <div class="unit-card">
            <div class="row-between">
              <b>${SA.Rules.catLabel(r.cat)} ${SA.Rules.secLabel(r.cat, r.sec, false)} — ${SA.esc(r.ev)}</b>
              <button type="button" class="b s p" onclick="SA.CardsShare.openEventCardModal('${SA.esc(r.id)}')">🖼️ ছবিসহ PNG</button>
            </div>
            ${r.winners.map(w => `<div>${w.pos}ম: <b>${SA.esc(w.chest)}</b> ${SA.esc(w.name)} (${SA.CONFIG.POINTS[(w.pos || 4) - 1] || 0} পয়েন্ট)</div>`).join('')}
          </div>`).join('')
          : '<p class="mu">এখনও কোনো প্রকাশিত ফলাফল পাওয়া যায়নি।</p>'}
        <div class="row-gap" style="margin-top:10px">
          <button type="button" class="b s" onclick="SA.Print.previewCerts()">🎓 আমাদের সার্টিফিকেট প্রিভিউ</button>
        </div>
      </div>
      <div id="sa-pv-host"></div>`;
  }

  /* ---------- ৭. অ্যাডমিন ট্যাব ২: প্রতিযোগী, জমা তালিকা (অ্যাডমিন সংশোধনসহ), চেস্ট ও এসকর্ট ---------- */
  function renderAdminAthletesTab() {
    const me = SA.Auth.getCurrentUnit();
    if (!me) return '';

    const sub = `
      <div class="subtabs">
        <button type="button" class="b s${ST.athSub === 'list' ? ' on' : ''}" onclick="SA.EntryEdit.setAthSub('list')">📋 জমা তালিকা ও সংশোধন</button>
        <button type="button" class="b s${ST.athSub === 'chest' ? ' on' : ''}" onclick="SA.EntryEdit.setAthSub('chest')">🔢 চেস্ট নম্বর ও কার্ড প্রিন্ট</button>
        <button type="button" class="b s${ST.athSub === 'escort' ? ' on' : ''}" onclick="SA.EntryEdit.setAthSub('escort')">🛡️ এসকর্ট ও স্কোয়াড</button>
      </div>`;

    if (ST.athSub === 'escort') {
      return `<div class="cd">${sub}</div>` + renderEscortBox(me, true);
    }

    if (ST.athSub === 'chest') {
      return `<div class="cd">${sub}${renderChestGen(me)}</div>`;
    }

    // জমা তালিকা + গ্লোবাল কুইক সার্চ + অ্যাডমিন ডাইরেক্ট সংশোধন (ইউনিট লক থাকলেও!)
    const scopeIds = SA.Auth.scopeUnitIds(me);
    const allAths = (SA.DB.state.athletes || []).filter(a => scopeIds.includes(a.unit_id));
    const qLow = ST.q.trim().toLowerCase();
    const filtered = allAths.filter(a => {
      if (ST.fCat && a.cat !== ST.fCat) return false;
      if (ST.fSec && a.sec !== ST.fSec) return false;
      if (ST.fVer === 'yes' && !a.verified) return false;
      if (ST.fVer === 'no' && a.verified) return false;
      if (qLow) {
        const u = SA.Auth.getUnit(a.unit_id);
        const hay = `${a.name} ${a.name_bn} ${a.chest} ${a.pen} ${a.father} ${(a.origin && a.origin.school) || ''} ${(u && u.name) || ''}`.toLowerCase();
        if (!hay.includes(qLow)) return false;
      }
      return true;
    });

    const childUnits = (SA.DB.state.units || []).filter(u => scopeIds.includes(u.id) && u.role !== 'owner' && String(u.id) !== String(me.id));
    const searchActive = !!(qLow || ST.fCat || ST.fSec || ST.fVer);

    return `
      <div class="cd">
        ${sub}
        <div class="row-between">
          <h2>📋 জমা তালিকা ও অ্যাডমিন সংশোধন (${allAths.length} জন)</h2>
          <div class="row-gap">
            ${allAths.length ? `<button type="button" class="b s" onclick="SA.Print.previewUnitList('')">👁️ সম্পূর্ণ তালিকা প্রিন্ট প্রিভিউ</button>` : ''}
            ${allAths.length ? `<button type="button" class="b s d" onclick="SA.AdminUI.deleteUnitAthletesWithPin('')" title="অ্যাডমিন পিন দিয়ে পুরো তালিকার সব প্রতিযোগী মুছুন">🗑️ সব তালিকা মুছুন (PIN)</button>` : ''}
          </div>
        </div>
        <p class="mu">প্রতিযোগীরা যে বিভাগ ও উপ-বিভাগে এন্ট্রি হয়েছে এখানে সেটাই দেখাবে। কোনো সংশোধনের প্রয়োজন হলে <b>✏ এডিট</b>-এ গিয়ে সমস্ত তথ্য অক্ষুণ্ণ রেখে বিভাগ, উপ-বিভাগ, ইভেন্ট, ছবি ও ডকুমেন্ট সংশোধন ও যাচাই (Verify) করতে পারবেন।</p>

        <!-- অ্যাডমিন / সুপার অ্যাডমিন বাল্ক এক্সেল টেম্পলেট ও আপলোড -->
        <div class="unit-card" style="background:var(--pale);margin:8px 0 10px">
          <div class="row-between" style="flex-wrap:wrap;gap:8px;margin-bottom:6px">
            <div>
              <b style="color:var(--h)">📊 বাল্ক এক্সেল টেম্পলেট ও আপলোড (.xlsx / .csv)</b>
              <div class="mu" style="font-size:12px">অটোমেটিক ড্রপডাউন মেনুসহ স্তরভিত্তিক এক্সেল টেম্পলেট ডাউনলোড করুন এবং পূরণ করে এখানে আপলোড করুন।</div>
            </div>
            <div class="row-gap" style="flex-wrap:wrap">
              <select id="admin-bulk-unit" style="min-width:170px;margin:0;padding:5px 8px;font-size:12.5px">
                <option value="">সব ইউনিট (ড্রপডাউন থেকে বাছবেন)</option>
                ${childUnits.map(u => `<option value="${SA.esc(u.id)}">${SA.esc(u.name)} (${SA.CHAIN.LABELS[u.role] || u.role})</option>`).join('')}
              </select>
              <button type="button" class="b s" onclick="SA.EntryEdit.downloadTemplate('blank', { admin: true, unitId: (document.getElementById('admin-bulk-unit') && document.getElementById('admin-bulk-unit').value) || '' })">📄 ব্ল্যাঙ্ক টেম্পলেট (.xlsx)</button>
              <button type="button" class="b s p" onclick="SA.EntryEdit.downloadTemplate('filled', { admin: true, unitId: (document.getElementById('admin-bulk-unit') && document.getElementById('admin-bulk-unit').value) || '' })">👥 নামসহ এক্সেল (${allAths.length})</button>
            </div>
          </div>
          <div class="row-gap" style="flex-wrap:wrap;align-items:center">
            <input type="file" accept=".xlsx,.xls,.csv" style="margin:0;max-width:300px" onchange="SA.EntryEdit.importExcel(this, { admin: true, unitId: (document.getElementById('admin-bulk-unit') && document.getElementById('admin-bulk-unit').value) || '' })">
            <span class="mu" style="font-size:11.5px">জন্মতারিখ <b>DD-MM-YYYY</b> ফরম্যাটে দিন। ডুপ্লিকেট অটো বাদ যাবে।</span>
          </div>
        </div>

        <!-- গ্লোবাল সার্চ ও ফিল্টার -->
        <div class="grid-4" style="margin:8px 0">
          <input value="${SA.esc(ST.q)}" placeholder="🔍 নাম, চেস্ট, PEN বা স্কুল খুঁজুন..." oninput="SA.EntryEdit.setFilter('q',this.value)">
          <select onchange="SA.EntryEdit.setFilter('fCat',this.value)">
            <option value="">সব বিভাগ</option>
            ${SA.Rules.getCategories().map(c => `<option value="${SA.esc(c.id)}"${ST.fCat === c.id ? ' selected' : ''}>${SA.esc(c.label)}</option>`).join('')}
          </select>
          <select onchange="SA.EntryEdit.setFilter('fSec',this.value)">
            <option value="">সব উপ-বিভাগ</option>
            ${SA.Rules.getSections(ST.fCat || 'boys').filter(s => s.id).map(s => `<option value="${SA.esc(s.id)}"${ST.fSec === s.id ? ' selected' : ''}>${SA.esc(SA.Rules.secLabel(ST.fCat || 'boys', s.id))}</option>`).join('')}
          </select>
          <select onchange="SA.EntryEdit.setFilter('fVer',this.value)">
            <option value="">সব ভেরিফিকেশন</option>
            <option value="yes"${ST.fVer === 'yes' ? ' selected' : ''}>✅ ভেরিফাইড</option>
            <option value="no"${ST.fVer === 'no' ? ' selected' : ''}>⏳ যাচাই বাকি</option>
          </select>
        </div>

        ${searchActive ? `
          <h3>ফিল্টার ফলাফল (${filtered.length} জন)</h3>
          ${renderAthleteTable(filtered, true, true)}
        ` : (childUnits.length ? childUnits.map(u => {
          const uAths = allAths.filter(a => String(a.unit_id) === String(u.id));
          const verCnt = uAths.filter(a => a.verified).length;
          return `
            <div class="unit-card ${u.locked ? 'locked' : 'open'}">
              <div class="row-between">
                <div>
                  <b>${SA.esc(u.name)}</b> <span class="badge">${SA.CHAIN.LABELS[u.role] || u.role}</span>
                  <span class="mu">(${SA.esc(u.id)}) • মোট ${uAths.length} জন • যাচাইকৃত ${verCnt}</span>
                </div>
                <div class="row-gap">
                  <span class="badge ${u.locked ? 'ok' : 'warn'}">${u.locked ? '🔒 লকড' : '🔓 আনলকড'}</span>
                  ${uAths.length ? `<button type="button" class="b s" onclick="SA.Print.previewUnitList('${SA.esc(u.id)}')">🖨️ প্রিভিউ/প্রিন্ট</button>` : ''}
                  ${uAths.length ? `<button type="button" class="b s d" onclick="SA.AdminUI.deleteUnitAthletesWithPin('${SA.esc(u.id)}')" title="পিন দিয়ে এই ইউনিটের সব প্রতিযোগী মুছুন">🗑️ তালিকা মুছুন (PIN)</button>` : ''}
                  <button type="button" class="b s" onclick="SA.AdminUI.toggleLock('${SA.esc(u.id)}',${u.locked ? 'false' : 'true'})">${u.locked ? '🔓 আনলক' : '🔒 লক'}</button>
                </div>
              </div>
              <details style="margin-top:8px" ${uAths.length <= 8 ? 'open' : ''}>
                <summary class="mu" style="cursor:pointer;font-weight:700">প্রতিযোগীদের তালিকা ও সংশোধন (${uAths.length} জন)</summary>
                <div style="margin-top:8px">${renderAthleteTable(uAths, true, true)}</div>
              </details>
            </div>`;
        }).join('') : `<p class="mu">এখনো কোনো অধীন ইউনিট নেই। প্রথমে «ড্যাশবোর্ড ও ইউনিট» ট্যাব থেকে ইউনিট তৈরি করুন অথবা ওপরে «+ সরাসরি প্রতিযোগী যোগ» চাপুন।</p>${allAths.length ? renderAthleteTable(allAths, true, true) : ''}`)}
      </div>
      <div id="sa-pv-host"></div>`;
  }

  /* ---------- ৮. কমন প্রতিযোগী টেবিল (ছবি, ভেরিফাইড ব্যাজ, এডিট ও ডিলিট) ---------- */
  function renderAthleteTable(rows, canEdit, isAdmin) {
    if (!rows.length) return '<p class="mu">কোনো প্রতিযোগী পাওয়া যায়নি।</p>';
    // সিরিয়াল চেস্ট নম্বর অনুযায়ী পরপর সাজানো (চেস্ট না থাকলে নিচে)
    const _chestNum = v => {
      const s = String(v || '').trim();
      if (!s) return 999999;
      const n = parseInt(s.replace(/\D/g, ''), 10);
      return isNaN(n) ? 999998 : n;
    };
    rows = rows.slice().sort((x, y) =>
      (_chestNum(x.chest) - _chestNum(y.chest)) ||
      String(x.chest || '').localeCompare(String(y.chest || '')) ||
      String(x.name || '').localeCompare(String(y.name || ''))
    );
    const _first = rows[0] || {};
    const _sameCat = rows.every(r => r.cat === _first.cat);
    const _sameSec = _sameCat && rows.every(r => (r.sec || '') === (_first.sec || ''));
    const _sameUnit = rows.every(r => String(r.unit_id || '') === String(_first.unit_id || ''));
    let _grpLbl = '';
    if (SA.Rules && ST.fCat) {
      _grpLbl = `${SA.Rules.catLabel(ST.fCat)}${ST.fSec ? ' ' + SA.Rules.secLabel(ST.fCat, ST.fSec, false) : ''}`;
    } else if (_sameSec && SA.Rules && _first.cat) {
      _grpLbl = `${SA.Rules.catLabel(_first.cat)}${_first.sec ? ' ' + SA.Rules.secLabel(_first.cat, _first.sec, false) : ''}`;
    } else if (_sameCat && SA.Rules && _first.cat) {
      _grpLbl = `${SA.Rules.catLabel(_first.cat)} বিভাগ`;
    } else if (_sameUnit && _first.unit_id && SA.Auth && SA.Auth.getUnit) {
      const _uObj = SA.Auth.getUnit(_first.unit_id);
      _grpLbl = (_uObj && _uObj.name) || 'সকল বিভাগ';
    } else {
      _grpLbl = 'সকল বিভাগ';
    }
    const _distCnt = (SA.LiveTTS && SA.LiveTTS.isChestDistributed) ? rows.filter(r => SA.LiveTTS.isChestDistributed(r.id)).length : 0;
    return `
      <div class="row-between" style="margin:6px 0 8px;padding:7px 10px;border-radius:10px;background:var(--pale);border:1px solid var(--acc);gap:6px;flex-wrap:wrap">
        <div class="row-gap" style="gap:6px">
          <b style="font-size:12.5px;color:var(--h)">🪪 চেস্ট কার্ড বিতরণ মাইকিং</b>
          <span class="badge ok" style="font-size:11px">✓ দেওয়া হয়েছে: ${_distCnt}/${rows.length}</span>
        </div>
        <button type="button" class="b s p" onclick="SA.LiveTTS && SA.LiveTTS.announceChestDistGroup('${SA.esc(_grpLbl)}')">📢 ${_grpLbl} চেস্ট কার্ড বিতরণ ঘোষণা</button>
      </div>
      <div class="tw">
        <table>
          <tr>
            <th>ছবি</th>
            <th>চেস্ট</th>
            <th>নাম ও পরিচয়</th>
            ${isAdmin ? '<th>ইউনিট / স্কুল</th>' : ''}
            <th>বিভাগ</th>
            <th>ইভেন্ট</th>
            <th>অবস্থা</th>
            ${canEdit ? '<th>সংশোধন</th>' : ''}
          </tr>
          ${rows.map(a => {
            const u = SA.Auth.getUnit(a.unit_id);
            const originSchool = (a.origin && a.origin.school) || (u && u.name) || '';
            const age = SA.Rules.checkAge(a.dob, a.cat, a.sec);
            return `
              <tr>
                <td>
                  ${a.photo_url
                    ? `<img class="ath-avatar" src="${SA.esc(a.photo_url)}" alt="">`
                    : `<div class="ath-avatar-ph">👤</div>`}
                </td>
                <td style="white-space:nowrap">
                  <b>${SA.esc(a.chest || '—')}</b>
                  <button type="button" class="b s" style="min-height:24px;padding:1px 6px;font-size:11px;margin-left:4px" onclick="SA.LiveTTS && SA.LiveTTS.announceChestDistSingle('${SA.esc(a.id)}')" title="মাইকে নাম ও চেস্ট নম্বর ডেকে কার্ড দিন">📢</button>
                  ${(SA.LiveTTS && SA.LiveTTS.isChestDistributed && SA.LiveTTS.isChestDistributed(a.id)) ? `<br><span class="badge ok" style="font-size:10px;cursor:pointer;margin-top:2px" onclick="SA.LiveTTS.toggleChestDistributed('${SA.esc(a.id)}')" title="আনটিক করতে চাপুন">✓ কার্ড দেওয়া</span>` : ''}
                </td>
                <td>
                  <b>${SA.esc(a.name)}</b>${a.name_bn ? `<br><span class="mu">${SA.esc(a.name_bn)}</span>` : ''}
                  ${a.dob ? `<br><span class="mu">জন্ম: ${SA.Bn.fmtDob(a.dob)}${a.cls ? ' • ক্লাস ' + SA.esc(a.cls) : ''}</span>` : ''}
                  ${age && !age.valid ? `<br><span class="badge err">⚠️ বয়স সীমা</span>` : ''}
                </td>
                ${isAdmin ? `<td>${SA.esc(originSchool)}${u && u.name !== originSchool ? `<br><span class="mu">${SA.esc(u.name)}</span>` : ''}</td>` : ''}
                <td>
                  <span class="badge info">${SA.esc(SA.Rules.catLabel(a.cat))}${a.sec ? ' ' + SA.esc(SA.Rules.secLabel(a.cat, a.sec, false)) : ''}</span>
                  ${(() => { const m = SA.Rules.secMetaText(a.cat, a.sec, false); return m ? `<br><span class="mu" style="font-size:11.5px">${SA.esc(m)}</span>` : ''; })()}
                </td>
                <td>${SA.esc((a.events || []).join(', '))}</td>
                <td>
                  ${a.verified ? '<span class="badge ok">✓ ভেরিফাইড</span>' : '<span class="badge">অপেক্ষমাণ</span>'}
                  ${a.doc_url ? '<br><span class="mu">🪪 ডক আছে</span>' : ''}
                </td>
                ${canEdit ? `
                  <td style="white-space:nowrap">
                    <button type="button" class="b s p" onclick="SA.EntryEdit.openEditModal('${SA.esc(a.id)}')">✏ এডিট</button>
                    ${isAdmin ? `<button type="button" class="b s" onclick="SA.EntryEdit.openVerifyModal('${SA.esc(a.id)}')" title="ছবি ও ডকুমেন্ট মিলিয়ে ভেরিফাই করুন">🪪 যাচাই</button>` : ''}
                    <button type="button" class="b s d" onclick="SA.EntryEdit.softDeleteAthlete('${SA.esc(a.id)}')">🗑</button>
                  </td>` : ''}
              </tr>`;
          }).join('')}
        </table>
      </div>`;
  }

  /* ---------- ৯. চেস্ট নম্বর জেনারেটর ---------- */
  function getNewChestStorageKey() {
    const eid = (SA.DB && SA.DB.state && SA.DB.state.eventId) || 1;
    return 'sa_new_chest_ids_' + eid;
  }

  function saveNewChestIds(ids) {
    try { localStorage.setItem(getNewChestStorageKey(), JSON.stringify(ids || [])); } catch (_e) {}
  }

  function renderChestGen(me) {
    const scopeIds = SA.Auth.scopeUnitIds(me);
    const units = (SA.DB.state.units || []).filter(u => scopeIds.includes(u.id) && String(u.id) !== String(me.id) && u.role !== 'owner');
    const unlockedCnt = units.filter(u => !u.locked).length;
    const scopedAths = (SA.DB.state.athletes || []).filter(a => scopeIds.includes(a.unit_id));
    const totalAths = scopedAths.length;
    const withChestCnt = scopedAths.filter(a => a.chest && String(a.chest).trim()).length;
    const missingChestCnt = totalAths - withChestCnt;
    return `
      <h2>🔢 চেস্ট নম্বর জেনারেটর ও অ্যালটমেন্ট</h2>
      <p class="mu">মোট প্রতিযোগী: <b>${totalAths}</b> • চেস্ট নম্বর আছে: <b style="color:var(--ok)">${withChestCnt}</b> • নতুন / বাকি: <b style="color:var(--warn)">${missingChestCnt}</b> • সাব-ইউনিট: <b>${units.length}</b> (${units.length - unlockedCnt}টি লকড)</p>
      ${unlockedCnt ? `<div class="alert-box">⚠️ ${unlockedCnt}টি ইউনিট এখনো ফাইনাল সাবমিট (লক) করেনি।</div>` : ''}
      <label class="mu">চেস্ট নম্বরের ধরন</label>
      <select onchange="SA.EntryEdit.setChestOpt(+this.value)">
        <option value="4"${ST.chestOpt === 4 ? ' selected' : ''}>অপশন ৪ (ইন্ট্রা-স্কুল ব্লক): বালক ১০১-৩০০, বালিকা ৩০১-৫০০, ম্যারাথন বালক ৫০১-৫৫০, ম্যারাথন বালিকা ৫৫১-৬০০, কমন গার্লস ৬০১-৭০০, শিক্ষক ৭০১-৭৫০, শিক্ষিকা ৭৫১-৮০০</option>
        <option value="3"${ST.chestOpt === 3 ? ' selected' : ''}>অপশন ৩: প্রতিটি বিভাগ ১ থেকে শুরু (বালক ক/খ/গ ১+, বালিকা ক/খ/গ ১+, সাংস্কৃতিক ও শিক্ষক আলাদা)</option>
        <option value="2"${ST.chestOpt === 2 ? ' selected' : ''}>অপশন ২ (প্রস্তাবিত): বালক ১০১/২০১/৩০১; বালিকা ৪০১/৫০১/৬০১; সাংস্কৃতিক ক ৭০১, খ ৮০১; শিক্ষক T৯০১+</option>
        <option value="1"${ST.chestOpt === 1 ? ' selected' : ''}>অপশন ১: বালক ১-২০০, বালিকা ২০১-৪০০, সাংস্কৃতিক ৪০১-৬০০, শিক্ষক T৮০১+</option>
      </select>
      <div class="row-gap" style="margin-top:8px;flex-wrap:wrap">
        <button type="button" class="b p" onclick="SA.EntryEdit.generateNewChests()">✨ শুধু নতুনদের চেস্ট নম্বর অ্যালট করুন (${missingChestCnt} জন)</button>
        <button type="button" class="b" onclick="SA.EntryEdit.generateChests()">🔄 সবার চেস্ট নম্বর নতুন করে সাজান</button>
        <button type="button" class="b" onclick="SA.EntryEdit.toggleChestLock()">${me.chest_locked ? '🔓 চেস্ট লক খুলুন' : '🔒 চেস্ট ফাইনালাইজ করুন'}</button>
      </div>
      ${SA.Print ? SA.Print.renderChestPrintControls() : ''}
    `;
  }

  function chestClassRank(a) {
    if (!a) return 999;
    const secLbl = (a.sec && SA.Rules && SA.Rules.secLabel) ? String(SA.Rules.secLabel(a.cat, a.sec, false) || '') : '';
    const candidates = [String(a.cls || ''), secLbl, String(a.sec || '')];
    const matchRank = raw => {
      const s = String(raw || '').toUpperCase().replace(/[._\-]/g, ' ').replace(/\s+/g, ' ').trim();
      if (!s) return 999;
      if (/\bNURSERY\b|নার্সারি/.test(s)) return 1;
      if (/\bL\s*K\s*G\b|এল\s*কে\s*জি/.test(s)) return 2;
      if (/\bU\s*K\s*G\b|ইউ\s*কে\s*জি/.test(s)) return 3;
      if (/\bP\s*P\b|PRE\s*PRIMARY|প্রাক/.test(s)) return 4;
      if (/\b(XII|12)\b/.test(s)) return 16;
      if (/\b(XI|11)\b/.test(s)) return 15;
      if (/\b(X|10)\b/.test(s)) return 14;
      if (/\b(IX|9)\b/.test(s)) return 13;
      if (/\b(VII\s*&\s*VIII|VII\s*\+\s*VIII)\b/.test(s)) return 11.5;
      if (/\b(VIII|8)\b/.test(s)) return 12;
      if (/\b(V\s*&\s*VII|V\s*&\s*VI|V\s*\+\s*VI)\b/.test(s)) return 9.5;
      if (/\b(VII|7)\b/.test(s)) return 11;
      if (/\b(VI|6)\b/.test(s)) return 10;
      if (/\b(V|5)\b/.test(s)) return 9;
      if (/\b(IV|4)\b/.test(s)) return 8;
      if (/\b(III|3)\b/.test(s)) return 7;
      if (/\b(II|2)\b/.test(s)) return 6;
      if (/\b(I|1)\b/.test(s)) return 5;
      if (/^(A|ক)$/.test(s)) return 20;
      if (/^(B|খ)$/.test(s)) return 21;
      if (/^(C|গ)$/.test(s)) return 22;
      if (/^(D|ঘ)$/.test(s)) return 23;
      return 999;
    };
    // Prefer exact class (a.cls) first, then section label
    for (const c of candidates) {
      const r = matchRank(c);
      if (r < 999) return r;
    }
    return 999;
  }

  function cmpForChestGen(x, y) {
    const uCmp = String(x.unit_id || '').localeCompare(String(y.unit_id || ''));
    if (uCmp !== 0) return uCmp;
    const rDiff = chestClassRank(x) - chestClassRank(y);
    if (rDiff !== 0) return rDiff;
    const sCmp = String(x.sec || '').localeCompare(String(y.sec || ''));
    if (sCmp !== 0) return sCmp;
    return String(x.name || '').localeCompare(String(y.name || ''));
  }

  function intraChestBucket(a) {
    const cat = String((a && a.cat) || '').toLowerCase();
    const sec = String((a && a.sec) || '').toLowerCase();
    const evs = Array.isArray(a && a.events) ? a.events.join(' ').toLowerCase() : '';
    const hay = `${cat} ${sec} ${evs}`;
    if (cat === 'teach' || /teach|শিক্ষক|শিক্ষিকা/.test(cat)) {
      if (/female|girl|woman|শিক্ষিকা|মহিলা/.test(hay)) return { key: 'teach_f', base: 751, prefix: '' };
      return { key: 'teach_m', base: 701, prefix: '' };
    }
    if (/common\s*girl|কমন\s*গার্ল/.test(hay)) {
      return { key: 'common_girls', base: 601, prefix: '' };
    }
    if (/marathon|ম্যারাথন/.test(hay)) {
      if (cat === 'girls' || /girl|বালিকা/.test(`${cat} ${sec}`)) return { key: 'marathon_girls', base: 551, prefix: '' };
      return { key: 'marathon_boys', base: 501, prefix: '' };
    }
    if (cat === 'girls') return { key: 'girls', base: 301, prefix: '' };
    return { key: 'boys', base: 101, prefix: '' };
  }

  function chestBaseFor(cat, sec, opt) {
    if (opt === 3) return 1;
    const b1 = { boys: 1, girls: 201, cult: 401, teach: 801 };
    const b2 = {
      boys:  { A: 101, B: 201, C: 301, D: 351 },
      girls: { A: 401, B: 501, C: 601, D: 651 },
      cult:  { A: 701, B: 801, C: 851 },
      teach: { '': 901 }
    };
    if (opt === 1) {
      if (b1[cat]) return b1[cat];
      const idx = Math.max(0, SA.Rules.getCategories().findIndex(c => c.id === cat));
      return 1001 + idx * 200;
    }
    const catObj = SA.Rules.getCategory(cat);
    const s = catObj.noSec ? '' : (sec || 'A');
    if (b2[cat] && b2[cat][s]) return b2[cat][s];
    const cIdx = Math.max(0, SA.Rules.getCategories().findIndex(c => c.id === cat));
    const sIdx = Math.max(0, SA.Rules.secs(cat).indexOf(s));
    return 1001 + cIdx * 300 + sIdx * 100;
  }

  function nextFreeChestFor(cat, sec, opt) {
    const start = chestBaseFor(cat, sec, opt);
    const catObj = SA.Rules.getCategory(cat);
    const used = new Set((SA.DB.state.athletes || []).map(a => String(a.chest || '').toUpperCase()));
    for (let n = start; n <= start + 300; n++) {
      const code = (catObj.isTeach ? 'T' : '') + n;
      if (!used.has(code)) return code;
    }
    return '';
  }

  /* ---------- ১০. ইউনিফায়েড অ্যাডমিন ও এন্ট্রি-অ্যাডমিন সংশোধন মডাল ---------- */
  function openEditModal(athleteId) {
    const me = SA.Auth.getCurrentUnit();
    const a = (SA.DB.state.athletes || []).find(x => String(x.id) === String(athleteId));
    if (!a || !me) return;
    const isAdmin = SA.Auth.isAdminSession();
    if (!isAdmin && me.locked) {
      return SA.modal('সংশোধন বন্ধ', '<p>ফাইনাল সাবমিটের পর এন্ট্রি-অ্যাডমিন সংশোধন করতে পারবেন না। ওপরের অ্যাডমিন সরাসরি সংশোধন করতে পারবেন।</p>');
    }

    ST.editPhoto = null;
    ST.editDoc = null;
    ST.editRemovePhoto = false;
    ST.editRemoveDoc = false;

    const hasResult = (SA.DB.state.results || []).some(r => (r.winners || []).some(w => String(w.pid) === String(a.id)));
    const originSchool = (a.origin && a.origin.school) || '';
    const u = SA.Auth.getUnit(a.unit_id);

    const mb = $('mb');
    mb.className = 'wide';
    mb.innerHTML = `
      <div class="row-between">
        <h2 style="margin:0">✏️ প্রতিযোগী সংশোধন ${isAdmin ? '(অ্যাডমিন)' : ''}</h2>
        <span class="badge info">চেস্ট: ${SA.esc(a.chest || 'নেই')}</span>
      </div>
      ${hasResult ? `<div class="alert-box err">⚠️ সতর্কতা: এই প্রতিযোগীর নামে ইতিমধ্যে ফলাফল প্রকাশিত আছে। বিভাগ বা ইভেন্ট বদলালে ফলাফল শিট আবার যাচাই করবেন।</div>` : ''}

      <!-- বর্তমান বিভাগ ও উপ-বিভাগ: প্রথমে যা এন্ট্রি হয়েছে সেটাই দেখাবে; ভুল হলে এখান থেকেই বেছে বদলানো যাবে -->
      <div class="unit-card" style="margin:8px 0;padding:10px;background:var(--pale)">
        <div class="row-between">
          <div>
            <span class="mu">বর্তমান বিভাগ ও উপ-বিভাগ:</span>
            <b id="ed-cur-badge" style="font-size:15px;color:var(--h);margin-left:6px">${SA.Rules.catLabel(a.cat)}${a.sec ? ' • ' + SA.Rules.secLabel(a.cat, a.sec) : ''}</b>
          </div>
          <button type="button" class="b s" id="ed-cat-toggle" onclick="SA.EntryEdit.toggleEditCatPanel()">🔄 বিভাগ / উপ-বিভাগ পরিবর্তন</button>
        </div>
        <div id="ed-cat-panel" style="display:none;margin-top:8px;padding-top:8px;border-top:1px dashed var(--bd)">
          <div class="mu" style="margin-bottom:4px">সঠিক বিভাগ ও উপ-বিভাগ বেছে নিন (নাম ও অন্যান্য সমস্ত তথ্য অক্ষুণ্ণ থাকবে):</div>
          <div class="grid-2">
            <div>
              <label class="mu">বিভাগ নির্বাচন করুন</label>
              <select id="ed-cat" onchange="SA.EntryEdit.syncEditModal('${SA.esc(a.id)}')">
                ${SA.Rules.getCategories().map(c => `<option value="${SA.esc(c.id)}"${c.id === a.cat ? ' selected' : ''}>${SA.esc(c.label)}</option>`).join('')}
              </select>
            </div>
            <div id="ed-sec-wrap">
              <label class="mu">উপ-বিভাগ নির্বাচন করুন</label>
              <select id="ed-sec" onchange="SA.EntryEdit.syncEditModal('${SA.esc(a.id)}')">
                ${SA.Rules.secs(a.cat).map(s => `<option value="${s}"${s === a.sec ? ' selected' : ''}>${s ? SA.Rules.secLabel(a.cat, s) : 'প্রযোজ্য নয়'}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- চেস্ট নম্বর সুরক্ষা বক্স (বিভাগ বা উপ-বিভাগ বদলালে দেখাবে) -->
      <div id="ed-chest-box" style="display:none" class="alert-box">
        <div>⚠️ বিভাগ / উপ-বিভাগ পরিবর্তন হয়েছে (পুরনো চেস্ট: <b>${SA.esc(a.chest)}</b>)। চেস্ট নম্বর কী করবেন?</div>
        <select id="ed-chest-action" style="margin-top:6px">
          <option value="auto">নতুন গ্রুপের পরবর্তী ফাঁকা চেস্ট নম্বর স্বয়ংক্রিয়ভাবে বসান</option>
          <option value="clear">চেস্ট নম্বর ফাঁকা রাখুন (পরে জেনারেট করব)</option>
          <option value="keep">পুরনো চেস্ট নম্বরই রেখে দিন</option>
        </select>
      </div>

      <div class="grid-2">
        <div>
          <label class="mu">নাম (ইংরেজি) *</label>
          <input id="ed-name" value="${SA.esc(a.name)}" style="text-transform:uppercase" oninput="this.value=this.value.toUpperCase()">
          <label class="mu">নাম (বাংলা)</label>
          <input id="ed-bn" value="${SA.esc(a.name_bn || '')}">
          <div id="ed-non-teach-left">
            <label class="mu">পিতার নাম</label>
            <input id="ed-father" value="${SA.esc(a.father || '')}" style="text-transform:uppercase" oninput="this.value=this.value.toUpperCase()">
            <label class="mu">বিদ্যালয়ের নাম</label>
            <input id="ed-school" value="${SA.esc(originSchool || (u && u.name) || '')}" style="text-transform:uppercase" oninput="this.value=this.value.toUpperCase()">
          </div>
        </div>
        <div>
          <div id="ed-non-teach-right">
            <label class="mu">জন্ম তারিখ</label>
            <input id="ed-dob" type="date" value="${SA.esc((a.dob || '').slice(0, 10))}" onchange="SA.EntryEdit.syncEditModal('${SA.esc(a.id)}')">
            <div id="ed-age-hint"></div>
            <label class="mu">শ্রেণি</label>
            <select id="ed-cls" onchange="SA.EntryEdit.syncEditModal('${SA.esc(a.id)}')">
              <option value="">— শ্রেণি —</option>
              ${SA.Rules.getAllClasses().map(c => `<option value="${SA.esc(c[0])}"${c[0] === a.cls ? ' selected' : ''}>${SA.esc(c[1])}</option>`).join('')}
            </select>
            <div id="ed-cult-warn"></div>
            <label class="mu">PEN</label>
            <input id="ed-pen" value="${SA.esc(a.pen || '')}" style="text-transform:uppercase" oninput="this.value=this.value.toUpperCase()">
          </div>
          <label class="mu">ইভেন্ট ১ *</label>
          <select id="ed-ev1" onchange="SA.EntryEdit.syncEditEv2()"></select>
          <div id="ed-ev2-wrap">
            <label class="mu">ইভেন্ট ২ (ঐচ্ছিক)</label>
            <select id="ed-ev2"></select>
          </div>
          <label class="mu">মোবাইল</label>
          <input id="ed-mob" type="tel" value="${SA.esc(a.mob || '')}">
        </div>
      </div>

      <!-- ছবি ও ডকুমেন্ট আপডেট (ক্যামেরা + গ্যালারি উভয় অপশন) -->
      <div class="grid-2" style="margin-top:6px">
        <div class="photo-box">
          <div id="ed-photo-prev">${a.photo_url ? `<img src="${SA.esc(a.photo_url)}">` : `<div class="ath-avatar-ph" style="width:64px;height:76px">👤</div>`}</div>
          <div>
            <b>বাচ্চার ছবি</b>
            <div class="row-gap" style="margin-top:4px">
              <label class="b s" style="cursor:pointer">📷 ক্যামেরা<input type="file" accept="image/*" capture="user" style="display:none" onchange="SA.EntryEdit.pickEditFile(this,'photo')"></label>
              <label class="b s" style="cursor:pointer">🖼️ গ্যালারি<input type="file" accept="image/*" style="display:none" onchange="SA.EntryEdit.pickEditFile(this,'photo')"></label>
              ${a.photo_url ? `<button type="button" class="b s d" onclick="SA.EntryEdit.markRemoveEditFile('photo')">মুছুন</button>` : ''}
            </div>
          </div>
        </div>
        <div class="photo-box">
          <div id="ed-doc-prev">${a.doc_url ? (/\.pdf(\?|$)/i.test(a.doc_url) ? `<div class="ath-avatar-ph" style="width:64px;height:76px;font-size:13px;font-weight:800;color:var(--h);flex-direction:column">📄<span>PDF</span></div>` : `<img src="${SA.esc(a.doc_url)}">`) : `<div class="ath-avatar-ph" style="width:64px;height:76px">🪪</div>`}</div>
          <div>
            <b>ডকুমেন্ট প্রুফ</b>
            <div class="row-gap" style="margin-top:4px">
              <label class="b s" style="cursor:pointer">📷 ক্যামেরা<input type="file" accept="image/*" capture="environment" style="display:none" onchange="SA.EntryEdit.pickEditFile(this,'doc')"></label>
              <label class="b s" style="cursor:pointer">📁 গ্যালারি/PDF<input type="file" accept="image/*,application/pdf" style="display:none" onchange="SA.EntryEdit.pickEditFile(this,'doc')"></label>
              ${a.doc_url ? `<button type="button" class="b s d" onclick="SA.EntryEdit.markRemoveEditFile('doc')">মুছুন</button>` : ''}
            </div>
          </div>
        </div>
      </div>

      <div class="row-gap" style="margin-top:12px;justify-content:flex-end">
        <button type="button" class="b" onclick="document.getElementById('md').style.display='none'">বাতিল</button>
        <button type="button" class="b p" id="ed-save-btn" onclick="SA.EntryEdit.commitEdit('${SA.esc(a.id)}')">💾 পরিবর্তন সেভ করুন</button>
      </div>`;

    $('md').style.display = 'flex';
    SA.EntryEdit.syncEditModal(a.id, a.events || []);
  }

  /* ---------- ১১. অ্যাডমিন ডকুমেন্ট ভেরিফিকেশন মডাল (পাশাপাশি প্রিভিউ) ---------- */
  function openVerifyModal(athleteId) {
    const a = (SA.DB.state.athletes || []).find(x => String(x.id) === String(athleteId));
    if (!a) return;
    const age = SA.Rules.checkAge(a.dob, a.cat, a.sec);
    const mb = $('mb');
    mb.className = 'wide';
    mb.innerHTML = `
      <div class="row-between">
        <h2 style="margin:0">🪪 প্রতিযোগী তথ্য ও ডকুমেন্ট যাচাই</h2>
        <span class="badge ${a.verified ? 'ok' : 'warn'}">${a.verified ? '✅ ভেরিফাইড' : '⏳ যাচাই বাকি'}</span>
      </div>
      <div class="verify-grid">
        <div>
          ${a.photo_url ? `<img src="${SA.esc(a.photo_url)}" style="width:110px;height:132px;object-fit:cover;border-radius:12px;border:2px solid var(--acc);margin-bottom:8px">` : '<p class="mu">বাচ্চার ছবি আপলোড করা হয়নি।</p>'}
          <div class="unit-card" style="margin:0">
            <div><b>নাম:</b> ${SA.esc(a.name)} ${a.name_bn ? '(' + SA.esc(a.name_bn) + ')' : ''}</div>
            <div><b>পিতার নাম:</b> ${SA.esc(a.father || '—')}</div>
            <div><b>জন্মতারিখ:</b> ${SA.Bn.fmtDob(a.dob) || '—'}</div>
            <div><b>শ্রেণি:</b> ${SA.esc(a.cls || '—')} • <b>PEN:</b> ${SA.esc(a.pen || '—')}</div>
            <div><b>বিভাগ:</b> ${SA.Rules.catLabel(a.cat)} ${SA.Rules.secLabel(a.cat, a.sec, false)}</div>
            <div><b>ইভেন্ট:</b> ${SA.esc((a.events || []).join(', '))}</div>
            ${age ? `<div class="alert-box ${age.valid ? 'ok' : 'err'}" style="margin-top:8px">${age.text}</div>` : ''}
          </div>
        </div>
        <div>
          <b>জন্ম শংসাপত্র / স্কুল আইডি প্রুফ:</b>
          <div style="margin-top:6px">
            ${a.doc_url
              ? (/\.pdf(\?|$)/i.test(a.doc_url)
                  ? `<div style="border:1.5px solid var(--bd);border-radius:10px;overflow:hidden;background:#fff">
                       <iframe src="${SA.esc(a.doc_url)}" style="width:100%;height:260px;border:0"></iframe>
                     </div>
                     <div style="margin-top:6px"><a class="b s p" href="${SA.esc(a.doc_url)}" target="_blank" rel="noopener">📄 নতুন ট্যাবে PDF খুলুন</a></div>`
                  : `<a href="${SA.esc(a.doc_url)}" target="_blank" rel="noopener"><img class="doc-preview" src="${SA.esc(a.doc_url)}" alt="Document"></a><div class="mu" style="margin-top:4px">বড় করে দেখতে ছবিতে ক্লিক করুন</div>`)
              : `<div class="alert-box">কোনো ডকুমেন্ট প্রুফ আপলোড করা হয়নি।</div>`}
          </div>
        </div>
      </div>
      <div class="row-gap" style="margin-top:12px;justify-content:flex-end">
        <button type="button" class="b" onclick="document.getElementById('md').style.display='none'">বন্ধ করুন</button>
        <button type="button" class="b s" onclick="SA.EntryEdit.openEditModal('${SA.esc(a.id)}')">✏ তথ্য সংশোধন</button>
        <button type="button" class="b p" onclick="SA.EntryEdit.setVerified('${SA.esc(a.id)}',${a.verified ? 'false' : 'true'})">${a.verified ? '❌ ভেরিফিকেশন বাতিল' : '✅ ভেরিফাইড (Verified ✓) মার্ক করুন'}</button>
      </div>`;
    $('md').style.display = 'flex';
  }

  /* ---------- ১২. পাবলিক কন্ট্রোলার মেথড ---------- */
  SA.EntryEdit = {
    renderEntryForm,
    renderEntryList,
    renderEntryMine,
    renderAdminAthletesTab,
    openEditModal,
    openVerifyModal,

    setCat(c) { ST.cat = c; const secs = SA.Rules.secs(c); if (!secs.includes(ST.sec)) ST.sec = secs[0] || ''; SA.Shell.render(); },
    setSec(s) { ST.sec = s; SA.Shell.render(); },
    setAthSub(sub) { ST.athSub = sub; SA.Shell.render(); },
    setChestOpt(opt) { ST.chestOpt = opt; SA.Shell.render(); },
    setFilter(k, v) { ST[k] = v; SA.Shell.render(); },

    onEnInput(el) {
      el.value = el.value.toUpperCase();
      const ws = el.value.trim().split(/\s+/).filter(Boolean);
      ST.bnWords = ws.map((w, i) => {
        const dictHit = (SA.Dict && typeof SA.Dict.lookupNameWord === 'function') ? SA.Dict.lookupNameWord(w) : '';
        const old = ST.bnWords[i];
        if (old && old.w === w && (!dictHit || old.vs[0] === dictHit)) return old;
        const baseVs = SA.Bn.isEn(w) ? SA.Bn.variants(w) : [w];
        const vs = dictHit ? [dictHit].concat(baseVs.filter(v => v !== dictHit)) : baseVs;
        return { w, vs, sel: 0 };
      });
      if (!ST.bnManual && $('en-bn')) {
        $('en-bn').value = ST.bnWords.map(x => x.vs[x.sel]).join(' ');
      }
      const box = $('en-bn-chips');
      if (box) {
        box.innerHTML = ST.bnWords.some(x => x.vs.length > 1)
          ? '<div class="mu" style="margin-bottom:3px">বাংলা বানান বিকল্প:</div>' +
            ST.bnWords.map((x, i) => x.vs.length > 1
              ? `<div class="chip-row">${x.vs.map((v, j) => `<button type="button" class="b s${j === x.sel ? ' on' : ''}" onclick="SA.EntryEdit.pickBnChip(${i},${j})">${SA.esc(v)}</button>`).join('')}</div>`
              : '').join('')
          : '';
      }
    },
    pickBnChip(i, j) {
      if (!ST.bnWords[i]) return;
      ST.bnWords[i].sel = j;
      ST.bnManual = false;
      if ($('en-bn')) $('en-bn').value = ST.bnWords.map(x => x.vs[x.sel]).join(' ');
      this.onEnInput($('en-name'));
    },
    onBnManual(v) { ST.bnManual = !!String(v || '').trim(); },

    refreshEntryHints() {
      const dob = $('en-dob') ? $('en-dob').value : '';
      const cls = $('en-cls') ? $('en-cls').value : '';
      const ageBox = $('en-age-hint');
      if (ageBox) {
        const info = SA.Rules.checkAge(dob, ST.cat, ST.sec);
        ageBox.innerHTML = info ? `<div class="alert-box ${info.valid ? 'ok' : 'err'}" style="margin:2px 0 6px;padding:6px 10px;font-size:12.5px">${info.valid ? '✅' : '⚠️'} ${info.text}</div>` : '';
      }
      const cwBox = $('en-cult-warn');
      if (cwBox) {
        const msg = SA.Rules.culturalClassWarn(ST.cat, ST.sec, cls);
        cwBox.innerHTML = msg ? `<div class="alert-box" style="margin:2px 0 6px;padding:6px 10px;font-size:12.5px">${msg}</div>` : '';
      }
    },

    syncEntryEv2() {
      const e1 = $('en-ev1'), e2 = $('en-ev2'), hint = $('en-ev2-hint');
      if (!e1 || !e2) return;
      const v1 = e1.value;
      const excl = SA.Rules.isExclusive(v1);
      const list = SA.Rules.eventsFor(ST.cat, ST.sec).concat(SA.Rules.eventsFor(ST.cat, '')).filter((e, i, arr) => arr.indexOf(e) === i && !SA.Rules.isExclusive(e) && e !== v1);
      e2.innerHTML = '<option value="">— ইভেন্ট ২ (ঐচ্ছিক) —</option>' + list.map(e => `<option value="${SA.esc(e)}">${SA.esc(e)}</option>`).join('');
      e2.disabled = !v1 || excl;
      if (e2.disabled) e2.value = '';
      if (hint) hint.textContent = excl ? 'যোগাসন বা জিমন্যাস্টিক্স নিলে দ্বিতীয় ইভেন্ট নেওয়া যাবে না।' : '';
    },

    async pickDraftFile(inp, kind) {
      const f = inp && inp.files && inp.files[0];
      if (!f) return;
      try {
        SA.toast(kind === 'photo' ? 'ছবি অটো-ক্রপ ও কমপ্রেস হচ্ছে...' : 'ডকুমেন্ট প্রস্তুত হচ্ছে...');
        const res = await SA.Media.compressImage(f, kind === 'photo' ? { passport: true, width: 300, height: 360, quality: 0.78 } : { passport: false, maxWidth: 960, quality: 0.76 });
        if (kind === 'photo') ST.draftPhoto = res;
        else ST.draftDoc = res;
        SA.Shell.render();
      } catch (_e) {
        SA.toast('ছবি পড়া যায়নি, আবার চেষ্টা করুন।');
      }
    },
    clearDraftFile(kind) {
      if (kind === 'photo') ST.draftPhoto = null;
      else ST.draftDoc = null;
      SA.Shell.render();
    },

    async saveNewAthlete(overrideUnitId) {
      const me = SA.Auth.getCurrentUnit();
      if (!me) return;
      const targetUnitId = overrideUnitId || me.id;
      const targetUnit = SA.Auth.getUnit(targetUnitId) || me;

      const name = ($('en-name') ? $('en-name').value : '').trim().toUpperCase();
      const name_bn = ($('en-bn') ? $('en-bn').value : '').trim() || SA.Bn.auto(name);
      const catObj = SA.Rules.getCategory(ST.cat);
      const isTeach = !!catObj.isTeach;
      const isCult = (catObj.maxEv || 2) < 2;
      const sec = catObj.noSec ? '' : ST.sec;
      const father = isTeach ? '' : ($('en-father') ? $('en-father').value : '').trim().toUpperCase();
      const dob = isTeach ? '' : ($('en-dob') ? $('en-dob').value : '');
      const cls = isTeach ? '' : ($('en-cls') ? $('en-cls').value : '').trim().toUpperCase();
      const pen = isTeach ? '' : ($('en-pen') ? $('en-pen').value : '').trim().toUpperCase();
      const mob = ($('en-mob') ? $('en-mob').value : '').trim();
      const ev1 = $('en-ev1') ? $('en-ev1').value : '';
      const ev2 = (isTeach || isCult || !$('en-ev2')) ? '' : $('en-ev2').value;
      const schInput = $('en-school') ? $('en-school').value.trim().toUpperCase() : '';

      if (!name || !ev1) return SA.modal('তথ্য অসম্পূর্ণ', '<p>অবশ্যই প্রতিযোগীর ইংরেজি নাম এবং ইভেন্ট ১ নির্বাচন করুন।</p>');
      if (needsSchoolField(targetUnit) && !schInput) return SA.modal('বিদ্যালয়ের নাম দিন', '<p>মূল বিদ্যালয়ের নাম আবশ্যক।</p>');
      if (SA.Rules.isExclusive(ev1) && ev2) return SA.modal('নিয়ম সতর্কতা', '<p>যোগাসন বা জিমন্যাস্টিক্স নিলে দ্বিতীয় ইভেন্ট নেওয়া যাবে না।</p>');
      if (ev2 && ev1 === ev2) return SA.modal('নিয়ম সতর্কতা', '<p>দুটি ইভেন্ট আলাদা হতে হবে।</p>');
      const cw = SA.Rules.culturalClassWarn(ST.cat, sec, cls);
      if (cw) return SA.modal('সাংস্কৃতিক শ্রেণি সতর্কতা', `<p>${cw}</p>`);

      const dup = SA.Rules.findDuplicate({ name, dob, pen });
      if (dup && !confirm(`সতর্কতা: "${dup.name}" নামে একই জন্মতারিখ বা PEN-এর একজন প্রতিযোগী ইতিমধ্যে তালিকায় আছে। তবুও কি যোগ করবেন?`)) return;

      const btn = $('en-save-btn');
      if (btn) { btn.disabled = true; btn.textContent = 'সেভ হচ্ছে...'; }

      const aid = SA.uid('ath');
      let photo_url = '', doc_url = '';
      if (ST.draftPhoto) {
        const rec = await SA.DB.uploadMedia(ST.draftPhoto.blob, {
          unitId: targetUnit.id, unitName: targetUnit.name, athleteId: aid,
          kind: 'photo', ext: ST.draftPhoto.ext, label: name
        });
        photo_url = rec.public_url;
      }
      if (ST.draftDoc) {
        const rec = await SA.DB.uploadMedia(ST.draftDoc.blob, {
          unitId: targetUnit.id, unitName: targetUnit.name, athleteId: aid,
          kind: 'doc', ext: ST.draftDoc.ext, label: name + '_doc'
        });
        doc_url = rec.public_url;
      }

      const row = {
        id: aid,
        event_id: SA.DB.state.eventId || 1,
        unit_id: targetUnit.id,
        name, name_bn, father, dob: dob || null, cls, pen, mob,
        cat: ST.cat, sec,
        events: [ev1].concat(ev2 ? [ev2] : []),
        chest: '',
        blind_code: '',
        origin: SA.Auth.buildOrigin(targetUnit.id, schInput),
        photo_url, doc_url,
        verified: false
      };

      await SA.DB.upsert('sa_athletes', row);
      await SA.DB.logAudit(SA.Auth.session, 'athlete_add', 'sa_athletes', aid, { name, cat: ST.cat, sec });
      if (schInput) ST.lastSchool = schInput;
      ST.draftPhoto = null;
      ST.draftDoc = null;
      ST.bnWords = [];
      ST.bnManual = false;
      const nextCount = (SA.DB.state.athletes || []).filter(a => String(a.unit_id) === String(targetUnit.id)).length + 1;
      SA.toast(`"${name}" যোগ হয়েছে ✔ — পরবর্তী (#${nextCount}) এন্ট্রির ফর্ম প্রস্তুত`);
      SA.Shell.render();
      setTimeout(() => {
        const nextInp = $('en-name');
        if (nextInp) {
          nextInp.value = '';
          nextInp.focus();
          try { nextInp.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_e) {}
        }
      }, 90);
    },

    /* ইউনিফায়েড এডিট মডালের ডায়নামিক সিঙ্ক */
    toggleEditCatPanel() {
      const p = $('ed-cat-panel');
      if (!p) return;
      p.style.display = p.style.display === 'none' ? 'block' : 'none';
    },

    syncEditModal(athleteId, initialEvents) {
      const a = (SA.DB.state.athletes || []).find(x => String(x.id) === String(athleteId));
      if (!a) return;
      const catEl = $('ed-cat'), secEl = $('ed-sec'), secWrap = $('ed-sec-wrap');
      const newCat = catEl ? catEl.value : a.cat;
      const validSecs = SA.Rules.secs(newCat);
      if (secEl) {
        const prevSec = secEl.value;
        secEl.innerHTML = validSecs.map(s => `<option value="${s}">${s ? SA.Rules.secLabel(a.cat, s) : 'প্রযোজ্য নয়'}</option>`).join('');
        secEl.value = validSecs.includes(prevSec) ? prevSec : validSecs[0];
      }
      const newCatObj = SA.Rules.getCategory(newCat);
      if (secWrap) secWrap.style.display = newCatObj.noSec ? 'none' : '';
      const newSec = newCatObj.noSec ? '' : (secEl ? secEl.value : validSecs[0]);
      const badgeEl = $('ed-cur-badge');
      const metaTxt = SA.Rules.secMetaText(newCat, newSec, true);
      if (badgeEl) badgeEl.textContent = SA.Rules.catLabel(newCat) + (newSec ? ' • ' + SA.Rules.secLabel(newCat, newSec) : '') + (metaTxt ? ' (' + metaTxt + ')' : '');

      const hideNonTeach = !!newCatObj.isTeach;
      ['ed-non-teach-left', 'ed-non-teach-right'].forEach(id => {
        const el = $(id); if (el) el.style.display = hideNonTeach ? 'none' : '';
      });

      // চেস্ট নম্বর সুরক্ষা বক্স: পুরনো চেস্ট থাকলে ও বিভাগ/উপ-বিভাগ বদলালে দেখাবে
      const cBox = $('ed-chest-box');
      if (cBox) {
        const changedGroup = (newCat !== a.cat) || (newSec !== (a.sec || ''));
        cBox.style.display = (a.chest && changedGroup) ? 'block' : 'none';
      }

      // ইভেন্ট ১ ও ২ নতুন বিভাগ/গ্রুপ অনুযায়ী রিফ্রেশ
      const evList = SA.Rules.eventsFor(newCat, newSec);
      const e1 = $('ed-ev1'), e2 = $('ed-ev2'), e2Wrap = $('ed-ev2-wrap');
      const wanted = Array.isArray(initialEvents) ? initialEvents : [e1 ? e1.value : '', e2 ? e2.value : ''];
      if (e1) {
        e1.innerHTML = '<option value="">— ইভেন্ট ১ বাছুন —</option>' + evList.map(e => `<option value="${SA.esc(e)}">${SA.esc(e)}</option>`).join('');
        if (wanted[0] && evList.includes(wanted[0])) e1.value = wanted[0];
      }
      if (e2Wrap) e2Wrap.style.display = (newCatObj.isTeach || (newCatObj.maxEv || 2) < 2) ? 'none' : '';
      this.syncEditEv2(wanted[1]);

      // লাইভ বয়স ও সাংস্কৃতিক শ্রেণি যাচাই
      const dob = $('ed-dob') ? $('ed-dob').value : '';
      const cls = $('ed-cls') ? $('ed-cls').value : '';
      const ageEl = $('ed-age-hint');
      if (ageEl) {
        const age = SA.Rules.checkAge(dob, newCat, newSec);
        ageEl.innerHTML = age ? `<div class="alert-box ${age.valid ? 'ok' : 'err'}" style="margin:2px 0 6px;padding:5px 8px;font-size:12px">${age.valid ? '✅' : '⚠️'} ${age.text}</div>` : '';
      }
      const cwEl = $('ed-cult-warn');
      if (cwEl) {
        const cw = SA.Rules.culturalClassWarn(newCat, newSec, cls);
        cwEl.innerHTML = cw ? `<div class="alert-box" style="margin:2px 0 6px;padding:5px 8px;font-size:12px">${cw}</div>` : '';
      }
    },

    syncEditEv2(preferredVal) {
      const catEl = $('ed-cat'), secEl = $('ed-sec'), e1 = $('ed-ev1'), e2 = $('ed-ev2');
      if (!e1 || !e2) return;
      const cat = catEl ? catEl.value : 'boys';
      const catObj = SA.Rules.getCategory(cat);
      const sec = catObj.noSec ? '' : (secEl ? secEl.value : 'A');
      const v1 = e1.value;
      const excl = SA.Rules.isExclusive(v1);
      const cur2 = preferredVal !== undefined ? preferredVal : e2.value;
      const list = SA.Rules.eventsFor(cat, sec).filter(e => !SA.Rules.isExclusive(e) && e !== v1);
      e2.innerHTML = '<option value="">— ইভেন্ট ২ (ঐচ্ছিক) —</option>' + list.map(e => `<option value="${SA.esc(e)}">${SA.esc(e)}</option>`).join('');
      e2.disabled = !v1 || excl || catObj.isTeach || (catObj.maxEv || 2) < 2;
      e2.value = (!e2.disabled && cur2 && list.includes(cur2)) ? cur2 : '';
    },

    async pickEditFile(inp, kind) {
      const f = inp && inp.files && inp.files[0];
      if (!f) return;
      const res = await SA.Media.compressImage(f, kind === 'photo' ? { passport: true, width: 300, height: 360, quality: 0.78 } : { passport: false, maxWidth: 960, quality: 0.76 });
      if (kind === 'photo') {
        ST.editPhoto = res; ST.editRemovePhoto = false;
        if ($('ed-photo-prev')) $('ed-photo-prev').innerHTML = `<img src="${res.previewUrl}">`;
      } else {
        ST.editDoc = res; ST.editRemoveDoc = false;
        if ($('ed-doc-prev')) $('ed-doc-prev').innerHTML = res.isPdf
          ? `<div class="ath-avatar-ph" style="width:64px;height:76px;font-size:13px;font-weight:800;color:var(--h);flex-direction:column">📄<span>PDF</span></div>`
          : `<img src="${res.previewUrl}">`;
      }
      SA.toast(`প্রস্তুত ✔ (~${res.sizeKB} KB)`);
    },

    markRemoveEditFile(kind) {
      if (kind === 'photo') {
        ST.editPhoto = null; ST.editRemovePhoto = true;
        if ($('ed-photo-prev')) $('ed-photo-prev').innerHTML = `<div class="ath-avatar-ph" style="width:64px;height:76px">✕</div>`;
      } else {
        ST.editDoc = null; ST.editRemoveDoc = true;
        if ($('ed-doc-prev')) $('ed-doc-prev').innerHTML = `<div class="ath-avatar-ph" style="width:64px;height:76px">✕</div>`;
      }
    },

    async commitEdit(athleteId) {
      const a = (SA.DB.state.athletes || []).find(x => String(x.id) === String(athleteId));
      if (!a) return;
      const newCat = $('ed-cat').value;
      const newCatObj = SA.Rules.getCategory(newCat);
      const newSec = newCatObj.noSec ? '' : $('ed-sec').value;
      const name = $('ed-name').value.trim().toUpperCase();
      const name_bn = $('ed-bn').value.trim() || SA.Bn.auto(name);
      const ev1 = $('ed-ev1').value;
      const ev2 = (newCatObj.isTeach || (newCatObj.maxEv || 2) < 2 || !$('ed-ev2') || $('ed-ev2').disabled) ? '' : $('ed-ev2').value;
      const cls = newCatObj.isTeach ? '' : $('ed-cls').value;

      if (!name || !ev1) return SA.toast('নাম ও ইভেন্ট ১ আবশ্যক!');
      const cw = SA.Rules.culturalClassWarn(newCat, newSec, cls);
      if (cw) return SA.toast(cw);

      const btn = $('ed-save-btn');
      if (btn) { btn.disabled = true; btn.textContent = 'সেভ হচ্ছে...'; }

      const oldSnap = { cat: a.cat, sec: a.sec, events: a.events, chest: a.chest, name: a.name };
      const groupChanged = (newCat !== a.cat) || (newSec !== (a.sec || ''));
      let newChest = a.chest || '';
      if (a.chest && groupChanged && $('ed-chest-action')) {
        const act = $('ed-chest-action').value;
        if (act === 'auto') newChest = nextFreeChestFor(newCat, newSec, ST.chestOpt);
        else if (act === 'clear') newChest = '';
      }

      const unit = SA.Auth.getUnit(a.unit_id) || SA.Auth.getCurrentUnit();
      let photo_url = ST.editRemovePhoto ? '' : (a.photo_url || '');
      let doc_url = ST.editRemoveDoc ? '' : (a.doc_url || '');

      if (ST.editPhoto) {
        const rec = await SA.DB.uploadMedia(ST.editPhoto.blob, {
          unitId: a.unit_id, unitName: (unit && unit.name) || 'unit', athleteId: a.id,
          kind: 'photo', ext: ST.editPhoto.ext, label: name
        });
        photo_url = rec.public_url;
      }
      if (ST.editDoc) {
        const rec = await SA.DB.uploadMedia(ST.editDoc.blob, {
          unitId: a.unit_id, unitName: (unit && unit.name) || 'unit', athleteId: a.id,
          kind: 'doc', ext: ST.editDoc.ext, label: name + '_doc'
        });
        doc_url = rec.public_url;
      }

      const schVal = newCat === 'teach' ? '' : ($('ed-school') ? $('ed-school').value.trim().toUpperCase() : '');
      const updated = Object.assign({}, a, {
        name,
        name_bn,
        cat: newCat,
        sec: newSec,
        chest: newChest,
        events: [ev1].concat(ev2 ? [ev2] : []),
        father: newCat === 'teach' ? '' : $('ed-father').value.trim().toUpperCase(),
        dob: newCat === 'teach' ? null : ($('ed-dob').value || null),
        cls,
        pen: newCat === 'teach' ? '' : $('ed-pen').value.trim().toUpperCase(),
        mob: $('ed-mob').value.trim(),
        origin: Object.assign({}, a.origin || {}, schVal ? { school: schVal } : {}),
        photo_url,
        doc_url
      });

      await SA.DB.upsert('sa_athletes', updated);
      await SA.DB.logAudit(SA.Auth.session, groupChanged ? 'athlete_cat_group_edit' : 'athlete_edit', 'sa_athletes', a.id, {
        before: oldSnap,
        after: { cat: newCat, sec: newSec, events: updated.events, chest: newChest, name }
      });

      $('md').style.display = 'none';
      SA.toast('সংশোধন সেভ হয়েছে ✔');
      SA.Shell.render();
    },

    async setVerified(athleteId, val) {
      const a = (SA.DB.state.athletes || []).find(x => String(x.id) === String(athleteId));
      if (!a) return;
      a.verified = !!val;
      a.verified_by = val ? (SA.Auth.session ? SA.Auth.session.name : 'admin') : '';
      a.verified_at = val ? new Date().toISOString() : null;
      await SA.DB.upsert('sa_athletes', a);
      await SA.DB.logAudit(SA.Auth.session, val ? 'athlete_verify' : 'athlete_unverify', 'sa_athletes', a.id, { name: a.name });
      $('md').style.display = 'none';
      SA.toast(val ? 'ভেরিফাইড মার্ক করা হয়েছে ✔' : 'ভেরিফিকেশন বাতিল করা হয়েছে');
      SA.Shell.render();
    },

    async softDeleteAthlete(athleteId) {
      const a = (SA.DB.state.athletes || []).find(x => String(x.id) === String(athleteId));
      if (!a) return;
      if (!confirm(`"${a.name}"-কে রিসাইকেল বিনে (৩০ দিন) পাঠাবেন?`)) return;
      await SA.DB.softDelete('sa_athletes', a.id);
      await SA.DB.logAudit(SA.Auth.session, 'athlete_trash', 'sa_athletes', a.id, { name: a.name });
      SA.toast('রিসাইকেল বিনে সরানো হয়েছে');
      SA.Shell.render();
    },

    cancelEntry() {
      const hasDirty = !!(
        ($('en-name') && $('en-name').value.trim()) ||
        ($('en-bn') && $('en-bn').value.trim()) ||
        ($('en-father') && $('en-father').value.trim()) ||
        ($('en-dob') && $('en-dob').value.trim()) ||
        ($('en-pen') && $('en-pen').value.trim()) ||
        ($('en-mob') && $('en-mob').value.trim()) ||
        ($('en-ev1') && $('en-ev1').value) ||
        ($('en-ev2') && $('en-ev2').value) ||
        ST.draftPhoto || ST.draftDoc
      );
      if (hasDirty && !confirm('ফর্মে না-সেভ করা তথ্য আছে। এন্ট্রি বাতিল করে ফিরে যেতে চান?')) return;
      ST.draftPhoto = null;
      ST.draftDoc = null;
      ST.bnManual = false;
      const md = $('md');
      if (md && md.style.display !== 'none' && $('qa-body')) {
        md.style.display = 'none';
        SA.toast('এন্ট্রি বাতিল করা হয়েছে');
        return;
      }
      ['en-name', 'en-bn', 'en-father', 'en-dob', 'en-cls', 'en-pen', 'en-ev1', 'en-ev2', 'en-mob'].forEach(id => {
        const el = $(id);
        if (el) el.value = '';
      });
      if (SA.Auth.isAdminSession()) {
        SA.Shell.setTab('ath');
      } else {
        SA.Shell.setTab('list');
      }
      SA.toast('এন্ট্রি ফর্ম থেকে ফিরে আসা হয়েছে');
    },

    openQuickAddModal() {
      SA.toast('অ্যাডমিন স্তরে ম্যানুয়াল এন্ট্রি ফর্ম বন্ধ আছে। বাল্ক এক্সেল আপলোড ব্যবহার করুন।');
    },

    async generateChests() {
      const me = SA.Auth.getCurrentUnit();
      if (!me) return;
      if (me.chest_locked) return SA.modal('চেস্ট লকড', '<p>চেস্ট নম্বর ফাইনালাইজ (লক) করা আছে। নতুন করে তৈরি করতে আগে লক খুলুন।</p>');
      if (!confirm('সকল প্রতিযোগীর চেস্ট নম্বর নতুন করে সাজানো হবে। এগোবেন?')) return;

      const scopeIds = SA.Auth.scopeUnitIds(me);
      const list = (SA.DB.state.athletes || [])
        .filter(a => scopeIds.includes(a.unit_id))
        .sort(cmpForChestGen);

      const cnt = {};
      for (const a of list) {
        const catObj = SA.Rules.getCategory(a.cat);
        let key, start, prefix;
        if (ST.chestOpt === 4) {
          const bk = intraChestBucket(a);
          key = bk.key; start = bk.base; prefix = bk.prefix;
        } else {
          key = ST.chestOpt === 1 ? a.cat : `${a.cat}|${a.sec || ''}`;
          start = chestBaseFor(a.cat, a.sec, ST.chestOpt);
          prefix = catObj.isTeach ? 'T' : '';
        }
        cnt[key] = cnt[key] || 0;
        const num = start + cnt[key]++;
        a.chest = prefix + num;
        await SA.DB.upsert('sa_athletes', a);
      }
      saveNewChestIds([]);
      await SA.DB.logAudit(SA.Auth.session, 'chest_generate', 'sa_units', me.id, { count: list.length, option: ST.chestOpt });
      SA.toast(`${list.length}টি চেস্ট নম্বর নতুন করে তৈরি হয়েছে ✔`);
      SA.Shell.render();
    },

    async generateNewChests() {
      const me = SA.Auth.getCurrentUnit();
      if (!me) return;
      const scopeIds = SA.Auth.scopeUnitIds(me);
      const scoped = (SA.DB.state.athletes || []).filter(a => scopeIds.includes(a.unit_id));
      const missing = scoped
        .filter(a => !a.chest || !String(a.chest).trim())
        .sort(cmpForChestGen);

      if (!missing.length) {
        return SA.toast('নতুন কোনো প্রতিযোগীর চেস্ট নম্বর বাকি নেই ✔');
      }
      if (!confirm(`পুরনো চেস্ট নম্বরগুলো অপরিবর্তিত রেখে শুধুমাত্র ${missing.length} জন নতুন প্রতিযোগীকে পরবর্তী চেস্ট নম্বর দেওয়া হবে। এগোবেন?`)) return;

      const used = new Set((SA.DB.state.athletes || []).map(a => String(a.chest || '').trim().toUpperCase()).filter(Boolean));
      const maxByKey = {};
      scoped.forEach(a => {
        if (!a.chest || !String(a.chest).trim()) return;
        const key = ST.chestOpt === 4 ? intraChestBucket(a).key : (ST.chestOpt === 1 ? a.cat : `${a.cat}|${a.sec || ''}`);
        const n = parseInt(String(a.chest).replace(/\D/g, ''), 10);
        if (!isNaN(n)) maxByKey[key] = Math.max(maxByKey[key] || 0, n);
      });

      const newlyAllottedIds = [];
      for (const a of missing) {
        const catObj = SA.Rules.getCategory(a.cat);
        let key, base, prefix;
        if (ST.chestOpt === 4) {
          const bk = intraChestBucket(a);
          key = bk.key; base = bk.base; prefix = bk.prefix;
        } else {
          key = ST.chestOpt === 1 ? a.cat : `${a.cat}|${a.sec || ''}`;
          base = chestBaseFor(a.cat, a.sec, ST.chestOpt);
          prefix = catObj.isTeach ? 'T' : '';
        }
        let nextNum = maxByKey[key] ? (maxByKey[key] + 1) : base;
        let code = prefix + nextNum;
        while (used.has(code.toUpperCase())) {
          nextNum++;
          code = prefix + nextNum;
        }
        used.add(code.toUpperCase());
        maxByKey[key] = nextNum;
        a.chest = code;
        newlyAllottedIds.push(String(a.id));
        await SA.DB.upsert('sa_athletes', a);
      }

      saveNewChestIds(newlyAllottedIds);
      await SA.DB.logAudit(SA.Auth.session, 'chest_generate_new', 'sa_units', me.id, { count: newlyAllottedIds.length, option: ST.chestOpt });
      SA.toast(`${newlyAllottedIds.length} জন নতুন প্রতিযোগীর চেস্ট নম্বর অ্যালট হয়েছে ✔`);
      SA.Shell.render();
    },

    async toggleChestLock() {
      const me = SA.Auth.getCurrentUnit();
      if (!me) return;
      me.chest_locked = !me.chest_locked;
      await SA.DB.upsert('sa_units', me);
      await SA.DB.logAudit(SA.Auth.session, me.chest_locked ? 'chest_lock' : 'chest_unlock', 'sa_units', me.id, {});
      SA.toast(me.chest_locked ? 'চেস্ট নম্বর ফাইনালাইজড 🔒' : 'চেস্ট লক খোলা হয়েছে 🔓');
      SA.Shell.render();
    },

    async finalSubmit() {
      const me = SA.Auth.getCurrentUnit();
      if (!me) return;
      if (!confirm('ফাইনাল সাবমিট করলে আপনি আর পরিবর্তন করতে পারবেন না (শুধু অ্যাডমিন সংশোধন বা আনলক করতে পারবেন)। নিশ্চিত?')) return;
      me.locked = true;
      me.locked_at = new Date().toISOString();
      await SA.DB.upsert('sa_units', me);
      await SA.DB.logAudit(SA.Auth.session, 'unit_final_submit', 'sa_units', me.id, { name: me.name });
      SA.toast('ফাইনাল সাবমিট সম্পন্ন ✔');
      SA.Shell.render();
    },

    async addEscort(isAdminView) {
      const me = SA.Auth.getCurrentUnit();
      if (!me) return;
      const myEsc = (SA.DB.state.escorts || []).filter(e => String(e.unit_id) === String(me.id));
      if (!isAdminView && myEsc.length >= 2) return SA.modal('সীমা পূর্ণ', '<p>প্রতি এককে সর্বোচ্চ ২ জন এসকর্ট যোগ করা যাবে।</p>');
      const name = ($('esc-name') ? $('esc-name').value : '').trim().toUpperCase();
      const mob = SA.Bn.digits($('esc-mob') ? $('esc-mob').value : '').replace(/\D/g, '');
      const childUnit = $('esc-unit') ? $('esc-unit').value.trim().toUpperCase() : '';
      if (!name || mob.length < 10) return SA.toast('সঠিক নাম ও ১০ ডিজিটের মোবাইল দিন');
      const rec = {
        id: SA.uid('esc'),
        event_id: SA.DB.state.eventId || 1,
        unit_id: me.id,
        child_unit_name: childUnit,
        name,
        mob
      };
      await SA.DB.upsert('sa_escorts', rec);
      SA.toast('এসকর্ট যোগ হয়েছে ✔');
      SA.Shell.render();
    },

    async deleteEscort(id) {
      if (!confirm('এসকর্ট মুছবেন?')) return;
      await SA.DB.softDelete('sa_escorts', id);
      SA.toast('এসকর্ট রিসাইকেল বিনে সরানো হয়েছে');
      SA.Shell.render();
    },

    /* এক্সেল টেমপ্লেট ডাউনলোড ও বাল্ক ইমপোর্ট (DD-MM-YYYY সাপোর্টসহ) */
    async downloadTemplate(mode, opts) {
      opts = opts || {};
      const me = SA.Auth.getCurrentUnit();
      const ev = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || {};
      const evMode = String(ev.mode || 'gp').toLowerCase();
      const isIntra = evMode === 'intra';
      const isAdmin = !!opts.admin || (SA.Auth && SA.Auth.isAdminSession && SA.Auth.isAdminSession());
      const scopeIds = (me && SA.Auth && SA.Auth.scopeUnitIds) ? SA.Auth.scopeUnitIds(me) : (me ? [me.id] : []);
      const scopeUnits = (SA.DB.state.units || []).filter(u => scopeIds.includes(u.id) && u.role !== 'owner');
      const targetUnitId = opts.unitId || (!isAdmin && me ? me.id : '');
      const targetUnit = targetUnitId ? scopeUnits.find(u => String(u.id) === String(targetUnitId)) || me : null;

      // স্তরভিত্তিক অরিজিন কলাম নির্ধারণ
      let originCols = [];
      if (isIntra) originCols = [];
      else if (evMode === 'district') originCols = ['Sub-Division', 'Circle', 'School'];
      else if (evMode === 'subdiv') originCols = ['Circle', 'School'];
      else if (evMode === 'circle') originCols = ['GP', 'School'];
      else originCols = ['School']; // gp / inter / default

      // কলামের ক্রম: Unit, Name, NameBn, Father, DOB, Class, PEN, Category(বিভাগ), Group(উপবিভাগ), Event1, Event2, Mobile, [Origin...]
      const headers = ['Unit', 'Name', 'NameBn', 'Father', 'DOB(DD-MM-YYYY)', 'Class', 'PEN', 'Category', 'Group', 'Event1', 'Event2', 'Mobile'].concat(originCols);
      const rows = [headers];

      const unitListNames = targetUnit && targetUnit.name
        ? [targetUnit.name]
        : scopeUnits.map(u => u.name).filter(Boolean);

      const classOptions = isIntra
        ? ['L.K.G', 'U.K.G', 'PP', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
        : ['PP', 'I', 'II', 'III', 'IV', 'V'];

      // সক্রিয় ইভেন্টের অ্যাডমিন/সুপার অ্যাডমিন সেটিং অনুযায়ী ডায়নামিক বিভাগ, উপবিভাগ ও ইভেন্ট ম্যাপ তৈরি
      const cats = (SA.Rules && SA.Rules.getCategories && SA.Rules.getCategories()) || [];
      const enCatName = (id, fallback) => ({
        boys: 'Boys',
        girls: 'Girls',
        cult: 'Cultural',
        teach: 'Teacher',
        common_girls: 'Common Girls',
        marathon: 'Marathon',
        teachers: 'Teachers'
      }[String(id || '').toLowerCase()] || String(fallback || id || '').trim());

      const catEntries = cats.map((c, idx) => {
        const label = toEnCatName(c.id, c.label || c.id);
        const rawSecs = (SA.Rules && SA.Rules.getSections && SA.Rules.getSections(c.id)) || [];
        const secs = rawSecs.filter(s => s && s.id).map(s => ({
          id: s.id,
          label: toEnSecName(c.id, s.id)
        }));
        return { id: c.id, label, idx, secs };
      }).filter(c => c.label);

      if (mode === 'filled' && me) {
        const list = (SA.DB.state.athletes || []).filter(a => {
          if (targetUnitId) return String(a.unit_id) === String(targetUnitId);
          return scopeIds.includes(a.unit_id);
        });
        list.forEach(a => {
          const uObj = SA.Auth.getUnit(a.unit_id);
          const orig = a.origin || {};
          const catObj = catEntries.find(c => c.id === a.cat);
          const catDisp = catObj ? catObj.label : (a.cat || '');
          const secObj = catObj && catObj.secs.find(s => s.id === a.sec);
          const secDisp = secObj ? secObj.label : (a.sec || '');
          const origVals = originCols.map(col => {
            if (col === 'Sub-Division') return orig.subdiv || '';
            if (col === 'Circle') return orig.circle || '';
            if (col === 'GP') return orig.gp || '';
            if (col === 'School') return orig.school || '';
            return '';
          });
          rows.push([
            (uObj && uObj.name) || '', a.name || '', a.name_bn || '', a.father || '',
            SA.Bn.fmtDob(a.dob), a.cls || '', a.pen || '',
            catDisp, secDisp, toEnEventName((a.events || [])[0] || ''), toEnEventName((a.events || [])[1] || ''), a.mob || ''
          ].concat(origVals));
        });
      }

      const fileBase = `sports-arena-${evMode}-${mode}`;

      // ExcelJS দিয়ে সরাসরি রেঞ্জ রেফারেন্স (INDIRECT ছাড়া) ড্রপডাউনসহ .xlsx তৈরি
      if (typeof global.ExcelJS !== 'undefined') {
        try {
          const wb = new global.ExcelJS.Workbook();
          const ws = wb.addWorksheet('Entry');
          const listWs = wb.addWorksheet('DropdownLists');
          listWs.state = 'hidden';

          rows.forEach(r => ws.addRow(r));
          const hRow = ws.getRow(1);
          hRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
          hRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4C1D95' } };
          headers.forEach((h, idx) => { ws.getColumn(idx + 1).width = Math.max(15, h.length + 5); });

          // সক্রিয় ইভেন্টের সেটিং অনুযায়ী সব বিভাগ, উপবিভাগ ও ইভেন্টের ইউনিক তালিকা তৈরি
          const catLabels = [];
          const secLabelSet = new Set();
          const evNameSet = new Set();

          catEntries.forEach(c => {
            if (c.label && !catLabels.includes(c.label)) catLabels.push(c.label);
            const secPairs = c.secs.length ? c.secs : [{ id: '', label: '' }];
            secPairs.forEach(sp => {
              if (sp.label) secLabelSet.add(sp.label);
              const evs = ((SA.Rules && SA.Rules.eventsFor && SA.Rules.eventsFor(c.id, sp.id)) || [])
                .concat(sp.id ? ((SA.Rules && SA.Rules.eventsFor && SA.Rules.eventsFor(c.id, '')) || []) : []);
              evs.forEach(en => {
                const clean = toEnEventName(en);
                if (clean) evNameSet.add(clean);
              });
            });
          });

          // ব্যাকআপ হিসেবে SA.Rules.allEvents() থেকেও কোনো ইভেন্ট বাকি থাকলে যোগ করা
          ((SA.Rules && SA.Rules.allEvents && SA.Rules.allEvents()) || []).forEach(item => {
            if (item && item[2]) {
              const clean = toEnEventName(item[2]);
              if (clean) evNameSet.add(clean);
            }
          });

          const secLabels = Array.from(secLabelSet);
          const evNames = Array.from(evNameSet);

          // DropdownLists শিটে প্রতিটি তালিকা আলাদা কলামে বসানো
          // Col A: Unit, Col B: Class, Col C: Category, Col D: Group, Col E: Events
          unitListNames.forEach((u, i) => { listWs.getCell(i + 1, 1).value = String(u); });
          classOptions.forEach((c, i) => { listWs.getCell(i + 1, 2).value = String(c); });
          catLabels.forEach((c, i) => { listWs.getCell(i + 1, 3).value = String(c); });
          secLabels.forEach((s, i) => { listWs.getCell(i + 1, 4).value = String(s); });
          evNames.forEach((e, i) => { listWs.getCell(i + 1, 5).value = String(e); });

          const unitFormula = unitListNames.length ? `=DropdownLists!$A$1:$A$${unitListNames.length}` : '';
          const classFormula = classOptions.length ? `=DropdownLists!$B$1:$B$${classOptions.length}` : '';
          const catFormula = catLabels.length ? `=DropdownLists!$C$1:$C$${catLabels.length}` : '';
          const secFormula = secLabels.length ? `=DropdownLists!$D$1:$D$${secLabels.length}` : '';
          const evFormula = evNames.length ? `=DropdownLists!$E$1:$E$${evNames.length}` : '';

          const maxRow = Math.max(200, rows.length + 50);
          for (let r = 2; r <= maxRow; r++) {
            if (unitFormula) {
              ws.getCell(r, 1).dataValidation = {
                type: 'list', allowBlank: true, formulae: [unitFormula],
                showInputMessage: true, promptTitle: 'ইউনিট', prompt: 'ড্রপডাউন থেকে ইউনিট বাছুন', showErrorMessage: false
              };
            }
            if (classFormula) {
              ws.getCell(r, 6).dataValidation = {
                type: 'list', allowBlank: true, formulae: [classFormula],
                showInputMessage: true, promptTitle: 'শ্রেণি', prompt: 'শ্রেণি নির্বাচন করুন', showErrorMessage: false
              };
            }
            if (catFormula) {
              ws.getCell(r, 8).dataValidation = {
                type: 'list', allowBlank: true, formulae: [catFormula],
                showInputMessage: true, promptTitle: 'বিভাগ', prompt: 'বিভাগ নির্বাচন করুন', showErrorMessage: false
              };
            }
            if (secFormula) {
              ws.getCell(r, 9).dataValidation = {
                type: 'list', allowBlank: true, formulae: [secFormula],
                showInputMessage: true, promptTitle: 'উপবিভাগ / গ্রুপ', prompt: 'উপবিভাগ / গ্রুপ বাছুন', showErrorMessage: false
              };
            }
            if (evFormula) {
              ws.getCell(r, 10).dataValidation = {
                type: 'list', allowBlank: true, formulae: [evFormula],
                showInputMessage: true, promptTitle: 'ইভেন্ট ১', prompt: 'প্রতিযোগিতার নাম নির্বাচন করুন', showErrorMessage: false
              };
              ws.getCell(r, 11).dataValidation = {
                type: 'list', allowBlank: true, formulae: [evFormula],
                showInputMessage: true, promptTitle: 'ইভেন্ট ২', prompt: 'দ্বিতীয় ইভেন্ট নির্বাচন করুন (ঐচ্ছিক)', showErrorMessage: false
              };
            }
          }

          const buf = await wb.xlsx.writeBuffer();
          const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `${fileBase}.xlsx`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 5000);
          return;
        } catch (err) {
          console.warn('ExcelJS fallback to XLSX:', err);
        }
      }

      if (typeof global.XLSX !== 'undefined') {
        const wb = global.XLSX.utils.book_new();
        const ws = global.XLSX.utils.aoa_to_sheet(rows);
        global.XLSX.utils.book_append_sheet(wb, ws, 'Entry');
        global.XLSX.writeFile(wb, `${fileBase}.xlsx`);
      } else {
        const csv = rows.map(r => r.map(v => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${fileBase}.csv`;
        a.click();
      }
    },

    async importExcel(inp, opts) {
      opts = opts || {};
      const f = inp && inp.files && inp.files[0];
      const me = SA.Auth.getCurrentUnit();
      if (!f || !me) return;
      let rawRows = [];
      if (typeof global.XLSX !== 'undefined' && !f.name.endsWith('.csv')) {
        const buf = await f.arrayBuffer();
        const wb = global.XLSX.read(buf);
        const ws = wb.Sheets.Entry || wb.Sheets[wb.SheetNames[0]];
        rawRows = global.XLSX.utils.sheet_to_json(ws, { header: 1 });
      } else {
        const txt = await f.text();
        rawRows = txt.split(/\r?\n/).filter(Boolean).map(line => line.split(',').map(c => c.replace(/^"|"$/g, '').trim()));
      }
      if (!rawRows.length) return;

      const hdr = (rawRows[0] || []).map(h => String(h || '').trim().toLowerCase());
      const hasUnitCol = hdr[0] === 'unit' || hdr.includes('unit');
      const findCol = names => {
        for (let n of names) {
          const idx = hdr.findIndex(h => h === n || h.startsWith(n));
          if (idx !== -1) return idx;
        }
        return -1;
      };
      const colUnit = hasUnitCol ? findCol(['unit']) : -1;
      const colName = findCol(['name']);
      const colNameBn = findCol(['namebn', 'name_bn']);
      const colFather = findCol(['father']);
      const colDob = findCol(['dob']);
      const colCls = findCol(['class', 'cls']);
      const colPen = findCol(['pen']);
      const colCat = findCol(['category', 'cat']);
      const colGrp = findCol(['group', 'sec']);
      const colEv1 = findCol(['event1', 'ev1']);
      const colEv2 = findCol(['event2', 'ev2']);
      const colMob = findCol(['mobile', 'mob']);
      const colSch = findCol(['school']);
      const colGp = findCol(['gp']);
      const colCircle = findCol(['circle']);
      const colSubdiv = findCol(['sub-division', 'subdiv']);

      const scopeIds = (SA.Auth && SA.Auth.scopeUnitIds) ? SA.Auth.scopeUnitIds(me) : [me.id];
      const scopeUnits = (SA.DB.state.units || []).filter(u => scopeIds.includes(u.id) && u.role !== 'owner');
      const defaultUnitId = opts.unitId || (me.role !== 'owner' ? me.id : (scopeUnits[0] ? scopeUnits[0].id : me.id));

      const cats = (SA.Rules && SA.Rules.getCategories && SA.Rules.getCategories()) || [];
      const validCats = new Set(cats.map(c => c.id));
      const cleanStr = v => String(v || '').normalize('NFC')
        .replace(/\u09DC/g, '\u09A1\u09BC')
        .replace(/\u09DD/g, '\u09A2\u09BC')
        .replace(/\u09DF/g, '\u09AF\u09BC')
        .replace(/[\u200B-\u200D\uFEFF]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      const toAsciiDigits = v => String(v || '').replace(/[০-৯]/g, d => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
      const looseKey = v => toAsciiDigits(cleanStr(v)).toLowerCase().replace(/বিভাগ/g, '').replace(/[\s\-_.&+]+/g, '');
      const normCat = v => {
        const raw = cleanStr(v);
        const low = raw.toLowerCase();
        if (validCats.has(low)) return low;
        if (/^(boys?|male|m|বালক|ছেলে)$/.test(low) && validCats.has('boys')) return 'boys';
        if (/^(girls?|female|f|বালিকা|মেয়ে|মেয়ে)$/.test(low) && validCats.has('girls')) return 'girls';
        if (/^(cult|cultural|সাংস্কৃতিক)$/.test(low) && validCats.has('cult')) return 'cult';
        if (/^(teach|teachers?|শিক্ষক|শিক্ষিকা|শিক্ষক-শিক্ষিকা)$/.test(low)) {
          if (validCats.has('teach')) return 'teach';
          if (validCats.has('teachers')) return 'teachers';
        }
        if (/^(common\s*girls?|কমন\s*গার্লস?)$/.test(low) && validCats.has('common_girls')) return 'common_girls';
        if (/^(marathon|ম্যারাথন.*)$/.test(low) && validCats.has('marathon')) return 'marathon';
        const found = cats.find(c => cleanStr(c.label || '').toLowerCase() === low || looseKey(c.label || '') === looseKey(raw));
        return found ? found.id : low;
      };
      const normSec = (catId, v, clsHint) => {
        const raw = cleanStr(v);
        const secs = (SA.Rules && SA.Rules.getSections && SA.Rules.getSections(catId)) || [];
        if (!raw || raw === '—' || raw === '-') {
          if (clsHint && secs.length) {
            const cKey = looseKey(clsHint);
            const byCls = secs.find(s => Array.isArray(s.classes) && s.classes.some(cl => looseKey(cl) === cKey));
            if (byCls) return byCls.id;
          }
          return '';
        }
        const low = raw.toLowerCase();
        const lKey = looseKey(raw);
        const byId = secs.find(s => cleanStr(s.id || '').toLowerCase() === low);
        if (byId) return byId.id;
        const byLabel = secs.find(s => {
          const l1 = cleanStr((SA.Rules && SA.Rules.secLabel && SA.Rules.secLabel(catId, s.id, false)) || '').toLowerCase();
          const l2 = cleanStr((SA.Rules && SA.Rules.secLabel && SA.Rules.secLabel(catId, s.id, true)) || '').toLowerCase();
          const l3 = cleanStr(s.label || '').toLowerCase();
          return l1 === low || l2 === low || l3 === low || looseKey(l1) === lKey || looseKey(l3) === lKey;
        });
        if (byLabel) return byLabel.id;
        // Fallback: match by Class column if Group label has typo (e.g., STD-V & VII vs STD-V & VI)
        if (clsHint && secs.length) {
          const cKey = looseKey(clsHint);
          const byCls = secs.find(s => Array.isArray(s.classes) && s.classes.some(cl => looseKey(cl) === cKey));
          if (byCls) return byCls.id;
        }
        // Fallback: match same-position section from boys if girls sections mirror boys
        if (catId === 'girls' && secs.length) {
          const bSecs = (SA.Rules && SA.Rules.getSections && SA.Rules.getSections('boys')) || [];
          const bHitIdx = bSecs.findIndex(s => {
            const l1 = cleanStr((SA.Rules && SA.Rules.secLabel && SA.Rules.secLabel('boys', s.id, false)) || '').toLowerCase();
            const l3 = cleanStr(s.label || '').toLowerCase();
            return l1 === low || l3 === low || looseKey(l1) === lKey || looseKey(l3) === lKey;
          });
          if (bHitIdx >= 0 && secs[bHitIdx]) return secs[bHitIdx].id;
        }
        return raw.toUpperCase();
      };

      const rows = rawRows.slice(1);
      let ok = 0, dupSkip = 0, bad = [];
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i] || [];
        const get = idx => (idx >= 0 && r[idx] != null) ? String(r[idx]).trim() : '';
        const name = get(colName >= 0 ? colName : (hasUnitCol ? 1 : 0)).toUpperCase();
        const name_bn = get(colNameBn >= 0 ? colNameBn : (hasUnitCol ? 2 : 1)) || SA.Bn.auto(name);
        const father = get(colFather >= 0 ? colFather : (hasUnitCol ? 3 : 2)).toUpperCase();
        const dobRaw = r[colDob >= 0 ? colDob : (hasUnitCol ? 4 : 3)];
        const dob = SA.Bn.parseDobToIso(dobRaw);
        const cls = get(colCls >= 0 ? colCls : (hasUnitCol ? 5 : 4)).toUpperCase();
        const pen = get(colPen >= 0 ? colPen : (hasUnitCol ? 6 : 5)).toUpperCase();
        const cat = normCat(get(colCat >= 0 ? colCat : (hasUnitCol ? 7 : 6)));
        const secRaw = get(colGrp >= 0 ? colGrp : (hasUnitCol ? 8 : 7));
        const catObj = SA.Rules && SA.Rules.getCategory && SA.Rules.getCategory(cat);
        const sec = (catObj && catObj.noSec) ? '' : normSec(cat, secRaw, cls);
        const ev1 = get(colEv1 >= 0 ? colEv1 : (hasUnitCol ? 9 : 8));
        const ev2 = (cat === 'teach' || cat === 'cult') ? '' : get(colEv2 >= 0 ? colEv2 : (hasUnitCol ? 10 : 9));
        const mob = get(colMob >= 0 ? colMob : (hasUnitCol ? 11 : 10));
        const sch = get(colSch).toUpperCase();
        const gpVal = get(colGp).toUpperCase();
        const cirVal = get(colCircle).toUpperCase();
        const subVal = get(colSubdiv).toUpperCase();

        if (!name && !ev1) continue;

        let targetUid = defaultUnitId;
        const unitNameCell = get(colUnit);
        if (unitNameCell) {
          const matchedU = scopeUnits.find(u =>
            String(u.name || '').trim().toLowerCase() === unitNameCell.toLowerCase() ||
            String(u.id || '').trim().toLowerCase() === unitNameCell.toLowerCase()
          );
          if (matchedU) targetUid = matchedU.id;
        }

        const secEvs = SA.Rules.eventsFor(cat, sec).concat(SA.Rules.eventsFor(cat, ''));
        const allCatEvs = [];
        ((SA.Rules && SA.Rules.getSections && SA.Rules.getSections(cat)) || []).forEach(sObj => {
          (SA.Rules.eventsFor(cat, sObj.id) || []).forEach(evItem => {
            if (evItem && !allCatEvs.includes(evItem)) allCatEvs.push(evItem);
          });
        });
        const allGlobalEvs = ((SA.Rules && SA.Rules.allEvents && SA.Rules.allEvents()) || []).map(x => x && x[2]).filter(Boolean);
        const pools = [secEvs, allCatEvs, allGlobalEvs];
        const resolveAllowedEv = rawEv => {
          const cEv = cleanStr(rawEv);
          if (!cEv) return '';
          const lowEv = cEv.toLowerCase();
          const lKey = looseKey(cEv);
          for (const pool of pools) {
            const hit = pool.find(ae => {
              const cAe = cleanStr(ae);
              const enAe = cleanStr(toEnEventName(ae));
              return cAe.toLowerCase() === lowEv || looseKey(cAe) === lKey || enAe.toLowerCase() === lowEv || looseKey(enAe) === lKey;
            });
            if (hit) return hit;
          }
          // If valid non-empty event string in Excel, keep cleaned text rather than dropping the athlete
          return cEv;
        };
        const matchedEv1 = resolveAllowedEv(ev1);
        const matchedEv2 = resolveAllowedEv(ev2);
        if (!name || !validCats.has(cat) || !matchedEv1) { bad.push(i + 2); continue; }
        if (SA.Rules.findDuplicate({ name, dob, pen })) { dupSkip++; continue; }

        const origin = SA.Auth.buildOrigin(targetUid, sch) || {};
        if (gpVal) origin.gp = gpVal;
        if (cirVal) origin.circle = cirVal;
        if (subVal) origin.subdiv = subVal;

        await SA.DB.upsert('sa_athletes', {
          id: SA.uid('ath'),
          event_id: SA.DB.state.eventId || 1,
          unit_id: targetUid,
          name, name_bn, father, dob: dob || null, cls, pen, mob, cat, sec,
          events: [matchedEv1].concat(matchedEv2 && !SA.Rules.isExclusive(matchedEv1) ? [matchedEv2] : []),
          chest: '', blind_code: '',
          origin,
          photo_url: '', doc_url: '', verified: false
        });
        ok++;
      }
      inp.value = '';
      SA.modal('এক্সেল ইমপোর্ট সম্পন্ন', `<p>✅ নতুন যোগ: <b>${ok}টি</b><br>🔁 ডুপ্লিকেট বাদ: <b>${dupSkip}টি</b>${bad.length ? `<br>⚠️ ভুল সারি: ${bad.join(', ')}` : ''}</p>`);
      SA.Shell.render();
    }
  };
})(window);


  // Inline focus-safe guard for chest number inputs during typing
  (function(){
    if (typeof document === 'undefined') return;
    let typingTimer = null;
    let lastFocusedId = null;
    let lastSel = null;
    document.addEventListener('input', function(e){
      const el = e.target;
      if (!el || !el.matches) return;
      if (el.matches('input[id*="chest"], input[name*="chest"], input[data-chest-input]')) {
        lastFocusedId = el.id || null;
        try { lastSel = [el.selectionStart, el.selectionEnd]; } catch(_){}
        if (typingTimer) clearTimeout(typingTimer);
        el.dataset.saTyping = '1';
        typingTimer = setTimeout(function(){
          delete el.dataset.saTyping;
        }, 400);
      }
    }, true);
    document.addEventListener('focusin', function(e){
      const el = e.target;
      if (el && el.matches && el.matches('input[id*="chest"], input[name*="chest"], input[data-chest-input]')) {
        lastFocusedId = el.id || null;
      }
    }, true);
  })();


if (typeof window !== 'undefined' && window.SA && SA.EVENTS && typeof SA.EVENTS.getIntraFlatEventNames === 'function') {
  SA.EVENTS.resolveEntryEventOptions = function (ev, fallbackList) {
    if (ev && ev.mode === 'intra') {
      const names = SA.EVENTS.getIntraFlatEventNames();
      if (Array.isArray(names) && names.length) return names;
    }
    return Array.isArray(fallbackList) ? fallbackList : [];
  };
}

SA.EVENTS.getEntryEventList = function(ev, fb){ return (SA.EVENTS.resolveEntryEventOptions ? SA.EVENTS.resolveEntryEventOptions(ev, fb) : (fb || [])); };


if (typeof window !== 'undefined' && window.SA) {
  SA.EntryGenderTabs = (function () {
    const GROUPS = [
      { id: 'boys', label: 'বালক', cat: 'boys' },
      { id: 'girls', label: 'বালিকা', cat: 'girls' },
      { id: 'cultural', label: 'সাংস্কৃতিক', cat: 'cultural' },
      { id: 'teachers', label: 'শিক্ষক', cat: 'teachers' }
    ];
    function syncStateFromTab(groupId, st) {
      const found = GROUPS.find(g => g.id === groupId) || GROUPS[0];
      if (st && typeof st === 'object') {
        st.cat = found.cat;
        if (found.cat === 'teachers' || found.cat === 'cultural') {
          st.sec = '';
        } else if (!st.sec) {
          st.sec = 'A';
        }
      }
      return found;
    }
    function refreshDropdowns(ev, st) {
      try {
        if (typeof window.SA.Rules === 'object' && typeof window.SA.EVENTS === 'object') {
          const e1 = document.getElementById('en-ev1');
          const e2 = document.getElementById('en-ev2');
          if (e1 && st) {
            const rawList = (typeof SA.EVENTS.resolveEntryEventOptions === 'function')
              ? SA.EVENTS.resolveEntryEventOptions(ev, SA.Rules.eventsFor(st.cat || 'boys', st.sec || ''))
              : SA.Rules.eventsFor(st.cat || 'boys', st.sec || '');
            if (Array.isArray(rawList) && rawList.length) {
              const cur1 = e1.value;
              e1.innerHTML = '<option value="">— ইভেন্ট ১ —</option>' + rawList.map(e => `<option value="${SA.esc(e)}">${SA.esc(e)}</option>`).join('');
              if (rawList.includes(cur1)) e1.value = cur1;
              if (e2) {
                const excl = SA.Rules.isExclusive ? SA.Rules.isExclusive(e1.value) : false;
                e2.disabled = !!excl;
                const list2 = rawList.filter(e => (!SA.Rules.isExclusive || !SA.Rules.isExclusive(e)) && e !== e1.value);
                e2.innerHTML = '<option value="">— ইভেন্ট ২ (ঐচ্ছিক) —</option>' + list2.map(e => `<option value="${SA.esc(e)}">${SA.esc(e)}</option>`).join('');
              }
            }
          }
        }
      } catch (_e) {}
    }
    function renderBar(containerId, st, ev, onChange) {
      const host = document.getElementById(containerId);
      if (!host) return;
      const curCat = (st && st.cat) || 'boys';
      host.innerHTML = '<div class="sa-gender-tabs" role="tablist" style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0;">' +
        GROUPS.map(g => {
          const active = g.cat === curCat;
          return `<button type="button" role="tab" aria-selected="${active}" data-gender-tab="${g.id}" class="btn ${active ? 'btn-pri' : 'btn-ghost'}" style="padding:6px 12px;font-weight:700;">${g.label}</button>`;
        }).join('') +
      '</div>';
      host.querySelectorAll('[data-gender-tab]').forEach(btn => {
        btn.addEventListener('click', function () {
          const gid = btn.getAttribute('data-gender-tab');
          const picked = syncStateFromTab(gid, st);
          refreshDropdowns(ev, st);
          renderBar(containerId, st, ev, onChange);
          if (typeof onChange === 'function') onChange(picked, st);
        });
      });
    }
    return { GROUPS, syncStateFromTab, refreshDropdowns, renderBar };
  })();
}


(function saAutoMountGenderTabs() {
  if (typeof document === 'undefined') return;
  function tryMount() {
    if (!window.SA || !window.SA.EntryGenderTabs) return;
    const host = document.getElementById('sa-entry-gender-tabs') || document.querySelector('[data-sa-entry-tabs]');
    if (host && !host.dataset.saMounted) {
      host.dataset.saMounted = '1';
      if (!host.id) host.id = 'sa-entry-gender-tabs';
      const st = (window.SA.State && window.SA.State.ST) || window.ST || { cat: 'boys', sec: 'A' };
      const ev = (window.SA.State && window.SA.State.EV) || window.EV || null;
      window.SA.EntryGenderTabs.renderBar(host.id, st, ev, function(_p, curSt){ if (SA.IntraEntryForm) SA.IntraEntryForm.apply(curSt); }); if (SA.IntraEntryForm) SA.IntraEntryForm.apply(st);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tryMount, { once: true });
  } else {
    tryMount();
  }
  const obs = new MutationObserver(function () { tryMount(); });
  if (document.body) obs.observe(document.body, { childList: true, subtree: true });
})();


if (typeof window !== 'undefined' && window.SA) {
  SA.IntraEntryForm = (function () {
    const DUAL_CLASS_OPTIONS = {
      '5-6': ['5', '6'],
      '5_6': ['5', '6'],
      '5 + 6': ['5', '6'],
      'v + vi': ['V', 'VI'],
      'v-vi': ['V', 'VI'],
      'std v + vi': ['STD V', 'STD VI'],
      '৫-৬': ['5', '6'],
      '৫–৬': ['5', '6'],
      '7-8': ['7', '8'],
      '7_8': ['7', '8'],
      '7 + 8': ['7', '8'],
      'vii + viii': ['VII', 'VIII'],
      'vii-viii': ['VII', 'VIII'],
      'std vii + viii': ['STD VII', 'STD VIII'],
      '৭-৮': ['7', '8'],
      '৭–৮': ['7', '8']
    };
    const SINGLE_CLASS_MAP = {
      'l.k.g': 'L.K.G',
      'lkg': 'L.K.G',
      'u.k.g': 'U.K.G',
      'ukg': 'U.K.G',
      'std i': 'STD I',
      'std1': 'STD I',
      'std-1': 'STD I',
      'standard 1': 'STD I',
      'std ii': 'STD II',
      'std iii': 'STD III',
      'std iv': 'STD IV'
    };

    function isIntraMode(st) {
      try {
        const ev = (SA.DB && SA.DB.state && SA.DB.state.event) || {};
        if (ev.mode === 'intra') return true;
        const unitSel = document.getElementById('en-unit');
        if (unitSel && String(unitSel.value || '').toLowerCase().includes('intra')) return true;
        if (st && (st.mode === 'intra' || st.isIntra)) return true;
      } catch (_e) {}
      return false;
    }

    function getDivisions() {
      const divs = (SA.EVENTS && SA.EVENTS.INTRA_DIVISIONS) || {
        boys: { label: 'বালক', subgroups: [] },
        girls: { label: 'বালিকা', subgroups: [] },
        common_girls: { label: 'কমন গার্লস', subgroups: ['সকল শ্রেণি'] },
        marathon: { label: 'ম্যারাথন রেস', subgroups: ['বালক', 'বালিকা'] },
        teachers: { label: 'শিক্ষক-শিক্ষিকা', subgroups: ['সকল শিক্ষক-শিক্ষিকা'] }
      };
      return divs;
    }

    function getSubgroups(divKey) {
      const divs = getDivisions();
      const d = divs[divKey] || divs.boys;
      if (!d) return [];
      if (Array.isArray(d.subgroups) && d.subgroups.length) return d.subgroups.slice();
      if (SA.EVENTS && Array.isArray(SA.EVENTS.CLASS_SUBGROUPS)) return SA.EVENTS.CLASS_SUBGROUPS.slice();
      return [];
    }

    function getEvents(divKey, subgroup) {
      try {
        if (SA.EVENTS && typeof SA.EVENTS.getIntraEvents === 'function') {
          const st = SA.EVENTS.getIntraEvents();
          const bucket = (st && st[divKey]) || {};
          if (subgroup && Array.isArray(bucket[subgroup])) return bucket[subgroup].slice();
          if (Array.isArray(bucket['সকল শ্রেণি'])) return bucket['সকল শ্রেণি'].slice();
          if (Array.isArray(bucket['সকল শিক্ষক-শিক্ষিকা'])) return bucket['সকল শিক্ষক-শিক্ষিকা'].slice();
          const flat = [];
          Object.keys(bucket).forEach(k => {
            if (Array.isArray(bucket[k])) bucket[k].forEach(x => { if (x && !flat.includes(x)) flat.push(x); });
          });
          return flat;
        }
      } catch (_e) {}
      return [];
    }

    function resolveClassConfig(subgroup) {
      const s = String(subgroup || '').trim().toLowerCase();
      for (const key of Object.keys(DUAL_CLASS_OPTIONS)) {
        if (s.includes(key)) return { dual: true, classes: DUAL_CLASS_OPTIONS[key] };
      }
      for (const key of Object.keys(SINGLE_CLASS_MAP)) {
        if (s.includes(key)) return { dual: false, autoClass: SINGLE_CLASS_MAP[key] };
      }
      return { dual: false, autoClass: subgroup || '' };
    }

    function transliterateEnToBn(val) {
      const raw = String(val || '').trim();
      if (!raw) return '';
      if (SA.Dict && typeof SA.Dict.translateName === 'function') {
        return SA.Dict.translateName(raw, w => (SA.Bn && typeof SA.Bn.auto === 'function') ? SA.Bn.auto(w) : w);
      }
      if (SA.Bn && typeof SA.Bn.auto === 'function') return SA.Bn.auto(raw);
      const s = raw.toLowerCase();
      const pairs = [
        ['sh', 'শ'], ['ch', 'চ'], ['th', 'থ'], ['dh', 'ধ'], ['bh', 'ভ'], ['gh', 'ঘ'], ['kh', 'খ'], ['ph', 'ফ'],
        ['a', 'া'], ['b', 'ব'], ['c', 'ক'], ['d', 'দ'], ['e', 'ে'], ['f', 'ফ'], ['g', 'গ'], ['h', 'হ'],
        ['i', 'ি'], ['j', 'জ'], ['k', 'ক'], ['l', 'ল'], ['m', 'ম'], ['n', 'ন'], ['o', 'ো'], ['p', 'প'],
        ['q', 'ক'], ['r', 'র'], ['s', 'স'], ['t', 'ত'], ['u', 'ু'], ['v', 'ভ'], ['w', 'ও'], ['x', 'ক্স'],
        ['y', 'য'], ['z', 'জ']
      ];
      let out = s;
      for (const [k, v] of pairs) out = out.split(k).join(v);
      return out;
    }

    function bindTransliteration() {
      const enEl = document.getElementById('en-name') || document.getElementById('en-name-en');
      const bnEl = document.getElementById('en-name-bn');
      if (!enEl || !bnEl || enEl.dataset.saBnBound) return;
      enEl.dataset.saBnBound = '1';
      enEl.addEventListener('input', function () {
        if (!bnEl.dataset.saManual) bnEl.value = transliterateEnToBn(enEl.value);
      });
      bnEl.addEventListener('input', function () {
        bnEl.dataset.saManual = bnEl.value.trim() ? '1' : '';
      });
    }

    function syncFormDOM(divKey, subgroup) {
      const intra = isIntraMode();
      document.body.dataset.intraMode = intra ? '1' : '0';
      if (!intra) return;

      // Hide age, dob, father name in intra mode
      ['en-age', 'en-dob', 'en-father', 'en-fname'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          const wrap = el.closest('.field, .form-group, .row, .col, label') || el;
          wrap.classList.add('sa-field-hide-intra');
          if (el.required) el.required = false;
        }
      });

      // Sync class field for single vs dual subgroups
      const clsEl = document.getElementById('en-cls');
      if (clsEl) {
        const wrap = clsEl.closest('.field, .form-group, .row, .col, label') || clsEl;
        const cfg = resolveClassConfig(subgroup);
        if (cfg.dual) {
          wrap.classList.remove('sa-field-hide-intra');
          if (clsEl.tagName === 'SELECT') {
            const prev = clsEl.value;
            clsEl.innerHTML = '<option value="">— ক্লাস বেছে নিন —</option>' +
              cfg.classes.map(c => `<option value="${SA.esc(c)}">${SA.esc(c)}</option>`).join('');
            if (cfg.classes.includes(prev)) clsEl.value = prev;
          }
        } else {
          if (cfg.autoClass) {
            if (clsEl.tagName === 'SELECT') {
              let opt = Array.from(clsEl.options).find(o => o.value === cfg.autoClass);
              if (!opt) {
                opt = document.createElement('option');
                opt.value = cfg.autoClass;
                opt.textContent = cfg.autoClass;
                clsEl.appendChild(opt);
              }
              clsEl.value = cfg.autoClass;
            } else {
              clsEl.value = cfg.autoClass;
            }
          }
          wrap.classList.add('sa-field-hide-intra');
        }
      }

      // Sync events dropdowns from SA.EVENTS.getIntraEvents
      const evs = getEvents(divKey, subgroup);
      const ev1 = document.getElementById('en-ev1');
      const ev2 = document.getElementById('en-ev2');
      if (ev1 && evs.length) {
        const prev1 = ev1.value;
        ev1.innerHTML = '<option value="">— ইভেন্ট ১ —</option>' +
          evs.map(e => `<option value="${SA.esc(e)}">${SA.esc(e)}</option>`).join('');
        if (evs.includes(prev1)) ev1.value = prev1;
      }
      if (ev2 && evs.length) {
        const prev2 = ev2.value;
        const list2 = evs.filter(e => e !== (ev1 ? ev1.value : ''));
        ev2.innerHTML = '<option value="">— ইভেন্ট ২ (ঐচ্ছিক) —</option>' +
          list2.map(e => `<option value="${SA.esc(e)}">${SA.esc(e)}</option>`).join('');
        if (list2.includes(prev2)) ev2.value = prev2;
      }

      // Update active tab styling
      document.querySelectorAll('.sa-intra-tab').forEach(btn => {
        btn.classList.toggle('on', btn.dataset.div === divKey);
      });

      bindTransliteration();
    }

    function renderTabsHTML(activeDiv) {
      const divs = getDivisions();
      const order = ['boys', 'girls', 'common_girls', 'marathon', 'teachers'];
      return '<div class="sa-intra-tabs" role="tablist">' + order.map(k => {
        const d = divs[k];
        if (!d) return '';
        const on = k === activeDiv ? ' on' : '';
        return `<button type="button" class="sa-intra-tab${on}" data-div="${SA.esc(k)}" onclick="SA.IntraEntryForm.selectDivision('${SA.esc(k)}')">${SA.esc(d.label)}</button>`;
      }).join('') + '</div>';
    }

    function selectDivision(divKey) {
      const subs = getSubgroups(divKey);
      const sub = subs[0] || '';
      ST.cat = divKey;
      ST.sec = sub;
      if (SA.EntryEdit && typeof SA.EntryEdit.setCat === 'function') {
        SA.EntryEdit.setCat(divKey);
      } else if (SA.Shell && typeof SA.Shell.render === 'function') {
        SA.Shell.render();
      }
      setTimeout(function () { syncFormDOM(divKey, ST.sec || sub); }, 0);
    }

    function apply(st) {
      const divKey = (st && st.cat) || 'boys';
      const subs = getSubgroups(divKey);
      const sub = (st && st.sec && subs.includes(st.sec)) ? st.sec : (subs[0] || '');
      syncFormDOM(divKey, sub);
    }

    function resolveAthleteClass(divKey, subgroup, explicitCls) { if (explicitCls && String(explicitCls).trim()) return String(explicitCls).trim(); const cfg = resolveClassConfig(subgroup); return cfg.dual ? '' : (cfg.autoClass || ''); }
    return { isIntraMode, getDivisions, getSubgroups, getEvents, resolveClassConfig, resolveAthleteClass, renderTabsHTML, selectDivision, syncFormDOM, apply }; // save-time intra class
  })();
}
