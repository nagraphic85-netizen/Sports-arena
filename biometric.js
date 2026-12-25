/* ============================================================================
   Sports Arena v2.11 — ফিঙ্গারপ্রিন্ট / ফেস-লক (WebAuthn) লগইন ও অ্যাপ লক মডিউল
   ============================================================================ */
(function (global) {
  'use strict';

  const SA = (global.SA = global.SA || {});
  const CFG_KEY = 'sa_v2_biometric_v1';
  const UNLOCK_KEY = 'sa_v2_bio_unlocked';
  const $ = id => document.getElementById(id);

  let _platformAvailable = null;
  let _hiddenAt = 0;
  let _previewMode = false;

  function b64uEncode(buf) {
    const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  function b64uDecode(str) {
    const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
    const b64 = String(str || '').replace(/-/g, '+').replace(/_/g, '/') + pad;
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function randBytes(n) {
    const arr = new Uint8Array(n);
    if (global.crypto && crypto.getRandomValues) crypto.getRandomValues(arr);
    else for (let i = 0; i < n; i++) arr[i] = (Math.random() * 256) | 0;
    return arr;
  }

  function loadCfg() {
    try {
      const raw = localStorage.getItem(CFG_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_e) {
      return {};
    }
  }

  function saveCfg(cfg) {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg || {})); } catch (_e) {}
  }

  function isLocalFileProtocol() {
    const p = (global.location && global.location.protocol) || '';
    return p === 'file:' || p === 'content:' || p === 'about:' || p === 'data:';
  }

  function isSecureWebAuthn() {
    return !!(
      !isLocalFileProtocol() &&
      global.isSecureContext &&
      global.PublicKeyCredential &&
      navigator.credentials &&
      typeof navigator.credentials.create === 'function'
    );
  }

  async function checkPlatformSensor() {
    if (!isSecureWebAuthn()) { _platformAvailable = false; return false; }
    if (_platformAvailable !== null) return _platformAvailable;
    try {
      if (typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
        const probe = PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        const timer = new Promise(ok => setTimeout(() => ok(true), 1200));
        _platformAvailable = !!(await Promise.race([probe, timer]));
      } else {
        _platformAvailable = true;
      }
    } catch (_e) {
      _platformAvailable = false;
    }
    return _platformAvailable;
  }

  async function enrollWebAuthn({ userId, userName, displayName }) {
    if (!isSecureWebAuthn()) {
      throw new Error('আপনি এখন লোকাল ফাইল থেকে অ্যাপটি দেখছেন। ব্রাউজারের নিরাপত্তার নিয়মে আসল ফোনের ফিঙ্গারপ্রিন্ট সেন্সর কেবল লাইভ HTTPS লিংকে (যেমন https://sports-arena.nagraphic85.workers.dev) চালু হয়। ZIP ফাইলটি সাইটে আপলোড করে খুললে সাথে সাথে ফিঙ্গারপ্রিন্ট পপ-আপ আসবে।');
    }

    const enc = new TextEncoder();
    const publicKey = {
      challenge: randBytes(32),
      rp: { name: SA.CONFIG.APP_NAME || 'Sports Arena' },
      user: {
        id: enc.encode(String(userId || 'sa_user').slice(0, 64)),
        name: String(userName || 'sports-arena-user'),
        displayName: String(displayName || 'Sports Arena User')
      },
      pubKeyCredParams: [
        { type: 'public-key', alg: -7 },   // ES256
        { type: 'public-key', alg: -257 }  // RS256
      ],
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        userVerification: 'required',
        residentKey: 'discouraged',
        requireResidentKey: false
      },
      timeout: 60000,
      attestation: 'none'
    };

    const cred = await navigator.credentials.create({ publicKey });
    if (!cred || !cred.rawId) throw new Error('ফিঙ্গারপ্রিন্ট নিবন্ধন বাতিল বা অসম্পূর্ণ হয়েছে।');
    return b64uEncode(cred.rawId);
  }

  async function verifyWebAuthn(credId) {
    if (!isSecureWebAuthn()) {
      throw new Error('আসল ফিঙ্গারপ্রিন্ট যাচাই করতে লাইভ HTTPS ওয়েবসাইট প্রয়োজন।');
    }
    if (!credId) throw new Error('কোনো ফিঙ্গারপ্রিন্ট নিবন্ধিত নেই।');

    const publicKey = {
      challenge: randBytes(32),
      allowCredentials: [{
        type: 'public-key',
        id: b64uDecode(credId),
        transports: ['internal']
      }],
      userVerification: 'required',
      timeout: 60000
    };

    const assertion = await navigator.credentials.get({ publicKey });
    if (!assertion) throw new Error('ফিঙ্গারপ্রিন্ট মেলেনি।');
    return true;
  }

  function friendlyErr(err) {
    const name = err && err.name ? String(err.name) : '';
    const msg = err && err.message ? String(err.message) : '';
    if (name === 'NotAllowedError') return 'ফিঙ্গারপ্রিন্ট যাচাই বাতিল করা হয়েছে বা ফোনে স্ক্রিন-লক/ফিঙ্গারপ্রিন্ট সেট করা নেই।';
    if (name === 'InvalidStateError') return 'এই ডিভাইসে ফিঙ্গারপ্রিন্ট ইতিমধ্যেই নিবন্ধিত আছে।';
    if (name === 'NotSupportedError') return 'এই ব্রাউজারে প্ল্যাটফর্ম ফিঙ্গারপ্রিন্ট সাপোর্ট পাওয়া যায়নি (Google Chrome বা Safari ব্যবহার করুন)।';
    if (name === 'SecurityError') return 'নিরাপত্তা নীতি: ফিঙ্গারপ্রিন্ট কেবল লাইভ HTTPS ওয়েবসাইটে কাজ করে।';
    return msg || 'ফিঙ্গারপ্রিন্ট প্রক্রিয়া সম্পন্ন হয়নি।';
  }

  function setModalStatus(type, text) {
    const el = $('bio-modal-status');
    if (!el) return;
    el.className = `alert-box${type === 'ok' ? ' ok' : type === 'err' ? ' err' : ''}`;
    el.style.display = 'block';
    el.innerHTML = text;
  }

  function ensureLockOverlay() {
    let el = $('sa-lock');
    if (!el) {
      el = document.createElement('div');
      el.id = 'sa-lock';
      document.body.appendChild(el);
    }
    return el;
  }

  function renderLockOverlay(preview) {
    _previewMode = !!preview;
    const cfg = loadCfg();
    const el = ensureLockOverlay();
    const logoSrc = (SA.Theme && SA.Theme.logoSrc) ? SA.Theme.logoSrc() : ((typeof global.SA_ASSET === 'function') ? global.SA_ASSET('logo-na.png') : 'logo-na.png');
    const hasBio = !!(cfg.credId && isSecureWebAuthn());
    const hasPin = !!cfg.backupPinHash;

    el.innerHTML = `
      <div class="lock-card">
        <img class="lock-logo" src="${logoSrc}" alt="Sports Arena">
        <h2>🔒 Sports Arena লক করা আছে</h2>
        <p class="mu">${preview
          ? 'টেস্ট প্রিভিউ মোড — লাইভ HTTPS-এ এখানে ট্যাপ করলেই ফোনের আসল ফিঙ্গারপ্রিন্ট সেন্সর চালু হবে।'
          : 'অ্যাপটি আনলক করতে আপনার ফোনের ফিঙ্গারপ্রিন্ট / ফেস-লক অথবা ব্যাকআপ পিন ব্যবহার করুন।'}</p>

        <button type="button" class="lock-fp-btn" onclick="SA.Biometric.unlockWithFingerprint()">
          <span class="fp-ico">👆</span>
          <span>${hasBio ? 'ফিঙ্গারপ্রিন্ট / ফেস-লক দিন' : (preview ? '👆 ডেমো ফিঙ্গারপ্রিন্ট ট্যাপ করুন' : 'ফিঙ্গারপ্রিন্ট যাচাই (HTTPS প্রয়োজন)')}</span>
        </button>

        <div id="sa-lock-msg" class="mu" style="min-height:22px;margin:8px 0;font-weight:700"></div>

        ${(hasPin || preview) ? `
          <div class="lock-pin-box">
            <input id="sa-lock-pin" type="password" inputmode="numeric" maxlength="8" placeholder="${preview && !hasPin ? 'ডেমো পিন: 1234' : 'ব্যাকআপ পিন দিন'}" onkeydown="if(event.key==='Enter')SA.Biometric.unlockWithBackupPin()">
            <button type="button" class="b p" style="width:100%" onclick="SA.Biometric.unlockWithBackupPin()">🔑 ব্যাকআপ পিন দিয়ে আনলক</button>
          </div>` : ''}

        ${preview ? `<button type="button" class="b s" style="margin-top:10px" onclick="SA.Biometric.hideLockScreen(true)">✕ প্রিভিউ বন্ধ করুন</button>` : ''}
      </div>
    `;
    el.classList.add('show');
  }

  SA.Biometric = {
    getConfig() {
      return loadCfg();
    },

    hasQuickLogin() {
      const cfg = loadCfg();
      return !!(cfg.credId && cfg.quickLogin && cfg.quickLogin.unitId);
    },

    isAppLockEnabled() {
      const cfg = loadCfg();
      return !!(cfg.appLock && (cfg.credId || cfg.backupPinHash));
    },

    isUnlockedInSession() {
      try { return sessionStorage.getItem(UNLOCK_KEY) === '1'; } catch (_e) { return false; }
    },

    markUnlocked() {
      try { sessionStorage.setItem(UNLOCK_KEY, '1'); } catch (_e) {}
    },

    /* অ্যাডমিন সেটিংস ট্যাবে (⚙️ আয়োজন ও কাস্টম ইভেন্ট) দেখানোর জন্য কার্ড */
    renderSettingsCard() {
      const cfg = loadCfg();
      const secure = isSecureWebAuthn();
      const statusTxt = cfg.credId
        ? '<span class="badge ok">👆 ফিঙ্গারপ্রিন্ট চালু আছে</span>'
        : '<span class="badge warn">ফিঙ্গারপ্রিন্ট এখনো সেট করা হয়নি</span>';
      const lockTxt = cfg.appLock
        ? '<span class="badge ok">🔒 অ্যাপ ওপেন লক চালু</span>'
        : '<span class="badge">অ্যাপ ওপেন লক বন্ধ</span>';

      return `
        <div class="unit-card${cfg.credId || cfg.appLock ? ' locked' : ''}">
          <h3>👆 ফিঙ্গারপ্রিন্ট (WebAuthn) লগইন ও অ্যাপ লক</h3>
          <div class="chip-row">${statusTxt}${lockTxt}</div>
          <p class="mu">${secure
            ? 'এই লাইভ HTTPS সাইটে আপনার ফোনের ফিঙ্গারপ্রিন্ট / ফেস-লক দিয়ে ১-ট্যাপ লগইন এবং অ্যাপ ওপেন লক সরাসরি সেট করতে পারবেন।'
            : 'লোকাল ফাইল থেকে দেখলে আসল ফিঙ্গারপ্রিন্ট সেন্সর ব্রাউজার ব্লক করে — তবে লাইভ HTTPS সাইটে আপলোড করলে সরাসরি কাজ করবে। নিচে ক্লিক করে সেটিংস ও প্রিভিউ দেখুন।'}</p>
          <div class="row-gap">
            <button type="button" class="b p s" onclick="SA.Biometric.openSettingsModal()">👆 ফিঙ্গারপ্রিন্ট সেট / পরিবর্তন করুন</button>
            <button type="button" class="b s" onclick="SA.Biometric.showLockScreen(true)">🧪 লক স্ক্রিন প্রিভিউ</button>
          </div>
        </div>`;
    },

    updateTopbarButton() {
      const btn = $('sa-bio-btn');
      const lockNowBtn = $('sa-lock-now-btn');
      const cfg = loadCfg();
      const active = !!(cfg.credId || cfg.appLock);
      const isLoggedIn = !!(SA.Auth && SA.Auth.session);
      if (btn) {
        btn.style.display = (isLoggedIn || active) ? 'inline-flex' : 'none';
        btn.textContent = active ? '👆 বায়োমেট্রিক ✔' : '👆 ফিঙ্গারপ্রিন্ট';
        btn.classList.toggle('on', active);
      }
      if (lockNowBtn) {
        lockNowBtn.style.display = this.isAppLockEnabled() ? 'inline-flex' : 'none';
      }
    },

    showLockScreen(preview) {
      if (!preview) {
        try { sessionStorage.removeItem(UNLOCK_KEY); } catch (_e) {}
      }
      renderLockOverlay(!!preview);
      const cfg = loadCfg();
      if (!preview && cfg.credId && isSecureWebAuthn()) {
        const spl = $('spl');
        const delay = (spl && spl.style.display !== 'none' && !spl.classList.contains('off')) ? 6300 : 350;
        setTimeout(() => {
          const lockEl = $('sa-lock');
          if (lockEl && lockEl.classList.contains('show') && !this.isUnlockedInSession()) {
            this.unlockWithFingerprint(true);
          }
        }, delay);
      }
    },

    hideLockScreen(fromPreview) {
      const el = $('sa-lock');
      if (el) el.classList.remove('show');
      if (!fromPreview) this.markUnlocked();
      _previewMode = false;
    },

    async unlockWithFingerprint(silentIfFail) {
      const msgEl = $('sa-lock-msg');
      const cfg = loadCfg();
      if (_previewMode && !isSecureWebAuthn()) {
        if (msgEl) { msgEl.style.color = '#4ade80'; msgEl.textContent = '✅ ডেমো ফিঙ্গারপ্রিন্ট মিলেছে! আনলক হচ্ছে...'; }
        setTimeout(() => {
          this.hideLockScreen(true);
          SA.toast('🔓 ডেমো ফিঙ্গারপ্রিন্টে আনলক সম্পন্ন ✔');
        }, 600);
        return;
      }
      try {
        if (msgEl) { msgEl.style.color = '#7dd3fc'; msgEl.textContent = '👆 ফিঙ্গারপ্রিন্ট সেন্সর স্পর্শ করুন...'; }
        await verifyWebAuthn(cfg.credId);
        this.hideLockScreen(_previewMode);
        SA.toast('🔓 ফিঙ্গারপ্রিন্টে অ্যাপ আনলক হয়েছে ✔');
      } catch (err) {
        if (!silentIfFail && msgEl) {
          msgEl.style.color = '#fda4af';
          msgEl.textContent = friendlyErr(err);
        } else if (msgEl) {
          msgEl.style.color = '#cbd5e1';
          msgEl.textContent = 'আনলক করতে উপরের ফিঙ্গারপ্রিন্ট বাটনে ট্যাপ করুন বা পিন দিন।';
        }
      }
    },

    async unlockWithBackupPin() {
      const inp = $('sa-lock-pin');
      const msgEl = $('sa-lock-msg');
      const raw = SA.Bn ? SA.Bn.digits(String(inp ? inp.value : '')).trim() : String(inp ? inp.value : '').trim();
      const cfg = loadCfg();
      if (_previewMode && !cfg.backupPinHash) {
        if (raw === '1234') {
          this.hideLockScreen(true);
          SA.toast('🔓 প্রিভিউ আনলক সম্পন্ন ✔');
        } else if (msgEl) {
          msgEl.style.color = '#fda4af';
          msgEl.textContent = 'প্রিভিউয়ের জন্য 1234 দিন।';
        }
        return;
      }
      if (!raw) {
        if (msgEl) { msgEl.style.color = '#fda4af'; msgEl.textContent = 'ব্যাকআপ পিন লিখুন।'; }
        return;
      }
      const h = await SA.hashPin(raw);
      if (h === cfg.backupPinHash) {
        this.hideLockScreen(_previewMode);
        SA.toast('🔓 ব্যাকআপ পিনে আনলক সম্পন্ন ✔');
      } else if (msgEl) {
        msgEl.style.color = '#fda4af';
        msgEl.textContent = 'ব্যাকআপ পিন সঠিক নয়। আবার চেষ্টা করুন।';
      }
    },

    async loginWithFingerprint() {
      const cfg = loadCfg();
      if (!cfg.credId || !cfg.quickLogin) {
        SA.modal('ফিঙ্গারপ্রিন্ট নিবন্ধিত নেই', '<p>প্রথমে আপনার আইডি ও পিন দিয়ে একবার লগইন করুন, তারপর উপরের <b>"👆 ফিঙ্গারপ্রিন্ট"</b> বাটনে ক্লিক করে ফিঙ্গারপ্রিন্ট সেট করুন।</p>');
        return;
      }
      try {
        SA.toast('👆 ফিঙ্গারপ্রিন্ট যাচাই হচ্ছে...');
        await verifyWebAuthn(cfg.credId);
        const s = await SA.Auth.loginWithBiometric(cfg.quickLogin);
        this.markUnlocked();
        if (SA.Shell) {
          SA.Shell.setTab(s.sessionMode === 'admin' ? 'dash' : 'entry');
        }
        SA.toast(`👆 ফিঙ্গারপ্রিন্ট লগইন সফল — স্বাগতম, ${s.name} ✔`);
      } catch (err) {
        SA.modal('ফিঙ্গারপ্রিন্ট লগইন হয়নি', `<p>${SA.esc(friendlyErr(err))}</p><p class="mu">আপনি নিচের সাধারণ আইডি ও পিন দিয়ে যেকোনো সময় লগইন করতে পারবেন।</p>`);
      }
    },

    async registerFingerprint() {
      const s = SA.Auth.session;
      const cfg = loadCfg();
      const pinEl = $('bio-backup-pin');
      const rawPin = SA.Bn ? SA.Bn.digits(String(pinEl ? pinEl.value : '')).trim() : String(pinEl ? pinEl.value : '').trim();

      if (rawPin.length > 0 && rawPin.length < 4) {
        setModalStatus('err', '⚠️ ব্যাকআপ পিন দিলে কমপক্ষে ৪-ডিজিটের দিন (অথবা ঘরটি ফাঁকা রেখেই সরাসরি ফিঙ্গারপ্রিন্ট সেট করুন)।');
        if (pinEl) pinEl.focus();
        return;
      }

      if (!isSecureWebAuthn()) {
        setModalStatus('err',
          '⚠️ <b>লোকাল ফাইলে ফিঙ্গারপ্রিন্ট সেন্সর চালু হয় না!</b><br>' +
          'আপনি এখন <code>' + SA.esc((global.location && global.location.protocol) || 'file:') + '</code> থেকে ফাইলটি খুলেছেন। ' +
          'অ্যান্ড্রয়েড/আইফোন ব্রাউজার কেবল <b>লাইভ HTTPS লিংকে</b> (যেমন <code>https://sports-arena.nagraphic85.workers.dev</code>) ফোনের আসল ফিঙ্গারপ্রিন্ট স্ক্যানার খুলতে দেয়।<br>' +
          '👉 এখন টেস্ট করতে নিচের <b>"🧪 লক স্ক্রিন প্রিভিউ"</b> বাটনে ক্লিক করুন, অথবা <code>sports-arena-v2.11-full.zip</code> আপনার লাইভ সাইটে আপলোড করে খুলুন।'
        );
        return;
      }

      try {
        setModalStatus('info', '👆 আপনার ফোনের ফিঙ্গারপ্রিন্ট / ফেস-লক সেন্সর স্পর্শ করুন...');
        const uid = s ? `${s.eventId}_${s.unitId}_${s.sessionMode}` : `device_lock_${Date.now()}`;
        const uname = s ? `${s.unitId}@sports-arena` : 'sports-arena-device';
        const dname = s ? `${s.name} (${SA.CHAIN.LABELS[s.role] || s.role})` : 'Sports Arena App Lock';
        const credId = await enrollWebAuthn({ userId: uid, userName: uname, displayName: dname });

        cfg.credId = credId;
        cfg.updatedAt = Date.now();
        if (rawPin.length >= 4) cfg.backupPinHash = await SA.hashPin(rawPin);
        if (s) {
          cfg.quickLogin = {
            eventId: s.eventId,
            unitId: s.unitId,
            role: s.role,
            name: s.name,
            sessionMode: s.sessionMode
          };
        }
        saveCfg(cfg);
        this.markUnlocked();
        this.updateTopbarButton();
        SA.toast('✅ ফিঙ্গারপ্রিন্ট সফলভাবে যুক্ত হয়েছে ✔');
        await this.openSettingsModal('✅ ফিঙ্গারপ্রিন্ট সফলভাবে সেট হয়েছে! এখন আপনি অ্যাপ লক বা কুইক-লগইন ব্যবহার করতে পারবেন।');
        if (SA.Shell) SA.Shell.render();
      } catch (err) {
        setModalStatus('err', '❌ ' + SA.esc(friendlyErr(err)));
      }
    },

    async saveAppLockOptions() {
      const cfg = loadCfg();
      const lockChk = $('bio-applock-chk');
      const hideChk = $('bio-autohide-chk');
      const pinEl = $('bio-backup-pin');
      const rawPin = SA.Bn ? SA.Bn.digits(String(pinEl ? pinEl.value : '')).trim() : String(pinEl ? pinEl.value : '').trim();

      const wantLock = !!(lockChk && lockChk.checked);
      const wantHide = !!(hideChk && hideChk.checked);

      if (rawPin.length > 0 && rawPin.length < 4) {
        setModalStatus('err', '⚠️ ব্যাকআপ পিন কমপক্ষে ৪-ডিজিটের হতে হবে।');
        if (pinEl) pinEl.focus();
        return;
      }
      if (rawPin.length >= 4) {
        cfg.backupPinHash = await SA.hashPin(rawPin);
      }
      if (wantLock && !cfg.backupPinHash && !cfg.credId) {
        setModalStatus('err', '⚠️ অ্যাপ লক চালু করতে আগে ফিঙ্গারপ্রিন্ট সেট করুন অথবা ৪-ডিজিট ব্যাকআপ পিন লিখুন।');
        if (pinEl) pinEl.focus();
        return;
      }
      cfg.appLock = wantLock;
      cfg.autoLockOnHide = wantLock && wantHide;
      cfg.updatedAt = Date.now();
      saveCfg(cfg);
      this.markUnlocked();
      this.updateTopbarButton();
      SA.toast(wantLock ? '🔒 অ্যাপ লক চালু করা হয়েছে ✔' : '🔓 অ্যাপ লক বন্ধ করা হয়েছে');
      await this.openSettingsModal(wantLock ? '🔒 অ্যাপ ওপেন লক চালু করা হয়েছে ✔' : '🔓 অ্যাপ ওপেন লক বন্ধ করা হয়েছে।');
      if (SA.Shell) SA.Shell.render();
    },

    async clearBiometric() {
      try { localStorage.removeItem(CFG_KEY); } catch (_e) {}
      this.markUnlocked();
      this.updateTopbarButton();
      SA.toast('🗑️ ফিঙ্গারপ্রিন্ট ও অ্যাপ লক মুছে ফেলা হয়েছে');
      await this.openSettingsModal('🗑️ ফিঙ্গারপ্রিন্ট ও অ্যাপ লক রিসেট করা হয়েছে।');
      if (SA.Shell) SA.Shell.render();
    },

    async openSettingsModal(bannerMsg) {
      const sensorOk = await checkPlatformSensor();
      const secureOk = isSecureWebAuthn();
      const cfg = loadCfg();
      const s = SA.Auth.session;

      let statusBadge = '';
      if (secureOk && sensorOk) {
        statusBadge = '<div class="alert-box ok">✅ এই লাইভ HTTPS ডিভাইসে ফিঙ্গারপ্রিন্ট / ফেস-লক সম্পূর্ণ সাপোর্টেড! নিচের বাটনে ট্যাপ করলেই সেন্সর চালু হবে।</div>';
      } else if (isLocalFileProtocol() || !global.isSecureContext) {
        statusBadge = '<div class="alert-box">⚠️ <b>আপনি লোকাল ফাইল থেকে দেখছেন:</b> ফোনের আসল ফিঙ্গারপ্রিন্ট স্ক্যানার কেবল লাইভ <b>HTTPS</b> লিংকে (যেমন <code>https://sports-arena.nagraphic85.workers.dev</code>) চালু হয়। লোকাল ফাইলে নিচ থেকে <b>৪-ডিজিট পিন লক</b> ও <b>🧪 লক স্ক্রিন প্রিভিউ</b> টেস্ট করতে পারবেন।</div>';
      } else {
        statusBadge = '<div class="alert-box">ℹ️ এই ব্রাউজার/ডিভাইসে ফিঙ্গারপ্রিন্ট সেন্সর পাওয়া যায়নি (Chrome/Safari-তে খুলুন, অথবা ৪-ডিজিট ব্যাকআপ পিন লক ব্যবহার করুন)।</div>';
      }

      const qlInfo = cfg.quickLogin
        ? `<div class="unit-card locked" style="margin:8px 0">
             <b>👆 নিবন্ধিত ফিঙ্গারপ্রিন্ট কুইক-লগইন:</b><br>
             ${SA.esc(cfg.quickLogin.name)} <span class="badge info">${SA.CHAIN.LABELS[cfg.quickLogin.role] || cfg.quickLogin.role} (${cfg.quickLogin.sessionMode === 'entry' ? 'এন্ট্রি' : 'অ্যাডমিন'})</span>
           </div>`
        : '';

      const html = `
        ${statusBadge}
        <div id="bio-modal-status" class="alert-box ok" style="display:${bannerMsg ? 'block' : 'none'}">${bannerMsg ? SA.esc(bannerMsg) : ''}</div>
        ${qlInfo}

        <div class="unit-card" style="margin:10px 0">
          <h3 style="margin-top:0">১) ফিঙ্গারপ্রিন্ট সেটআপ (WebAuthn)</h3>
          <p class="mu">${s
            ? `আপনি এখন <b>${SA.esc(s.name)}</b> হিসেবে লগইন আছেন। নিচে ট্যাপ করলেই আপনার ফোনের ফিঙ্গারপ্রিন্ট / ফেস-লক যুক্ত হয়ে যাবে।`
            : 'সরাসরি অ্যাপ লকের জন্য নিচে ফিঙ্গারপ্রিন্ট সেট করতে পারেন। আর ১-ট্যাপ <b>কুইক-লগইন</b> চাইলে আগে পিন দিয়ে লগইন করে তারপর এখানে ফিঙ্গারপ্রিন্ট সেট করুন।'
          }</p>
          <div class="row-gap" style="margin:8px 0">
            <button type="button" class="b p" style="flex:1;min-width:200px" onclick="SA.Biometric.registerFingerprint()">👆 ${cfg.credId ? 'ফিঙ্গারপ্রিন্ট আপডেট করুন' : 'ফিঙ্গারপ্রিন্ট সেট করুন'}</button>
            ${cfg.credId ? '<button type="button" class="b s" onclick="SA.Biometric.testSensorNow()">✅ সেন্সর টেস্ট</button>' : ''}
          </div>
          <label class="mu">৪-ডিজিট ব্যাকআপ পিন (ঐচ্ছিক — সেন্সর কাজ না করলে আনলকের জন্য) ${cfg.backupPinHash ? '✅ সেট করা আছে' : ''}</label>
          <input id="bio-backup-pin" type="password" inputmode="numeric" maxlength="8" placeholder="${cfg.backupPinHash ? 'নতুন পিন দিতে চাইলে লিখুন' : 'যেমন: 4580 (ঐচ্ছিক)'}">
        </div>

        <div class="unit-card" style="margin:10px 0">
          <h3 style="margin-top:0">২) অ্যাপ ওপেন লক (App Lock)</h3>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;margin:6px 0">
            <input id="bio-applock-chk" type="checkbox" style="width:20px;min-height:20px;margin:0"${cfg.appLock ? ' checked' : ''}>
            <span><b>অ্যাপ ওপেন করলেই লক স্ক্রিন দেখাবে</b> (ফিঙ্গারপ্রিন্ট বা ব্যাকআপ পিন ছাড়া খুলবে না)</span>
          </label>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;margin:6px 0">
            <input id="bio-autohide-chk" type="checkbox" style="width:20px;min-height:20px;margin:0"${cfg.autoLockOnHide ? ' checked' : ''}>
            <span class="mu">অ্যাপ ১৫ সেকেন্ডের বেশি মিনিমাইজ/ব্যাকগ্রাউন্ডে থাকলে অটো-লক হবে</span>
          </label>
          <div class="row-gap" style="margin-top:8px">
            <button type="button" class="b p" onclick="SA.Biometric.saveAppLockOptions()">💾 লক সেটিংস সেভ করুন</button>
            <button type="button" class="b s" onclick="document.getElementById('md').style.display='none';SA.Biometric.showLockScreen(true)">🧪 লক স্ক্রিন প্রিভিউ</button>
            ${(cfg.credId || cfg.appLock || cfg.backupPinHash) ? '<button type="button" class="b s d" onclick="SA.Biometric.clearBiometric()">🗑️ রিসেট</button>' : ''}
          </div>
        </div>
      `;

      const mb = $('mb');
      mb.className = 'wide';
      mb.innerHTML = `<h2>👆 ফিঙ্গারপ্রিন্ট লগইন ও অ্যাপ লক</h2><div>${html}</div><div style="margin-top:14px;text-align:right"><button class="b" onclick="document.getElementById('md').style.display='none'">বন্ধ করুন</button></div>`;
      $('md').style.display = 'flex';
    },

    async testSensorNow() {
      const cfg = loadCfg();
      try {
        setModalStatus('info', '👆 ফিঙ্গারপ্রিন্ট সেন্সর স্পর্শ করুন...');
        await verifyWebAuthn(cfg.credId);
        setModalStatus('ok', '✅ ফিঙ্গারপ্রিন্ট সেন্সর সঠিকভাবে কাজ করছে ✔');
        SA.toast('✅ ফিঙ্গারপ্রিন্ট সেন্সর কাজ করছে ✔');
      } catch (err) {
        setModalStatus('err', '❌ ' + SA.esc(friendlyErr(err)));
      }
    },

    init() {
      this.updateTopbarButton();
      checkPlatformSensor();
      if (this.isAppLockEnabled() && !this.isUnlockedInSession()) {
        this.showLockScreen(false);
      }
      document.addEventListener('visibilitychange', () => {
        const cfg = loadCfg();
        if (!cfg.appLock || !cfg.autoLockOnHide) return;
        if (document.visibilityState === 'hidden') {
          _hiddenAt = Date.now();
        } else if (document.visibilityState === 'visible' && _hiddenAt && (Date.now() - _hiddenAt) > 15000) {
          _hiddenAt = 0;
          this.showLockScreen(false);
        }
      });
    }
  };
})(window);


/* === NA Graphic Patch: Role-scoped Biometric (Admin / Super Admin / Owner only) === */
(function(){
  const ROLE_KEYS = ['owner', 'super_admin', 'superadmin', 'admin'];
  function getRoleKey(role){
    return String(role || '').toLowerCase().replace(/[^a-z0-9]/g, '_');
  }
  window.NABiometric = Object.assign(window.NABiometric || {}, {
    disableHomeLock: true,
    isSupported: function(){
      return !!(window.PublicKeyCredential && navigator.credentials);
    },
    isRoleAllowed: function(role){
      const k = getRoleKey(role);
      return ROLE_KEYS.some(r => k.includes(r));
    },
    storageKey: function(role){
      return 'na_bio_cred_' + getRoleKey(role || 'admin');
    },
    hasEnrolled: function(role){
      try { return !!localStorage.getItem(this.storageKey(role)); } catch(e){ return false; }
    },
    enroll: async function(role){
      if (!this.isRoleAllowed(role)) throw new Error('শুধুমাত্র Admin, Super Admin বা Owner ফিঙ্গারপ্রিন্ট সেট করতে পারবেন।');
      if (!this.isSupported()) throw new Error('এই ডিভাইসে ফিঙ্গারপ্রিন্ট (WebAuthn) সাপোর্ট করছে না।');
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const userId = new TextEncoder().encode('na_' + getRoleKey(role));
      const cred = await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: 'Sports Arena' },
          user: { id: userId, name: getRoleKey(role) + '@sportsarena.local', displayName: String(role) },
          pubKeyCredParams: [{ alg: -7, type: 'public-key' }, { alg: -257, type: 'public-key' }],
          authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
          timeout: 60000
        }
      });
      const rec = { id: cred.id, role: getRoleKey(role), savedAt: Date.now() };
      localStorage.setItem(this.storageKey(role), JSON.stringify(rec));
      return rec;
    },
    verify: async function(role){
      if (!this.isRoleAllowed(role)) throw new Error('অনুমোদিত রোল নয়।');
      if (!this.isSupported()) throw new Error('এই ডিভাইসে ফিঙ্গারপ্রিন্ট সাপোর্ট করছে না।');
      const raw = localStorage.getItem(this.storageKey(role));
      if (!raw) throw new Error('এই রোলের জন্য ফিঙ্গারপ্রিন্ট সেট করা নেই। আগে পিন দিয়ে ঢুকে সেট করুন।');
      const rec = JSON.parse(raw);
      const idBytes = Uint8Array.from(atob(rec.id.replace(/-/g,'+').replace(/_/g,'/')), c => c.charCodeAt(0));
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const assertion = await navigator.credentials.get({
        publicKey: {
          challenge,
          allowCredentials: [{ id: idBytes, type: 'public-key' }],
          userVerification: 'required',
          timeout: 60000
        }
      });
      return !!assertion;
    },
    clear: function(role){
      try { localStorage.removeItem(this.storageKey(role)); } catch(e){}
    }
  });
})();
