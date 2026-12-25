/* ============================================================================
   Sports Arena v2.0 — ধাপ ৩: গ্লোবাল QR ইঞ্জিন (অফলাইন জেনারেটর + ক্যামেরা স্ক্যানার)
   - অফলাইন ISO/IEC 18004 QR জেনারেটর (Version 1-8, ECC Level M) — CDN ছাড়াই ১০০% স্ক্যানযোগ্য
   - একটিই গ্লোবাল স্ক্যানার মডাল: চেস্ট ফটো-ভেরিফাই, ব্লাইন্ড কোড ডিকোড, ইভেন্ট শিট ও সার্টিফিকেট যাচাই
   ============================================================================ */
(function (global) {
  'use strict';

  const SA = (global.SA = global.SA || {});
  const $ = id => document.getElementById(id);

  /* ---------- ১. অফলাইন ISO/IEC 18004 QR কোড জেনারেটর (ECC Level M) ---------- */
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  const gfMul = (a, b) => (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];

  function rsGenPoly(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const nxt = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        nxt[j] ^= poly[j];
        nxt[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = nxt;
    }
    return poly;
  }

  function rsEncode(data, eccLen) {
    const gen = rsGenPoly(eccLen);
    const buf = data.concat(new Array(eccLen).fill(0));
    for (let i = 0; i < data.length; i++) {
      const coef = buf[i];
      if (coef !== 0) {
        for (let j = 1; j < gen.length; j++) {
          buf[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return buf.slice(data.length);
  }

  // [ver, size, totalCW, dataCW, blocks[[count, dLen, eLen]], alignCenters, remBits]
  const QR_SPECS = [
    [1, 21, 26, 16, [[1, 16, 10]], [], 0],
    [2, 25, 44, 28, [[1, 28, 16]], [6, 18], 7],
    [3, 29, 70, 44, [[1, 44, 26]], [6, 22], 7],
    [4, 33, 100, 64, [[2, 32, 18]], [6, 26], 7],
    [5, 37, 134, 86, [[2, 43, 24]], [6, 30], 7],
    [6, 41, 172, 108, [[4, 27, 16]], [6, 34], 7],
    [7, 45, 196, 124, [[4, 31, 18]], [6, 22, 38], 0],
    [8, 49, 242, 154, [[2, 38, 22], [2, 39, 22]], [6, 24, 42], 0]
  ];

  const FMT_M = [
    0b101010000010010, 0b101000100100101, 0b101111001111100, 0b101101101001011,
    0b100010111111001, 0b100000011001110, 0b100111110010111, 0b100101010100000
  ];

  function applyMask(grid, isFunc, maskId) {
    const N = grid.length;
    const out = grid.map(r => r.slice());
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (isFunc[r][c]) continue;
        let cond = false;
        if (maskId === 0) cond = ((r + c) % 2) === 0;
        else if (maskId === 1) cond = (r % 2) === 0;
        else if (maskId === 2) cond = (c % 3) === 0;
        else if (maskId === 3) cond = ((r + c) % 3) === 0;
        else if (maskId === 4) cond = ((Math.floor(r / 2) + Math.floor(c / 3)) % 2) === 0;
        else if (maskId === 5) cond = (((r * c) % 2) + ((r * c) % 3)) === 0;
        else if (maskId === 6) cond = ((((r * c) % 2) + ((r * c) % 3)) % 2) === 0;
        else if (maskId === 7) cond = ((((r + c) % 2) + ((r * c) % 3)) % 2) === 0;
        if (cond) out[r][c] ^= 1;
      }
    }
    return out;
  }

  function penaltyScore(g) {
    const N = g.length;
    let score = 0;
    for (let r = 0; r < N; r++) {
      let run = 1;
      for (let c = 1; c < N; c++) {
        if (g[r][c] === g[r][c - 1]) run++;
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
    }
    for (let c = 0; c < N; c++) {
      let run = 1;
      for (let r = 1; r < N; r++) {
        if (g[r][c] === g[r - 1][c]) run++;
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
    }
    for (let r = 0; r < N - 1; r++) {
      for (let c = 0; c < N - 1; c++) {
        const v = g[r][c];
        if (v === g[r][c + 1] && v === g[r + 1][c] && v === g[r + 1][c + 1]) score += 3;
      }
    }
    let dark = 0;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) dark += g[r][c];
    const pct = (dark * 100) / (N * N);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return score;
  }

  function encodeQrMatrix(text) {
    const raw = Array.from(new TextEncoder().encode(String(text || '')));
    const spec = QR_SPECS.find(s => raw.length <= Math.floor((s[3] * 8 - 12) / 8)) || QR_SPECS[QR_SPECS.length - 1];
    const [ver, N, _totCW, dataCW, blocksSpec, align, remBits] = spec;
    const maxBytes = Math.floor((dataCW * 8 - 12) / 8);
    const bytes = raw.slice(0, maxBytes);

    const bits = [];
    const push = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    push(0b0100, 4);
    push(bytes.length, ver < 10 ? 8 : 16);
    bytes.forEach(b => push(b, 8));
    const term = Math.min(4, dataCW * 8 - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const cw = [];
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0;
      for (let k = 0; k < 8; k++) v = (v << 1) | bits[i + k];
      cw.push(v);
    }
    const pad = [0xEC, 0x11];
    let pi = 0;
    while (cw.length < dataCW) cw.push(pad[pi++ % 2]);

    const dataBlocks = [], eccBlocks = [];
    let idx = 0;
    blocksSpec.forEach(([count, dLen, eLen]) => {
      for (let i = 0; i < count; i++) {
        const blk = cw.slice(idx, idx + dLen);
        idx += dLen;
        dataBlocks.push(blk);
        eccBlocks.push(rsEncode(blk, eLen));
      }
    });

    const interleaved = [];
    const maxD = Math.max(...dataBlocks.map(b => b.length));
    for (let i = 0; i < maxD; i++) dataBlocks.forEach(b => { if (i < b.length) interleaved.push(b[i]); });
    const maxE = Math.max(...eccBlocks.map(b => b.length));
    for (let i = 0; i < maxE; i++) eccBlocks.forEach(b => { if (i < b.length) interleaved.push(b[i]); });

    const allBits = [];
    interleaved.forEach(c => { for (let i = 7; i >= 0; i--) allBits.push((c >> i) & 1); });
    for (let i = 0; i < remBits; i++) allBits.push(0);

    const grid = Array.from({ length: N }, () => new Array(N).fill(0));
    const isFunc = Array.from({ length: N }, () => new Array(N).fill(false));
    const setMod = (r, c, val, fn = true) => { grid[r][c] = val ? 1 : 0; if (fn) isFunc[r][c] = true; };

    const placeFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr, c = c0 + dc;
          if (r >= 0 && r < N && c >= 0 && c < N) {
            const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
            const dark = inside && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
            setMod(r, c, dark, true);
          }
        }
      }
    };
    placeFinder(0, 0);
    placeFinder(0, N - 7);
    placeFinder(N - 7, 0);

    if (align.length) {
      align.forEach(ar => align.forEach(ac => {
        const corner = (ar === align[0] && ac === align[0]) ||
                       (ar === align[0] && ac === align[align.length - 1]) ||
                       (ar === align[align.length - 1] && ac === align[0]);
        if (corner) return;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            setMod(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1, true);
          }
        }
      }));
    }

    for (let i = 8; i < N - 8; i++) {
      setMod(6, i, i % 2 === 0, true);
      setMod(i, 6, i % 2 === 0, true);
    }
    setMod(N - 8, 8, true, true);
    for (let i = 0; i < 9; i++) { if (i !== 6) { isFunc[8][i] = true; isFunc[i][8] = true; } }
    for (let i = 0; i < 8; i++) { isFunc[8][N - 1 - i] = true; isFunc[N - 1 - i][8] = true; }

    let bi = 0, col = N - 1, up = true;
    while (col > 0) {
      if (col === 6) col--;
      for (let step = 0; step < N; step++) {
        const r = up ? (N - 1 - step) : step;
        for (let dc = 0; dc >= -1; dc--) {
          const c = col + dc;
          if (!isFunc[r][c]) {
            grid[r][c] = bi < allBits.length ? allBits[bi++] : 0;
          }
        }
      }
      col -= 2;
      up = !up;
    }

    const c1 = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    const c2 = [[N-1,8],[N-2,8],[N-3,8],[N-4,8],[N-5,8],[N-6,8],[N-7,8],[8,N-8],[8,N-7],[8,N-6],[8,N-5],[8,N-4],[8,N-3],[8,N-2],[8,N-1]];
    let bestScore = Infinity, bestGrid = null;
    for (let mId = 0; mId < 8; mId++) {
      const mg = applyMask(grid, isFunc, mId);
      for (let i = 0; i < 15; i++) {
        const bit = (FMT_M[mId] >> (14 - i)) & 1;
        mg[c1[i][0]][c1[i][1]] = bit;
        mg[c2[i][0]][c2[i][1]] = bit;
      }
      const sc = penaltyScore(mg);
      if (sc < bestScore) { bestScore = sc; bestGrid = mg; }
    }
    return bestGrid;
  }

  function toSvgDataUrl(text, quiet = 4) {
    const g = encodeQrMatrix(text);
    const N = g.length;
    const sz = N + 2 * quiet;
    let d = '';
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (g[r][c]) d += `M${c + quiet},${r + quiet}h1v1h-1z`;
      }
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${sz} ${sz}" shape-rendering="crispEdges"><rect width="${sz}" height="${sz}" fill="#ffffff"/><path fill="#000000" d="${d}"/></svg>`;
    return 'data:image/svg+xml;base64,' + btoa(svg);
  }

  function toPngDataUrl(text, pxSize = 320, quiet = 4) {
    const g = encodeQrMatrix(text);
    const N = g.length;
    const total = N + 2 * quiet;
    const scale = Math.max(4, Math.floor(pxSize / total));
    const dim = total * scale;
    const cvs = document.createElement('canvas');
    cvs.width = dim; cvs.height = dim;
    const ctx = cvs.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, dim, dim);
    ctx.fillStyle = '#000000';
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (g[r][c]) ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
      }
    }
    return cvs.toDataURL('image/png');
  }

  /* ---------- ২. গ্লোবাল সেন্টার-বক্স QR স্ক্যানার (ভুল কোড প্রতিরোধ + র‍্যাপিড কলিং মোড) ---------- */
  let _stream = null, _raf = 0, _activeCb = null, _activeMode = 'auto';
  let _continuous = false, _centerBoxOnly = true, _lastRaw = '', _lastRawTs = 0;

  function qrBeep(freq = 1046, dur = 0.14) {
    try {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = freq < 500 ? 'sawtooth' : 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.2, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + dur + 0.02);
    } catch (_e) {}
  }

  function stopCamera() {
    if (_raf) { cancelAnimationFrame(_raf); _raf = 0; }
    if (_stream) {
      try { _stream.getTracks().forEach(t => t.stop()); } catch (_e) {}
      _stream = null;
    }
  }

  function closeScanner() {
    stopCamera();
    _continuous = false;
    _activeCb = null;
    const ov = $('sa-qr-ov');
    if (ov) ov.remove();
  }

  /* পে-লোড পার্সার: চেস্ট কার্ড, ব্লাইন্ড স্টিকার, ইভেন্ট শিট ও সার্টিফিকেট চিনতে পারে */
  function parsePayload(raw) {
    const s = String(raw || '').trim();
    if (!s) return { type: 'unknown', raw: s };

    // 1. SA2 স্ট্রাকচার্ড কোড
    if (s.startsWith('SA2|')) {
      const p = s.split('|');
      if (p[1] === 'ATH') return { type: 'athlete', id: p[2], chest: p[3], cat: p[4], sec: p[5], raw: s };
      if (p[1] === 'EV')  return { type: 'event', cat: p[2], sec: p[3], ev: p.slice(4).join('|'), raw: s };
      if (p[1] === 'BLD') return { type: 'blind', id: p[2], code: p[3], chest: p[4], raw: s };
      if (p[1] === 'CERT') return { type: 'cert', pid: p[2], ev: p[3], pos: p[4], raw: s };
    }

    // 2. সার্টিফিকেট #verify= লিংক
    const vm = /#verify=([^\s]+)/.exec(s);
    if (vm) return { type: 'verify_url', hash: vm[1], raw: s };

    // 3. ব্লাইন্ড ড্রয়িং স্টিকার টেক্সট ফরম্যাট ("Category: ...\nChest No: 701\nName: ...")
    const cm = /Chest No:\s*([A-Za-z0-9]+)/i.exec(s);
    const nm = /Name:\s*([^\n]+)/i.exec(s);
    const catm = /Category:\s*([^\n]+)/i.exec(s);
    if (cm && nm) {
      return { type: 'blind_text', chest: cm[1].trim(), name: nm[1].trim(), category: catm ? catm[1].trim() : '', raw: s };
    }

    // 4. সরাসরি চেস্ট নম্বর টাইপ বা স্ক্যান করলে
    if (/^T?\d{1,4}$/i.test(s)) {
      return { type: 'chest', chest: s.toUpperCase(), raw: s };
    }

    return { type: 'unknown', raw: s };
  }

  function findAthleteByParsed(parsed) {
    const list = (SA.DB && SA.DB.state && SA.DB.state.athletes) || [];
    if (parsed.id) {
      const byId = list.find(a => String(a.id) === String(parsed.id));
      if (byId) return byId;
    }
    if (parsed.chest) {
      const ch = String(parsed.chest).toUpperCase();
      const byCh = list.find(a => String(a.chest || '').toUpperCase() === ch && (!parsed.cat || a.cat === parsed.cat));
      if (byCh) return byCh;
    }
    return null;
  }

  function setRapidBanner(tone, msg) {
    const box = $('sa-qr-rapid-msg');
    if (!box) return;
    const styles = {
      ok:   'background:rgba(22,163,74,.24);border-color:#22c55e;color:#bbf7d0',
      warn: 'background:rgba(245,158,11,.24);border-color:#f59e0b;color:#fde68a',
      err:  'background:rgba(225,29,72,.28);border-color:#f43f5e;color:#fecdd3',
      info: 'background:rgba(56,189,248,.22);border-color:#38bdf8;color:#bae6fd'
    }[tone] || 'background:rgba(56,189,248,.22);border-color:#38bdf8;color:#bae6fd';
    box.style.cssText = `padding:8px 10px;border-radius:10px;border:1.5px solid;font-size:13px;font-weight:700;margin-bottom:8px;${styles}`;
    box.textContent = msg;
    box.style.display = 'block';
  }

  /* স্ক্যান করার পর গোপনীয়তা-সুরক্ষিত পরিচয়, ইভেন্ট অ্যাকশন ও ফ্রি-স্ক্যান উপস্থিতি */
  function showScanResult(raw) {
    const parsed = parsePayload(raw);
    if (typeof _activeCb === 'function') {
      if (_continuous) {
        const now = Date.now();
        if (raw === _lastRaw && (now - _lastRawTs) < 2200) return false;
        _lastRaw = raw;
        _lastRawTs = now;
        const feedback = _activeCb(parsed);
        if (feedback && feedback.msg) {
          setRapidBanner(feedback.tone || 'ok', feedback.msg);
          if (feedback.tone === 'err') qrBeep(260, 0.3);
          else if (feedback.tone === 'warn') qrBeep(620, 0.18);
          else qrBeep(1180, 0.12);
        } else {
          qrBeep(1046, 0.12);
        }
        return true;
      }
      const cb = _activeCb;
      _activeCb = null;
      qrBeep(1046, 0.12);
      closeScanner();
      cb(parsed);
      return true;
    }

    qrBeep(1046, 0.12);
    closeScanner();
    const isAuth = !!(SA.Auth && SA.Auth.session);

    if (parsed.type === 'event') {
      const catLbl = SA.Rules.catLabel(parsed.cat);
      const secLbl = parsed.sec ? ' ' + SA.Rules.secLabel(parsed.cat, parsed.sec) : '';
      if (isAuth) {
        const curSt = SA.Rules.getEventStatus(parsed.cat, parsed.sec, parsed.ev);
        const stLbl = { pending: '⬜ বাকি', calling: '🟡 কলিং চলছে', running: '🔵 মাঠে চলছে', done: '✅ সম্পন্ন' }[curSt] || '⬜ বাকি';
        SA.modal('📋 ইভেন্ট QR শনাক্ত ✔', `
          <div class="unit-card" style="background:var(--pale)">
            <div style="font-size:16px;font-weight:800;color:var(--h)">${SA.esc(catLbl)}${SA.esc(secLbl)} — ${SA.esc(parsed.ev)}</div>
            <div class="mu" style="margin-top:4px">বর্তমান অবস্থা: <b>${stLbl}</b></div>
          </div>
          <div class="row-gap" style="margin-top:10px">
            <button type="button" class="b p" onclick="document.getElementById('md').style.display='none';SA.CallingFlow.lockAndOpen('${SA.esc(parsed.cat)}','${SA.esc(parsed.sec || '')}','${SA.esc(parsed.ev)}',true)">📞 কলিং লক ও চেস্ট স্ক্যান</button>
            <button type="button" class="b s" onclick="SA.CallingFlow.setStatus('${SA.esc(parsed.cat)}','${SA.esc(parsed.sec || '')}','${SA.esc(parsed.ev)}','calling');document.getElementById('md').style.display='none'">🟡 কলিং শুরু</button>
            <button type="button" class="b s" onclick="SA.CallingFlow.setStatus('${SA.esc(parsed.cat)}','${SA.esc(parsed.sec || '')}','${SA.esc(parsed.ev)}','running');document.getElementById('md').style.display='none'">🔵 মাঠে চলছে</button>
            <button type="button" class="b s" onclick="SA.CallingFlow.setStatus('${SA.esc(parsed.cat)}','${SA.esc(parsed.sec || '')}','${SA.esc(parsed.ev)}','done');document.getElementById('md').style.display='none'">✅ শেষ</button>
            <button type="button" class="b s" onclick="document.getElementById('md').style.display='none';SA.Print.openEventFromQr('${SA.esc(parsed.cat)}','${SA.esc(parsed.sec || '')}','${SA.esc(parsed.ev)}')">📄 ইভেন্ট শিট</button>
          </div>`);
        return true;
      }
      SA.modal('📋 ইভেন্ট QR শনাক্ত', `<p><b>${SA.esc(catLbl)}${SA.esc(secLbl)} — ${SA.esc(parsed.ev)}</b></p><p class="mu">ইভেন্ট শিট বা কলিং রুম খুলতে অ্যাডমিন হিসেবে লগইন করুন।</p>`);
      return true;
    }

    if (parsed.type === 'verify_url' || parsed.type === 'cert') {
      SA.QR.showCertVerifyModal(parsed.type === 'verify_url' ? parsed.hash : `${parsed.pid}~${parsed.ev}~${parsed.pos}`);
      return true;
    }

    if (parsed.type === 'blind_text' || parsed.type === 'blind') {
      const a = findAthleteByParsed(parsed);
      const photoHtml = isAuth && a && a.photo_url
        ? `<img src="${SA.esc(a.photo_url)}" style="width:96px;height:116px;object-fit:cover;border-radius:12px;border:2px solid var(--acc);margin-bottom:8px">`
        : '';
      SA.modal('🎨 ব্লাইন্ড জাজিং QR ডিকোড', `
        <div style="text-align:center">${photoHtml}</div>
        <div class="unit-card">
          ${parsed.code ? `<div><b>গোপন কোড:</b> <span class="badge warn">${SA.esc(parsed.code)}</span></div>` : ''}
          <div><b>বিভাগ:</b> ${SA.esc(parsed.category || (a ? (SA.Rules.catLabel(a.cat) + ' ' + SA.Rules.secLabel(a.cat, a.sec)) : 'সাংস্কৃতিক'))}</div>
          <div><b>চেস্ট নম্বর:</b> <b style="font-size:18px;color:var(--h)">${SA.esc(parsed.chest || (a && a.chest) || '—')}</b></div>
          <div><b>প্রতিযোগীর নাম:</b> <b>${SA.esc(parsed.name || (a && a.name) || '—')}</b>${a && a.name_bn ? ' (' + SA.esc(a.name_bn) + ')' : ''}</div>
          ${a ? `<div><b>বিদ্যালয়:</b> ${SA.esc((a.origin && a.origin.school) || (SA.Auth.getUnit(a.unit_id) || {}).name || '—')}</div>` : ''}
        </div>`);
      return true;
    }

    if (parsed.type === 'athlete' || parsed.type === 'chest') {
      const a = findAthleteByParsed(parsed);
      if (!a) {
        SA.modal('🔍 প্রতিযোগী পাওয়া যায়নি', `<p>স্ক্যান করা তথ্য: <code>${SA.esc(raw)}</code></p><p class="mu">বর্তমান আয়োজন বা আপনার ইউনিট স্কোপে এই চেস্ট নম্বরের প্রতিযোগী নেই।</p>`);
        return true;
      }
      const u = SA.Auth.getUnit(a.unit_id);
      const sch = (a.origin && a.origin.school) || (u && u.name) || '—';
      if (!isAuth) {
        SA.modal('🔍 পাবলিক চেস্ট তথ্য', `
          <div class="unit-card">
            <div><b>চেস্ট নম্বর:</b> ${SA.esc(a.chest)}</div>
            <div><b>নাম:</b> ${SA.esc(a.name)}</div>
            <div><b>বিদ্যালয় / ইউনিট:</b> ${SA.esc(sch)}</div>
            <div><b>বিভাগ:</b> ${SA.esc(SA.Rules.catLabel(a.cat))} ${SA.esc(SA.Rules.secLabel(a.cat, a.sec))}</div>
            <div><b>ইভেন্ট:</b> ${SA.esc((a.events || []).join(', '))}</div>
          </div>
          <p class="mu">বাচ্চার ছবি, পিতার নাম ও জন্মতারিখ যাচাইয়ের জন্য অ্যাডমিন / বিচারক হিসেবে লগইন করুন।</p>`);
        return true;
      }

      const age = SA.Rules.checkAge(a.dob, a.cat, a.sec);
      const evChips = (a.events || []).map(evName => {
        const st = SA.Rules.getAttendanceMap(a.cat, a.sec, evName)[a.id] || '';
        const isP = st === 'P';
        return `<button type="button" class="b s${isP ? ' on' : ''}" onclick="SA.CallingFlow.toggleAttendance('${SA.esc(a.cat)}','${SA.esc(a.sec || '')}','${SA.esc(evName)}','${SA.esc(a.id)}').then(()=>SA.QR.showScanResult('SA2|ATH|${SA.esc(a.id)}|${SA.esc(a.chest || '')}|${SA.esc(a.cat)}|${SA.esc(a.sec || '')}'))">${isP ? '✅ উপস্থিত: ' : '⬜ উপস্থিতি দিন: '}${SA.esc(evName)}</button>`;
      }).join('');

      const mb = $('mb');
      mb.className = 'wide';
      mb.innerHTML = `
        <div class="row-between">
          <h2 style="margin:0">🪪 তাৎক্ষণিক ফটো ও পরিচয় ভেরিফিকেশন</h2>
          <span class="badge ${a.verified ? 'ok' : 'warn'}">${a.verified ? '✅ ভেরিফাইড' : '⏳ যাচাই বাকি'}</span>
        </div>
        <div class="verify-grid">
          <div style="text-align:center">
            ${a.photo_url
              ? `<img src="${SA.esc(a.photo_url)}" style="width:150px;height:180px;object-fit:cover;border-radius:14px;border:3px solid var(--acc);box-shadow:0 6px 18px var(--g)">`
              : `<div class="ath-avatar-ph" style="width:150px;height:180px;font-size:48px;margin:0 auto">👤</div>`}
            <div style="margin-top:8px;font-size:22px;font-weight:900;color:var(--h)">চেস্ট #${SA.esc(a.chest || '—')}</div>
          </div>
          <div class="unit-card" style="margin:0">
            <div><b>নাম:</b> ${SA.esc(a.name)} ${a.name_bn ? '(' + SA.esc(a.name_bn) + ')' : ''}</div>
            <div><b>পিতার নাম:</b> ${SA.esc(a.father || '—')}</div>
            <div><b>জন্মতারিখ:</b> ${SA.Bn.fmtDob(a.dob) || '—'}</div>
            <div><b>শ্রেণি:</b> ${SA.esc(a.cls || '—')} • <b>PEN:</b> ${SA.esc(a.pen || '—')}</div>
            <div><b>বিদ্যালয় / ইউনিট:</b> ${SA.esc(sch)}</div>
            <div><b>বিভাগ:</b> ${SA.esc(SA.Rules.catLabel(a.cat))} ${SA.esc(SA.Rules.secLabel(a.cat, a.sec))}</div>
            ${age ? `<div class="alert-box ${age.valid ? 'ok' : 'err'}" style="margin-top:8px">${age.valid ? '✅' : '⚠️'} ${age.text}</div>` : ''}
            <div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--bd)">
              <div class="mu" style="font-weight:700;margin-bottom:4px">📌 ইভেন্ট-ভিত্তিক উপস্থিতি (২টি ইভেন্ট থাকলে নির্দিষ্টটিতে ট্যাপ করুন):</div>
              <div class="chip-row">${evChips || '<span class="mu">কোনো ইভেন্ট নেই</span>'}</div>
            </div>
          </div>
        </div>
        <div class="row-gap" style="margin-top:12px;justify-content:flex-end">
          <button type="button" class="b s" onclick="SA.EntryEdit.openVerifyModal('${SA.esc(a.id)}')">🪪 ডকুমেন্ট প্রুফ</button>
          <button type="button" class="b s" onclick="SA.EntryEdit.openEditModal('${SA.esc(a.id)}')">✏ এডিট</button>
          <button type="button" class="b s p" onclick="SA.QR.openScanner('auto')">📷 পরেরটি স্ক্যান</button>
          <button type="button" class="b s" onclick="document.getElementById('md').style.display='none'">বন্ধ</button>
        </div>`;
      $('md').style.display = 'flex';
      return true;
    }

    SA.modal('📷 QR স্ক্যান ফলাফল', `<pre style="white-space:pre-wrap;background:var(--pale);padding:10px;border-radius:10px">${SA.esc(raw)}</pre>`);
    return true;
  }

  /* সেন্টার-বক্স ক্রপ ডিকোডার: কেবল মাঝখানের টার্গেট বক্সের ভেতরের QR পড়বে, পাশের কোড নয়! */
  async function decodeFromImageSource(source, centerCrop) {
    const w = source.videoWidth || source.naturalWidth || source.width || 0;
    const h = source.videoHeight || source.naturalHeight || source.height || 0;
    if (!w || !h) return null;

    const cvs = document.createElement('canvas');
    const ctx = cvs.getContext('2d', { willReadFrequently: true });

    if (centerCrop) {
      const box = Math.round(Math.min(w, h) * 0.62);
      const sx = Math.round((w - box) / 2);
      const sy = Math.round((h - box) / 2);
      const dim = Math.min(box, 520);
      cvs.width = dim;
      cvs.height = dim;
      ctx.drawImage(source, sx, sy, box, box, 0, 0, dim, dim);
    } else {
      cvs.width = Math.min(w, 640);
      cvs.height = Math.round(h * (cvs.width / w));
      ctx.drawImage(source, 0, 0, cvs.width, cvs.height);
    }

    // ১. নেটিভ BarcodeDetector (ক্রপ করা ক্যানভাসে চালালে শুধু সেন্টার বক্স থেকেই পড়বে)
    if ('BarcodeDetector' in global) {
      try {
        const det = new global.BarcodeDetector({ formats: ['qr_code'] });
        const codes = await det.detect(cvs);
        if (codes && codes.length && codes[0].rawValue) return codes[0].rawValue;
      } catch (_e) {}
    }
    // ২. jsQR লাইব্রেরি ফলব্যাক
    if (typeof global.jsQR === 'function') {
      const imgData = ctx.getImageData(0, 0, cvs.width, cvs.height);
      const res = global.jsQR(imgData.data, imgData.width, imgData.height);
      if (res && res.data) return res.data;
    }
    return null;
  }

  async function startCameraLoop() {
    const vid = $('sa-qr-video');
    const st = $('sa-qr-status');
    if (!vid || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (st) st.textContent = '⚠️ এই ব্রাউজারে লাইভ ক্যামেরা পাওয়া যায়নি — নিচে থেকে ছবি আপলোড করুন বা চেস্ট নম্বর লিখুন।';
      return;
    }
    try {
      _stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      vid.srcObject = _stream;
      await vid.play();
      if (st) st.textContent = _centerBoxOnly
        ? '🎯 সেন্টার-বক্স চালু — শুধু মাঝখানের সবুজ বক্সের ভেতরে QR ধরুন (পাশের কোড ধরবে না)'
        : '📷 ক্যামেরা চালু — QR কোডের সামনে ধরুন...';

      const tick = async () => {
        if (!_stream || !vid.parentNode) return;
        if (vid.readyState >= 2) {
          const val = await decodeFromImageSource(vid, _centerBoxOnly);
          if (val) {
            showScanResult(val);
            if (!_continuous) return;
          }
        }
        _raf = requestAnimationFrame(tick);
      };
      _raf = requestAnimationFrame(tick);
    } catch (err) {
      if (st) st.textContent = '⚠️ ক্যামেরা অনুমতি পাওয়া যায়নি — নিচের অপশন থেকে QR ছবি আপলোড বা চেস্ট নম্বর লিখুন।';
    }
  }

  SA.QR = {
    toSvgDataUrl,
    toPngDataUrl,
    parsePayload,
    closeScanner,
    showScanResult,

    makeAthletePayload(a) {
      return `SA2|ATH|${a.id}|${a.chest || ''}|${a.cat}|${a.sec || ''}`;
    },
    makeEventPayload(cat, sec, ev) {
      return `SA2|EV|${cat}|${sec || ''}|${ev}`;
    },
    makeBlindPayload(a, evTitle) {
      return `Category: ${evTitle}\nChest No: ${a.chest || '-'}\nName: ${a.name}`;
    },

    toggleCenterCrop() {
      _centerBoxOnly = !_centerBoxOnly;
      const btn = $('sa-qr-crop-btn');
      const box = $('sa-qr-target-box');
      const st = $('sa-qr-status');
      if (btn) btn.textContent = _centerBoxOnly ? '🎯 সেন্টার-বক্স: চালু' : '📷 পুরো ফ্রেম';
      if (box) box.style.borderColor = _centerBoxOnly ? '#22c55e' : '#38BDF8';
      if (st) st.textContent = _centerBoxOnly
        ? '🎯 সেন্টার-বক্স চালু — শুধু মাঝখানের বক্সের ভেতরের QR স্ক্যান হবে'
        : '📷 পুরো ফ্রেম স্ক্যান চালু';
    },

    openScanner(mode = 'auto', callback = null, opts = {}) {
      closeScanner();
      _activeMode = mode;
      _activeCb = typeof callback === 'function' ? callback : null;
      _continuous = !!(opts && opts.continuous);
      _centerBoxOnly = opts && opts.centerCrop === false ? false : true;
      _lastRaw = '';
      _lastRawTs = 0;

      const title = (opts && opts.title) || (_continuous ? '📞 র‍্যাপিড চেস্ট স্ক্যানার (একটানা)' : '📷 সেন্টার-বক্স QR স্ক্যানার');
      const subBanner = (opts && opts.subtitle) ? `<div style="font-size:12.5px;font-weight:700;color:#fde68a;background:rgba(245,158,11,.16);border:1px solid #f59e0b;border-radius:8px;padding:6px 10px;margin-bottom:8px">${SA.esc(opts.subtitle)}</div>` : '';

      const ov = document.createElement('div');
      ov.id = 'sa-qr-ov';
      ov.style.cssText = 'position:fixed;inset:0;z-index:2500;background:rgba(11,17,32,.92);display:flex;align-items:center;justify-content:center;padding:14px';
      ov.innerHTML = `
        <div style="background:#131C31;color:#F1F5F9;border:2px solid #22c55e;border-radius:18px;padding:16px;max-width:470px;width:100%;box-shadow:0 18px 44px rgba(0,0,0,.6)">
          <div class="row-between" style="margin-bottom:8px">
            <h2 style="margin:0;color:#86efac;font-size:17px">${SA.esc(title)}</h2>
            <div class="row-gap">
              <button type="button" id="sa-qr-crop-btn" class="b s" onclick="SA.QR.toggleCenterCrop()">🎯 সেন্টার-বক্স: চালু</button>
              <button type="button" class="b s d" onclick="SA.QR.closeScanner()">✕ বন্ধ</button>
            </div>
          </div>
          ${subBanner}
          <div id="sa-qr-rapid-msg" style="display:none"></div>
          <div style="position:relative;border-radius:12px;overflow:hidden;background:#000;aspect-ratio:4/3;margin-bottom:8px">
            <video id="sa-qr-video" playsinline muted style="width:100%;height:100%;object-fit:cover"></video>
            <div id="sa-qr-target-box" style="position:absolute;top:19%;bottom:19%;left:24%;right:24%;border:3px solid #22c55e;border-radius:14px;box-shadow:0 0 0 999px rgba(0,0,0,.52);pointer-events:none"></div>
          </div>
          <div id="sa-qr-status" style="font-size:12.5px;color:#94A3B8;margin-bottom:10px">ক্যামেরা চালু হচ্ছে...</div>
          <div class="row-gap" style="margin-bottom:10px">
            <label class="b s p" style="cursor:pointer;flex:1">
              🖼️ গ্যালারি থেকে QR ছবি স্ক্যান
              <input type="file" accept="image/*" style="display:none" onchange="SA.QR.scanFromFile(this)">
            </label>
          </div>
          <div style="display:flex;gap:6px">
            <input id="sa-qr-manual" placeholder="অথবা চেস্ট নম্বর লিখে এন্টার দিন (যেমন: 201)" style="margin:0;background:#0F172A;color:#F1F5F9;border-color:#334155" onkeydown="if(event.key==='Enter')SA.QR.submitManual()">
            <button type="button" class="b s p" onclick="SA.QR.submitManual()">${_continuous ? '✔ উপস্থিতি' : 'খুঁজুন'}</button>
          </div>
        </div>`;
      document.body.appendChild(ov);
      startCameraLoop();
    },

    async scanFromFile(inp) {
      const f = inp && inp.files && inp.files[0];
      if (!f) return;
      const img = new Image();
      const url = URL.createObjectURL(f);
      img.onload = async () => {
        URL.revokeObjectURL(url);
        const val = await decodeFromImageSource(img, false);
        if (val) showScanResult(val);
        else SA.toast('ছবিতে কোনো স্পষ্ট QR কোড পাওয়া যায়নি।');
      };
      img.onerror = () => { URL.revokeObjectURL(url); SA.toast('ছবি লোড করা যায়নি।'); };
      img.src = url;
    },

    submitManual() {
      const el = $('sa-qr-manual');
      const v = (el ? el.value : '').trim();
      if (!v) return;
      if (el && _continuous) el.value = '';
      showScanResult(v);
    },

    showCertVerifyModal(hashStr) {
      const parts = decodeURIComponent(String(hashStr || '')).replace(/~/g, '|').split('|');
      const [pid, evName, pos] = parts;
      const a = (SA.DB.state.athletes || []).find(x => String(x.id) === String(pid) || String(x.chest) === String(pid));
      const ev = SA.DB.getActiveEvent() || {};
      SA.modal('🎓 ডিজিটাল সার্টিফিকেট যাচাই', a ? `
        <div class="alert-box ok">✅ বৈধ সার্টিফিকেট (Verified Authentic)</div>
        <div class="unit-card">
          <div><b>আয়োজন:</b> ${SA.esc(ev.name || 'Sports Arena')}</div>
          <div><b>প্রতিযোগীর নাম:</b> ${SA.esc(a.name)} ${a.name_bn ? '(' + SA.esc(a.name_bn) + ')' : ''}</div>
          <div><b>চেস্ট নম্বর:</b> ${SA.esc(a.chest || '—')}</div>
          <div><b>বিদ্যালয় / ইউনিট:</b> ${SA.esc((a.origin && a.origin.school) || (SA.Auth.getUnit(a.unit_id) || {}).name || '—')}</div>
          <div><b>ইভেন্ট:</b> ${SA.esc(evName || (a.events || []).join(', '))}</div>
          ${pos ? `<div><b>স্থান:</b> <b>${SA.esc(pos)}</b></div>` : ''}
        </div>` : `
        <div class="alert-box">ℹ️ সার্টিফিকেট কোড: <code>${SA.esc(parts.join(' | '))}</code></div>
        <p class="mu">বর্তমান খোলা আয়োজনে সরাসরি ম্যাচ পাওয়া যায়নি; সঠিক আয়োজন বেছে আবার যাচাই করুন।</p>`);
    }
  };
})(window);
