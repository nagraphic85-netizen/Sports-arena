/* ============================================================================
   Sports Arena v2.0 — কেন্দ্রীয় কনফিগারেশন, ৬-স্তরের চেইন ও ক্রীড়া নিয়মাবলী
   ============================================================================ */
(function (global) {
  'use strict';

  const SA = (global.SA = global.SA || {});

  SA.CONFIG = {
    APP_NAME: 'Sports Arena',
    VERSION: '2.62.86',
    SUPABASE_URL: 'https://czmknxwfvglpidoyqrre.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_hPHXEtl-cS7v4hVEG0C5Ig_cXtTZDa2',
    MEDIA_BUCKET: 'media',
    TTS_API_URL: 'https://sports-91ejc48vm-nagraphic85-netizen.vercel.app/api/tts',
    CONTACT_WA: '918116967047',
    DEFAULT_THEME: 'amethyst', // Obsidian & Electric Indigo (আধুনিক মিনিমাল ডিফল্ট)
    NIGHT_THEME: 'midnight',  // Modern Midnight নাইট মোড
    TRASH_RETENTION_DAYS: 30,
    SYNC_INTERVAL_MS: 8000,
    POINTS: [5, 3, 1, 0]
  };

  /* ৬-স্তরের সরকারি চেইন (স্কুল -> জিপি -> সার্কেল -> মহকুমা -> জেলা -> রাজ্য) */
  SA.CHAIN = {
    ORDER: ['owner', 'state', 'district', 'sub', 'circle', 'gp', 'school'],
    LABELS: {
      owner: 'সুপার অ্যাডমিন',
      state: 'রাজ্য',
      district: 'জেলা',
      sub: 'মহকুমা',
      circle: 'সার্কেল',
      gp: 'জিপি',
      school: 'স্কুল',
      house: 'হাউস / দল'
    },
    CHILD: {
      owner: 'state',
      state: 'district',
      district: 'sub',
      sub: 'circle',
      circle: 'gp',
      gp: 'school'
    },
    PARENT: {
      state: 'owner',
      district: 'state',
      sub: 'district',
      circle: 'sub',
      gp: 'circle',
      school: 'gp'
    }
  };

  /* ৩টি প্রতিযোগিতা মোড */
  SA.MODES = {
    chain: {
      id: 'chain',
      label: 'সরকারি চেইন (স্কুল → রাজ্য)',
      desc: 'স্কুল থেকে রাজ্য পর্যন্ত স্তরভিত্তিক প্রতিযোগিতা ও প্রমোশন সিঙ্ক'
    },
    intra: {
      id: 'intra',
      label: 'ইন্ট্রা-স্কুল (নিজস্ব স্কুল ক্রীড়া)',
      desc: 'একটি স্কুলের ভেতরে হাউস বা শ্রেণিভিত্তিক কাস্টম প্রতিযোগিতা'
    },
    inter: {
      id: 'inter',
      label: 'ইন্টার-স্কুল (স্বতন্ত্র বহু-স্কুল)',
      desc: 'একাধিক স্কুল মিলে নিজস্ব নিয়ম ও ইভেন্টে প্রতিযোগিতা'
    }
  };

  /* পরিষ্কার ৬টি অ্যাডমিন ট্যাব + ৩টি এন্ট্রি-অ্যাডমিন ট্যাব */
  SA.TABS = {
    admin: [
      { id: 'home',  icon: '🏠', label: 'হোম' },
      { id: 'dash',  icon: '🏛️', label: 'ড্যাশবোর্ড ও ইউনিট' },
      { id: 'ath',   icon: '👥', label: 'প্রতিযোগী ও চেস্ট' },
      { id: 'field', icon: '📋', label: 'মাঠ ও শিট' },
      { id: 'res',   icon: '🏆', label: 'ফলাফল ও প্রমোশন' },
      { id: 'live',  icon: '📢', label: 'লাইভ ও মাইকিং' },
      { id: 'cert',  icon: '🎓', label: 'সার্টিফিকেট' }
    ],
    entry: [
      { id: 'entry', icon: '✍️', label: 'এন্ট্রি ও এক্সেল' },
      { id: 'list',  icon: '📑', label: 'জমা তালিকা ও সাবমিট' }
    ],
    homeTiles: [
      { id: 'overview', icon: '📊', label: 'লাইভ ড্যাশবোর্ড' },
      { id: 'res',      icon: '🏆', label: 'লাইভ ফলাফল ও সার্চ' },
      { id: 'login',    icon: '🔐', label: 'অ্যাডমিন / এন্ট্রি লগইন' },
      { id: 'panel',    icon: '⚖️', label: 'বিচারক ও কলিং প্যানেল' },
      { id: 'gal',      icon: '🖼️', label: 'গ্যালারি ও যোগাযোগ' }
    ]
  };

  /* বিভাগ, উপ-বিভাগ, ডিফল্ট ইভেন্ট ও নিয়ম */
  SA.EVENTS = {
    CATS: { boys: 'বালক', girls: 'বালিকা', cult: 'সাংস্কৃতিক', teach: 'শিক্ষক/শিক্ষিকা' },
    SECS: { A: 'ক', B: 'খ', C: 'গ', '': '' },
    INTER_SCHOOL_SHEET_EVENTS: [
      { stage: 'L.K.G', boys: ['১০০ মি. দৌড়', 'চকোলেট দৌড়'], girls: ['১০০ মি. দৌড়', 'চকোলেট দৌড়'], distance: '100 M' },
      { stage: 'U.K.G', boys: ['১০০ মি. দৌড়', 'বিস্কুট দৌড়'], girls: ['১০০ মি. দৌড়', 'কাপ ও বল দৌড়'], distance: '100 M' },
      { stage: 'STD I', boys: ['১০০ মি. দৌড়', 'ফুট প্রিন্ট দৌড়'], girls: ['১০০ মি. দৌড়', 'জিলিপি দৌড়'], distance: '100 M' },
      { stage: 'STD II', boys: ['১০০ মি. দৌড়', 'আপেল দৌড়'], girls: ['১০০ মি. দৌড়', 'বই ব্যালেন্স দৌড়'], distance: '100 M' },
      { stage: 'STD III', boys: ['১০০ মি. দৌড়', 'বাধা দৌড়'], girls: ['১০০ মি. দৌড়', 'বৃষ্টি এলো ঘরে'], distance: '100 M' },
      { stage: 'STD IV', boys: ['১০০ মি. দৌড়', 'দীর্ঘ লম্ফন'], girls: ['১০০ মি. দৌড়', 'বৃত্ত দৌড়'], distance: '100 M' },
      { stage: 'V + VI', boys: ['২০০ মি. দৌড়', 'দীর্ঘ লম্ফন'], girls: ['২০০ মি. দৌড়', 'বেলুন ব্যালেন্স দৌড়'], distance: '200 M' },
      { stage: 'VII + VIII', boys: ['২০০ মি. দৌড়', 'দীর্ঘ লম্ফন'], girls: ['২০০ মি. দৌড়', 'শটপুট'], distance: '200 M' }
    ],
    CLASSES: [
      ['PP', 'প্রি-প্রাইমারি'],
      ['I', 'ক্লাস I'],
      ['II', 'ক্লাস II'],
      ['III', 'ক্লাস III'],
      ['IV', 'ক্লাস IV'],
      ['V', 'ক্লাস V']
    ],
    CULT_CLASS_RULES: { A: ['PP', 'I', 'II'], B: ['III', 'IV', 'V'] },
    EXCLUSIVE_EVENTS: ['যোগাসন', 'জিমন্যাস্টিক্স'],
    BLIND_CODES: { A: ['A', 'B', 'C', 'D', 'E', 'F'], B: ['M', 'N', 'O', 'P', 'Q', 'R'] },
    DEFAULT_MAP: {
      boys: {
        A: ['৭৫ মি. দৌড়', 'শাটল দৌড়', 'দীর্ঘ লম্ফন', 'যোগাসন'],
        B: ['১০০ মি. দৌড়', '২০০ মি. দৌড়', 'দীর্ঘ লম্ফন', 'উচ্চ লম্ফন', 'যোগাসন', 'জিমন্যাস্টিক্স'],
        C: ['১০০ মি. দৌড়', '২০০ মি. দৌড়', 'দীর্ঘ লম্ফন', 'উচ্চ লম্ফন', 'যোগাসন', 'জিমন্যাস্টিক্স']
      },
      girls: {
        A: ['৭৫ মি. দৌড়', 'শাটল দৌড়', 'দীর্ঘ লম্ফন', 'যোগাসন'],
        B: ['১০০ মি. দৌড়', '২০০ মি. দৌড়', 'দীর্ঘ লম্ফন', 'উচ্চ লম্ফন', 'যোগাসন', 'জিমন্যাস্টিক্স'],
        C: ['১০০ মি. দৌড়', '২০০ মি. দৌড়', 'দীর্ঘ লম্ফন', 'উচ্চ লম্ফন', 'যোগাসন', 'জিমন্যাস্টিক্স']
      },
      cult: {
        A: ['আবৃত্তি', 'অঙ্কন'],
        B: ['আবৃত্তি', 'অঙ্কন']
      },
      teach: {
        '': ['১০০ মি. দৌড় (শিক্ষক)', 'চামচ-গুলি দৌড় (শিক্ষিকা)']
      }
    },
    EN_MAP: {
      '৭৫ মি. দৌড়': '75 m Race',
      '১০০ মি. দৌড়': '100 m Race',
      '২০০ মি. দৌড়': '200 m Race',
      'শাটল দৌড়': 'Shuttle Race',
      'দীর্ঘ লম্ফন': 'Long Jump',
      'উচ্চ লম্ফন': 'High Jump',
      'যোগাসন': 'Yogasana',
      'জিমন্যাস্টিক্স': 'Gymnastics',
      'বল ছোঁড়া': 'Ball Throw',
      'আবৃত্তি': 'Recitation',
      'অঙ্কন': 'Drawing',
      '১০০ মি. দৌড় (শিক্ষক)': '100 m Race (Teacher)',
      'চামচ-গুলি দৌড় (শিক্ষিকা)': 'Spoon & Marble Race (Teacher)',
      'চকোলেট দৌড়': 'Chocolate Race',
      'বিস্কুট দৌড়': 'Biscuit Race',
      'কাপ ও বল দৌড়': 'Cup & Ball Race',
      'ফুট প্রিন্ট দৌড়': 'Foot Print Race',
      'জিলিপি দৌড়': 'Jilebi Race',
      'আপেল দৌড়': 'Apple Race',
      'বই ব্যালেন্স দৌড়': 'Book Balance Race',
      'বাধা দৌড়': 'Obstacle Race',
      'বৃষ্টি এলো ঘরে': 'Brishti Elo Ghore Race',
      'বৃত্ত দৌড়': 'Circle Race',
      'বেলুন ব্যালেন্স দৌড়': 'Balloon Balancing Race',
      'শটপুট': 'Shot Put'
    }
  };

  /* ইউটিলিটি ও পুরনো পিনের সাথে সামঞ্জস্যপূর্ণ SHA-256 হ্যাশ */
  SA.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  SA.slug = s => String(s || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
  SA.uid = (prefix = 'id') => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

  function sha256Fallback(str) {
    const u = new TextEncoder().encode(str), K = [], h = [];
    const R = (x, n) => (x >>> n) | (x << (32 - n));
    let p = 2, c = 0;
    while (c < 64) {
      let pr = 1;
      for (let j = 2; j * j <= p; j++) if (p % j === 0) { pr = 0; break; }
      if (pr) {
        if (c < 8) h[c] = (Math.pow(p, 0.5) * 4294967296) | 0;
        K[c++] = (Math.pow(p, 1 / 3) * 4294967296) | 0;
      }
      p++;
    }
    const l = u.length, n = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(n);
    m.set(u); m[l] = 128;
    const dv = new DataView(m.buffer);
    dv.setUint32(n - 8, Math.floor(l * 8 / 4294967296));
    dv.setUint32(n - 4, (l * 8) >>> 0);
    for (let o = 0; o < n; o += 64) {
      const w = new Array(64);
      for (let i = 0; i < 64; i++) w[i] = i < 16 ? dv.getUint32(o + i * 4) : 0;
      for (let i = 16; i < 64; i++) {
        const a = w[i - 15], b = w[i - 2];
        w[i] = (w[i - 16] + (R(a, 7) ^ R(a, 18) ^ (a >>> 3)) + w[i - 7] + (R(b, 17) ^ R(b, 19) ^ (b >>> 10))) | 0;
      }
      let [a, b, c2, d, e, f, g, hh] = h;
      for (let i = 0; i < 64; i++) {
        const t1 = (hh + (R(e, 6) ^ R(e, 11) ^ R(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((R(a, 2) ^ R(a, 13) ^ R(a, 22)) + ((a & b) ^ (a & c2) ^ (b & c2))) | 0;
        hh = g; g = f; f = e; e = (d + t1) | 0; d = c2; c2 = b; b = a; a = (t1 + t2) | 0;
      }
      h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c2) | 0; h[3] = (h[3] + d) | 0;
      h[4] = (h[4] + e) | 0; h[5] = (h[5] + f) | 0; h[6] = (h[6] + g) | 0; h[7] = (h[7] + hh) | 0;
    }
    return h.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }

  SA.hashPin = async function (text) {
    try {
      if (global.crypto && crypto.subtle) {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(text)));
        return [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, '0')).join('');
      }
    } catch (_e) {}
    return sha256Fallback(String(text));
  };

  /* ২-থিম কন্ট্রোলার (Premium Purple ডিফল্ট + Modern Midnight নাইট) */
  SA.THEMES = [
    { id: 'obsidian', name: 'Obsidian & Electric Indigo',   bn: 'অবসিডিয়ান ও ইন্ডিগো (ডিফল্ট)', meta: '#0B0F19', sw1: '#6366F1', sw2: '#22D3EE', bg: 'linear-gradient(135deg,#0B0F19,#1E1B4B 55%,#0F172A)', logo: 'assets/logos/logo-royal-gold.webp' },
    { id: 'pearl',    name: 'Pearl & Royal Slate (Light)',  bn: 'পার্ল ও রয়্যাল স্লেট (লাইট)',  meta: '#F8FAFC', sw1: '#4F46E5', sw2: '#D97706', bg: 'linear-gradient(135deg,#F8FAFC,#EEF2FF 55%,#FFFBEB)', logo: 'assets/logos/logo-light-mono.webp' },
    { id: 'luxury',   name: 'Deep Emerald & Champagne',     bn: 'ডিপ এমেরাল্ড ও শ্যাম্পেইন',    meta: '#071A15', sw1: '#10B981', sw2: '#EAB308', bg: 'linear-gradient(135deg,#071A15,#064E3B 55%,#1C1917)', logo: 'assets/logos/logo-gold.webp' },
    { id: 'neon',     name: 'Neon Glassmorphism (Default)', bn: 'নিয়ন গ্লাসমর্ফিজম (ডিফল্ট)', meta: '#130D3A', sw1: '#7C3AED', sw2: '#06B6D4', bg: 'linear-gradient(135deg,#0E0A2A,#4C1D95 48%,#EC4899 78%,#06B6D4)', logo: 'assets/logos/logo-royal-gold.webp' },
    { id: 'amethyst', name: 'Royal Amethyst & Gold',    bn: 'রয়্যাল অ্যামেথিস্ট ও গোল্ড',  meta: '#4B1D96', sw1: '#6D28D9', sw2: '#D4A24C', bg: 'linear-gradient(135deg,#F6F1FF,#FFFBF0)', logo: 'assets/logos/logo-amethyst.webp' },
    { id: 'apricot',  name: 'Warm Apricot & Deep Navy', bn: 'অ্যাপ্রিকট কোরাল ও নেভি',     meta: '#152852', sw1: '#152852', sw2: '#EA6A3D', bg: 'linear-gradient(135deg,#FFF5EC,#EEF4FF)', logo: 'assets/logos/logo-apricot.webp' },
    { id: 'maroon',   name: 'Imperial Maroon & Gold',   bn: 'ইম্পেরিয়াল মেরুন ও গোল্ড',    meta: '#7A1833', sw1: '#7A1833', sw2: '#D99B38', bg: 'linear-gradient(135deg,#FDF2F4,#FFF9EB)', logo: 'assets/logos/logo-maroon.webp' },
    { id: 'emerald',  name: 'Emerald Sage & Amber',     bn: 'এমেরাল্ড সেজ ও অ্যাম্বার',    meta: '#0E5B45', sw1: '#0E5B45', sw2: '#E09F24', bg: 'linear-gradient(135deg,#EFFBF4,#FFFBE8)', logo: 'assets/logos/logo-emerald.webp' },
    { id: 'midnight', name: 'Modern Midnight (Night)',  bn: 'মডার্ন মিডনাইট (নাইট মোড)',   meta: '#0B1120', sw1: '#0F172A', sw2: '#38BDF8', bg: 'linear-gradient(135deg,#0B1120,#1E293B)', logo: 'assets/logos/logo-midnight.webp' }
  ];

  SA.LOGO_VARIANTS = [
    { id: 'amethyst',    bn: 'রয়্যাল পার্পল',        path: 'assets/logos/logo-amethyst.webp' },
    { id: 'apricot',     bn: 'অ্যাপ্রিকট রোজ-গোল্ড', path: 'assets/logos/logo-apricot.webp' },
    { id: 'maroon',      bn: 'ইম্পেরিয়াল মেরুন',      path: 'assets/logos/logo-maroon.webp' },
    { id: 'emerald',     bn: 'এমেরাল্ড গ্রিন',       path: 'assets/logos/logo-emerald.webp' },
    { id: 'midnight',    bn: 'মিডনাইট নিয়ন ব্লু',    path: 'assets/logos/logo-midnight.webp' },
    { id: 'royal_gold',  bn: 'পার্পল-ব্লু গোল্ড',    path: 'assets/logos/logo-royal-gold.webp' },
    { id: 'gold',        bn: 'ব্ল্যাক-গোল্ড',        path: 'assets/logos/logo-gold.webp' },
    { id: 'navy_silver', bn: 'ডিপ নেভি সিলভার',      path: 'assets/logos/logo-navy-silver.webp' },
    { id: 'silver_dark', bn: 'ব্ল্যাক সিলভার',       path: 'assets/logos/logo-silver-dark.webp' },
    { id: 'light_mono',  bn: 'হোয়াইট-চারকোল',        path: 'assets/logos/logo-light-mono.webp' },
    { id: 'rainbow',     bn: 'মাল্টিকালার নিয়ন',     path: 'assets/logos/logo-rainbow.webp' }
  ];

  SA.Theme = {
    list() { return SA.THEMES; },
    normalize(name) {
      if (name === 'premium') return 'amethyst';
      return SA.THEMES.some(t => t.id === name) ? name : SA.CONFIG.DEFAULT_THEME;
    },
    get() {
      try {
        if (localStorage.getItem('sa_v26210_migrated') !== '1') {
          localStorage.setItem('sa_v2_theme', 'amethyst');
          localStorage.setItem('sa_v26210_migrated', '1');
          return 'amethyst';
        }
        return this.normalize(localStorage.getItem('sa_v2_theme'));
      } catch (_e) {
        return SA.CONFIG.DEFAULT_THEME;
      }
    },
    getLogoMode() {
      try {
        const m = localStorage.getItem('sa_v2_logo_mode') || 'auto';
        if (m === 'auto') return 'auto';
        return SA.LOGO_VARIANTS.some(v => v.id === m) ? m : 'auto';
      } catch (_e) {
        return 'auto';
      }
    },
    setLogoMode(mode, notify) {
      const valid = (mode === 'auto' || SA.LOGO_VARIANTS.some(v => v.id === mode)) ? mode : 'auto';
      try { localStorage.setItem('sa_v2_logo_mode', valid); } catch (_e) {}
      this.syncLogos(this.get());
      if (notify && SA.toast) {
        const found = SA.LOGO_VARIANTS.find(v => v.id === valid);
        SA.toast(valid === 'auto' ? '✨ লোগো: থিম অনুযায়ী অটো চালু' : ('🖼️ লোগো: ' + (found ? found.bn : valid)));
      }
      return valid;
    },
    resolveAsset(relPath) {
      return (typeof global.SA_ASSET === 'function') ? global.SA_ASSET(relPath) : relPath;
    },
    logoPath(themeName) {
      const mode = this.getLogoMode();
      if (mode !== 'auto') {
        const v = SA.LOGO_VARIANTS.find(x => x.id === mode);
        if (v) return v.path;
      }
      const tid = this.normalize(themeName || this.get());
      const item = SA.THEMES.find(t => t.id === tid) || SA.THEMES[0];
      return item.logo || 'assets/logo-na.png';
    },
    logoSrc(themeName) {
      return this.resolveAsset(this.logoPath(themeName));
    },
    logoForGroup(grp) {
      const g = String(grp || '').toLowerCase();
      const map = {
        purple: 'assets/logos/logo-amethyst.webp',
        amethyst: 'assets/logos/logo-amethyst.webp',
        red: 'assets/logos/logo-maroon.webp',
        maroon: 'assets/logos/logo-maroon.webp',
        green: 'assets/logos/logo-emerald.webp',
        emerald: 'assets/logos/logo-emerald.webp',
        blue: 'assets/logos/logo-navy-silver.webp',
        orange: 'assets/logos/logo-apricot.webp',
        warm: 'assets/logos/logo-gold.webp',
        dark: 'assets/logos/logo-midnight.webp',
        midnight: 'assets/logos/logo-midnight.webp',
        light: 'assets/logos/logo-light-mono.webp'
      };
      return map[g] || this.logoPath();
    },
    syncLogos(themeName) {
      const src = this.logoSrc(themeName);
      if (typeof document === 'undefined') return src;
      document.querySelectorAll('.brand-logo, .hero .lgo, #sa-spl-img, #sa-lock .lock-logo, img[data-sa-logo]').forEach(el => {
        if (el.getAttribute('src') !== src) el.setAttribute('src', src);
      });
      try {
        document.documentElement.style.setProperty('--lg', `url('${src}')`);
      } catch (_e) {}
      return src;
    },
    apply(themeName, notify) {
      const next = this.normalize(themeName);
      const item = SA.THEMES.find(t => t.id === next) || SA.THEMES[0];
      document.body.setAttribute('data-theme', next);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', item.meta);
      try { localStorage.setItem('sa_v2_theme', next); } catch (_e) {}
      document.querySelectorAll('.th-dot[data-th]').forEach(el => {
        el.classList.toggle('active', el.getAttribute('data-th') === next);
      });
      this.syncLogos(next);
      if (notify && SA.toast) SA.toast('🎨 থিম ও লোগো: ' + item.bn);
      return next;
    },
    toggle() {
      const cur = this.get();
      const idx = SA.THEMES.findIndex(t => t.id === cur);
      const nxt = SA.THEMES[(idx + 1) % SA.THEMES.length];
      return this.apply(nxt.id, true);
    },
    openPicker() {
      const cur = this.get();
      const logoMode = this.getLogoMode();
      const html = `
        <p class="mu" style="margin-top:0">থিম বদলালেই পুরো অ্যাপের রঙ এবং <b>NA Graphic লোগোর কালার</b> স্বয়ংক্রিয়ভাবে থিমের সাথে মিলিয়ে বদলে যাবে।</p>
        <div class="th-picker-grid">
          ${SA.THEMES.map(t => `
            <button type="button" class="th-card${t.id === cur ? ' on' : ''}" onclick="SA.Theme.apply('${t.id}',true);SA.Theme.openPicker()">
              <span class="th-prev" style="background:${t.bg};padding:2px">
                <img src="${this.resolveAsset(t.logo)}" alt="" style="width:36px;height:36px;border-radius:9px;object-fit:contain;display:block">
              </span>
              <span class="th-meta">
                <b>${SA.esc(t.bn)}</b>
                <small>${SA.esc(t.name)}</small>
              </span>
              ${t.id === cur ? '<span class="badge ok">চালু</span>' : ''}
            </button>
          `).join('')}
        </div>
        <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--bd)">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">
            <b style="font-size:13.5px;color:var(--h)">🖼️ লোগো কালার মোড</b>
            <button type="button" class="b s${logoMode === 'auto' ? ' p' : ''}" onclick="SA.Theme.setLogoMode('auto',true);SA.Theme.openPicker()">✨ অটো (থিম অনুযায়ী)</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:7px">
            ${SA.LOGO_VARIANTS.map(v => `
              <button type="button" onclick="SA.Theme.setLogoMode('${v.id}',true);SA.Theme.openPicker()" style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px 4px;border-radius:12px;border:1.5px solid ${logoMode === v.id ? 'var(--acc)' : 'var(--bd)'};background:${logoMode === v.id ? 'var(--hv)' : 'var(--pale)'};cursor:pointer;color:var(--tx);font:700 10.5px/1.15 inherit;text-align:center">
                <img src="${this.resolveAsset(v.path)}" alt="${SA.esc(v.bn)}" style="width:40px;height:40px;border-radius:10px;object-fit:contain;display:block">
                <span>${SA.esc(v.bn)}</span>
              </button>
            `).join('')}
          </div>
        </div>`;
      if (SA.modal) SA.modal('🎨 অ্যাপ কালার থিম ও ডায়নামিক লোগো', html);
    }
  };

  /* বয়সের সীমা (পশ্চিমবঙ্গ প্রাথমিক বিদ্যালয় ক্রীড়া নিয়মাবলী — অ্যাডমিন চাইলে বদলাতে পারবেন) */
  SA.EVENTS.AGE_LIMITS = { A: 7, B: 9, C: 11 };

  /* মানক শ্রেণি তালিকা (প্রাথমিক থেকে দ্বাদশ + কাস্টম) */
  SA.EVENTS.ALL_STD_CLASSES = [
    ['PP', 'প্রি-প্রাইমারি (PP)'],
    ['I', 'ক্লাস I'],
    ['II', 'ক্লাস II'],
    ['III', 'ক্লাস III'],
    ['IV', 'ক্লাস IV'],
    ['V', 'ক্লাস V'],
    ['VI', 'ক্লাস VI'],
    ['VII', 'ক্লাস VII'],
    ['VIII', 'ক্লাস VIII'],
    ['IX', 'ক্লাস IX'],
    ['X', 'ক্লাস X'],
    ['XI', 'ক্লাস XI'],
    ['XII', 'ক্লাস XII']
  ];

  /* ডিফল্ট বিভাগসমূহ (অ্যাডমিন চাইলে এগুলো মুছে নিজের বিভাগ তৈরি করতে পারবেন) */
  SA.EVENTS.DEFAULT_CATS = [
    { id: 'boys',  label: 'বালক',            icon: '👦', noSec: false, isTeach: false, maxEv: 2 },
    { id: 'girls', label: 'বালিকা',          icon: '👧', noSec: false, isTeach: false, maxEv: 2 },
    { id: 'cult',  label: 'সাংস্কৃতিক',      icon: '🎨', noSec: false, isTeach: false, maxEv: 1 },
    { id: 'teach', label: 'শিক্ষক/শিক্ষিকা', icon: '👨‍🏫', noSec: true,  isTeach: true,  maxEv: 1 }
  ];

  /* ডিফল্ট উপ-বিভাগ, শ্রেণি ও বয়সের নিয়ম */
  SA.EVENTS.DEFAULT_SECS = {
    boys: [
      { id: 'A', label: 'ক', classes: [], minAge: 3, maxAge: 7,  showMeta: true },
      { id: 'B', label: 'খ', classes: [], minAge: 3, maxAge: 9,  showMeta: true },
      { id: 'C', label: 'গ', classes: [], minAge: 3, maxAge: 11, showMeta: true }
    ],
    girls: [
      { id: 'A', label: 'ক', classes: [], minAge: 3, maxAge: 7,  showMeta: true },
      { id: 'B', label: 'খ', classes: [], minAge: 3, maxAge: 9,  showMeta: true },
      { id: 'C', label: 'গ', classes: [], minAge: 3, maxAge: 11, showMeta: true }
    ],
    cult: [
      { id: 'A', label: 'ক', classes: ['PP', 'I', 'II'],    minAge: null, maxAge: null, showMeta: true },
      { id: 'B', label: 'খ', classes: ['III', 'IV', 'V'],   minAge: null, maxAge: null, showMeta: true }
    ],
    teach: [
      { id: '',  label: '',  classes: [], minAge: null, maxAge: null, showMeta: false }
    ]
  };

  /* মাঠের ৪টি জোন (ট্র্যাক, জাম্পিং/ফিল্ড, যোগা/জিম, সাংস্কৃতিক) ও ধরনভিত্তিক ডিফল্ট শিট কপি সংখ্যা */
  SA.EVENTS.ZONES = [
    { id: 'track',   icon: '🏃', label: 'ট্র্যাক (দৌড় ও শিক্ষক)',   color: '#1d4ed8' },
    { id: 'field',   icon: '🦘', label: 'জাম্পিং ও ফিল্ড',          color: '#0f766e' },
    { id: 'yogagym', icon: '🧘', label: 'যোগাসন ও জিমন্যাস্টিক্স',   color: '#7e22ce' },
    { id: 'cult',    icon: '🎨', label: 'সাংস্কৃতিক (অঙ্কন/আবৃত্তি)', color: '#c2410c' }
  ];

  SA.EVENTS.DEFAULT_SHEET_COPIES = {
    track:   { office: 1, calling: 1, starter: 1, judge: 1, final: 1 },
    field:   { office: 1, calling: 1, starter: 0, judge: 1, final: 1 },
    yogagym: { office: 1, calling: 1, starter: 0, judge: 3, final: 1 },
    cult:    { office: 1, calling: 1, starter: 0, judge: 3, final: 1 }
  };

  /* ইন্ট্রা-স্কুল ও ইন্টার-স্কুলের জন্য প্রস্তুত কাস্টম ইভেন্ট প্রিসেট */
  SA.EVENTS.CUSTOM_PRESETS = [
    { cat: 'boys',  sec: 'A', name: 'বিস্কুট দৌড়',       en: 'Biscuit Race' },
    { cat: 'girls', sec: 'A', name: 'বিস্কুট দৌড়',       en: 'Biscuit Race' },
    { cat: 'boys',  sec: 'B', name: 'অঙ্ক দৌড়',           en: 'Maths Race' },
    { cat: 'girls', sec: 'B', name: 'অঙ্ক দৌড়',           en: 'Maths Race' },
    { cat: 'boys',  sec: 'C', name: 'বস্তা দৌড়',          en: 'Sack Race' },
    { cat: 'girls', sec: 'C', name: 'মিউজিক্যাল চেয়ার',    en: 'Musical Chair' },
    { cat: 'boys',  sec: 'C', name: 'বল ছোঁড়া',           en: 'Ball Throw' },
    { cat: 'girls', sec: 'C', name: 'বল ছোঁড়া',           en: 'Ball Throw' },
    { cat: 'cult',  sec: 'B', name: 'কুইজ প্রতিযোগিতা',   en: 'Quiz Competition' },
    { cat: 'cult',  sec: 'B', name: 'যেমন খুশি সাজো',     en: 'Go As You Like' }
  ];

  SA.EVENTS.INTRA_PRESETS = SA.EVENTS.CUSTOM_PRESETS.slice();
  SA.EVENTS.INTER_PRESETS = [
    { cat: 'boys',  sec: '', name: 'ম্যারাথন দৌড়',     en: 'Marathon Race', noSec: true, exclusive: true },
    { cat: 'girls', sec: '', name: 'ম্যারাথন দৌড়',     en: 'Marathon Race', noSec: true, exclusive: true },
    { cat: 'boys',  sec: 'B', name: 'রিলে দৌড়',         en: 'Relay Race' },
    { cat: 'girls', sec: 'B', name: 'রিলে দৌড়',         en: 'Relay Race' },
    { cat: 'boys',  sec: 'A', name: 'স্পুন-মার্বেল দৌড়', en: 'Spoon & Marble Race' },
    { cat: 'girls', sec: 'A', name: 'স্পুন-মার্বেল দৌড়', en: 'Spoon & Marble Race' }
  ];
})(window);


