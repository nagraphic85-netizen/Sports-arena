/* ============================================================================
   Sports Arena v2.0 — ধাপ ৪: ছবিসহ PNG রেজাল্ট কার্ড, বাল্ক WhatsApp শেয়ার ও ZIP প্যাক
   - হালকা গ্রেডিয়েন্ট হাই-কন্ট্রাস্ট ডিজাইন (Premium Purple Light / Warm Orange / Emerald)
   - ১:১ স্কয়ার (1080×1080) ও ৪:৫ পোস্টার (1080×1350) + একক বিজয়ী স্পটলাইট কার্ড
   - গোল ফ্রেমে প্রতিযোগীর ছবি (সোনালি/রুপোলি/ব্রোঞ্জ বর্ডার, crossOrigin='anonymous')
   - কার্ড প্রিভিউ থেকেই তাৎক্ষণিক "📷 ছবি যোগ/বদলান" (প্রোফাইলেও সেভ করার সুবিধাসহ)
   - বাল্ক শেয়ার: টেক্সট (অটো-পার্টিং), মাল্টি-PNG Web Share, অফলাইন পিওর-JS ZIP ও ১-ফাইল PDF
   ============================================================================ */
(function (global) {
  'use strict';

  const SA = (global.SA = global.SA || {});
  const $ = id => document.getElementById(id);

  const CARD_THEMES = {
    purple:  { label: 'হালকা পার্পল (ডিফল্ট)', bg1: '#f5f0ff', bg2: '#e9ddff', pri: '#4B1D96', acc: '#7c3aed', card: '#ffffff', bd: '#c4b5fd', tx: '#1b1033', mu: '#5a4b73' },
    orange:  { label: 'হালকা কমলা (সানরাইজ)',   bg1: '#fff7ed', bg2: '#ffedd5', pri: '#9a3412', acc: '#ea580c', card: '#ffffff', bd: '#fdba74', tx: '#29150b', mu: '#7c4a2d' },
    emerald: { label: 'হালকা সবুজ (এমেরাল্ড)',  bg1: '#ecfdf5', bg2: '#d1fae5', pri: '#065f46', acc: '#059669', card: '#ffffff', bd: '#6ee7b7', tx: '#062c22', mu: '#3f6a5c' }
  };

  const MEDAL_STYLE = [
    { icon: '🥇', bn: '১ম স্থান', ring: '#d97706', bg: '#fef3c7', tx: '#92400e' },
    { icon: '🥈', bn: '২য় স্থান', ring: '#64748b', bg: '#f1f5f9', tx: '#334155' },
    { icon: '🥉', bn: '৩য় স্থান', ring: '#c2410c', bg: '#ffedd5', tx: '#9a3412' },
    { icon: '🏅', bn: '৪র্থ স্থান', ring: '#4f46e5', bg: '#eef2ff', tx: '#3730a3' }
  ];

  const ST = {
    selectedIds: new Set(),
    filterMode: 'all', // 'all' | 'unshared' | 'boys' | 'girls' | 'cult' | 'teach'
    cardTheme: 'purple',
    cardAspect: '1:1', // '1:1' | '4:5'
    includePtsInMsg: true,
    activeCardResultId: null,
    activeSpotlight: null,
    lastDataUrl: '',
    lastFileName: 'result-card.png',
    tempPhotos: {} // { athleteKey: dataUrl }
  };

  /* ---------- ১. অফলাইন পিওর-JS স্টোর ZIP বিল্ডার (বাহ্যিক CDN ছাড়াই .zip তৈরি) ---------- */
  const CRC_TABLE = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    CRC_TABLE[i] = c >>> 0;
  }
  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function buildStoreZip(files) {
    // files: [{ name: string, bytes: Uint8Array }]
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    files.forEach(f => {
      const nameBytes = enc.encode(f.name);
      const data = f.bytes;
      const crc = crc32(data);

      const lh = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(8, 0, true);      // STORE (no compression needed for PNG)
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lh.set(nameBytes, 30);
      localParts.push(lh, data);

      const ch = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);
      centralParts.push(ch);

      offset += lh.length + data.length;
    });

    const cdSize = centralParts.reduce((s, p) => s + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);

    return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
  }

  /* ---------- ২. Canvas ছবি লোডার (CORS নিরাপদ) ও জ্যামিতি হেল্পার ---------- */
  function loadImageSafe(src) {
    return new Promise(resolve => {
      if (!src) return resolve(null);
      const img = new Image();
      if (/^https?:\/\//i.test(src)) img.crossOrigin = 'anonymous';
      const timer = setTimeout(() => resolve(null), 5000);
      img.onload = () => { clearTimeout(timer); resolve(img); };
      img.onerror = () => { clearTimeout(timer); resolve(null); };
      img.src = src;
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCircleAvatar(ctx, img, cx, cy, radius, ringColor, fallbackBg, fallbackText, fallbackTxColor) {
    ctx.save();
    // গোল্ড/সিলভার/ব্রোঞ্জ আউটার রিং
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 5, 0, Math.PI * 2);
    ctx.fillStyle = ringColor;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    if (img && img.width && img.height) {
      // সেন্টার-ক্রপ (মুখের ওপরের অংশ ধরে রাখা)
      const side = Math.min(img.width, img.height);
      const sx = (img.width - side) / 2;
      const sy = Math.max(0, (img.height - side) * 0.22);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      ctx.drawImage(img, sx, sy, side, side, cx - radius, cy - radius, radius * 2, radius * 2);
    } else {
      ctx.fillStyle = fallbackBg;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      ctx.fillStyle = fallbackTxColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `bold ${Math.round(radius * 0.9)}px "Hind Siliguri", sans-serif`;
      ctx.fillText(fallbackText, cx, cy + 2);
    }
    ctx.restore();
  }

  function fitText(ctx, text, maxW, startSize, weight = '700') {
    let sz = startSize;
    while (sz > 16) {
      ctx.font = `${weight} ${sz}px "Hind Siliguri", "Noto Sans Bengali", sans-serif`;
      if (ctx.measureText(text).width <= maxW) break;
      sz -= 2;
    }
    return sz;
  }

  function resolveAthlete(w) {
    const list = (SA.DB.state && SA.DB.state.athletes) || [];
    if (w.pid) {
      const byId = list.find(a => String(a.id) === String(w.pid));
      if (byId) return byId;
    }
    if (w.chest) {
      const ch = String(w.chest).toUpperCase();
      return list.find(a => String(a.chest || '').toUpperCase() === ch) || null;
    }
    return null;
  }

  function photoUrlForWinner(w) {
    const key = String(w.pid || w.chest || w.name || '');
    if (ST.tempPhotos[key]) return ST.tempPhotos[key];
    const a = resolveAthlete(w);
    return (a && a.photo_url) || w.photo_url || '';
  }

  /* ---------- ৩. যৌথ ইভেন্ট রেজাল্ট কার্ড (ছবিসহ PNG) ---------- */
  async function renderEventCardCanvas(resObj) {
    const th = CARD_THEMES[ST.cardTheme] || CARD_THEMES.purple;
    const isTall = ST.cardAspect === '4:5';
    const W = 1080, H = isTall ? 1350 : 1080;
    const cvs = document.createElement('canvas');
    cvs.width = W; cvs.height = H;
    const ctx = cvs.getContext('2d');

    // হালকা ও পরিচ্ছন্ন গ্রেডিয়েন্ট ব্যাকগ্রাউন্ড
    const grd = ctx.createLinearGradient(0, 0, W, H);
    grd.addColorStop(0, th.bg1);
    grd.addColorStop(1, th.bg2);
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);

    // সফট ডেকোরেটিভ সার্কেল
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.arc(W - 80, 90, 170, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(90, H - 90, 190, 0, Math.PI * 2); ctx.fill();

    // মার্জিত আউটার ফ্রেম
    ctx.strokeStyle = th.bd;
    ctx.lineWidth = 6;
    roundRect(ctx, 26, 26, W - 52, H - 52, 30);
    ctx.stroke();

    // হেডার পিল + NA লোগো
    const ev = SA.DB.getActiveEvent() || {};
    const me = SA.Auth.getCurrentUnit() || {};
    const title = me.heading || ev.name || 'বার্ষিক ক্রীড়া ও সাংস্কৃতিক প্রতিযোগিতা';
    const sub = `${resObj.unit_name || me.name || ''}${me.event_date ? '  •  ' + me.event_date : ''}`;

    const logoPath = (SA.Theme && SA.Theme.logoForGroup) ? SA.Theme.logoForGroup(ST.cardTheme || 'purple') : 'assets/logo-na.png';
    const logoImg = await loadImageSafe(logoPath);
    if (logoImg) {
      ctx.drawImage(logoImg, 62, 54, 86, 86);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = th.pri;
    fitText(ctx, title, W - 260, 38, '800');
    ctx.fillText(title, W / 2 + 16, 98);

    ctx.fillStyle = th.mu;
    ctx.font = '600 24px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
    ctx.fillText(sub || 'Sports Arena Official Result', W / 2 + 16, 136);

    // ইভেন্ট ব্যাজ
    const evBadgeY = 166;
    const evTitle = `${SA.Rules.catLabel(resObj.cat)}${resObj.sec ? ' ' + SA.Rules.secLabel(resObj.cat, resObj.sec) : ''}  —  ${resObj.ev}`;
    ctx.fillStyle = th.pri;
    roundRect(ctx, 74, evBadgeY, W - 148, 74, 20);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    fitText(ctx, evTitle, W - 200, 34, '700');
    ctx.fillText(evTitle, W / 2, evBadgeY + 48);

    // বিজয়ীদের সারি (ছবিসহ)
    const wins = (resObj.winners || []).slice(0, 4);
    const areaTop = evBadgeY + 102;
    const areaBottom = H - 116;
    const count = Math.max(1, wins.length);
    const gap = isTall ? 24 : 18;
    const rowH = Math.min(isTall ? 225 : 172, Math.floor((areaBottom - areaTop - gap * (count - 1)) / count));
    const avatarR = Math.min(Math.floor(rowH * 0.38), isTall ? 72 : 58);

    const imgs = await Promise.all(wins.map(w => loadImageSafe(photoUrlForWinner(w))));

    wins.forEach((w, i) => {
      const y = areaTop + i * (rowH + gap);
      const ms = MEDAL_STYLE[(w.pos || (i + 1)) - 1] || MEDAL_STYLE[3];
      const a = resolveAthlete(w);

      // সাদা হাই-কন্ট্রাস্ট কার্ড
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.09)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = th.card;
      roundRect(ctx, 64, y, W - 128, rowH, 24);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = ms.ring;
      ctx.lineWidth = 3;
      roundRect(ctx, 64, y, W - 128, rowH, 24);
      ctx.stroke();

      // বাম পাশে গোল ফ্রেমে প্রতিযোগীর ছবি (অথবা মেডেল ব্যাজ)
      const avCx = 64 + 26 + avatarR;
      const avCy = y + rowH / 2;
      drawCircleAvatar(ctx, imgs[i], avCx, avCy, avatarR, ms.ring, ms.bg, ms.icon, ms.tx);

      // ছবির নিচে ছোট মেডেল ট্যাগ
      const txX = avCx + avatarR + 28;
      const maxTxW = (W - 64) - txX - 165;

      // পজিশন পিল (বড় ও স্পষ্ট)
      const posTxt = `${ms.icon} ${ms.bn}${w.tie ? ' (যুগ্ম)' : ''}`;
      const posW = w.tie ? 255 : 210;
      ctx.fillStyle = ms.bg;
      roundRect(ctx, txX, y + 12, posW, 48, 14);
      ctx.fill();
      ctx.strokeStyle = ms.ring;
      ctx.lineWidth = 2;
      roundRect(ctx, txX, y + 12, posW, 48, 14);
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = ms.tx;
      fitText(ctx, posTxt, posW - 22, 28, '900');
      ctx.fillText(posTxt, txX + 14, y + 45);

      // চেস্ট নম্বর পিল (ডানদিকে — বড় ও হাইলাইটেড)
      const chTxt = `চেস্ট #${w.chest || '—'}`;
      const chW = 216;
      const chX = W - 80 - chW;
      ctx.fillStyle = th.bg2;
      roundRect(ctx, chX, y + 10, chW, 54, 14);
      ctx.fill();
      ctx.strokeStyle = th.pri;
      ctx.lineWidth = 2.5;
      roundRect(ctx, chX, y + 10, chW, 54, 14);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = th.pri;
      fitText(ctx, chTxt, chW - 20, 34, '900');
      ctx.fillText(chTxt, chX + chW / 2, y + 48);

      // নাম (বাংলা ও ইংরেজি)
      ctx.textAlign = 'left';
      ctx.fillStyle = th.tx;
      const nmText = (a && a.name_bn) ? `${a.name_bn} (${w.name})` : (w.name || '');
      fitText(ctx, nmText, maxTxW + 140, isTall ? 34 : 30, '800');
      ctx.fillText(nmText, txX, y + (isTall ? 112 : 100));

      // বিদ্যালয় ও মান/সময় (নিজস্ব স্কুল-স্তরের প্রতিযোগিতায় উপরে হেডিংয়েই স্কুলের নাম থাকায় নিচে পুনরাবৃত্তি বাদ)
      const isOwnSchool = !!(me && me.level === 'school');
      if (!isOwnSchool) {
        ctx.fillStyle = th.mu;
        const isIntraCard = !!(SA.DB && SA.DB.state && SA.DB.state.event && String(SA.DB.state.event.mode || '').toLowerCase() === 'intra');
        const schText = isIntraCard ? '' : `বিদ্যালয়: ${w.school || (a && a.origin && a.origin.school) || '—'}`;
        fitText(ctx, schText, maxTxW + 130, isTall ? 25 : 22, '600');
        ctx.fillText(schText, txX, y + (isTall ? 152 : 136));
      }

      if (w.val) {
        ctx.fillStyle = th.acc;
        ctx.font = `700 ${isTall ? 24 : 21}px "Hind Siliguri", sans-serif`;
        ctx.fillText(`⏱️ মান / সময়: ${w.val}`, txX, y + (isTall ? 186 : 158));
      }
    });

    // ফুটার
    ctx.fillStyle = th.pri;
    roundRect(ctx, 64, H - 92, W - 128, 50, 14);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px "Hind Siliguri", sans-serif';
    ctx.fillText(`অফিসিয়াল রেজাল্ট কার্ড  •  ${resObj.unit_name || me.name || 'Sports Arena'}  •  অভিনন্দন বিজয়ীদের!`, W / 2, H - 59);

    return cvs;
  }

  /* ---------- ৪. একক বিজয়ী / ব্যক্তিগত চ্যাম্পিয়ন স্পটলাইট কার্ড (PNG) ---------- */
  async function renderSpotlightCardCanvas(spot) {
    // spot: { badge, name, name_bn, chest, school, subtitle, photo_url, pid }
    const th = CARD_THEMES[ST.cardTheme] || CARD_THEMES.purple;
    const W = 1080, H = 1350;
    const cvs = document.createElement('canvas');
    cvs.width = W; cvs.height = H;
    const ctx = cvs.getContext('2d');

    const grd = ctx.createLinearGradient(0, 0, W, H);
    grd.addColorStop(0, th.bg1);
    grd.addColorStop(1, th.bg2);
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = th.acc;
    ctx.lineWidth = 8;
    roundRect(ctx, 30, 30, W - 60, H - 60, 34);
    ctx.stroke();

    const ev = SA.DB.getActiveEvent() || {};
    const me = SA.Auth.getCurrentUnit() || {};
    const logoPath = (SA.Theme && SA.Theme.logoForGroup) ? SA.Theme.logoForGroup(ST.cardTheme || 'purple') : 'assets/logo-na.png';
    const logoImg = await loadImageSafe(logoPath);
    if (logoImg) ctx.drawImage(logoImg, W / 2 - 48, 56, 96, 96);

    ctx.textAlign = 'center';
    ctx.fillStyle = th.pri;
    fitText(ctx, me.heading || ev.name || 'Sports Arena', W - 140, 38, '800');
    ctx.fillText(me.heading || ev.name || 'Sports Arena', W / 2, 198);

    // স্পটলাইট রিবন
    ctx.fillStyle = '#d97706';
    roundRect(ctx, 180, 224, W - 360, 68, 34);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 32px "Hind Siliguri", sans-serif';
    ctx.fillText(spot.badge || '🏆 ব্যক্তিগত চ্যাম্পিয়ন', W / 2, 269);

    // বড় গোল ছবি
    const photoSrc = ST.tempPhotos[String(spot.pid || spot.chest || '')] || spot.photo_url || '';
    const img = await loadImageSafe(photoSrc);
    drawCircleAvatar(ctx, img, W / 2, 540, 210, '#d97706', '#fef3c7', '🏆', '#92400e');

    // তথ্য কার্ড
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, 84, 790, W - 168, 410, 28);
    ctx.fill();
    ctx.strokeStyle = th.bd;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = th.pri;
    const nm = spot.name_bn ? `${spot.name_bn}` : (spot.name || '');
    fitText(ctx, nm, W - 220, 50, '800');
    ctx.fillText(nm, W / 2, 875);

    if (spot.name_bn && spot.name) {
      ctx.fillStyle = th.mu;
      ctx.font = '700 30px "Hind Siliguri", sans-serif';
      ctx.fillText(spot.name, W / 2, 926);
    }

    if (!(me && me.level === 'school')) {
      ctx.fillStyle = th.tx;
      fitText(ctx, `বিদ্যালয়: ${spot.school || '—'}`, W - 220, 32, '700');
      ctx.fillText(`বিদ্যালয়: ${spot.school || '—'}`, W / 2, 995);
    }

    ctx.fillStyle = th.acc;
    fitText(ctx, spot.subtitle || '', W - 220, 30, '700');
    ctx.fillText(spot.subtitle || '', W / 2, 1058);

    ctx.fillStyle = th.bg2;
    roundRect(ctx, W / 2 - 195, 1092, 390, 68, 18);
    ctx.fill();
    ctx.strokeStyle = th.pri;
    ctx.lineWidth = 3;
    roundRect(ctx, W / 2 - 195, 1092, 390, 68, 18);
    ctx.stroke();
    ctx.fillStyle = th.pri;
    fitText(ctx, `চেস্ট নম্বর: #${spot.chest || '—'}`, 360, 36, '900');
    ctx.fillText(`চেস্ট নম্বর: #${spot.chest || '—'}`, W / 2, 1138);

    ctx.fillStyle = th.mu;
    ctx.font = '600 24px "Hind Siliguri", sans-serif';
    ctx.fillText(`${me.name || 'Sports Arena'}  •  আন্তরিক অভিনন্দন ও শুভেচ্ছা`, W / 2, H - 64);

    return cvs;
  }

  /* ---------- ৫. বাল্ক টেক্সট মেসেজ বিল্ডার (অটো-পার্টিংসহ) ---------- */
  function scopedResults() {
    const me = SA.Auth.getCurrentUnit();
    if (!me) return [];
    const ids = SA.Auth.scopeUnitIds(me);
    return (SA.DB.state.results || []).filter(r => ids.includes(r.unit_id));
  }

  function filteredResultsForShare() {
    const all = scopedResults();
    return all.filter(r => {
      if (ST.filterMode === 'unshared') return !r.shared_at;
      if (['boys', 'girls', 'cult', 'teach'].includes(ST.filterMode)) return r.cat === ST.filterMode;
      return true;
    });
  }

  function getSelectedResults() {
    const list = filteredResultsForShare();
    if (!ST.selectedIds.size) return list;
    const picked = list.filter(r => ST.selectedIds.has(String(r.id)));
    return picked.length ? picked : list;
  }

  function buildBulkMessageText(results) {
    const ev = SA.DB.getActiveEvent() || {};
    const me = SA.Auth.getCurrentUnit() || {};
    const lines = [];
    lines.push(`🏆 *${me.heading || ev.name || 'বার্ষিক ক্রীড়া প্রতিযোগিতা'}*`);
    if (me.name) lines.push(`📍 ${me.name}${me.event_date ? ' | ' + me.event_date : ''}`);
    lines.push(`━━━━━━━━━━━━━━━━━━━━`);

    const medals = ['🥇 ১ম', '🥈 ২য়', '🥉 ৩য়', '🏅 ৪র্থ'];
    results.forEach((r, idx) => {
      lines.push(`\n*${idx + 1}. ${SA.Rules.catLabel(r.cat)}${r.sec ? ' ' + SA.Rules.secLabel(r.cat, r.sec) : ''} — ${r.ev}*`);
      (r.winners || []).forEach(w => {
        const a = resolveAthlete(w);
        const nm = (a && a.name_bn) ? `${a.name_bn} (${w.name})` : w.name;
        const val = w.val ? ` [${w.val}]` : '';
        lines.push(`${medals[(w.pos || 4) - 1] || (w.pos + 'ম')}${w.tie ? ' (যুগ্ম)' : ''}: ${nm} (চেস্ট #${w.chest || '-'}) ${(!isIntraCard && w.school) ? ' — ' + w.school : ''}${val}`);
      });
    });

    if (ST.includePtsInMsg && results.length > 1) {
      const pts = {};
      scopedResults().forEach(r => (r.winners || []).forEach(w => {
        const k = w.school || w.unit_name || 'অন্যান্য';
        pts[k] = (pts[k] || 0) + (SA.CONFIG.POINTS[(w.pos || 4) - 1] || 0);
      }));
      const top = Object.entries(pts).sort((a, b) => b[1] - a[1]).slice(0, 8);
      if (top.length) {
        lines.push(`\n📊 *শীর্ষ পয়েন্ট তালিকা:*`);
        top.forEach(([nm, p], i) => lines.push(`${i + 1}. ${nm} — *${p} পয়েন্ট*`));
      }
    }
    lines.push(`\n— _Sports Arena অফিসিয়াল আপডেট_`);
    return lines.join('\n');
  }

  function splitForWhatsApp(fullText, maxLen = 1800) {
    if (fullText.length <= maxLen) return [fullText];
    const chunks = [];
    const blocks = fullText.split('\n\n');
    let cur = '';
    blocks.forEach(b => {
      if ((cur + '\n\n' + b).length > maxLen && cur) {
        chunks.push(cur.trim());
        cur = b;
      } else {
        cur = cur ? cur + '\n\n' + b : b;
      }
    });
    if (cur.trim()) chunks.push(cur.trim());
    return chunks.map((c, i) => chunks.length > 1 ? `*(অংশ ${i + 1}/${chunks.length})*\n` + c : c);
  }

  async function markShared(results) {
    const now = new Date().toISOString();
    for (const r of results) {
      r.shared_at = now;
      await SA.DB.upsert('sa_results', r);
    }
  }

  /* ---------- ৬. প্রিভিউ মডাল ও তাৎক্ষণিক ছবি যোগ ---------- */
  async function openEventCardModal(resultId) {
    const r = (SA.DB.state.results || []).find(x => String(x.id) === String(resultId));
    if (!r) return SA.toast('ফলাফল পাওয়া যায়নি।');
    ST.activeCardResultId = r.id;
    ST.activeSpotlight = null;
    SA.toast('ছবিসহ PNG কার্ড তৈরি হচ্ছে...');
    const cvs = await renderEventCardCanvas(r);
    ST.lastDataUrl = cvs.toDataURL('image/png');
    ST.lastFileName = `result-${SA.slug(r.cat + '-' + (r.sec || '') + '-' + r.ev)}.png`;

    const mb = $('mb');
    mb.className = 'wide';
    mb.innerHTML = `
      <div class="row-between" style="margin-bottom:8px">
        <h2 style="margin:0">🖼️ ছবিসহ PNG রেজাল্ট কার্ড</h2>
        <button type="button" class="b s d" onclick="document.getElementById('md').style.display='none'">✕ বন্ধ</button>
      </div>
      <div class="row-gap" style="margin-bottom:8px">
        ${Object.entries(CARD_THEMES).map(([k, v]) => `<button type="button" class="b s${ST.cardTheme === k ? ' on' : ''}" onclick="SA.CardsShare.setCardOpt('cardTheme','${k}')">${v.label}</button>`).join('')}
        <button type="button" class="b s${ST.cardAspect === '1:1' ? ' on' : ''}" onclick="SA.CardsShare.setCardOpt('cardAspect','1:1')">১:১ স্কয়ার</button>
        <button type="button" class="b s${ST.cardAspect === '4:5' ? ' on' : ''}" onclick="SA.CardsShare.setCardOpt('cardAspect','4:5')">৪:৫ পোস্টার</button>
      </div>
      <div style="text-align:center;background:var(--pale);padding:8px;border-radius:12px">
        <img id="sa-card-img" src="${ST.lastDataUrl}" style="max-width:100%;max-height:52vh;border-radius:10px;border:1.5px solid var(--bd)">
      </div>

      <!-- প্রিভিউ থেকেই তাৎক্ষণিক ছবি যোগ/বদল -->
      <div class="unit-card" style="margin-top:10px">
        <b>📷 বিজয়ীদের ছবি তাৎক্ষণিক যোগ / বদলান</b>
        <div class="mu" style="margin-bottom:6px">এন্ট্রির সময় ছবি না থাকলেও এখনই মোবাইল দিয়ে ছবি তুলে বসাতে পারবেন (প্রোফাইলেও সেভ হবে)।</div>
        ${(r.winners || []).map(w => {
          const key = String(w.pid || w.chest || w.name);
          const hasPh = !!photoUrlForWinner(w);
          return `<div class="row-between" style="padding:4px 0;border-bottom:1px dashed var(--bd)">
            <span><b>${w.pos}ম:</b> ${SA.esc(w.name)} (#${SA.esc(w.chest || '-')}) ${hasPh ? '<span class="badge ok">ছবি আছে</span>' : '<span class="badge">ছবি নেই</span>'}</span>
            <div class="row-gap">
              <label class="b s" style="cursor:pointer" title="ক্যামেরায় ছবি তুলুন">
                📷 ক্যামেরা
                <input type="file" accept="image/*" capture="user" style="display:none" onchange="SA.CardsShare.attachPhotoToWinner(this,'${SA.esc(key)}','${SA.esc(w.pid || '')}')">
              </label>
              <label class="b s" style="cursor:pointer" title="গ্যালারি থেকে ছবি বাছুন">
                🖼️ গ্যালারি
                <input type="file" accept="image/*" style="display:none" onchange="SA.CardsShare.attachPhotoToWinner(this,'${SA.esc(key)}','${SA.esc(w.pid || '')}')">
              </label>
            </div>
          </div>`;
        }).join('')}
      </div>

      <div class="row-gap" style="margin-top:10px;justify-content:center">
        <button type="button" class="b p" onclick="SA.CardsShare.downloadActiveCard()">⬇ PNG ডাউনলোড</button>
        <button type="button" class="b" onclick="SA.CardsShare.shareActiveCard()">📤 WhatsApp / শেয়ার</button>
      </div>`;
    $('md').style.display = 'flex';
  }

  async function openSpotlightModal(spot) {
    ST.activeSpotlight = spot;
    ST.activeCardResultId = null;
    SA.toast('চ্যাম্পিয়ন স্পটলাইট কার্ড তৈরি হচ্ছে...');
    const cvs = await renderSpotlightCardCanvas(spot);
    ST.lastDataUrl = cvs.toDataURL('image/png');
    ST.lastFileName = `champion-${SA.slug(spot.name || 'winner')}.png`;

    const mb = $('mb');
    mb.className = 'wide';
    mb.innerHTML = `
      <div class="row-between" style="margin-bottom:8px">
        <h2 style="margin:0">🌟 একক বিজয়ী / চ্যাম্পিয়ন স্পটলাইট কার্ড</h2>
        <button type="button" class="b s d" onclick="document.getElementById('md').style.display='none'">✕ বন্ধ</button>
      </div>
      <div class="row-gap" style="margin-bottom:8px">
        ${Object.entries(CARD_THEMES).map(([k, v]) => `<button type="button" class="b s${ST.cardTheme === k ? ' on' : ''}" onclick="SA.CardsShare.setCardOpt('cardTheme','${k}')">${v.label}</button>`).join('')}
        <label class="b s" style="cursor:pointer">📷 ক্যামেরা<input type="file" accept="image/*" capture="user" style="display:none" onchange="SA.CardsShare.attachPhotoToWinner(this,'${SA.esc(String(spot.pid || spot.chest || ''))}','${SA.esc(spot.pid || '')}')"></label>
        <label class="b s" style="cursor:pointer">🖼️ গ্যালারি<input type="file" accept="image/*" style="display:none" onchange="SA.CardsShare.attachPhotoToWinner(this,'${SA.esc(String(spot.pid || spot.chest || ''))}','${SA.esc(spot.pid || '')}')"></label>
      </div>
      <div style="text-align:center;background:var(--pale);padding:8px;border-radius:12px">
        <img src="${ST.lastDataUrl}" style="max-width:100%;max-height:56vh;border-radius:10px">
      </div>
      <div class="row-gap" style="margin-top:10px;justify-content:center">
        <button type="button" class="b p" onclick="SA.CardsShare.downloadActiveCard()">⬇ PNG ডাউনলোড</button>
        <button type="button" class="b" onclick="SA.CardsShare.shareActiveCard()">📤 WhatsApp / শেয়ার</button>
      </div>`;
    $('md').style.display = 'flex';
  }

  /* ---------- ৭. বাল্ক শেয়ার ও রেডিমেড মেসেজ সাব-ট্যাব UI ---------- */
  function renderShareSubTab() {
    const list = filteredResultsForShare();
    const unsharedCnt = scopedResults().filter(r => !r.shared_at).length;
    const selList = getSelectedResults();
    const previewMsg = selList.length ? buildBulkMessageText(selList) : '';
    const parts = previewMsg ? splitForWhatsApp(previewMsg) : [];

    const me = SA.Auth.getCurrentUnit() || {};
    const liveUrl = (global.location.href || '').split('#')[0];
    const quickTemplates = [
      { title: '📢 সার্টিফিকেট লেখকদের কলিং রুমে ডাক', text: `সকল সম্মানীয় শিক্ষক-শিক্ষিকাদের জানানো হচ্ছে, যাঁরা সার্টিফিকেট লেখার দায়িত্বে আছেন, অনুগ্রহ করে দ্রুত কলিং রুমে / অফিস টেবিলে চলে আসুন।\n— ${me.name || 'Sports Arena'}` },
      { title: '📑 এসকর্ট টিচারদের কাগজপত্র সংগ্রহ', text: `সম্মানীয় শিক্ষক-শিক্ষিকাদের অনুরোধ করা হচ্ছে, প্রতিযোগীদের চেস্ট কার্ড ও ইভেন্ট কাগজপত্র দ্রুত অফিস ডেস্ক থেকে সংগ্রহ করে নিন।\n— ${me.name || 'Sports Arena'}` },
      { title: '📱 লাইভ ফলাফল ট্র্যাকার লিংক', text: `🏆 ${me.heading || (SA.DB.getActiveEvent() || {}).name || 'বার্ষিক ক্রীড়া প্রতিযোগিতা'}-এর লাইভ ফলাফল ও পয়েন্ট তালিকা দেখতে নিচের লিংকে ক্লিক করুন:\n${liveUrl}` }
    ];

    return `
      <h2>📤 বাল্ক WhatsApp শেয়ার ও ছবিসহ PNG কার্ড প্যাক</h2>
      <p class="mu">একটা একটা করে না পাঠিয়ে সব ইভেন্ট বা শুধু নতুন ফলাফলগুলো এক ক্লিকে বাল্কে (টেক্সট / একাধিক ছবিসহ PNG / ZIP / PDF) শেয়ার করুন।</p>

      <div class="chip-row" style="margin-bottom:8px">
        <button type="button" class="b s${ST.filterMode === 'all' ? ' on' : ''}" onclick="SA.CardsShare.setFilter('all')">সব (${scopedResults().length})</button>
        <button type="button" class="b s${ST.filterMode === 'unshared' ? ' on' : ''}" onclick="SA.CardsShare.setFilter('unshared')">🆕 নতুন / শেয়ার বাকি (${unsharedCnt})</button>
        <button type="button" class="b s${ST.filterMode === 'boys' ? ' on' : ''}" onclick="SA.CardsShare.setFilter('boys')">👦 বালক</button>
        <button type="button" class="b s${ST.filterMode === 'girls' ? ' on' : ''}" onclick="SA.CardsShare.setFilter('girls')">👧 বালিকা</button>
        <button type="button" class="b s${ST.filterMode === 'cult' ? ' on' : ''}" onclick="SA.CardsShare.setFilter('cult')">🎨 সাংস্কৃতিক</button>
        <button type="button" class="b s${ST.filterMode === 'teach' ? ' on' : ''}" onclick="SA.CardsShare.setFilter('teach')">👨‍🏫 শিক্ষক</button>
      </div>

      <div class="row-gap" style="margin-bottom:10px">
        <button type="button" class="b s" onclick="SA.CardsShare.selectAll(true)">☑ সব সিলেক্ট</button>
        <button type="button" class="b s" onclick="SA.CardsShare.selectAll(false)">☐ সিলেকশন খালি</button>
        <select style="width:auto;min-height:34px;margin:0" onchange="SA.CardsShare.setCardOpt('cardTheme',this.value,true)">
          ${Object.entries(CARD_THEMES).map(([k, v]) => `<option value="${k}"${ST.cardTheme === k ? ' selected' : ''}>কার্ড থিম: ${v.label}</option>`).join('')}
        </select>
        <select style="width:auto;min-height:34px;margin:0" onchange="SA.CardsShare.setCardOpt('cardAspect',this.value,true)">
          <option value="1:1"${ST.cardAspect === '1:1' ? ' selected' : ''}>সাইজ: ১:১ স্কয়ার</option>
          <option value="4:5"${ST.cardAspect === '4:5' ? ' selected' : ''}>সাইজ: ৪:৫ পোস্টার</option>
        </select>
      </div>

      ${list.length ? `
        <div class="tw" style="max-height:240px;overflow-y:auto;margin-bottom:10px">
          <table>
            <tr><th style="width:36px">✓</th><th>ইভেন্ট</th><th>১ম বিজয়ী</th><th>অবস্থা</th><th>কার্ড</th></tr>
            ${list.map(r => {
              const checked = ST.selectedIds.size === 0 || ST.selectedIds.has(String(r.id));
              const w1 = (r.winners || [])[0];
              return `<tr>
                <td style="text-align:center"><input type="checkbox" style="width:18px;min-height:18px;margin:0" ${checked ? 'checked' : ''} onchange="SA.CardsShare.toggleSelect('${SA.esc(r.id)}',this.checked)"></td>
                <td><b>${SA.Rules.catLabel(r.cat)} ${SA.Rules.secLabel(r.cat, r.sec, false)} — ${SA.esc(r.ev)}</b></td>
                <td>${w1 ? `${SA.esc(w1.name)} (#${SA.esc(w1.chest || '-')})` : '—'}</td>
                <td>${r.shared_at ? '<span class="badge ok">শেয়ার হয়েছে</span>' : '<span class="badge warn">নতুন</span>'}</td>
                <td><button type="button" class="b s" onclick="SA.CardsShare.openEventCardModal('${SA.esc(r.id)}')">🖼️ PNG</button></td>
              </tr>`;
            }).join('')}
          </table>
        </div>

        <!-- বাল্ক শেয়ার অ্যাকশন বার -->
        <div class="unit-card">
          <h3>⚡ নির্বাচিত ${selList.length}টি ফলাফল একসঙ্গে শেয়ার করুন</h3>
          <div class="row-gap" style="margin:8px 0">
            <button type="button" class="b p" onclick="SA.CardsShare.copyBulkText()">📋 বাল্ক টেক্সট কপি</button>
            ${parts.map((_, i) => `<button type="button" class="b p" style="background:#15803d;color:#fff;border-color:#166534" onclick="SA.CardsShare.sendBulkWhatsApp(${i})">💬 WhatsApp পাঠান${parts.length > 1 ? ' (অংশ ' + (i + 1) + '/' + parts.length + ')' : ''}</button>`).join('')}
            <button type="button" class="b" onclick="SA.CardsShare.shareBulkPngs()">📲 একসাথে সব PNG শেয়ার (মোবাইল)</button>
            <button type="button" class="b" onclick="SA.CardsShare.downloadBulkZip()">📦 সব PNG (.zip) ডাউনলোড</button>
            <button type="button" class="b" onclick="SA.CardsShare.printBulkCardsPdf()">📄 সব কার্ড ১টি PDF প্রিন্ট</button>
          </div>
          <details>
            <summary class="mu" style="cursor:pointer;font-weight:700">টেক্সট মেসেজ প্রিভিউ (${previewMsg.length} অক্ষর • ${parts.length} অংশ)</summary>
            <textarea id="sa-bulk-msg-box" rows="8" style="margin-top:6px;font-size:13px">${SA.esc(previewMsg)}</textarea>
          </details>
        </div>
      ` : '<p class="mu">এই ফিল্টারে শেয়ার করার মতো কোনো ফলাফল নেই।</p>'}

      <!-- রেডিমেড মাঠ মেসেজ টেমপ্লেট -->
      <div class="unit-card" style="margin-top:12px">
        <h3>💬 রেডিমেড মাঠ-ঘোষণা ও WhatsApp টেমপ্লেট (১-ক্লিক কপি)</h3>
        <div class="grid-3">
          ${quickTemplates.map((t, idx) => `
            <div class="stat-card">
              <b>${t.title}</b>
              <p class="mu" style="font-size:12px;margin:4px 0 8px">${SA.esc(t.text).slice(0, 95)}...</p>
              <div class="row-gap">
                <button type="button" class="b s" onclick="SA.CardsShare.copyQuickTemplate(${idx})">📋 কপি</button>
                <a class="b s p" style="text-decoration:none" target="_blank" href="https://wa.me/?text=${encodeURIComponent(t.text)}">WhatsApp</a>
              </div>
            </div>`).join('')}
        </div>
      </div>`;
  }

  SA.CardsShare = {
    renderShareSubTab,
    openEventCardModal,
    openSpotlightModal,

    setFilter(m) { ST.filterMode = m; ST.selectedIds.clear(); SA.Shell.render(); },
    selectAll(flag) {
      ST.selectedIds.clear();
      if (flag) filteredResultsForShare().forEach(r => ST.selectedIds.add(String(r.id)));
      else ST.selectedIds.add('__NONE__');
      SA.Shell.render();
    },
    toggleSelect(id, checked) {
      if (ST.selectedIds.size === 0) {
        filteredResultsForShare().forEach(r => ST.selectedIds.add(String(r.id)));
      }
      ST.selectedIds.delete('__NONE__');
      if (checked) ST.selectedIds.add(String(id));
      else ST.selectedIds.delete(String(id));
      SA.Shell.render();
    },
    setCardOpt(k, v, noReopen) {
      ST[k] = v;
      if (noReopen) { SA.Shell.render(); return; }
      if (ST.activeCardResultId) openEventCardModal(ST.activeCardResultId);
      else if (ST.activeSpotlight) openSpotlightModal(ST.activeSpotlight);
    },

    async attachPhotoToWinner(inp, key, pid) {
      const f = inp && inp.files && inp.files[0];
      if (!f) return;
      SA.toast('ছবি অটো-ক্রপ হচ্ছে...');
      const comp = await SA.Media.compressImage(f, { passport: true, width: 320, height: 320, quality: 0.82 });
      const dataUrl = await new Promise(res => {
        const fr = new FileReader();
        fr.onload = () => res(fr.result);
        fr.readAsDataURL(comp.blob);
      });
      ST.tempPhotos[key] = dataUrl;

      // প্রতিযোগীর প্রোফাইলেও ছবিটি সেভ করে রাখা
      if (pid) {
        const a = (SA.DB.state.athletes || []).find(x => String(x.id) === String(pid));
        if (a) {
          const u = SA.Auth.getUnit(a.unit_id) || SA.Auth.getCurrentUnit() || {};
          const rec = await SA.DB.uploadMedia(comp.blob, {
            unitId: a.unit_id, unitName: u.name || 'unit', athleteId: a.id,
            kind: 'photo', ext: comp.ext, label: a.name
          });
          a.photo_url = rec.public_url;
          await SA.DB.upsert('sa_athletes', a);
        }
      }
      if (ST.activeCardResultId) openEventCardModal(ST.activeCardResultId);
      else if (ST.activeSpotlight) openSpotlightModal(ST.activeSpotlight);
      SA.toast('ছবি যুক্ত হয়েছে ✔');
    },

    downloadActiveCard() {
      if (!ST.lastDataUrl) return;
      const a = document.createElement('a');
      a.href = ST.lastDataUrl;
      a.download = ST.lastFileName || 'result-card.png';
      a.click();
    },

    async shareActiveCard() {
      if (!ST.lastDataUrl) return;
      try {
        const blob = await (await fetch(ST.lastDataUrl)).blob();
        const file = new File([blob], ST.lastFileName || 'result-card.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'Sports Arena রেজাল্ট কার্ড' });
          return;
        }
      } catch (_e) {}
      this.downloadActiveCard();
      SA.toast('ডাউনলোড হয়েছে — এখন WhatsApp-এ শেয়ার করুন।');
    },

    async copyBulkText() {
      const sel = getSelectedResults();
      if (!sel.length) return SA.toast('অন্তত একটি ফলাফল বাছাই করুন।');
      const txt = ($('sa-bulk-msg-box') && $('sa-bulk-msg-box').value) || buildBulkMessageText(sel);
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(txt);
        await markShared(sel);
        SA.toast(`${sel.length}টি ফলাফল কপি হয়েছে ✔`);
        SA.Shell.render();
      } else {
        SA.modal('কপি করুন', `<textarea rows="10" readonly onclick="this.select()">${SA.esc(txt)}</textarea>`);
      }
    },

    async sendBulkWhatsApp(partIdx = 0) {
      const sel = getSelectedResults();
      if (!sel.length) return SA.toast('অন্তত একটি ফলাফল বাছাই করুন।');
      const txt = ($('sa-bulk-msg-box') && $('sa-bulk-msg-box').value) || buildBulkMessageText(sel);
      const parts = splitForWhatsApp(txt);
      const msg = parts[partIdx] || parts[0];
      global.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank');
      await markShared(sel);
      SA.Shell.render();
    },

    async shareBulkPngs() {
      const sel = getSelectedResults();
      if (!sel.length) return SA.toast('অন্তত একটি ফলাফল বাছাই করুন।');
      if (sel.length > 10 && !confirm(`${sel.length}টি PNG তৈরি হবে। একসাথে শেয়ার করতে চান? (বেশি হলে ZIP ডাউনলোড দ্রুত হয়)`)) return;
      SA.toast(`${sel.length}টি ছবিসহ PNG তৈরি হচ্ছে...`);
      const files = [];
      for (const r of sel) {
        const cvs = await renderEventCardCanvas(r);
        const blob = await new Promise(res => cvs.toBlob(res, 'image/png'));
        files.push(new File([blob], `result-${SA.slug(r.cat + '-' + (r.sec || '') + '-' + r.ev)}.png`, { type: 'image/png' }));
      }
      if (navigator.canShare && navigator.canShare({ files })) {
        try {
          await navigator.share({ files, title: `Sports Arena (${files.length}টি ফলাফল)` });
          await markShared(sel);
          SA.Shell.render();
          return;
        } catch (_e) {}
      }
      // ডেস্কটপ বা শেয়ার না নিলে সরাসরি ZIP ডাউনলোড
      SA.toast('এই ব্রাউজারে মাল্টি-ফাইল শেয়ার নেই — ZIP ডাউনলোড হচ্ছে...');
      await this.downloadBulkZip();
    },

    async downloadBulkZip() {
      const sel = getSelectedResults();
      if (!sel.length) return SA.toast('অন্তত একটি ফলাফল বাছাই করুন।');
      SA.toast(`${sel.length}টি PNG নিয়ে ZIP প্যাক তৈরি হচ্ছে...`);
      const entries = [];
      for (let i = 0; i < sel.length; i++) {
        const r = sel[i];
        const cvs = await renderEventCardCanvas(r);
        const blob = await new Promise(res => cvs.toBlob(res, 'image/png'));
        const bytes = new Uint8Array(await blob.arrayBuffer());
        entries.push({ name: `${String(i + 1).padStart(2, '0')}_${SA.slug(r.cat + '_' + (r.sec || '') + '_' + r.ev)}.png`, bytes });
      }
      const zipBlob = buildStoreZip(entries);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(zipBlob);
      a.download = `sports-arena-result-cards-${new Date().toISOString().slice(0, 10)}.zip`;
      a.click();
      await markShared(sel);
      SA.toast(`${entries.length}টি কার্ডের ZIP ডাউনলোড সম্পন্ন ✔`);
      SA.Shell.render();
    },

    async printBulkCardsPdf() {
      const sel = getSelectedResults();
      if (!sel.length) return SA.toast('অন্তত একটি ফলাফল বাছাই করুন।');
      SA.toast(`${sel.length}টি কার্ডের A4 PDF প্রস্তুত হচ্ছে...`);
      const imgs = [];
      for (const r of sel) {
        const cvs = await renderEventCardCanvas(r);
        imgs.push(cvs.toDataURL('image/png'));
      }
      let html = `<style>@page{size:A4 portrait;margin:6mm}.p2grid{display:grid;grid-template-columns:1fr;gap:5mm;justify-items:center}.p2grid img{max-height:136mm;max-width:194mm;object-fit:contain;border-radius:4mm;border:1px solid #cbd5e1}</style>`;
      for (let i = 0; i < imgs.length; i += 2) {
        html += `<div class="pg"><div class="p2grid"><img src="${imgs[i]}">${imgs[i + 1] ? `<img src="${imgs[i + 1]}">` : ''}</div></div>`;
      }
      SA.Print.showPreview(html, `রেজাল্ট কার্ড প্যাক (${imgs.length}টি)`, { noWatermark: true });
    },

    copyQuickTemplate(idx) {
      const me = SA.Auth.getCurrentUnit() || {};
      const liveUrl = (global.location.href || '').split('#')[0];
      const list = [
        `সকল সম্মানীয় শিক্ষক-শিক্ষিকাদের জানানো হচ্ছে, যাঁরা সার্টিফিকেট লেখার দায়িত্বে আছেন, অনুগ্রহ করে দ্রুত কলিং রুমে / অফিস টেবিলে চলে আসুন।\n— ${me.name || 'Sports Arena'}`,
        `সম্মানীয় শিক্ষক-শিক্ষিকাদের অনুরোধ করা হচ্ছে, প্রতিযোগীদের চেস্ট কার্ড ও ইভেন্ট কাগজপত্র দ্রুত অফিস ডেস্ক থেকে সংগ্রহ করে নিন।\n— ${me.name || 'Sports Arena'}`,
        `🏆 ${me.heading || (SA.DB.getActiveEvent() || {}).name || 'বার্ষিক ক্রীড়া প্রতিযোগিতা'}-এর লাইভ ফলাফল ও পয়েন্ট তালিকা দেখতে নিচের লিংকে ক্লিক করুন:\n${liveUrl}`
      ];
      const txt = list[idx] || '';
      if (navigator.clipboard && txt) navigator.clipboard.writeText(txt).then(() => SA.toast('মেসেজ কপি হয়েছে ✔'));
    }
  };
})(window);
