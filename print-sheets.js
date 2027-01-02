/* ============================================================================
   Sports Arena v2.0 — ধাপ ৩: প্রিন্ট ও মাঠের শিট ইঞ্জিন
   - চেস্ট কার্ড (রঙিন/সাদা-কালো, QR, ঐচ্ছিক বাচ্চার ছবি) ও এসকর্ট/অফিশিয়াল ব্যাজ
   - মাস্টার শিডিউল (ডাবল-ইভেন্ট ক্ল্যাশ সতর্কতাসহ)
   - ৪-কপি ইভেন্ট শিট (অফিস, কলিং, স্টার্টার জাজ, ফাইনাল জাজমেন্ট + হিট + ইভেন্ট QR)
   - সাংস্কৃতিক ব্লাইন্ড জাজিং (A-F / M-R স্ক্যানযোগ্য QR স্টিকার, সিঙ্গেল PNG ও ২ রকম শিট)
   - জিমন্যাস্টিক্স ছবিসহ গাইড ও ৪-জাজ শিট (হালকা কমলা থিম + আসল NA লোগো)
   - সার্টিফিকেট মডিউল (টেক্সট/স্বাক্ষর সেটআপ, ঐচ্ছিক ছবি, বড় QR ও প্রিন্ট)
   ============================================================================ */
(function (global) {
  'use strict';

  const SA = (global.SA = global.SA || {});
  const $ = id => document.getElementById(id);

  /* ১২টি উচ্চ-কন্ট্রাস্ট স্কুল/ইউনিট ফ্রেম কালার */
  const PAL = [
    '#0a3a8a', '#8f1128', '#0f5a2a', '#6a1b8a', '#0e7490', '#b45309',
    '#be185d', '#312e81', '#1e6b52', '#9a3412', '#1d4ed8', '#581c87'
  ];
  /* বালক/বালিকা/সাংস্কৃতিক/শিক্ষক ও ক-খ-গ বিভাগ অনুযায়ী স্বতন্ত্র কালার */
  const NCM = {
    boys:  { A: '#1d4ed8', B: '#0e7490', C: '#1e3a8a' },
    girls: { A: '#dc2626', B: '#db2777', C: '#881337' },
    cult:  { A: '#059669', B: '#7c3aed' },
    teach: { '': '#ea580c' }
  };

  /* ৪০টি প্রিন্ট-রেডি হাই-কন্ট্রাস্ট চেস্ট কার্ড কালার প্রিসেট (ফ্রেম + ৩ডি নম্বর) */
  const CHEST_COLOR_PRESETS = [
    // নীল ও টিল (৮টি)
    { id: 'royal_navy',      name: 'রয়্যাল নেভি',      grp: 'blue',   frame: '#0a3a8a', num: '#0d47a1' },
    { id: 'cobalt_blue',     name: 'কোবাল্ট ব্লু',     grp: 'blue',   frame: '#1d4ed8', num: '#1e3a8a' },
    { id: 'ocean_cyan',      name: 'ওশান সায়ান',      grp: 'blue',   frame: '#0e7490', num: '#0369a1' },
    { id: 'midnight_blue',   name: 'মিডনাইট ব্লু',     grp: 'blue',   frame: '#172554', num: '#1d4ed8' },
    { id: 'sapphire_red',    name: 'স্যাফায়ার-লাল',    grp: 'blue',   frame: '#1e40af', num: '#dc2626' },
    { id: 'electric_azure',  name: 'অ্যাজিউর ব্লু',    grp: 'blue',   frame: '#0284c7', num: '#0c4a6e' },
    { id: 'deep_teal',       name: 'ডিপ টিল',         grp: 'blue',   frame: '#115e59', num: '#0f766e' },
    { id: 'peacock_blue',    name: 'ময়ূরকণ্ঠী',        grp: 'blue',   frame: '#0f4c5c', num: '#0891b2' },
    // অরেঞ্জ ও সোনালি (৫টি)
    { id: 'c_orange_gold',   name: 'রয়্যাল অরেঞ্জ-গোল্ড',    grp: 'warm',   frame: '#EA580C', num: '#9A3412' },
    { id: 'c_amber_bronze',  name: 'অ্যাম্বার ব্রোঞ্জ',        grp: 'warm',   frame: '#D97706', num: '#92400E' },
    { id: 'c_tangerine_nv',  name: 'ট্যানজারিন নেভি',         grp: 'warm',   frame: '#F97316', num: '#1E3A8A' },
    { id: 'c_sunset_mrn',    name: 'সানসেট ম্যারুন',          grp: 'warm',   frame: '#C2410C', num: '#7C2D12' },
    { id: 'c_marigold_iv',   name: 'ম্যারিগোল্ড আইভরি',       grp: 'warm',   frame: '#B45309', num: '#78350F' },
    // লাল ও ম্যারুন (৮টি)
    { id: 'crimson_red',     name: 'ক্রিমসন রেড',      grp: 'red',    frame: '#b91c1c', num: '#dc2626' },
    { id: 'royal_maroon',    name: 'রয়্যাল ম্যারুন',    grp: 'red',    frame: '#7f1d1d', num: '#b91c1c' },
    { id: 'ruby_red',        name: 'রুবি রেড',         grp: 'red',    frame: '#9f1239', num: '#e11d48' },
    { id: 'scarlet_fire',    name: 'স্কারলেট লাল',     grp: 'red',    frame: '#dc2626', num: '#991b1b' },
    { id: 'wine_burgundy',   name: 'বার্গান্ডি ওয়াইন',  grp: 'red',    frame: '#6b1228', num: '#be123c' },
    { id: 'cherry_rose',     name: 'চেরি রোজ',         grp: 'red',    frame: '#be123c', num: '#9f1239' },
    { id: 'vermilion_navy',  name: 'সিঁদুরে-নীল',      grp: 'red',    frame: '#c81e1e', num: '#1e3a8a' },
    { id: 'coral_red',       name: 'কোরাল রেড',        grp: 'red',    frame: '#e11d48', num: '#881337' },
    // সবুজ ও পান্না (৭টি)
    { id: 'emerald_green',   name: 'পান্না সবুজ',      grp: 'green',  frame: '#047857', num: '#065f46' },
    { id: 'forest_green',    name: 'ফরেস্ট গ্রিন',     grp: 'green',  frame: '#14532d', num: '#15803d' },
    { id: 'jade_green',      name: 'জেড গ্রিন',        grp: 'green',  frame: '#0d9488', num: '#115e59' },
    { id: 'leaf_green',      name: 'পাতা সবুজ',        grp: 'green',  frame: '#15803d', num: '#166534' },
    { id: 'olive_green',     name: 'অলিভ গ্রিন',       grp: 'green',  frame: '#3f6212', num: '#4d7c0f' },
    { id: 'pine_green',      name: 'পাইন গ্রিন',       grp: 'green',  frame: '#064e3b', num: '#059669' },
    { id: 'mint_emerald',    name: 'মিন্ট এমেরাল্ড',   grp: 'green',  frame: '#059669', num: '#0f766e' },
    // বেগুনি ও গোলাপি (৭টি)
    { id: 'royal_purple',    name: 'রয়্যাল পার্পল',    grp: 'purple', frame: '#581c87', num: '#7c3aed' },
    { id: 'amethyst_violet', name: 'অ্যামেথিস্ট',      grp: 'purple', frame: '#6d28d9', num: '#4c1d95' },
    { id: 'indigo_royal',    name: 'রয়্যাল ইন্ডিগো',   grp: 'purple', frame: '#312e81', num: '#4338ca' },
    { id: 'magenta_pink',    name: 'ম্যাজেন্টা',       grp: 'purple', frame: '#a21caf', num: '#c026d3' },
    { id: 'hot_rose',        name: 'ডিপ গোলাপি',       grp: 'purple', frame: '#be185d', num: '#db2777' },
    { id: 'plum_berry',      name: 'প্লাম বেরি',       grp: 'purple', frame: '#701a75', num: '#9d174d' },
    { id: 'orchid_purple',   name: 'অর্কিড বেগুনি',    grp: 'purple', frame: '#7e22ce', num: '#6b21a8' },
    // কমলা, সোনালি ও ব্রোঞ্জ (৬টি)
    { id: 'burnt_orange',    name: 'বার্নট অরেঞ্জ',    grp: 'warm',   frame: '#c2410c', num: '#ea580c' },
    { id: 'tiger_orange',    name: 'টাইগার কমলা',      grp: 'warm',   frame: '#ea580c', num: '#9a3412' },
    { id: 'amber_gold',      name: 'অ্যাম্বার গোল্ড',  grp: 'warm',   frame: '#b45309', num: '#d97706' },
    { id: 'bronze_gold',     name: 'ব্রোঞ্জ গোল্ড',    grp: 'warm',   frame: '#92400e', num: '#b45309' },
    { id: 'chocolate_brown', name: 'চকলেট ব্রাউন',     grp: 'warm',   frame: '#78350f', num: '#9a3412' },
    { id: 'terracotta',      name: 'টেরাকোটা',         grp: 'warm',   frame: '#9a3412', num: '#c2410c' },
    // ডার্ক ও স্পেশাল কনট্রাস্ট (৪টি)
    { id: 'obsidian_gold',   name: 'অবসিডিয়ান-গোল্ড',  grp: 'dark',   frame: '#111827', num: '#b45309' },
    { id: 'slate_steel',     name: 'স্লেট স্টিল',      grp: 'dark',   frame: '#334155', num: '#1e293b' },
    { id: 'carbon_red',      name: 'কার্বন-লাল',       grp: 'dark',   frame: '#18181b', num: '#dc2626' },
    { id: 'navy_crimson',    name: 'নেভি-ক্রিমসন',     grp: 'dark',   frame: '#0f172a', num: '#e11d48' }
  ];

  const CHEST_PRESET_MAP = Object.fromEntries(CHEST_COLOR_PRESETS.map(p => [p.id, p]));

  const DEFAULT_CHEST_DIVS = [
    { key: 'boys:A',  cat: 'boys',  sec: 'A', label: 'বালক ক',      defPreset: 'cobalt_blue' },
    { key: 'boys:B',  cat: 'boys',  sec: 'B', label: 'বালক খ',      defPreset: 'ocean_cyan' },
    { key: 'boys:C',  cat: 'boys',  sec: 'C', label: 'বালক গ',      defPreset: 'royal_navy' },
    { key: 'girls:A', cat: 'girls', sec: 'A', label: 'বালিকা ক',    defPreset: 'crimson_red' },
    { key: 'girls:B', cat: 'girls', sec: 'B', label: 'বালিকা খ',    defPreset: 'hot_rose' },
    { key: 'girls:C', cat: 'girls', sec: 'C', label: 'বালিকা গ',    defPreset: 'wine_burgundy' },
    { key: 'cult:A',  cat: 'cult',  sec: 'A', label: 'সাংস্কৃতিক ক', defPreset: 'emerald_green' },
    { key: 'cult:B',  cat: 'cult',  sec: 'B', label: 'সাংস্কৃতিক খ', defPreset: 'amethyst_violet' },
    { key: 'teach:',  cat: 'teach', sec: '',  label: 'শিক্ষক',       defPreset: 'burnt_orange' }
  ];
  const DEFAULT_CHEST_DIV_MAP = Object.fromEntries(DEFAULT_CHEST_DIVS.map(d => [d.key, d]));

  const AUTO_DIV_PRESET_POOL = [
    'cobalt_blue', 'crimson_red', 'emerald_green', 'royal_purple', 'burnt_orange',
    'ocean_cyan', 'hot_rose', 'forest_green', 'indigo_royal', 'amber_gold',
    'royal_navy', 'wine_burgundy', 'jade_green', 'magenta_pink', 'terracotta',
    'deep_teal', 'ruby_red', 'leaf_green', 'amethyst_violet', 'obsidian_gold'
  ];

  function getChestDivs() {
    const out = [];
    const seen = new Set();
    const pushDiv = (cat, sec, label) => {
      const c = String(cat || 'boys');
      const s = String(sec || '');
      const key = `${c}:${s}`;
      if (seen.has(key)) return;
      seen.add(key);
      const defItem = DEFAULT_CHEST_DIV_MAP[key];
      const defPreset = (defItem && defItem.defPreset) || AUTO_DIV_PRESET_POOL[out.length % AUTO_DIV_PRESET_POOL.length];
      out.push({ key, cat: c, sec: s, label: String(label || key).trim(), defPreset });
    };

    try {
      if (SA.Rules && typeof SA.Rules.getCategories === 'function') {
        const cats = SA.Rules.getCategories() || [];
        cats.forEach(c => {
          const cLbl = (SA.Rules.catLabel ? SA.Rules.catLabel(c.id) : (c.label || c.id));
          if (c.noSec) {
            pushDiv(c.id, '', cLbl);
            return;
          }
          const secs = (SA.Rules.getSections ? SA.Rules.getSections(c.id) : []) || [];
          const validSecs = secs.filter(s => s && s.id);
          if (!validSecs.length) {
            pushDiv(c.id, '', cLbl);
          } else {
            validSecs.forEach(s => {
              const sLbl = (SA.Rules.secLabel ? SA.Rules.secLabel(c.id, s.id, false) : (s.label || s.id));
              pushDiv(c.id, s.id, `${cLbl} ${sLbl}`.trim());
            });
          }
        });
      }
      // Also include any active athlete divisions (e.g. custom intra-school classes) not yet in list
      const aths = (SA.DB && SA.DB.state && SA.DB.state.athletes) ? scopedAthletes() : [];
      aths.forEach(a => {
        if (!a || !a.cat) return;
        const cLbl = (SA.Rules && SA.Rules.catLabel) ? SA.Rules.catLabel(a.cat) : a.cat;
        const sLbl = a.sec ? ((SA.Rules && SA.Rules.secLabel) ? SA.Rules.secLabel(a.cat, a.sec, false) : a.sec) : '';
        pushDiv(a.cat, a.sec || '', `${cLbl}${sLbl ? ' ' + sLbl : ''}`.trim());
      });
    } catch (_e) {}

    return out.length ? out : DEFAULT_CHEST_DIVS.slice();
  }

  const CHEST_PRESET_STORAGE_KEY = 'sa_chest_div_presets_v1';

  function defaultChestDivPresets() {
    const out = {};
    getChestDivs().forEach(d => {
      const p = CHEST_PRESET_MAP[d.defPreset] || CHEST_COLOR_PRESETS[0];
      out[d.key] = {
        presetId: p.id,
        framePresetId: p.id,
        numPresetId: p.id,
        frame: p.frame,
        num: p.num
      };
    });
    return out;
  }

  function loadChestDivPresets() {
    const base = defaultChestDivPresets();
    try {
      const raw = global.localStorage && global.localStorage.getItem(CHEST_PRESET_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          Object.keys(parsed).forEach(k => {
            const it = parsed[k];
            if (it && it.frame && it.num) {
              const pid = it.presetId || 'custom';
              base[k] = {
                presetId: pid,
                framePresetId: it.framePresetId || pid,
                numPresetId: it.numPresetId || pid,
                frame: String(it.frame),
                num: String(it.num)
              };
            }
          });
        }
      }
    } catch (_e) {}
    return base;
  }

  function saveChestDivPresets() {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(CHEST_PRESET_STORAGE_KEY, JSON.stringify(ST.chestDivPresets));
      }
    } catch (_e) {}
  }

  function divKeyOf(cat, sec) {
    return `${cat || 'boys'}:${sec || ''}`;
  }

  function getDivPresetStyle(divKey) {
    const map = ST.chestDivPresets || defaultChestDivPresets();
    const cur = map[divKey];
    if (cur && cur.frame && cur.num) {
      const fpId = cur.framePresetId || cur.presetId || 'custom';
      const npId = cur.numPresetId || cur.presetId || 'custom';
      const pBoth = CHEST_PRESET_MAP[cur.presetId];
      const pFrame = CHEST_PRESET_MAP[fpId];
      const pNum = CHEST_PRESET_MAP[npId];
      const frameName = pFrame ? pFrame.name : 'কাস্টম';
      const numName = pNum ? pNum.name : 'কাস্টম';
      const name = pBoth
        ? pBoth.name
        : (fpId === npId && pFrame ? pFrame.name : `${frameName} + ${numName}`);
      return {
        presetId: cur.presetId || 'custom',
        framePresetId: fpId,
        numPresetId: npId,
        frameName,
        numName,
        name,
        frame: cur.frame,
        num: cur.num
      };
    }
    const divs = getChestDivs();
    const foundDiv = divs.find(d => d.key === divKey);
    const def = (foundDiv && CHEST_PRESET_MAP[foundDiv.defPreset]) || CHEST_COLOR_PRESETS[0];
    return {
      presetId: def.id,
      framePresetId: def.id,
      numPresetId: def.id,
      frameName: def.name,
      numName: def.name,
      name: def.name,
      frame: def.frame,
      num: def.num
    };
  }


  /* ৪০টি আলাদা সার্টিফিকেট কালার প্রিসেট (চেস্ট কার্ড প্রিসেট থেকে সম্পূর্ণ পৃথক) */
  const CERT_COLOR_PRESETS = [
    // নীল ও সিলভার (৮টি)
    { id: 'c_navy_gold',     name: 'রয়্যাল নেভি-গোল্ড',      grp: 'blue',   pri: '#003B73', dark: '#002247', acc: '#D4A017', bg: '#FFFDF8', ink: '#0B2545' },
    { id: 'c_sapphire_silv', name: 'স্যাফায়ার সিলভার',       grp: 'blue',   pri: '#0B4EA2', dark: '#072B61', acc: '#94A3B8', bg: '#F4F8FD', ink: '#0A2652' },
    { id: 'c_cobalt_gold',   name: 'কোবাল্ট-গোল্ড',          grp: 'blue',   pri: '#1D4ED8', dark: '#1E3A8A', acc: '#EAB308', bg: '#F8FAFF', ink: '#172554' },
    { id: 'c_midnight_ind',  name: 'মিডনাইট ইন্ডিগো',        grp: 'blue',   pri: '#1E1B4B', dark: '#0F172A', acc: '#C0C8D4', bg: '#F6F7FB', ink: '#1E1B4B' },
    { id: 'c_ocean_teal',    name: 'ওশান টিল-গোল্ড',         grp: 'blue',   pri: '#0E7490', dark: '#155E75', acc: '#D97706', bg: '#F4FCFD', ink: '#083344' },
    { id: 'c_peacock_champ', name: 'পিকক ব্লু-শ্যাম্পেইন',   grp: 'blue',   pri: '#0F4C5C', dark: '#082F3A', acc: '#E0B84C', bg: '#F6FBFC', ink: '#0B323D' },
    { id: 'c_azure_silver',  name: 'অ্যাজিউর সিলভার',        grp: 'blue',   pri: '#0284C7', dark: '#0369A1', acc: '#CBD5E1', bg: '#F2F9FE', ink: '#0C4A6E' },
    { id: 'c_denim_bronze',  name: 'ডেনিম স্টিল-ব্রোঞ্জ',    grp: 'blue',   pri: '#1E40AF', dark: '#172554', acc: '#B45309', bg: '#F7F9FD', ink: '#172554' },
    // লাল ও ম্যারুন (৮টি)
    { id: 'c_maroon_gold',   name: 'রয়্যাল ম্যারুন-গোল্ড',   grp: 'red',    pri: '#6D0C1B', dark: '#45050F', acc: '#D49B2A', bg: '#FFFBF2', ink: '#4E0813' },
    { id: 'c_crimson_herit', name: 'ক্রিমসন হেরিটেজ',        grp: 'red',    pri: '#991B1B', dark: '#691010', acc: '#E5B53B', bg: '#FFFAF4', ink: '#5C0E0E' },
    { id: 'c_burgundy_wine', name: 'বার্গান্ডি ওয়াইন',       grp: 'red',    pri: '#5B1024', dark: '#3B0816', acc: '#DDA74F', bg: '#FEF9F5', ink: '#460A1B' },
    { id: 'c_ruby_silver',   name: 'রুবি রেড-সিলভার',        grp: 'red',    pri: '#9F1239', dark: '#6B0A26', acc: '#CBD5E1', bg: '#FFF6F8', ink: '#5C0A21' },
    { id: 'c_scarlet_gold',  name: 'স্কারলেট-গোল্ড',         grp: 'red',    pri: '#B91C1C', dark: '#7F1D1D', acc: '#EAB308', bg: '#FFFAF5', ink: '#6B1212' },
    { id: 'c_rose_maroon',   name: 'রোজ ম্যারুন-আইভরি',      grp: 'red',    pri: '#881337', dark: '#4C0519', acc: '#D99B38', bg: '#FDF7F8', ink: '#4C0519' },
    { id: 'c_velvet_cherry', name: 'ভেলভেট চেরি-ব্রোঞ্জ',    grp: 'red',    pri: '#7F1D1D', dark: '#450A0A', acc: '#B45309', bg: '#FCF8F2', ink: '#450A0A' },
    { id: 'c_coral_gold',    name: 'কোরাল রেড-গোল্ড',        grp: 'red',    pri: '#BE123C', dark: '#881337', acc: '#F59E0B', bg: '#FFF7F8', ink: '#6B0F28' },
    // সবুজ ও এমেরাল্ড (৭টি)
    { id: 'c_emerald_gold',  name: 'এমেরাল্ড শিল্ড-গোল্ড',   grp: 'green',  pri: '#065F46', dark: '#033D2D', acc: '#D4A017', bg: '#F7FCF9', ink: '#04392A' },
    { id: 'c_forest_gold',   name: 'ফরেস্ট গ্রিন-গোল্ড',     grp: 'green',  pri: '#14532D', dark: '#0A321B', acc: '#E0A82E', bg: '#F6FBF6', ink: '#0C381D' },
    { id: 'c_pine_champ',    name: 'পাইন জেড-শ্যাম্পেইন',    grp: 'green',  pri: '#064E3B', dark: '#022C22', acc: '#E6C262', bg: '#F5FBF8', ink: '#033025' },
    { id: 'c_olive_gold',    name: 'অলিভ-অ্যান্টিক গোল্ড',   grp: 'green',  pri: '#3F6212', dark: '#253A0A', acc: '#CA8A04', bg: '#FBFDF4', ink: '#2A410B' },
    { id: 'c_teal_silver',   name: 'টিল গ্রিন-সিলভার',       grp: 'green',  pri: '#115E59', dark: '#0A3B38', acc: '#94A3B8', bg: '#F4FBFA', ink: '#0A3B38' },
    { id: 'c_leaf_bronze',   name: 'লিফ গ্রিন-ব্রোঞ্জ',      grp: 'green',  pri: '#15803D', dark: '#166534', acc: '#C2841B', bg: '#F6FCF6', ink: '#0E4423' },
    { id: 'c_deep_sage',     name: 'ডিপ সেজ-গোল্ড',          grp: 'green',  pri: '#0F766E', dark: '#0B4D48', acc: '#EAB308', bg: '#F4FCFB', ink: '#0B4D48' },
    // বেগুনি ও রয়্যাল (৭টি)
    { id: 'c_amethyst_gold', name: 'রয়্যাল অ্যামেথিস্ট',     grp: 'purple', pri: '#4C1D95', dark: '#2E1065', acc: '#D4A24C', bg: '#FAF7FF', ink: '#2E1065' },
    { id: 'c_imperial_purp', name: 'ইম্পেরিয়াল পার্পল',      grp: 'purple', pri: '#581C87', dark: '#3B0764', acc: '#EAB308', bg: '#FBF7FF', ink: '#3B0764' },
    { id: 'c_indigo_gold',   name: 'রয়্যাল ইন্ডিগো-গোল্ড',   grp: 'purple', pri: '#312E81', dark: '#1E1B4B', acc: '#D9A434', bg: '#F6F7FF', ink: '#1E1B4B' },
    { id: 'c_plum_rosegold', name: 'প্লাম বেরি-রোজগোল্ড',    grp: 'purple', pri: '#701A75', dark: '#4A044E', acc: '#D9779B', bg: '#FDF6FC', ink: '#4A044E' },
    { id: 'c_magenta_silv',  name: 'ম্যাজেন্টা-সিলভার',      grp: 'purple', pri: '#86198F', dark: '#581C61', acc: '#CBD5E1', bg: '#FCF6FD', ink: '#581C61' },
    { id: 'c_deep_wine_g',   name: 'ডিপ ওয়াইন-গোল্ড',        grp: 'purple', pri: '#6B21A8', dark: '#4C1D95', acc: '#E2B44F', bg: '#FBF8FF', ink: '#3B0F7A' },
    { id: 'c_orchid_champ',  name: 'অর্কিড-শ্যাম্পেইন',      grp: 'purple', pri: '#7E22CE', dark: '#581C87', acc: '#DEB858', bg: '#FCF8FF', ink: '#4A1473' },
    // কমলা, সোনালি ও ব্রোঞ্জ (৬টি)
    { id: 'c_burnt_orange',  name: 'বার্নট অরেঞ্জ-গোল্ড',    grp: 'warm',   pri: '#9A3412', dark: '#621F08', acc: '#EAB308', bg: '#FFF9F2', ink: '#5E1D07' },
    { id: 'c_amber_navy',    name: 'অ্যাম্বার-নেভি',         grp: 'warm',   pri: '#B45309', dark: '#78350F', acc: '#1E3A8A', bg: '#FFFBF2', ink: '#4A2308' },
    { id: 'c_bronze_cream',  name: 'রয়্যাল ব্রোঞ্জ-ক্রিম',   grp: 'warm',   pri: '#78350F', dark: '#451A03', acc: '#D99B26', bg: '#FDF8F0', ink: '#451A03' },
    { id: 'c_terracotta_g',  name: 'টেরাকোটা-গোল্ড',         grp: 'warm',   pri: '#C2410C', dark: '#7C2D12', acc: '#E5B53B', bg: '#FFF8F2', ink: '#6C260E' },
    { id: 'c_copper_char',   name: 'কপার-চারকোল',            grp: 'warm',   pri: '#92400E', dark: '#592406', acc: '#B87333', bg: '#FCF7F0', ink: '#461E07' },
    { id: 'c_antique_gold',  name: 'অ্যান্টিক গোল্ড-ব্ল্যাক', grp: 'warm',   pri: '#A16207', dark: '#713F12', acc: '#1F2937', bg: '#FFFCF2', ink: '#3F2305' },
    // ডার্ক ও মেটালিক (৪টি)
    { id: 'c_obsidian_gold', name: 'অবসিডিয়ান-গোল্ড',        grp: 'dark',   pri: '#111827', dark: '#030712', acc: '#D4A017', bg: '#FCFBF7', ink: '#111827' },
    { id: 'c_slate_silver',  name: 'স্লেট স্টিল-সিলভার',    grp: 'dark',   pri: '#334155', dark: '#1E293B', acc: '#94A3B8', bg: '#F7F9FC', ink: '#0F172A' },
    { id: 'c_charcoal_rose', name: 'চারকোল-রোজগোল্ড',        grp: 'dark',   pri: '#1F2937', dark: '#111827', acc: '#C78B6F', bg: '#FCF9F7', ink: '#111827' },
    { id: 'c_carbon_plat',   name: 'কার্বন নেভি-প্ল্যাটিনাম', grp: 'dark',  pri: '#0F172A', dark: '#020617', acc: '#CBD5E1', bg: '#F6F8FB', ink: '#0F172A' }
  ];

  const CERT_PRESET_MAP = Object.fromEntries(CERT_COLOR_PRESETS.map(p => [p.id, p]));
  const CERT_PRESET_STORAGE_KEY = 'sa_cert_preset_v1';

  const CERT_TEMPLATES = [
    { id: 'bkss_2027',    icon: '🏫', label: 'ভরতপুর কিশলয় শিক্ষা সদন ২০২৭',        defPreset: 'c_navy_gold', img: 'tpl-bkss-2027.webp',   overlayMode: 'bkss' },
    { id: 'univ_achieve', icon: '🌟', label: 'ইউনিভার্সাল স্পোর্টস (লোগো+QR ফ্রেম)', defPreset: 'c_navy_gold', img: 'tpl-univ-achieve.webp', overlayMode: 'univ' },
    { id: 'custom_bg',    icon: '🖼️', label: 'নিজস্ব আপলোড বর্ডার',                 defPreset: 'c_navy_gold', padTop: 24, padBot: 24, padSide: 28 }
  ];

  const CERT_FONT_PAIRS = [
    { id: 'royal_classic',     label: '1. Royal Classic (Cinzel + Great Vibes + Lora)',           head: 'Cinzel',             sub: 'Lora',              name: 'Great Vibes',      body: 'Lora' },
    { id: 'imperial_heritage', label: '2. Imperial Heritage (Playfair + Alex Brush + Merriweather)', head: 'Playfair Display', sub: 'Merriweather',      name: 'Alex Brush',       body: 'Merriweather' },
    { id: 'modern_athletic',   label: '3. Modern Athletic (Montserrat + Playfair + Jakarta)',     head: 'Montserrat',         sub: 'Plus Jakarta Sans', name: 'Playfair Display', body: 'Plus Jakarta Sans' },
    { id: 'prestige_gold',     label: '4. Prestige Gold (Cormorant + Pinyon + Baskerville)',      head: 'Cormorant Garamond', sub: 'Libre Baskerville', name: 'Pinyon Script',    body: 'Libre Baskerville' },
    { id: 'clean_champion',    label: '5. Clean Champion (Oswald + Sacramento + Poppins)',        head: 'Oswald',             sub: 'Poppins',           name: 'Sacramento',       body: 'Poppins' }
  ];

  const CERT_FONT_OPTIONS = [
    ['Cinzel', 'Cinzel (Royal Serif)'],
    ['Playfair Display', 'Playfair Display (Classic)'],
    ['Cormorant Garamond', 'Cormorant Garamond (Elegant)'],
    ['Montserrat', 'Montserrat (Modern Bold)'],
    ['Oswald', 'Oswald (Athletic Tall)'],
    ['Great Vibes', 'Great Vibes (Calligraphy Script)'],
    ['Alex Brush', 'Alex Brush (Signature Script)'],
    ['Pinyon Script', 'Pinyon Script (Formal Script)'],
    ['Sacramento', 'Sacramento (Clean Script)'],
    ['Lora', 'Lora (Readable Serif)'],
    ['Merriweather', 'Merriweather (Classic Body)'],
    ['Libre Baskerville', 'Libre Baskerville (Book Serif)'],
    ['Plus Jakarta Sans', 'Plus Jakarta Sans (Clean Sans)'],
    ['Poppins', 'Poppins (Geometric Sans)']
  ];

  const CERT_TYPO_STORAGE_KEY = 'sa_cert_typo_v1';

  function defaultCertTypo() {
    return {
      pair: 'royal_classic',
      headFont: 'Cinzel',
      subFont: 'Lora',
      nameFont: 'Great Vibes',
      bodyFont: 'Lora',
      headSize: 23,
      subSize: 14,
      nameSize: 38,
      bodySize: 15,
      offsetAll: 0,
      offsetHead: 0,
      offsetSub: 0,
      offsetName: 0,
      offsetBody: 0,
      offsetSig: 0,
      sigScale: 100,
      sig1X: 0,
      sig1Y: 0,
      sig2X: 0,
      sig2Y: 0,
      offsetPosPill: 0,
      offsetEvPill: 0,
      offsetDate: 0,
      lineHeight: 1.48,
      sidePad: 0,
      logoPos: 'left',       // 'left' | 'center' | 'right'
      logoSizeMm: 24,        // 12..44 mm
      logoX: 0,              // -40..40 mm
      logoY: 0,              // -20..40 mm
      qrPos: 'bottom_right', // 'bottom_right' | 'bottom_left' | 'top_right' | 'top_left'
      qrSizeMm: 22,          // 14..34 mm
      qrX: 0,                // -40..40 mm
      qrY: 0,                // -40..40 mm
      borderStyle: 'double_gold', // 'double_gold' | 'ornate_corner' | 'sleek_thin' | 'none'
      pillStyle: 'filled',   // 'filled' | 'outline' | 'ribbon' | 'glass' | 'plain'
      pillRadius: 6,         // 2..50 mm
      pillBg: '',            // custom pill fill color
      pillBorder: '',        // custom pill border color
      pillText: '',          // custom pill text color
      pillOnBanner: true,
      pillOnPos: true,
      pillOnEvent: true,
      pillOnName: false,
      pillOnDate: true,
      evLaurel: true,
      backdropOn: false,
      backdropOpacity: 78,   // 20..95 %
      backdropColor: '#FFFFFF',
      headColor: '',
      nameColor: '',
      bodyColor: '',
      keepOriginalBg: true,
      fullBleed: false,
      showSerial: true,
      customBgImg: ''
    };
  }

  function hexToRgba(hex, alpha) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex || '#ffffff'));
    if (!m) return `rgba(255,255,255,${alpha})`;
    return `rgba(${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)},${alpha})`;
  }

  function certPillStyleCss(ty, st, kind, isTwo) {
    const enabledMap = {
      banner: ty.pillOnBanner !== false,
      pos:    ty.pillOnPos !== false,
      event:  ty.pillOnEvent !== false,
      name:   !!ty.pillOnName,
      date:   ty.pillOnDate !== false
    };
    const mode = enabledMap[kind] ? (ty.pillStyle || 'filled') : 'plain';
    const sc = isTwo ? 0.72 : 1;
    const rad = Math.max(1, Math.min(50, Number(ty.pillRadius) || 6));
    const radCss = rad >= 40 ? '999px' : `${(rad * sc).toFixed(1)}mm`;
    const pBg = ty.pillBg || (kind === 'banner' ? st.pri : kind === 'pos' ? st.acc : kind === 'date' ? '#ffffff' : mixHex(st.acc, '#ffffff', 0.78));
    const pBd = ty.pillBorder || (kind === 'banner' ? st.acc : kind === 'pos' ? shadeHex(st.acc, -26) : st.acc);
    const pTx = ty.pillText || (kind === 'banner' ? '#ffffff' : kind === 'pos' ? st.dark : st.ink);

    if (mode === 'plain') {
      const col = ty.pillText || (kind === 'banner' ? st.pri : kind === 'pos' ? st.pri : st.ink);
      return `background:transparent;border:none;box-shadow:none;padding:${(0.4 * sc).toFixed(1)}mm ${(2 * sc).toFixed(1)}mm;border-radius:0;color:${col};`;
    }
    if (mode === 'outline') {
      const col = ty.pillText || (kind === 'banner' ? st.pri : st.ink);
      return `background:transparent;border:${(0.55 * sc).toFixed(2)}mm solid ${pBd};box-shadow:none;border-radius:${radCss};color:${col};`;
    }
    if (mode === 'glass') {
      const col = ty.pillText || st.ink;
      return `background:${hexToRgba(ty.pillBg || '#ffffff', 0.72)};border:${(0.5 * sc).toFixed(2)}mm solid ${pBd};box-shadow:0 2px 6px rgba(0,0,0,.08);border-radius:${radCss};color:${col};`;
    }
    if (mode === 'ribbon') {
      const bgGrad = `linear-gradient(90deg,${shadeHex(pBg, -18)},${pBg} 25%,${shadeHex(pBg, 14)} 50%,${pBg} 75%,${shadeHex(pBg, -18)})`;
      return `background:${bgGrad};border:${(0.55 * sc).toFixed(2)}mm solid ${pBd};border-left-width:${(1.6 * sc).toFixed(2)}mm;border-right-width:${(1.6 * sc).toFixed(2)}mm;border-radius:${(1.8 * sc).toFixed(1)}mm;box-shadow:0 2.5px 7px rgba(0,0,0,.20);color:${pTx};`;
    }
    // default: 'filled'
    const bgGrad = kind === 'date' && !ty.pillBg
      ? '#ffffff'
      : `linear-gradient(180deg,${shadeHex(pBg, 14)},${pBg} 58%,${shadeHex(pBg, -16)})`;
    return `background:${bgGrad};border:${(0.55 * sc).toFixed(2)}mm solid ${pBd};border-radius:${radCss};box-shadow:0 2px 6px rgba(0,0,0,.16);color:${pTx};`;
  }

  function loadCertTypo() {
    const base = defaultCertTypo();
    try {
      const raw = global.localStorage && global.localStorage.getItem(CERT_TYPO_STORAGE_KEY);
      if (raw) Object.assign(base, JSON.parse(raw) || {});
    } catch (_e) {}
    return base;
  }

  function saveCertTypo() {
    try {
      if (global.localStorage && ST.certTypo) {
        global.localStorage.setItem(CERT_TYPO_STORAGE_KEY, JSON.stringify(ST.certTypo));
      }
    } catch (_e) {}
  }

  function getCertTypo() {
    if (!ST.certTypo) ST.certTypo = loadCertTypo();
    return ST.certTypo;
  }

  function ensureCertGoogleFontsLoaded() {
    try {
      if (typeof document === 'undefined' || document.getElementById('sa-cert-gfonts')) return;
      const lnk = document.createElement('link');
      lnk.id = 'sa-cert-gfonts';
      lnk.rel = 'stylesheet';
      lnk.href = 'https://fonts.googleapis.com/css2?family=Alex+Brush&family=Cinzel:wght@600;700;800;900&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Great+Vibes&family=Hind+Siliguri:wght@400;600;700&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,500;0,700;1,500;1,700&family=Noto+Serif:ital,wght@0,600;0,700;0,800;1,600&family=Merriweather:ital,wght@0,400;0,700;1,400&family=Montserrat:wght@600;700;800;900&family=Oswald:wght@600;700&family=Pinyon+Script&family=Playfair+Display:ital,wght@0,700;0,900;1,600;1,700&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Poppins:wght@500;600;700&family=Sacramento&display=swap';
      document.head.appendChild(lnk);
    } catch (_e) {}
  }
  ensureCertGoogleFontsLoaded();

  function defaultCertStyle() {
    const p = CERT_PRESET_MAP['c_maroon_gold'] || CERT_COLOR_PRESETS[0];
    return { presetId: p.id, pri: p.pri, dark: p.dark, acc: p.acc, bg: p.bg, ink: p.ink };
  }

  function loadCertStyle() {
    const base = defaultCertStyle();
    try {
      const raw = global.localStorage && global.localStorage.getItem(CERT_PRESET_STORAGE_KEY);
      if (raw) {
        const it = JSON.parse(raw);
        if (it && it.pri && it.acc && it.bg) {
          return {
            presetId: it.presetId || 'custom',
            pri: String(it.pri),
            dark: String(it.dark || shadeHex(it.pri, -28)),
            acc: String(it.acc),
            bg: String(it.bg),
            ink: String(it.ink || shadeHex(it.pri, -18))
          };
        }
      }
    } catch (_e) {}
    return base;
  }

  function saveCertStyle() {
    try {
      if (global.localStorage && ST.certStyle) {
        global.localStorage.setItem(CERT_PRESET_STORAGE_KEY, JSON.stringify(ST.certStyle));
      }
    } catch (_e) {}
  }

  function getActiveCertStyle() {
    if (!ST.certStyle) ST.certStyle = loadCertStyle();
    const cur = ST.certStyle;
    const p = CERT_PRESET_MAP[cur.presetId];
    return {
      presetId: cur.presetId || 'custom',
      name: p ? p.name : 'কাস্টম কালার',
      pri: cur.pri,
      dark: cur.dark || shadeHex(cur.pri, -28),
      acc: cur.acc,
      bg: cur.bg || '#FFFDF8',
      ink: cur.ink || shadeHex(cur.pri, -18)
    };
  }

  /* জিমন্যাস্টিক্সের ৯টি আবশ্যিক এলিমেন্ট (বালক ও বালিকা — আসল ক্রপ করা ছবিসহ) */
  const GYM_ELEMENTS = {
    boys: [
      ['1', 'One-leg Handspring (B) → Round off (A) → Backflip (C), continuous', 'এক পায়ে হ্যান্ডস্প্রিং → রাউন্ড অফ → ব্যাকফ্লিপ', 'B+A+C', '1.20', 'b1.webp'],
      ['2', 'Split sit in three directions (left side, frontal, right side)', 'তিন দিকে স্প্লিট সিট (বাম, সামনে, ডান)', 'B+B+B', '1.20', 'b2.webp'],
      ['3', 'From frontal split: Press Handstand, hold 2 sec.', 'স্প্লিট সিট থেকে প্রেস হ্যান্ডস্ট্যান্ড (২ সেকেন্ড)', 'D', '0.80', 'b3.webp'],
      ['4', 'Handstand → Forward roll → stand up (straight arms & legs)', 'হ্যান্ডস্ট্যান্ড → ফরওয়ার্ড রোল → সোজা দাঁড়ানো', 'D', '0.80', 'b4.webp'],
      ['5', 'T-Balance, hold 2 sec.', 'টি-ব্যালেন্স (২ সেকেন্ড ধরে রাখা)', 'C', '0.60', 'b5.webp'],
      ['6', 'Backward roll to Prone position (straight arms & legs), hold 2 sec.', 'ব্যাকওয়ার্ড রোল থেকে প্রোন পজিশন (২ সেকেন্ড)', 'D', '0.80', 'b6.webp'],
      ['7', 'Jump straight 360° turn', 'লাফিয়ে সোজা ৩৬০° টার্ন', 'C', '0.60', 'b7.webp'],
      ['8', '2-3 running steps, Dive Roll or Fly Handspring', '২-৩ স্টেপ দৌড়ে ডাইভ রোল বা ফ্লাই স্প্রিং', 'D', '0.80', 'b8.webp'],
      ['9', '2-3 running steps: Forward Salto Tuck or Round off → Backward Salto Tuck', 'ফরওয়ার্ড বা ব্যাকওয়ার্ড স্যাল্টো (টাক)', 'E', '1.00', 'b9.webp']
    ],
    girls: [
      ['1', 'One-leg Handspring (B) → Round off (A) → Backflip (C), continuous', 'এক পায়ে হ্যান্ডস্প্রিং → রাউন্ড অফ → ব্যাকফ্লিপ', 'B+A+C', '1.20', 'b1.webp'],
      ['2', 'Split sit in three directions (left side, frontal, right side)', 'তিন দিকে স্প্লিট সিট (বাম, সামনে, ডান)', 'B+B+B', '1.20', 'b2.webp'],
      ['3', 'From frontal split: Press Handstand, hold 2 sec.', 'স্প্লিট সিট থেকে প্রেস হ্যান্ডস্ট্যান্ড (২ সেকেন্ড)', 'D', '0.80', 'b3.webp'],
      ['4', 'Handstand → Forward roll → stand up (straight arms & legs)', 'হ্যান্ডস্ট্যান্ড → ফরওয়ার্ড রোল → সোজা দাঁড়ানো', 'D', '0.80', 'b4.webp'],
      ['5', 'T-Balance, hold 2 sec.', 'টি-ব্যালেন্স (২ সেকেন্ড ধরে রাখা)', 'C', '0.60', 'b5.webp'],
      ['6', 'Backward roll to Prone position (straight arms & legs), hold 2 sec.', 'ব্যাকওয়ার্ড রোল থেকে প্রোন পজিশন (২ সেকেন্ড)', 'D', '0.80', 'b6.webp'],
      ['7', 'One-leg 360° turn (left straight leg on toe, right leg tuck)', 'এক পায়ে ৩৬০° টার্ন (বাম পা সোজা, ডান পা ভাঁজ)', 'C', '0.60', 'g7.webp'],
      ['8', '2-3 running steps, two different Leap Jumps', '২-৩ স্টেপ দৌড়ে দুটি ভিন্ন লিপ জাম্প', 'B+B', '0.80', 'g8.webp'],
      ['9', '2-3 running steps: Forward Salto Tuck or Round off → Backward Salto Tuck', 'ফরওয়ার্ড বা ব্যাকওয়ার্ড স্যাল্টো (টাক)', 'E', '1.00', 'b9.webp']
    ]
  };

  const ST = {
    // Field Tab 3 state
    fieldSub: 'sheets', // 'sched' | 'sheets' | 'blind' | 'gym'
    evIdx: 0,
    allEventsMode: false,
    useHeats: false,
    heatMax: 8,
    sheetQr: true,
    // Chest print options
    chestTpl: 'royal_gold',    // 'royal_gold' | 'athletic_track' | 'classic'
    chestColorBy: 'both', // 'both' (ইউনিট ফ্রেম + বালক-বালিকা/বিভাগ নম্বর) | 'div_preset' | 'div_frame' | 'school_red'
    chestLevel: 'auto',        // 'auto' | 'intra' | 'gp' | 'circle' | 'sub' | 'district' | 'state'
    chestShowName: true,       // প্রতিযোগীর নাম (ডিফল্ট: থাকবে)
    chestLang: 'en',           // 'en' (English: Boys/Girls + Group + Event + Name) | 'bn'
    chestPresetOpen: true,     // ৪০ কালার প্রিসেট স্টুডিও খোলা/বন্ধ (প্রিন্টিং অপশনে সরাসরি দেখাবে)
    chestPresetTarget: 'all',    // 'all' (সব বিভাগ) | 'boys:A' | 'boys:B' | ...
    chestPresetCat: 'all',     // 'all' | 'blue' | 'red' | 'green' | 'purple' | 'warm' | 'dark'
    chestApplyPart: 'both',    // 'both' | 'frame' (ব্যাকগ্রাউন্ড) | 'num' (চেস্ট নম্বর)
    chestPresetPopupAuto: true, // প্রিসেট বাছলেই লাইভ কার্ড পপ-আপ দেখাবে
    chestDivPresets: null,     // বিভাগভিত্তিক সেভ করা কালার প্রিসেট ম্যাপ
    chestOri: 'landscape',
    chestGroup: 'unit',
    chestPrintScope: 'all',    // 'all' | 'new'        // 'unit' | 'ev'
    chestBw: false,
    chestQr: true,
    chestPhoto: false,
    // Blind judging state
    blindSec: 'A', // 'A' (A-L, A1..) | 'B' (M-Z, B1..)
    blindEv: 'অঙ্কন',
    blindExtraRows: 0,
    // Zone QR Control Cards state
    qrZone: 'master', // 'all' | 'track' | 'field' | 'yogagym' | 'cult'
    qrPerPage: 4,  // 4 (2x2 large) | 6 (2x3)
    // Gymnastics state
    gymCat: 'boys',
    gymSec: 'B',
    gymExtraRows: 0,
    // Certificate state
    certMode: 'pos',            // 'pos' | 'par'
    certLayout: 'a4l',          // 'a4l' | 'a42'
    certTpl: 'bkss_2027',    // 'royal_ornate' | 'emerald_shield' | 'royal_silver' | 'minimal_wave' | 'classic_simple'
    certTheme: 'gold',          // legacy fallback
    certPresetOpen: true,       // ৪০ কালার প্রিসেট স্টুডিও খোলা/বন্ধ (সরাসরি দেখাবে)
    certPresetCat: 'all',       // 'all' | 'blue' | 'red' | 'green' | 'purple' | 'warm' | 'dark'
    certPresetPopupAuto: true,  // প্রিসেট বাছলেই লাইভ সার্টিফিকেট পপ-আপ দেখাবে
    certStyle: null,            // সেভ করা সার্টিফিকেট কালার প্রিসেট
    certPhoto: false,
    certQr: true,
    certShowClassRoll: true,
    certShowDivision: true,
    certTypo: null,
    certShowChest: true,
    certLang: 'en',             // 'en' | 'bn'
    certSearch: '',
    // Active preview buffer
    // Submission list options (persisted in localStorage)
    subRowsPerPage: (() => { try { return localStorage.getItem('sa_sub_rows_v1') || 'auto'; } catch (_e) { return 'auto'; } })(),
    subSplitMode: (() => { try { return localStorage.getItem('sa_sub_split_v1') || 'cat'; } catch (_e) { return 'cat'; } })(), // 'all' | 'cat' | 'event'
    subEventFilter: 'all',
    subLastUnitId: null,
    lastHtml: '',
    lastTitle: 'Sports Arena Print'
  };
  ST.chestDivPresets = loadChestDivPresets();
  ST.certStyle = loadCertStyle();

  /* ---------- ১. হেল্পার ও কমন প্রিন্ট ডকুমেন্ট ---------- */
  function absUrl(rel) {
    if (typeof global.SA_ASSET === 'function') {
      const hit = global.SA_ASSET(rel);
      if (hit && String(hit).startsWith('data:')) return hit;
    }
    try { return new URL(rel, global.location.href).href; } catch (_e) { return rel; }
  }

  function effHeader() {
    const me = SA.Auth.getCurrentUnit() || {};
    const ev = SA.DB.getActiveEvent() || {};
    return {
      h: me.heading || ev.name || 'বার্ষিক ক্রীড়া ও সাংস্কৃতিক প্রতিযোগিতা',
      s: me.sub_heading || ev.sub_heading || '',
      d: me.event_date || '',
      v: me.venue || '',
      unitName: me.name || ''
    };
  }

  function scopedAthletes() {
    const me = SA.Auth.getCurrentUnit();
    if (!me) return [];
    const ids = SA.Auth.scopeUnitIds(me);
    return (SA.DB.state.athletes || []).filter(a => ids.includes(a.unit_id));
  }

  function cmpChest(x, y) {
    const nx = parseInt(String(x.chest || '').replace(/\D/g, ''), 10) || 99999;
    const ny = parseInt(String(y.chest || '').replace(/\D/g, ''), 10) || 99999;
    return nx - ny || String(x.name || '').localeCompare(String(y.name || ''));
  }

  function buildPrintDoc(innerHtml, title, zoom, opts = {}) {
    const wm = absUrl('watermark-na.png');
    const land = /size:\s*A4\s+landscape/i.test(innerHtml);
    const hideWm = !!opts.noWatermark;
    const baseCss = `
      *,*::before,*::after{-webkit-print-color-adjust:exact;print-color-adjust:exact}
      body{margin:0;color:#111827;background:#fff;font:12.5px/1.38 "Hind Siliguri","Noto Sans Bengali",system-ui,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
      ${hideWm ? '' : `body::before{content:"";position:fixed;inset:0;z-index:-1;background:url("${wm}") center/68% no-repeat;opacity:.06}`}
      table{width:100%;border-collapse:collapse;font-size:13px}
      th,td{border:1.2px solid #1e293b;padding:4.5px 6px;text-align:left;vertical-align:middle;font-family:"Hind Siliguri","Noto Sans Bengali","Plus Jakarta Sans",system-ui,sans-serif}
      th{background:#e2e8f0;font-weight:700}
      tbody tr:nth-child(even)>td{background:#f8fafc}
      .pg{page-break-after:always;box-sizing:border-box}
      .pg:last-child{page-break-after:auto}
      .ttl{display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:2px solid #0f172a;padding-bottom:4px;margin-bottom:6px}
      .ttl-mid{flex:1;text-align:center;line-height:1.3}
      .ttl-logo{width:12mm;height:12mm;object-fit:contain}
      /* আধুনিক অফিশিয়াল লেটারহেড (নেভি-গোল্ড-টিল টপ বার + বামে লোগো • মাঝে শিরোনাম ও পিল ব্যাজ • ডানে QR) */
      .tri-lh{position:relative;margin-bottom:5.5px;box-sizing:border-box}
      .tri-lh.compact{margin-bottom:4px}
      .tri-accent-bar{display:flex;height:2.6mm;border-radius:1.4mm;overflow:hidden;margin-bottom:1.4mm;box-shadow:0 1px 2px rgba(15,23,42,.16)}
      .tri-lh.compact .tri-accent-bar{height:1.9mm;margin-bottom:1mm}
      .tri-accent-bar .seg-navy{flex:1;background:linear-gradient(90deg,#0a2463 0%,#163d82 100%)}
      .tri-accent-bar .seg-gold{flex:1;background:linear-gradient(90deg,#d97706 0%,#f59e0b 100%)}
      .tri-accent-bar .seg-teal{flex:1;background:linear-gradient(90deg,#0f766e 0%,#0d9488 100%)}
      .tri-card{position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;border:1.45px solid #163a70;border-radius:3mm;background:linear-gradient(180deg,#ffffff 0%,#f1f5f9 100%);padding:2.8mm 3.4mm 2.5mm;overflow:hidden;box-sizing:border-box;box-shadow:0 1.5px 4px rgba(15,23,42,.08)}
      .tri-lh.compact .tri-card{padding:1.8mm 2.6mm 1.6mm;border-radius:2.4mm;gap:6px}
      .tri-top-line{position:absolute;top:0;left:0;right:0;height:0.85mm;background:linear-gradient(90deg,#d97706 0%,#f59e0b 48%,#0f766e 100%)}
      .tri-left{flex-shrink:0;display:flex;align-items:center;justify-content:center}
      .tri-right{flex-shrink:0;display:flex;align-items:center;justify-content:center;gap:4px}
      .tri-mid{flex:1;min-width:0;text-align:center;line-height:1.25;color:#0f172a}
      .tri-logo{width:14.5mm;height:14.5mm;object-fit:contain;background:transparent;border:1.2px solid #163a70;border-radius:2.2mm;padding:0.55mm;display:block;box-shadow:0 1px 3px rgba(15,23,42,.14)}
      .tri-lh.compact .tri-logo{width:11.5mm;height:11.5mm;border-radius:1.8mm}
      .tri-h{font-size:15px;font-weight:800;color:#0b2249;letter-spacing:0.25px;margin-bottom:1.5px}
      .tri-lh.compact .tri-h{font-size:13px;margin-bottom:1px}
      .tri-s1{font-size:11px;font-weight:700;color:#1e293b;margin-bottom:2.5px}
      .tri-lh.compact .tri-s1{font-size:9.8px;margin-bottom:1.5px}
      .tri-s2-wrap{margin-top:1px}
      .tri-s2{display:inline-block;padding:2px 13px;border-radius:2mm;border:1px solid #94a3b8;background:linear-gradient(180deg,#ffffff 0%,#e2e8f0 100%);color:#0f172a;font-size:11.5px;font-weight:800;box-shadow:0 1px 2px rgba(15,23,42,.07)}
      .tri-lh.compact .tri-s2{font-size:10.2px;padding:1px 10px}
      .tri-qr{width:14.5mm;height:14.5mm;border:1px solid #94a3b8;border-radius:1.8mm;padding:0.45mm;background:#ffffff;display:block;box-shadow:0 1px 3px rgba(15,23,42,.12)}
      .tri-lh.compact .tri-qr{width:11.5mm;height:11.5mm}
      thead{display:table-header-group}
      tr{page-break-inside:avoid}
      .sg{display:flex;justify-content:space-around;margin-top:12mm}
      .sg div{border-top:1px solid #0f172a;padding:2px 12px;font-size:11px;font-weight:700}
      .red{color:#dc2626;font-weight:800}
      ${zoom ? `html{zoom:${zoom}}body{background:#475569;padding:10px 0}body::before{display:none}.pg{position:relative;isolation:isolate;width:${land ? 297 : 210}mm;min-height:${land ? 210 : 297}mm;padding:6mm;margin:0 auto 12px;background:#fff;box-shadow:0 6px 20px rgba(0,0,0,.45);page-break-after:auto}${hideWm ? '' : `.pg::before{content:"";position:absolute;inset:0;z-index:-1;background:url("${wm}") center/68% no-repeat;opacity:.06}`}` : ''}
    `;
    const autoPrint = zoom ? '' : '<' + 'script>window.onload=function(){setTimeout(function(){window.print()},350)};</' + 'script>';
    return `<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><title>${SA.esc(title)}</title><link href="https://fonts.googleapis.com/css2?family=Alex+Brush&family=Cinzel:wght@600;700;800;900&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Great+Vibes&family=Hind+Siliguri:wght@400;600;700&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,500;0,700;1,500;1,700&family=Noto+Serif:ital,wght@0,600;0,700;0,800;1,600&family=Merriweather:ital,wght@0,400;0,700;1,400&family=Montserrat:wght@600;700;800;900&family=Oswald:wght@600;700&family=Pinyon+Script&family=Playfair+Display:ital,wght@0,700;0,900;1,600;1,700&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Poppins:wght@500;600;700&family=Sacramento&display=swap" rel="stylesheet"><style>${baseCss}</style></head><body>${innerHtml}${autoPrint}</body></html>`;
  }

  let _pvBlobUrl = null;
  let _pvDirty = false;

  function buildPvChestToolbarHtml() {
    const target = ST.chestPresetTarget || 'all';
    const part = ST.chestApplyPart || 'both';
    const divs = getChestDivs();
    const firstKey = (divs[0] && divs[0].key) || 'boys:A';
    const targetDiv = divs.find(d => d.key === target);
    const ds = getDivPresetStyle(target === 'all' ? firstKey : target);
    const activePid = part === 'frame' ? ds.framePresetId : part === 'num' ? ds.numPresetId : ds.presetId;

    return `
      <div id="sa-pv-chest-bar" style="margin:0 0 9px;padding:9px 10px;border-radius:12px;background:var(--pale);border:1.5px solid var(--acc);box-shadow:0 4px 12px -6px var(--tab-shadow)">
        <div class="row-between" style="gap:6px;margin-bottom:6px">
          <div class="row-gap" style="gap:5px;font-size:12px">
            <b style="color:var(--h)">🎨 লাইভ কালার প্রিসেট (${CHEST_COLOR_PRESETS.length}টি):</b>
            <select onchange="SA.Print.setChestPreviewTarget(this.value)" style="width:auto;min-height:29px;padding:2px 8px;margin:0;font-size:12px;font-weight:700">
              <option value="all"${target === 'all' ? ' selected' : ''}>✨ সব বিভাগ একসাথে</option>
              ${divs.map(d => `<option value="${SA.esc(d.key)}"${target === d.key ? ' selected' : ''}>${SA.esc(d.label)}</option>`).join('')}
            </select>
            <button type="button" class="b s${part === 'both' ? ' on' : ''}" onclick="SA.Print.setChestPreviewPart('both')" style="min-height:28px;padding:2px 8px;font-size:11.5px">🎨 উভয়ই</button>
            <button type="button" class="b s${part === 'frame' ? ' on' : ''}" onclick="SA.Print.setChestPreviewPart('frame')" style="min-height:28px;padding:2px 8px;font-size:11.5px">🖼️ শুধু ব্যাকগ্রাউন্ড</button>
            <button type="button" class="b s${part === 'num' ? ' on' : ''}" onclick="SA.Print.setChestPreviewPart('num')" style="min-height:28px;padding:2px 8px;font-size:11.5px">🔢 শুধু চেস্ট নম্বর</button>
          </div>
          <div class="row-gap" style="gap:6px;font-size:11.5px">
            <label style="display:inline-flex;align-items:center;gap:4px;font-weight:700;cursor:pointer" title="ব্যাকগ্রাউন্ড কালার">
              BG:
              <input id="sa-pv-col-frame" type="color" value="${ds.frame}" oninput="SA.Print.livePreviewChestColor('frame',this.value)" onchange="SA.Print.livePreviewChestColor('frame',this.value,true)" style="width:28px;height:26px;min-height:26px;padding:1px;margin:0;border-radius:6px;cursor:pointer">
            </label>
            <label style="display:inline-flex;align-items:center;gap:4px;font-weight:700;cursor:pointer" title="চেস্ট নম্বর কালার">
              নম্বর:
              <input id="sa-pv-col-num" type="color" value="${ds.num}" oninput="SA.Print.livePreviewChestColor('num',this.value)" onchange="SA.Print.livePreviewChestColor('num',this.value,true)" style="width:28px;height:26px;min-height:26px;padding:1px;margin:0;border-radius:6px;cursor:pointer">
            </label>
            <button type="button" class="b s" onclick="SA.Print.openChestPresetPopup()" style="min-height:28px;padding:2px 8px;font-size:11.5px">🪟 একক কার্ড পপ-আপ</button>
          </div>
        </div>
        <div id="sa-pv-preset-strip" style="display:flex;gap:5px;overflow-x:auto;padding:3px 2px 4px;align-items:center">
          ${CHEST_COLOR_PRESETS.map(p => {
            const isOn = target !== 'all' && activePid === p.id;
            const sw = part === 'frame'
              ? `<span style="width:24px;height:18px;border-radius:4px;background:${p.frame};color:#fff;font-weight:900;font-size:7.5px;display:inline-flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.85)">BG</span>`
              : part === 'num'
                ? `<span style="width:24px;height:18px;border-radius:4px;background:#fff;border:1.5px solid #cbd5e1;color:${p.num};font-family:'Arial Black',sans-serif;font-weight:900;font-size:9px;display:inline-flex;align-items:center;justify-content:center">88</span>`
                : `<span style="width:24px;height:18px;border-radius:4px;background:#fff;border:2.5px solid ${p.frame};color:${p.num};font-family:'Arial Black',sans-serif;font-weight:900;font-size:8px;display:inline-flex;align-items:center;justify-content:center">88</span>`;
            return `<button type="button" onclick="SA.Print.applyChestPresetInPreview('${p.id}')" title="${SA.esc(p.name)} — ${target === 'all' ? 'সব বিভাগ' : SA.esc(targetDiv ? targetDiv.label : target)}" style="flex-shrink:0;display:inline-flex;align-items:center;gap:4px;padding:3px 6px;border-radius:8px;border:${isOn ? '2px solid var(--acc)' : '1px solid var(--bd)'};background:${isOn ? 'var(--hv)' : 'var(--cd-solid)'};color:var(--tx);cursor:pointer;font:700 10.5px/1.1 inherit;box-shadow:${isOn ? '0 0 0 2px var(--g)' : 'none'}">${sw}<span style="white-space:nowrap">${SA.esc(p.name)}</span></button>`;
          }).join('')}
        </div>
      </div>`;
  }

  function buildPvCertToolbarHtml() {
    const st = getActiveCertStyle();
    return `
      <div id="sa-pv-cert-bar" style="margin:0 0 9px;padding:9px 10px;border-radius:12px;background:var(--pale);border:1.5px solid var(--acc);box-shadow:0 4px 12px -6px var(--tab-shadow)">
        <div class="row-between" style="gap:6px;margin-bottom:6px">
          <div class="row-gap" style="gap:5px;font-size:12px">
            <b style="color:var(--h)">🎓 সার্টিফিকেট ডিজাইন ও ৪০ কালার প্রিসেট:</b>
            <select onchange="SA.Print.setCertPreviewOpt('certTpl',this.value)" style="width:auto;min-height:29px;padding:2px 8px;margin:0;font-size:12px;font-weight:700">
              ${CERT_TEMPLATES.map(t => `<option value="${t.id}"${ST.certTpl === t.id ? ' selected' : ''}>${t.icon} ${SA.esc(t.label)}</option>`).join('')}
            </select>
            <button type="button" class="b s${ST.certMode === 'pos' ? ' on' : ''}" onclick="SA.Print.setCertPreviewOpt('certMode','pos')" style="min-height:28px;padding:2px 8px;font-size:11.5px">🏆 Achievement</button>
            <button type="button" class="b s${ST.certMode === 'par' ? ' on' : ''}" onclick="SA.Print.setCertPreviewOpt('certMode','par')" style="min-height:28px;padding:2px 8px;font-size:11.5px">🎖️ Participation</button>
          </div>
          <div class="row-gap" style="gap:6px;font-size:11.5px">
            <label style="display:inline-flex;align-items:center;gap:4px;font-weight:700;cursor:pointer" title="প্রাইমারি / রিবন কালার">
              রিবন:
              <input type="color" value="${st.pri}" oninput="SA.Print.livePreviewCertColor('pri',this.value)" onchange="SA.Print.livePreviewCertColor('pri',this.value,true)" style="width:28px;height:26px;min-height:26px;padding:1px;margin:0;border-radius:6px;cursor:pointer">
            </label>
            <label style="display:inline-flex;align-items:center;gap:4px;font-weight:700;cursor:pointer" title="অ্যাকসেন্ট / গোল্ড-সিলভার বর্ডার">
              বর্ডার:
              <input type="color" value="${st.acc}" oninput="SA.Print.livePreviewCertColor('acc',this.value)" onchange="SA.Print.livePreviewCertColor('acc',this.value,true)" style="width:28px;height:26px;min-height:26px;padding:1px;margin:0;border-radius:6px;cursor:pointer">
            </label>
            <label style="display:inline-flex;align-items:center;gap:4px;font-weight:700;cursor:pointer" title="ব্যাকগ্রাউন্ড ক্যানভাস কালার">
              BG:
              <input type="color" value="${st.bg}" oninput="SA.Print.livePreviewCertColor('bg',this.value)" onchange="SA.Print.livePreviewCertColor('bg',this.value,true)" style="width:28px;height:26px;min-height:26px;padding:1px;margin:0;border-radius:6px;cursor:pointer">
            </label>
            <button type="button" class="b s" onclick="SA.Print.openCertPresetPopup()" style="min-height:28px;padding:2px 8px;font-size:11.5px">🪟 পপ-আপ প্রিভিউ</button>
          </div>
        </div>
        <div id="sa-pv-cert-strip" style="display:flex;gap:5px;overflow-x:auto;padding:3px 2px 4px;align-items:center">
          ${CERT_COLOR_PRESETS.map(p => {
            const isOn = st.presetId === p.id;
            return `<button type="button" onclick="SA.Print.applyCertPresetInPreview('${p.id}')" title="${SA.esc(p.name)}" style="flex-shrink:0;display:inline-flex;align-items:center;gap:4px;padding:3px 6px;border-radius:8px;border:${isOn ? '2px solid var(--acc)' : '1px solid var(--bd)'};background:${isOn ? 'var(--hv)' : 'var(--cd-solid)'};color:var(--tx);cursor:pointer;font:700 10.5px/1.1 inherit;box-shadow:${isOn ? '0 0 0 2px var(--g)' : 'none'}"><span style="width:22px;height:16px;border-radius:4px;background:${p.bg};border:2.5px solid ${p.pri};box-shadow:inset 0 0 0 1.5px ${p.acc};display:inline-block"></span><span style="white-space:nowrap">${SA.esc(p.name)}</span></button>`;
          }).join('')}
        </div>
      </div>`;
  }

  function buildPvSubToolbarHtml() {
    const evSet = new Set();
    scopedAthletes().forEach(a => (a.events || []).forEach(e => { if (e) evSet.add(e); }));
    const evList = Array.from(evSet);
    return `
      <div id="sa-pv-sub-bar" style="margin:0 0 9px;padding:8px 10px;border-radius:12px;background:var(--pale);border:1.5px solid var(--acc);display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;font-size:12px">
        <div class="row-gap" style="gap:6px;flex-wrap:wrap;align-items:center">
          <b style="color:var(--h)">📋 জমা তালিকা সেটিংস:</b>
          <label style="font-weight:700">প্রতি A4 পাতায়:
            <select onchange="SA.Print.setSubOpt('subRowsPerPage',this.value)" style="width:auto;min-height:28px;padding:2px 6px;margin:0;font-size:12px;font-weight:700">
              <option value="auto"${ST.subRowsPerPage === 'auto' ? ' selected' : ''}>⚡ অটো (সর্বোচ্চ যতগুলো ধরে)</option>
              <option value="16"${String(ST.subRowsPerPage) === '16' ? ' selected' : ''}>১৬ জন</option>
              <option value="20"${String(ST.subRowsPerPage) === '20' ? ' selected' : ''}>২০ জন</option>
              <option value="25"${String(ST.subRowsPerPage) === '25' ? ' selected' : ''}>২৫ জন</option>
              <option value="30"${String(ST.subRowsPerPage) === '30' ? ' selected' : ''}>৩০ জন</option>
              <option value="35"${String(ST.subRowsPerPage) === '35' ? ' selected' : ''}>৩৫ জন</option>
            </select>
          </label>
          <label style="font-weight:700">তালিকার ধরন:
            <select onchange="SA.Print.setSubOpt('subSplitMode',this.value)" style="width:auto;min-height:28px;padding:2px 6px;margin:0;font-size:12px;font-weight:700">
              <option value="cat"${ST.subSplitMode === 'cat' ? ' selected' : ''}>👦👧 বালক ও বালিকা আলাদা পাতায়</option>
              <option value="event"${ST.subSplitMode === 'event' ? ' selected' : ''}>🏅 ইভেন্ট অনুযায়ী আলাদা (বালক/বালিকা)</option>
              <option value="all"${ST.subSplitMode === 'all' ? ' selected' : ''}>📑 সবাই একসাথে</option>
            </select>
          </label>
          <label style="font-weight:700">নির্দিষ্ট ইভেন্ট:
            <select onchange="SA.Print.setSubOpt('subEventFilter',this.value)" style="width:auto;min-height:28px;padding:2px 6px;margin:0;font-size:12px;font-weight:700">
              <option value="all"${ST.subEventFilter === 'all' ? ' selected' : ''}>সব ইভেন্ট</option>
              ${evList.map(ev => `<option value="${SA.esc(ev)}"${ST.subEventFilter === ev ? ' selected' : ''}>${SA.esc(ev)}</option>`).join('')}
            </select>
          </label>
        </div>
      </div>`;
  }

  function showPreview(html, title, opts = {}) {
    const isChestPv = !!(opts.isChestPreview || title === 'চেস্ট কার্ড (A4)');
    const isCertPv = !!(opts.isCertPreview || title === 'সার্টিফিকেট (A4)');
    const isSubPv = !!(opts.isSubPreview || (title && title.includes('জমা তালিকা')));
    if (isChestPv) opts = Object.assign({}, opts, { isChestPreview: true });
    if (isCertPv) opts = Object.assign({}, opts, { isCertPreview: true });
    if (isSubPv) opts = Object.assign({}, opts, { isSubPreview: true });
    ST.lastHtml = html || '';
    ST.lastTitle = title || 'Sports Arena Print';
    ST.lastOpts = opts;
    let host = $('sa-pv-host');
    if (!host) {
      const main = $('app-main');
      if (main) {
        host = document.createElement('div');
        host.id = 'sa-pv-host';
        main.appendChild(host);
      }
    }
    if (!host) {
      if (html) printDoc(html, title, opts);
      return;
    }
    const prevStrip = $('sa-pv-preset-strip') || $('sa-pv-cert-strip');
    const savedScrollLeft = prevStrip ? prevStrip.scrollLeft : 0;

    if (!html) {
      host.innerHTML = `<div class="cd">${isChestPv ? buildPvChestToolbarHtml() : (isCertPv ? buildPvCertToolbarHtml() : (isSubPv ? buildPvSubToolbarHtml() : ''))}<p class="mu">প্রিভিউ দেখানোর মতো ডেটা এখনো তৈরি হয়নি (ফলাফল বা প্রতিযোগী এন্ট্রি করুন)। চাইলে উপরের <b>🪟 পপ-আপ প্রিভিউ</b> বাটনে ট্যাপ করে এখনই নমুনা সার্টিফিকেট ও ৪০টি কালার প্রিসেট দেখে নিতে পারেন।</p></div>`;
      const ns = $('sa-pv-preset-strip') || $('sa-pv-cert-strip');
      if (ns && savedScrollLeft) ns.scrollLeft = savedScrollLeft;
      if (!opts.noScroll) { try { host.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (_e) {} }
      return;
    }
    const land = /size:\s*A4\s+landscape/i.test(html);
    const pw = land ? 1123 : 794;
    const hostW = host.clientWidth || global.innerWidth || 820;
    const zoom = Math.max(0.32, Math.min(1, (hostW - 28) / (pw + 24))).toFixed(3);
    const fullDoc = buildPrintDoc(html, title, zoom, opts);
    host.innerHTML = `
      <div class="cd">
        <div class="row-between" style="margin-bottom:8px">
          <div class="row-gap">
            <button type="button" class="b p" onclick="SA.Print.printCurrent()">🖨️ প্রিন্ট / Save as PDF</button>
            <button type="button" class="b s" onclick="SA.Print.downloadCurrent()">⬇️ ফাইল সেভ</button>
            <span class="mu">A4 প্রিভিউ — ${SA.esc(title)}</span>
          </div>
          <button type="button" class="b s" onclick="SA.Print.closePreview()">✕ বন্ধ</button>
        </div>
        ${isChestPv ? buildPvChestToolbarHtml() : (isCertPv ? buildPvCertToolbarHtml() : (isSubPv ? buildPvSubToolbarHtml() : ''))}
        <iframe id="sa-pv-frame" style="width:100%;height:74vh;border:1.5px solid var(--acc);border-radius:10px;background:#475569"></iframe>
      </div>`;
    const ns = $('sa-pv-preset-strip') || $('sa-pv-cert-strip');
    if (ns && savedScrollLeft) ns.scrollLeft = savedScrollLeft;
    const frame = $('sa-pv-frame');
    if (_pvBlobUrl) {
      try { URL.revokeObjectURL(_pvBlobUrl); } catch (_e) {}
      _pvBlobUrl = null;
    }
    try {
      frame.srcdoc = fullDoc;
      setTimeout(() => {
        try {
          if (frame && frame.parentNode && (!frame.contentDocument || !frame.contentDocument.body || !frame.contentDocument.body.innerHTML.trim())) {
            const b = new Blob([fullDoc], { type: 'text/html;charset=utf-8' });
            _pvBlobUrl = URL.createObjectURL(b);
            frame.removeAttribute('srcdoc');
            frame.src = _pvBlobUrl;
          }
        } catch (_e) {}
      }, 220);
    } catch (_e) {
      const b = new Blob([fullDoc], { type: 'text/html;charset=utf-8' });
      _pvBlobUrl = URL.createObjectURL(b);
      frame.src = _pvBlobUrl;
    }
    if (!opts.noScroll) { try { host.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (_e) {} }
  }

  function downloadDoc(html, title, opts = {}) {
    if (!html) return SA.toast('ডাউনলোড করার মতো কন্টেন্ট নেই।');
    const doc = buildPrintDoc(html, title, 0, opts);
    const blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = SA.slug(title || 'sports-arena-print') + '.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_e) {} }, 4000);
    SA.toast('প্রিন্ট ফাইল ডাউনলোড হয়েছে ✔');
  }

  function printDoc(html, title, opts = {}) {
    if (!html) return SA.toast('প্রিন্ট করার মতো কন্টেন্ট নেই।');
    const doc = buildPrintDoc(html, title, 0, opts);
    const blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    let win = null;
    try { win = global.open(url, '_blank'); } catch (_e) {}
    if (!win) {
      const a = document.createElement('a');
      a.href = url;
      a.download = SA.slug(title) + '.html';
      document.body.appendChild(a);
      a.click();
      a.remove();
      SA.modal('প্রিন্ট ফাইল ডাউনলোড হয়েছে', '<p>পপ-আপ ব্লক থাকায় ফাইলটি ডাউনলোড হয়েছে। ব্রাউজারে খুললেই প্রিন্ট / PDF ডায়ালগ আসবে।</p>');
    }
  }

  function shadeHex(hex, amt) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex || ''));
    if (!m) return hex || '#0f172a';
    const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
    const r = clamp(parseInt(m[1], 16) + amt);
    const g = clamp(parseInt(m[2], 16) + amt);
    const b = clamp(parseInt(m[3], 16) + amt);
    return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
  }

  function mixHex(hexA, hexB, t) {
    const parse = h => {
      const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(h || ''));
      return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [15, 23, 42];
    };
    const a = parse(hexA), b = parse(hexB);
    const k = Math.max(0, Math.min(1, Number(t)));
    const mix = (x, y) => Math.round(x + (y - x) * k).toString(16).padStart(2, '0');
    return '#' + mix(a[0], b[0]) + mix(a[1], b[1]) + mix(a[2], b[2]);
  }

  function renderTricolorLetterhead({ title, sub1, sub2, rightHtml, compact }) {
    const logo = absUrl('logo-na-royal-blue.png');
    const spacer = compact ? '<div style="width:11.5mm"></div>' : '<div style="width:14.5mm"></div>';
    return `
      <div class="tri-lh${compact ? ' compact' : ''}">
        <div class="tri-accent-bar">
          <span class="seg-navy"></span>
          <span class="seg-gold"></span>
          <span class="seg-teal"></span>
        </div>
        <div class="tri-card">
          <div class="tri-top-line"></div>
          <div class="tri-left"><img class="tri-logo" src="${logo}" alt="NA"></div>
          <div class="tri-mid">
            <div class="tri-h">${title || ''}</div>
            ${sub1 ? `<div class="tri-s1">${sub1}</div>` : ''}
            ${sub2 ? `<div class="tri-s2-wrap"><span class="tri-s2">${sub2}</span></div>` : ''}
          </div>
          <div class="tri-right">${rightHtml || spacer}</div>
        </div>
      </div>`;
  }

  /* ---------- ১খ. ইউনিট জমা তালিকা (A4 তেরঙা লেটারহেড, QR ও স্বাক্ষরসহ) ---------- */
  function buildUnitSubmissionListHtml(unitId) {
    ST.subLastUnitId = unitId || null;
    const me = SA.Auth.getCurrentUnit();
    if (!me) return null;
    const targetUnit = unitId ? SA.Auth.getUnit(unitId) : me;
    const isSingleUnit = !!unitId || !SA.Auth.isAdminSession();
    let aths = isSingleUnit
      ? (SA.DB.state.athletes || []).filter(a => String(a.unit_id) === String((targetUnit || me).id))
      : scopedAthletes();

    if (ST.subEventFilter && ST.subEventFilter !== 'all') {
      aths = aths.filter(a => (a.events || []).includes(ST.subEventFilter));
    }
    if (!aths.length) return null;

    const hd = effHeader();
    const uObj = targetUnit || me;
    const parent = uObj.parent_id ? SA.Auth.getUnit(uObj.parent_id) : null;
    const catOrd = { boys: 1, girls: 2, cult: 3, teach: 4 };
    const sortList = arr => arr.slice().sort((a, b) =>
      (catOrd[a.cat] || 9) - (catOrd[b.cat] || 9) ||
      String(a.sec || '').localeCompare(String(b.sec || '')) ||
      cmpChest(a, b)
    );

    const escorts = (SA.DB.state.escorts || []).filter(e =>
      isSingleUnit ? String(e.unit_id) === String(uObj.id) : SA.Auth.scopeUnitIds(me).includes(e.unit_id)
    );

    // Build sections based on subSplitMode ('all' | 'cat' | 'event')
    const sections = [];
    const mode = ST.subSplitMode || 'cat';
    if (mode === 'event') {
      const evMap = new Map();
      sortList(aths).forEach(a => {
        const evs = (a.events && a.events.length) ? a.events : ['অন্যান্য'];
        evs.forEach(evName => {
          if (ST.subEventFilter && ST.subEventFilter !== 'all' && evName !== ST.subEventFilter) return;
          const k = `${evName}|${a.cat || 'boys'}`;
          if (!evMap.has(k)) evMap.set(k, { title: `${evName} — ${SA.Rules.catLabel(a.cat)}`, list: [] });
          evMap.get(k).list.push(a);
        });
      });
      evMap.forEach(sec => sections.push({ title: sec.title, list: sortList(sec.list) }));
    } else if (mode === 'cat') {
      const catMap = new Map();
      sortList(aths).forEach(a => {
        const c = a.cat || 'boys';
        if (!catMap.has(c)) catMap.set(c, []);
        catMap.get(c).push(a);
      });
      catMap.forEach((list, c) => {
        const evTag = (ST.subEventFilter && ST.subEventFilter !== 'all') ? ` • ${ST.subEventFilter}` : '';
        sections.push({ title: `${SA.Rules.catLabel(c)} বিভাগ${evTag}`, list: sortList(list) });
      });
    } else {
      const evTag = (ST.subEventFilter && ST.subEventFilter !== 'all') ? ` (${ST.subEventFilter})` : '';
      sections.push({ title: `সম্পূর্ণ তালিকা${evTag}`, list: sortList(aths) });
    }

    const qrPayload = JSON.stringify({
      t: 'sa_list',
      u: uObj.id,
      n: uObj.name,
      c: aths.length,
      l: !!uObj.locked
    });
    const qrSrc = SA.QR.toSvgDataUrl(qrPayload, 2);
    const isAutoRows = ST.subRowsPerPage === 'auto';
    const perPage = isAutoRows ? 9999 : (parseInt(ST.subRowsPerPage, 10) || 25);
    const isDense = isAutoRows || perPage >= 25;

    let html = `<style>
      @page{size:A4 portrait;margin:${isDense ? '4.5mm' : '6mm'}}
      .sub-meta{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;background:#f8fafc;border:1.2px solid #94a3b8;border-radius:5px;padding:${isDense ? '2.5px 7px' : '4px 8px'};margin-bottom:4px;font-size:${isDense ? '10.5px' : '11.5px'};font-weight:600}
      .sub-tbl th{background:#e2e8f0!important;font-size:${isDense ? '10px' : '11px'};font-weight:800;text-align:center;color:#0f172a;padding:${isDense ? '2.5px 3px' : '3.5px 4px'}}
      .sub-tbl td{font-size:${isDense ? '10.2px' : '11.2px'};line-height:${isDense ? '1.14' : '1.22'};padding:${isDense ? '2px 3.5px' : '3px 4.5px'};color:#0f172a}
      .sub-esc{margin-top:4px;padding:4px 8px;border:1.2px solid #d97706;border-radius:5px;background:#fffbeb;font-size:10.8px}
    </style>`;

    sections.forEach((sec, sIdx) => {
      const sorted = sec.list;
      if (!sorted.length) return;
      const totalPages = isAutoRows ? 1 : Math.max(1, Math.ceil(sorted.length / perPage));
      const statusTxt = isSingleUnit
        ? (uObj.locked ? '🔒 ফাইনাল সাবমিট (LOCKED)' : '🔓 খসড়া (DRAFT)')
        : `এই তালিকায়: ${sorted.length} জন`;

      for (let p = 0; p < totalPages; p++) {
        const slice = isAutoRows ? sorted : sorted.slice(p * perPage, (p + 1) * perPage);
        const startIdx = isAutoRows ? 0 : p * perPage;
        const isLastPageOfSec = p === totalPages - 1;
        const isVeryLast = sIdx === sections.length - 1 && isLastPageOfSec;
        html += `
          <div class="pg">
            ${renderTricolorLetterhead({
              title: SA.esc(hd.h),
              sub1: `${SA.esc(uObj.name)} (${SA.CHAIN.LABELS[uObj.role] || uObj.role})${parent ? ' • অধীনস্থ: ' + SA.esc(parent.name) : ''}${hd.d ? ' • ' + SA.esc(hd.d) : ''}`,
              sub2: `জমা তালিকা — ${SA.esc(sec.title)}${totalPages > 1 ? ` (পৃষ্ঠা ${p + 1}/${totalPages})` : ''}`,
              rightHtml: `<img class="tri-qr" src="${qrSrc}" alt="QR">`,
              compact: isDense || p > 0
            })}
            ${p === 0 ? `
              <div class="sub-meta">
                <div><b>অবস্থা:</b> ${statusTxt}</div>
                <div><b>মোট প্রতিযোগী:</b> ${sorted.length} জন</div>
                <div><b>প্রিন্ট তারিখ:</b> ${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}</div>
              </div>` : ''}
            <table class="sub-tbl">
              <thead>
                <tr>
                  <th style="width:4%">ক্রম</th>
                  <th style="width:7%">চেস্ট</th>
                  <th style="width:22%">প্রতিযোগীর নাম</th>
                  <th style="width:15%">পিতার নাম</th>
                  <th style="width:10%">জন্মতারিখ</th>
                  <th style="width:5%">শ্রেণি</th>
                  <th style="width:10%">বিভাগ</th>
                  <th style="width:22%">ইভেন্টসমূহ</th>
                  <th style="width:5%">যাচাই</th>
                </tr>
              </thead>
              <tbody>
                ${slice.map((a, idx) => {
                  const u = SA.Auth.getUnit(a.unit_id);
                  const sch = (!isSingleUnit && u) ? `<br><span style="font-size:8.2px;color:#475569">${SA.esc(u.name)}</span>` : '';
                  return `
                    <tr>
                      <td style="text-align:center">${startIdx + idx + 1}</td>
                      <td style="text-align:center;font-weight:800">${SA.esc(a.chest || '—')}</td>
                      <td><b>${SA.esc(a.name)}</b>${a.name_bn ? ' <span style="font-size:9px">(' + SA.esc(a.name_bn) + ')</span>' : ''}${a.pen ? '<br><span style="font-size:8px;color:#475569">PEN: ' + SA.esc(a.pen) + '</span>' : ''}${sch}</td>
                      <td>${SA.esc(a.father || '—')}</td>
                      <td style="text-align:center;white-space:nowrap">${SA.esc(SA.Bn.fmtDob(a.dob) || '—')}</td>
                      <td style="text-align:center">${SA.esc(a.cls || '—')}</td>
                      <td style="text-align:center">${SA.esc(SA.Rules.catLabel(a.cat))}${a.sec ? ' ' + SA.esc(SA.Rules.secLabel(a.cat, a.sec, false)) : ''}</td>
                      <td>${SA.esc((a.events || []).join(', '))}</td>
                      <td style="text-align:center">${a.verified ? '✔' : '—'}</td>
                    </tr>`;
                }).join('')}
              </tbody>
            </table>
            ${isVeryLast && escorts.length ? `
              <div class="sub-esc">
                <b>🛡️ এসকর্ট / দায়িত্বপ্রাপ্ত শিক্ষক:</b>
                ${escorts.map(e => `${SA.esc(e.name)}${e.mob ? ' (' + SA.esc(e.mob) + ')' : ''}`).join(' • ')}
              </div>` : ''}
            ${isLastPageOfSec ? `
              <div class="sg" style="margin-top:${isDense ? '6mm' : '10mm'}">
                <div>প্রধান শিক্ষক / ইউনিট ইনচার্জের স্বাক্ষর ও সিল</div>
                <div>তালিকা গ্রহণকারীর স্বাক্ষর ও তারিখ</div>
              </div>` : ''}
          </div>`;
      }
    });
    return html;
  }

  /* ---------- ২. আধুনিক ৩ডি প্রিমিয়াম চেস্ট কার্ড ইঞ্জিন (সর্বোচ্চ বড় ও বোল্ড নম্বর + সরু প্লেন তথ্য বার + স্তরভিত্তিক স্মার্ট ঠিকানা) ---------- */
  function detectChestLevel() {
    if (ST.chestLevel && ST.chestLevel !== 'auto') return ST.chestLevel;
    const ev = SA.DB && SA.DB.getActiveEvent ? SA.DB.getActiveEvent() : null;
    const mode = (ev && ev.mode) || 'chain';
    if (mode === 'intra') return 'intra';
    if (mode === 'inter') return 'gp';
    const me = SA.Auth && SA.Auth.getCurrentUnit ? SA.Auth.getCurrentUnit() : null;
    if (me && me.role && me.role !== 'owner') {
      if (me.role === 'school' || me.role === 'house') return 'intra';
      if (['gp', 'circle', 'sub', 'district', 'state'].includes(me.role)) return me.role;
    }
    // সুপার অ্যাডমিন (owner) হলে ইভেন্টের সর্বোচ্চ নন-ওনার ইউনিট স্তর অনুযায়ী অটো নির্বাচন
    const roles = new Set((SA.DB && SA.DB.state && SA.DB.state.units || []).map(u => u.role));
    for (const r of ['state', 'district', 'sub', 'circle', 'gp']) {
      if (roles.has(r)) return r;
    }
    return 'intra';
  }

  function chestLevelLabel(lvl) {
    return {
      intra: 'ইন্ট্রা-স্কুল (স্কুলের নাম বাদ)',
      gp: 'জিপি / ইন্টার-স্কুল (শুধু বিদ্যালয়)',
      circle: 'সার্কেল (বিদ্যালয় + জিপি)',
      sub: 'মহকুমা (বিদ্যালয় + সার্কেল)',
      district: 'জেলা (বিদ্যালয় + সার্কেল + মহকুমা)',
      state: 'রাজ্য (বিদ্যালয় + সার্কেল + জেলা)'
    }[lvl] || 'অটো';
  }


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

  function resolveChestMeta(a) {
    const level = detectChestLevel();
    const u = SA.Auth && SA.Auth.getUnit ? SA.Auth.getUnit(a.unit_id) : null;
    const base = SA.Auth && SA.Auth.buildOrigin ? SA.Auth.buildOrigin(a.unit_id) : {};
    const org = Object.assign({}, base, a.origin || {});

    const school = org.school || (u && u.role !== 'house' && u.role !== 'owner' ? u.name : '');
    const house = org.house || (u && u.role === 'house' ? u.name : '');
    const gp = org.gp || '';
    const circle = org.circle || '';
    const sub = org.sub || '';
    const district = org.district || '';

    // ঠিক যে স্তরের প্রতিযোগিতা, কেবল তার প্রযোজ্য তথ্যটুকুই সরু প্লেন লাইনে বসবে:
    // - intra:    স্কুলের নাম দরকার নেই (হাউস/দল থাকলে শুধু দল)
    // - gp:       শুধু বিদ্যালয়
    // - circle:   বিদ্যালয় + জিপি
    // - sub:      বিদ্যালয় + সার্কেল
    // - district: বিদ্যালয় + সার্কেল + মহকুমা (জিপি নয়)
    // - state:    বিদ্যালয় + সার্কেল + জেলা
    const orgParts = [];
    if (level === 'intra') {
      if (house) orgParts.push(`দল: ${house}`);
    } else if (level === 'gp') {
      if (school) orgParts.push(school);
    } else if (level === 'circle') {
      if (school) orgParts.push(school);
      if (gp) orgParts.push(`জিপি: ${gp}`);
    } else if (level === 'sub') {
      if (school) orgParts.push(school);
      if (circle) orgParts.push(`সার্কেল: ${circle}`);
    } else if (level === 'district') {
      if (school) orgParts.push(school);
      if (circle) orgParts.push(`সার্কেল: ${circle}`);
      if (sub) orgParts.push(`মহকুমা: ${sub}`);
    } else if (level === 'state') {
      if (school) orgParts.push(school);
      if (circle) orgParts.push(`সার্কেল: ${circle}`);
      if (district) orgParts.push(`জেলা: ${district}`);
    }

    const isEn = ST.chestLang !== 'bn';
    const catLbl = isEn ? toEnCatName(a.cat, SA.Rules.catLabel(a.cat)) : SA.Rules.catLabel(a.cat);
    const secLbl = a.sec ? (isEn ? toEnSecName(a.cat, a.sec) : SA.Rules.secLabel(a.cat, a.sec)) : '';
    const divText = `${catLbl}${secLbl ? ' • ' + secLbl : ''}`.trim();
    const evList = (a.events || []).map(ev => isEn ? toEnEventName(ev) : ev).join(', ');
    const showName = ST.chestShowName !== false;
    const dispName = isEn ? (a.name || a.name_bn || '') : (a.name_bn || a.name || '');

    return {
      level,
      showName,
      dispName,
      orgLine: orgParts.join(' • '),
      divText,
      evList
    };
  }

  function chestSvgLaurel(flip) {
    return `<svg viewBox="0 0 36 52" style="width:100%;height:100%;display:block${flip ? ';transform:scaleX(-1)' : ''}" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M27 48C14 40 9 25 13 6" stroke="url(#lgGold)" stroke-width="2.2" stroke-linecap="round"/>
      <g fill="url(#lgGold)">
        <ellipse cx="9" cy="12" rx="4.6" ry="2.2" transform="rotate(-38 9 12)"/>
        <ellipse cx="17" cy="11" rx="4.4" ry="2" transform="rotate(28 17 11)"/>
        <ellipse cx="7.5" cy="21" rx="5" ry="2.3" transform="rotate(-24 7.5 21)"/>
        <ellipse cx="16.5" cy="20" rx="4.6" ry="2.1" transform="rotate(24 16.5 20)"/>
        <ellipse cx="8.5" cy="30" rx="5.1" ry="2.3" transform="rotate(-14 8.5 30)"/>
        <ellipse cx="17.5" cy="29" rx="4.7" ry="2.1" transform="rotate(28 17.5 29)"/>
        <ellipse cx="12.5" cy="39" rx="5" ry="2.2" transform="rotate(-4 12.5 39)"/>
        <ellipse cx="21" cy="38" rx="4.6" ry="2.1" transform="rotate(36 21 38)"/>
        <ellipse cx="18.5" cy="46" rx="4.8" ry="2" transform="rotate(14 18.5 46)"/>
      </g>
      <defs><linearGradient id="lgGold" x1="0" y1="0" x2="36" y2="52" gradientUnits="userSpaceOnUse"><stop stop-color="#fef08a"/><stop offset=".5" stop-color="#f59e0b"/><stop offset="1" stop-color="#b45309"/></linearGradient></defs>
    </svg>`;
  }

  function chestSvgRunner(mainCol, acc1, acc2) {
    return `<svg viewBox="0 0 82 76" style="width:100%;height:100%;display:block" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M6 34C18 28 31 28 42 33C31 33 18 36 8 42Z" fill="${acc1}"/>
      <path d="M4 44C17 38 30 39 40 44C28 45 16 48 6 54Z" fill="${acc2}"/>
      <circle cx="57" cy="14" r="6.2" fill="${mainCol}"/>
      <path d="M51 22C55 21 60 22 63 26L69 32L76 26C77.6 24.6 79.8 26.5 78.6 28.4L70.5 37.5C69.2 38.8 67.2 38.8 65.8 37.6L61 33.4L55.5 44L66 53.5C67.4 54.8 67.5 57 66.2 58.4L59 69.5C57.7 71.2 55 70.6 54.8 68.5L59 56.5L47.5 48.2L37 61L24 70C22 71.3 19.6 69.5 21 67.4L33 55.5L43 40.5L36 33.5L26 37.5C24 38.2 22.5 35.8 24.2 34.4L36.2 27.6C37.6 26.8 39.4 27 40.6 28L47 33.5L51 22Z" fill="${mainCol}"/>
    </svg>`;
  }

  function calcChestBigNum(chestStr, isLand, hasPh, compactSide) {
    const len = String(chestStr || '').length;
    if (isLand) {
      if (hasPh) {
        const fs = len <= 2 ? 54 : len === 3 ? 46 : len === 4 ? 38 : 32;
        return { fs, scale: 'scale(1.03, 1.08)' };
      }
      const red = compactSide ? 4 : 0;
      const fs = (len <= 2 ? 64 : len === 3 ? 56 : len === 4 ? 45 : 37) - red;
      const scale = len <= 2 ? 'scale(1.12, 1.07)' : len === 3 ? 'scale(1.06, 1.08)' : 'scale(1.04, 1.10)';
      return { fs, scale };
    } else {
      if (hasPh) {
        const fs = len <= 2 ? 46 : len === 3 ? 38 : len === 4 ? 31 : 25;
        return { fs, scale: 'scale(0.94, 1.30)' };
      }
      const red = compactSide ? 4 : 0;
      const fs = (len <= 2 ? 58 : len === 3 ? 46 : len === 4 ? 37 : 30) - red;
      const scale = len <= 2 ? 'scale(0.96, 1.30)' : len === 3 ? 'scale(0.92, 1.38)' : 'scale(0.90, 1.44)';
      return { fs, scale };
    }
  }

  // প্লেন সরু নিচের তথ্য বার তৈরি (QR উপরে ডানদিকে যাওয়ায় নিচে একদম সরু ২-লাইনের পরিষ্কার বার)
  function buildChestSlimInfoLines(M, divCol, isBw) {
    const nameLine = (M.showName && M.dispName)
      ? `<div class="sl-name">${SA.esc(M.dispName)}${M.orgLine ? `<span class="sl-sep"> • </span><span class="sl-org">${SA.esc(M.orgLine)}</span>` : ''}</div>`
      : (M.orgLine ? `<div class="sl-name"><span class="sl-org">${SA.esc(M.orgLine)}</span></div>` : '');
    const evLine = `<div class="sl-ev"><b style="color:${isBw ? '#000000' : divCol}">${SA.esc(M.divText)}</b>${M.evList ? ` <span class="sl-sep">•</span> ${SA.esc(M.evList)}` : ''}</div>`;
    return nameLine + evLine;
  }

  // A4 প্রিন্ট ও লাইভ পপ-আপ প্রিভিউ — উভয়ের জন্য অভিন্ন CSS জেনারেটর
  function getChestCardCss(tpl, isLand, cardH) {
    if (tpl === 'classic') {
      const chPad = isLand ? '1.3mm 2.4mm' : '1.6mm 2.4mm';
      const cfPad = isLand ? '1.2mm 2.4mm' : '1.5mm 2.5mm';
      const boxSz = isLand ? '11.5mm' : '13mm';
      const thinH = isLand ? '1.2mm' : '1.5mm';
      return `
        .ccard{border:1.8px solid #0f172a;border-radius:3.5mm;height:${cardH};display:flex;flex-direction:column;overflow:hidden;background:#ffffff;text-align:center;box-shadow:0 2px 6px rgba(15,23,42,.12);box-sizing:border-box;font-family:"Hind Siliguri","Plus Jakarta Sans",sans-serif}
        .ch{padding:${chPad};display:flex;align-items:center;justify-content:space-between;gap:2mm;color:#ffffff;font-weight:700;font-size:${isLand ? '9.8px' : '10.2px'};line-height:1.15;position:relative;box-shadow:inset 0 1.5px 0 rgba(255,255,255,.45),inset 0 -2px 3px rgba(0,0,0,.28)}
        .ch-lgo{height:${boxSz};width:${boxSz};object-fit:contain;background:#ffffff;border-radius:2.4mm;padding:.55mm;border:1px solid rgba(255,255,255,.92);box-shadow:0 1.5px 4px rgba(0,0,0,.25);flex-shrink:0;box-sizing:border-box}
        .ch-mid{flex:1;min-width:0;text-align:center;text-shadow:0 1px 2px rgba(0,0,0,.35)}
        .ch-mid b{font-size:${isLand ? '12px' : '11.5px'};display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .ch-qr{height:${boxSz};width:${boxSz};object-fit:contain;background:#ffffff;border-radius:2mm;padding:.55mm;border:1px solid rgba(255,255,255,.95);box-shadow:0 1.5px 4px rgba(0,0,0,.25);flex-shrink:0;box-sizing:border-box}
        .ch-sp{width:${boxSz};flex-shrink:0}
        .c-thin{height:${thinH};margin:.65mm 0 0;width:100%}
        .c-thin.bot{margin:0 0 .65mm;height:${thinH}}
        .cm{flex:1;background:#ffffff!important;display:flex;align-items:center;justify-content:center;gap:3.5mm;padding:0 2mm;overflow:hidden}
        .cnum{font-family:"Arial Black","Impact","Plus Jakarta Sans",sans-serif;font-weight:900;line-height:.82;letter-spacing:-1.8px;display:inline-block;padding:0 1.5mm;transform-origin:center center;white-space:nowrap}
        .cph{width:${isLand ? '21mm' : '22mm'};height:${isLand ? '25mm' : '26mm'};object-fit:cover;border-radius:2.5mm;border:1.8px solid #0f172a;flex-shrink:0}
        .cf{padding:${cfPad};color:#ffffff;font-size:${isLand ? '9.6px' : '9.8px'};line-height:1.25;text-align:center;box-shadow:inset 0 1.5px 0 rgba(255,255,255,.35),inset 0 -2px 3px rgba(0,0,0,.25)}
        .cf-l1{font-weight:800;font-size:${isLand ? '10.4px' : '10.4px'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .cf-l2{font-weight:700;font-size:${isLand ? '9.4px' : '9.4px'};opacity:.96;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:.25mm}
        .bw.ccard{border-color:#000000!important;box-shadow:none!important}
        .bw .ch,.bw .cf{background:#ffffff!important;color:#000000!important;box-shadow:none!important;border-bottom:1.8px solid #000}
        .bw .ch-lgo,.bw .ch-qr{border-color:#000000!important;box-shadow:none!important}
        .bw .ch-mid{text-shadow:none!important}
        .bw .cf{border-bottom:0;border-top:1.8px solid #000}
        .bw .c-thin{background:#000000!important;height:1mm}
        .bw .cnum{color:#111111!important;-webkit-text-stroke:0.45mm #000000!important;text-shadow:-1px -1px 0 #ffffff, 1px 1.2px 0 #475569, 2px 2.5px 0 #475569, 3.2px 4px 0 #64748b, 5px 6.5px 0 #94a3b8, 8px 11px 10px rgba(0,0,0,.30)!important}
      `;
    }
    if (tpl === 'royal_gold') {
      const boxSz = isLand ? '12mm' : '13.4mm';
      return `
        .rg-card{position:relative;height:${cardH};border-radius:3.8mm;padding:1.6mm 2.3mm 1.6mm;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;box-sizing:border-box;border:1.1mm solid #eab308;box-shadow:inset 0 0 0 .45mm #fef08a,0 2px 6px rgba(15,23,42,.22);font-family:"Hind Siliguri","Plus Jakarta Sans",sans-serif}
        .rg-ribbon-tl{position:absolute;top:6.5mm;left:-6mm;width:30mm;height:4mm;background:linear-gradient(90deg,#f59e0b,#fef08a,#d97706);transform:rotate(-20deg);opacity:.85;pointer-events:none;z-index:1}
        .rg-ribbon-tr{position:absolute;top:5mm;right:-6mm;width:32mm;height:4.2mm;background:linear-gradient(90deg,rgba(56,189,248,.62),rgba(192,38,211,.74));transform:rotate(-18deg);pointer-events:none;z-index:1}
        .rg-eye{position:absolute;width:3.1mm;height:3.1mm;border-radius:50%;background:radial-gradient(circle,#0f172a 38%,#b45309 42%,#fef08a 70%,#b45309 100%);border:.28mm solid #fde047;z-index:7}
        .rg-eye.tl{top:1.1mm;left:1.1mm}.rg-eye.tr{top:1.1mm;right:1.1mm}.rg-eye.bl{bottom:1.1mm;left:1.1mm}.rg-eye.br{bottom:1.1mm;right:1.1mm}
        .rg-hdr{position:relative;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:1.8mm;padding:0 3.2mm;min-height:${isLand ? '12.6mm' : '14mm'}}
        .rg-logo-sq{width:${boxSz};height:${boxSz};border-radius:2.4mm;background:transparent;border:.55mm solid #fef08a;box-shadow:0 0 0 .35mm #b45309,0 2px 5px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;padding:.7mm;flex-shrink:0;box-sizing:border-box}
        .rg-logo-sq img{width:100%;height:100%;object-fit:contain;border-radius:1.6mm;display:block}
        .rg-ttl-wrap{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:1.2mm}
        .rg-laurel{width:${isLand ? '4.8mm' : '5mm'};height:${isLand ? '7mm' : '7.4mm'};flex-shrink:0}
        .rg-ttl-mid{flex:1;min-width:0;text-align:center}
        .rg-ttl{color:#ffffff;font-weight:900;font-size:${isLand ? '12.6px' : '11.2px'};line-height:1.12;text-shadow:0 1.5px 3px rgba(0,0,0,.65);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .rg-swoosh{height:.9mm;width:86%;margin:.7mm auto 0;border-radius:999px;background:linear-gradient(90deg,transparent,#fef08a 25%,#f59e0b 55%,#fef08a 80%,transparent)}
        .rg-qr-top{position:relative;width:${boxSz};height:${boxSz};border-radius:2mm;background:#ffffff;border:.5mm solid #fef08a;box-shadow:0 0 0 .35mm #b45309,0 2px 5px rgba(0,0,0,.35);padding:.75mm;flex-shrink:0;box-sizing:border-box;display:flex;align-items:center;justify-content:center}
        .rg-qr-top img{width:100%;height:100%;display:block;object-fit:contain}
        .rg-sp{width:${boxSz};flex-shrink:0}
        .rg-num-box{position:relative;z-index:3;flex:1;margin:${isLand ? '1.1mm 0' : '1.6mm 0'};background:linear-gradient(180deg,#ffffff 0%,#f8fafc 76%,#e2e8f0 100%);border:.85mm solid #eab308;border-radius:${isLand ? '10mm' : '8.5mm'};box-shadow:inset 0 2px 5px rgba(15,23,42,.14),0 0 0 .35mm #fef08a,0 2px 5px rgba(0,0,0,.32);display:flex;align-items:center;justify-content:center;gap:3mm;padding:0 2mm;overflow:hidden}
        .rg-num{font-family:"Arial Black","Impact","Plus Jakarta Sans",sans-serif;font-weight:900;line-height:.82;letter-spacing:-2px;display:inline-block;white-space:nowrap;transform-origin:center center}
        .rg-ph{width:${isLand ? '19mm' : '21mm'};height:${isLand ? '23mm' : '25mm'};object-fit:cover;border-radius:2.5mm;border:.6mm solid #eab308;box-shadow:0 2px 5px rgba(0,0,0,.22);flex-shrink:0}
        .rg-slim{position:relative;z-index:5;margin:0 3.2mm;background:#ffffff;border:.55mm solid #eab308;border-radius:3.5mm;padding:${isLand ? '.95mm 2.4mm' : '1.2mm 2.4mm'};text-align:center;line-height:1.25;box-shadow:0 1.5px 4px rgba(0,0,0,.22)}
        .sl-name{font-size:${isLand ? '9.8px' : '9.4px'};font-weight:800;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .sl-org{font-weight:700;color:#334155;font-size:${isLand ? '8.9px' : '8.5px'}}
        .sl-sep{color:#94a3b8;font-weight:700}
        .sl-ev{font-size:${isLand ? '9.6px' : '9.2px'};font-weight:700;color:#1e293b;margin-top:.35mm;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .sl-ev b{font-weight:900}
        .bw.rg-card{background:#ffffff!important;border-color:#000000!important;box-shadow:none!important}
        .bw .rg-ribbon-tl,.bw .rg-ribbon-tr{display:none!important}
        .bw .rg-ttl{color:#000000!important;text-shadow:none!important}
        .bw .rg-swoosh{background:#000000!important}
        .bw .rg-logo-sq,.bw .rg-qr-top,.bw .rg-num-box,.bw .rg-slim{background:#ffffff!important;border-color:#000000!important;color:#000000!important;box-shadow:none!important}
        .bw .rg-eye{background:#ffffff!important;border-color:#000000!important}
      `;
    }
    const boxSz = isLand ? '11.8mm' : '13.2mm';
    return `
      .at-card{position:relative;height:${cardH};border-radius:3.5mm;background:#16161a;border:.9mm solid #e5c271;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;box-sizing:border-box;box-shadow:0 2px 6px rgba(15,23,42,.25);font-family:"Hind Siliguri","Plus Jakarta Sans",sans-serif}
      .at-eye{position:absolute;width:3.1mm;height:3.1mm;border-radius:50%;background:radial-gradient(circle,#1e293b 35%,#94a3b8 42%,#f8fafc 74%,#64748b 100%);border:.26mm solid #e2e8f0;z-index:8}
      .at-eye.tl{top:1.1mm;left:1.1mm}.at-eye.tr{top:1.1mm;right:1.1mm}.at-eye.bl{bottom:1mm;left:1.1mm}.at-eye.br{bottom:1mm;right:1.1mm}
      .at-hdr{position:relative;z-index:4;min-height:${isLand ? '13.6mm' : '15.2mm'};display:flex;align-items:center;justify-content:space-between;gap:2mm;padding:1mm 5.2mm;border-bottom:.5mm solid #e5c271;box-sizing:border-box}
      .at-logo-sq{width:${boxSz};height:${boxSz};border-radius:2.4mm;background:transparent;border:.55mm solid #d4a038;box-shadow:0 0 0 .35mm #16161a,0 2px 4px rgba(0,0,0,.38);display:flex;align-items:center;justify-content:center;padding:.65mm;flex-shrink:0;box-sizing:border-box}
      .at-logo-sq img{width:100%;height:100%;object-fit:contain;border-radius:1.6mm;display:block}
      .at-ttl{flex:1;min-width:0;text-align:center;color:#ffffff;font-weight:900;font-size:${isLand ? '12.8px' : '11.4px'};letter-spacing:.2px;text-shadow:0 1.5px 3px rgba(0,0,0,.55);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .at-qr-top{width:${boxSz};height:${boxSz};border-radius:2mm;background:#ffffff;border:.5mm solid #d4a038;box-shadow:0 0 0 .35mm #16161a,0 2px 4px rgba(0,0,0,.38);padding:.7mm;flex-shrink:0;box-sizing:border-box;display:flex;align-items:center;justify-content:center}
      .at-qr-top img{width:100%;height:100%;display:block;object-fit:contain}
      .at-sp{width:${boxSz};flex-shrink:0}
      .at-mid{position:relative;z-index:3;flex:1;display:flex;align-items:center;gap:1.2mm;padding:${isLand ? '1.1mm 2.3mm 1.1mm 1.2mm' : '1.6mm 2.2mm'}}
      .at-side-run{width:${isLand ? '10mm' : '8.5mm'};height:${isLand ? '15mm' : '14mm'};flex-shrink:0}
      .at-num-panel{flex:1;height:100%;background:linear-gradient(180deg,#fffef9 0%,#f8f5ec 100%);border:.7mm solid #e5c271;border-radius:6.5mm 3.5mm 6.5mm 3.5mm;display:flex;align-items:center;justify-content:center;gap:3mm;padding:0 2mm;overflow:hidden;box-shadow:inset 0 2px 5px rgba(0,0,0,.14),0 2px 6px rgba(0,0,0,.38)}
      .at-num{font-family:"Arial Black","Impact","Plus Jakarta Sans",sans-serif;font-weight:900;font-style:italic;line-height:.82;letter-spacing:-2px;display:inline-block;white-space:nowrap;transform-origin:center center}
      .at-ph{width:${isLand ? '19mm' : '21mm'};height:${isLand ? '23mm' : '25mm'};object-fit:cover;border-radius:2.5mm;border:.6mm solid #d4a038;flex-shrink:0}
      .at-slim{position:relative;z-index:5;margin:0 5.2mm .9mm;background:#fffef8;border:.55mm solid #d4a038;border-radius:3.5mm;padding:${isLand ? '.95mm 2.4mm' : '1.2mm 2.4mm'};text-align:center;line-height:1.25}
      .sl-name{font-size:${isLand ? '9.8px' : '9.4px'};font-weight:800;color:#111827;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .sl-org{font-weight:700;color:#334155;font-size:${isLand ? '8.9px' : '8.5px'}}
      .sl-sep{color:#94a3b8;font-weight:700}
      .sl-ev{font-size:${isLand ? '9.6px' : '9.2px'};font-weight:700;color:#1e293b;margin-top:.35mm;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .sl-ev b{font-weight:900}
      .at-track-rim{height:2mm;width:100%;position:relative;z-index:3}
      .bw.at-card{background:#ffffff!important;border-color:#000000!important;box-shadow:none!important}
      .bw .at-hdr{background:#ffffff!important;border-bottom-color:#000000!important}
      .bw .at-ttl{color:#000000!important;text-shadow:none!important}
      .bw .at-logo-sq,.bw .at-qr-top,.bw .at-num-panel,.bw .at-slim{background:#ffffff!important;border-color:#000000!important;color:#000000!important;box-shadow:none!important}
      .bw .at-eye{background:#ffffff!important;border-color:#000000!important}
      .bw .at-track-rim{background:#000000!important}
    `;
  }

  function renderSingleChestCardHtml(a, C, M, ctx) {
    const { tpl, isLand, isBw, hd, logo, showQr, showPhoto } = ctx;
    const hasPh = !!(showPhoto && a.photo_url);
    const qrSrc = showQr ? SA.QR.toSvgDataUrl(SA.QR.makeAthletePayload(a), 2) : '';

    if (tpl === 'classic') {
      const bg = isBw ? '#ffffff' : C.frame;
      const bgTop = shadeHex(bg, 26), bgBot = shadeHex(bg, -28);
      const grad3d = `linear-gradient(180deg, ${bgTop} 0%, ${bg} 52%, ${bgBot} 100%)`;
      const thinGrad = `linear-gradient(90deg, ${bgBot} 0%, ${bgTop} 50%, ${bgBot} 100%)`;
      const nc = C.num;
      const ncFace = isBw ? '#111111' : shadeHex(nc, 18);
      const ncEdge = isBw ? '#000000' : shadeHex(nc, -22);
      const ncD1 = shadeHex(nc, -30), ncD2 = shadeHex(nc, -48), ncD3 = shadeHex(nc, -68), ncD4 = shadeHex(nc, -86);
      const num3dShadow = isBw
        ? '-1px -1px 0 #ffffff, 1px 1.2px 0 #475569, 2px 2.5px 0 #475569, 3.2px 4px 0 #64748b, 5px 6.5px 0 #94a3b8, 8px 11px 10px rgba(0,0,0,.30)'
        : ['-1.2px -1.2px 0 rgba(255,255,255,.78)', `0.9px 1.1px 0 ${ncD1}`, `1.8px 2.2px 0 ${ncD1}`, `2.7px 3.3px 0 ${ncD2}`, `3.6px 4.5px 0 ${ncD2}`, `4.6px 5.7px 0 ${ncD3}`, `5.6px 7px 0 ${ncD3}`, `6.6px 8.3px 0 ${ncD4}`, `7.6px 9.6px 0 ${ncD4}`, '10px 13px 9px rgba(15,23,42,.38)'].join(', ');
      const sz = calcChestBigNum(a.chest, isLand, hasPh, false);
      const l1 = [M.showName ? M.dispName : '', M.orgLine].filter(Boolean).join(' • ');
      const l2 = `${M.divText}${M.evList ? ' • ' + M.evList : ''}`;
      return `
        <div class="ccard${isBw ? ' bw' : ''}" style="border-color:${isBw ? '#000000' : bg}">
          <div class="ch" style="background:${grad3d}">
            <img class="ch-lgo" src="${logo}" alt="Logo">
            <div class="ch-mid"><b>${SA.esc(hd.h || 'বার্ষিক ক্রীড়া প্রতিযোগিতা')}</b></div>
            ${qrSrc ? `<img class="ch-qr" src="${qrSrc}" alt="QR">` : '<div class="ch-sp"></div>'}
          </div>
          <div class="c-thin" style="background:${thinGrad}"></div>
          <div class="cm">
            ${hasPh ? `<img class="cph" src="${SA.esc(a.photo_url)}" alt="">` : ''}
            <div class="cnum" style="color:${ncFace};-webkit-text-stroke:0.5mm ${ncEdge};font-size:${sz.fs}mm;transform:${sz.scale};text-shadow:${num3dShadow}">${SA.esc(a.chest)}</div>
          </div>
          <div class="c-thin bot" style="background:${thinGrad}"></div>
          <div class="cf" style="background:${grad3d}">
            ${l1 ? `<div class="cf-l1">${SA.esc(l1)}</div>` : ''}
            <div class="cf-l2">${SA.esc(l2)}</div>
          </div>
        </div>`;
    }

    if (tpl === 'royal_gold') {
      const fDark = shadeHex(C.frame, -44), fMid = C.frame, fLight = shadeHex(C.frame, 20);
      const cardBg = isBw ? '#ffffff' : `radial-gradient(ellipse at 50% 42%, ${fLight} 0%, ${fMid} 52%, ${fDark} 100%)`;
      const nc = C.num;
      const ncFace = isBw ? '#111111' : shadeHex(nc, 12);
      const ncD1 = shadeHex(nc, -28), ncD2 = shadeHex(nc, -54);
      const numShadow = isBw
        ? '1.2px 1.4px 0 #475569, 2.4px 3px 0 #64748b, 5px 6px 7px rgba(0,0,0,.30)'
        : ['-1.2px -1.2px 0 #fef08a', '1.2px -1.2px 0 #f59e0b', '1px 1.2px 0 #d97706', '2px 2.5px 0 #b45309', `3.2px 4px 0 ${ncD1}`, `4.4px 5.5px 0 ${ncD2}`, '7px 9px 10px rgba(15,23,42,.40)'].join(', ');
      const strokeCol = isBw ? '#000000' : '#d97706';
      const sz = calcChestBigNum(a.chest, isLand, hasPh, false);
      return `
        <div class="rg-card${isBw ? ' bw' : ''}" style="background:${cardBg}">
          <div class="rg-ribbon-tl"></div><div class="rg-ribbon-tr"></div>
          <div class="rg-eye tl"></div><div class="rg-eye tr"></div><div class="rg-eye bl"></div><div class="rg-eye br"></div>
          <div class="rg-hdr">
            <div class="rg-logo-sq"><img src="${logo}" alt="Logo"></div>
            <div class="rg-ttl-wrap">
              <div class="rg-laurel">${chestSvgLaurel(false)}</div>
              <div class="rg-ttl-mid">
                <div class="rg-ttl">${SA.esc(hd.h || 'বার্ষিক ক্রীড়া প্রতিযোগিতা')}</div>
                <div class="rg-swoosh"></div>
              </div>
              <div class="rg-laurel">${chestSvgLaurel(true)}</div>
            </div>
            ${qrSrc ? `<div class="rg-qr-top"><img src="${qrSrc}" alt="QR"></div>` : '<div class="rg-sp"></div>'}
          </div>
          <div class="rg-num-box">
            ${hasPh ? `<img class="rg-ph" src="${SA.esc(a.photo_url)}" alt="">` : ''}
            <div class="rg-num" style="color:${ncFace};-webkit-text-stroke:0.6mm ${strokeCol};font-size:${sz.fs}mm;transform:${sz.scale};text-shadow:${numShadow}">${SA.esc(a.chest)}</div>
          </div>
          <div class="rg-slim">${buildChestSlimInfoLines(M, C.divCol, isBw)}</div>
        </div>`;
    }

    // টেমপ্লেট গ: অ্যাথলেটিক ট্র্যাক প্রো (ফ্রেম কালারে স্মার্ট ব্যাকগ্রাউন্ড টিন্ট + উজ্জ্বল হেডার ও ট্র্যাক লাইন)
    const chassisBg = isBw
      ? '#ffffff'
      : `linear-gradient(155deg, ${mixHex(C.frame, '#11141c', 0.56)} 0%, ${mixHex(C.frame, '#090b10', 0.78)} 100%)`;
    const hdrBg = isBw
      ? '#ffffff'
      : `linear-gradient(90deg, ${shadeHex(C.frame, -18)} 0%, ${C.frame} 55%, ${shadeHex(C.frame, -28)} 100%)`;
    const nc = C.num;
    const ncShadow = isBw
      ? '1.6px 2px 0 #475569, 3.2px 4px 5px rgba(0,0,0,.24)'
      : `1.8px 2.2px 0 ${shadeHex(nc, -42)}, 3.6px 4.5px 0 ${shadeHex(nc, -65)}, 6px 8px 8px rgba(0,0,0,.26)`;
    const sz = calcChestBigNum(a.chest, isLand, hasPh, true);
    return `
      <div class="at-card${isBw ? ' bw' : ''}" style="background:${chassisBg}">
        <div class="at-eye tl"></div><div class="at-eye tr"></div><div class="at-eye bl"></div><div class="at-eye br"></div>
        <div class="at-hdr" style="background:${hdrBg}">
          <div class="at-logo-sq"><img src="${logo}" alt="Logo"></div>
          <div class="at-ttl">${SA.esc(hd.h || 'বার্ষিক ক্রীড়া প্রতিযোগিতা')}</div>
          ${qrSrc ? `<div class="at-qr-top"><img src="${qrSrc}" alt="QR"></div>` : '<div class="at-sp"></div>'}
        </div>
        <div class="at-mid">
          <div class="at-side-run">${chestSvgRunner(isBw ? '#111111' : '#f5e6c4', isBw ? '#64748b' : C.frame, isBw ? '#94a3b8' : '#e5c271')}</div>
          <div class="at-num-panel">
            ${hasPh ? `<img class="at-ph" src="${SA.esc(a.photo_url)}" alt="">` : ''}
            <div class="at-num" style="color:${nc};font-size:${sz.fs}mm;transform:${sz.scale};text-shadow:${ncShadow}">${SA.esc(a.chest)}</div>
          </div>
        </div>
        <div class="at-slim">${buildChestSlimInfoLines(M, C.divCol, isBw)}</div>
        <div class="at-track-rim" style="background:${isBw ? '#000000' : `repeating-linear-gradient(90deg, ${C.frame} 0 18mm, #e5c271 18mm 20mm)`}"></div>
      </div>`;
  }

  function getNewChestIds() {
    try {
      const eid = (SA.DB && SA.DB.state && SA.DB.state.eventId) || 1;
      const raw = localStorage.getItem('sa_new_chest_ids_' + eid);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.map(String) : [];
    } catch (_e) { return []; }
  }

  function buildChestCardsHtml() {
    let aths = scopedAthletes().filter(a => a.chest).sort(cmpChest);
    if (ST.chestPrintScope === 'new') {
      const newSet = new Set(getNewChestIds());
      aths = aths.filter(a => newSet.has(String(a.id)));
      if (!aths.length) {
        SA.toast('নতুন অ্যালট করা কোনো চেস্ট কার্ড পাওয়া যায়নি।');
        return null;
      }
    }
    if (!aths.length) return null;
    const hd = effHeader();
    const logo = absUrl('logo-na-royal-blue.png');
    const o = ST.chestOri;
    const isLand = o === 'landscape';
    const tpl = ST.chestTpl || 'royal_gold';
    const colorBy = ST.chestColorBy || 'div_preset';
    const cardH = isLand ? '97mm' : '139mm';

    let groups = [];
    if (ST.chestGroup === 'ev') {
      const seen = new Set();
      SA.Rules.allEvents().forEach(([c, s, e]) => {
        const g = aths.filter(a => a.cat === c && (a.sec || '') === s && (a.events || []).includes(e) && !seen.has(a.id));
        g.forEach(a => seen.add(a.id));
        if (g.length) groups.push(g);
      });
    } else {
      const map = new Map();
      aths.forEach(a => {
        const k = a.unit_id || 'u';
        if (!map.has(k)) map.set(k, []);
        map.get(k).push(a);
      });
      groups = [...map.values()];
    }

    const uniqueUnitCount = new Set(aths.map(a => String(a.unit_id || 'u'))).size;
    const colMap = {};
    let ci = 0;
    const getSchoolCol = uid => {
      if (!colMap[uid]) colMap[uid] = PAL[ci++ % PAL.length];
      return colMap[uid];
    };

    const resolveCardColors = a => {
      const scCol = getSchoolCol(a.unit_id);
      const ds = getDivPresetStyle(divKeyOf(a.cat, a.sec));
      const dvFrame = ds.frame;
      const dvNum = ds.num;
      if (ST.chestBw) {
        return { frame: '#111111', num: '#111111', badge: '#111111', schoolCol: '#111111', divCol: '#111111' };
      }
      if (colorBy === 'div_preset') {
        return { frame: dvFrame, num: dvNum, badge: dvFrame, schoolCol: scCol, divCol: dvNum };
      }
      if (uniqueUnitCount <= 1 && colorBy === 'both') {
        return { frame: dvFrame, num: dvNum, badge: dvFrame, schoolCol: scCol, divCol: dvNum };
      }
      if (colorBy === 'div_frame') {
        return { frame: dvFrame, num: uniqueUnitCount <= 1 ? dvNum : scCol, badge: dvFrame, schoolCol: scCol, divCol: dvFrame };
      }
      if (colorBy === 'school_red') {
        return { frame: uniqueUnitCount <= 1 ? dvFrame : scCol, num: '#d90429', badge: dvFrame, schoolCol: scCol, divCol: dvFrame };
      }
      return { frame: scCol, num: dvNum, badge: dvNum, schoolCol: scCol, divCol: dvNum };
    };

    const ctx = {
      tpl,
      isLand,
      isBw: !!ST.chestBw,
      hd,
      logo,
      showQr: !!ST.chestQr,
      showPhoto: !!ST.chestPhoto
    };

    const css = `<style>@page{size:A4 ${o};margin:4.5mm}.cds{display:grid;grid-template-columns:1fr 1fr;gap:3.2mm}${getChestCardCss(tpl, isLand, cardH)}</style>`;
    let pages = '';
    groups.forEach(list => {
      for (let i = 0; i < list.length; i += 4) {
        const slice = list.slice(i, i + 4);
        pages += `<div class="pg"><div class="cds">${slice.map(a => renderSingleChestCardHtml(a, resolveCardColors(a), resolveChestMeta(a), ctx)).join('')}</div></div>`;
      }
    });
    return css + pages;
  }

  /* ---------- ২খ. লাইভ পপ-আপ চেস্ট কার্ড প্রিভিউ (Shadow DOM — জিরো ফ্লিকার, হুবহু A4 মাপ) ---------- */
  let _popDirty = false;
  let _popShadow = null;
  let _popEscBound = false;
  let _popResizeBound = false;

  const SAMPLE_ATH_MAP = {
    'boys:A':  { chest: '101', name_bn: 'সৌরভ দাস',     events: ['৭৫ মিটার দৌড়', 'দীর্ঘ লম্ফ'] },
    'boys:B':  { chest: '124', name_bn: 'অর্ক মণ্ডল',    events: ['১০০ মিটার দৌড়', 'উচ্চ লম্ফ'] },
    'boys:C':  { chest: '158', name_bn: 'শুভদীপ রায়',    events: ['২০০ মিটার দৌড়', 'শাটল দৌড়'] },
    'girls:A': { chest: '201', name_bn: 'রিয়া মণ্ডল',    events: ['৭৫ মিটার দৌড়', 'আলু দৌড়'] },
    'girls:B': { chest: '234', name_bn: 'তনিমা সেন',     events: ['১০০ মিটার দৌড়', 'যোগাসন'] },
    'girls:C': { chest: '268', name_bn: 'মৌমিতা ঘোষ',    events: ['২০০ মিটার দৌড়', 'দীর্ঘ লম্ফ'] },
    'cult:A':  { chest: '301', name_bn: 'অনন্যা পাত্র',   events: ['অঙ্কন', 'আবৃত্তি'] },
    'cult:B':  { chest: '322', name_bn: 'রাহুল জানা',    events: ['বক্তৃতা', 'গান'] },
    'teach:':  { chest: '501', name_bn: 'অরিন্দম সরকার', events: ['শিক্ষক ক্রীড়া'] }
  };

  function sampleAthleteForPopup(targetKey) {
    const divs = getChestDivs();
    const firstKey = (divs[0] && divs[0].key) || 'boys:A';
    const divKey = targetKey === 'all' ? firstKey : (targetKey || firstKey);
    const divDef = divs.find(d => d.key === divKey) || divs[0];
    const allAths = scopedAthletes().filter(a => a.chest).sort(cmpChest);
    const hit = allAths.find(a => divKeyOf(a.cat, a.sec) === divKey);
    if (hit) return { athlete: hit, isSample: false, divDef };
    const sp = SAMPLE_ATH_MAP[divKey] || SAMPLE_ATH_MAP['boys:A'];
    const me = SA.Auth && SA.Auth.getCurrentUnit ? SA.Auth.getCurrentUnit() : null;
    const schoolName = (me && me.role && me.role !== 'owner' && me.role !== 'house') ? me.name : 'নমুনা প্রাথমিক বিদ্যালয়';
    return {
      isSample: true,
      divDef,
      athlete: {
        id: 'sample_' + divKey,
        chest: sp.chest,
        name_bn: sp.name_bn,
        name: sp.name_bn,
        cat: divDef.cat,
        sec: divDef.sec,
        events: sp.events,
        origin: { school: schoolName, gp: 'নমুনা জিপি', circle: 'নমুনা সার্কেল', sub: 'নমুনা মহকুমা', district: 'নমুনা জেলা' },
        photo_url: ''
      }
    };
  }

  function renderPopupCardIntoStage() {
    const stage = $('sa-cp-stage');
    if (!stage) return;
    const target = ST.chestPresetTarget || 'all';
    const { athlete, isSample, divDef } = sampleAthleteForPopup(target);
    const ds = getDivPresetStyle(divDef.key);
    const isLand = ST.chestOri !== 'portrait';
    const tpl = ST.chestTpl || 'royal_gold';
    const cardWmm = isLand ? 142.4 : 98.9;
    const cardHmm = isLand ? 97 : 139;
    const pxPerMm = 3.779527559;
    const cardPxW = cardWmm * pxPerMm;
    const cardPxH = cardHmm * pxPerMm;

    const modalEl = $('sa-cp-box');
    const maxW = Math.max(240, Math.min(540, (modalEl ? modalEl.clientWidth - 36 : global.innerWidth - 52)));
    const maxH = Math.max(210, Math.min(355, global.innerHeight * 0.44));
    const scale = Math.max(0.42, Math.min(1, maxW / cardPxW, maxH / cardPxH));

    const C = ST.chestBw
      ? { frame: '#111111', num: '#111111', badge: '#111111', schoolCol: '#111111', divCol: '#111111' }
      : { frame: ds.frame, num: ds.num, badge: ds.frame, schoolCol: ds.frame, divCol: ds.num };
    const M = resolveChestMeta(athlete);
    const ctx = {
      tpl,
      isLand,
      isBw: !!ST.chestBw,
      hd: effHeader(),
      logo: absUrl('logo-na-royal-blue.png'),
      showQr: !!ST.chestQr,
      showPhoto: !!ST.chestPhoto
    };

    const innerHtml = `
      <style>
        *{box-sizing:border-box}
        .sa-cp-card-outer{width:${(cardPxW * scale).toFixed(1)}px;height:${(cardPxH * scale).toFixed(1)}px;position:relative;margin:0 auto;border-radius:10px;overflow:visible}
        .sa-cp-card-inner{width:${cardWmm}mm;height:${cardHmm}mm;transform:scale(${scale.toFixed(4)});transform-origin:top left}
        ${getChestCardCss(tpl, isLand, cardHmm + 'mm')}
      </style>
      <div class="sa-cp-card-outer"><div class="sa-cp-card-inner">${renderSingleChestCardHtml(athlete, C, M, ctx)}</div></div>`;

    if (stage.attachShadow) {
      if (!_popShadow || _popShadow.host !== stage) {
        _popShadow = stage.shadowRoot || stage.attachShadow({ mode: 'open' });
      }
      _popShadow.innerHTML = innerHtml;
    } else {
      stage.innerHTML = innerHtml;
    }

    const badgeEl = $('sa-cp-src-badge');
    if (badgeEl) {
      badgeEl.textContent = isSample ? 'নমুনা কার্ড' : `আসল প্রতিযোগী (#${athlete.chest})`;
    }
  }

  function ensureChestPopupEl() {
    let pop = $('sa-chest-pop');
    if (!pop) {
      pop = document.createElement('div');
      pop.id = 'sa-chest-pop';
      pop.setAttribute('style', 'position:fixed;inset:0;z-index:2500;display:none;align-items:center;justify-content:center;padding:12px;background:rgba(15,23,42,.74);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)');
      pop.addEventListener('click', e => {
        if (e.target === pop) SA.Print.closeChestPresetPopup();
      });
      document.body.appendChild(pop);
    }
    if (!_popEscBound) {
      _popEscBound = true;
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && $('sa-chest-pop') && $('sa-chest-pop').style.display === 'flex') {
          SA.Print.closeChestPresetPopup();
        }
      });
    }
    if (!_popResizeBound) {
      _popResizeBound = true;
      global.addEventListener('resize', () => {
        if ($('sa-chest-pop') && $('sa-chest-pop').style.display === 'flex') {
          renderPopupCardIntoStage();
        }
      });
    }
    return pop;
  }

  function activePresetIndexFor(ds, part) {
    const pid = part === 'frame' ? ds.framePresetId : part === 'num' ? ds.numPresetId : ds.presetId;
    return CHEST_COLOR_PRESETS.findIndex(p => p.id === pid);
  }

  function buildChestPopupHtml() {
    const target = ST.chestPresetTarget || 'all';
    const part = ST.chestApplyPart || 'both';
    const divs = getChestDivs();
    const firstKey = (divs[0] && divs[0].key) || 'boys:A';
    const targetDiv = divs.find(d => d.key === target);
    const ds = getDivPresetStyle(target === 'all' ? firstKey : target);
    const pIdx = activePresetIndexFor(ds, part);
    const pLabel = part === 'frame'
      ? `ব্যাকগ্রাউন্ড: ${ds.frameName}`
      : part === 'num'
        ? `নম্বর: ${ds.numName}`
        : ds.name;
    const activePid = part === 'frame' ? ds.framePresetId : part === 'num' ? ds.numPresetId : ds.presetId;

    return `
      <div id="sa-cp-box" style="width:100%;max-width:590px;max-height:94vh;overflow-y:auto;background:var(--cd-solid);color:var(--tx);border:2px solid var(--acc);border-radius:18px;padding:14px 16px;box-shadow:0 24px 60px rgba(0,0,0,.52)">
        <div class="row-between" style="gap:8px;margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid var(--bd)">
          <div style="min-width:0">
            <div style="font-size:15px;font-weight:800;color:var(--h)">🃏 চেস্ট কার্ড লাইভ পপ-আপ প্রিভিউ</div>
            <div class="row-gap" style="margin-top:3px;font-size:11.5px">
              <span class="badge info">${target === 'all' ? 'সব বিভাগ একসাথে' : SA.esc(targetDiv ? targetDiv.label : target)}</span>
              <span class="badge ok" id="sa-cp-src-badge">নমুনা কার্ড</span>
              <span class="mu" style="font-weight:700">${SA.esc(pLabel)}${pIdx >= 0 ? ` (${pIdx + 1}/${CHEST_COLOR_PRESETS.length})` : ''}</span>
            </div>
          </div>
          <button type="button" class="b s" onclick="SA.Print.closeChestPresetPopup()">✕ বন্ধ</button>
        </div>

        <div style="display:flex;align-items:center;justify-content:center;padding:10px 6px;border-radius:13px;background:radial-gradient(circle at 50% 40%,rgba(148,163,184,.26),rgba(51,65,85,.34));border:1px solid var(--bd);margin-bottom:10px;min-height:190px">
          <div id="sa-cp-stage"></div>
        </div>

        <div class="row-between" style="gap:6px;margin-bottom:8px">
          <div class="row-gap" style="gap:4px">
            <button type="button" class="b s${ST.chestTpl === 'royal_gold' ? ' on' : ''}" onclick="SA.Print.setChestPopupOpt('chestTpl','royal_gold')" style="min-height:30px;padding:3px 9px;font-size:12px">🏆 রয়্যাল গোল্ড</button>
            <button type="button" class="b s${ST.chestTpl === 'athletic_track' ? ' on' : ''}" onclick="SA.Print.setChestPopupOpt('chestTpl','athletic_track')" style="min-height:30px;padding:3px 9px;font-size:12px">🏃 ট্র্যাক প্রো</button>
            <button type="button" class="b s${ST.chestTpl === 'classic' ? ' on' : ''}" onclick="SA.Print.setChestPopupOpt('chestTpl','classic')" style="min-height:30px;padding:3px 9px;font-size:12px">🎨 ক্লাসিক ৩ডি</button>
          </div>
          <div class="row-gap" style="gap:4px">
            <button type="button" class="b s${ST.chestOri !== 'portrait' ? ' on' : ''}" onclick="SA.Print.setChestPopupOpt('chestOri','landscape')" style="min-height:30px;padding:3px 8px;font-size:11.5px">Land</button>
            <button type="button" class="b s${ST.chestOri === 'portrait' ? ' on' : ''}" onclick="SA.Print.setChestPopupOpt('chestOri','portrait')" style="min-height:30px;padding:3px 8px;font-size:11.5px">Port</button>
          </div>
        </div>

        <div class="row-between" style="gap:6px;margin-bottom:8px;padding:6px 8px;border-radius:11px;background:var(--pale);border:1px solid var(--bd)">
          <select onchange="SA.Print.setChestPopupTarget(this.value)" style="width:auto;min-height:32px;padding:3px 8px;margin:0;font-size:12.5px;font-weight:700;flex:1;min-width:130px">
            <option value="all"${target === 'all' ? ' selected' : ''}>✨ সব বিভাগ একসাথে</option>
            ${divs.map(d => `<option value="${SA.esc(d.key)}"${target === d.key ? ' selected' : ''}>${SA.esc(d.label)}</option>`).join('')}
          </select>
          <div class="row-gap" style="gap:4px">
            <button type="button" class="b s" onclick="SA.Print.stepChestPreset(-1)" style="min-height:32px;padding:3px 9px;font-size:12px">◀ আগের</button>
            <button type="button" class="b s" onclick="SA.Print.stepChestPreset(1)" style="min-height:32px;padding:3px 9px;font-size:12px">পরের ▶</button>
          </div>
        </div>

        <div class="row-gap" style="gap:5px;margin-bottom:7px">
          <span class="mu" style="font-weight:700;font-size:11.5px">প্রিসেটে বদলাবে:</span>
          <button type="button" class="b s${part === 'both' ? ' on' : ''}" onclick="SA.Print.setChestApplyPart('both',true)" style="min-height:28px;padding:2px 9px;font-size:11.5px">🎨 উভয়ই</button>
          <button type="button" class="b s${part === 'frame' ? ' on' : ''}" onclick="SA.Print.setChestApplyPart('frame',true)" style="min-height:28px;padding:2px 9px;font-size:11.5px">🖼️ শুধু ব্যাকগ্রাউন্ড</button>
          <button type="button" class="b s${part === 'num' ? ' on' : ''}" onclick="SA.Print.setChestApplyPart('num',true)" style="min-height:28px;padding:2px 9px;font-size:11.5px">🔢 শুধু চেস্ট নম্বর</button>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:8px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 9px;border-radius:10px;background:var(--pale);border:${part === 'frame' ? '2px solid var(--acc)' : '1px solid var(--bd)'}">
            <div style="min-width:0">
              <div style="font-size:11.5px;font-weight:800;color:var(--h)">🖼️ ব্যাকগ্রাউন্ড কালার</div>
              <div id="sa-cp-hex-frame" style="font-size:10.5px;font-family:monospace;color:var(--mu);font-weight:700">${ds.frame.toUpperCase()}</div>
            </div>
            <input id="sa-cp-col-frame" type="color" value="${ds.frame}" oninput="SA.Print.liveChestCustomColor('frame',this.value)" onchange="SA.Print.liveChestCustomColor('frame',this.value,true)" style="width:36px;height:30px;min-height:30px;padding:1px;margin:0;border-radius:7px;cursor:pointer;flex-shrink:0">
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 9px;border-radius:10px;background:var(--pale);border:${part === 'num' ? '2px solid var(--acc)' : '1px solid var(--bd)'}">
            <div style="min-width:0">
              <div style="font-size:11.5px;font-weight:800;color:var(--h)">🔢 চেস্ট নম্বর কালার</div>
              <div id="sa-cp-hex-num" style="font-size:10.5px;font-family:monospace;color:var(--mu);font-weight:700">${ds.num.toUpperCase()}</div>
            </div>
            <input id="sa-cp-col-num" type="color" value="${ds.num}" oninput="SA.Print.liveChestCustomColor('num',this.value)" onchange="SA.Print.liveChestCustomColor('num',this.value,true)" style="width:36px;height:30px;min-height:30px;padding:1px;margin:0;border-radius:7px;cursor:pointer;flex-shrink:0">
          </div>
        </div>

        <div style="display:flex;gap:5px;overflow-x:auto;padding:4px 2px 6px;margin-bottom:8px;border-top:1px dashed var(--bd)">
          ${CHEST_COLOR_PRESETS.map(p => {
            const isOn = target !== 'all' && activePid === p.id;
            const swHtml = part === 'frame'
              ? `<span style="width:26px;height:20px;border-radius:5px;background:${p.frame};border:1.5px solid rgba(255,255,255,.9);display:block"></span>`
              : part === 'num'
                ? `<span style="width:26px;height:20px;border-radius:5px;background:#fff;border:1.5px solid #cbd5e1;color:${p.num};font-family:'Arial Black',sans-serif;font-size:9.5px;font-weight:900;display:flex;align-items:center;justify-content:center">88</span>`
                : `<span style="width:26px;height:20px;border-radius:5px;background:#fff;border:3px solid ${p.frame};color:${p.num};font-family:'Arial Black',sans-serif;font-size:8.5px;font-weight:900;display:flex;align-items:center;justify-content:center">88</span>`;
            return `<button type="button" onclick="SA.Print.applyChestPreset('${p.id}',true)" title="${SA.esc(p.name)}" style="flex-shrink:0;padding:3px;border-radius:7px;border:${isOn ? '2px solid var(--acc)' : '1px solid var(--bd)'};background:${isOn ? 'var(--hv)' : 'transparent'};cursor:pointer;box-shadow:${isOn ? '0 0 0 2px var(--g)' : 'none'}">${swHtml}</button>`;
          }).join('')}
        </div>

        <div class="row-between" style="gap:8px;padding-top:8px;border-top:1px solid var(--bd)">
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;cursor:pointer;color:var(--tx)">
            <input type="checkbox"${ST.chestPresetPopupAuto !== false ? ' checked' : ''} onchange="SA.Print.setChestPopupAuto(this.checked)" style="width:16px;height:16px;min-height:16px;margin:0;accent-color:var(--pri)">
            প্রিসেট বাছলেই পপ-আপ দেখান
          </label>
          <div class="row-gap" style="gap:6px">
            <button type="button" class="b s" onclick="SA.Print.closeChestPresetPopup(true)">👁️ পুরো A4 প্রিভিউ</button>
            <button type="button" class="b p s" onclick="SA.Print.closeChestPresetPopup()">✓ ঠিক আছে</button>
          </div>
        </div>
      </div>`;
  }

  function refreshChestPopupUi() {
    const pop = ensureChestPopupEl();
    pop.style.display = 'flex';
    pop.innerHTML = buildChestPopupHtml();
    // পরের ফ্রেমে clientWidth সঠিক পেলে স্কেল নিখুঁত হবে
    if (typeof global.requestAnimationFrame === 'function') {
      global.requestAnimationFrame(renderPopupCardIntoStage);
    } else {
      renderPopupCardIntoStage();
    }
  }

  /* =========================================================================
     প্রিমিয়াম আইডি ব্যাজ ইঞ্জিন (JUDGE / ESCORT / VOLUNTEER / শিক্ষক / STAFF)
     ৮টি সিগনেচার ডিজাইন + ৫০টি প্রিমিয়াম কালার প্রিসেট + অটো ইউনিট/সাল/QR + NA লোগো
     ========================================================================= */
  const BADGE_TEMPLATES = [
    { id: 'royal_wave', name: 'রয়্যাল ওয়েভ (প্রিমিয়াম গোল্ড)' },
    { id: 'stadium_track', name: 'স্টেডিয়াম ট্র্যাক ও ট্রফি' },
    { id: 'escort_minimal', name: 'এসকর্ট মিনিমাল (ব্লেন্ডেড)' },
    { id: 'light_prestige', name: 'হোয়াইট প্রেস্টিজ (ক্লিন)' },
    { id: 'official_emblem', name: 'অফিশিয়াল এমব্লেম' },
    { id: 'teacher_classic', name: 'শিক্ষক / শিক্ষিকা স্পেশাল' },
    { id: 'ribbon_vertical', name: 'রিবন বুকমার্ক স্টাইল' },
    { id: 'combo_multi', name: 'কম্বো স্পোর্টস ব্যাজ' }
  ];

  const BADGE_COLOR_PRESETS = [
    // ১-১০: হুবহু সিগনেচার প্রিমিয়াম প্যালেট (ছবি অনুযায়ী)
    { id: 'judge_purple_gold', name: '১. জাজ রয়্যাল পার্পল গোল্ড', bg1: '#2A004F', bg2: '#5B0FA8', bg3: '#1A0033', acc1: '#FFD700', acc2: '#F59E0B', pillBg: 'linear-gradient(180deg,#FFF3A1 0%,#FFD028 55%,#E69D00 100%)', pillTxt: '#240046', txt: '#FFFFFF', subTxt: '#F8FAFC', light: false },
    { id: 'volunteer_emerald_gold', name: '২. ভলান্টিয়ার এমারেল্ড গোল্ড', bg1: '#022E14', bg2: '#0B6E31', bg3: '#011F0D', acc1: '#FFD700', acc2: '#4ADE80', pillBg: 'linear-gradient(180deg,#FEF9C3 0%,#FACC15 60%,#CA8A04 100%)', pillTxt: '#052E16', txt: '#FFFFFF', subTxt: '#ECFDF5', light: false },
    { id: 'teacher_royal_blue', name: '৩. শিক্ষক রয়্যাল ব্লু গোল্ড', bg1: '#021647', bg2: '#0A4DA2', bg3: '#010E30', acc1: '#FFD700', acc2: '#38BDF8', pillBg: 'linear-gradient(180deg,#FFFFFF 0%,#E2E8F0 100%)', pillTxt: '#0A2463', txt: '#FFFFFF', subTxt: '#E0F2FE', light: false },
    { id: 'staff_maroon_gold', name: '৪. স্টাফ মেরুন ম্যাজেন্টা গোল্ড', bg1: '#4A0028', bg2: '#9E0059', bg3: '#2E0018', acc1: '#FFD700', acc2: '#F472B6', pillBg: 'linear-gradient(180deg,#FFFBEB 0%,#FDE68A 100%)', pillTxt: '#4A0028', txt: '#FFFFFF', subTxt: '#FDF2F8', light: false },
    { id: 'staff_teal_magenta', name: '৫. স্টাফ ডিপ টিল ম্যাজেন্টা', bg1: '#022B3A', bg2: '#066A87', bg3: '#011C26', acc1: '#FFD700', acc2: '#DB2777', pillBg: 'linear-gradient(180deg,#FFFFFF 0%,#E2E8F0 100%)', pillTxt: '#022B3A', txt: '#FFFFFF', subTxt: '#ECFEFF', light: false },
    { id: 'track_crimson_gold', name: '৬. ট্র্যাক ক্রিমসন গোল্ড', bg1: '#3B0032', bg2: '#A20042', bg3: '#21001C', acc1: '#FFD700', acc2: '#FB7185', pillBg: 'linear-gradient(180deg,#6B003E 0%,#3A0022 100%)', pillTxt: '#FFFFFF', txt: '#FFFFFF', subTxt: '#FFF1F2', light: false },
    { id: 'escort_sapphire_cyan', name: '৭. এসকর্ট স্যাফায়ার সায়ান', bg1: '#031D4E', bg2: '#0B5ED7', bg3: '#021130', acc1: '#38BDF8', acc2: '#FFD700', pillBg: 'linear-gradient(180deg,#0B3B8C 0%,#061F52 100%)', pillTxt: '#FFFFFF', txt: '#FFFFFF', subTxt: '#E0F2FE', light: false },
    { id: 'white_purple_prestige', name: '৮. হোয়াইট পার্পল প্রেস্টিজ', bg1: '#FFFFFF', bg2: '#F5F3FF', bg3: '#EDE9FE', acc1: '#6D28D9', acc2: '#F59E0B', pillBg: 'linear-gradient(180deg,#5B0FA8 0%,#3B0764 100%)', pillTxt: '#FFFFFF', txt: '#2E1065', subTxt: '#4C1D95', light: true },
    { id: 'white_blue_prestige', name: '৯. হোয়াইট ব্লু প্রেস্টিজ', bg1: '#FFFFFF', bg2: '#EFF6FF', bg3: '#DBEAFE', acc1: '#1D4ED8', acc2: '#0EA5E9', pillBg: 'linear-gradient(180deg,#1E3A8A 0%,#172554 100%)', pillTxt: '#FFFFFF', txt: '#1E3A8A', subTxt: '#1E40AF', light: true },
    { id: 'white_green_prestige', name: '১০. হোয়াইট গ্রিন প্রেস্টিজ', bg1: '#FFFFFF', bg2: '#F0FDF4', bg3: '#DCFCE7', acc1: '#15803D', acc2: '#EAB308', pillBg: 'linear-gradient(180deg,#14532D 0%,#052E16 100%)', pillTxt: '#FFFFFF', txt: '#14532D', subTxt: '#166534', light: true },
    // ১১-৫০: অতিরিক্ত ৪০টি প্রিমিয়াম কালার প্রিসেট
    { id: 'p11', name: '১১. অ্যামেথিস্ট ল্যাভেন্ডার', bg1: '#3B0764', bg2: '#7E22CE', bg3: '#2E1065', acc1: '#E9D5FF', acc2: '#C084FC', pillBg: 'linear-gradient(180deg,#FAF5FF 0%,#E9D5FF 100%)', pillTxt: '#3B0764', txt: '#FFFFFF', subTxt: '#F3E8FF', light: false },
    { id: 'p12', name: '১২. ইন্ডিগো গোল্ড', bg1: '#1E1B4B', bg2: '#4338CA', bg3: '#0F172A', acc1: '#FBBF24', acc2: '#818CF8', pillBg: 'linear-gradient(180deg,#FEF3C7 0%,#F59E0B 100%)', pillTxt: '#1E1B4B', txt: '#FFFFFF', subTxt: '#E0E7FF', light: false },
    { id: 'p13', name: '১৩. মিডনাইট সিলভার', bg1: '#0F172A', bg2: '#334155', bg3: '#020617', acc1: '#E2E8F0', acc2: '#94A3B8', pillBg: 'linear-gradient(180deg,#F8FAFC 0%,#CBD5E1 100%)', pillTxt: '#0F172A', txt: '#FFFFFF', subTxt: '#E2E8F0', light: false },
    { id: 'p14', name: '১৪. অক্সব্লাড গোল্ড', bg1: '#450A0A', bg2: '#991B1B', bg3: '#2A0505', acc1: '#FCD34D', acc2: '#F87171', pillBg: 'linear-gradient(180deg,#FEF3C7 0%,#F59E0B 100%)', pillTxt: '#450A0A', txt: '#FFFFFF', subTxt: '#FEE2E2', light: false },
    { id: 'p15', name: '১৫. ফরেস্ট জেড গোল্ড', bg1: '#064E3B', bg2: '#059669', bg3: '#022C22', acc1: '#FDE047', acc2: '#34D399', pillBg: 'linear-gradient(180deg,#ECFDF5 0%,#A7F3D0 100%)', pillTxt: '#064E3B', txt: '#FFFFFF', subTxt: '#D1FAE5', light: false },
    { id: 'p16', name: '১৬. ওশান অ্যাকোয়া', bg1: '#083344', bg2: '#0E7490', bg3: '#04202B', acc1: '#67E8F9', acc2: '#FACC15', pillBg: 'linear-gradient(180deg,#ECFEFF 0%,#A5F3FC 100%)', pillTxt: '#083344', txt: '#FFFFFF', subTxt: '#CFFAFE', light: false },
    { id: 'p17', name: '১৭. রয়্যাল কপার ব্রোঞ্জ', bg1: '#431407', bg2: '#9A3412', bg3: '#270B03', acc1: '#FDBA74', acc2: '#FACC15', pillBg: 'linear-gradient(180deg,#FFEDD5 0%,#FDBA74 100%)', pillTxt: '#431407', txt: '#FFFFFF', subTxt: '#FFEDD5', light: false },
    { id: 'p18', name: '১৮. ভায়োলেট রোজ', bg1: '#4C1D95', bg2: '#BE185D', bg3: '#2E1065', acc1: '#FDE047', acc2: '#F472B6', pillBg: 'linear-gradient(180deg,#FFF1F2 0%,#FECDD3 100%)', pillTxt: '#4C1D95', txt: '#FFFFFF', subTxt: '#FCE7F3', light: false },
    { id: 'p19', name: '১৯. ডিপ প্লাম অ্যাম্বার', bg1: '#3B0764', bg2: '#86198F', bg3: '#1E0436', acc1: '#F59E0B', acc2: '#F0ABFC', pillBg: 'linear-gradient(180deg,#FEF3C7 0%,#FBBF24 100%)', pillTxt: '#3B0764', txt: '#FFFFFF', subTxt: '#FAE8FF', light: false },
    { id: 'p20', name: '২০. কোবাল্ট স্কাই', bg1: '#172554', bg2: '#2563EB', bg3: '#0B1433', acc1: '#93C5FD', acc2: '#FDE047', pillBg: 'linear-gradient(180deg,#EFF6FF 0%,#BFDBFE 100%)', pillTxt: '#172554', txt: '#FFFFFF', subTxt: '#DBEAFE', light: false },
    { id: 'p21', name: '২১. অলিভ গোল্ড এলিট', bg1: '#1A2E05', bg2: '#4D7C0F', bg3: '#0E1A02', acc1: '#FDE047', acc2: '#A3E635', pillBg: 'linear-gradient(180deg,#FEF9C3 0%,#FACC15 100%)', pillTxt: '#1A2E05', txt: '#FFFFFF', subTxt: '#ECFCCB', light: false },
    { id: 'p22', name: '২২. চকলেট গোল্ড', bg1: '#29150B', bg2: '#78350F', bg3: '#170B05', acc1: '#FBBF24', acc2: '#F59E0B', pillBg: 'linear-gradient(180deg,#FEF3C7 0%,#FDE68A 100%)', pillTxt: '#451A03', txt: '#FFFFFF', subTxt: '#FEF3C7', light: false },
    { id: 'p23', name: '২৩. রুবি স্কারলেট', bg1: '#500724', bg2: '#BE123C', bg3: '#2D0414', acc1: '#FDE047', acc2: '#FDA4AF', pillBg: 'linear-gradient(180deg,#FFF1F2 0%,#FFE4E6 100%)', pillTxt: '#881337', txt: '#FFFFFF', subTxt: '#FFE4E6', light: false },
    { id: 'p24', name: '২৪. স্লেট গোল্ডেন', bg1: '#1E293B', bg2: '#475569', bg3: '#0F172A', acc1: '#FACC15', acc2: '#CBD5E1', pillBg: 'linear-gradient(180deg,#FEF08A 0%,#EAB308 100%)', pillTxt: '#0F172A', txt: '#FFFFFF', subTxt: '#F1F5F9', light: false },
    { id: 'p25', name: '২৫. পেট্রোল সায়ান', bg1: '#042F2E', bg2: '#0F766E', bg3: '#021A19', acc1: '#5EEAD4', acc2: '#FACC15', pillBg: 'linear-gradient(180deg,#F0FDFA 0%,#99F6E4 100%)', pillTxt: '#042F2E', txt: '#FFFFFF', subTxt: '#CCFBF1', light: false },
    { id: 'p26', name: '২৬. স্যাফ্রন ওয়েভ (লাইট)', bg1: '#FFFFFF', bg2: '#FFF7ED', bg3: '#FFEDD5', acc1: '#EA580C', acc2: '#15803D', pillBg: 'linear-gradient(180deg,#C2410C 0%,#9A3412 100%)', pillTxt: '#FFFFFF', txt: '#7C2D12', subTxt: '#9A3412', light: true },
    { id: 'p27', name: '২৭. আইভরি গোল্ড (লাইট)', bg1: '#FFFFFF', bg2: '#FEFCE8', bg3: '#FEF9C3', acc1: '#B45309', acc2: '#D97706', pillBg: 'linear-gradient(180deg,#78350F 0%,#451A03 100%)', pillTxt: '#FEF3C7', txt: '#451A03', subTxt: '#78350F', light: true },
    { id: 'p28', name: '২৮. রোজ কোয়ার্টজ (লাইট)', bg1: '#FFFFFF', bg2: '#FFF1F2', bg3: '#FFE4E6', acc1: '#BE123C', acc2: '#F59E0B', pillBg: 'linear-gradient(180deg,#9F1239 0%,#881337 100%)', pillTxt: '#FFFFFF', txt: '#881337', subTxt: '#9F1239', light: true },
    { id: 'p29', name: '২৯. মিন্ট সিলভার (লাইট)', bg1: '#FFFFFF', bg2: '#ECFDF5', bg3: '#D1FAE5', acc1: '#047857', acc2: '#0D9488', pillBg: 'linear-gradient(180deg,#065F46 0%,#064E3B 100%)', pillTxt: '#FFFFFF', txt: '#064E3B', subTxt: '#065F46', light: true },
    { id: 'p30', name: '৩০. স্কাই গ্লাস (লাইট)', bg1: '#FFFFFF', bg2: '#F0F9FF', bg3: '#E0F2FE', acc1: '#0369A1', acc2: '#0284C7', pillBg: 'linear-gradient(180deg,#075985 0%,#0C4A6E 100%)', pillTxt: '#FFFFFF', txt: '#0C4A6E', subTxt: '#075985', light: true },
    { id: 'p31', name: '৩১. ল্যাভেন্ডার মিস্ট (লাইট)', bg1: '#F8F3FF', bg2: '#F3E8FF', bg3: '#E9D5FF', acc1: '#6D18C5', acc2: '#8A2BE2', pillBg: 'linear-gradient(180deg,#5B0FA8 0%,#4C1D95 100%)', pillTxt: '#FFFFFF', txt: '#3B0764', subTxt: '#5B0FA8', light: true },
    { id: 'p32', name: '৩২. টিল স্নো (লাইট)', bg1: '#FFFFFF', bg2: '#F0FDFA', bg3: '#CCFBF1', acc1: '#0F766E', acc2: '#14B8A6', pillBg: 'linear-gradient(180deg,#115E59 0%,#134E4A 100%)', pillTxt: '#FFFFFF', txt: '#134E4A', subTxt: '#115E59', light: true },
    { id: 'p33', name: '৩৩. পার্ল চারকোল (লাইট)', bg1: '#FFFFFF', bg2: '#F8FAFC', bg3: '#E2E8F0', acc1: '#334155', acc2: '#D97706', pillBg: 'linear-gradient(180deg,#1E293B 0%,#0F172A 100%)', pillTxt: '#FFFFFF', txt: '#0F172A', subTxt: '#334155', light: true },
    { id: 'p34', name: '৩৪. পীচ গোল্ড (লাইট)', bg1: '#FFFFFF', bg2: '#FFF7ED', bg3: '#FED7AA', acc1: '#C2410C', acc2: '#F59E0B', pillBg: 'linear-gradient(180deg,#9A3412 0%,#7C2D12 100%)', pillTxt: '#FFFFFF', txt: '#7C2D12', subTxt: '#9A3412', light: true },
    { id: 'p35', name: '৩৫. ইন্ডিগো পার্ল (লাইট)', bg1: '#FFFFFF', bg2: '#EEF2FF', bg3: '#E0E7FF', acc1: '#3730A3', acc2: '#6366F1', pillBg: 'linear-gradient(180deg,#312E81 0%,#1E1B4B 100%)', pillTxt: '#FFFFFF', txt: '#1E1B4B', subTxt: '#312E81', light: true },
    { id: 'p36', name: '৩৬. ব্ল্যাক গোল্ড লাক্স', bg1: '#09090B', bg2: '#27272A', bg3: '#000000', acc1: '#FFD700', acc2: '#F59E0B', pillBg: 'linear-gradient(180deg,#FEF08A 0%,#CA8A04 100%)', pillTxt: '#09090B', txt: '#FFFFFF', subTxt: '#FEF08A', light: false },
    { id: 'p37', name: '৩৭. রয়্যাল ব্লু ফ্লেম', bg1: '#0B1120', bg2: '#1D4ED8', bg3: '#060A14', acc1: '#F97316', acc2: '#FACC15', pillBg: 'linear-gradient(180deg,#FFFFFF 0%,#DBEAFE 100%)', pillTxt: '#1E3A8A', txt: '#FFFFFF', subTxt: '#FFEDD5', light: false },
    { id: 'p38', name: '৩৮. ম্যাজেন্টা নাইট', bg1: '#2E0225', bg2: '#A21CAF', bg3: '#1A0115', acc1: '#FDE047', acc2: '#E879F9', pillBg: 'linear-gradient(180deg,#FAE8FF 0%,#F0ABFC 100%)', pillTxt: '#4A044E', txt: '#FFFFFF', subTxt: '#FAE8FF', light: false },
    { id: 'p39', name: '৩৯. পাইন গোল্ড', bg1: '#052E16', bg2: '#15803D', bg3: '#021A0C', acc1: '#FBBF24', acc2: '#86EFAC', pillBg: 'linear-gradient(180deg,#FEF3C7 0%,#FBBF24 100%)', pillTxt: '#052E16', txt: '#FFFFFF', subTxt: '#DCFCE7', light: false },
    { id: 'p40', name: '৪০. ডিপ সায়ান ইলেকট্রিক', bg1: '#041C32', bg2: '#064663', bg3: '#02101D', acc1: '#ECB365', acc2: '#38BDF8', pillBg: 'linear-gradient(180deg,#FEF3C7 0%,#ECB365 100%)', pillTxt: '#041C32', txt: '#FFFFFF', subTxt: '#E0F2FE', light: false },
    { id: 'p41', name: '৪১. বার্গান্ডি সিলভার', bg1: '#3F0A1B', bg2: '#881337', bg3: '#24050F', acc1: '#E2E8F0', acc2: '#FB7185', pillBg: 'linear-gradient(180deg,#FFFFFF 0%,#E2E8F0 100%)', pillTxt: '#4C0519', txt: '#FFFFFF', subTxt: '#FFE4E6', light: false },
    { id: 'p42', name: '৪২. ন্যাভি অ্যাম্বার', bg1: '#0A192F', bg2: '#1E3A8A', bg3: '#050D1A', acc1: '#F59E0B', acc2: '#60A5FA', pillBg: 'linear-gradient(180deg,#FEF3C7 0%,#F59E0B 100%)', pillTxt: '#0A192F', txt: '#FFFFFF', subTxt: '#DBEAFE', light: false },
    { id: 'p43', name: '৪৩. ভায়োলেট সিলভার', bg1: '#2E1065', bg2: '#6D28D9', bg3: '#170736', acc1: '#E2E8F0', acc2: '#A78BFA', pillBg: 'linear-gradient(180deg,#FFFFFF 0%,#E2E8F0 100%)', pillTxt: '#2E1065', txt: '#FFFFFF', subTxt: '#EDE9FE', light: false },
    { id: 'p44', name: '৪৪. টার্কিশ টিল গোল্ড', bg1: '#0D3B66', bg2: '#1D6F8A', bg3: '#07223B', acc1: '#FAF0CA', acc2: '#F4D35E', pillBg: 'linear-gradient(180deg,#FAF0CA 0%,#F4D35E 100%)', pillTxt: '#0D3B66', txt: '#FFFFFF', subTxt: '#E0F2FE', light: false },
    { id: 'p45', name: '৪৫. সানসেট ক্রিমসন', bg1: '#4C0519', bg2: '#E11D48', bg3: '#2B020D', acc1: '#FDE047', acc2: '#FB923C', pillBg: 'linear-gradient(180deg,#FEF9C3 0%,#FDE047 100%)', pillTxt: '#4C0519', txt: '#FFFFFF', subTxt: '#FFE4E6', light: false },
    { id: 'p46', name: '৪৬. পান্না সিলভার', bg1: '#022C22', bg2: '#047857', bg3: '#011A14', acc1: '#E2E8F0', acc2: '#34D399', pillBg: 'linear-gradient(180deg,#FFFFFF 0%,#D1FAE5 100%)', pillTxt: '#022C22', txt: '#FFFFFF', subTxt: '#ECFDF5', light: false },
    { id: 'p47', name: '৪৭. গোল্ডেন ব্রোঞ্জ (লাইট)', bg1: '#FFFFFF', bg2: '#FFFBEB', bg3: '#FDE68A', acc1: '#92400E', acc2: '#D97706', pillBg: 'linear-gradient(180deg,#92400E 0%,#78350F 100%)', pillTxt: '#FFFFFF', txt: '#78350F', subTxt: '#92400E', light: true },
    { id: 'p48', name: '৪৮. ফুশিয়া গ্লো (লাইট)', bg1: '#FFFFFF', bg2: '#FDF4FF', bg3: '#FAE8FF', acc1: '#86198F', acc2: '#D946EF', pillBg: 'linear-gradient(180deg,#701A75 0%,#4A044E 100%)', pillTxt: '#FFFFFF', txt: '#4A044E', subTxt: '#701A75', light: true },
    { id: 'p49', name: '৪৯. ডেনিম ব্লু গোল্ড', bg1: '#172554', bg2: '#3B82F6', bg3: '#0F172A', acc1: '#FDE047', acc2: '#93C5FD', pillBg: 'linear-gradient(180deg,#FEF9C3 0%,#FACC15 100%)', pillTxt: '#172554', txt: '#FFFFFF', subTxt: '#EFF6FF', light: false },
    { id: 'p50', name: '৫০. ক্লাসিক গোল্ডেন পার্পল', bg1: '#1E0038', bg2: '#6D18C5', bg3: '#120024', acc1: '#FFD700', acc2: '#C084FC', pillBg: 'linear-gradient(180deg,#FFF3A1 0%,#F59E0B 100%)', pillTxt: '#1E0038', txt: '#FFFFFF', subTxt: '#F8F3FF', light: false }
  ];

  let BADGE_ST = {
    tpl: 'royal_wave',
    presetIdx: 0,
    role: 'JUDGE',
    count: 4,
    mode: 'official' // 'escort' | 'official'
  };

  function badgeRoleMeta(role) {
    const r = String(role || 'OFFICIAL').trim();
    const u = r.toUpperCase();
    if (u.includes('JUDGE') || r.includes('বিচারক')) return { title: r, sub: 'EVENT OFFICIAL', icon: 'laurel', defPreset: 0 };
    if (u.includes('VOLUNTEER') || r.includes('স্বেচ্ছাসেবক')) return { title: r, sub: 'EVENT VOLUNTEER TEAM', icon: 'laurel', defPreset: 1 };
    if (u.includes('TEACHER') || r.includes('শিক্ষক') || r.includes('শিক্ষিকা')) return { title: r, sub: 'TEACHER TEAM', icon: 'laurel', defPreset: 2 };
    if (u.includes('STAFF') || r.includes('স্টাফ')) return { title: r, sub: 'EVENT STAFF', icon: 'gears', defPreset: 3 };
    if (u.includes('ESCORT') || r.includes('এসকর্ট')) return { title: r, sub: 'EVENT SUPPORT TEAM', icon: 'laurel', defPreset: 6 };
    return { title: r, sub: 'EVENT OFFICIAL', icon: 'laurel', defPreset: 0 };
  }

  function extractBadgeYear(hd) {
    const src = `${hd.d || ''} ${hd.h || ''} ${hd.s || ''}`;
    const m = src.match(/(20\d{2}(?:\s*[-–]\s*\d{2,4})?)/);
    return m ? m[1].replace(/\s+/g, '') : String(new Date().getFullYear());
  }

  function badgeRunnersSvg(color, torchColor) {
    return `<svg viewBox="0 0 240 54" style="width:76%;height:14mm;display:block;margin:0 auto" xmlns="http://www.w3.org/2000/svg">
      <g fill="${color}">
        <circle cx="38" cy="12" r="4.5"/><path d="M35 18l-8 8 4 3 5-5 4 5-6 11 4 2 7-11 7 8 4-3-8-10 6-6-4-3-6 5-5-4z"/>
        <circle cx="96" cy="10" r="4.8"/><path d="M93 16l-9 9 4 3 6-6 4 6-7 13 4 2 8-12 7 9 4-3-8-11 7-6-4-3-6 5-6-6z"/>
        <circle cx="152" cy="11" r="4.6"/><path d="M149 17l-8 8 4 3 5-5 4 6-6 12 4 2 7-11 7 8 4-3-8-10 6-6-4-3-6 5-5-5z"/>
      </g>
      <g transform="translate(194,4)">
        <path d="M14 2c4 5 10 8 8 15-1 4-5 6-8 6s-7-2-8-6c-1-5 3-10 8-15z" fill="${torchColor}"/>
        <path d="M14 9c2 3 5 5 4 9-1 2-2 3-4 3s-3-1-4-3c-1-3 2-6 4-9z" fill="#FFFBEB"/>
        <polygon points="8,24 20,24 17,46 11,46" fill="${torchColor}" stroke="#78350F" stroke-width="1"/>
        <rect x="6" y="22" width="16" height="3" rx="1.5" fill="#FDE047"/>
      </g>
    </svg>`;
  }

  function badgeLaurelSvg(color, side) {
    const flip = side === 'r' ? 'transform="scale(-1,1) translate(-34,0)"' : '';
    return `<svg viewBox="0 0 34 62" style="width:7.5mm;height:14mm;flex-shrink:0" xmlns="http://www.w3.org/2000/svg"><g ${flip} fill="${color}">
      <path d="M24 58C10 48 6 24 22 4c-2 18-1 38 6 52z" opacity=".9"/>
      <ellipse cx="14" cy="14" rx="6" ry="2.6" transform="rotate(-35 14 14)"/>
      <ellipse cx="10" cy="23" rx="6.5" ry="2.8" transform="rotate(-25 10 23)"/>
      <ellipse cx="9" cy="33" rx="6.5" ry="2.8" transform="rotate(-12 9 33)"/>
      <ellipse cx="11" cy="43" rx="6.5" ry="2.8" transform="rotate(8 11 43)"/>
      <ellipse cx="16" cy="52" rx="6" ry="2.6" transform="rotate(28 16 52)"/>
    </g></svg>`;
  }

  function badgeGearsSvg(color) {
    return `<svg viewBox="0 0 40 36" style="width:9mm;height:8mm;margin-right:2mm;vertical-align:middle" xmlns="http://www.w3.org/2000/svg" fill="${color}">
      <path d="M15 4l2 3 3-1 1 3 3 1-1 3 2 2-2 2 1 3-3 1-1 3-3-1-2 3-2-3-3 1-1-3-3-1 1-3-2-2 2-2-1-3 3-1 1-3 3 1zm0 6a5 5 0 100 10 5 5 0 000-10z"/>
      <path d="M30 18l1.3 2 2-.6.6 2 2 .6-.6 2 1.3 1.4-1.3 1.4.6 2-2 .6-.6 2-2-.6-1.3 2-1.3-2-2 .6-.6-2-2-.6.6-2-1.3-1.4 1.3-1.4-.6-2 2-.6.6-2 2 .6zm0 4a3.2 3.2 0 100 6.4 3.2 3.2 0 000-6.4z"/>
    </svg>`;
  }

  /* এসকর্ট / অফিশিয়াল প্রিমিয়াম আইডি ব্যাজ (A4-এ ৪টি) */
  function buildEscortBadgesHtml(customRole, customCount, opts) {
    const hd = effHeader();
    const me = SA.Auth.getCurrentUnit() || {};
    const defaultNaLogo = absUrl('logo-na-royal-blue.png');
    const logo = (me.logo_url && String(me.logo_url).trim()) ? me.logo_url : defaultNaLogo;
    const yearTxt = extractBadgeYear(hd);
    const orgName = hd.unitName || hd.h || 'বার্ষিক ক্রীড়া প্রতিযোগিতা';
    const sportsSub = 'Annual Sports Meet';

    const o = opts || {};
    const isEscortMode = !customRole && o.mode !== 'official';
    const tplId = o.tpl || BADGE_ST.tpl || (isEscortMode ? 'escort_minimal' : 'royal_wave');
    const presetIdx = Number.isFinite(o.presetIdx) ? o.presetIdx : (BADGE_ST.presetIdx || 0);
    const pr = BADGE_COLOR_PRESETS[presetIdx] || BADGE_COLOR_PRESETS[0];

    let items = [];
    if (customRole) {
      const n = Math.max(1, Math.min(40, parseInt(customCount, 10) || 4));
      for (let i = 1; i <= n; i++) items.push({ role: customRole, name: '', unit: orgName, isEscort: customRole.toUpperCase().includes('ESCORT') });
    } else {
      const ids = SA.Auth.scopeUnitIds(me);
      items = (SA.DB.state.escorts || []).filter(e => ids.includes(e.unit_id)).map(e => {
        const u = SA.Auth.getUnit(e.unit_id);
        return { role: 'ESCORT', name: e.name || '', unit: e.child_unit_name || (u && u.name) || orgName, isEscort: true };
      });
      if (!items.length) {
        for (let i = 1; i <= 4; i++) items.push({ role: 'ESCORT', name: '', unit: orgName, isEscort: true });
      }
    }

    const qrPayload = `${orgName} | ${yearTxt}`;
    const qrSrc = SA.QR && SA.QR.toSvgDataUrl ? SA.QR.toSvgDataUrl(qrPayload, 2) : '';

    const css = `<style>
      @page{size:A4 portrait;margin:6mm}
      .sa-bdg-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;padding:8px 10px;margin:0 0 10px;background:#f8f3ff;border:1px solid #d8b4fe;border-radius:10px;font-family:'Noto Sans Bengali',sans-serif;font-size:12px}
      .sa-bdg-bar select,.sa-bdg-bar input{padding:4px 7px;border:1px solid #c084fc;border-radius:6px;background:#fff;font-size:12px;color:#2e1065}
      .sa-bdg-bar button{padding:5px 10px;border:none;border-radius:6px;background:#5B0FA8;color:#fff;font-weight:700;cursor:pointer;font-size:12px}
      @media print{.sa-bdg-bar{display:none!important}}
      .bg4{display:grid;grid-template-columns:1fr 1fr;gap:5mm;page-break-inside:avoid}
      .pbdg{position:relative;height:132mm;border-radius:5mm;overflow:hidden;border:1.8px solid ${pr.acc1};background:linear-gradient(155deg,${pr.bg1} 0%,${pr.bg2} 52%,${pr.bg3} 100%);color:${pr.txt};display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:4mm 4mm 3.2mm;text-align:center;box-sizing:border-box;font-family:'Noto Sans Bengali',system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.18)}
      .pbdg.tpl-ribbon{clip-path:polygon(0 0,100% 0,100% 91%,50% 100%,0 91%);border-radius:3mm 3mm 0 0;padding-bottom:9mm}
      .pbdg-slot{width:16mm;height:3.6mm;border-radius:999px;background:#fff;border:.8px solid rgba(0,0,0,.22);box-shadow:inset 0 1px 2px rgba(0,0,0,.25);z-index:3;margin-bottom:1.2mm}
      .pbdg-wave-top{position:absolute;top:0;left:0;width:100%;height:26mm;pointer-events:none;z-index:1}
      .pbdg-wave-bot{position:absolute;bottom:0;left:0;width:100%;height:34mm;pointer-events:none;z-index:1}
      .pbdg-z{position:relative;z-index:2;width:100%;display:flex;flex-direction:column;align-items:center}
      .pbdg-logo-wrap{display:flex;align-items:center;justify-content:center;gap:1.5mm;margin-top:.5mm}
      .pbdg-logo-ring{width:17mm;height:17mm;border-radius:50%;background:rgba(255,255,255,.94);border:1.4px solid ${pr.acc1};display:flex;align-items:center;justify-content:center;padding:1.2mm;box-sizing:border-box;box-shadow:0 2px 6px rgba(0,0,0,.25)}
      .pbdg-logo-ring img{max-width:100%;max-height:100%;object-fit:contain;border-radius:50%}
      .pbdg-org{font-size:15.5px;font-weight:800;line-height:1.18;margin:1.5mm 0 1mm;letter-spacing:.2px;text-shadow:${pr.light ? 'none' : '0 1px 3px rgba(0,0,0,.45)'}}
      .pbdg-ribbon{background:linear-gradient(180deg,#FFE566 0%,#F59E0B 100%);color:#1E1B4B;font-weight:900;font-style:italic;font-size:13.5px;padding:1.2mm 7mm;border-radius:1.8mm;border:1px solid #FFF7AE;box-shadow:0 2px 5px rgba(0,0,0,.28);letter-spacing:.3px}
      .pbdg-year{margin-top:.8mm;padding:.5mm 5.5mm;border-radius:0 0 3mm 3mm;border:1.2px solid ${pr.acc1};border-top:none;background:${pr.light ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.28)'};color:${pr.light ? pr.txt : '#FFFFFF'};font-weight:900;font-size:13px;letter-spacing:1px}
      .pbdg-role{margin:2.2mm auto 1mm;padding:1.8mm 7mm;min-width:68%;border-radius:3.5mm;background:${pr.pillBg};color:${pr.pillTxt};border:1.6px solid ${pr.acc1};font-size:21px;font-weight:900;letter-spacing:1.2px;box-shadow:0 3px 8px rgba(0,0,0,.3);display:inline-flex;align-items:center;justify-content:center;line-height:1.1}
      .pbdg-sub{font-size:10px;font-weight:800;letter-spacing:2.4px;color:${pr.subTxt};text-transform:uppercase;margin:.6mm 0 1mm;display:flex;align-items:center;justify-content:center;gap:2.5mm;width:88%}
      .pbdg-sub::before,.pbdg-sub::after{content:'';height:1px;flex:1;background:${pr.acc1};opacity:.85}
      .pbdg-escort-box{width:84%;margin:1mm auto;padding:1.8mm 3mm;border-radius:2.5mm;background:${pr.light ? 'rgba(15,23,42,.05)' : 'rgba(255,255,255,.11)'};border:1px solid ${pr.light ? 'rgba(15,23,42,.20)' : 'rgba(255,255,255,.32)'};backdrop-filter:blur(2px)}
      .pbdg-escort-name{font-size:13.5px;font-weight:800;color:${pr.txt};line-height:1.2}
      .pbdg-escort-unit{font-size:10.5px;font-weight:600;color:${pr.subTxt};opacity:.92;margin-top:.6mm}
      .pbdg-foot-bar{width:92%;padding:.9mm 3mm;border-radius:999px;background:linear-gradient(90deg,transparent,${pr.light ? 'rgba(255,255,255,.92)' : 'rgba(255,243,176,.92)'},transparent);color:#1E1B4B;font-size:11.5px;font-weight:800;margin-bottom:1.4mm}
      .pbdg-qr{width:17.5mm;height:17.5mm;background:#fff;padding:1.2mm;border-radius:2.4mm;border:1.5px solid ${pr.acc1};box-shadow:0 2px 6px rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center}
      .pbdg-qr img{width:100%;height:100%;display:block}
      .pbdg-combo-pills{display:flex;flex-direction:column;gap:1.4mm;width:82%;margin:1.5mm auto}
      .pbdg-combo-pills span{padding:1mm 4mm;border-radius:2mm;font-weight:900;font-size:12px;color:#fff;letter-spacing:1px}
    </style>`;

    const toolbar = `<div class="sa-bdg-bar no-print">
      <label><b>ডিজাইন:</b>
        <select onchange="SA.Print.updateBadgePreview({tpl:this.value})">
          ${BADGE_TEMPLATES.map(t => `<option value="${t.id}"${t.id === tplId ? ' selected' : ''}>${SA.esc(t.name)}</option>`).join('')}
        </select>
      </label>
      <label><b>কালার (৫০টি):</b>
        <select onchange="SA.Print.updateBadgePreview({presetIdx:Number(this.value)})">
          ${BADGE_COLOR_PRESETS.map((p, i) => `<option value="${i}"${i === presetIdx ? ' selected' : ''}>${SA.esc(p.name)}</option>`).join('')}
        </select>
      </label>
      <label><b>রোল:</b>
        <select onchange="SA.Print.updateBadgePreview({role:this.value,mode:this.value==='ESCORT_LIST'?'escort':'official'})">
          <option value="ESCORT_LIST"${isEscortMode ? ' selected' : ''}>এসকর্ট তালিকা (অটো)</option>
          <option value="JUDGE"${customRole === 'JUDGE' ? ' selected' : ''}>JUDGE (বিচারক)</option>
          <option value="ESCORT"${customRole === 'ESCORT' ? ' selected' : ''}>ESCORT (এসকর্ট)</option>
          <option value="VOLUNTEER"${customRole === 'VOLUNTEER' ? ' selected' : ''}>VOLUNTEER (স্বেচ্ছাসেবক)</option>
          <option value="শিক্ষক / শিক্ষিকা"${customRole === 'শিক্ষক / শিক্ষিকা' ? ' selected' : ''}>শিক্ষক / শিক্ষিকা</option>
          <option value="STAFF"${customRole === 'STAFF' ? ' selected' : ''}>STAFF (স্টাফ)</option>
        </select>
      </label>
      <label><b>সংখ্যা:</b>
        <input type="number" min="1" max="40" value="${items.length}" style="width:52px" onchange="SA.Print.updateBadgePreview({count:Number(this.value)||4})">
      </label>
    </div>`;

    const renderOne = x => {
      const rm = badgeRoleMeta(x.role);
      const showEscortInfo = x.isEscort && (x.name || tplId === 'escort_minimal');
      const waveTop = `<svg class="pbdg-wave-top" viewBox="0 0 200 60" preserveAspectRatio="none"><path d="M0,0 L125,0 Q60,28 0,58 Z" fill="${pr.acc1}" opacity=".85"/><path d="M0,0 L98,0 Q45,22 0,44 Z" fill="${pr.acc2}" opacity=".75"/></svg>`;
      const waveBot = `<svg class="pbdg-wave-bot" viewBox="0 0 200 80" preserveAspectRatio="none"><path d="M0,45 Q75,18 200,32 L200,80 L0,80 Z" fill="${pr.acc1}" opacity=".88"/><path d="M0,58 Q95,30 200,52 L200,80 L0,80 Z" fill="${pr.acc2}" opacity=".65"/></svg>`;

      const middleArt = tplId === 'combo_multi'
        ? `<div class="pbdg-combo-pills">
             <span style="background:linear-gradient(90deg,#5B0FA8,#9333EA)">JUDGE</span>
             <span style="background:linear-gradient(90deg,#0A4DA2,#2563EB)">ESCORT</span>
             <span style="background:linear-gradient(90deg,#0B6E31,#16A34A)">VOLUNTEER</span>
           </div>`
        : `<div class="pbdg-role">${rm.icon === 'gears' ? badgeGearsSvg(pr.pillTxt) : ''}${SA.esc(rm.title)}</div>
           <div class="pbdg-sub">${SA.esc(rm.sub)}</div>
           ${showEscortInfo
             ? `<div class="pbdg-escort-box">
                  ${x.name ? `<div class="pbdg-escort-name">${SA.esc(x.name)}</div>` : ''}
                  <div class="pbdg-escort-unit">${SA.esc(x.unit || orgName)}</div>
                </div>`
             : badgeRunnersSvg(pr.light ? pr.acc1 : '#FFFFFF', pr.acc1)
           }`;

      return `<div class="pbdg${tplId === 'ribbon_vertical' ? ' tpl-ribbon' : ''}">
        ${waveTop}${waveBot}
        <div class="pbdg-z">
          <div class="pbdg-slot"></div>
          <div class="pbdg-logo-wrap">
            ${badgeLaurelSvg(pr.acc1, 'l')}
            <div class="pbdg-logo-ring"><img src="${logo}" alt="Logo"></div>
            ${badgeLaurelSvg(pr.acc1, 'r')}
          </div>
          <div class="pbdg-org">${SA.esc(orgName)}</div>
          <div class="pbdg-ribbon">${SA.esc(sportsSub)}</div>
          <div class="pbdg-year">${SA.esc(yearTxt)}</div>
        </div>
        <div class="pbdg-z">${middleArt}</div>
        <div class="pbdg-z">
          <div class="pbdg-foot-bar">— ${SA.esc(orgName)} —</div>
          ${qrSrc ? `<div class="pbdg-qr"><img src="${qrSrc}" alt="QR"></div>` : ''}
        </div>
      </div>`;
    };

    let html = css + toolbar;
    for (let i = 0; i < items.length; i += 4) {
      html += `<div class="pg"><div class="bg4">${items.slice(i, i + 4).map(renderOne).join('')}</div></div>`;
    }
    return html;
  }

  /* ---------- ৩. মাস্টার শিডিউল (১, ২, ৩... এডিটেবল ক্রম, বিরতি ও ক্ল্যাশ সতর্কতা) ---------- */
  /* ---------- ২গ. কেন্দ্রীয় মাল্টি-ডে শিডিউল তারিখ ম্যানেজার (সব জায়গায় সিঙ্কড — কখনোই মুছবে না) ---------- */
  function fmtSchedDate(d) {
    const s = String(d || '').trim();
    if (!s) return '—';
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    return m ? `${m[3]}-${m[2]}-${m[1]}` : s;
  }

  function parseTimeToMins(tStr) {
    const s = String(tStr || '').trim().toUpperCase();
    if (!s) return 9999;
    const m = /(\d{1,2})[:.](\d{2})\s*(AM|PM)?/.exec(s);
    if (!m) return 9999;
    let hh = parseInt(m[1], 10);
    const mm = parseInt(m[2], 10);
    const ap = m[3];
    if (ap === 'PM' && hh < 12) hh += 12;
    if (ap === 'AM' && hh === 12) hh = 0;
    return hh * 60 + mm;
  }

  async function verifyUnitPinForSchedule(actionLabel) {
    const me = SA.Auth && SA.Auth.getCurrentUnit ? SA.Auth.getCurrentUnit() : null;
    if (!me) return true;
    const pin = prompt(`🔐 নিরাপত্তা যাচাই (${me.name}):\n${actionLabel} করতে আপনার ইউনিটের পিন নম্বর দিন:`);
    if (pin === null) return false;
    const cleanPin = String(pin).trim();
    if (!cleanPin) { SA.toast('পিন দেওয়া হয়নি।'); return false; }
    let ok = false;
    try {
      const hashed = await SA.hashPin(cleanPin);
      if (me.admin_pin_hash && hashed === me.admin_pin_hash) ok = true;
      else if (me.pin_hash && hashed === me.pin_hash) ok = true;
      else if (me.entry_pin_hash && hashed === me.entry_pin_hash) ok = true;
      else if (me.role === 'owner' && SA.CONFIG && SA.CONFIG.OWNER_DEFAULT_PIN && cleanPin === SA.CONFIG.OWNER_DEFAULT_PIN && !me.admin_pin_hash) ok = true;
    } catch (_e) {}
    if (!ok) {
      SA.modal('❌ ভুল পিন', '<p>আপনার দেওয়া ইউনিট পিনটি সঠিক নয়। কাজটি বাতিল করা হয়েছে।</p>');
      return false;
    }
    return true;
  }

  function isMsLockedGuard() {
    const ms = SA.Rules && SA.Rules.getMasterSchedule ? SA.Rules.getMasterSchedule() : null;
    if (ms && ms.locked) {
      SA.toast('🔒 মাস্টার শিডিউল লক করা আছে! পরিবর্তন করতে আগে পিন দিয়ে লক খুলুন।');
      return true;
    }
    return false;
  }

  SA.SchedDates = (function () {
    function evId() { return (SA.DB && SA.DB.state && SA.DB.state.eventId) || 1; }
    function lsKey() { return 'sa_v2_sched_dates_v1_' + evId(); }

    function loadStore() {
      let data = { startDate: '', dateList: [], map: {} };
      try {
        const raw = global.localStorage && global.localStorage.getItem(lsKey());
        if (raw) {
          const p = JSON.parse(raw);
          if (p && typeof p === 'object') data = Object.assign(data, p);
        }
      } catch (_e) {}
      try {
        const ev = SA.DB && SA.DB.getActiveEvent ? SA.DB.getActiveEvent() : null;
        const cfg = ev && ev.config && ev.config.scheduleDateStore;
        if (cfg && typeof cfg === 'object') {
          if (cfg.startDate && !data.startDate) data.startDate = cfg.startDate;
          if (Array.isArray(cfg.dateList)) {
            cfg.dateList.forEach(d => { if (d && !data.dateList.includes(d)) data.dateList.push(d); });
          }
          if (cfg.map && typeof cfg.map === 'object') {
            data.map = Object.assign({}, cfg.map, data.map);
          }
        }
      } catch (_e) {}
      data.dateList = Array.from(new Set((data.dateList || []).filter(Boolean))).sort();
      return data;
    }

    function saveStore(data) {
      data.dateList = Array.from(new Set((data.dateList || []).filter(Boolean))).sort();
      try {
        if (global.localStorage) global.localStorage.setItem(lsKey(), JSON.stringify(data));
      } catch (_e) {}
      try {
        const ev = SA.DB && SA.DB.getActiveEvent ? SA.DB.getActiveEvent() : null;
        if (ev) {
          ev.config = Object.assign({}, ev.config || {}, { scheduleDateStore: data });
          if (SA.DB && typeof SA.DB.saveLocal === 'function') SA.DB.saveLocal();
          if (SA.DB && typeof SA.DB.upsert === 'function') SA.DB.upsert('sa_events', ev);
        }
      } catch (_e) {}
    }

    function itemKey(it) {
      if (!it) return '';
      if (it.kind === 'break') return 'brk:' + (it.id || it.title || '');
      return `${it.cat || ''}|${it.sec || ''}|${it.ev || ''}`;
    }

    function eventKey(cat, sec, evName) {
      return `${cat || ''}|${sec || ''}|${evName || ''}`;
    }

    function getStartDate() {
      const st = loadStore();
      if (st.startDate) return st.startDate;
      const ms = (SA.Rules && SA.Rules.getMasterSchedule) ? (SA.Rules.getMasterSchedule() || {}) : {};
      return ms.startDate || '';
    }

    function setStartDate(d) {
      const st = loadStore();
      const val = String(d || '').trim();
      st.startDate = val;
      if (val && !st.dateList.includes(val)) st.dateList.push(val);
      saveStore(st);
    }

    function addDate(d) {
      const val = String(d || '').trim();
      if (!val) return;
      const st = loadStore();
      if (!st.startDate) st.startDate = val;
      if (!st.dateList.includes(val)) st.dateList.push(val);
      saveStore(st);
    }

    function removeDate(d) {
      const val = String(d || '').trim();
      if (!val) return;
      const st = loadStore();
      st.dateList = (st.dateList || []).filter(x => x !== val);
      Object.keys(st.map || {}).forEach(k => {
        if (st.map[k] === val) delete st.map[k];
      });
      if (st.startDate === val) {
        st.startDate = st.dateList[0] || '';
      }
      saveStore(st);
    }

    function getAllDates() {
      const st = loadStore();
      const set = new Set(st.dateList || []);
      if (st.startDate) set.add(st.startDate);
      Object.values(st.map || {}).forEach(d => { if (d) set.add(d); });
      return Array.from(set).filter(Boolean).sort();
    }

    function getItemDate(it) {
      const st = loadStore();
      const k = itemKey(it);
      if (k && st.map && st.map[k]) return st.map[k];
      return st.startDate || '';
    }

    function getEventDate(cat, sec, evName) {
      const st = loadStore();
      const k = eventKey(cat, sec, evName);
      if (st.map && st.map[k]) return st.map[k];
      return st.startDate || '';
    }

    function setItemDate(it, d) {
      const k = itemKey(it);
      if (!k) return;
      const st = loadStore();
      const val = String(d || '').trim();
      if (val) {
        st.map[k] = val;
        if (!st.dateList.includes(val)) st.dateList.push(val);
      } else {
        delete st.map[k];
      }
      saveStore(st);
    }

    function toggleKeyOnDate(k, d, checked) {
      if (!k || !d) return;
      const st = loadStore();
      if (checked) {
        st.map[k] = d;
        if (!st.dateList.includes(d)) st.dateList.push(d);
      } else if (st.map[k] === d) {
        delete st.map[k];
      }
      saveStore(st);
    }

    function dayIndexOf(d) {
      const all = getAllDates();
      const idx = all.indexOf(d);
      return idx >= 0 ? (idx + 1) : 0;
    }

    return {
      fmt: fmtSchedDate,
      loadStore,
      itemKey,
      eventKey,
      getStartDate,
      setStartDate,
      addDate,
      removeDate,
      getAllDates,
      getItemDate,
      getEventDate,
      setItemDate,
      toggleKeyOnDate,
      dayIndexOf
    };
  })();

  /* ---------- ৩. মাস্টার শিডিউল (১, ২, ৩... এডিটেবল ক্রম, তারিখ-সময় অটো-সর্ট ও ২-কলাম ১-পাতা প্রিন্ট) ---------- */
  function buildScheduleCompactHtml(filterDate) {
    const hd = effHeader();
    const tlAll = SA.Rules.getScheduleTimeline(false);
    const rows = tlAll.map(it => {
      const d = SA.SchedDates.getItemDate(it);
      return Object.assign({}, it, { _date: d, _dateFmt: fmtSchedDate(d) });
    }).filter(it => !filterDate || filterDate === 'all' || it._date === filterDate);

    if (!rows.length) return null;

    // Build flat display items including Day Divider headers
    const flat = [];
    let lastDate = null;
    rows.forEach(it => {
      const dKey = it._date || '—';
      if (dKey !== lastDate) {
        const dayNo = SA.SchedDates.dayIndexOf(it._date);
        flat.push({
          _isDayHdr: true,
          label: it._date ? `📅 দিন ${dayNo || 1} : ${it._dateFmt}` : '📅 নির্ধারিত সময়সূচি'
        });
        lastDate = dKey;
      }
      flat.push(it);
    });

    const half = Math.ceil(flat.length / 2);
    const leftCol = flat.slice(0, half);
    const rightCol = flat.slice(half);

    const renderColTbl = list => `
      <table class="cp-tbl">
        <thead><tr><th style="width:10%">ক্রম</th><th style="width:20%">সময়</th><th style="width:70%">প্রতিযোগিতা ও বিভাগ</th></tr></thead>
        <tbody>
          ${list.map(it => {
            if (it._isDayHdr) {
              return `<tr class="cp-day"><td colspan="3">${SA.esc(it.label)}</td></tr>`;
            }
            if (it.kind === 'break') {
              return `<tr class="cp-brk"><td style="text-align:center"><b>${it.seqNo}</b></td><td style="white-space:nowrap">${SA.esc(it.displayTime)}</td><td><b>⏸️ ${SA.esc(it.title || 'বিরতি')}</b></td></tr>`;
            }
            const catSec = `${SA.Rules.catLabel(it.cat)}${it.sec ? ' ' + SA.Rules.secLabel(it.cat, it.sec, false) : ''}`;
            return `<tr>
              <td style="text-align:center"><b>${it.seqNo}</b></td>
              <td style="white-space:nowrap;text-align:center">${SA.esc(it.displayTime)}</td>
              <td><b>${SA.esc(it.ev)}</b> <span class="cp-cat">(${SA.esc(catSec)})</span></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>`;

    const subTag = (filterDate && filterDate !== 'all')
      ? `১-পাতা কমপ্যাক্ট মাস্টার শিডিউল (${fmtSchedDate(filterDate)})`
      : `১-পাতা কমপ্যাক্ট মাস্টার শিডিউল (মোট ${rows.length}টি পর্ব • ২-কলাম)`;

    return `<style>
      @page{size:A4 portrait;margin:5mm}
      .cp-grid{display:grid;grid-template-columns:1fr 1fr;gap:3.5mm;align-items:start}
      .cp-tbl{width:100%;border-collapse:collapse;font-size:10.2px}
      .cp-tbl th{background:#1e3a8a!important;color:#ffffff!important;font-size:9.8px;padding:2.8px 4px;text-align:center;border:1px solid #0f172a}
      .cp-tbl td{padding:2.3px 4px;border:1px solid #334155;line-height:1.18}
      .cp-cat{color:#334155;font-size:9.3px;font-weight:600}
      .cp-day td{background:#fef3c7!important;color:#78350f!important;font-weight:900;text-align:center;font-size:10.5px;padding:3px 4px;border:1.2px solid #b45309}
      .cp-brk td{background:#f0fdf4!important;color:#14532d!important}
    </style>
    <div class="pg">
      ${renderTricolorLetterhead({
        title: SA.esc(hd.h),
        sub1: `${SA.esc(hd.unitName)}${hd.v ? ' • ' + SA.esc(hd.v) : ''}${hd.d ? ' • ' + SA.esc(hd.d) : ''}`,
        sub2: subTag,
        rightHtml: `<img class="tri-qr" src="${SA.QR.toSvgDataUrl(JSON.stringify({ t: 'sa_sched', u: hd.unitName }), 2)}" alt="QR">`,
        compact: true
      })}
      <div class="cp-grid">
        <div>${renderColTbl(leftCol)}</div>
        <div>${rightCol.length ? renderColTbl(rightCol) : ''}</div>
      </div>
    </div>`;
  }

  function buildScheduleHtml() {
    const hd = effHeader();
    const aths = scopedAthletes().filter(a => a.chest);
    const ms = SA.Rules.getMasterSchedule() || {};
    const tl = SA.Rules.getScheduleTimeline(false);
    const defDate = SA.SchedDates.getStartDate() || hd.d || '';

    const chestCount = {};
    aths.forEach(a => { chestCount[a.chest] = (a.events || []).length; });

    const chestsForItem = it => {
      if (!it || it.kind !== 'event') return [];
      return aths
        .filter(a => a.cat === it.cat && (a.sec || '') === (it.sec || '') && (a.events || []).includes(it.ev))
        .sort(cmpChest);
    };

    const clashes = [];
    let rows = '';
    tl.forEach((it, i) => {
      const zObj = it.kind === 'event' ? SA.Rules.zoneObj(it.zone || SA.Rules.zoneOf(it.cat, it.ev)) : { icon: '⏸️', label: 'বিশেষ / বিরতি' };
      const stTxt = { pending: 'বাকি', calling: 'কলিং', running: 'চলছে', done: 'সম্পন্ন' }[it.status] || 'বাকি';
      const itemDt = SA.SchedDates.getItemDate(it) || defDate;
      const dispDate = fmtSchedDate(itemDt);
      if (it.kind === 'break') {
        rows += `<tr style="background:#fffbeb">
          <td style="text-align:center"><b>${it.seqNo}</b></td>
          <td style="white-space:nowrap;text-align:center;font-size:10px"><b>${SA.esc(dispDate)}</b></td>
          <td style="white-space:nowrap"><b>${SA.esc(it.displayTime)}</b></td>
          <td colspan="3"><b>${SA.esc(it.title || 'বিরতি / বিশেষ পর্ব')}</b>${it.subtitle ? ` — <span style="font-size:10.5px">${SA.esc(it.subtitle)}</span>` : ''}</td>
          <td style="text-align:center;font-size:10px">${stTxt}</td>
        </tr>`;
        return;
      }
      const list = chestsForItem(it);
      const chestsHtml = list.map(a => chestCount[a.chest] > 1 ? `<span class="red">${SA.esc(a.chest)}</span>` : SA.esc(a.chest)).join(', ');
      let clashTag = '';
      const prevEv = i > 0 ? tl[i - 1] : null;
      if (prevEv && prevEv.kind === 'event') {
        const prevDate = fmtSchedDate(SA.SchedDates.getItemDate(prevEv) || defDate);
        if (prevDate === dispDate) {
          const prevSet = new Set(chestsForItem(prevEv).map(a => a.chest));
          const common = list.filter(a => prevSet.has(a.chest)).map(a => a.chest);
          if (common.length) {
            clashes.push(`#${prevEv.seqNo} ও #${it.seqNo}: চেস্ট ${common.join(', ')}`);
            clashTag = `<div class="red" style="font-size:9.5px">⚠️ পরপর স্লটে ক্ল্যাশ (#${prevEv.seqNo}): ${common.join(', ')}</div>`;
          }
        }
      }
      rows += `<tr>
        <td style="text-align:center"><b>${it.seqNo}</b></td>
        <td style="white-space:nowrap;text-align:center;font-size:10px">${SA.esc(dispDate)}</td>
        <td style="white-space:nowrap">${SA.esc(it.displayTime)}</td>
        <td><b>${SA.esc(it.ev)}</b> (${SA.esc(SA.Rules.catLabel(it.cat))}${it.sec ? ' ' + SA.esc(SA.Rules.secLabel(it.cat, it.sec, false)) : ''})${it.note ? `<br><span style="font-size:9.5px;color:#475569">${SA.esc(it.note)}</span>` : ''}${clashTag}</td>
        <td style="font-size:10px;text-align:center">${SA.esc(zObj.label)}</td>
        <td style="font-size:10px">[${chestsHtml || 'নেই'}] (${list.length})</td>
        <td style="text-align:center;font-size:10px">${stTxt}</td>
      </tr>`;
    });

    return `<style>@page{size:A4 portrait;margin:7mm}</style>
      <div class="pg">
        ${renderTricolorLetterhead({
          title: SA.esc(hd.h),
          sub1: `${SA.esc(hd.unitName)}${hd.v ? ' • ' + SA.esc(hd.v) : ''}${hd.d ? ' • ' + SA.esc(hd.d) : ''}`,
          sub2: 'মাস্টার শিডিউল (তারিখ ও ১, ২, ৩... ক্রমানুসারে • QR ও মাইকিং সিঙ্কড)',
          rightHtml: `<img class="tri-qr" src="${SA.QR.toSvgDataUrl(JSON.stringify({ t: 'sa_sched', u: hd.unitName }), 2)}" alt="QR">`
        })}
        ${clashes.length ? `<div style="border:1.5px solid #dc2626;background:#fef2f2;color:#991b1b;padding:4px 8px;border-radius:4px;font-size:10.5px;margin-bottom:5px">⚠️ <b>ডাবল-ইভেন্ট ক্ল্যাশ সতর্কতা:</b> ${SA.esc(clashes.join(' | '))}</div>` : ''}
        <table>
          <thead><tr><th style="width:5%">ক্রম</th><th style="width:11%">তারিখ</th><th style="width:11%">সময়</th><th style="width:33%">ইভেন্ট ও বিভাগ</th><th style="width:13%">জোন</th><th style="width:20%">চেস্ট তালিকা</th><th style="width:7%">অবস্থা</th></tr></thead>
          <tbody>${rows || '<tr><td colspan="7" style="text-align:center">কোনো ইভেন্ট নেই</td></tr>'}</tbody>
        </table>
        <p style="font-size:10px;margin-top:4px"><span class="red">লাল চেস্ট নম্বর</span> = একাধিক ইভেন্টে অংশগ্রহণকারী প্রতিযোগী। QR কন্ট্রোল কার্ড ও মাইক ঘোষণা এই একই ক্রম অনুসরণ করে।</p>
      </div>`;
  }

  /* ---------- ৪. ৪-কপি ইভেন্ট শিট (অফিস / কলিং / স্টার্টার জাজ / ফাইনাল জাজমেন্ট + হিট + QR) ---------- */
  function eventTypeOf(e) {
    if (/দীর্ঘ/.test(e)) return 'lj';
    if (/উচ্চ/.test(e)) return 'hj';
    if (/যোগ/.test(e)) return 'yg';
    if (/জিমন/.test(e)) return 'gy';
    if (/বল/.test(e)) return 'fb';
    if (/আবৃত্তি/.test(e)) return 'rec';
    if (/অঙ্কন/.test(e)) return 'drw';
    return 'tr';
  }

  function judgeColsFor(c, s, e) {
    const ty = eventTypeOf(e);
    if (ty === 'lj') return { cols: ['১ম', '২য়', '৩য়', 'সর্বোচ্চ', 'চূড়ান্ত', 'স্থান'], note: 'প্রতি প্রতিযোগী ৩ সুযোগ (৮ জনের বেশি হলে সেরা ৮ আরও ৩ সুযোগ)' };
    if (ty === 'hj') {
      const b = (c === 'boys' ? (s === 'C' ? 1.15 : 1.10) : (s === 'C' ? 1.05 : 1.00));
      return { cols: [0, 1, 2, 3].map(i => (b + i * 0.05).toFixed(2) + 'm').concat(['সর্বোচ্চ', 'স্থান']), note: 'O = সফল, X = ব্যর্থ, - = বাদ' };
    }
    if (ty === 'yg') {
      const w = s === 'A' ? [20, 20, 15, 10, 10] : [30, 30, 20, 10, 10];
      return { cols: w.map((v, i) => `আসন ${i + 1} (${v}s)`).concat(['মোট/৫০', 'স্থান']), note: 'প্রতি আসনে ১০ নম্বর, মোট ৫০' };
    }
    if (ty === 'gy') return { cols: ['D-Score', 'E-Score', 'সময়', 'পেনাল্টি', 'চূড়ান্ত', 'স্থান'], note: 'চূড়ান্ত = D + E − পেনাল্টি (সর্বোচ্চ ২০) • সময় ৯০ সেকেন্ড' };
    if (ty === 'rec') return { cols: ['উচ্চারণ (১৫)', 'ছন্দ (১০)', 'ভাবপ্রকাশ (১০)', 'নির্ভুলতা (১০)', 'উপস্থাপনা (৫)', 'মোট (৫০)', 'স্থান'], note: 'মোট ৫০ নম্বর' };
    if (ty === 'drw') {
      return s === 'A'
        ? { cols: ['রঙের পছন্দ (১৫)', 'দাগের নির্ভুলতা (১৫)', 'মসৃণতা (১০)', 'পরিচ্ছন্নতা (১০)', 'মোট (৫০)', 'স্থান'], note: 'বিষয়: রং ভরো | মোট ৫০ নম্বর' }
        : { cols: ['বিষয়বস্তু (১৫)', 'অঙ্কন দক্ষতা (১৫)', 'রঙের ব্যবহার (১০)', 'পরিচ্ছন্নতা (১০)', 'মোট (৫০)', 'স্থান'], note: 'মোট ৫০ নম্বর' };
    }
    return { cols: ['লেন', 'হিট', 'সময়', 'স্থান'], note: '' };
  }


  function getEffectiveSheetCopies(cat, sec, evName, zone) {
    const base = Object.assign({ office: 0, calling: 0, starter: 0, judge: 0, final: 0 }, (SA.Rules && SA.Rules.getSheetCopies ? SA.Rules.getSheetCopies(zone) : {}));
    try {
      const ev = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || {};
      const map = (ev.config && ev.config.sheetCopiesByEvent) || {};
      const keyExact = `${cat}|${sec || ''}|${evName}`;
      const keyNoSec = `${cat}||${evName}`;
      const ov = map[keyExact] || map[keyNoSec];
      if (ov && typeof ov === 'object') {
        ['office', 'calling', 'starter', 'judge', 'final'].forEach(k => {
          if (ov[k] !== undefined && ov[k] !== null && ov[k] !== '') {
            const n = parseInt(ov[k], 10);
            if (!Number.isNaN(n)) base[k] = Math.max(0, n);
          }
        });
      }
    } catch (_e) {}
    return base;
  }

  function isIntraPrintMode() {
    try {
      if (SA.isIntraMode && SA.isIntraMode()) return true;
      const ev = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || {};
      const m = String(ev.mode || '').toLowerCase();
      return m === 'intra' || m.includes('intra') || m.includes('ইন্ট্রা');
    } catch (_e) { return false; }
  }

  function buildEventSheetsHtml() {
    const hd = effHeader();
    const aths = scopedAthletes().filter(a => a.chest);
    const allEv = SA.Rules.allEvents();
    const targets = ST.allEventsMode ? allEv : [allEv[ST.evIdx] || allEv[0]];
    if (!targets.length || !targets[0]) return null;

    const copyDefs = [
      { key: 'office',  label: 'অফিস কপি (Office Copy)',                cols: ['মন্তব্য'],                       showRank: false, sigMode: 'none' },
      { key: 'calling', label: 'কলিং কপি (Calling Room)',                cols: ['উপস্থিত (✓)', 'মন্তব্য'],        showRank: false, sigMode: 'none' },
      { key: 'starter', label: 'স্টার্টার জাজ কপি (Starter)',            cols: ['লেন / ক্রম', 'স্টার্ট মন্তব্য'], showRank: false, sigMode: 'none' },
      { key: 'judge',   label: 'ব্যক্তিগত বিচারক কপি (Judge Copy)',       cols: null,                             showRank: false, sigMode: 'single' },
      { key: 'final',   label: 'ফাইনাল জাজমেন্ট কপি (Final Judgment)',    cols: null,                             showRank: true,  sigMode: 'panel' }
    ];

    let pages = `<style>
      @page{size:A4 portrait;margin:4.5mm}
      .pg table{font-size:11px}
      .pg th{font-size:10.6px;font-weight:800;padding:2.6px 4px;text-align:center;background:#e2e8f0!important;color:#0f172a}
      .pg td{font-size:10.8px;line-height:1.15;padding:2.1px 4px;color:#0f172a}
      .tri-h{font-size:15.5px!important}
      .tri-s1{font-size:11.2px!important}
      .tri-s2{font-size:11.8px!important}
      .sg{margin-top:5.5mm!important}
      .sg div{font-size:11.4px!important;padding-top:2px!important}
    </style>`;
    let renderedCount = 0;

    targets.forEach(([c, s, e]) => {
      const zone = SA.Rules.zoneOf(c, e);
      const cpCounts = getEffectiveSheetCopies(c, s, e, zone);
      const list = aths.filter(a => a.cat === c && (a.sec || '') === s && (a.events || []).includes(e)).sort(cmpChest);
      const jMeta = judgeColsFor(c, s, e);
      const qrImg = ST.sheetQr ? `<img class="tri-qr" src="${SA.QR.toSvgDataUrl(SA.QR.makeEventPayload(c, s, e), 2)}" alt="QR">` : '<div style="width:13mm"></div>';
      const enTitle = SA.EVENTS.EN_MAP[e] ? ` (${SA.EVENTS.EN_MAP[e]})` : '';
      const isTr = eventTypeOf(e) === 'tr';

      copyDefs.forEach(cp => {
        const copiesN = Number(cpCounts[cp.key]) || 0;
        if (copiesN <= 0) return;

        for (let copyNo = 1; copyNo <= copiesN; copyNo++) {
          const ex = cp.cols
            ? cp.cols
            : (cp.key === 'judge' ? jMeta.cols.filter(col => col !== 'স্থান') : jMeta.cols);
          const note = (cp.key === 'final' || cp.key === 'judge') ? jMeta.note : '';
          const copyNumTag = copiesN > 1 ? ` — ${cp.key === 'judge' ? 'বিচারক ' + copyNo + '/' + copiesN : 'কপি ' + copyNo + '/' + copiesN}` : '';
          const maxPerPage = (ST.useHeats && isTr) ? ST.heatMax : (cp.showRank ? 16 : 18);
          const chunks = list.length > maxPerPage
            ? Array.from({ length: Math.ceil(list.length / maxPerPage) }, (_, idx) => list.slice(idx * maxPerPage, (idx + 1) * maxPerPage))
            : [list];

          chunks.forEach((chunk, hIdx) => {
            renderedCount++;
            const isHeat = ST.useHeats && isTr && chunks.length > 1;
            const pageTag = isHeat ? ` • হিট ${hIdx + 1}` : (chunks.length > 1 ? ` • পৃষ্ঠা ${hIdx + 1}/${chunks.length}` : '');
            const startNo = hIdx * maxPerPage;
            const isLastChunk = hIdx === chunks.length - 1;
            const rows = chunk.length ? chunk.map((a, i) => {
              const u = SA.Auth.getUnit(a.unit_id);
              const sch = isIntraPrintMode() ? '' : ((a.origin && a.origin.school) || (u && u.name) || '');
              const unitTag = (u && u.name !== sch) ? `${SA.esc(u.name)}<br>` : '';
              return `<tr>
                <td style="text-align:center">${startNo + i + 1}</td>
                <td>${unitTag}<b>${SA.esc(sch)}</b></td>
                <td><b>${SA.esc(a.name)}</b>${a.name_bn ? '<br>(' + SA.esc(a.name_bn) + ')' : ''}</td>
                <td style="text-align:center">${SA.esc(a.cls || '—')}</td>
                <td style="text-align:center;font-weight:800">${SA.esc(a.chest)}</td>
                ${ex.map(() => '<td></td>').join('')}
              </tr>`;
            }).join('') : `<tr><td colspan="${5 + ex.length}" style="text-align:center;padding:8mm">এই ইভেন্টে এখনো চেস্ট নম্বরযুক্ত কোনো প্রতিযোগী নেই</td></tr>`;

            const secMeta = SA.Rules.secMetaText(c, s, false);
            pages += `
              <div class="pg">
                ${renderTricolorLetterhead({
                  title: SA.esc(hd.h),
                  sub1: `${SA.esc(hd.unitName)} • ${SA.esc(SA.Rules.catLabel(c))}${s ? ' ' + SA.esc(SA.Rules.secLabel(c, s)) : ''}${secMeta ? ' (' + SA.esc(secMeta) + ')' : ''}${pageTag}${hd.d ? ' • ' + SA.esc(hd.d) : ''}`,
                  sub2: `${SA.esc(e)}${SA.esc(enTitle)} — ${cp.label}${copyNumTag}`,
                  rightHtml: qrImg,
                  compact: hIdx > 0 || (cp.showRank && chunk.length >= 15)
                })}
                ${note ? `<div style="font-size:10px;margin-bottom:4px;text-align:center">★ ${SA.esc(note)}</div>` : ''}
                <table>
                  <thead><tr><th style="width:4%">ক্রম</th><th style="width:21%">ইউনিট ও বিদ্যালয়</th><th style="width:23%">প্রতিযোগীর নাম</th><th style="width:6%;text-align:center">শ্রেণি</th><th style="width:7%;text-align:center">চেস্ট</th>${ex.map(x => `<th>${SA.esc(x)}</th>`).join('')}</tr></thead>
                  <tbody>${rows}</tbody>
                </table>
                ${cp.showRank && (isHeat || isLastChunk) ? `
                  <table style="margin-top:3.5mm">
                    <thead><tr><th style="width:12%">স্থান</th><th style="width:32%">বিজয়ীর নাম</th><th style="width:10%">চেস্ট</th><th style="width:30%">ইউনিট ও বিদ্যালয়</th><th style="width:16%">মান / সময়</th></tr></thead>
                    <tbody>${['প্রথম', 'দ্বিতীয়', 'তৃতীয়', 'চতুর্থ'].map(p => `<tr><td><b>${p}</b></td><td></td><td></td><td></td><td></td></tr>`).join('')}</tbody>
                  </table>
                  <div class="sg"><div>১ম বিচারক</div><div>২য় বিচারক</div><div>প্রধান বিচারক</div></div>` : ''}
                ${cp.sigMode === 'single' && (isHeat || isLastChunk) ? `
                  <div class="sg"><div>বিচারকের নাম ও স্বাক্ষর${copiesN > 1 ? ' (বিচারক ' + copyNo + ')' : ''}</div><div>তারিখ</div></div>` : ''}
              </div>`;
          });
        }
      });
    });
    return renderedCount ? pages : null;
  }

  /* ---------- ৪খ. মাস্টার শিডিউল সিঙ্কড QR কন্ট্রোল কার্ড (১, ২, ৩... ক্রম অনুযায়ী A4-এ ৪টি বা ৬টি) ---------- */
  function buildZoneQrCardsHtml(zoneFilter, perPage) {
    const hd = effHeader();
    const tl = SA.Rules.getScheduleTimeline(false).filter(x => x.kind === 'event');
    const pp = Number(perPage) === 6 ? 6 : 4;
    const cardH = pp === 4 ? '123mm' : '81mm';
    const qrSz  = pp === 4 ? '54mm'  : '37mm';
    const gap   = pp === 4 ? '9mm'   : '6mm';

    let html = `<style>
      @page{size:A4 portrait;margin:6mm}
      .zq-grid{display:grid;grid-template-columns:1fr 1fr;gap:${gap};margin-top:3mm}
      .zq-card{height:${cardH};border:2px solid #0f172a;border-radius:3.5mm;background:#ffffff;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;box-sizing:border-box;page-break-inside:avoid}
      .zq-top{padding:2.2mm 3mm;color:#ffffff;display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:${pp === 4 ? '12.5px' : '11px'}}
      .zq-title{padding:2mm 3mm 0;text-align:center;line-height:1.2}
      .zq-cat{font-size:${pp === 4 ? '13px' : '11px'};font-weight:700;color:#334155}
      .zq-ev{font-size:${pp === 4 ? '19px' : '15px'};font-weight:900;color:#0f172a;margin-top:1px}
      .zq-mid{flex:1;display:flex;align-items:center;justify-content:center;padding:${pp === 4 ? '4mm' : '2.5mm'};background:#ffffff}
      .zq-qr{width:${qrSz};height:${qrSz};display:block;border:1px solid #e2e8f0;padding:1.8mm;background:#ffffff;border-radius:2mm}
      .zq-foot{border-top:1.2px dashed #94a3b8;padding:2mm 3mm;display:flex;justify-content:space-around;font-size:${pp === 4 ? '11.5px' : '10px'};font-weight:700;color:#1e293b;background:#f8fafc}
    </style>`;

    let totalCards = 0;
    const renderPagesForItems = (items, hdrSub) => {
      const totalPages = Math.ceil(items.length / pp);
      for (let p = 0; p < totalPages; p++) {
        const slice = items.slice(p * pp, (p + 1) * pp);
        totalCards += slice.length;
        html += `
          <div class="pg">
            ${renderTricolorLetterhead({
              title: SA.esc(hd.h),
              sub1: `${hdrSub} (পৃষ্ঠা ${p + 1} / ${totalPages})`,
              sub2: 'মাস্টার শিডিউল ক্রম অনুযায়ী পরপর QR কার্ড — এক স্ক্যানে কলিং ও মাঠ পরিচালনা',
              rightHtml: '<div style="width:12mm"></div>',
              compact: true
            })}
            <div class="zq-grid">
              ${slice.map(it => {
                const z = SA.Rules.zoneObj(it.zone || SA.Rules.zoneOf(it.cat, it.ev));
                const qrSrc = SA.QR.toSvgDataUrl(SA.QR.makeEventPayload(it.cat, it.sec, it.ev), 3);
                const meta = SA.Rules.secMetaText(it.cat, it.sec, false);
                return `
                  <div class="zq-card">
                    <div class="zq-top" style="background:${z.color}">
                      <span>#${String(it.seqNo).padStart(2, '0')} • ${SA.esc(it.displayTime)}</span>
                      <span>${SA.esc(z.label)}</span>
                    </div>
                    <div class="zq-title">
                      <div class="zq-cat">${SA.esc(SA.Rules.catLabel(it.cat))}${it.sec ? ' • ' + SA.esc(SA.Rules.secLabel(it.cat, it.sec)) : ''}${meta ? ' (' + SA.esc(meta) + ')' : ''}</div>
                      <div class="zq-ev">${SA.esc(it.ev)}</div>
                    </div>
                    <div class="zq-mid">
                      <img class="zq-qr" src="${qrSrc}" alt="Event QR">
                    </div>
                    <div class="zq-foot">
                      <span>☐ কলিং</span>
                      <span>☐ চলছে</span>
                      <span>☐ শেষ</span>
                    </div>
                  </div>`;
              }).join('')}
            </div>
          </div>`;
      }
    };

    if (!zoneFilter || zoneFilter === 'master') {
      if (tl.length) renderPagesForItems(tl, '📅 মাস্টার শিডিউল ক্রম (১, ২, ৩...) — সম্পূর্ণ QR কন্ট্রোল তালিকা');
    } else {
      const zones = (SA.EVENTS.ZONES || []).filter(z => zoneFilter === 'all' || z.id === zoneFilter);
      zones.forEach(z => {
        const zItems = tl.filter(it => (it.zone || SA.Rules.zoneOf(it.cat, it.ev)) === z.id);
        if (zItems.length) renderPagesForItems(zItems, `${z.icon} ${SA.esc(z.label)} — মাস্টার শিডিউল ক্রমে QR কার্ড`);
      });
    }
    return totalCards ? html : null;
  }

  /* ---------- ৫. সাংস্কৃতিক ব্লাইন্ড জাজিং (অসীম কোড + অতিরিক্ত সারি + মাল্টি-পেজ A4 ও তেরঙা লেটারহেড) ---------- */
  function blindCodeAt(sec, idx) {
    const pool = sec === 'A'
      ? ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']
      : ['M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];
    if (idx < pool.length) return pool[idx];
    return `${sec}${idx - pool.length + 1}`;
  }

  function getBlindAthletes(sec, evName, includeExtra) {
    const list = scopedAthletes()
      .filter(a => a.cat === 'cult' && a.sec === sec && (a.events || []).includes(evName))
      .sort(cmpChest);
    const used = new Set();
    const out = list.map((a, idx) => {
      let code = a.blind_code || blindCodeAt(sec, idx);
      let k = idx;
      while (used.has(code)) code = blindCodeAt(sec, ++k);
      used.add(code);
      return { athlete: a, code, isExtra: false };
    });
    const extraCnt = includeExtra ? Math.max(0, parseInt(ST.blindExtraRows, 10) || 0) : 0;
    const minIfEmpty = (includeExtra && !out.length) ? 6 : 0;
    const addN = extraCnt || minIfEmpty;
    let cursor = out.length;
    for (let i = 0; i < addN; i++) {
      let code = blindCodeAt(sec, cursor++);
      while (used.has(code)) code = blindCodeAt(sec, cursor++);
      used.add(code);
      out.push({
        athlete: { id: `extra_${sec}_${code}`, name: '', name_bn: '', chest: '', cat: 'cult', sec, events: [evName], blind_code: code },
        code,
        isExtra: true
      });
    }
    return out;
  }

  function buildBlindQrSheetHtml(sec, evName) {
    const items = getBlindAthletes(sec, evName, true);
    if (!items.length) return null;
    const deptLabel = `সাংস্কৃতিক ${SA.Rules.secLabel('cult', sec, false)}`;
    const evTitle = `Cultural Group-${sec} (${SA.EVENTS.EN_MAP[evName] || evName})`;
    const totalPages = Math.ceil(items.length / 6);
    let html = `<style>
      @page{size:A4 portrait;margin:7mm}
      .bgrid{display:grid;grid-template-columns:1fr 1fr;gap:5mm}
      .bcard{border:2px dashed #1e3a8a;border-radius:10px;padding:3.5mm 3mm 3mm;text-align:center;background:#fff;page-break-inside:avoid}
      .bqr{width:46mm;height:46mm;display:block;margin:0 auto}
      .bdept{margin-top:2mm;font-size:15.5px;font-weight:800;color:#000}
      .bevt{margin-top:.5mm;font-size:14px;font-weight:700;color:#1e3a8a}
      .bcode{margin-top:1.8mm;display:inline-block;background:#fef3c7;border:1.8px solid #d97706;color:#0f172a;font-size:15px;font-weight:900;padding:.8mm 5mm;border-radius:6px}
      .bpg{text-align:right;font-size:9.5px;color:#475569;margin-bottom:3px;font-weight:700}
    </style>`;

    for (let i = 0; i < items.length; i += 6) {
      const slice = items.slice(i, i + 6);
      const pgNo = Math.floor(i / 6) + 1;
      html += `<div class="pg">${totalPages > 1 ? `<div class="bpg">${deptLabel} • ${SA.esc(evName)} — ব্লাইন্ড QR স্টিকার (পৃষ্ঠা ${pgNo} / ${totalPages})</div>` : ''}<div class="bgrid">${slice.map(({ athlete, code }) => {
        const qrSrc = SA.QR.toPngDataUrl(SA.QR.makeBlindPayload(athlete, evTitle), 360, 4);
        return `
          <div class="bcard">
            <img class="bqr" src="${qrSrc}" alt="QR">
            <div class="bdept">${deptLabel}</div>
            <div class="bevt">${SA.esc(evName)}</div>
            <div class="bcode">কোড: ${SA.esc(code)}</div>
          </div>`;
      }).join('')}</div></div>`;
    }
    return html;
  }

  /* ব্লাইন্ড জাজমেন্ট শিট: ডায়নামিক সারি + স্বয়ংক্রিয় মাল্টি-পেজ A4 + ভারতীয় তেরঙা লেটারহেড */
  function buildBlindJudgeSheetHtml(sec, evName, includeRankBox) {
    const items = getBlindAthletes(sec, evName, true);
    if (!items.length) return null;
    const hd = effHeader();
    const jMeta = judgeColsFor('cult', sec, evName);
    const cols = includeRankBox ? jMeta.cols : jMeta.cols.filter(c => c !== 'স্থান');
    const copyTitle = includeRankBox ? 'ফাইনাল জাজমেন্ট কপি (গড় ও স্থান)' : 'ব্যক্তিগত বিচারক মূল্যায়ন কপি (গোপন কোড)';
    const qrImg = `<img class="tri-qr" src="${SA.QR.toSvgDataUrl(SA.QR.makeEventPayload('cult', sec, evName), 2)}" alt="QR">`;

    // যতজন প্রতিযোগী হবে স্বয়ংক্রিয়ভাবে পাতা ভাগ হয়ে যাবে (কোনো সারি কাটবে না)
    const perPage = includeRankBox ? 10 : 14;
    const totalPages = Math.max(1, Math.ceil(items.length / perPage));
    let html = `<style>@page{size:A4 portrait;margin:7mm}</style>`;

    const cultCp = SA.Rules.getSheetCopies('cult');
    const copiesN = Math.max(1, Number(includeRankBox ? cultCp.final : cultCp.judge) || 1);
    for (let copyNo = 1; copyNo <= copiesN; copyNo++) {
      const cpTag = copiesN > 1 ? ` — ${includeRankBox ? 'কপি' : 'বিচারক'} ${copyNo}/${copiesN}` : '';
      for (let p = 0; p < totalPages; p++) {
      const slice = items.slice(p * perPage, (p + 1) * perPage);
      const startIdx = p * perPage;
      const isLast = p === totalPages - 1;
      html += `
        <div class="pg">
          ${renderTricolorLetterhead({
            title: SA.esc(hd.h),
            sub1: `${SA.esc(hd.unitName)} • ${SA.esc(SA.Rules.catLabel('cult'))} ${SA.esc(SA.Rules.secLabel('cult', sec))}${(() => { const m = SA.Rules.secMetaText('cult', sec, false); return m ? ' (' + SA.esc(m) + ')' : ''; })()}${totalPages > 1 ? ` • পৃষ্ঠা ${p + 1} / ${totalPages}` : ''}`,
            sub2: `${SA.esc(evName)} — ${copyTitle}${cpTag}`,
            rightHtml: qrImg,
            compact: p > 0
          })}
          ${jMeta.note ? `<div style="font-size:10.5px;text-align:center;margin-bottom:5px">★ ${SA.esc(jMeta.note)} (নাম ও চেস্ট গোপন — কেবল বাইরের কোড দেখে নম্বর বসান)</div>` : ''}
          <table>
            <thead>
              <tr>
                <th style="width:7%;text-align:center">ক্রম</th>
                <th style="width:16%;text-align:center">গোপন কোড</th>
                ${cols.map(c => `<th style="text-align:center">${SA.esc(c)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${slice.map((it, idx) => `
                <tr style="height:11mm">
                  <td style="text-align:center">${startIdx + idx + 1}</td>
                  <td style="text-align:center;font-weight:900;font-size:15px;background:#fef3c7">কোড: ${SA.esc(it.code)}</td>
                  ${cols.map(() => '<td></td>').join('')}
                </tr>`).join('')}
            </tbody>
          </table>
          ${isLast && includeRankBox ? `
            <table style="margin-top:7mm">
              <thead><tr><th style="width:15%">স্থান</th><th style="width:20%">গোপন কোড</th><th style="width:20%">গড় নম্বর (৫০)</th><th style="width:45%">মন্তব্য / স্ক্যান পরবর্তীতে চেস্ট নং</th></tr></thead>
              <tbody>${['প্রথম', 'দ্বিতীয়', 'তৃতীয়', 'চতুর্থ'].map(pos => `<tr style="height:8.5mm"><td><b>${pos}</b></td><td></td><td></td><td></td></tr>`).join('')}</tbody>
            </table>
            <div class="sg"><div>১ম বিচারক</div><div>২য় বিচারক</div><div>প্রধান বিচারক</div></div>` : ''}
          ${isLast && !includeRankBox ? `<div class="sg"><div>বিচারকের নাম ও স্বাক্ষর${copiesN > 1 ? ' (বিচারক ' + copyNo + ')' : ''}</div><div>তারিখ</div></div>` : ''}
        </div>`;
    }
    }
    return html;
  }

  /* সিঙ্গেল ব্লাইন্ড QR স্টিকার PNG ডাউনলোড */
  function downloadSingleBlindPng(sec, evName, athleteId) {
    const items = getBlindAthletes(sec, evName, true);
    const found = items.find(x => String(x.athlete.id) === String(athleteId));
    if (!found) return;
    const evTitle = `Cultural Group-${sec} (${SA.EVENTS.EN_MAP[evName] || evName})`;
    const qrImg = new Image();
    qrImg.onload = () => {
      const cvs = document.createElement('canvas');
      cvs.width = 520; cvs.height = 660;
      const ctx = cvs.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 520, 660);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 6;
      ctx.strokeRect(18, 18, 484, 624);
      ctx.drawImage(qrImg, 70, 42, 380, 380);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 30px "Hind Siliguri", sans-serif';
      ctx.fillText(`সাংস্কৃতিক ${SA.Rules.secLabel('cult', sec, false)}`, 260, 470);
      ctx.fillStyle = '#1e3a8a';
      ctx.font = 'bold 26px "Hind Siliguri", sans-serif';
      ctx.fillText(evName, 260, 512);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(150, 536, 220, 64);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 4;
      ctx.strokeRect(150, 536, 220, 64);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 30px "Hind Siliguri", sans-serif';
      ctx.fillText(`কোড: ${found.code}`, 260, 579);

      const a = document.createElement('a');
      a.href = cvs.toDataURL('image/png');
      a.download = `QR_Cult_${sec}_Blind_${found.code}.png`;
      a.click();
    };
    qrImg.src = SA.QR.toPngDataUrl(SA.QR.makeBlindPayload(found.athlete, evTitle), 380, 4);
  }

  /* ---------- ৬. জিমন্যাস্টিক্স ছবিসহ স্কোরিং গাইড ও ৪-জাজ শিট (ডায়নামিক সারি + স্বয়ংক্রিয় মাল্টি-পেজ A4 + তেরঙা লেটারহেড) ---------- */
  function buildGymSheetHtml(cat, sec) {
    const hd = effHeader();
    const elems = GYM_ELEMENTS[cat] || GYM_ELEMENTS.boys;
    const list = scopedAthletes()
      .filter(a => a.cat === cat && a.sec === sec && (a.events || []).some(e => /জিমন/.test(e)))
      .sort(cmpChest);

    const extraN = Math.max(0, parseInt(ST.gymExtraRows, 10) || 0);
    const blankRow = () => ({ name: '', name_bn: '', chest: '' });
    let allRows = list.slice();
    if (!allRows.length) {
      allRows = Array.from({ length: 6 + extraN }, blankRow);
    } else {
      for (let i = 0; i < extraN; i++) allRows.push(blankRow());
      while (allRows.length < 6) allRows.push(blankRow());
    }

    const catBn = cat === 'girls' ? 'বালিকা' : 'বালক';
    const catEn = cat === 'girls' ? 'GIRLS' : 'BOYS';
    const secBn = sec ? (SA.Rules.secLabel('cult', sec, false) || sec) : 'ওপেন';
    const qrSrc = SA.QR.toSvgDataUrl(SA.QR.makeEventPayload(cat, sec, 'জিমন্যাস্টিক্স'), 2);

    // পৃষ্ঠা ১-এ ৬ জন প্রতিযোগী (+ গাইড), ৬ জনের বেশি হলে অতিরিক্ত পাতায় প্রতি পাতায় ১৬ জন করে!
    const page1Rows = allRows.slice(0, 6);
    const restRows = allRows.slice(6);
    const extraPages = [];
    for (let i = 0; i < restRows.length; i += 16) {
      extraPages.push(restRows.slice(i, i + 16));
    }
    const totalPages = 1 + extraPages.length;

    const scoreThead = `
      <thead>
        <tr>
          <th rowspan="2" style="width:4%">#</th>
          <th rowspan="2" style="width:19%">প্রতিযোগীর নাম</th>
          <th rowspan="2" style="width:7%">চেস্ট</th>
          <th colspan="3">১ম বিচারক</th>
          <th colspan="3">২য় বিচারক</th>
          <th colspan="3">৩য় বিচারক</th>
          <th colspan="3">প্রধান বিচারক</th>
          <th rowspan="2" style="width:7%">গড়</th>
          <th rowspan="2" style="width:5%">স্থান</th>
        </tr>
        <tr>
          <th>D</th><th>E</th><th>মোট</th>
          <th>D</th><th>E</th><th>মোট</th>
          <th>D</th><th>E</th><th>মোট</th>
          <th>D</th><th>E</th><th>মোট</th>
        </tr>
      </thead>`;

    const renderGymRows = (rows, offset) => rows.map((a, i) => `
      <tr>
        <td style="text-align:center">${offset + i + 1}</td>
        <td><b>${SA.esc(a.name)}</b>${a.name_bn ? '<br><span style="font-size:8px">' + SA.esc(a.name_bn) + '</span>' : ''}</td>
        <td style="text-align:center;font-weight:800">${SA.esc(a.chest)}</td>
        ${Array(14).fill('<td></td>').join('')}
      </tr>`).join('');

    let html = `<style>
      @page{size:A4 portrait;margin:5mm}
      .gym-bar{background:#fed7aa;color:#7c2d12;font-weight:800;font-size:9.8px;text-align:center;padding:2px 4px;border:1px solid #ea580c;margin-bottom:3px}
      .gym-tbl{width:100%;border-collapse:collapse;font-size:8.8px;margin-bottom:4px}
      .gym-tbl th{background:#ffedd5!important;color:#7c2d12!important;border:1px solid #c2410c;padding:2px 3px;text-align:center}
      .gym-tbl td{border:1px solid #fdba74;padding:1.4px 3px;background:#fff!important;color:#1c1917}
      .gym-fig{height:8.8mm;width:auto;max-width:44mm;object-fit:contain;display:block;margin:0 auto}
      .gym-rules{display:grid;grid-template-columns:1.1fr 1fr 1.2fr;gap:4px;margin-bottom:4px;font-size:8.1px}
      .gym-box{border:1px solid #ea580c;border-radius:4px;overflow:hidden;background:#fff}
      .gym-box .bh{background:#fed7aa;color:#7c2d12;font-weight:800;padding:2px 4px;text-align:center}
      .gym-box .bb{padding:2.5px 5px;line-height:1.22}
      .gym-score th{background:#ffedd5!important;color:#7c2d12!important;border:1px solid #c2410c;font-size:8.8px;padding:2px;text-align:center}
      .gym-score td{border:1px solid #c2410c;height:7.3mm;font-size:9.5px;padding:2px 3px;background:#fff!important}
      .gym-cont td{height:10.5mm}
    </style>
    <div class="pg">
      ${renderTricolorLetterhead({
        title: SA.esc(hd.h),
        sub1: `GYMNASTICS SCORING GUIDE &amp; 4-JUDGE SHEET — ${catEn} (${catBn} ${secBn} বিভাগ)${totalPages > 1 ? ` • পৃষ্ঠা ১ / ${totalPages}` : ''}`,
        sub2: `মোট প্রতিযোগী: ${list.length} জন • Max: 20.00 (D 10 + E 10) • Time: 90s`,
        rightHtml: `<img class="tri-qr" src="${qrSrc}" alt="QR">`,
        compact: true
      })}

      <div class="gym-bar">COMPULSORY FLOOR ROUTINE — 9 ELEMENTS (D VALUE = 7.80) • A=0.20, B=0.40, C=0.60, D=0.80, E=1.00</div>
      <table class="gym-tbl">
        <thead><tr><th style="width:4%">#</th><th style="width:46%">Element / এলিমেন্ট</th><th style="width:9%">Code</th><th style="width:6%">Pts</th><th style="width:35%">Figure / ছবি</th></tr></thead>
        <tbody>
          ${elems.map(([no, en, bn, cd, pts, img]) => `
            <tr>
              <td style="text-align:center;font-weight:700">${no}</td>
              <td><b>${en}</b><br><span style="color:#57534e">${bn}</span></td>
              <td style="text-align:center;font-weight:700">${cd}</td>
              <td style="text-align:center;font-weight:800;color:#9a3412">${pts}</td>
              <td><img class="gym-fig" src="${absUrl(img)}" alt=""></td>
            </tr>`).join('')}
        </tbody>
      </table>

      <div class="gym-rules">
        <div class="gym-box">
          <div class="bh">REQUIRED (EGR/CR) = 2.00 + BONUS 0.20</div>
          <div class="bb">
            I. ${cat === 'girls' ? 'Two different leap jumps' : 'Static element'} (0.50)<br>
            II. Forward acrobatic element (0.50)<br>
            III. Backward acrobatic element (0.50)<br>
            IV. Dismount (Forward/Backward Tuck Salto) (0.50)<br>
            <b>Bonus (0.10–0.20):</b> ${cat === 'girls' ? 'Flexibility & choreography' : 'Salto height & fixed landing'}
          </div>
        </div>
        <div class="gym-box">
          <div class="bh">E-SCORE BASE &amp; DEDUCTIONS</div>
          <div class="bb">
            7+ elem: <b>10.00</b> | 6: <b>9.00</b> | 5: <b>8.00</b> | 4: <b>6.00</b> | 3: <b>4.00</b> | 1-2: <b>2.00</b><br>
            <b>ত্রুটি কর্তন:</b> ছোট 0.10 • মাঝারি 0.30 • বড় 0.50 • পতন 1.00
          </div>
        </div>
        <div class="gym-box">
          <div class="bh">সময় ও বিচারক নিয়মাবলী</div>
          <div class="bb">
            ফ্লোর: 12m×12m • সময়: 90s (70s সতর্ক বেল)<br>
            তালিকার ৯টি এলিমেন্টই গণ্য; পয়েন্ট: ১ম ৫, ২য় ৩, ৩য় ১<br>
            <b>চূড়ান্ত = (১ম+২য়+৩য়+প্রধান বিচারকের গড়)</b>
          </div>
        </div>
      </div>

      <div class="gym-bar">প্রতিযোগী মূল্যায়ন ছক — ৪ জন বিচারক (ক্রম ১–${page1Rows.length}${totalPages > 1 ? `, পরবর্তী ক্রম পাতা ২-এ` : ''})</div>
      <table class="gym-score">
        ${scoreThead}
        <tbody>${renderGymRows(page1Rows, 0)}</tbody>
      </table>
      ${totalPages === 1 ? `<div class="sg" style="margin-top:5mm"><div>১ম বিচারক</div><div>২য় বিচারক</div><div>৩য় বিচারক</div><div>প্রধান বিচারক</div></div>` : ''}
    </div>`;

    extraPages.forEach((chunk, pIdx) => {
      const offset = 6 + pIdx * 16;
      const pageNum = pIdx + 2;
      const isLast = pageNum === totalPages;
      html += `
        <div class="pg">
          ${renderTricolorLetterhead({
            title: SA.esc(hd.h),
            sub1: `GYMNASTICS 4-JUDGE CONTINUATION SHEET — ${catEn} (${catBn} ${secBn} বিভাগ) • পৃষ্ঠা ${pageNum} / ${totalPages}`,
            sub2: `অতিরিক্ত প্রতিযোগী মূল্যায়ন ছক (ক্রম ${offset + 1}–${offset + chunk.length})`,
            rightHtml: `<img class="tri-qr" src="${qrSrc}" alt="QR">`,
            compact: true
          })}
          <table class="gym-score gym-cont">
            ${scoreThead}
            <tbody>${renderGymRows(chunk, offset)}</tbody>
          </table>
          ${isLast ? `<div class="sg" style="margin-top:8mm"><div>১ম বিচারক</div><div>২য় বিচারক</div><div>৩য় বিচারক</div><div>প্রধান বিচারক</div></div>` : ''}
        </div>`;
    });

    return html;
  }

  /* ---------- ৭. সার্টিফিকেট মডিউল (৫টি প্রিমিয়াম ডিজাইন, কাস্টম লোগো, ৪০ কালার প্রিসেট ও লাইভ পপ-আপ) ---------- */
  function getCertCfg() {
    const ev = SA.DB.getActiveEvent() || {};
    const me = SA.Auth.getCurrentUnit() || {};
    const cfg = (ev.config && ev.config.cert) || {};
    return Object.assign({
      orgName: '',
      orgSub: '',
      coOrg: '',
      eventBanner: 'ANNUAL SPORTS COMPETITION',
      eventYear: ev.event_year || '2026',
      titlePos: 'CERTIFICATE OF ACHIEVEMENT',
      titlePar: 'CERTIFICATE OF PARTICIPATION',
      venue: me.venue || '',
      date: me.event_date || '',
      extraPos: '',
      extraPar: '',
      logoMode: 'default', // 'default' | 'custom' | 'none'
      logoImg: '',
      logoShape: 'free',   // 'free' (অটো/অক্ষত) | 'circle' | 'shield' | 'square'
      logoBackdrop: 'none', // 'none' | 'white_halo' | 'dark_glow' | 'white_tint' | 'dark_tint'
      logoSize: 'md',      // 'sm' | 'md' | 'lg'
      logoCaption: '',
      sig1Name: '', sig1Title: '',
      sig2Name: '', sig2Title: '',
      sig3Name: '', sig3Title: '',
      sig1Img: '', sig2Img: '', sig3Img: ''
    }, cfg);
  }

  function resolveCertLogoUrl(cCfg, st) {
    if (cCfg.logoMode === 'none') return '';
    if (cCfg.logoMode === 'custom' && cCfg.logoImg) return cCfg.logoImg;
    const pid = st && st.presetId;
    const pr = pid && CERT_PRESET_MAP[pid];
    const rel = (pr && SA.Theme && SA.Theme.logoForGroup) ? SA.Theme.logoForGroup(pr.grp) : ((SA.Theme && SA.Theme.logoPath) ? SA.Theme.logoPath() : 'logo-na-royal-blue.png');
    return absUrl(rel);
  }

  function certSvgLaurel(col, flip) {
    return `<svg viewBox="0 0 42 74" style="width:100%;height:100%;display:block;${flip ? 'transform:scaleX(-1)' : ''}" xmlns="http://www.w3.org/2000/svg">
      <path d="M35 70 C16 58, 10 34, 24 6" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>
      <g fill="${col}">
        <ellipse cx="28" cy="60" rx="5.5" ry="2.4" transform="rotate(-35 28 60)"/>
        <ellipse cx="21" cy="51" rx="5.8" ry="2.5" transform="rotate(-22 21 51)"/>
        <ellipse cx="17" cy="40" rx="6" ry="2.5" transform="rotate(-8 17 40)"/>
        <ellipse cx="17" cy="29" rx="5.8" ry="2.4" transform="rotate(10 17 29)"/>
        <ellipse cx="20" cy="18" rx="5.4" ry="2.2" transform="rotate(25 20 18)"/>
        <ellipse cx="25" cy="9" rx="4.4" ry="2" transform="rotate(42 25 9)"/>
        <ellipse cx="18" cy="62" rx="5" ry="2.2" transform="rotate(18 18 62)"/>
        <ellipse cx="11" cy="52" rx="5.2" ry="2.3" transform="rotate(24 11 52)"/>
        <ellipse cx="8" cy="41" rx="5.4" ry="2.3" transform="rotate(34 8 41)"/>
        <ellipse cx="8" cy="30" rx="5.2" ry="2.2" transform="rotate(44 8 30)"/>
        <ellipse cx="11" cy="19" rx="4.8" ry="2" transform="rotate(52 11 19)"/>
      </g>
    </svg>`;
  }

  function certSvgOrnateCorner(col, rot) {
    return `<svg viewBox="0 0 64 64" style="width:100%;height:100%;display:block;transform:rotate(${rot}deg)" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 60 L4 18 C4 9 9 4 18 4 L60 4" fill="none" stroke="${col}" stroke-width="3.2"/>
      <path d="M12 56 L12 22 C12 15 15 12 22 12 L56 12" fill="none" stroke="${col}" stroke-width="1.6"/>
      <path d="M10 10 C18 6 24 16 16 22 C10 26 6 18 12 14" fill="${col}"/>
      <path d="M22 8 C28 18 36 16 40 8" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"/>
      <path d="M8 22 C18 28 16 36 8 40" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="19" cy="19" r="3" fill="${col}"/>
    </svg>`;
  }

  function certSvgRunners(pri, acc, mode) {
    if (mode === 'multi') {
      return `<svg viewBox="0 0 140 240" style="width:100%;height:100%;display:block" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="csmg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${pri}"/><stop offset="100%" stop-color="${shadeHex(pri, 38)}"/></linearGradient></defs>
        <path d="M0 40 Q48 22 92 48 Q44 38 0 60 Z" fill="${acc}" opacity=".35"/>
        <path d="M0 120 Q58 104 106 132 Q52 122 0 142 Z" fill="${pri}" opacity=".18"/>
        <g fill="url(#csmg)">
          <circle cx="80" cy="24" r="7.5"/>
          <path d="M74 33 L58 55 L42 50 L38 56 L58 64 L74 52 L84 68 L62 84 L68 90 L95 70 L84 48 L98 42 L106 32 L100 28 L92 36 L82 34 Z"/>
          <path d="M58 62 L32 82 L24 78 L20 84 L35 92 L64 70 Z"/>
          <circle cx="96" cy="100" r="6.5"/>
          <path d="M90 108 L76 118 L60 116 L58 122 L78 126 L94 118 L112 128 L126 122 L123 116 L111 120 L98 110 Z"/>
          <path d="M76 124 L62 146 L52 148 L54 154 L68 152 L84 128 Z"/>
          <rect x="44" y="122" width="3.5" height="34" fill="${pri}" opacity=".65"/>
          <rect x="40" y="122" width="14" height="3.5" fill="${pri}" opacity=".65"/>
          <circle cx="62" cy="166" r="7"/>
          <path d="M56 174 L44 192 L24 188 L22 194 L46 200 L60 188 L74 198 L94 184 L90 178 L74 188 L64 176 L86 168 L84 162 L62 170 Z"/>
          <path d="M48 196 L32 226 L38 230 L56 202 Z"/>
          <path d="M62 194 L78 228 L85 224 L68 190 Z"/>
        </g>
      </svg>`;
    }
    if (mode === 'triple') {
      return `<svg viewBox="0 0 150 135" style="width:100%;height:100%;display:block" xmlns="http://www.w3.org/2000/svg">
        <path d="M0 112 Q62 86 146 92 Q72 98 0 126 Z" fill="${pri}"/>
        <path d="M0 98 Q56 76 130 82 Q64 86 0 108 Z" fill="${acc}" opacity=".82"/>
        <g fill="${pri}">
          <circle cx="72" cy="24" r="8.5"/>
          <path d="M65 34 L46 58 L26 52 L22 59 L48 68 L66 56 L77 74 L52 94 L58 100 L88 76 L76 50 L92 43 L100 32 L93 27 L85 37 L74 35 Z"/>
          <path d="M48 66 L18 90 L10 86 L6 93 L22 100 L54 74 Z"/>
        </g>
        <g fill="${pri}" opacity=".78" transform="translate(56,28) scale(0.58)">
          <circle cx="72" cy="24" r="8.5"/>
          <path d="M65 34 L46 58 L26 52 L22 59 L48 68 L66 56 L77 74 L52 94 L58 100 L88 76 L76 50 L92 43 L100 32 L93 27 L85 37 L74 35 Z"/>
          <path d="M48 66 L18 90 L10 86 L6 93 L22 100 L54 74 Z"/>
        </g>
        <g fill="${pri}" opacity=".52" transform="translate(92,45) scale(0.38)">
          <circle cx="72" cy="24" r="8.5"/>
          <path d="M65 34 L46 58 L26 52 L22 59 L48 68 L66 56 L77 74 L52 94 L58 100 L88 76 L76 50 L92 43 L100 32 L93 27 L85 37 L74 35 Z"/>
          <path d="M48 66 L18 90 L10 86 L6 93 L22 100 L54 74 Z"/>
        </g>
      </svg>`;
    }
    return `<svg viewBox="0 0 155 150" style="width:100%;height:100%;display:block" xmlns="http://www.w3.org/2000/svg">
      <path d="M0 95 Q68 62 145 72 Q70 76 0 112 Z" fill="${pri}" opacity=".85"/>
      <path d="M0 115 Q74 88 150 96 Q74 100 0 132 Z" fill="${acc}" opacity=".88"/>
      <g fill="${pri}">
        <circle cx="84" cy="26" r="9.5"/>
        <path d="M76 37 L54 64 L32 56 L27 64 L56 75 L76 62 L89 82 L60 105 L67 112 L102 85 L88 55 L106 47 L116 34 L108 29 L98 40 L86 38 Z"/>
        <path d="M56 73 L22 100 L12 95 L8 103 L26 112 L63 82 Z"/>
      </g>
      <g fill="${acc}" opacity=".68" transform="translate(76,36) scale(0.52)">
        <circle cx="84" cy="26" r="9.5"/>
        <path d="M76 37 L54 64 L32 56 L27 64 L56 75 L76 62 L89 82 L60 105 L67 112 L102 85 L88 55 L106 47 L116 34 L108 29 L98 40 L86 38 Z"/>
        <path d="M56 73 L22 100 L12 95 L8 103 L26 112 L63 82 Z"/>
      </g>
    </svg>`;
  }

  function certSvgStadium(col) {
    return `<svg viewBox="0 0 180 95" style="width:100%;height:100%;display:block" xmlns="http://www.w3.org/2000/svg">
      <g fill="${col}" opacity=".16">
        <path d="M18 76 Q96 54 178 46 L178 52 Q98 60 18 82 Z"/>
        <path d="M26 86 Q102 64 178 57 L178 63 Q104 70 26 92 Z"/>
        <rect x="148" y="14" width="3" height="36"/>
        <rect x="136" y="10" width="26" height="12" rx="2"/>
        <path d="M52 74 L52 52 L70 57 L52 63 Z"/>
        <path d="M108 62 L108 42 L126 47 L108 53 Z"/>
        <circle cx="44" cy="79" r="4"/><circle cx="60" cy="77" r="4"/><circle cx="76" cy="74" r="4"/><circle cx="92" cy="71" r="4"/><circle cx="114" cy="67" r="4"/><circle cx="132" cy="64" r="4"/><circle cx="150" cy="61" r="4"/>
      </g>
    </svg>`;
  }

  function certLogoBadgeHtml(logoUrl, cCfg, st, defaultShape, isTwo) {
    if (!logoUrl) return '';
    const shape = (cCfg.logoShape && cCfg.logoShape !== 'auto') ? cCfg.logoShape : 'free';
    const bdMode = cCfg.logoBackdrop || 'none';
    const tyL = getCertTypo();
    const customMm = Number(tyL.logoSizeMm) || 0;
    const sizeMap = isTwo
      ? { sm: '15mm', md: '19mm', lg: '23mm' }
      : { sm: '21mm', md: '26mm', lg: '31mm' };
    const sz = customMm > 0
      ? (customMm * (isTwo ? 0.72 : 1)).toFixed(1) + 'mm'
      : (sizeMap[cCfg.logoSize || 'md'] || sizeMap.md);
    const cap = cCfg.logoCaption ? `<div class="ct-lgo-cap" style="background:${st.pri};color:#fff">${SA.esc(cCfg.logoCaption)}</div>` : '';
    const bdCss = {
      none: { bg: 'transparent', filter: 'drop-shadow(0 1.5px 3px rgba(0,0,0,.18))' },
      white_halo: { bg: 'radial-gradient(circle,rgba(255,255,255,.78) 0%,rgba(255,255,255,.32) 62%,transparent 76%)', filter: 'drop-shadow(0 0 4px rgba(255,255,255,.85))' },
      dark_glow: { bg: 'radial-gradient(circle,rgba(15,23,42,.48) 0%,rgba(15,23,42,.18) 62%,transparent 76%)', filter: 'drop-shadow(0 2px 5px rgba(0,0,0,.55))' },
      white_tint: { bg: 'rgba(255,255,255,.52)', filter: 'drop-shadow(0 1.5px 3px rgba(0,0,0,.2))' },
      dark_tint: { bg: 'rgba(15,23,42,.34)', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,.45))' }
    }[bdMode] || { bg: 'transparent', filter: 'drop-shadow(0 1.5px 3px rgba(0,0,0,.18))' };
    if (shape === 'free') {
      return `<div class="ct-lgo-wrap"><div style="width:${sz};height:${sz};display:flex;align-items:center;justify-content:center;margin:0 auto;border-radius:50%;background:${bdCss.bg}"><img src="${SA.esc(logoUrl)}" style="max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;display:block;filter:${bdCss.filter}" alt="Logo"></div>${cap}</div>`;
    }
    if (shape === 'shield') {
      return `<div class="ct-lgo-wrap">
        <div class="ct-lgo-shield" style="width:${sz};height:${sz};background:${bdMode === 'none' ? 'transparent' : bdCss.bg};border-color:${st.acc};box-shadow:0 0 0 .5mm ${st.pri},0 3px 8px rgba(0,0,0,.20)">
          <img src="${SA.esc(logoUrl)}" style="max-width:86%;max-height:86%;object-fit:contain;filter:${bdCss.filter}" alt="Logo">
        </div>${cap}
      </div>`;
    }
    const br = shape === 'square' ? '2.8mm' : '50%';
    return `<div class="ct-lgo-wrap">
      <div class="ct-lgo-circle" style="width:${sz};height:${sz};background:${bdMode === 'none' ? 'transparent' : bdCss.bg};border-radius:${br};border-color:${st.acc};box-shadow:0 0 0 .55mm ${st.pri},0 3px 8px rgba(0,0,0,.20);overflow:hidden">
        <img src="${SA.esc(logoUrl)}" style="max-width:86%;max-height:86%;object-fit:contain;filter:${bdCss.filter}" alt="Logo">
      </div>${cap}
    </div>`;
  }

  function certSignaturesHtml(cCfg, st, isTwo) {
    const slots = [
      { n: cCfg.sig1Name, t: cCfg.sig1Title, img: cCfg.sig1Img },
      { n: cCfg.sig2Name, t: cCfg.sig2Title, img: cCfg.sig2Img },
      { n: cCfg.sig3Name, t: cCfg.sig3Title, img: cCfg.sig3Img }
    ].filter(s => (s.n && s.n.trim()) || (s.t && s.t.trim()) || s.img);
    if (!slots.length) return '';
    return `<div class="ct-sigs">
      ${slots.map(s => `
        <div class="ct-sig">
          <div class="ct-sig-img-box">${s.img ? `<img src="${SA.esc(s.img)}" alt="">` : ''}</div>
          <div class="ct-sig-line" style="border-top-color:${st.ink}">
            ${s.n ? `<div class="ct-sig-name" style="color:${st.ink}">${SA.esc(s.n)}</div>` : ''}
            ${s.t ? `<div class="ct-sig-ttl">${SA.esc(s.t)}</div>` : ''}
          </div>
        </div>`).join('')}
    </div>`;
  }

  function certBodyEnglishHtml(x, cCfg, st, tpl, isTwo) {
    const isBn = ST.certLang === 'bn';
    const isPos = !!x.pos;
    const isBlank = !!x.isBlank;
    const ty = getCertTypo();
    const sc = isTwo ? 0.72 : 1;
    const nameFs = Math.round((Number(ty.nameSize) || 38) * sc);
    const bodyFs = Math.round((Number(ty.bodySize) || 15) * sc);
    const lh = Number(ty.lineHeight) || 1.48;
    const nameFontCss = `'${ty.nameFont || 'Great Vibes'}','Playfair Display','Hind Siliguri',serif`;
    const bodyFontCss = `'${ty.bodyFont || 'Lora'}','Hind Siliguri',serif`;
    const nameCol = ty.nameColor || st.ink;
    const bodyCol = ty.bodyColor || '#0f172a';
    const isScriptName = /Vibes|Brush|Pinyon|Sacramento/i.test(ty.nameFont || '');
    const offPos = ((Number(ty.offsetPosPill) || 0) * sc).toFixed(1);
    const offEv = ((Number(ty.offsetEvPill) || 0) * sc).toFixed(1);
    const posPillCss = certPillStyleCss(ty, st, 'pos', isTwo);
    const evPillCss = certPillStyleCss(ty, st, 'event', isTwo);
    const showLaurel = ty.evLaurel !== false;
    const nameExtraCss = ty.pillOnName
      ? `${certPillStyleCss(ty, st, 'name', isTwo)}padding:${(1.2 * sc).toFixed(1)}mm ${(6 * sc).toFixed(1)}mm;border-bottom-width:${(0.55 * sc).toFixed(2)}mm;`
      : `border-bottom-color:${st.acc};`;

    const evObj = SA.getCurEvent ? (SA.getCurEvent() || {}) : {};
    const gpFallback = x.gp || evObj.gp || '';
    const circleFallback = x.circle || evObj.circle || '';
    const unitSubFallback = (!gpFallback && !circleFallback && cCfg.orgSub) ? cCfg.orgSub : '';

    const showClass = ST.certShowClassRoll !== false && (isBlank || !!x.cls);
    const showDiv = ST.certShowDivision !== false && (isBlank || !!x.group);
    const showChest = ST.certShowChest !== false && (isBlank || !!x.chest);
    const extraTxt = isPos ? cCfg.extraPos : cCfg.extraPar;
    const evFull = isBlank ? '................................................' : (x.ev || '');
    const compName = `${cCfg.eventBanner || (isBn ? 'বার্ষিক ক্রীড়া প্রতিযোগিতা' : 'Annual Sports Competition')}${cCfg.eventYear ? ' – ' + cCfg.eventYear : ''}`;

    const unitParts = [];
    if (isBlank) {
      unitParts.push('<span class="ct-u" style="min-width:46mm">&nbsp;</span>');
    } else {
      if (x.school) unitParts.push(`<b>${SA.esc(x.school)}</b>`);
      if (gpFallback && (!x.school || !String(x.school).includes(gpFallback))) unitParts.push(SA.esc(gpFallback));
      else if (circleFallback && (!x.school || !String(x.school).includes(circleFallback))) unitParts.push(SA.esc(circleFallback));
      else if (!x.school && unitSubFallback) unitParts.push(SA.esc(unitSubFallback));
    }

    let posNice, crLine, posBadge, leadLine, evBox, certBy;

    if (isBn) {
      const posBnMap = { '1st': 'প্রথম স্থান', '2nd': 'দ্বিতীয় স্থান', '3rd': 'তৃতীয় স্থান', '4th': 'চতুর্থ স্থান' };
      posNice = isBlank ? '..................' : (posBnMap[x.pos] || (x.pos ? `${x.pos} স্থান` : ''));
      const crParts = [];
      if (showDiv) crParts.push(`বিভাগ: <span class="ct-u">${isBlank ? '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' : SA.esc(x.group)}</span>`);
      if (showClass) crParts.push(`শ্রেণি: <span class="ct-u">${isBlank ? '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' : SA.esc(x.cls)}</span>`);
      if (showChest) crParts.push(`চেস্ট নং: <span class="ct-u">${isBlank ? '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' : SA.esc(x.chest)}</span>`);
      const unitStr = unitParts.length ? `${unitParts.join(', ')}-এর` : '';
      crLine = [unitStr, crParts.join(' • ')].filter(Boolean).join(' ');

      posBadge = isPos
        ? `<div class="ct-pos-inline" style="color:${bodyCol};transform:translateY(${offPos}mm)">এবং <span class="ct-pos-pill" style="${posPillCss}">${posNice}</span> অধিকার করেছেন — ইভেন্ট:</div>`
        : `<div class="ct-pos-inline" style="color:${bodyCol};transform:translateY(${offPos}mm)"><b>${SA.esc(compName)}</b>-এ সক্রিয়ভাবে অংশগ্রহণ করেছেন — ইভেন্ট:</div>`;

      leadLine = isPos
        ? `<div class="ct-line" style="color:${bodyCol}">${crLine ? crLine + ' ' : ''}<b style="color:${st.pri}">${SA.esc(compName)}</b>-এ অংশগ্রহণ করে</div>`
        : (crLine ? `<div class="ct-line" style="color:${bodyCol}">${crLine}</div>` : '');

      evBox = `<div class="ct-ev-row" style="transform:translateY(${offEv}mm)">${showLaurel ? `<span class="ct-mini-l">${certSvgLaurel(st.acc, false)}</span>` : ''}<div class="ct-ev-pill" style="${evPillCss}">${isBlank ? evFull : SA.esc(evFull)}</div>${showLaurel ? `<span class="ct-mini-l">${certSvgLaurel(st.acc, true)}</span>` : ''}</div>`;

      certBy = `<div class="ct-certify" style="color:${bodyCol}"><span class="ct-hr" style="background:${st.acc}"></span><span>এই মর্মে শংসাপত্র প্রদান করা হচ্ছে যে</span><span class="ct-hr" style="background:${st.acc}"></span></div>`;
    } else {
      const posWordMap = { '1st': 'First Position', '2nd': 'Second Position', '3rd': 'Third Position', '4th': 'Fourth Position' };
      posNice = isBlank ? '....................' : (posWordMap[x.pos] || (x.pos ? `${x.pos} Position` : ''));
      const crParts = [];
      if (showDiv) crParts.push(`Division <span class="ct-u">${isBlank ? '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' : SA.esc(x.group)}</span>`);
      if (showClass) crParts.push(`Class <span class="ct-u">${isBlank ? '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' : SA.esc(x.cls)}</span>`);
      if (showChest) crParts.push(`Chest No. <span class="ct-u">${isBlank ? '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' : SA.esc(x.chest)}</span>`);
      const unitStr = unitParts.length ? `of ${unitParts.join(', ')}` : '';
      crLine = [crParts.join(', '), unitStr].filter(Boolean).join(' ');

      posBadge = isPos
        ? (tpl === 'emerald_shield' || tpl === 'royal_silver'
            ? `<div class="ct-pos-row" style="transform:translateY(${offPos}mm)">${showLaurel ? `<span class="ct-mini-l">${certSvgLaurel(st.acc, false)}</span>` : ''}<div class="ct-pos-rib" style="${posPillCss}">${isBlank ? posNice : SA.esc(posNice.toUpperCase())}</div>${showLaurel ? `<span class="ct-mini-l">${certSvgLaurel(st.acc, true)}</span>` : ''}</div>`
            : `<div class="ct-pos-inline" style="color:${bodyCol};transform:translateY(${offPos}mm)">and secured <span class="ct-pos-pill" style="${posPillCss}">${isBlank ? posNice : SA.esc(posNice)}</span> in the event of</div>`)
        : `<div class="ct-pos-inline" style="color:${bodyCol};transform:translateY(${offPos}mm)">has actively participated in the <b>${SA.esc(compName)}</b> in the event of</div>`;

      leadLine = isPos
        ? `<div class="ct-line" style="color:${bodyCol}">${crLine ? crLine + ' ' : ''}has participated in the <b style="color:${st.pri}">${SA.esc(compName)}</b></div>`
        : (crLine ? `<div class="ct-line" style="color:${bodyCol}">${crLine}</div>` : '');

      evBox = `<div class="ct-ev-row" style="transform:translateY(${offEv}mm)">${showLaurel ? `<span class="ct-mini-l">${certSvgLaurel(st.acc, false)}</span>` : ''}<div class="ct-ev-pill" style="${evPillCss}">${isBlank ? evFull : SA.esc(evFull)}</div>${showLaurel ? `<span class="ct-mini-l">${certSvgLaurel(st.acc, true)}</span>` : ''}</div>`;

      certBy = tpl === 'royal_silver'
        ? `<div class="ct-certify-rib" style="background:linear-gradient(90deg,${st.dark},${st.pri},${st.dark});border-color:${st.acc}">This is to certify that</div>`
        : `<div class="ct-certify" style="color:${bodyCol}"><span class="ct-hr" style="background:${st.acc}"></span><span>This is to certify that</span><span class="ct-hr" style="background:${st.acc}"></span></div>`;
    }

    const coOrgHtml = cCfg.coOrg ? `<div class="ct-coorg" style="color:${st.dark}">${SA.esc(cCfg.coOrg)}</div>` : '';
    const orgSubVal = cCfg.orgSub || '';
    const venueDateInline = (cCfg.venue && !orgSubVal.includes(cCfg.venue))
      ? `<div class="ct-extra" style="color:${bodyCol}">${isBn ? 'স্থান:' : 'Held at'} <b>${SA.esc(cCfg.venue)}</b>${cCfg.date ? (isBn ? ' • তারিখ: ' : ' on ') + '<b>' + SA.esc(cCfg.date) + '</b>' : ''}</div>`
      : '';

    const nameDisp = isBlank ? '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' : SA.esc(x.name || (isBn ? 'প্রতিযোগীর নাম' : 'Participant Name'));
    const nameLen = String(x.name || '').length;
    const adjNameFs = (!isBlank && nameLen > 24) ? Math.max(16, Math.round(nameFs * (24 / nameLen))) : nameFs;

    return `
      <div style="font-family:${bodyFontCss};font-size:${bodyFs}px;line-height:${lh};color:${bodyCol}">
        <div style="transform:translateY(${(Number(ty.offsetName) || 0) * sc}mm)">
          ${certBy}
          <div class="ct-name" style="font-family:${nameFontCss};font-size:${adjNameFs}px;font-style:${isScriptName ? 'normal' : 'italic'};font-weight:${isScriptName ? '400' : '900'};color:${nameCol};${nameExtraCss}">${nameDisp}</div>
        </div>
        <div style="transform:translateY(${(Number(ty.offsetBody) || 0) * sc}mm)">
          ${leadLine}
          ${posBadge}
          ${evBox}
          ${coOrgHtml}
          ${venueDateInline}
          ${extraTxt ? `<div class="ct-extra" style="color:${bodyCol}">${SA.esc(extraTxt)}</div>` : ''}
        </div>
      </div>`;
  }

  function getCertCardCss(tpl, isTwo) {
    const h = isTwo ? '137mm' : '193mm';
    const sc = isTwo ? 0.72 : 1;
    const ty = getCertTypo();
    const headFontCss = `'${ty.headFont || 'Cinzel'}','Playfair Display','Hind Siliguri',serif`;
    const subFontCss = `'${ty.subFont || 'Lora'}','Plus Jakarta Sans','Hind Siliguri',sans-serif`;
    const nameFontCss = `'${ty.nameFont || 'Great Vibes'}','Playfair Display','Hind Siliguri',serif`;
    const bodyFontCss = `'${ty.bodyFont || 'Lora'}','Hind Siliguri',serif`;
    const headFs = Math.round((Number(ty.headSize) || 23) * sc);
    const subFs = Math.round((Number(ty.subSize) || 14) * sc);
    const nameFs = Math.round((Number(ty.nameSize) || 38) * sc);
    const bodyFs = Math.round((Number(ty.bodySize) || 15) * sc);
    const lh = Number(ty.lineHeight) || 1.48;
    const qrMm = ((Number(ty.qrSizeMm) || 22) * sc).toFixed(1);
    const isScriptName = /Vibes|Brush|Pinyon|Sacramento/i.test(ty.nameFont || '');

    return `
      .ct-card{position:relative;height:${h};width:100%;box-sizing:border-box;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;font-family:${bodyFontCss};color:#1e293b}
      .ct-bg-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}
      .ct-border-ov{position:absolute;pointer-events:none;z-index:5;box-sizing:border-box}
      .ct-corner{position:absolute;width:${(18*sc).toFixed(1)}mm;height:${(18*sc).toFixed(1)}mm;pointer-events:none;z-index:6}
      .ct-corner.tl{top:${(3.2*sc).toFixed(1)}mm;left:${(3.2*sc).toFixed(1)}mm}
      .ct-corner.tr{top:${(3.2*sc).toFixed(1)}mm;right:${(3.2*sc).toFixed(1)}mm}
      .ct-corner.bl{bottom:${(3.2*sc).toFixed(1)}mm;left:${(3.2*sc).toFixed(1)}mm}
      .ct-corner.br{bottom:${(3.2*sc).toFixed(1)}mm;right:${(3.2*sc).toFixed(1)}mm}
      .ct-frame-in{position:relative;z-index:4;flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:${isTwo ? '4.5mm 6mm 4mm' : '8.5mm 11mm 7mm'};box-sizing:border-box}
      .ct-top-row{display:flex;align-items:flex-start;justify-content:space-between;gap:4mm}
      .ct-side-l{width:${isTwo ? '33mm' : '46mm'};flex-shrink:0;display:flex;flex-direction:column;align-items:center;position:relative;z-index:5}
      .ct-side-r{width:${isTwo ? '31mm' : '44mm'};flex-shrink:0;display:flex;flex-direction:column;align-items:center;position:relative;z-index:5}
      .ct-mid-col{flex:1;min-width:0;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:space-between;position:relative;z-index:5}
      .ct-org{font-family:${headFontCss};font-weight:900;font-size:${headFs}px;line-height:1.12;letter-spacing:.4px;text-transform:uppercase}
      .ct-sub{font-family:${subFontCss};font-size:${subFs}px;font-weight:700;color:#1e293b;margin-top:1mm;display:flex;align-items:center;justify-content:center;gap:2.5mm}
      .ct-sub-line{height:.4mm;width:${isTwo ? '10mm' : '16mm'};opacity:.7}
      .ct-ev-rib{margin:${isTwo ? '1.6mm' : '2.6mm'} auto ${isTwo ? '1mm' : '1.8mm'};padding:${isTwo ? '1.2mm 6mm' : '1.8mm 10mm'};border-radius:1.8mm;border:.55mm solid;font-family:${headFontCss};font-weight:900;font-size:${Math.round(subFs * 1.08)}px;letter-spacing:.7px;box-shadow:0 2.5px 6px rgba(0,0,0,.22);display:inline-block}
      .ct-yr-tag{margin:-1.2mm auto ${isTwo ? '1mm' : '1.6mm'};padding:.5mm 5mm;border-radius:0 0 2.5mm 2.5mm;font-family:${subFontCss};font-weight:800;font-size:${Math.round(subFs * 0.92)}px;letter-spacing:1.2px;box-shadow:0 2px 4px rgba(0,0,0,.15)}
      .ct-title-row{display:flex;align-items:center;justify-content:center;gap:2mm;margin:${isTwo ? '.8mm' : '1.5mm'} 0}
      .ct-title-l{width:${isTwo ? '6mm' : '9mm'};height:${isTwo ? '10mm' : '15mm'};flex-shrink:0}
      .ct-title-main{font-family:${headFontCss};font-weight:900;font-size:${Math.round(headFs * 0.96)}px;line-height:1.08;letter-spacing:.6px}
      .ct-title-sub{font-family:${subFontCss};font-weight:800;font-size:${Math.round(subFs * 1.1)}px;letter-spacing:1.1px}
      .ct-title-script{font-family:${headFontCss};font-style:italic;font-weight:900;font-size:${Math.round(headFs * 1.02)}px;line-height:1.1;letter-spacing:.5px}
      .ct-title-shield{padding:${isTwo ? '1.6mm 7mm' : '2.5mm 10mm'};border-radius:3.5mm;border:.75mm solid;box-shadow:0 3px 10px rgba(0,0,0,.25),inset 0 0 0 .35mm rgba(255,255,255,.35)}
      .ct-stars{font-size:${isTwo ? '9.5px' : '12.5px'};letter-spacing:2.5px;margin-top:.4mm}
      .ct-certify{display:flex;align-items:center;justify-content:center;gap:3mm;font-family:${bodyFontCss};font-style:italic;font-size:${bodyFs}px;font-weight:700;color:#1e293b;margin:${isTwo ? '1.2mm 0 .5mm' : '2mm 0 .8mm'}}
      .ct-hr{height:.45mm;width:${isTwo ? '12mm' : '20mm'};display:inline-block}
      .ct-certify-rib{display:inline-block;padding:${isTwo ? '.8mm 6mm' : '1.2mm 9mm'};border-radius:999px;border:.45mm solid;color:#ffffff;font-family:${bodyFontCss};font-style:italic;font-size:${bodyFs}px;font-weight:700;margin:${isTwo ? '1mm 0 .5mm' : '1.6mm 0 .8mm'}}
      .ct-name{font-family:${nameFontCss};font-style:${isScriptName ? 'normal' : 'italic'};font-size:${nameFs}px;font-weight:${isScriptName ? '400' : '900'};line-height:1.15;padding:0 5mm .6mm;border-bottom:.55mm solid;display:inline-block;max-width:96%;white-space:normal;overflow-wrap:anywhere;margin-bottom:${isTwo ? '1.2mm' : '2mm'}}
      .ct-line{font-family:${bodyFontCss};font-size:${bodyFs}px;font-weight:600;line-height:${lh};color:#0f172a}
      .ct-u{display:inline-block;min-width:10mm;padding:0 2mm;border-bottom:.45mm solid #475569;font-weight:800;font-style:italic}
      .ct-pos-inline{font-family:${bodyFontCss};font-size:${bodyFs}px;font-weight:600;line-height:${lh};margin:${isTwo ? '1mm' : '1.8mm'} 0;color:#0f172a}
      .ct-pos-pill{display:inline-block;padding:${isTwo ? '.6mm 4mm' : '1mm 6.5mm'};border-radius:1.8mm;border:.5mm solid;font-family:${headFontCss};font-weight:900;font-size:${Math.round(bodyFs * 1.06)}px;margin:0 1.5mm;box-shadow:0 2px 4px rgba(0,0,0,.15)}
      .ct-pos-row,.ct-ev-row{display:flex;align-items:center;justify-content:center;gap:1.8mm;margin:${isTwo ? '1mm' : '1.6mm'} 0}
      .ct-mini-l{width:${isTwo ? '4.8mm' : '6.8mm'};height:${isTwo ? '7.5mm' : '11mm'};flex-shrink:0}
      .ct-pos-rib{padding:${isTwo ? '1mm 6mm' : '1.4mm 10mm'};border-radius:1.8mm;border:.6mm solid;font-family:${headFontCss};font-weight:900;font-size:${Math.round(bodyFs * 1.12)}px;letter-spacing:1.2px;box-shadow:0 2.5px 6px rgba(0,0,0,.22)}
      .ct-ev-pill{padding:${isTwo ? '.8mm 5mm' : '1.2mm 8mm'};border-radius:2.2mm;border:.5mm solid;font-family:${subFontCss};font-weight:800;font-style:italic;font-size:${Math.round(bodyFs * 1.08)}px}
      .ct-coorg{font-family:${subFontCss};font-size:${Math.round(bodyFs * 0.92)}px;font-weight:800;margin-top:${isTwo ? '.8mm' : '1.4mm'}}
      .ct-extra{font-family:${bodyFontCss};font-size:${Math.round(bodyFs * 0.90)}px;font-weight:600;color:#1e293b;margin-top:${isTwo ? '.7mm' : '1.2mm'}}
      .ct-lgo-wrap{text-align:center}
      .ct-lgo-circle{background:transparent;border:.9mm solid;padding:1.2mm;display:flex;align-items:center;justify-content:center;box-sizing:border-box;margin:0 auto}
      .ct-lgo-circle img{width:100%;height:100%;object-fit:contain;display:block}
      .ct-lgo-shield{background:transparent;border:.9mm solid;border-radius:2.5mm 2.5mm 50% 50% / 2.5mm 2.5mm 38% 38%;padding:1.4mm;display:flex;align-items:center;justify-content:center;box-sizing:border-box;margin:0 auto}
      .ct-lgo-shield img{width:100%;height:100%;object-fit:contain;display:block}
      .ct-lgo-cap{margin-top:1mm;padding:.4mm 2.5mm;border-radius:999px;font-family:${subFontCss};font-size:${isTwo ? '6.8px' : '8.5px'};font-weight:800;letter-spacing:.3px;display:inline-block}
      .ct-qr-box{margin-top:0;text-align:center}
      .ct-qr-frame{background:#ffffff;border:.6mm solid;border-radius:2.5mm;padding:1.2mm;display:inline-block;box-shadow:0 2px 6px rgba(0,0,0,.14)}
      .ct-qr-frame img{width:${qrMm}mm;height:${qrMm}mm;display:block}
      .ct-qr-lbl{margin-top:1mm;padding:.6mm 2.8mm;border-radius:1.4mm;color:#ffffff;font-family:${subFontCss};font-size:${isTwo ? '7px' : '9px'};font-weight:800;display:inline-block}
      .ct-ath-ph{width:${isTwo ? '15mm' : '21mm'};height:${isTwo ? '18.5mm' : '25mm'};object-fit:cover;border-radius:2.2mm;border:.7mm solid;box-shadow:0 2px 6px rgba(0,0,0,.2);margin-top:2.5mm;display:block}
      .ct-sigs{display:flex;align-items:flex-end;justify-content:space-around;gap:${isTwo ? '6mm' : '12mm'};width:100%;margin-top:${isTwo ? '2.5mm' : '4.5mm'}}
      .ct-sig{flex:1;max-width:${isTwo ? '36mm' : '50mm'};text-align:center}
      .ct-sig-img-box{height:${isTwo ? '7.5mm' : '11mm'};display:flex;align-items:flex-end;justify-content:center;margin-bottom:.6mm}
      .ct-sig-img-box img{max-height:100%;max-width:100%;object-fit:contain;display:block}
      .ct-sig-line{border-top:.45mm solid;padding-top:1mm}
      .ct-sig-name{font-family:${subFontCss};font-size:${isTwo ? '9.5px' : '13px'};font-weight:800;line-height:1.18}
      .ct-sig-ttl{font-family:${subFontCss};font-size:${isTwo ? '9px' : '12px'};font-weight:700;color:#1e293b;line-height:1.18}
      .ct-date-pill{margin:${isTwo ? '1.2mm auto 0' : '2mm auto 0'};padding:.9mm 6mm;border-radius:999px;background:#ffffff;border:.55mm solid;font-family:${subFontCss};font-size:${isTwo ? '9.5px' : '12.5px'};font-weight:800;display:inline-block}
    `;
  }

  function certBorderOverlayHtml(ty, st, isTwo) {
    const style = ty.borderStyle || 'double_gold';
    if (style === 'none') return '';
    const sc = isTwo ? 0.72 : 1;
    const inset1 = (2.6 * sc).toFixed(1);
    const inset2 = (4.6 * sc).toFixed(1);
    if (style === 'sleek_thin') {
      return `<div class="ct-border-ov" style="inset:${inset1}mm;border:${(0.75 * sc).toFixed(2)}mm solid ${st.acc};border-radius:${(2.5 * sc).toFixed(1)}mm"></div>`;
    }
    if (style === 'ornate_corner') {
      return `
        <div class="ct-border-ov" style="inset:${inset1}mm;border:${(0.9 * sc).toFixed(2)}mm solid ${st.acc};border-radius:${(2.5 * sc).toFixed(1)}mm"></div>
        <div class="ct-border-ov" style="inset:${inset2}mm;border:${(0.45 * sc).toFixed(2)}mm solid ${st.pri};border-radius:${(1.5 * sc).toFixed(1)}mm;opacity:.75"></div>
        <div class="ct-corner tl">${certSvgOrnateCorner(st.acc, 0)}</div>
        <div class="ct-corner tr">${certSvgOrnateCorner(st.acc, 90)}</div>
        <div class="ct-corner br">${certSvgOrnateCorner(st.acc, 180)}</div>
        <div class="ct-corner bl">${certSvgOrnateCorner(st.acc, 270)}</div>`;
    }
    // default: 'double_gold'
    return `
      <div class="ct-border-ov" style="inset:${inset1}mm;border:${(1.0 * sc).toFixed(2)}mm solid ${st.acc};border-radius:${(2.5 * sc).toFixed(1)}mm;box-shadow:inset 0 0 0 ${(0.5 * sc).toFixed(2)}mm rgba(255,255,255,0.45)"></div>
      <div class="ct-border-ov" style="inset:${inset2}mm;border:${(0.45 * sc).toFixed(2)}mm solid ${st.pri};border-radius:${(1.5 * sc).toFixed(1)}mm;opacity:.8"></div>`;
  }

  function hexToHslCert(hex) {
    const h = String(hex || '#6D0C1B').replace('#', '');
    if (h.length !== 6) return { h: 350, s: 75, l: 25 };
    const r = parseInt(h.slice(0, 2), 16) / 255;
    const g = parseInt(h.slice(2, 4), 16) / 255;
    const b = parseInt(h.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let hue = 0, sat = 0, lit = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      sat = lit > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) hue = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (max === g) hue = ((b - r) / d + 2) * 60;
      else hue = ((r - g) / d + 4) * 60;
    }
    return { h: Math.round(hue), s: Math.round(sat * 100), l: Math.round(lit * 100) };
  }

  function certBgFilterCss(tpl, st) {
    const baseHue = {
      royal_ornate: 350,   // Maroon-Gold original
      emerald_shield: 158, // Emerald-Gold original
      royal_silver: 215,   // Royal Blue-Silver original
      minimal_wave: 205    // Navy-Gold original
    }[tpl];
    if (baseHue === undefined) return 'none';
    const defId = (CERT_TEMPLATES.find(t => t.id === tpl) || {}).defPreset;
    if (st.presetId && st.presetId === defId) return 'none';
    const hsl = hexToHslCert(st.pri);
    let deg = (hsl.h - baseHue) % 360;
    if (deg > 180) deg -= 360;
    if (deg < -180) deg += 360;
    const sat = hsl.s < 18 ? 0.35 : Math.max(0.75, Math.min(1.25, hsl.s / 72));
    return `hue-rotate(${deg}deg) saturate(${sat.toFixed(2)})`;
  }

  function renderSingleCertCardHtml(x, cCfg, st, ctx) {
    const { tpl, isTwo, hd, baseHref } = ctx;
    const logoUrl = resolveCertLogoUrl(cCfg, st);
    const qrGrp = [x.catName, x.secName || x.group].filter((v, i, a) => v && a.indexOf(v) === i).join(' - ');
    const qrTextLines = [
      x.name ? `Name: ${x.name}` : '',
      x.ev ? `Event: ${x.ev}` : '',
      qrGrp ? `Group: ${qrGrp}` : '',
      (x.pos || x.chest) ? [x.pos ? `Pos: ${x.pos}` : '', x.chest ? `Chest: ${x.chest}` : ''].filter(Boolean).join(' | ') : ''
    ].filter(Boolean).join('\n') || 'Sports Certificate';
    const qrSrc = ST.certQr !== false ? SA.QR.toSvgDataUrl(qrTextLines, 2) : '';
    const orgName = cCfg.orgName || hd.h || 'ANNUAL SPORTS COMPETITION';
    const orgSub = cCfg.orgSub || [hd.unitName !== orgName ? hd.unitName : '', cCfg.venue].filter(Boolean).join(', ');
    const heading = x.pos ? (cCfg.titlePos || 'CERTIFICATE OF ACHIEVEMENT') : (cCfg.titlePar || 'CERTIFICATE OF PARTICIPATION');
    const headParts = heading.trim().split(/\s+OF\s+/i);
    const hLine1 = headParts.length > 1 ? headParts[0] : heading;
    const hLine2 = headParts.length > 1 ? 'OF ' + headParts.slice(1).join(' OF ') : '';
    const bgFilter = certBgFilterCss(tpl, st);

    const qrHtml = qrSrc ? `
      <div class="ct-qr-box" style="margin-top:0">
        <div class="ct-qr-frame" style="border-color:${st.acc}"><img src="${qrSrc}" alt="QR"></div>
        <div><span class="ct-qr-lbl" style="background:${st.pri}">✔ Verify Certificate</span></div>
      </div>` : '';
    const photoHtml = (ST.certPhoto && x.photo)
      ? `<img class="ct-ath-ph" src="${SA.esc(x.photo)}" style="border-color:${st.acc}" alt="">`
      : '';

    const bgImgMap = {
      royal_ornate:   absUrl('tpl-ornate.webp'),
      emerald_shield: absUrl('tpl-emerald.webp'),
      royal_silver:   absUrl('tpl-silver.webp'),
      minimal_wave:   absUrl('tpl-wave.webp')
    };

    const ty = getCertTypo();
    const sc = isTwo ? 0.72 : 1;
    const headFontCss = `'${ty.headFont || 'Cinzel'}','Playfair Display','Hind Siliguri',serif`;
    const subFontCss = `'${ty.subFont || 'Lora'}','Plus Jakarta Sans','Hind Siliguri',sans-serif`;
    const headFs = Math.round((Number(ty.headSize) || 23) * sc);
    const subFs = Math.round((Number(ty.subSize) || 14) * sc);
    const headCol = ty.headColor || st.pri;
    const tplDef = CERT_TEMPLATES.find(t => t.id === tpl);
    const serialBadge = (ty.showSerial !== false && x.serial)
      ? `<div style="position:absolute;top:${isTwo ? '4mm' : '6mm'};left:${isTwo ? '5mm' : '8mm'};z-index:7;font-family:${subFontCss};font-size:${isTwo ? '8px' : '10.5px'};font-weight:700;color:${st.dark};background:rgba(255,255,255,0.82);padding:1px 6px;border-radius:4px;border:1px solid ${st.acc}">Sl. No: ${SA.esc(x.serial)}</div>`
      : '';

    const borderOv = certBorderOverlayHtml(ty, st, isTwo);
    const offAll = (Number(ty.offsetAll) || 0) * sc;
    const offHead = (Number(ty.offsetHead) || 0) * sc;
    const offSub = (Number(ty.offsetSub) || 0) * sc;
    const offSig = (Number(ty.offsetSig) || 0) * sc;
    const lX = (Number(ty.logoX) || 0) * sc;
    const lY = (Number(ty.logoY) || 0) * sc;
    const qX = (Number(ty.qrX) || 0) * sc;
    const qY = (Number(ty.qrY) || 0) * sc;

    // Shared Logo positioning (left / center / right + X/Y fine move)
    const logoPos = ty.logoPos || 'left';
    const logoFloating = (logoUrl && logoPos !== 'center')
      ? `<div style="position:absolute;top:${isTwo ? '7mm' : '11mm'};${logoPos === 'right' ? `right:${isTwo ? '8mm' : '13mm'}` : `left:${isTwo ? '8mm' : '13mm'}`};transform:translate(${lX.toFixed(1)}mm,${lY.toFixed(1)}mm);z-index:7">${certLogoBadgeHtml(logoUrl, cCfg, st, 'free', isTwo)}</div>`
      : '';
    const logoCenter = (logoUrl && logoPos === 'center')
      ? `<div style="margin-bottom:${isTwo ? '1mm' : '1.8mm'};transform:translate(${lX.toFixed(1)}mm,${lY.toFixed(1)}mm)">${certLogoBadgeHtml(logoUrl, cCfg, st, 'free', isTwo)}</div>`
      : '';

    // Shared QR positioning (bottom_right / bottom_left / top_right / top_left + X/Y fine move)
    const qrPos = ty.qrPos || 'bottom_right';
    const qrPosCss = qrPos === 'bottom_left'
      ? `bottom:${isTwo ? '6mm' : '9mm'};left:${isTwo ? '7mm' : '11mm'}`
      : qrPos === 'top_right'
        ? `top:${isTwo ? '7mm' : '11mm'};right:${isTwo ? '8mm' : '13mm'}`
        : qrPos === 'top_left'
          ? `top:${isTwo ? '7mm' : '11mm'};left:${isTwo ? '8mm' : '13mm'}`
          : `bottom:${isTwo ? '6mm' : '9mm'};right:${isTwo ? '7mm' : '11mm'}`;
    const qrFloating = qrSrc
      ? `<div style="position:absolute;${qrPosCss};transform:translate(${qX.toFixed(1)}mm,${qY.toFixed(1)}mm);z-index:7">${qrHtml}</div>`
      : '';
    const phFloating = photoHtml
      ? `<div style="position:absolute;top:${isTwo ? '26mm' : '38mm'};right:${isTwo ? '9mm' : '14mm'};z-index:7">${photoHtml}</div>`
      : '';

    /* ----- ফর্ম-ভিত্তিক ওভারলে সার্টিফিকেট (bkss_2027 [77003] ও univ_achieve — বোল্ড ও নিখুঁত গোল লোগো) ----- */
    if (tpl === 'bkss_2027' || tpl === 'univ_achieve') {
      const bgSrc = absUrl(tpl === 'bkss_2027' ? 'tpl-bkss-2027.webp' : 'tpl-univ-achieve.webp');
      const isBkss = tpl === 'bkss_2027';
      const isBlank = !!x.isBlank;
      const nameFontCss = `'${ty.nameFont || 'Playfair Display'}','Cinzel','Hind Siliguri',serif`;
      const bodyFontCss = `'${ty.bodyFont || 'Lora'}','Plus Jakarta Sans','Hind Siliguri',serif`;
      const isScriptN = /Vibes|Brush|Pinyon|Sacramento/i.test(ty.nameFont || '');
      const nameCol = ty.nameColor || '#071A38';
      const bodyCol = ty.bodyColor || '#071A38';
      const dispName = isBlank ? '' : (x.name || '');
      const dispChest = isBlank ? '' : (x.chest || '');
      const dispCat = isBlank ? '' : (x.catName || (String(x.group || '').toLowerCase().includes('girl') ? 'Girls' : 'Boys'));
      const dispCls = isBlank ? '' : (x.cls || '');
      const dispGrp = isBlank ? '' : (x.secName || x.group || '');
      const dispPos = isBlank ? '' : (x.pos || (ST.certMode === 'pos' ? '1st' : 'Participated'));
      const dispEv = isBlank ? '' : (x.ev || '');

      const nSizeBase = Number(ty.nameSize) || 34;
      const bSizeBase = Number(ty.bodySize) || 16;
      const nFs = Math.round(Math.min(54, Math.max(14, nSizeBase)) * sc);
      const fFs = Math.round(Math.min(28, Math.max(10, bSizeBase)) * sc);
      const posCol = ty.headColor || '#7F1D1D';
      const bkOffAll = ((Number(ty.offsetAll) || 0) * sc).toFixed(1);
      const bkOffName = ((Number(ty.offsetName) || 0) * sc).toFixed(1);
      const bkOffBody = ((Number(ty.offsetBody) || 0) * sc).toFixed(1);
      const bkSigSc = Math.max(0.4, Math.min(2.2, (Number(ty.sigScale) || 100) / 100)).toFixed(2);
      const bkSig1X = ((Number(ty.sig1X) || 0) * sc).toFixed(1);
      const bkSig1Y = (((Number(ty.offsetSig) || 0) + (Number(ty.sig1Y) || 0)) * sc).toFixed(1);
      const bkSig2X = ((Number(ty.sig2X) || 0) * sc).toFixed(1);
      const bkSig2Y = (((Number(ty.offsetSig) || 0) + (Number(ty.sig2Y) || 0)) * sc).toFixed(1);
      const nameBoldCss = isScriptN
        ? 'font-weight:700;-webkit-text-stroke:0.35px currentColor;text-shadow:0 0 0.5px currentColor;'
        : 'font-weight:900;letter-spacing:0.2px;';
      const fieldBoldCss = 'font-weight:900;letter-spacing:0.15px;';

      if (isBkss) {
        const bkFontName = `'Noto Serif','${ty.nameFont || 'Playfair Display'}','Cinzel','Hind Siliguri',serif`;
        const bkFontBody = `'Noto Serif','${ty.bodyFont || 'Lora'}','Plus Jakarta Sans','Hind Siliguri',serif`;
        const bkQrLines = [
          'BKSS (UDISE: 19202803904)',
          dispName ? `Name: ${dispName}` : '',
          (dispChest || dispPos) ? [dispChest ? `Chest: ${dispChest}` : '', dispPos ? `Pos: ${dispPos}` : ''].filter(Boolean).join(' | ') : '',
          (dispCat || dispGrp) ? `Group: ${[dispCat, dispGrp].filter(Boolean).join(' - ')}` : '',
          dispEv ? `Event: ${dispEv}` : ''
        ].filter(Boolean).join('\n');
        const bkQrSrc = ST.certQr !== false ? SA.QR.toSvgDataUrl(bkQrLines, 2) : '';
        const nameAutoFs = dispName.length > 24 ? Math.max(13, Math.round(nFs * 0.72)) : dispName.length > 18 ? Math.max(15, Math.round(nFs * 0.84)) : Math.min(24, Math.max(16, Math.round(nFs * 0.78)));
        const evAutoFs = dispEv.length > 18 ? Math.max(11, Math.round(fFs * 0.82)) : fFs;
        return `
          <div class="ct-card" style="background:#ffffff">
            <img class="ct-bg-svg" src="${SA.esc(bgSrc)}" style="object-fit:fill" alt="">
            <div style="position:absolute;inset:0;z-index:6">
              <!-- Row 1: Mr. / Ms. Name & Chest Card No. -->
              <div style="position:absolute;left:26.2%;top:49.2%;width:33.6%;height:3.6%;display:flex;align-items:center;justify-content:center;font-family:${bkFontName};font-size:${nameAutoFs}px;font-weight:800;color:${nameCol};line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transform:translateY(calc(${bkOffAll}mm + ${bkOffName}mm))">${SA.esc(dispName)}</div>
              <div style="position:absolute;left:74.2%;top:49.2%;width:7.8%;height:3.6%;display:flex;align-items:center;justify-content:center;font-family:${bkFontBody};font-size:${Math.round(fFs + 1)}px;font-weight:800;color:${bodyCol};line-height:1;transform:translateY(calc(${bkOffAll}mm + ${bkOffBody}mm))">${SA.esc(dispChest)}</div>

              <!-- Row 2: Category (Boys/Girls), Class, Group -->
              <div style="position:absolute;left:31.0%;top:54.3%;width:7.0%;height:3.7%;display:flex;align-items:center;justify-content:center;font-family:${bkFontBody};font-size:${fFs}px;font-weight:800;color:${bodyCol};line-height:1;transform:translateY(calc(${bkOffAll}mm + ${bkOffBody}mm))">${SA.esc(dispCat)}</div>
              <div style="position:absolute;left:51.0%;top:54.3%;width:9.0%;height:3.7%;display:flex;align-items:center;justify-content:center;font-family:${bkFontBody};font-size:${fFs}px;font-weight:800;color:${bodyCol};line-height:1;transform:translateY(calc(${bkOffAll}mm + ${bkOffBody}mm))">${SA.esc(dispCls)}</div>
              <div style="position:absolute;left:73.8%;top:54.3%;width:8.4%;height:3.7%;display:flex;align-items:center;justify-content:center;font-family:${bkFontBody};font-size:${Math.max(11, fFs - 1)}px;font-weight:800;color:${bodyCol};line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transform:translateY(calc(${bkOffAll}mm + ${bkOffBody}mm))">${SA.esc(dispGrp)}</div>

              <!-- Row 3: Position & Competition -->
              <div style="position:absolute;left:31.2%;top:59.0%;width:12.4%;height:3.5%;display:flex;align-items:center;justify-content:center;font-family:${bkFontBody};font-size:${Math.round(fFs + 1.5)}px;font-weight:900;color:${posCol};line-height:1;transform:translateY(calc(${bkOffAll}mm + ${bkOffBody}mm))">${SA.esc(dispPos)}</div>
              <div style="position:absolute;left:56.4%;top:59.0%;width:15.0%;height:3.5%;display:flex;align-items:center;justify-content:center;font-family:${bkFontBody};font-size:${evAutoFs}px;font-weight:800;color:${bodyCol};line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transform:translateY(calc(${bkOffAll}mm + ${bkOffBody}mm))">${SA.esc(dispEv)}</div>

              <!-- Original Dynamic Verify QR Code inside the exact bottom-center QR box -->
              ${bkQrSrc ? `<div style="position:absolute;left:44.4%;top:81.6%;width:11.2%;height:14.6%;background:#ffffff;border-radius:1.2mm;padding:0.7mm;display:flex;align-items:center;justify-content:center;box-sizing:border-box"><img src="${bkQrSrc}" style="width:100%;height:100%;object-fit:contain;display:block" alt="QR"></div>` : ''}
            </div>
          </div>`;
      }

      // Universal Sports Achievement Certificate (tpl-univ-achieve.webp — 100% Perfect Circular Logo + Bold Text)
      const orgBannerTxt = cCfg.orgName || hd.h || 'ORGANIZED BY SPORTS COMMITTEE';
      const citTxt = cCfg.extraPos || 'In recognition of his / her outstanding performance and sporting achievement.';
      const dateTxt = cCfg.date ? `Held on : ${cCfg.date}` : '';
      const logoDiaMm = (34.5 * sc).toFixed(1);
      return `
        <div class="ct-card" style="background:#ffffff">
          <img class="ct-bg-svg" src="${SA.esc(bgSrc)}" style="object-fit:fill" alt="">
          <div style="position:absolute;inset:0;z-index:6">
            <!-- Top Center 100% Perfect Circular Logo (equal width & height in mm) -->
            ${logoUrl ? `<div style="position:absolute;left:50%;top:2.1%;transform:translateX(-50%);width:${logoDiaMm}mm;height:${logoDiaMm}mm;aspect-ratio:1/1;border-radius:50%;background:#ffffff;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:1.2mm;box-sizing:border-box"><img src="${SA.esc(logoUrl)}" style="max-width:100%;max-height:100%;object-fit:contain;display:block" alt="Logo"></div>` : ''}
            <!-- Gold Organizer Ribbon -->
            <div style="position:absolute;left:37.5%;top:43.4%;width:25.0%;text-align:center;font-family:${headFontCss};font-size:${Math.round(12 * sc)}px;font-weight:900;color:#1E1B4B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${SA.esc(orgBannerTxt)}</div>

            <!-- Row 1: Mr. / Ms. Name & Chest Card No. -->
            <div style="position:absolute;left:24.7%;bottom:47.0%;width:37.2%;text-align:center;font-family:${nameFontCss};font-size:${nFs}px;${nameBoldCss}color:${nameCol};line-height:1;padding-bottom:0.35mm;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${SA.esc(dispName)}</div>
            <div style="position:absolute;left:76.1%;bottom:47.0%;width:8.1%;text-align:center;font-family:${bodyFontCss};font-size:${Math.round(fFs + 1)}px;${fieldBoldCss}color:${bodyCol};line-height:1;padding-bottom:0.45mm">${SA.esc(dispChest)}</div>

            <!-- Row 2: Category, Class, Group -->
            <div style="position:absolute;left:30.0%;bottom:41.1%;width:7.1%;text-align:center;font-family:${bodyFontCss};font-size:${fFs}px;${fieldBoldCss}color:${bodyCol};line-height:1;padding-bottom:0.45mm">${SA.esc(dispCat)}</div>
            <div style="position:absolute;left:50.5%;bottom:41.1%;width:9.6%;text-align:center;font-family:${bodyFontCss};font-size:${fFs}px;${fieldBoldCss}color:${bodyCol};line-height:1;padding-bottom:0.45mm">${SA.esc(dispCls)}</div>
            <div style="position:absolute;left:74.5%;bottom:41.1%;width:9.7%;text-align:center;font-family:${bodyFontCss};font-size:${fFs}px;${fieldBoldCss}color:${bodyCol};line-height:1;padding-bottom:0.45mm;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${SA.esc(dispGrp)}</div>

            <!-- Row 3: Position & Competition -->
            <div style="position:absolute;left:28.8%;bottom:35.8%;width:13.8%;text-align:center;font-family:${bodyFontCss};font-size:${Math.round(fFs + 1.5)}px;${fieldBoldCss}color:#7F1D1D;line-height:1;padding-bottom:0.45mm">${SA.esc(dispPos)}</div>
            <div style="position:absolute;left:55.7%;bottom:35.8%;width:19.4%;text-align:center;font-family:${bodyFontCss};font-size:${fFs}px;${fieldBoldCss}color:${bodyCol};line-height:1;padding-bottom:0.45mm;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${SA.esc(dispEv)}</div>

            <!-- Citation Pill -->
            <div style="position:absolute;left:21.0%;top:67.6%;width:58.0%;text-align:center;font-family:${bodyFontCss};font-size:${Math.round(12.5 * sc)}px;font-style:italic;font-weight:700;color:${bodyCol};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${SA.esc(citTxt)}</div>
            <!-- Date Banner -->
            ${dateTxt ? `<div style="position:absolute;left:38.5%;top:73.5%;width:27.0%;text-align:center;font-family:${subFontCss};font-size:${Math.round(12.5 * sc)}px;font-weight:800;color:#FEF08A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${SA.esc(dateTxt)}</div>` : ''}
            <!-- Uploaded Signatures above Secretary (Left) & Head Teacher (Right) -->
            ${cCfg.sig1Img ? `<div style="position:absolute;left:17.5%;top:83.8%;width:22.0%;height:8.5%;display:flex;align-items:flex-end;justify-content:center;pointer-events:none;transform:translate(${bkSig1X}mm,${bkSig1Y}mm) scale(${bkSigSc});transform-origin:center bottom"><img src="${SA.esc(cCfg.sig1Img)}" style="max-width:100%;max-height:100%;object-fit:contain;mix-blend-mode:multiply;display:block" alt="Secretary Sign"></div>` : ''}
            ${cCfg.sig2Img ? `<div style="position:absolute;left:60.5%;top:83.8%;width:22.0%;height:8.5%;display:flex;align-items:flex-end;justify-content:center;pointer-events:none;transform:translate(${bkSig2X}mm,${bkSig2Y}mm) scale(${bkSigSc});transform-origin:center bottom"><img src="${SA.esc(cCfg.sig2Img)}" style="max-width:100%;max-height:100%;object-fit:contain;mix-blend-mode:multiply;display:block" alt="Head Teacher Sign"></div>` : ''}
            <!-- Signatures -->
            <div style="position:absolute;left:16.5%;top:93.8%;width:24.0%;text-align:center;font-family:${subFontCss};font-size:${Math.round(12 * sc)}px;font-weight:800;color:#0F172A">${SA.esc(cCfg.sig1Title || cCfg.sig1Name || 'Secretary')}</div>
            <div style="position:absolute;left:59.5%;top:93.8%;width:24.0%;text-align:center;font-family:${subFontCss};font-size:${Math.round(12 * sc)}px;font-weight:800;color:#0F172A">${SA.esc(cCfg.sig2Title || cCfg.sig2Name || 'Head Teacher')}</div>
            <!-- Real Verify QR Code -->
            ${qrSrc ? `<div style="position:absolute;left:45.6%;top:87.4%;width:8.8%;height:11.2%;background:#ffffff;border-radius:1.8mm;padding:0.7mm;display:flex;align-items:center;justify-content:center;box-sizing:border-box"><img src="${qrSrc}" style="width:100%;height:100%;object-fit:contain;display:block" alt="QR"></div>` : ''}
          </div>
        </div>`;
    }

    /* ----- নতুন ৯টি প্রিমিয়াম স্পোর্টস ডিজাইন (sp1..sp9) ও নিজস্ব আপলোড বর্ডার (custom_bg) ----- */
    if ((tplDef && tplDef.img) || tpl === 'custom_bg') {
      const bgSrc = tpl === 'custom_bg'
        ? (ty.customBgImg || absUrl('tpl-bkss-2027.webp'))
        : absUrl(tplDef.img);
      const useFilter = (!ty.keepOriginalBg && tpl !== 'custom_bg') ? certBgFilterCss('minimal_wave', st) : 'none';
      const padT = Math.max(8, ((tplDef && tplDef.padTop) || 26) * sc);
      const padB = Math.max(8, ((tplDef && tplDef.padBot) || 28) * sc);
      const padS = Math.max(10, (((Number(ty.sidePad) || 0) > 0 ? Number(ty.sidePad) : ((tplDef && tplDef.padSide) || 30))) * sc);

      return `
        <div class="ct-card" style="background:${st.bg}">
          <img class="ct-bg-svg" src="${SA.esc(bgSrc)}" style="object-fit:fill;filter:${useFilter}" alt="">
          ${borderOv}
          ${serialBadge}
          ${logoFloating}
          ${qrFloating}
          ${phFloating}
          <div class="ct-frame-in" style="padding:${padT.toFixed(1)}mm ${padS.toFixed(1)}mm ${padB.toFixed(1)}mm ${padS.toFixed(1)}mm;justify-content:flex-start;gap:${isTwo ? '1.1mm' : '1.8mm'};text-align:center;transform:translateY(${offAll.toFixed(1)}mm)">
            <div style="transform:translateY(${offHead.toFixed(1)}mm)">
              ${logoCenter}
              <div class="ct-org" style="color:${headCol}">${SA.esc(orgName)}</div>
              ${orgSub ? `<div class="ct-sub"><span class="ct-sub-line" style="background:${st.acc}"></span><span>${SA.esc(orgSub)}</span><span class="ct-sub-line" style="background:${st.acc}"></span></div>` : ''}
            </div>
            <div style="transform:translateY(${offSub.toFixed(1)}mm)">
              <div class="ct-ev-rib" style="${certPillStyleCss(ty, st, 'banner', isTwo)}">${SA.esc(cCfg.eventBanner || 'ANNUAL SPORTS COMPETITION')}${cCfg.eventYear ? ' ' + SA.esc(cCfg.eventYear) : ''}</div>
              <div class="ct-title-main" style="color:${st.dark};margin-top:${isTwo ? '0.5mm' : '1mm'}">${SA.esc(heading)}</div>
            </div>
            <div style="width:100%;${ty.backdropOn ? `background:${hexToRgba(ty.backdropColor || '#ffffff', Math.max(0.2, Math.min(0.95, (Number(ty.backdropOpacity) || 78) / 100)))};border-radius:${(3.5 * sc).toFixed(1)}mm;padding:${(2.4 * sc).toFixed(1)}mm ${(4 * sc).toFixed(1)}mm;box-shadow:0 2px 10px rgba(0,0,0,.06);` : ''}">${certBodyEnglishHtml(x, cCfg, st, tpl, isTwo)}</div>
            <div style="width:100%;margin-top:auto;padding-top:1mm;transform:translateY(${offSig.toFixed(1)}mm)">
              ${certSignaturesHtml(cCfg, st, isTwo)}
              ${cCfg.date ? `<div style="transform:translateY(${((Number(ty.offsetDate) || 0) * sc).toFixed(1)}mm)"><div class="ct-date-pill" style="${certPillStyleCss(ty, st, 'date', isTwo)}">Date: ${SA.esc(cCfg.date)}</div></div>` : ''}
            </div>
          </div>
        </div>`;
    }

    /* ----- ১. 🏆 রয়্যাল হেরিটেজ ওর্নেট (আপলোড করা ডিজাইন ২) ----- */
    if (tpl === 'royal_ornate') {
      return `
        <div class="ct-card" style="background:${st.bg}">
          <img class="ct-bg-svg" src="${bgImgMap.royal_ornate}" style="object-fit:fill;filter:${bgFilter}" alt="">
          ${borderOv}
          ${serialBadge}
          ${logoUrl ? `<div style="position:absolute;top:${isTwo ? '6.5mm' : '10mm'};left:${isTwo ? '12mm' : '17mm'};z-index:6">${certLogoBadgeHtml(logoUrl, cCfg, st, 'shield', isTwo)}</div>` : ''}
          ${qrSrc ? `<div style="position:absolute;top:${isTwo ? '72mm' : '102mm'};right:${isTwo ? '7.5mm' : '11mm'};z-index:6">${qrHtml}</div>` : ''}
          ${photoHtml ? `<div style="position:absolute;top:${isTwo ? '52mm' : '74mm'};right:${isTwo ? '10mm' : '15mm'};z-index:6">${photoHtml}</div>` : ''}
          <div class="ct-frame-in" style="padding:${isTwo ? '10.5mm 34mm 6mm 35mm' : '15.5mm 52mm 10mm 54mm'};justify-content:flex-start;gap:${isTwo ? '0.9mm' : '1.6mm'};text-align:center">
            <div>
              <div class="ct-org" style="color:${st.pri}">${SA.esc(orgName)}</div>
              ${orgSub ? `<div class="ct-sub"><span class="ct-sub-line" style="background:${st.pri}"></span><span>${SA.esc(orgSub)}</span><span class="ct-sub-line" style="background:${st.pri}"></span></div>` : ''}
              <div class="ct-ev-rib" style="background:linear-gradient(180deg,${shadeHex(st.pri, 14)},${st.pri} 55%,${st.dark});border-color:${st.acc};color:#ffffff">${SA.esc(cCfg.eventBanner || 'ANNUAL SPORTS COMPETITION')}</div>
              <div class="ct-title-row">
                <div class="ct-title-l">${certSvgLaurel(st.acc, false)}</div>
                <div>
                  <div class="ct-title-main" style="color:${st.pri}">${SA.esc(hLine1)}</div>
                  ${hLine2 ? `<div class="ct-title-sub" style="color:${st.dark}">${SA.esc(hLine2)}</div>` : ''}
                  <div class="ct-stars" style="color:${st.acc}">— ★ —</div>
                </div>
                <div class="ct-title-l">${certSvgLaurel(st.acc, true)}</div>
              </div>
            </div>
            <div style="width:100%">${certBodyEnglishHtml(x, cCfg, st, tpl, isTwo)}</div>
            <div style="width:100%;margin-top:auto;padding-top:1.5mm">
              ${certSignaturesHtml(cCfg, st, isTwo)}
              ${cCfg.date ? `<div class="ct-date-pill" style="border-color:${st.acc};color:${st.ink}">Date: ${SA.esc(cCfg.date)}</div>` : ''}
            </div>
          </div>
        </div>`;
    }

    /* ----- ২. 🛡️ চ্যাম্পিয়ন শিল্ড ও লরেল (আপলোড করা ডিজাইন ৩) ----- */
    if (tpl === 'emerald_shield') {
      return `
        <div class="ct-card" style="background:${st.bg}">
          <img class="ct-bg-svg" src="${bgImgMap.emerald_shield}" style="object-fit:fill;filter:${bgFilter}" alt="">
          ${borderOv}
          ${serialBadge}
          ${logoUrl ? `<div style="position:absolute;top:${isTwo ? '9mm' : '13mm'};left:${isTwo ? '17.5mm' : '25.5mm'};z-index:6">${certLogoBadgeHtml(logoUrl, cCfg, st, 'circle', isTwo)}</div>` : ''}
          ${qrSrc ? `<div style="position:absolute;top:${isTwo ? '59mm' : '84mm'};right:${isTwo ? '9mm' : '13.5mm'};z-index:6">${qrHtml}</div>` : ''}
          ${photoHtml ? `<div style="position:absolute;top:${isTwo ? '40mm' : '56mm'};right:${isTwo ? '11mm' : '16mm'};z-index:6">${photoHtml}</div>` : ''}
          <div class="ct-frame-in" style="padding:${isTwo ? '7.8mm 34mm 5.5mm 35mm' : '11.5mm 52mm 9mm 54mm'};justify-content:flex-start;gap:${isTwo ? '1.1mm' : '2.0mm'};text-align:center">
            <div>
              <div class="ct-org" style="color:${st.dark}">${SA.esc(orgName)}</div>
              ${orgSub ? `<div class="ct-sub"><span class="ct-sub-line" style="background:${st.acc}"></span><span>${SA.esc(orgSub)}</span><span class="ct-sub-line" style="background:${st.acc}"></span></div>` : ''}
              <div class="ct-ev-rib" style="background:linear-gradient(180deg,${mixHex(st.acc, '#ffffff', 0.45)},${st.acc} 60%,${shadeHex(st.acc, -24)});border-color:${shadeHex(st.acc, -32)};color:${st.dark}">${SA.esc(cCfg.eventBanner || 'Annual Sports Competition')}</div>
              <div class="ct-title-row">
                <div class="ct-title-l">${certSvgLaurel(st.acc, false)}</div>
                <div class="ct-title-shield" style="background:linear-gradient(180deg,${shadeHex(st.pri, 10)},${st.pri} 55%,${st.dark});border-color:${st.acc}">
                  <div class="ct-title-main" style="color:#ffffff;font-style:italic">${SA.esc(hLine1)}</div>
                  ${hLine2 ? `<div class="ct-title-sub" style="color:${mixHex(st.acc, '#ffffff', 0.45)};font-style:italic">${SA.esc(hLine2)}</div>` : ''}
                  <div class="ct-stars" style="color:${mixHex(st.acc, '#ffffff', 0.45)}">★ ★ ★</div>
                </div>
                <div class="ct-title-l">${certSvgLaurel(st.acc, true)}</div>
              </div>
            </div>
            <div style="width:100%">${certBodyEnglishHtml(x, cCfg, st, tpl, isTwo)}</div>
            <div style="width:100%;margin-top:auto;padding-top:1.5mm">
              ${certSignaturesHtml(cCfg, st, isTwo)}
              ${cCfg.date ? `<div class="ct-date-pill" style="border-color:${st.acc};color:${st.ink}">📅 Date : ${SA.esc(cCfg.date)}</div>` : ''}
            </div>
          </div>
        </div>`;
    }

    /* ----- ৩. ⚡ মেটালিক মাল্টি-স্পোর্ট প্রো (আপলোড করা ডিজাইন ৪) ----- */
    if (tpl === 'royal_silver') {
      const silv1 = mixHex(st.acc, '#ffffff', 0.55);
      const silv2 = mixHex(st.acc, '#64748b', 0.35);
      return `
        <div class="ct-card" style="background:${st.bg}">
          <img class="ct-bg-svg" src="${bgImgMap.royal_silver}" style="object-fit:fill;filter:${bgFilter}" alt="">
          ${borderOv}
          ${serialBadge}
          ${qrSrc ? `<div style="position:absolute;top:${isTwo ? '68mm' : '97mm'};right:${isTwo ? '8.5mm' : '12.5mm'};z-index:6">${qrHtml}</div>` : ''}
          ${photoHtml ? `<div style="position:absolute;top:${isTwo ? '48mm' : '68mm'};right:${isTwo ? '10.5mm' : '15.5mm'};z-index:6">${photoHtml}</div>` : ''}
          <div class="ct-frame-in" style="padding:${isTwo ? '7.5mm 36mm 6.8mm 37mm' : '11.0mm 55mm 10.5mm 57mm'};justify-content:flex-start;gap:${isTwo ? '1.1mm' : '2.0mm'};text-align:center">
            <div>
              ${logoUrl ? `<div style="display:flex;align-items:center;justify-content:center;gap:2mm;margin-bottom:1mm"><div class="ct-mini-l">${certSvgLaurel(st.acc, false)}</div>${certLogoBadgeHtml(logoUrl, cCfg, st, 'free', true)}<div class="ct-mini-l">${certSvgLaurel(st.acc, true)}</div></div>` : ''}
              <div class="ct-org" style="color:${st.dark}">${SA.esc(orgName)}</div>
              ${orgSub ? `<div class="ct-sub"><span class="ct-sub-line" style="background:${st.pri}"></span><span>${SA.esc(orgSub)}</span><span class="ct-sub-line" style="background:${st.pri}"></span></div>` : ''}
              <div class="ct-ev-rib" style="background:linear-gradient(180deg,${shadeHex(st.pri, 14)},${st.pri} 55%,${st.dark});border-color:${st.acc};color:#ffffff">${SA.esc(cCfg.eventBanner || 'ANNUAL SPORTS COMPETITION')}</div>
              ${cCfg.eventYear ? `<div><span class="ct-yr-tag" style="background:linear-gradient(90deg,${silv2},${silv1},${silv2});color:${st.dark}">${SA.esc(cCfg.eventYear)}</span></div>` : ''}
              <div class="ct-title-row">
                <div class="ct-title-l">${certSvgLaurel(st.acc, false)}</div>
                <div class="ct-title-script" style="color:${st.dark}">${SA.esc(heading)}</div>
                <div class="ct-title-l">${certSvgLaurel(st.acc, true)}</div>
              </div>
            </div>
            <div style="width:100%">${certBodyEnglishHtml(x, cCfg, st, tpl, isTwo)}</div>
            <div style="width:100%;margin-top:auto;padding-top:1.5mm">
              ${certSignaturesHtml(cCfg, st, isTwo)}
              ${cCfg.date ? `<div class="ct-date-pill" style="border-color:${st.acc};color:${st.ink}">Date: ${SA.esc(cCfg.date)}</div>` : ''}
            </div>
          </div>
        </div>`;
    }

    /* ----- ৪. ✨ ক্লাসিক ওয়েভ ও স্টেডিয়াম (আপলোড করা ডিজাইন ১) ----- */
    if (tpl === 'minimal_wave') {
      return `
        <div class="ct-card" style="background:${st.bg}">
          <img class="ct-bg-svg" src="${bgImgMap.minimal_wave}" style="object-fit:fill;filter:${bgFilter}" alt="">
          ${borderOv}
          ${serialBadge}
          <div class="ct-frame-in" style="padding:${isTwo ? '8.5mm 11mm 7mm' : '13mm 18mm 11mm'}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:4mm">
              <div style="width:${isTwo ? '24mm' : '32mm'}">${certLogoBadgeHtml(logoUrl, cCfg, st, 'circle', isTwo)}</div>
              <div style="flex:1;text-align:center">
                <div class="ct-org" style="color:${st.pri}">${SA.esc(orgName)}</div>
                ${orgSub ? `<div class="ct-sub"><span class="ct-sub-line" style="background:${st.acc}"></span><span>${SA.esc(orgSub)}</span><span class="ct-sub-line" style="background:${st.acc}"></span></div>` : ''}
                <div class="ct-ev-rib" style="background:linear-gradient(180deg,${shadeHex(st.pri, 14)},${st.pri});border-color:${st.acc};color:#ffffff">${SA.esc(cCfg.eventBanner || 'ANNUAL SPORTS COMPETITION')}</div>
                <div class="ct-title-main" style="color:${st.dark};margin-top:1mm">${SA.esc(heading)}</div>
              </div>
              <div style="width:${isTwo ? '24mm' : '32mm'};display:flex;flex-direction:column;align-items:center">${photoHtml || qrHtml}</div>
            </div>
            <div style="text-align:center;width:100%">${certBodyEnglishHtml(x, cCfg, st, tpl, isTwo)}</div>
            <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:6mm">
              ${photoHtml && qrSrc ? qrHtml : ''}
              <div style="flex:1">${certSignaturesHtml(cCfg, st, isTwo)}</div>
            </div>
          </div>
        </div>`;
    }

    /* ----- ৫. 📜 সিম্পল ডাবল-বর্ডার ----- */
    return `
      <div class="ct-card" style="background:${st.bg};border:4.5px double ${st.pri};border-radius:4mm">
        <div class="ct-frame-in" style="padding:${isTwo ? '5mm 8mm' : '10mm 14mm'}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:4mm">
            <div style="width:${isTwo ? '22mm' : '30mm'}">${certLogoBadgeHtml(logoUrl, cCfg, st, 'free', isTwo)}</div>
            <div style="flex:1;text-align:center">
              <div class="ct-org" style="color:${st.pri}">${SA.esc(orgName)}</div>
              ${orgSub ? `<div class="ct-sub">${SA.esc(orgSub)}${cCfg.date ? ' • ' + SA.esc(cCfg.date) : ''}</div>` : ''}
              <div class="ct-title-main" style="color:${st.acc};margin-top:2mm">${SA.esc(heading)}</div>
            </div>
            <div style="width:${isTwo ? '22mm' : '30mm'};display:flex;justify-content:center">${photoHtml}</div>
          </div>
          <div style="text-align:center;width:100%">${certBodyEnglishHtml(x, cCfg, st, tpl, isTwo)}</div>
          <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:6mm">
            ${qrHtml}
            <div style="flex:1">${certSignaturesHtml(cCfg, st, isTwo)}</div>
          </div>
        </div>
      </div>`;
  }

  function buildCertificatesHtml(specificAthleteId) {
    const hd = effHeader();
    const cCfg = getCertCfg();
    const aths = scopedAthletes();
    const res = SA.DB.state.results || [];
    const posEn = ['1st', '2nd', '3rd', '4th'];

    let items = [];
    if (ST.certMode === 'pos') {
      res.forEach(r => {
        (r.winners || []).forEach(w => {
          if (w.pos > 3) return;
          const a = aths.find(x => String(x.id) === String(w.pid) || String(x.chest) === String(w.chest));
          if (specificAthleteId && (!a || String(a.id) !== String(specificAthleteId))) return;
          items.push({
            pid: (a && a.id) || w.pid || w.chest,
            name: w.name || (a && a.name) || '',
            cls: (a && a.cls) || '',
            chest: (a && a.chest) || w.chest || '',
            school: w.school || (a && a.origin && a.origin.school) || '',
            ev: SA.EVENTS.EN_MAP[r.ev] || r.ev,
            catName: (r.cat === 'boys' ? 'Boys' : r.cat === 'girls' ? 'Girls' : r.cat === 'cult' ? 'Cultural' : (SA.Rules.catLabel(r.cat) || r.cat)),
            secName: r.sec ? (SA.Rules.secLabel(r.cat, r.sec, false) || r.sec) : '',
            group: r.sec ? (SA.Rules.secLabel(r.cat, r.sec, false) || r.sec) : (r.cat === 'boys' ? 'Boys' : r.cat === 'girls' ? 'Girls' : SA.Rules.catLabel(r.cat) || r.cat),
            pos: posEn[w.pos - 1] || `${w.pos}th`,
            photo: (a && a.photo_url) || ''
          });
        });
      });
    } else {
      const qLow = ST.certSearch.trim().toLowerCase();
      aths.forEach(a => {
        if (specificAthleteId && String(a.id) !== String(specificAthleteId)) return;
        if (qLow && !`${a.name} ${a.chest} ${a.pen}`.toLowerCase().includes(qLow)) return;
        const u = SA.Auth.getUnit(a.unit_id);
        items.push({
          pid: a.id,
          name: a.name,
          cls: a.cls || '',
          chest: a.chest || '',
          school: (a.origin && a.origin.school) || (u && u.name) || '',
          ev: (a.events || []).map(e => SA.EVENTS.EN_MAP[e] || e).join(' & '),
          catName: (a.cat === 'boys' ? 'Boys' : a.cat === 'girls' ? 'Girls' : a.cat === 'cult' ? 'Cultural' : (SA.Rules.catLabel(a.cat) || a.cat)),
          secName: a.sec ? (SA.Rules.secLabel(a.cat, a.sec, false) || a.sec) : '',
          group: a.sec ? (SA.Rules.secLabel(a.cat, a.sec, false) || a.sec) : (a.cat === 'boys' ? 'Boys' : a.cat === 'girls' ? 'Girls' : SA.Rules.catLabel(a.cat) || a.cat),
          pos: '',
          photo: a.photo_url || ''
        });
      });
    }

    if (specificAthleteId === '__BLANK__') {
      items = [{
        pid: 'BLANK',
        name: '',
        cls: '',
        chest: '',
        school: '',
        ev: '',
        group: '',
        pos: ST.certMode === 'pos' ? '1st' : '',
        photo: '',
        isBlank: true
      }];
    }
    if (!items.length) return null;

    const yrStr = cCfg.eventYear || String(new Date().getFullYear());
    items.forEach((it, idx) => {
      it.serial = it.isBlank ? `SA-${yrStr}-____` : `SA-${yrStr}-${String(idx + 1).padStart(3, '0')}`;
    });

    const st = getActiveCertStyle();
    const ty = getCertTypo();
    const tpl = ST.certTpl || 'bkss_2027';
    const isTwo = ST.certLayout === 'a42';
    const pageMargin = ty.fullBleed ? '0mm' : '5mm';
    const baseHref = (global.location.href || '').split('#')[0];
    const ctx = { tpl, isTwo, hd, baseHref };

    const css = `<style>@page{size:A4 ${isTwo ? 'portrait' : 'landscape'};margin:${pageMargin}}${getCertCardCss(tpl, isTwo)}${isTwo ? '.c2wrap{display:flex;flex-direction:column;gap:4.5mm}' : ''}</style>`;
    let pages = '';
    if (isTwo) {
      for (let i = 0; i < items.length; i += 2) {
        pages += `<div class="pg"><div class="c2wrap">${renderSingleCertCardHtml(items[i], cCfg, st, ctx)}${items[i + 1] ? renderSingleCertCardHtml(items[i + 1], cCfg, st, ctx) : ''}</div></div>`;
      }
    } else {
      items.forEach(x => { pages += `<div class="pg">${renderSingleCertCardHtml(x, cCfg, st, ctx)}</div>`; });
    }
    return css + pages;
  }

  /* ---------- ৭খ. লাইভ সার্টিফিকেট পপ-আপ প্রিভিউ (Shadow DOM — প্রিসেট বাছলেই সাথে সাথে দেখাবে) ---------- */
  let _certPopDirty = false;
  let _certPopShadow = null;
  let _certPopBound = false;

  function sampleCertItem() {
    const aths = scopedAthletes();
    const res = SA.DB.state.results || [];
    const posEn = ['1st', '2nd', '3rd'];
    if (ST.certMode === 'pos' && res.length) {
      for (let i = 0; i < res.length; i++) {
        const r = res[i];
        const w = (r.winners || []).find(x => x.pos >= 1 && x.pos <= 3);
        if (w) {
          const a = aths.find(x => String(x.id) === String(w.pid) || String(x.chest) === String(w.chest));
          return {
            isSample: false,
            item: {
              pid: (a && a.id) || w.pid || '101',
              name: w.name || (a && a.name) || 'Amit Kumar Pal',
              cls: (a && a.cls) || 'V',
              chest: (a && a.chest) || w.chest || '105', serial: 'SA-2026-001',
              school: w.school || (a && a.origin && a.origin.school) || 'Daspur Primary School',
              ev: SA.EVENTS.EN_MAP[r.ev] || r.ev,
              catName: (r.cat === 'boys' ? 'Boys' : r.cat === 'girls' ? 'Girls' : SA.Rules.catLabel(r.cat) || r.cat), secName: r.sec ? (SA.Rules.secLabel(r.cat, r.sec, false) || r.sec) : '', group: r.sec ? (SA.Rules.secLabel(r.cat, r.sec, false) || r.sec) : (SA.Rules.catLabel(r.cat) || r.cat),
              pos: posEn[w.pos - 1] || '1st',
              photo: (a && a.photo_url) || ''
            }
          };
        }
      }
    }
    if (aths.length) {
      const a = aths[0];
      const u = SA.Auth.getUnit(a.unit_id);
      return {
        isSample: false,
        item: {
          pid: a.id,
          name: a.name,
          cls: a.cls || 'V',
          chest: a.chest || '105', serial: 'SA-2026-001',
          school: (a.origin && a.origin.school) || (u && u.name) || 'Daspur Primary School',
          ev: (a.events && a.events.length) ? (SA.EVENTS.EN_MAP[a.events[0]] || a.events[0]) : '100 Metre Race',
          catName: (a.cat === 'boys' ? 'Boys' : a.cat === 'girls' ? 'Girls' : SA.Rules.catLabel(a.cat) || a.cat), secName: a.sec ? (SA.Rules.secLabel(a.cat, a.sec, false) || a.sec) : '', group: a.sec ? (SA.Rules.secLabel(a.cat, a.sec, false) || a.sec) : (SA.Rules.catLabel(a.cat) || a.cat),
          pos: ST.certMode === 'pos' ? '1st' : '',
          photo: a.photo_url || ''
        }
      };
    }
    return {
      isSample: true,
      item: {
        pid: 'SAMPLE-101',
        name: 'Amit Kumar Pal',
        cls: 'V',
        chest: '105', serial: 'SA-2026-001',
        school: 'Daspur Primary School',
        ev: '100 Metre Race',
        catName: 'Boys', secName: 'L.K.G', group: 'L.K.G',
        pos: ST.certMode === 'pos' ? '1st' : '',
        photo: ''
      }
    };
  }

  let _certPopTab = 'design'; // 'design' | 'font' | 'pos' | 'logo'

  function renderCertPopupIntoStage() {
    const stage = $('sa-cert-pop-stage');
    if (!stage) return;
    ensureCertGoogleFontsLoaded();
    const { item, isSample } = sampleCertItem();
    const cCfg = getCertCfg();
    const st = getActiveCertStyle();
    const tpl = ST.certTpl || 'bkss_2027';
    const cardWmm = 287;
    const cardHmm = 193;
    const pxPerMm = 3.779527559;
    const cardPxW = cardWmm * pxPerMm;
    const cardPxH = cardHmm * pxPerMm;
    const box = $('sa-cert-pop-box');
    const maxW = Math.max(260, Math.min(720, (box ? box.clientWidth - 30 : global.innerWidth - 44)));
    const maxH = Math.max(175, Math.min(340, global.innerHeight * 0.42));
    const scale = Math.max(0.22, Math.min(0.65, maxW / cardPxW, maxH / cardPxH));
    const ctx = { tpl, isTwo: false, hd: effHeader(), baseHref: (global.location.href || '').split('#')[0] };

    const innerHtml = `
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alex+Brush&family=Cinzel:wght@600;700;800;900&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Great+Vibes&family=Hind+Siliguri:wght@400;600;700&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,500;0,700;1,500;1,700&family=Noto+Serif:ital,wght@0,600;0,700;0,800;1,600&family=Merriweather:ital,wght@0,400;0,700;1,400&family=Montserrat:wght@600;700;800;900&family=Oswald:wght@600;700&family=Pinyon+Script&family=Playfair+Display:ital,wght@0,700;0,900;1,600;1,700&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Poppins:wght@500;600;700&family=Sacramento&display=swap">
      <style>
        *{box-sizing:border-box}
        .sa-cert-outer{width:${(cardPxW * scale).toFixed(1)}px;height:${(cardPxH * scale).toFixed(1)}px;position:relative;margin:0 auto;box-shadow:0 8px 24px rgba(0,0,0,.38)}
        .sa-cert-inner{width:${cardWmm}mm;height:${cardHmm}mm;transform:scale(${scale.toFixed(4)});transform-origin:top left}
        ${getCertCardCss(tpl, false)}
      </style>
      <div class="sa-cert-outer"><div class="sa-cert-inner">${renderSingleCertCardHtml(item, cCfg, st, ctx)}</div></div>`;

    if (stage.attachShadow) {
      if (!_certPopShadow || _certPopShadow.host !== stage) {
        _certPopShadow = stage.shadowRoot || stage.attachShadow({ mode: 'open' });
      }
      _certPopShadow.innerHTML = innerHtml;
    } else {
      stage.innerHTML = innerHtml;
    }
    const sb = $('sa-cert-pop-src');
    if (sb) sb.textContent = isSample ? 'নমুনা সার্টিফিকেট' : `আসল ডেটা (${item.name})`;
  }

  function ensureCertPopupEl() {
    let pop = $('sa-cert-pop');
    if (!pop) {
      pop = document.createElement('div');
      pop.id = 'sa-cert-pop';
      pop.setAttribute('style', 'position:fixed;inset:0;z-index:2550;display:none;align-items:center;justify-content:center;padding:8px;background:rgba(15,23,42,.80);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)');
      pop.addEventListener('click', e => { if (e.target === pop) SA.Print.closeCertPresetPopup(); });
      document.body.appendChild(pop);
    }
    if (!_certPopBound) {
      _certPopBound = true;
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && $('sa-cert-pop') && $('sa-cert-pop').style.display === 'flex') SA.Print.closeCertPresetPopup();
      });
      global.addEventListener('resize', () => {
        if ($('sa-cert-pop') && $('sa-cert-pop').style.display === 'flex') renderCertPopupIntoStage();
      });
    }
    return pop;
  }

  function buildCertPopControlsHtml() {
    const st = getActiveCertStyle();
    const ty = getCertTypo();
    const rng = (lbl, key, min, max, step, unit) => {
      const val = ty[key] !== undefined ? ty[key] : 0;
      const lid = 'sa-pop-v-' + key;
      return `<div style="background:var(--pale);border:1px solid var(--bd);border-radius:9px;padding:5px 8px">
        <div class="row-between" style="font-size:11px;font-weight:700"><span>${lbl}</span><b id="${lid}" style="color:var(--pri)">${val}${unit}</b></div>
        <input type="range" min="${min}" max="${max}" step="${step}" value="${val}" oninput="SA.Print.livePopupTypo('${key}',+this.value,'${lid}','${unit}')" style="width:100%;margin:2px 0 0;min-height:20px">
      </div>`;
    };

    if (_certPopTab === 'font') {
      return `
        <div style="margin-bottom:7px">
          <label class="mu" style="font-size:11.5px;font-weight:800">✨ ১-ক্লিক ইংলিশ ফন্ট পেয়ার</label>
          <select onchange="SA.Print.applyCertFontPair(this.value,true)" style="min-height:32px;padding:3px 8px;margin:2px 0 6px;font-size:12px">
            <option value="custom"${ty.pair === 'custom' ? ' selected' : ''}>কাস্টম ফন্ট কম্বিনেশন</option>
            ${CERT_FONT_PAIRS.map(fp => `<option value="${fp.id}"${ty.pair === fp.id ? ' selected' : ''}>${SA.esc(fp.label)}</option>`).join('')}
          </select>
        </div>
        <div class="grid-4" style="gap:6px;margin-bottom:7px">
          <div><label class="mu" style="font-size:11px">হেডিং ফন্ট</label><select onchange="SA.Print.livePopupTypo('headFont',this.value,null,null,true)" style="min-height:30px;padding:2px 5px;margin:0;font-size:11.5px">${CERT_FONT_OPTIONS.map(([v, l]) => `<option value="${v}"${ty.headFont === v ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
          <div><label class="mu" style="font-size:11px">সাবহেডিং ফন্ট</label><select onchange="SA.Print.livePopupTypo('subFont',this.value,null,null,true)" style="min-height:30px;padding:2px 5px;margin:0;font-size:11.5px">${CERT_FONT_OPTIONS.map(([v, l]) => `<option value="${v}"${ty.subFont === v ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
          <div><label class="mu" style="font-size:11px">নামের ফন্ট</label><select onchange="SA.Print.livePopupTypo('nameFont',this.value,null,null,true)" style="min-height:30px;padding:2px 5px;margin:0;font-size:11.5px">${CERT_FONT_OPTIONS.map(([v, l]) => `<option value="${v}"${ty.nameFont === v ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
          <div><label class="mu" style="font-size:11px">বডি ফন্ট</label><select onchange="SA.Print.livePopupTypo('bodyFont',this.value,null,null,true)" style="min-height:30px;padding:2px 5px;margin:0;font-size:11.5px">${CERT_FONT_OPTIONS.map(([v, l]) => `<option value="${v}"${ty.bodyFont === v ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
        </div>
        <div class="grid-4" style="gap:6px;margin-bottom:7px">
          ${rng('হেডিং সাইজ', 'headSize', 14, 38, 1, 'px')}
          ${rng('সাবহেডিং সাইজ', 'subSize', 10, 24, 1, 'px')}
          ${rng('নামের সাইজ', 'nameSize', 20, 58, 1, 'px')}
          ${rng('বডি সাইজ', 'bodySize', 10, 24, 1, 'px')}
        </div>
        <div class="grid-4" style="gap:6px;align-items:center">
          ${rng('লাইন স্পেসিং', 'lineHeight', 1.1, 1.9, 0.05, '')}
          <div style="background:var(--pale);border:1px solid var(--bd);border-radius:9px;padding:5px 8px;display:flex;justify-content:space-between;align-items:center"><span style="font-size:11px;font-weight:700">হেডিং রঙ</span><input type="color" value="${ty.headColor || st.pri}" oninput="SA.Print.livePopupTypo('headColor',this.value)" style="width:30px;height:24px;min-height:24px;padding:0;margin:0"></div>
          <div style="background:var(--pale);border:1px solid var(--bd);border-radius:9px;padding:5px 8px;display:flex;justify-content:space-between;align-items:center"><span style="font-size:11px;font-weight:700">নামের রঙ</span><input type="color" value="${ty.nameColor || st.ink}" oninput="SA.Print.livePopupTypo('nameColor',this.value)" style="width:30px;height:24px;min-height:24px;padding:0;margin:0"></div>
          <div style="background:var(--pale);border:1px solid var(--bd);border-radius:9px;padding:5px 8px;display:flex;justify-content:space-between;align-items:center"><span style="font-size:11px;font-weight:700">বডি রঙ</span><input type="color" value="${ty.bodyColor || '#0f172a'}" oninput="SA.Print.livePopupTypo('bodyColor',this.value)" style="width:30px;height:24px;min-height:24px;padding:0;margin:0"></div>
        </div>`;
    }

    if (_certPopTab === 'pos') {
      return `
        <div class="grid-3" style="gap:6px;margin-bottom:7px">
          ${rng('↕️ পুরো লেখা (All)', 'offsetAll', -25, 25, 1, 'mm')}
          ${rng('↕️ হেডিং (উপরে/নিচে)', 'offsetHead', -20, 20, 1, 'mm')}
          ${rng('↕️ সাবহেডিং / ব্যানার', 'offsetSub', -20, 20, 1, 'mm')}
          ${rng('↕️ প্রতিযোগীর নাম', 'offsetName', -20, 20, 1, 'mm')}
          ${rng('↕️ মূল বডি টেক্সট', 'offsetBody', -20, 20, 1, 'mm')}
          ${rng('↕️ দুই সিগনেচার উপরে/নিচে', 'offsetSig', -25, 25, 1, 'mm')}
        </div>
        <div style="font-size:11.5px;font-weight:800;color:var(--h);margin:6px 0 4px">✍️ সিগনেচার ছোট-বড় ও ডানে-বাঁয়ে / উপরে-নিচে</div>
        <div class="grid-3" style="gap:6px;margin-bottom:7px">
          ${rng('🔍 সিগনেচার সাইজ', 'sigScale', 50, 200, 5, '%')}
          ${rng('↔️ বাম সিগনেচার (ডানে/বাঁয়ে)', 'sig1X', -35, 35, 1, 'mm')}
          ${rng('↕️ বাম সিগনেচার (উপরে/নিচে)', 'sig1Y', -25, 25, 1, 'mm')}
          ${rng('↔️ ডান সিগনেচার (ডানে/বাঁয়ে)', 'sig2X', -35, 35, 1, 'mm')}
          ${rng('↕️ ডান সিগনেচার (উপরে/নিচে)', 'sig2Y', -25, 25, 1, 'mm')}
          ${rng('↔️ বাম-ডান মার্জিন (০=অটো)', 'sidePad', 0, 60, 1, 'mm')}
        </div>
        <div style="text-align:right">
          <button type="button" class="b s" onclick="SA.Print.resetCertTypo(true)">↺ সব পজিশন, সিগনেচার ও ফন্ট রিসেট</button>
        </div>`;
    }

    if (_certPopTab === 'logo') {
      return `
        <div style="font-size:11.5px;font-weight:800;color:var(--h);margin-bottom:4px">🏛️ লোগো সাইজ ও পজিশন</div>
        <div class="grid-4" style="gap:6px;margin-bottom:8px">
          <div style="background:var(--pale);border:1px solid var(--bd);border-radius:9px;padding:5px 8px">
            <label class="mu" style="font-size:10.5px;font-weight:700">লোগোর দিক</label>
            <select onchange="SA.Print.livePopupTypo('logoPos',this.value)" style="min-height:26px;padding:1px 4px;margin:2px 0 0;font-size:11px">
              <option value="left"${ty.logoPos === 'left' ? ' selected' : ''}>বামে (Left)</option>
              <option value="center"${ty.logoPos === 'center' ? ' selected' : ''}>মাঝে (Center)</option>
              <option value="right"${ty.logoPos === 'right' ? ' selected' : ''}>ডানে (Right)</option>
            </select>
          </div>
          ${rng('লোগো সাইজ', 'logoSizeMm', 12, 44, 1, 'mm')}
          ${rng('↔️ লোগো ডানে/বাঁয়ে', 'logoX', -40, 40, 1, 'mm')}
          ${rng('↕️ লোগো উপরে/নিচে', 'logoY', -20, 40, 1, 'mm')}
        </div>
        <div style="font-size:11.5px;font-weight:800;color:var(--h);margin-bottom:4px">📱 QR কোড সাইজ ও পজিশন</div>
        <div class="grid-4" style="gap:6px;margin-bottom:6px">
          <div style="background:var(--pale);border:1px solid var(--bd);border-radius:9px;padding:5px 8px">
            <label class="mu" style="font-size:10.5px;font-weight:700">QR কোণের দিক</label>
            <select onchange="SA.Print.livePopupTypo('qrPos',this.value)" style="min-height:26px;padding:1px 4px;margin:2px 0 0;font-size:11px">
              <option value="bottom_right"${ty.qrPos === 'bottom_right' ? ' selected' : ''}>ডান নিচে</option>
              <option value="bottom_left"${ty.qrPos === 'bottom_left' ? ' selected' : ''}>বাম নিচে</option>
              <option value="top_right"${ty.qrPos === 'top_right' ? ' selected' : ''}>ডান উপরে</option>
              <option value="top_left"${ty.qrPos === 'top_left' ? ' selected' : ''}>বাম উপরে</option>
            </select>
          </div>
          ${rng('QR সাইজ', 'qrSizeMm', 14, 34, 1, 'mm')}
          ${rng('↔️ QR ডানে/বাঁয়ে', 'qrX', -40, 40, 1, 'mm')}
          ${rng('↕️ QR উপরে/নিচে', 'qrY', -40, 40, 1, 'mm')}
        </div>
        <div class="row-gap" style="gap:10px;font-size:11.5px;font-weight:700">
          <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox"${ty.showSerial !== false ? ' checked' : ''} onchange="SA.Print.livePopupTypo('showSerial',this.checked)" style="width:14px;height:14px;min-height:14px;margin:0"> Sl. No. দেখান</label>
          <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox"${ty.fullBleed ? ' checked' : ''} onchange="SA.Print.livePopupTypo('fullBleed',this.checked)" style="width:14px;height:14px;min-height:14px;margin:0"> Full-Bleed (0mm)</label>
        </div>`;
    }

    if (_certPopTab === 'pill') {
      const pSt = ty.pillStyle || 'filled';
      return `
        <div class="row-between" style="gap:6px;margin-bottom:7px;padding:6px 8px;border-radius:10px;background:var(--pale);border:1px solid var(--bd)">
          <div class="row-gap" style="gap:4px">
            <span style="font-size:11px;font-weight:800">💊 পিল ডিজাইন:</span>
            ${[
              ['filled', 'ভরাট পিল'],
              ['outline', 'শুধু বর্ডার'],
              ['ribbon', 'রিবন'],
              ['glass', 'সফট গ্লাস'],
              ['plain', 'পিল ছাড়া']
            ].map(([k, lbl]) => `<button type="button" class="b s${pSt === k ? ' on' : ''}" onclick="SA.Print.livePopupTypo('pillStyle','${k}',null,null,false,true)" style="min-height:26px;padding:1px 8px;font-size:11px">${lbl}</button>`).join('')}
          </div>
          <button type="button" class="b s" onclick="SA.Print.livePopupTypo('pillBg','',null,null,false,false);SA.Print.livePopupTypo('pillBorder','',null,null,false,false);SA.Print.livePopupTypo('pillText','',null,null,false,true)" style="min-height:26px;padding:1px 8px;font-size:10.5px">↺ অটো রঙ</button>
        </div>

        <div class="row-gap" style="gap:10px;margin-bottom:8px;font-size:11.5px;font-weight:700;padding:5px 8px;border-radius:9px;background:var(--pale);border:1px solid var(--bd)">
          <span class="mu">পিল থাকবে:</span>
          <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox"${ty.pillOnBanner !== false ? ' checked' : ''} onchange="SA.Print.livePopupTypo('pillOnBanner',this.checked)" style="width:14px;height:14px;min-height:14px;margin:0"> ইভেন্ট ব্যানার</label>
          <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox"${ty.pillOnPos !== false ? ' checked' : ''} onchange="SA.Print.livePopupTypo('pillOnPos',this.checked)" style="width:14px;height:14px;min-height:14px;margin:0"> পজিশন ব্যাজ</label>
          <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox"${ty.pillOnEvent !== false ? ' checked' : ''} onchange="SA.Print.livePopupTypo('pillOnEvent',this.checked)" style="width:14px;height:14px;min-height:14px;margin:0"> ইভেন্টের নাম</label>
          <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox"${ty.pillOnName ? ' checked' : ''} onchange="SA.Print.livePopupTypo('pillOnName',this.checked)" style="width:14px;height:14px;min-height:14px;margin:0"> প্রতিযোগীর নাম</label>
          <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox"${ty.pillOnDate !== false ? ' checked' : ''} onchange="SA.Print.livePopupTypo('pillOnDate',this.checked)" style="width:14px;height:14px;min-height:14px;margin:0"> তারিখ</label>
          <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox"${ty.evLaurel !== false ? ' checked' : ''} onchange="SA.Print.livePopupTypo('evLaurel',this.checked)" style="width:14px;height:14px;min-height:14px;margin:0"> 🌿 লরেল পাতা</label>
        </div>

        <div class="grid-4" style="gap:6px;margin-bottom:7px;align-items:center">
          <div style="background:var(--pale);border:1px solid var(--bd);border-radius:9px;padding:5px 8px;display:flex;justify-content:space-between;align-items:center"><span style="font-size:11px;font-weight:700">পিল ব্যাকগ্রাউন্ড</span><input type="color" value="${ty.pillBg || st.acc}" oninput="SA.Print.livePopupTypo('pillBg',this.value)" style="width:30px;height:24px;min-height:24px;padding:0;margin:0"></div>
          <div style="background:var(--pale);border:1px solid var(--bd);border-radius:9px;padding:5px 8px;display:flex;justify-content:space-between;align-items:center"><span style="font-size:11px;font-weight:700">পিল বর্ডার</span><input type="color" value="${ty.pillBorder || st.pri}" oninput="SA.Print.livePopupTypo('pillBorder',this.value)" style="width:30px;height:24px;min-height:24px;padding:0;margin:0"></div>
          <div style="background:var(--pale);border:1px solid var(--bd);border-radius:9px;padding:5px 8px;display:flex;justify-content:space-between;align-items:center"><span style="font-size:11px;font-weight:700">পিলের লেখা</span><input type="color" value="${ty.pillText || st.dark}" oninput="SA.Print.livePopupTypo('pillText',this.value)" style="width:30px;height:24px;min-height:24px;padding:0;margin:0"></div>
          ${rng('কোণার গোলত্ব', 'pillRadius', 2, 50, 1, 'mm')}
        </div>

        <div class="grid-4" style="gap:6px;margin-bottom:7px">
          ${rng('↕️ ইভেন্ট ব্যানার', 'offsetSub', -20, 20, 1, 'mm')}
          ${rng('↕️ পজিশন পিল', 'offsetPosPill', -15, 15, 1, 'mm')}
          ${rng('↕️ ইভেন্ট পিল', 'offsetEvPill', -15, 15, 1, 'mm')}
          ${rng('↕️ তারিখ পিল', 'offsetDate', -15, 15, 1, 'mm')}
        </div>

        <div class="grid-3" style="gap:6px;align-items:center;padding:6px 8px;border-radius:10px;background:var(--pale);border:1px dashed var(--acc)">
          <label style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:800;cursor:pointer">
            <input type="checkbox"${ty.backdropOn ? ' checked' : ''} onchange="SA.Print.livePopupTypo('backdropOn',this.checked)" style="width:15px;height:15px;min-height:15px;margin:0">
            ✨ মূল লেখার পেছনে স্বচ্ছ ব্যাকড্রপ
          </label>
          ${rng('ব্যাকড্রপ স্বচ্ছতা', 'backdropOpacity', 20, 95, 5, '%')}
          <div style="display:flex;justify-content:space-between;align-items:center;padding:0 4px"><span style="font-size:11px;font-weight:700">ব্যাকড্রপ রঙ</span><input type="color" value="${ty.backdropColor || '#FFFFFF'}" oninput="SA.Print.livePopupTypo('backdropColor',this.value)" style="width:30px;height:24px;min-height:24px;padding:0;margin:0"></div>
        </div>`;
    }

    // default tab: 'design'
    return `
      <div style="display:flex;gap:4px;overflow-x:auto;padding-bottom:6px;margin-bottom:6px">
        ${CERT_TEMPLATES.map(t => `<button type="button" class="b s${ST.certTpl === t.id ? ' on' : ''}" onclick="SA.Print.setCertPopupOpt('certTpl','${t.id}')" style="flex-shrink:0;min-height:28px;padding:2px 8px;font-size:11px">${t.icon} ${SA.esc(t.label)}</button>`).join('')}
      </div>
      <div class="row-between" style="gap:6px;margin-bottom:6px;padding:5px 8px;border-radius:10px;background:var(--pale);border:1px solid var(--bd)">
        <div class="row-gap" style="gap:4px">
          <span style="font-size:11px;font-weight:800">🖼️ বর্ডার:</span>
          <button type="button" class="b s${(ty.borderStyle || 'double_gold') === 'double_gold' ? ' on' : ''}" onclick="SA.Print.livePopupTypo('borderStyle','double_gold',null,null,false,true)" style="min-height:26px;padding:1px 7px;font-size:11px">ডাবল গোল্ড</button>
          <button type="button" class="b s${ty.borderStyle === 'ornate_corner' ? ' on' : ''}" onclick="SA.Print.livePopupTypo('borderStyle','ornate_corner',null,null,false,true)" style="min-height:26px;padding:1px 7px;font-size:11px">ওর্নেট কর্নার</button>
          <button type="button" class="b s${ty.borderStyle === 'sleek_thin' ? ' on' : ''}" onclick="SA.Print.livePopupTypo('borderStyle','sleek_thin',null,null,false,true)" style="min-height:26px;padding:1px 7px;font-size:11px">স্লিক থিন</button>
          <button type="button" class="b s${ty.borderStyle === 'none' ? ' on' : ''}" onclick="SA.Print.livePopupTypo('borderStyle','none',null,null,false,true)" style="min-height:26px;padding:1px 7px;font-size:11px">বন্ধ</button>
        </div>
        <div class="row-gap" style="gap:4px">
          <button type="button" class="b s${ST.certMode === 'pos' ? ' on' : ''}" onclick="SA.Print.setCertPopupOpt('certMode','pos')" style="min-height:26px;padding:1px 7px;font-size:11px">🏆 Achievement</button>
          <button type="button" class="b s${ST.certMode === 'par' ? ' on' : ''}" onclick="SA.Print.setCertPopupOpt('certMode','par')" style="min-height:26px;padding:1px 7px;font-size:11px">🎖️ Participation</button>
        </div>
      </div>
      <div class="grid-3" style="gap:6px;margin-bottom:6px">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:4px 8px;border-radius:9px;background:var(--pale);border:1px solid var(--bd)">
          <div><div style="font-size:11px;font-weight:800;color:var(--h)">🎨 মূল / রিবন</div><div id="sa-cert-hex-pri" style="font-size:10px;font-family:monospace;color:var(--mu)">${st.pri.toUpperCase()}</div></div>
          <input type="color" value="${st.pri}" oninput="SA.Print.liveCertCustomColor('pri',this.value)" onchange="SA.Print.liveCertCustomColor('pri',this.value,true)" style="width:30px;height:26px;min-height:26px;padding:1px;margin:0;border-radius:6px;cursor:pointer">
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;padding:4px 8px;border-radius:9px;background:var(--pale);border:1px solid var(--bd)">
          <div><div style="font-size:11px;font-weight:800;color:var(--h)">✨ বর্ডার / গোল্ড</div><div id="sa-cert-hex-acc" style="font-size:10px;font-family:monospace;color:var(--mu)">${st.acc.toUpperCase()}</div></div>
          <input type="color" value="${st.acc}" oninput="SA.Print.liveCertCustomColor('acc',this.value)" onchange="SA.Print.liveCertCustomColor('acc',this.value,true)" style="width:30px;height:26px;min-height:26px;padding:1px;margin:0;border-radius:6px;cursor:pointer">
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;padding:4px 8px;border-radius:9px;background:var(--pale);border:1px solid var(--bd)">
          <div><div style="font-size:11px;font-weight:800;color:var(--h)">🖼️ ব্যাকগ্রাউন্ড</div><div id="sa-cert-hex-bg" style="font-size:10px;font-family:monospace;color:var(--mu)">${st.bg.toUpperCase()}</div></div>
          <input type="color" value="${st.bg}" oninput="SA.Print.liveCertCustomColor('bg',this.value)" onchange="SA.Print.liveCertCustomColor('bg',this.value,true)" style="width:30px;height:26px;min-height:26px;padding:1px;margin:0;border-radius:6px;cursor:pointer">
        </div>
      </div>
      <div style="display:flex;gap:5px;overflow-x:auto;padding:3px 2px 5px;border-top:1px dashed var(--bd)">
        ${CERT_COLOR_PRESETS.map(p => {
          const isOn = st.presetId === p.id;
          return `<button type="button" onclick="SA.Print.applyCertPreset('${p.id}',true)" title="${SA.esc(p.name)}" style="flex-shrink:0;padding:3px;border-radius:7px;border:${isOn ? '2px solid var(--acc)' : '1px solid var(--bd)'};background:${isOn ? 'var(--hv)' : 'transparent'};cursor:pointer"><span style="width:24px;height:18px;border-radius:4px;background:${p.bg};border:3px solid ${p.pri};box-shadow:inset 0 0 0 1.5px ${p.acc};display:block"></span></button>`;
        }).join('')}
      </div>`;
  }

  function refreshCertPopupUi() {
    const pop = ensureCertPopupEl();
    const st = getActiveCertStyle();
    const idx = CERT_COLOR_PRESETS.findIndex(p => p.id === st.presetId);
    pop.style.display = 'flex';
    pop.innerHTML = `
      <div id="sa-cert-pop-box" style="width:100%;max-width:780px;max-height:95vh;display:flex;flex-direction:column;background:var(--cd-solid);color:var(--tx);border:2px solid var(--acc);border-radius:18px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.60)">
        <div style="padding:10px 14px;border-bottom:1px solid var(--bd);flex-shrink:0">
          <div class="row-between" style="gap:8px;margin-bottom:7px">
            <div class="row-gap" style="gap:6px">
              <b style="font-size:14.5px;color:var(--h)">🎓 লাইভ সার্টিফিকেট স্টুডিও</b>
              <span class="badge ok" id="sa-cert-pop-src" style="font-size:10.5px">নমুনা সার্টিফিকেট</span>
              <span class="badge info" style="font-size:10.5px">${SA.esc(st.name)}${idx >= 0 ? ` (${idx + 1}/${CERT_COLOR_PRESETS.length})` : ''}</span>
            </div>
            <div class="row-gap" style="gap:5px">
              <button type="button" class="b s" onclick="SA.Print.closeCertPresetPopup(true)" style="min-height:28px;padding:2px 9px;font-size:11.5px">👁️ A4 প্রিভিউ</button>
              <button type="button" class="b p s" onclick="SA.Print.closeCertPresetPopup()" style="min-height:28px;padding:2px 10px;font-size:11.5px">✓ সেভ ও বন্ধ</button>
            </div>
          </div>
          <div style="display:flex;align-items:center;justify-content:center;padding:8px 6px;border-radius:12px;background:radial-gradient(circle at 50% 40%,rgba(148,163,184,.26),rgba(51,65,85,.38));border:1px solid var(--bd);min-height:170px">
            <div id="sa-cert-pop-stage"></div>
          </div>
          <div class="row-gap" style="gap:5px;margin-top:8px">
            <button type="button" class="b s${_certPopTab === 'design' ? ' on' : ''}" onclick="SA.Print.setCertPopTab('design')" style="min-height:29px;padding:2px 10px;font-size:11.5px">🎨 ডিজাইন ও বর্ডার</button>
            <button type="button" class="b s${_certPopTab === 'font' ? ' on' : ''}" onclick="SA.Print.setCertPopTab('font')" style="min-height:29px;padding:2px 10px;font-size:11.5px">🔤 ফন্ট ও সাইজ</button>
            <button type="button" class="b s${_certPopTab === 'pos' ? ' on' : ''}" onclick="SA.Print.setCertPopTab('pos')" style="min-height:29px;padding:2px 10px;font-size:11.5px">↕️ পজিশন (উপরে-নিচে)</button>
            <button type="button" class="b s${_certPopTab === 'logo' ? ' on' : ''}" onclick="SA.Print.setCertPopTab('logo')" style="min-height:29px;padding:2px 10px;font-size:11.5px">🏛️ লোগো ও QR</button>
            <button type="button" class="b s${_certPopTab === 'pill' ? ' on' : ''}" onclick="SA.Print.setCertPopTab('pill')" style="min-height:29px;padding:2px 10px;font-size:11.5px">💊 পিল ও ব্যাকড্রপ</button>
          </div>
        </div>
        <div id="sa-cert-pop-controls" style="padding:10px 14px 12px;overflow-y:auto;flex:1">
          ${buildCertPopControlsHtml()}
        </div>
      </div>`;
    if (typeof global.requestAnimationFrame === 'function') {
      global.requestAnimationFrame(renderCertPopupIntoStage);
    } else {
      renderCertPopupIntoStage();
    }
  }

  /* ---------- ৮. ট্যাব ৩ (মাঠ ও শিট) ও ট্যাব ৬ (সার্টিফিকেট) UI রেন্ডারার ---------- */
  function renderFieldTab() {
    const allEv = SA.Rules.allEvents();
    if (ST.evIdx >= allEv.length) ST.evIdx = 0;

    const sub = `
      <div class="subtabs">
        <button type="button" class="b s${ST.fieldSub === 'chest' ? ' on' : ''}" onclick="SA.Print.setFieldSub('chest')">🪪 চেস্ট কার্ড ও কালার</button>
        <button type="button" class="b s${ST.fieldSub === 'flow' ? ' on' : ''}" onclick="SA.Print.setFieldSub('flow')">🎯 QR কন্ট্রোল ও কলিং ফ্লো</button>
        <button type="button" class="b s${ST.fieldSub === 'sheets' ? ' on' : ''}" onclick="SA.Print.setFieldSub('sheets')">📄 ইভেন্ট শিট</button>
        <button type="button" class="b s${ST.fieldSub === 'sched' ? ' on' : ''}" onclick="SA.Print.setFieldSub('sched')">📅 মাস্টার শিডিউল</button>
        <button type="button" class="b s${ST.fieldSub === 'eknojor' ? ' on' : ''}" onclick="SA.Print.setFieldSub('eknojor')">👁️ এক নজর তালিকা</button>
        <button type="button" class="b s${ST.fieldSub === 'blind' ? ' on' : ''}" onclick="SA.Print.setFieldSub('blind')">🎨 ব্লাইন্ড জাজিং</button>
        <button type="button" class="b s${ST.fieldSub === 'gym' ? ' on' : ''}" onclick="SA.Print.setFieldSub('gym')">🤸 জিমন্যাস্টিক্স</button>
        <button type="button" class="b s${ST.fieldSub === 'livejudge' ? ' on' : ''}" onclick="SA.Print.setFieldSub('livejudge')">📱 লাইভ জাজিং</button>
      </div>`;

    let body = '';
    if (ST.fieldSub === 'chest') {
      body = renderChestPrintControls({ noPvHost: true });
    } else if (ST.fieldSub === 'flow') {
      body = `
        <div class="unit-card" style="background:var(--pale)">
          <h3 style="margin:0 0 6px">🏷️ জোন-ভিত্তিক বড় QR কন্ট্রোল কার্ড প্রিন্ট (ভুল স্ক্যান প্রতিরোধ)</h3>
          <p class="mu" style="margin:0 0 8px">অনেক পাতা না উল্টে ট্র্যাক, জাম্পিং/ফিল্ড, যোগা-জিম ও সাংস্কৃতিকের জন্য আলাদা বড় QR কার্ড প্রিন্ট করে অফিস, কলিং ও জাজ টেবিলে রাখুন। প্রতিটি QR-এর চারপাশে চওড়া সাদা জায়গা থাকবে।</p>
          <div class="grid-3">
            <select onchange="SA.Print.setSheetOpt('qrZone',this.value)">
              <option value="master"${ST.qrZone === 'master' ? ' selected' : ''}>📅 মাস্টার শিডিউল ক্রমে পরপর সব QR (#১, #২, #৩...)</option>
              <option value="all"${ST.qrZone === 'all' ? ' selected' : ''}>📚 জোন অনুযায়ী ভাগ (মাস্টার ক্রমেই সাজানো)</option>
              ${(SA.EVENTS.ZONES || []).map(z => `<option value="${z.id}"${ST.qrZone === z.id ? ' selected' : ''}>${z.icon} শুধু ${SA.esc(z.label)}</option>`).join('')}
            </select>
            <select onchange="SA.Print.setSheetOpt('qrPerPage',+this.value)">
              <option value="4"${ST.qrPerPage === 4 ? ' selected' : ''}>A4-এ ৪টি বড় কার্ড (২×২ — সর্বোচ্চ দূরত্ব)</option>
              <option value="6"${ST.qrPerPage === 6 ? ' selected' : ''}>A4-এ ৬টি কার্ড (২×৩)</option>
            </select>
            <button type="button" class="b p" onclick="SA.Print.previewZoneQrCards()">👁️ QR কন্ট্রোল কার্ড প্রিভিউ ও প্রিন্ট</button>
          </div>
        </div>
        ${SA.CallingFlow ? SA.CallingFlow.renderCallingFlowUI() : ''}`;
    } else if (ST.fieldSub === 'livejudge') {
      const jQrBar = `<div class="row-between" style="padding:7px 10px;margin-bottom:8px;border-radius:10px;background:var(--pale);border:1px solid var(--acc);flex-wrap:wrap;gap:6px"><b style="color:var(--h);font-size:13.5px">⚖️ বিচারক QR স্ক্যানার</b><div class="row-gap" style="gap:6px"><button type="button" class="b s p" onclick="SA.QR && SA.QR.openScanner('event')">📷 ইভেন্ট QR স্ক্যান</button><button type="button" class="b s" onclick="SA.QR && SA.QR.openScanner('auto')">📷 চেস্ট QR স্ক্যান</button></div></div>`;
      body = jQrBar + (SA.JudgeLive ? SA.JudgeLive.renderJudgeConsole() : '');
    } else if (ST.fieldSub === 'eknojor') {
      const tl = SA.Rules.getScheduleTimeline(false).filter(x => x.kind === 'event');
      const aths = scopedAthletes();
      body = `
        <div class="row-between" style="margin-bottom:10px">
          <div>
            <h2 style="margin:0">👁️ এক নজর তালিকা (মাস্টার শিডিউল অনুযায়ী)</h2>
            <div class="mu">বিভাগ → প্রতিযোগিতা (ইভেন্ট) অনুযায়ী ক্রমিক নং, প্রতিযোগীর নাম ও চেস্ট নম্বর।</div>
          </div>
          <div class="row-gap">
            <button type="button" class="b p s" onclick="SA.Print.previewEkNojor()">🖨️ A4 প্রিভিউ ও প্রিন্ট</button>
          </div>
        </div>
        ${tl.length ? tl.map(it => {
          const list = aths
            .filter(a => a.cat === it.cat && String(a.sec || '') === String(it.sec || '') && (a.events || []).includes(it.ev))
            .sort(cmpChest);
          const divLbl = `${SA.Rules.catLabel(it.cat)}${it.sec ? ' ' + SA.Rules.secLabel(it.cat, it.sec) : ''}`;
          return `
            <div class="unit-card" style="margin-bottom:10px;padding:10px">
              <div class="row-between" style="margin-bottom:6px">
                <div>
                  <span class="badge info">#${it.seqNo}</span>
                  <b style="color:var(--h);margin-left:4px">বিভাগ: ${SA.esc(divLbl)}</b>
                  <span style="margin:0 6px;color:var(--mu)">|</span>
                  <b>প্রতিযোগিতা: ${SA.esc(it.ev)}</b>
                </div>
                <span class="badge ok">${list.length} জন</span>
              </div>
              ${list.length ? `
                <div class="tw">
                  <table>
                    <tr><th style="width:12%;text-align:center">ক্রমিক নং</th><th>প্রতিযোগীর নাম</th><th style="width:20%;text-align:center">চেস্ট নং</th></tr>
                    ${list.map((a, idx) => `
                      <tr>
                        <td style="text-align:center">${idx + 1}</td>
                        <td><b>${SA.esc(a.name_bn || a.name || '')}</b>${a.name_bn && a.name ? ' <span class="mu">(' + SA.esc(a.name) + ')</span>' : ''}</td>
                        <td style="text-align:center;font-weight:800">${SA.esc(a.chest || '—')}</td>
                      </tr>`).join('')}
                  </table>
                </div>` : '<div class="mu" style="font-size:12px">এই ইভেন্টে এখনো কোনো প্রতিযোগী নেই।</div>'}
            </div>`;
        }).join('') : '<p class="mu">মাস্টার শিডিউলে কোনো ইভেন্ট পাওয়া যায়নি।</p>'}`;
    } else if (ST.fieldSub === 'sched') {
      const ms = SA.Rules.getMasterSchedule();
      const tlAll = SA.Rules.getScheduleTimeline(true);
      const aths = scopedAthletes();
      const countFor = it => it.kind !== 'event' ? 0 : aths.filter(a => a.cat === it.cat && (a.sec || '') === (it.sec || '') && (a.events || []).includes(it.ev)).length;
      const doneCnt = tlAll.filter(x => !x.hidden && x.status === 'done').length;
      const runCnt = tlAll.filter(x => !x.hidden && (x.status === 'running' || x.status === 'calling')).length;
      const visCnt = tlAll.filter(x => !x.hidden).length;

      body = `
        <div class="row-between">
          <div>
            <h2 style="margin:0">📅 ইন্টারঅ্যাক্টিভ মাস্টার শিডিউল এডিটর (সম্পূর্ণ অ্যাপ সিঙ্কড)</h2>
            <div class="mu">এখানে ১, ২, ৩... ক্রম সাজালে <b>QR কার্ড প্রিন্ট, মাইক ঘোষণা, কলিং লিস্ট, ইভেন্ট শিট ও লাইভ জাজিং</b>—সব জায়গায় একই ক্রমে অটো-সিঙ্ক থাকবে।</div>
          </div>
          <div class="row-gap">
            <span class="badge ok">✅ সম্পন্ন: ${doneCnt}/${visCnt}</span>
            ${runCnt ? `<span class="badge warn">🔴 সক্রিয়: ${runCnt}</span>` : ''}
            <button type="button" class="b s ${ms.locked ? 'd' : 'p'}" onclick="SA.Print.toggleMsLock()" title="ভুলবশত ডিলিট বা পরিবর্তন আটকাতে পিন দিয়ে লক/আনলক করুন">${ms.locked ? '🔒 লকড (খুলুন PIN)' : '🔓 শিডিউল লক করুন'}</button>
          </div>
        </div>

        <div class="unit-card" style="background:var(--pale);margin-top:10px">
          <div class="grid-4">
            <div>
              <label class="mu">ডিফল্ট তারিখ (দিন ১)</label>
              <input id="ms-start-date" type="date" value="${SA.esc(SA.SchedDates.getStartDate())}" onchange="SA.Print.setMsStartDate(this.value)">
            </div>
            <div>
              <label class="mu">শুরুর সময় (Start Time)</label>
              <input id="ms-start-time" type="time" value="${SA.esc(ms.startTime || '10:30')}" onchange="SA.Print.setMsConfig('startTime',this.value)">
            </div>
            <div>
              <label class="mu">প্রতি স্লটের ব্যবধান (মিনিট)</label>
              <select onchange="SA.Print.setMsConfig('slotMins',+this.value)">
                ${[5, 10, 15, 20, 30].map(m => `<option value="${m}"${Number(ms.slotMins) === m ? ' selected' : ''}>${m} মিনিট</option>`).join('')}
              </select>
            </div>
            <div class="row-gap" style="align-items:flex-end;padding-bottom:8px;flex-wrap:wrap">
              <button type="button" class="b s p" onclick="SA.Print.sortMsBySerial()" title="পাশের সিরিয়াল নম্বর বক্সে লেখা ক্রম অনুযায়ী সাজান"${ms.locked ? ' disabled' : ''}>🔢 সিরিয়াল সাজান</button>
              <button type="button" class="b s p" onclick="SA.Print.sortMsByDateTime()" title="তারিখ ও সময় অনুযায়ী সব ইভেন্ট স্বয়ংক্রিয়ভাবে পরপর সাজান"${ms.locked ? ' disabled' : ''}>🕒 তারিখ-সময় সাজান</button>
              <button type="button" class="b s p" onclick="SA.Print.previewScheduleCompact()" title="একটিই A4 পাতায় ২-কলামে ৪০–৫০টি ইভেন্ট প্রিন্ট">🖨️ ১-পাতা কমপ্যাক্ট A4</button>
              <button type="button" class="b s" onclick="SA.Print.previewSchedule()">📋 বিস্তারিত A4</button>
              <button type="button" class="b s" onclick="SA.Print.setSheetOpt('qrZone','master');SA.Print.previewZoneQrCards()">🏷️ QR প্রিন্ট</button>
              <button type="button" class="b s d" onclick="SA.Print.resetMsOrder()" title="মূল ডিফল্ট ক্রমে ফিরিয়ে আনুন">↺</button>
            </div>
          </div>

          ${(() => {
            const allDates = SA.SchedDates.getAllDates();
            if (!ST.schedPickDate || !allDates.includes(ST.schedPickDate)) ST.schedPickDate = allDates[0] || '';
            const selD = ST.schedPickDate;
            const visibleItems = tlAll.filter(x => !x.hidden);
            return `
            <div style="border-top:1px dashed var(--bd);margin-top:8px;padding-top:8px">
              <div class="row-between" style="gap:6px;flex-wrap:wrap;margin-bottom:6px">
                <b style="color:var(--h);font-size:13px">📅 তারিখ অনুযায়ী ইভেন্ট নির্ধারণ (২/৩ দিনের খেলার জন্য — কলিং-এ অটো আলাদা হবে)</b>
                <div class="row-gap" style="gap:5px">
                  <input id="ms-new-date-in" type="date" style="width:auto;min-height:28px;padding:2px 6px;margin:0;font-size:12px">
                  <button type="button" class="b s p" onclick="SA.Print.addMsDate()">+ তারিখ যোগ</button>
                </div>
              </div>
              ${allDates.length ? `
                <div class="row-gap" style="gap:6px;margin-bottom:6px;align-items:center">
                  <span class="mu" style="font-size:12px;font-weight:700">তারিখ বাছুন:</span>
                  <select onchange="SA.Print.setSchedPickDate(this.value)" style="width:auto;min-height:30px;padding:2px 8px;margin:0;font-size:12.5px;font-weight:700">
                    ${allDates.map((d, di) => `<option value="${SA.esc(d)}"${d === selD ? ' selected' : ''}>দিন ${di + 1} — ${SA.esc(SA.SchedDates.fmt(d))}</option>`).join('')}
                  </select>
                  <button type="button" class="b s" onclick="SA.Print.previewScheduleCompact('${SA.esc(selD)}')" style="min-height:28px;font-size:11.5px">🖨️ শুধু এই দিনের শিডিউল</button>
                  <button type="button" class="b s d" onclick="SA.Print.deleteMsDate('${SA.esc(selD)}')" style="min-height:28px;font-size:11.5px" title="ভুল করে যোগ করা এই তারিখটি তালিকা থেকে পুরোপুরি মুছে ফেলুন">🗑️ এই তারিখ মুছুন</button>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:5px;max-height:135px;overflow-y:auto;padding:6px;border-radius:8px;background:var(--cd-solid);border:1px solid var(--bd)">
                  ${visibleItems.map(it => {
                    const k = SA.SchedDates.itemKey(it);
                    const curD = SA.SchedDates.getItemDate(it);
                    const isChecked = curD === selD;
                    const otherDay = (curD && curD !== selD) ? SA.SchedDates.dayIndexOf(curD) : 0;
                    const lbl = it.kind === 'break'
                      ? `⏸️ ${it.title}`
                      : `${it.ev} (${SA.Rules.catLabel(it.cat)}${it.sec ? ' ' + SA.Rules.secLabel(it.cat, it.sec, false) : ''})`;
                    return `<label style="display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border-radius:7px;border:1px solid ${isChecked ? 'var(--acc)' : 'var(--bd)'};background:${isChecked ? 'var(--hv)' : 'var(--pale)'};font-size:11.5px;font-weight:700;cursor:pointer">
                      <input type="checkbox"${isChecked ? ' checked' : ''} onchange="SA.Print.toggleMsDateItem('${SA.esc(k)}','${SA.esc(selD)}',this.checked)" style="width:14px;height:14px;min-height:14px;margin:0;accent-color:var(--pri)">
                      <span>${SA.esc(lbl)}</span>
                      ${otherDay ? `<span class="badge warn" style="font-size:9.5px;padding:1px 4px">দিন ${otherDay}</span>` : ''}
                    </label>`;
                  }).join('')}
                </div>` : `<div class="mu" style="font-size:12px">ওপরে <b>ডিফল্ট তারিখ (দিন ১)</b> বা <b>+ তারিখ যোগ</b> দিয়ে ২য়/৩য় দিনের তারিখ যুক্ত করলে এখানে ড্রপডাউন থেকে ওই দিনের ইভেন্টগুলোতে টিক দিতে পারবেন।</div>`}
            </div>`;
          })()}

          <div style="border-top:1px dashed var(--bd);margin-top:8px;padding-top:8px">
            <div class="row-between" style="flex-wrap:wrap;gap:6px;margin-bottom:6px">
              <div>
                <b style="color:var(--h);font-size:13px">📊 এক্সেল দিয়ে মাস্টার শিডিউল সাজান (অটো চেস্ট নম্বর ও ক্ল্যাশ সিঙ্কড)</b>
                <div class="mu" style="font-size:11.5px">টেমপ্লেট ডাউনলোড করে এক্সেলে সারি ওপরে-নিচে সাজিয়ে, তারিখ (DD-MM-YYYY) ও সময় বসিয়ে আপলোড করলেই পুরো শিডিউল অটো সাজানো হয়ে যাবে।</div>
              </div>
              <div class="row-gap" style="flex-wrap:wrap;gap:6px;align-items:center">
                <button type="button" class="b s p" onclick="SA.Print.downloadScheduleTemplate()">📄 শিডিউল এক্সেল টেমপ্লেট (.xlsx)</button>
                <label class="b s" style="cursor:pointer;margin:0">
                  📥 এক্সেল শিডিউল আপলোড
                  <input type="file" accept=".xlsx,.xls,.csv" style="display:none" onchange="SA.Print.importScheduleExcel(this)">
                </label>
              </div>
            </div>
          </div>

          <div style="border-top:1px dashed var(--bd);margin-top:6px;padding-top:8px">
            <div class="mu" style="font-weight:700;margin-bottom:4px">➕ শিডিউলে নতুন বিরতি / উদ্বোধন / বিশেষ পর্ব যোগ করুন:</div>
            <div class="grid-3">
              <input id="ms-brk-title" placeholder="পর্বের নাম (যেমন: টিফিন বিরতি / উদ্বোধন / পুরস্কার বিতরণ)">
              <input id="ms-brk-sub" placeholder="সংক্ষিপ্ত বিবরণ (ঐচ্ছিক, যেমন: সকাল ১০:০০টায়)">
              <div class="row-gap" style="align-items:center">
                <button type="button" class="b s p" onclick="SA.Print.addMsBreak()">➕ যোগ করুন</button>
                <button type="button" class="b s" onclick="SA.Print.quickAddMsBreak('উদ্বোধন ও পতাকা উত্তোলন')">🇮🇳 উদ্বোধন</button>
                <button type="button" class="b s" onclick="SA.Print.quickAddMsBreak('টিফিন ও পানীয় জল বিরতি')">🥤 টিফিন</button>
                <button type="button" class="b s" onclick="SA.Print.quickAddMsBreak('পুরস্কার বিতরণী ও সমাপ্তি')">🏆 পুরস্কার</button>
              </div>
            </div>
          </div>
        </div>

        <div class="tw" style="margin-top:8px">
          <table>
            <tr><th style="width:5%">ক্রম</th><th style="width:14%">তারিখ</th><th style="width:12%">সময়</th><th>ইভেন্ট / পর্ব ও জোন</th><th style="width:8%">প্রতিযোগী</th><th style="width:10%">অবস্থা</th><th style="width:22%">ক্রম বদল ও অ্যাকশন</th></tr>
            ${tlAll.map((it, idx) => {
              const isBrk = it.kind === 'break';
              const zObj = isBrk ? { icon: '⏸️', label: 'বিশেষ/বিরতি' } : SA.Rules.zoneObj(it.zone || SA.Rules.zoneOf(it.cat, it.ev));
              const cnt = countFor(it);
              const stMap = { pending: ['', '⬜ বাকি'], calling: ['warn', '🟡 কলিং'], running: ['info', '🔵 চলছে'], done: ['ok', '✅ শেষ'] };
              const [bCls, stLbl] = stMap[it.status] || stMap.pending;
              let clashHtml = '';
              if (!isBrk && !it.hidden && idx > 0) {
                const prev = tlAll[idx - 1];
                if (prev && prev.kind === 'event' && !prev.hidden) {
                  const prevSet = new Set(aths.filter(a => a.cat === prev.cat && (a.sec || '') === (prev.sec || '') && (a.events || []).includes(prev.ev)).map(a => a.chest).filter(Boolean));
                  const common = aths.filter(a => a.cat === it.cat && (a.sec || '') === (it.sec || '') && (a.events || []).includes(it.ev) && a.chest && prevSet.has(a.chest)).map(a => a.chest);
                  if (common.length) clashHtml = `<div style="color:var(--err);font-size:11.5px;font-weight:700">⚠️ #${prev.seqNo}-এর সাথে ক্ল্যাশ: চেস্ট ${SA.esc(common.join(', '))}</div>`;
                }
              }
              return `<tr style="${it.hidden ? 'opacity:0.45' : isBrk ? 'background:rgba(245,158,11,0.10)' : ''}">
                <td style="text-align:center">
                  ${it.hidden ? '<span class="mu">—</span>' : `<input type="number" min="1" class="ms-sl-in" data-raw-idx="${it.rawIdx}" value="${it.seqNo}"${ms.locked ? ' disabled' : ''} style="width:52px;min-height:28px;padding:2px 4px;margin:0;text-align:center;font-weight:800;font-size:12px" title="সিরিয়াল নম্বর লিখে ওপরে «🔢 সিরিয়াল সাজান» চাপুন">`}
                </td>
                <td>
                  <input type="date" value="${SA.esc(SA.SchedDates.getItemDate(it))}" style="min-height:30px;padding:2px 4px;margin:0;font-size:11.5px" onchange="SA.Print.setMsCustomDate(${it.rawIdx},this.value)" title="এই ইভেন্টের তারিখ বাছুন (২/৩ দিনের খেলার জন্য)">
                </td>
                <td>
                  <input value="${SA.esc(it.customTime || '')}" placeholder="${SA.esc(it.autoTime)}" style="min-height:30px;padding:3px 6px;margin:0;font-size:12px" onchange="SA.Print.setMsCustomTime(${it.rawIdx},this.value)" title="নিজস্ব সময় লিখুন (ফাঁকা রাখলে অটো সময় দেখাবে)">
                </td>
                <td>
                  ${isBrk
                    ? `<b>${zObj.icon} ${SA.esc(it.title)}</b>${it.subtitle ? `<br><span class="mu">${SA.esc(it.subtitle)}</span>` : ''}`
                    : `<b>${SA.esc(it.ev)}</b> <span class="badge">${SA.esc(SA.Rules.catLabel(it.cat))}${it.sec ? ' ' + SA.esc(SA.Rules.secLabel(it.cat, it.sec, false)) : ''}</span> <span class="mu" style="font-size:11.5px">${zObj.icon} ${SA.esc(zObj.label)}</span>${clashHtml}`}
                </td>
                <td style="text-align:center"><b>${isBrk ? '—' : cnt}</b></td>
                <td style="text-align:center">
                  <button type="button" class="badge ${bCls}" style="cursor:pointer" onclick="SA.Print.cycleMsStatus(${it.rawIdx})" title="ট্যাপ করে অবস্থা বদলান (বাকি → কলিং → চলছে → শেষ)">${stLbl}</button>
                </td>
                <td style="white-space:nowrap">
                  <button type="button" class="b s" onclick="SA.Print.moveMsItem(${it.rawIdx},-1)"${it.rawIdx === 0 ? ' disabled' : ''} title="ওপরে তুলুন">⬆️</button>
                  <button type="button" class="b s" onclick="SA.Print.moveMsItem(${it.rawIdx},1)"${it.rawIdx === ms.items.length - 1 ? ' disabled' : ''} title="নিচে নামান">⬇️</button>
                  ${!isBrk ? `<button type="button" class="b s p" onclick="SA.Print.jumpMsToMic('${SA.esc(it.cat)}','${SA.esc(it.sec || '')}','${SA.esc(it.ev)}')" title="সরাসরি মাইক কলিং রুমে খুলুন">📢</button>` : ''}
                  ${isBrk
                    ? `<button type="button" class="b s d" onclick="SA.Print.deleteMsItem(${it.rawIdx})" title="মুছুন">🗑</button>`
                    : `<button type="button" class="b s" onclick="SA.Print.toggleMsHide(${it.rawIdx})" title="${it.hidden ? 'আবার দেখান' : 'শিডিউল থেকে লুকান'}">${it.hidden ? '👁️' : '🙈'}</button>`}
                </td>
              </tr>`;
            }).join('')}
          </table>
        </div>`;
    } else if (ST.fieldSub === 'blind') {
      const bItems = getBlindAthletes(ST.blindSec, ST.blindEv, false);
      body = `
        <h2>🎨 সাংস্কৃতিক ব্লাইন্ড জাজিং (অঙ্কন / আবৃত্তি — ডায়নামিক সারি ও মাল্টি-পেজ A4)</h2>
        <p class="mu">বাইরে থেকে নাম ও চেস্ট নম্বর সম্পূর্ণ গোপন রেখে যতজন প্রতিযোগী যুক্ত হবে সবার জন্য স্বয়ংক্রিয় কোড (<b>ক: A–L, A1...</b> এবং <b>খ: M–Z, B1...</b>), স্ক্যানযোগ্য QR স্টিকার এবং তেরঙা লেটারহেডযুক্ত মাল্টি-পেজ A4 শিট তৈরি হবে।</p>
        <div class="grid-3">
          <div>
            <label class="mu">সাংস্কৃতিক উপ-বিভাগ</label>
            <select onchange="SA.Print.setBlind('blindSec',this.value)">
              <option value="A"${ST.blindSec === 'A' ? ' selected' : ''}>ক বিভাগ (কোড: A–L, A1, A2...)</option>
              <option value="B"${ST.blindSec === 'B' ? ' selected' : ''}>খ বিভাগ (কোড: M–Z, B1, B2...)</option>
            </select>
          </div>
          <div>
            <label class="mu">ইভেন্ট</label>
            <select onchange="SA.Print.setBlind('blindEv',this.value)">
              ${SA.Rules.eventsFor('cult', ST.blindSec).map(e => `<option value="${SA.esc(e)}"${e === ST.blindEv ? ' selected' : ''}>${SA.esc(e)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="mu">অতিরিক্ত খালি সারি / কোড (স্পট এন্ট্রি)</label>
            <select onchange="SA.Print.setBlind('blindExtraRows',+this.value)">
              ${[0, 2, 4, 6, 10].map(n => `<option value="${n}"${ST.blindExtraRows === n ? ' selected' : ''}>${n === 0 ? 'কোনো অতিরিক্ত নয়' : '+' + n + 'টি অতিরিক্ত সারি ও কোড'}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="row-gap" style="margin:8px 0">
          <button type="button" class="b p" onclick="SA.Print.assignBlindCodes()">🔀 গোপন কোড সেভ/অ্যাসাইন করুন</button>
          <button type="button" class="b" onclick="SA.Print.previewBlindQr()">🏷️ A4 ৬-স্টিকার QR শিট</button>
          <button type="button" class="b" onclick="SA.Print.previewBlindSheet(true)">📋 ফাইনাল গড় শিট (১ম–৪র্থ সহ)</button>
          <button type="button" class="b" onclick="SA.Print.previewBlindSheet(false)">📝 ব্যক্তিগত বিচারক শিট (স্থান ছাড়া)</button>
        </div>

        ${bItems.length ? `
          <h3>🔐 অ্যাডমিনের গোপন মিলিয়ে নেওয়ার তালিকা ও সিঙ্গেল PNG (${bItems.length} জন)</h3>
          <div class="tw">
            <table>
              <tr><th>গোপন কোড</th><th>চেস্ট</th><th>নাম</th><th>সিঙ্গেল স্টিকার</th></tr>
              ${bItems.map(({ athlete, code }) => `
                <tr>
                  <td><span class="badge warn" style="font-size:14px">কোড: ${SA.esc(code)}</span></td>
                  <td><b>${SA.esc(athlete.chest || '—')}</b></td>
                  <td>${SA.esc(athlete.name)}${athlete.name_bn ? ' (' + SA.esc(athlete.name_bn) + ')' : ''}</td>
                  <td><button type="button" class="b s" onclick="SA.Print.downloadSingleBlindPng('${ST.blindSec}','${SA.esc(ST.blindEv)}','${SA.esc(athlete.id)}')">⬇ সিঙ্গেল PNG</button></td>
                </tr>`).join('')}
            </table>
          </div>` : '<p class="mu">এই সাংস্কৃতিক বিভাগে এখনো কোনো প্রতিযোগী এন্ট্রি হয়নি।</p>'}
      `;
    } else if (ST.fieldSub === 'gym') {
      body = `
        <h2>🤸 জিমন্যাস্টিক্স ছবিসহ স্কোরিং গাইড ও ৪-জাজ শিট (ডায়নামিক মাল্টি-পেজ)</h2>
        <p class="mu">ভারতীয় তেরঙা লেটারহেড ও QR-সহ ৯টি এলিমেন্টের ছবিসহ গাইড। ৬ জনের বেশি প্রতিযোগী হলে বা অতিরিক্ত সারি যোগ করলে স্বয়ংক্রিয়ভাবে ২য়/৩য় A4 পাতায় ৪-জাজ ছক প্রসারিত হবে।</p>
        <div class="grid-3">
          <div>
            <label class="mu">বিভাগ</label>
            <select onchange="SA.Print.setGym('gymCat',this.value)">
              <option value="boys"${ST.gymCat === 'boys' ? ' selected' : ''}>বালক (Boys)</option>
              <option value="girls"${ST.gymCat === 'girls' ? ' selected' : ''}>বালিকা (Girls)</option>
            </select>
          </div>
          <div>
            <label class="mu">উপ-বিভাগ</label>
            <select onchange="SA.Print.setGym('gymSec',this.value)">
              <option value="B"${ST.gymSec === 'B' ? ' selected' : ''}>খ বিভাগ (Group B)</option>
              <option value="C"${ST.gymSec === 'C' ? ' selected' : ''}>গ বিভাগ (Group C)</option>
            </select>
          </div>
          <div>
            <label class="mu">অতিরিক্ত খালি সারি (স্পট এন্ট্রি)</label>
            <select onchange="SA.Print.setGym('gymExtraRows',+this.value)">
              ${[0, 2, 4, 6, 10].map(n => `<option value="${n}"${ST.gymExtraRows === n ? ' selected' : ''}>${n === 0 ? 'স্বয়ংক্রিয় (ন্যূনতম ৬)' : '+' + n + 'টি অতিরিক্ত সারি'}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="row-gap" style="margin-top:8px">
          <button type="button" class="b p" onclick="SA.Print.previewGymSingle()">👁️ এই বিভাগের শিট দেখুন</button>
          <button type="button" class="b" onclick="SA.Print.previewGymAll4()">📚 সব ৪টি বিভাগ (বালক খ/গ + বালিকা খ/গ) একসাথে</button>
        </div>`;
    } else {
      body = `
        <div class="row-between">
          <h2>📄 ইভেন্ট শিট (কাস্টম কপি-সংখ্যা অনুযায়ী)</h2>
          <div class="row-gap">
            <button type="button" class="b s" onclick="SA.Shell.setTab('dash');SA.AdminUI.setDashSub('meet')">⚙️ কপি সংখ্যা বদলান</button>
            <button type="button" class="b s p" onclick="SA.QR.openScanner('event')">📷 ইভেন্ট QR স্ক্যান</button>
          </div>
        </div>
        <select onchange="SA.Print.setEvIdx(+this.value)">
          ${allEv.map((x, i) => { const m = SA.Rules.eventScheduleMeta(x[0], x[1], x[2]); return `<option value="${i}"${i === ST.evIdx ? ' selected' : ''}>#${m ? m.seqNo : i + 1} (${m ? m.displayTime : ''}) • ${SA.esc(SA.Rules.catLabel(x[0]))} ${SA.esc(SA.Rules.secLabel(x[0], x[1], false))} — ${SA.esc(x[2])}</option>`; }).join('')}
        </select>
        ${(() => {
          const cur = allEv[ST.evIdx] || allEv[0];
          if (!cur) return '';
          const z = SA.Rules.zoneOf(cur[0], cur[2]);
          const zo = SA.Rules.zoneObj(z);
          const cp = SA.Rules.getSheetCopies(z);
          return `<div class="alert-box ok" style="padding:6px 10px;font-size:12.5px;margin:4px 0 8px">${zo.icon} <b>${SA.esc(zo.label)} কপি সেটআপ:</b> অফিস <b>${cp.office}</b> • কলিং <b>${cp.calling}</b> • স্টার্টার <b>${cp.starter}</b> • ব্যক্তিগত জাজ <b>${cp.judge}</b> • ফাইনাল জাজ <b>${cp.final}</b></div>`;
        })()}
        <div class="row-gap" style="margin:6px 0 10px">
          <button type="button" class="b s${!ST.allEventsMode ? ' on' : ''}" onclick="SA.Print.setSheetOpt('allEventsMode',false)">এই ইভেন্টের শিট</button>
          <button type="button" class="b s${ST.allEventsMode ? ' on' : ''}" onclick="SA.Print.setSheetOpt('allEventsMode',true)">সব ইভেন্ট</button>
          <button type="button" class="b s${ST.sheetQr ? ' on' : ''}" onclick="SA.Print.setSheetOpt('sheetQr',!${ST.sheetQr})">📷 ইভেন্ট QR: ${ST.sheetQr ? 'চালু' : 'বন্ধ'}</button>
          <button type="button" class="b s${ST.useHeats ? ' on' : ''}" onclick="SA.Print.setSheetOpt('useHeats',!${ST.useHeats})">হিট: ${ST.useHeats ? 'হ্যাঁ (' + ST.heatMax + ')' : 'না'}</button>
        </div>
        <div class="unit-card" style="background:var(--pale);padding:8px 10px;margin:6px 0 10px">
          <div class="row-between" style="gap:6px;flex-wrap:wrap">
            <b style="font-size:12.5px;color:var(--h)">🎯 নির্বাচিত ইভেন্টের কপি সংখ্যা (০ দিলে বাদ, খালি রাখলে জোন ডিফল্ট):</b>
            <button type="button" class="b s p" onclick="SA.Print.saveCurrentEventSheetCopies()">💾 এই ইভেন্টের কপি সেভ</button>
          </div>
          ${(() => {
            const cur = allEv[ST.evIdx] || allEv[0];
            if (!cur) return '';
            const z = SA.Rules.zoneOf(cur[0], cur[2]);
            const cp = getEffectiveSheetCopies(cur[0], cur[1], cur[2], z);
            const f = (k, lbl) => `<label style="display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:700">${lbl}<input id="ev-cp-${k}" type="number" min="0" max="20" value="${cp[k] ?? 0}" style="width:48px;min-height:26px;padding:2px 4px;margin:0;text-align:center"></label>`;
            return `<div class="row-gap" style="margin-top:6px;gap:10px;flex-wrap:wrap">${f('office','অফিস')}${f('calling','কলিং')}${f('starter','স্টার্টার')}${f('judge','জাজ')}${f('final','ফাইনাল')}</div>`;
          })()}
        </div>
        <button type="button" class="b p" onclick="SA.Print.previewEventSheets()">👁️ ইভেন্ট শিট A4 প্রিভিউ ও প্রিন্ট</button>`;
    }

    return `<div class="cd">${sub}${body}</div><div id="sa-pv-host"></div>`;
  }

  function renderCertTab() {
    const cCfg = getCertCfg();
    const st = getActiveCertStyle();
    const logoUrl = resolveCertLogoUrl(cCfg, st);
    const catTabs = [
      ['all', `সব (${CERT_COLOR_PRESETS.length})`],
      ['blue', 'নীল / সিলভার'],
      ['red', 'লাল / ম্যারুন'],
      ['green', 'সবুজ / এমেরাল্ড'],
      ['purple', 'বেগুনি / রয়্যাল'],
      ['warm', 'কমলা / সোনালি'],
      ['dark', 'ডার্ক / মেটালিক']
    ];
    const filteredPresets = ST.certPresetCat === 'all'
      ? CERT_COLOR_PRESETS
      : CERT_COLOR_PRESETS.filter(p => p.grp === ST.certPresetCat);

    const certPresetStudioHtml = ST.certPresetOpen ? `
      <div style="margin:8px 0 12px;padding:12px;border-radius:14px;background:var(--cd-solid);border:1.5px solid var(--acc);box-shadow:0 8px 22px -8px var(--tab-shadow)">
        <div class="row-between" style="margin-bottom:8px;gap:8px">
          <div>
            <b style="color:var(--h);font-size:14px">🎨 সার্টিফিকেট ৪০টি কালার প্রিসেট স্টুডিও (চেস্ট কার্ড থেকে সম্পূর্ণ আলাদা)</b>
            <div class="mu" style="font-size:11.5px">যেকোনো প্রিসেটে ট্যাপ করলেই সার্টিফিকেটের লাইভ পপ-আপ প্রিভিউ খুলবে। চাইলে আলাদা করে মূল/রিবন, বর্ডার ও ব্যাকগ্রাউন্ড রঙ বদলাতে পারবেন।</div>
          </div>
          <div class="row-gap" style="gap:5px">
            <button type="button" class="b s p" onclick="SA.Print.openCertPresetPopup()">🪟 লাইভ পপ-আপ প্রিভিউ</button>
            <button type="button" class="b s" onclick="SA.Print.toggleCertPresetPanel(false)">ছোট করুন ▴</button>
          </div>
        </div>

        <div class="grid-3" style="gap:8px;margin-bottom:8px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 9px;border-radius:10px;background:var(--pale);border:1px dashed var(--bd)">
            <div>
              <div style="font-size:12px;font-weight:800;color:var(--h)">🎨 মূল / রিবন কালার</div>
              <div class="mu" style="font-size:11px;font-family:monospace">${st.pri.toUpperCase()} (${SA.esc(st.name)})</div>
            </div>
            <input type="color" value="${st.pri}" onchange="SA.Print.setCertCustomColor('pri',this.value)" style="width:34px;height:28px;min-height:28px;padding:1px;margin:0;border-radius:6px;cursor:pointer">
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 9px;border-radius:10px;background:var(--pale);border:1px dashed var(--bd)">
            <div>
              <div style="font-size:12px;font-weight:800;color:var(--h)">✨ বর্ডার / গোল্ড-সিলভার</div>
              <div class="mu" style="font-size:11px;font-family:monospace">${st.acc.toUpperCase()}</div>
            </div>
            <input type="color" value="${st.acc}" onchange="SA.Print.setCertCustomColor('acc',this.value)" style="width:34px;height:28px;min-height:28px;padding:1px;margin:0;border-radius:6px;cursor:pointer">
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 9px;border-radius:10px;background:var(--pale);border:1px dashed var(--bd)">
            <div>
              <div style="font-size:12px;font-weight:800;color:var(--h)">🖼️ ক্যানভাস ব্যাকগ্রাউন্ড</div>
              <div class="mu" style="font-size:11px;font-family:monospace">${st.bg.toUpperCase()}</div>
            </div>
            <input type="color" value="${st.bg}" onchange="SA.Print.setCertCustomColor('bg',this.value)" style="width:34px;height:28px;min-height:28px;padding:1px;margin:0;border-radius:6px;cursor:pointer">
          </div>
        </div>

        <div class="row-between" style="margin-bottom:8px;gap:6px">
          <div class="row-gap" style="gap:5px">
            <span class="mu" style="font-weight:700;font-size:12px">কালার গ্রুপ:</span>
            ${catTabs.map(([ck, cl]) => `<button type="button" class="b s${ST.certPresetCat === ck ? ' on' : ''}" onclick="SA.Print.setCertPresetCat('${ck}')" style="min-height:28px;padding:3px 9px;font-size:12px">${cl}</button>`).join('')}
          </div>
          <label style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:700;cursor:pointer;color:var(--h)">
            <input type="checkbox"${ST.certPresetPopupAuto !== false ? ' checked' : ''} onchange="SA.Print.setCertPopupAuto(this.checked)" style="width:15px;height:15px;min-height:15px;margin:0;accent-color:var(--pri)">
            বাছলেই পপ-আপ
          </label>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:6px;max-height:265px;overflow-y:auto;padding:2px">
          ${filteredPresets.map(p => {
            const isOn = st.presetId === p.id;
            return `<button type="button" onclick="SA.Print.applyCertPreset('${p.id}')" title="${SA.esc(p.name)}" style="display:flex;align-items:center;gap:6px;padding:6px 7px;border-radius:10px;border:${isOn ? '2px solid var(--acc)' : '1px solid var(--bd)'};background:${isOn ? 'var(--hv)' : 'var(--pale)'};color:var(--tx);cursor:pointer;text-align:left;font:700 11.5px/1.2 inherit;box-shadow:${isOn ? '0 0 0 2px var(--g)' : 'none'}">
              <span style="display:inline-block;width:28px;height:20px;border-radius:5px;background:${p.bg};border:3px solid ${p.pri};box-shadow:inset 0 0 0 1.5px ${p.acc};flex-shrink:0"></span>
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1">${SA.esc(p.name)}</span>
              ${isOn ? '<span style="color:var(--ok);font-weight:900">✓</span>' : ''}
            </button>`;
          }).join('')}
        </div>

        <div class="row-gap" style="margin-top:8px;padding-top:8px;border-top:1px solid var(--bd)">
          <button type="button" class="b s" onclick="SA.Print.resetCertPreset()">↺ ডিফল্ট কালার</button>
          <button type="button" class="b s" onclick="SA.Print.openCertPresetPopup()">🪟 লাইভ পপ-আপ প্রিভিউ</button>
          <button type="button" class="b s p" onclick="SA.Print.previewCerts()">👁️ পুরো A4 প্রিভিউ</button>
        </div>
      </div>` : '';

    return `
      <div class="cd">
        <div class="row-between" style="gap:8px;margin-bottom:6px">
          <h2 style="margin:0">🎓 সার্টিফিকেট ডিজাইন, লোগো ও ৪০ কালার প্রিসেট</h2>
          <div class="row-gap" style="gap:5px">
            <button type="button" class="b s p" onclick="SA.Print.previewCerts()">👁️ সার্টিফিকেট A4 প্রিভিউ</button>
            <button type="button" class="b s" onclick="SA.Print.openCertPresetPopup()">🪟 লাইভ পপ-আপ</button>
          </div>
        </div>

        <div class="row-gap" style="margin:6px 0">
          <span class="mu" style="font-weight:700">ডিজাইন:</span>
          ${CERT_TEMPLATES.map(t => `<button type="button" class="b s${ST.certTpl === t.id ? ' on' : ''}" onclick="SA.Print.selectCertTpl('${t.id}')">${t.icon} ${SA.esc(t.label)}</button>`).join('')}
          <button type="button" class="b s${ST.certPresetOpen ? ' on' : ''}" onclick="SA.Print.toggleCertPresetPanel()" style="margin-left:auto">🎨 ৪০ কালার প্রিসেট ${ST.certPresetOpen ? '▴' : '▾'}</button>
        </div>

        ${certPresetStudioHtml}

        ${(() => {
          const ty = getCertTypo();
          return `
          <div style="margin:8px 0 12px;padding:12px;border-radius:14px;background:var(--pale);border:1.5px solid var(--bd)">
            <div class="row-between" style="gap:8px;margin-bottom:8px">
              <div>
                <b style="color:var(--h);font-size:14px">🔤 ইংলিশ ফন্ট পেয়ার, ফন্ট সাইজ ও লেখা উপরে-নিচে সরানো</b>
                <div class="mu" style="font-size:11.5px">হেডিং, সাবহেডিং, নাম ও বডি টেক্সটের ফন্ট, সাইজ এবং উপরে-নিচে (mm) পজিশন ইচ্ছামতো সেট করুন।</div>
              </div>
              <div class="row-gap" style="gap:5px">
                <button type="button" class="b s" onclick="SA.Print.resetCertTypo()">↺ ফন্ট রিসেট</button>
                <button type="button" class="b s p" onclick="SA.Print.openCertPresetPopup()">🪟 লাইভ পপ-আপ</button>
              </div>
            </div>

            <div class="grid-2" style="gap:8px;margin-bottom:8px">
              <div>
                <label class="mu" style="font-weight:700">✨ প্রিমিয়াম ফন্ট পেয়ার (১ ক্লিকে সব ফন্ট)</label>
                <select onchange="SA.Print.applyCertFontPair(this.value)">
                  <option value="custom"${ty.pair === 'custom' ? ' selected' : ''}>কাস্টম ফন্ট কম্বিনেশন</option>
                  ${CERT_FONT_PAIRS.map(fp => `<option value="${fp.id}"${ty.pair === fp.id ? ' selected' : ''}>${SA.esc(fp.label)}</option>`).join('')}
                </select>
              </div>
              <div class="row-gap" style="align-items:flex-end;gap:6px;padding-bottom:6px">
                <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;cursor:pointer">
                  <input type="checkbox"${ty.keepOriginalBg !== false ? ' checked' : ''} onchange="SA.Print.setCertTypo('keepOriginalBg',this.checked)" style="width:15px;height:15px;min-height:15px;margin:0">
                  নতুন ডিজাইনের আসল রঙ রাখুন
                </label>
                <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;cursor:pointer">
                  <input type="checkbox"${ty.showSerial !== false ? ' checked' : ''} onchange="SA.Print.setCertTypo('showSerial',this.checked)" style="width:15px;height:15px;min-height:15px;margin:0">
                  Sl. No. দেখান
                </label>
                <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;cursor:pointer">
                  <input type="checkbox"${ty.fullBleed ? ' checked' : ''} onchange="SA.Print.setCertTypo('fullBleed',this.checked)" style="width:15px;height:15px;min-height:15px;margin:0">
                  Full-Bleed (0mm)
                </label>
              </div>
            </div>

            <div class="grid-4" style="gap:6px;margin-bottom:8px">
              <div>
                <label class="mu">হেডিং ফন্ট</label>
                <select onchange="SA.Print.setCertTypo('headFont',this.value,true)" style="font-size:12px">
                  ${CERT_FONT_OPTIONS.map(([v, l]) => `<option value="${v}"${ty.headFont === v ? ' selected' : ''}>${l}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="mu">সাবহেডিং ফন্ট</label>
                <select onchange="SA.Print.setCertTypo('subFont',this.value,true)" style="font-size:12px">
                  ${CERT_FONT_OPTIONS.map(([v, l]) => `<option value="${v}"${ty.subFont === v ? ' selected' : ''}>${l}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="mu">প্রতিযোগীর নাম ফন্ট</label>
                <select onchange="SA.Print.setCertTypo('nameFont',this.value,true)" style="font-size:12px">
                  ${CERT_FONT_OPTIONS.map(([v, l]) => `<option value="${v}"${ty.nameFont === v ? ' selected' : ''}>${l}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="mu">বডি টেক্সট ফন্ট</label>
                <select onchange="SA.Print.setCertTypo('bodyFont',this.value,true)" style="font-size:12px">
                  ${CERT_FONT_OPTIONS.map(([v, l]) => `<option value="${v}"${ty.bodyFont === v ? ' selected' : ''}>${l}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="grid-4" style="gap:6px;margin-bottom:8px">
              <div>
                <label class="mu">হেডিং সাইজ: <b>${ty.headSize}px</b></label>
                <input type="range" min="15" max="36" value="${ty.headSize}" onchange="SA.Print.setCertTypo('headSize',+this.value)" style="margin:2px 0">
              </div>
              <div>
                <label class="mu">সাবহেডিং সাইজ: <b>${ty.subSize}px</b></label>
                <input type="range" min="10" max="22" value="${ty.subSize}" onchange="SA.Print.setCertTypo('subSize',+this.value)" style="margin:2px 0">
              </div>
              <div>
                <label class="mu">নামের সাইজ: <b>${ty.nameSize}px</b></label>
                <input type="range" min="22" max="54" value="${ty.nameSize}" onchange="SA.Print.setCertTypo('nameSize',+this.value)" style="margin:2px 0">
              </div>
              <div>
                <label class="mu">বডি সাইজ: <b>${ty.bodySize}px</b></label>
                <input type="range" min="11" max="22" value="${ty.bodySize}" onchange="SA.Print.setCertTypo('bodySize',+this.value)" style="margin:2px 0">
              </div>
            </div>

            <div class="grid-4" style="gap:6px;margin-bottom:8px">
              <div>
                <label class="mu">↕️ পুরো লেখা উপরে/নিচে: <b>${ty.offsetAll}mm</b></label>
                <input type="range" min="-20" max="20" value="${ty.offsetAll}" onchange="SA.Print.setCertTypo('offsetAll',+this.value)" style="margin:2px 0">
              </div>
              <div>
                <label class="mu">↕️ হেডিং উপরে/নিচে: <b>${ty.offsetHead}mm</b></label>
                <input type="range" min="-15" max="15" value="${ty.offsetHead}" onchange="SA.Print.setCertTypo('offsetHead',+this.value)" style="margin:2px 0">
              </div>
              <div>
                <label class="mu">↕️ নাম উপরে/নিচে: <b>${ty.offsetName}mm</b></label>
                <input type="range" min="-15" max="15" value="${ty.offsetName}" onchange="SA.Print.setCertTypo('offsetName',+this.value)" style="margin:2px 0">
              </div>
              <div>
                <label class="mu">↕️ বডি / স্বাক্ষর: <b>${ty.offsetBody} / ${ty.offsetSig}mm</b></label>
                <div style="display:flex;gap:4px">
                  <input type="range" min="-15" max="15" value="${ty.offsetBody}" title="বডি উপরে/নিচে" onchange="SA.Print.setCertTypo('offsetBody',+this.value)" style="margin:2px 0">
                  <input type="range" min="-15" max="15" value="${ty.offsetSig}" title="স্বাক্ষর উপরে/নিচে" onchange="SA.Print.setCertTypo('offsetSig',+this.value)" style="margin:2px 0">
                </div>
              </div>
            </div>

            <div class="grid-3" style="gap:6px;margin-bottom:8px;padding:7px 9px;border-radius:10px;background:var(--cd-solid);border:1px dashed var(--acc)">
              <div>
                <label class="mu">✍️ সিগনেচার সাইজ: <b>${ty.sigScale || 100}%</b></label>
                <input type="range" min="50" max="200" step="5" value="${ty.sigScale || 100}" onchange="SA.Print.setCertTypo('sigScale',+this.value)" style="margin:2px 0">
              </div>
              <div>
                <label class="mu">✍️ বাম সিগনেচার (↔️ ${ty.sig1X || 0} / ↕️ ${ty.sig1Y || 0}mm)</label>
                <div style="display:flex;gap:4px">
                  <input type="range" min="-35" max="35" value="${ty.sig1X || 0}" title="বাম সিগনেচার ডানে/বাঁয়ে" onchange="SA.Print.setCertTypo('sig1X',+this.value)" style="margin:2px 0">
                  <input type="range" min="-25" max="25" value="${ty.sig1Y || 0}" title="বাম সিগনেচার উপরে/নিচে" onchange="SA.Print.setCertTypo('sig1Y',+this.value)" style="margin:2px 0">
                </div>
              </div>
              <div>
                <label class="mu">✍️ ডান সিগনেচার (↔️ ${ty.sig2X || 0} / ↕️ ${ty.sig2Y || 0}mm)</label>
                <div style="display:flex;gap:4px">
                  <input type="range" min="-35" max="35" value="${ty.sig2X || 0}" title="ডান সিগনেচার ডানে/বাঁয়ে" onchange="SA.Print.setCertTypo('sig2X',+this.value)" style="margin:2px 0">
                  <input type="range" min="-25" max="25" value="${ty.sig2Y || 0}" title="ডান সিগনেচার উপরে/নিচে" onchange="SA.Print.setCertTypo('sig2Y',+this.value)" style="margin:2px 0">
                </div>
              </div>
            </div>

            <div class="grid-4" style="gap:6px;align-items:center">
              <div>
                <label class="mu">লাইন স্পেসিং: <b>${ty.lineHeight}</b></label>
                <input type="range" min="1.15" max="1.85" step="0.05" value="${ty.lineHeight}" onchange="SA.Print.setCertTypo('lineHeight',+this.value)" style="margin:2px 0">
              </div>
              <div>
                <label class="mu">লোগো পজিশন</label>
                <select onchange="SA.Print.setCertTypo('logoPos',this.value)" style="font-size:12px">
                  <option value="left"${ty.logoPos === 'left' ? ' selected' : ''}>বামে (Top-Left)</option>
                  <option value="center"${ty.logoPos === 'center' ? ' selected' : ''}>মাঝে (Top-Center)</option>
                  <option value="right"${ty.logoPos === 'right' ? ' selected' : ''}>ডানে (Top-Right)</option>
                </select>
              </div>
              <div>
                <label class="mu">QR পজিশন</label>
                <select onchange="SA.Print.setCertTypo('qrPos',this.value)" style="font-size:12px">
                  <option value="bottom_right"${ty.qrPos === 'bottom_right' ? ' selected' : ''}>ডান নিচে (Bottom-Right)</option>
                  <option value="bottom_left"${ty.qrPos === 'bottom_left' ? ' selected' : ''}>বাম নিচে (Bottom-Left)</option>
                  <option value="top_right"${ty.qrPos === 'top_right' ? ' selected' : ''}>ডান উপরে (Top-Right)</option>
                </select>
              </div>
              <div class="row-gap" style="gap:6px;padding-top:14px">
                <label title="হেডিং রঙ" style="font-size:11px;font-weight:700">H <input type="color" value="${ty.headColor || st.pri}" onchange="SA.Print.setCertTypo('headColor',this.value)" style="width:26px;height:24px;min-height:24px;padding:0;margin:0;vertical-align:middle"></label>
                <label title="নামের রঙ" style="font-size:11px;font-weight:700">N <input type="color" value="${ty.nameColor || st.ink}" onchange="SA.Print.setCertTypo('nameColor',this.value)" style="width:26px;height:24px;min-height:24px;padding:0;margin:0;vertical-align:middle"></label>
                <label title="বডি রঙ" style="font-size:11px;font-weight:700">B <input type="color" value="${ty.bodyColor || '#0f172a'}" onchange="SA.Print.setCertTypo('bodyColor',this.value)" style="width:26px;height:24px;min-height:24px;padding:0;margin:0;vertical-align:middle"></label>
                <label class="b s" style="cursor:pointer;padding:2px 7px;min-height:26px;font-size:11px" title="নিজস্ব বর্ডার ছবি আপলোড">🖼️ বর্ডার<input type="file" accept="image/*" style="display:none" onchange="SA.Print.pickCustomCertBg(this)"></label>
              </div>
            </div>
          </div>`;
        })()}

        <div class="row-gap" style="margin:8px 0">
          <button type="button" class="b s${ST.certMode === 'pos' ? ' on' : ''}" onclick="SA.Print.setCertOpt('certMode','pos')">🏆 Achievement Certificate (১ম–৩য়)</button>
          <button type="button" class="b s${ST.certMode === 'par' ? ' on' : ''}" onclick="SA.Print.setCertOpt('certMode','par')">🎖️ Participation Certificate (সবাই)</button>
          <button type="button" class="b s${ST.certLayout === 'a4l' ? ' on' : ''}" onclick="SA.Print.setCertOpt('certLayout','a4l')">A4 ল্যান্ডস্কেপ (পৃষ্ঠায় ১টি)</button>
          <button type="button" class="b s${ST.certLayout === 'a42' ? ' on' : ''}" onclick="SA.Print.setCertOpt('certLayout','a42')">A4 পোর্ট্রেট (পৃষ্ঠায় ২টি)</button>
          <button type="button" class="b s${ST.certPhoto ? ' on' : ''}" onclick="SA.Print.setCertOpt('certPhoto',!${ST.certPhoto})">📷 ছবি: ${ST.certPhoto ? 'হ্যাঁ' : 'না'}</button>
          <button type="button" class="b s${ST.certQr !== false ? ' on' : ''}" onclick="SA.Print.setCertOpt('certQr',!${ST.certQr !== false})">📱 QR: ${ST.certQr !== false ? 'হ্যাঁ' : 'না'}</button>
          <button type="button" class="b s${ST.certShowDivision !== false ? ' on' : ''}" onclick="SA.Print.setCertOpt('certShowDivision',!${ST.certShowDivision !== false})">🏷️ বিভাগ (Division): ${ST.certShowDivision !== false ? 'হ্যাঁ' : 'না'}</button>
          <button type="button" class="b s${ST.certShowClassRoll !== false ? ' on' : ''}" onclick="SA.Print.setCertOpt('certShowClassRoll',!${ST.certShowClassRoll !== false})">🎓 শ্রেণি (Class): ${ST.certShowClassRoll !== false ? 'হ্যাঁ' : 'না'}</button>
          <button type="button" class="b s${ST.certShowChest !== false ? ' on' : ''}" onclick="SA.Print.setCertOpt('certShowChest',!${ST.certShowChest !== false})">🎽 Chest No: ${ST.certShowChest !== false ? 'হ্যাঁ' : 'না'}</button>
          <button type="button" class="b s${ST.certLang === 'bn' ? ' on' : ''}" onclick="SA.Print.setCertOpt('certLang','${ST.certLang === 'bn' ? 'en' : 'bn'}')">🌐 ভাষা: ${ST.certLang === 'bn' ? 'বাংলা' : 'English'}</button>
        </div>

        <hr style="border:0;border-top:1px solid var(--bd);margin:12px 0">

        <h3 style="margin-top:0">🏛️ স্কুল / সার্কেল / ইউনিট লোগো সেটআপ</h3>
        <div class="photo-box" style="flex-wrap:wrap;justify-content:space-between">
          <div class="row-gap" style="gap:12px">
            ${logoUrl
              ? `<img src="${SA.esc(logoUrl)}" style="width:62px;height:62px;object-fit:contain;padding:3px;border-radius:10px;border:2px solid var(--acc);background:repeating-conic-gradient(#e2e8f0 0% 25%,#fff 0% 50%) 50%/12px 12px" alt="Logo">`
              : `<div style="width:62px;height:62px;border-radius:10px;border:1.5px dashed var(--bd);display:grid;place-items:center;font-size:11px;color:var(--mu)">লোগো নেই</div>`}
            <div>
              <div style="font-weight:800;color:var(--h);font-size:13.5px">সার্টিফিকেটের নিজস্ব লোগো (স্কুল / সার্কেল / জিপি)</div>
              <div class="row-gap" style="margin-top:5px">
                <button type="button" class="b s${cCfg.logoMode === 'default' ? ' on' : ''}" onclick="SA.Print.setCertLogoMode('default')">ডিফল্ট লোগো</button>
                <label class="b s${cCfg.logoMode === 'custom' ? ' on' : ''}" style="cursor:pointer">📤 স্কুল/সার্কেল লোগো আপলোড<input type="file" accept="image/*" style="display:none" onchange="SA.Print.pickCertLogo(this)"></label>
                <button type="button" class="b s${cCfg.logoMode === 'none' ? ' on' : ''}" onclick="SA.Print.setCertLogoMode('none')">🚫 লোগো ছাড়া</button>
                ${cCfg.logoImg ? `<button type="button" class="b s d" onclick="SA.Print.clearCertLogo()">🗑 মুছুন</button>` : ''}
              </div>
            </div>
          </div>
          <div class="row-gap" style="gap:6px">
            <select id="ct-lshape" onchange="SA.Print.saveCertCfg()" style="width:auto;min-height:34px;padding:3px 8px;margin:0;font-size:12.5px">
              <option value="free"${(cCfg.logoShape === 'free' || cCfg.logoShape === 'auto') ? ' selected' : ''}>✨ অক্ষত (যেকোনো আকৃতি — গোল/স্কয়ার)</option>
              <option value="circle"${cCfg.logoShape === 'circle' ? ' selected' : ''}>⭕ গোল ফ্রেম</option>
              <option value="square"${cCfg.logoShape === 'square' ? ' selected' : ''}>⬜ চারকোনা ফ্রেম</option>
              <option value="shield"${cCfg.logoShape === 'shield' ? ' selected' : ''}>🛡️ শিল্ড ফ্রেম</option>
            </select>
            <select id="ct-lsize" onchange="SA.Print.saveCertCfg()" style="width:auto;min-height:34px;padding:3px 8px;margin:0;font-size:12.5px">
              <option value="sm"${cCfg.logoSize === 'sm' ? ' selected' : ''}>মাপ: ছোট</option>
              <option value="md"${(!cCfg.logoSize || cCfg.logoSize === 'md') ? ' selected' : ''}>মাপ: মাঝারি</option>
              <option value="lg"${cCfg.logoSize === 'lg' ? ' selected' : ''}>মাপ: বড়</option>
            </select>
            <select id="ct-lbackdrop" onchange="SA.Print.saveCertCfg()" style="width:auto;min-height:34px;padding:3px 8px;margin:0;font-size:12.5px">
              <option value="none"${(!cCfg.logoBackdrop || cCfg.logoBackdrop === 'none') ? ' selected' : ''}>ব্যাকড্রপ: স্বচ্ছ (সরাসরি)</option>
              <option value="white_halo"${cCfg.logoBackdrop === 'white_halo' ? ' selected' : ''}>হালকা সাদা আভা</option>
              <option value="dark_glow"${cCfg.logoBackdrop === 'dark_glow' ? ' selected' : ''}>হালকা ডার্ক ছায়া</option>
              <option value="white_tint"${cCfg.logoBackdrop === 'white_tint' ? ' selected' : ''}>হালকা সাদা ফ্রেম</option>
              <option value="dark_tint"${cCfg.logoBackdrop === 'dark_tint' ? ' selected' : ''}>হালকা ডার্ক ফ্রেম</option>
            </select>
            <input id="ct-lcap" value="${SA.esc(cCfg.logoCaption)}" placeholder="লোগোর নিচে ছোট লেখা (যেমন ESTD. 1965)" style="width:210px;min-height:34px;padding:4px 8px;margin:0;font-size:12.5px">
          </div>
        </div>

        <h3>✍️ ইংরেজি সার্টিফিকেট টেক্সট ও স্বাক্ষর সেটআপ</h3>
        <div class="grid-2">
          <div>
            <label class="mu">প্রতিষ্ঠান / সার্কেলের নাম (ইংরেজি — ফাঁকা রাখলে অটো হেডিং)</label>
            <input id="ct-org" value="${SA.esc(cCfg.orgName)}" placeholder="যেমন: DASPUR PRIMARY SCHOOL বা NARAJOLE-1 CIRCLE">
            <label class="mu">ইভেন্ট ব্যানার শিরোনাম (ইংরেজি)</label>
            <input id="ct-ebanner" value="${SA.esc(cCfg.eventBanner)}" placeholder="ANNUAL SPORTS COMPETITION">
            <label class="mu">Achievement হেডিং</label>
            <input id="ct-tpos" value="${SA.esc(cCfg.titlePos)}" placeholder="CERTIFICATE OF ACHIEVEMENT">
            <label class="mu">কো-অর্গানাইজার / আয়োজক লাইন (ঐচ্ছিক)</label>
            <input id="ct-coorg" value="${SA.esc(cCfg.coOrg)}" placeholder="যেমন: Co-Organised by: Narajole-1 Circle">
            <label class="mu">অতিরিক্ত লাইন (Achievement — ঐচ্ছিক)</label>
            <input id="ct-epos" value="${SA.esc(cCfg.extraPos)}" placeholder="ঐচ্ছিক">
          </div>
          <div>
            <label class="mu">ঠিকানা / উপ-শিরোনাম (ইংরেজি)</label>
            <input id="ct-sub" value="${SA.esc(cCfg.orgSub)}" placeholder="যেমন: Daspur, Paschim Medinipur, West Bengal">
            <div class="grid-2">
              <div>
                <label class="mu">ভেন্যু (ইংরেজি)</label>
                <input id="ct-venue" value="${SA.esc(cCfg.venue)}" placeholder="Venue">
              </div>
              <div>
                <label class="mu">তারিখ ও সেশন/বছর</label>
                <div class="grid-2" style="gap:6px">
                  <input id="ct-date" value="${SA.esc(cCfg.date)}" placeholder="22 January, 2026">
                  <input id="ct-year" value="${SA.esc(cCfg.eventYear)}" placeholder="2026">
                </div>
              </div>
            </div>
            <label class="mu">Participation হেডিং</label>
            <input id="ct-tpar" value="${SA.esc(cCfg.titlePar)}" placeholder="CERTIFICATE OF PARTICIPATION">
            <label class="mu">অতিরিক্ত লাইন (Participation — ঐচ্ছিক)</label>
            <input id="ct-epar" value="${SA.esc(cCfg.extraPar)}" placeholder="ঐচ্ছিক">
          </div>
        </div>

        <div class="grid-3" style="margin-top:6px">
          <div style="padding:8px;border-radius:11px;background:var(--pale);border:1px solid var(--bd)">
            <label class="mu"><b>স্বাক্ষর ১ (বামে)</b></label>
            <input id="ct-s1n" value="${SA.esc(cCfg.sig1Name)}" placeholder="নাম (ঐচ্ছিক)">
            <input id="ct-s1t" value="${SA.esc(cCfg.sig1Title)}" placeholder="পদবী (ঐচ্ছিক — ফাঁকা রাখলে দেখাবে না)">
            <label class="b s" style="cursor:pointer">✍️ স্বাক্ষর ১ ছবি<input type="file" accept="image/*" style="display:none" onchange="SA.Print.pickSig(this,1)"></label>
          </div>
          <div style="padding:8px;border-radius:11px;background:var(--pale);border:1px solid var(--bd)">
            <label class="mu"><b>স্বাক্ষর ২ (মাঝে)</b></label>
            <input id="ct-s2n" value="${SA.esc(cCfg.sig2Name)}" placeholder="নাম (ঐচ্ছিক)">
            <input id="ct-s2t" value="${SA.esc(cCfg.sig2Title)}" placeholder="পদবী (ঐচ্ছিক — ফাঁকা রাখলে দেখাবে না)">
            <label class="b s" style="cursor:pointer">✍️ স্বাক্ষর ২ ছবি<input type="file" accept="image/*" style="display:none" onchange="SA.Print.pickSig(this,2)"></label>
          </div>
          <div style="padding:8px;border-radius:11px;background:var(--pale);border:1px solid var(--bd)">
            <label class="mu"><b>স্বাক্ষর ৩ (ডানে — ঐচ্ছিক)</b></label>
            <input id="ct-s3n" value="${SA.esc(cCfg.sig3Name)}" placeholder="নাম (ফাঁকা রাখলে ২টি স্বাক্ষর)">
            <input id="ct-s3t" value="${SA.esc(cCfg.sig3Title)}" placeholder="পদবী (ঐচ্ছিক — ফাঁকা রাখলে দেখাবে না)">
            <label class="b s" style="cursor:pointer">✍️ স্বাক্ষর ৩ ছবি<input type="file" accept="image/*" style="display:none" onchange="SA.Print.pickSig(this,3)"></label>
          </div>
        </div>

        <div class="row-gap" style="margin-top:10px">
          <button type="button" class="b s p" onclick="SA.Print.saveCertCfg()">💾 সার্টিফিকেট সেটআপ সেভ করুন</button>
          <button type="button" class="b p" onclick="SA.Print.previewCerts()">👁️ সার্টিফিকেট প্রিভিউ ও প্রিন্ট</button>
          <button type="button" class="b" onclick="SA.Print.openCertPresetPopup()">🪟 লাইভ পপ-আপ প্রিভিউ</button>
          <button type="button" class="b" onclick="SA.Print.previewCerts('__BLANK__')">📝 ব্ল্যাঙ্ক সার্টিফিকেট প্রিন্ট</button>
          <button type="button" class="b" onclick="SA.Print.copyPortalLink()">🔗 ডিজিটাল যাচাই লিংক কপি</button>
        </div>
      </div>
      <div id="sa-pv-host"></div>`;
  }

  /* অ্যাডমিন ট্যাব ২ ও 'মাঠ ও শিট'-এর চেস্ট কার্ড প্রিন্ট কন্ট্রোল (সরাসরি ৪০ কালার প্রিসেটসহ) */
  function renderChestPrintControls(opts = {}) {
    const effLvl = detectChestLevel();
    const lvlBtns = [
      ['auto', '⚡ অটো'],
      ['intra', '🏫 ইন্ট্রা-স্কুল'],
      ['gp', '📍 জিপি'],
      ['circle', '🔵 সার্কেল'],
      ['sub', '🏛️ মহকুমা'],
      ['district', '🗺️ জেলা'],
      ['state', '🇮🇳 রাজ্য']
    ];

    const catTabs = [
      ['all', `সব (${CHEST_COLOR_PRESETS.length})`],
      ['blue', 'নীল / টিল'],
      ['red', 'লাল / ম্যারুন'],
      ['green', 'সবুজ / পান্না'],
      ['purple', 'বেগুনি / গোলাপি'],
      ['warm', 'কমলা / সোনালি'],
      ['dark', 'ডার্ক / স্পেশাল']
    ];

    const target = ST.chestPresetTarget || 'all';
    const part = ST.chestApplyPart || 'both';
    const divs = getChestDivs();
    const firstKey = (divs[0] && divs[0].key) || 'boys:A';
    const targetDiv = divs.find(d => d.key === target);
    const activeStyle = getDivPresetStyle(target === 'all' ? firstKey : target);
    const activePid = part === 'frame' ? activeStyle.framePresetId : part === 'num' ? activeStyle.numPresetId : activeStyle.presetId;
    const filteredPresets = ST.chestPresetCat === 'all'
      ? CHEST_COLOR_PRESETS
      : CHEST_COLOR_PRESETS.filter(p => p.grp === ST.chestPresetCat);

    const presetStudioHtml = ST.chestPresetOpen ? `
      <div style="margin:6px 0 10px;padding:12px;border-radius:14px;background:var(--cd-solid);border:1.5px solid var(--acc);box-shadow:0 8px 22px -8px var(--tab-shadow)">
        <div class="row-between" style="margin-bottom:8px;gap:8px">
          <div>
            <b style="color:var(--h);font-size:14px">🎨 ৪০টি কালার প্রিসেট স্টুডিও (বিভাগ অনুযায়ী আলাদা সেট)</b>
            <div class="mu" style="font-size:11.5px">যেকোনো প্রিসেটে ট্যাপ করলেই সঙ্গে সঙ্গে পপ-আপ কার্ডে লাইভ ভিউ দেখাবে। আলাদা করে <b>ব্যাকগ্রাউন্ড</b> ও <b>চেস্ট নম্বর</b> কালার বদলাতে নিচের অপশন বেছে নিন।</div>
          </div>
          <div class="row-gap" style="gap:5px">
            <button type="button" class="b s p" onclick="SA.Print.openChestPresetPopup()">🪟 পপ-আপ ভিউ</button>
            <button type="button" class="b s" onclick="SA.Print.toggleChestPresetPanel(false)">ছোট করুন ▴</button>
          </div>
        </div>

        <div class="row-gap" style="margin-bottom:8px;padding:7px 9px;border-radius:11px;background:var(--pale);border:1px solid var(--bd)">
          <span class="mu" style="font-weight:700;font-size:12px">১. বিভাগ বেছে নিন:</span>
          <button type="button" class="b s${target === 'all' ? ' on' : ''}" onclick="SA.Print.selectChestPresetTarget('all')">✨ সব বিভাগ একসাথে</button>
          ${divs.map(d => {
            const st = getDivPresetStyle(d.key);
            const isSel = target === d.key;
            return `<button type="button" class="b s" onclick="SA.Print.selectChestPresetTarget('${SA.esc(d.key)}')" style="background:${st.frame};color:#fff;border-color:${isSel ? '#facc15' : 'rgba(255,255,255,.55)'};box-shadow:${isSel ? '0 0 0 2.5px var(--acc),0 4px 10px rgba(0,0,0,.22)' : 'none'};min-height:30px;padding:3px 9px;font-size:12px">
              <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${st.num};border:1.5px solid #fff"></span>
              ${SA.esc(d.label)}${isSel ? ' ✔' : ''}
            </button>`;
          }).join('')}
        </div>

        <div class="row-between" style="margin-bottom:8px;padding:7px 10px;border-radius:11px;background:var(--pale);border:1px solid var(--bd);gap:6px">
          <div class="row-gap" style="gap:5px">
            <span class="mu" style="font-weight:700;font-size:12px">২. প্রিসেটে কী বদলাবেন:</span>
            <button type="button" class="b s${part === 'both' ? ' on' : ''}" onclick="SA.Print.setChestApplyPart('both')" style="min-height:30px;padding:3px 10px;font-size:12px">🎨 উভয়ই (ব্যাকগ্রাউন্ড + নম্বর)</button>
            <button type="button" class="b s${part === 'frame' ? ' on' : ''}" onclick="SA.Print.setChestApplyPart('frame')" style="min-height:30px;padding:3px 10px;font-size:12px">🖼️ শুধু ব্যাকগ্রাউন্ড</button>
            <button type="button" class="b s${part === 'num' ? ' on' : ''}" onclick="SA.Print.setChestApplyPart('num')" style="min-height:30px;padding:3px 10px;font-size:12px">🔢 শুধু চেস্ট নম্বর</button>
          </div>
          <label style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:700;cursor:pointer;color:var(--h)">
            <input type="checkbox"${ST.chestPresetPopupAuto !== false ? ' checked' : ''} onchange="SA.Print.setChestPopupAuto(this.checked)" style="width:15px;height:15px;min-height:15px;margin:0;accent-color:var(--pri)">
            বাছলেই পপ-আপ
          </label>
        </div>

        <div class="grid-2" style="gap:8px;margin-bottom:8px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:11px;background:var(--pale);border:${part === 'frame' ? '2px solid var(--acc)' : '1px dashed var(--bd)'}">
            <div style="min-width:0">
              <div style="font-size:12.5px;font-weight:800;color:var(--h)">🖼️ ব্যাকগ্রাউন্ড কালার (ফ্রেম)</div>
              <div class="mu" style="font-size:11px">${target === 'all' ? 'সব বিভাগ' : SA.esc(targetDiv ? targetDiv.label : target)} • <b style="font-family:monospace">${activeStyle.frame.toUpperCase()}</b> (${SA.esc(activeStyle.frameName)})</div>
            </div>
            <div class="row-gap" style="gap:5px;flex-shrink:0">
              <input type="color" value="${activeStyle.frame}" onchange="SA.Print.setChestCustomColor('frame',this.value)" title="কাস্টম ব্যাকগ্রাউন্ড কালার" style="width:34px;height:30px;min-height:30px;padding:1px;margin:0;border-radius:7px;cursor:pointer">
              <button type="button" class="b s${part === 'frame' ? ' on' : ''}" onclick="SA.Print.setChestApplyPart('frame')" style="min-height:28px;padding:2px 8px;font-size:11px">প্রিসেটে বদলান</button>
            </div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:11px;background:var(--pale);border:${part === 'num' ? '2px solid var(--acc)' : '1px dashed var(--bd)'}">
            <div style="min-width:0">
              <div style="font-size:12.5px;font-weight:800;color:var(--h)">🔢 চেস্ট কার্ডের নাম্বার কালার</div>
              <div class="mu" style="font-size:11px">${target === 'all' ? 'সব বিভাগ' : SA.esc(targetDiv ? targetDiv.label : target)} • <b style="font-family:monospace">${activeStyle.num.toUpperCase()}</b> (${SA.esc(activeStyle.numName)})</div>
            </div>
            <div class="row-gap" style="gap:5px;flex-shrink:0">
              <input type="color" value="${activeStyle.num}" onchange="SA.Print.setChestCustomColor('num',this.value)" title="কাস্টম চেস্ট নম্বর কালার" style="width:34px;height:30px;min-height:30px;padding:1px;margin:0;border-radius:7px;cursor:pointer">
              <button type="button" class="b s${part === 'num' ? ' on' : ''}" onclick="SA.Print.setChestApplyPart('num')" style="min-height:28px;padding:2px 8px;font-size:11px">প্রিসেটে বদলান</button>
            </div>
          </div>
        </div>

        <div class="row-gap" style="margin-bottom:8px">
          <span class="mu" style="font-weight:700;font-size:12px">৩. কালার গ্রুপ:</span>
          ${catTabs.map(([ck, cl]) => `<button type="button" class="b s${ST.chestPresetCat === ck ? ' on' : ''}" onclick="SA.Print.setChestPresetCat('${ck}')" style="min-height:28px;padding:3px 9px;font-size:12px">${cl}</button>`).join('')}
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:6px;max-height:270px;overflow-y:auto;padding:2px">
          ${filteredPresets.map(p => {
            const isActive = target !== 'all' && activePid === p.id;
            const sw = part === 'frame'
              ? `<span style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:22px;border-radius:5px;background:${p.frame};color:#fff;font-weight:900;font-size:8.5px;border:1.5px solid rgba(255,255,255,.8);flex-shrink:0">BG</span>`
              : part === 'num'
                ? `<span style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:22px;border-radius:5px;background:#fff;border:1.5px solid #cbd5e1;color:${p.num};font-family:'Arial Black',sans-serif;font-weight:900;font-size:10px;line-height:1;flex-shrink:0">88</span>`
                : `<span style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:22px;border-radius:5px;background:#fff;border:3px solid ${p.frame};color:${p.num};font-family:'Arial Black',sans-serif;font-weight:900;font-size:9.5px;line-height:1;flex-shrink:0">88</span>`;
            const hint = part === 'frame'
              ? `${p.name} — শুধু ব্যাকগ্রাউন্ড (${p.frame})`
              : part === 'num'
                ? `${p.name} — শুধু চেস্ট নম্বর (${p.num})`
                : `${p.name} (ব্যাকগ্রাউন্ড: ${p.frame}, নম্বর: ${p.num})`;
            return `<button type="button" onclick="SA.Print.applyChestPreset('${p.id}')" title="${SA.esc(hint)}" style="display:flex;align-items:center;gap:6px;padding:6px 7px;border-radius:10px;border:${isActive ? '2px solid var(--acc)' : '1px solid var(--bd)'};background:${isActive ? 'var(--hv)' : 'var(--pale)'};color:var(--tx);cursor:pointer;text-align:left;font:700 11.5px/1.2 inherit;box-shadow:${isActive ? '0 0 0 2px var(--g)' : 'none'}">
              ${sw}
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1">${SA.esc(p.name)}</span>
              ${isActive ? '<span style="color:var(--ok);font-weight:900">✓</span>' : ''}
            </button>`;
          }).join('')}
        </div>

        <div class="row-gap" style="margin-top:9px;padding-top:8px;border-top:1px solid var(--bd)">
          <button type="button" class="b s" onclick="SA.Print.autoSpreadChestPresets()">🎲 সব বিভাগে আলাদা কালার সাজান</button>
          <button type="button" class="b s" onclick="SA.Print.resetChestPresets()">↺ ডিফল্ট রিসেট</button>
          <button type="button" class="b s" onclick="SA.Print.openChestPresetPopup()">🪟 লাইভ পপ-আপ কার্ড</button>
          <button type="button" class="b s p" onclick="SA.Print.previewChestCards()">👁️ পুরো A4 প্রিভিউ</button>
        </div>
      </div>` : '';

    return `
      ${opts.noPvHost ? '' : '<hr style="border:0;border-top:1px solid var(--bd);margin:12px 0">'}
      <div class="row-between" style="gap:8px;margin-bottom:4px">
        <h3 style="margin:0">🖨️ চেস্ট কার্ড A4 প্রিন্ট ও ব্যাজ</h3>
        <div class="row-gap" style="gap:5px">
          <button type="button" class="b s p" onclick="SA.Print.previewChestCards()">👁️ চেস্ট কার্ড প্রিভিউ ও প্রিন্ট</button>
          <button type="button" class="b s" onclick="SA.Print.openChestPresetPopup()">🪟 কার্ড পপ-আপ</button>
        </div>
      </div>
      <div class="row-gap" style="margin:6px 0">
        <span class="mu" style="font-weight:700">ডিজাইন:</span>
        <button type="button" class="b s${ST.chestTpl === 'royal_gold' ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestTpl','royal_gold')">🏆 রয়্যাল গোল্ড ৩ডি</button>
        <button type="button" class="b s${ST.chestTpl === 'athletic_track' ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestTpl','athletic_track')">🏃 অ্যাথলেটিক ট্র্যাক</button>
        <button type="button" class="b s${ST.chestTpl === 'classic' ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestTpl','classic')">🎨 ক্লাসিক ৩ডি</button>
      </div>
      <div class="row-gap" style="margin:4px 0 6px;padding:7px 9px;border-radius:11px;background:var(--pale);border:1px solid var(--bd);font-size:11.5px">
        <b style="color:var(--h)">বিভাগ কালার প্রিসেট:</b>
        ${divs.map(d => {
          const st = getDivPresetStyle(d.key);
          return `<button type="button" onclick="SA.Print.selectChestPresetTarget('${SA.esc(d.key)}',true)" title="${SA.esc(d.label)}: ব্যাকগ্রাউন্ড ${SA.esc(st.frame)} / নম্বর ${SA.esc(st.num)}" style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:${st.frame};color:#fff;font-weight:700;border:1.5px solid rgba(255,255,255,.75);cursor:pointer;font-size:11.5px">
            <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${st.num};border:1px solid #fff"></span>
            ${SA.esc(d.label)}
          </button>`;
        }).join('')}
        <button type="button" class="b s${ST.chestPresetOpen ? ' on' : ''}" onclick="SA.Print.toggleChestPresetPanel()" style="margin-left:auto;min-height:28px;padding:3px 10px;font-size:12px">🎨 ৪০ কালার প্রিসেট ${ST.chestPresetOpen ? '▴' : '▾'}</button>
      </div>
      ${presetStudioHtml}
      <div class="row-gap" style="margin:6px 0">
        <span class="mu" style="font-weight:700">কালার মোড:</span>
        <button type="button" class="b s${ST.chestColorBy === 'div_preset' ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestColorBy','div_preset')">🎨 বিভাগ প্রিসেট (৪০ কালার)</button>
        <button type="button" class="b s${ST.chestColorBy === 'both' ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestColorBy','both')">🏫 ইউনিট ফ্রেম (স্কুল/জিপি/সার্কেল/মহকুমা) + 🏅 বালক-বালিকা/বিভাগ নম্বর</button>
        <button type="button" class="b s${ST.chestColorBy === 'div_frame' ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestColorBy','div_frame')">🏅 বিভাগ ফ্রেম + 🏫 স্কুল নম্বর</button>
        <button type="button" class="b s${ST.chestColorBy === 'school_red' ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestColorBy','school_red')">🏫 স্কুল ফ্রেম + 🔴 ৩ডি লাল নম্বর</button>
      </div>
      <div class="row-gap" style="margin:6px 0">
        <span class="mu" style="font-weight:700">প্রতিযোগিতার স্তর:</span>
        ${lvlBtns.map(([k, lb]) => `<button type="button" class="b s${ST.chestLevel === k ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestLevel','${k}')">${lb}</button>`).join('')}
      </div>
      <div class="row-gap" style="margin:6px 0 8px">
        <button type="button" class="b s${ST.chestOri === 'landscape' ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestOri','landscape')">Landscape (A4-এ ৪টি)</button>
        <button type="button" class="b s${ST.chestOri === 'portrait' ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestOri','portrait')">Portrait (A4-এ ৪টি)</button>
        <button type="button" class="b s${ST.chestGroup === 'unit' ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestGroup','unit')">স্কুল/ইউনিট অনুযায়ী</button>
        <button type="button" class="b s${ST.chestGroup === 'ev' ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestGroup','ev')">ইভেন্ট অনুযায়ী</button>
        <button type="button" class="b s${ST.chestLang !== 'bn' ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestLang','${ST.chestLang === 'bn' ? 'en' : 'bn'}')">🌐 ভাষা: ${ST.chestLang === 'bn' ? 'বাংলা' : 'English'}</button>
        <button type="button" class="b s${ST.chestShowName ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestShowName',!${ST.chestShowName})">👤 নাম: ${ST.chestShowName ? 'হ্যাঁ' : 'না'}</button>
        <button type="button" class="b s${!ST.chestBw ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestBw',false)">🎨 রঙিন</button>
        <button type="button" class="b s${ST.chestBw ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestBw',true)">🖨️ সাদা-কালো</button>
        <button type="button" class="b s${ST.chestQr ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestQr',!${ST.chestQr})">📷 QR: ${ST.chestQr ? 'হ্যাঁ' : 'না'}</button>
        <button type="button" class="b s${ST.chestPhoto ? ' on' : ''}" onclick="SA.Print.setChestPrintOpt('chestPhoto',!${ST.chestPhoto})">🖼️ ছবি: ${ST.chestPhoto ? 'হ্যাঁ' : 'না'}</button>
      </div>
      <div class="alert-box ok" style="font-size:11.5px;padding:6px 10px;margin:4px 0 8px">
        📌 সক্রিয় স্তর: <b>${SA.esc(chestLevelLabel(effLvl))}</b> — উপরে বাঁ দিকে চারকোনা (রাউন্ড-স্কোয়ার) লোগো, উপরে ডান দিকে QR কোড, মাঝে বিশাল ও বোল্ড চেস্ট নম্বর এবং নিচে সরু প্লেন লাইনে নাম, প্রযোজ্য বিদ্যালয়/স্তর ও <b>বালক/বালিকা ক-খ-গ • প্রতিযোগিতা</b>।
      </div>
      <div class="row-gap">
        <button type="button" class="b p" onclick="SA.Print.previewChestCards('all')">👁️ সবার চেস্ট কার্ড প্রিন্ট</button>
        <button type="button" class="b" style="background:var(--pale);border-color:var(--acc)" onclick="SA.Print.previewChestCards('new')">🆕 শুধু নতুনদের চেস্ট কার্ড প্রিন্ট (${getNewChestIds().length} জন)</button>
        <button type="button" class="b" onclick="SA.Print.openChestPresetPopup()">🪟 কার্ড পপ-আপ প্রিভিউ</button>
        <button type="button" class="b" onclick="SA.Print.previewEscortBadges()">🏷️ এসকর্ট ব্যাজ প্রিন্ট</button>
        <button type="button" class="b" onclick="SA.Print.previewOfficialBadges()">🎖️ বিচারক / অতিথি ব্যাজ</button>
      </div>
      ${opts.noPvHost ? '' : '<div id="sa-pv-host" style="margin-top:10px"></div>'}`;
  }

  SA.Print = {
    renderFieldTab,
    renderCertTab,
    renderChestPrintControls,
    showPreview,
    printDoc,
    renderLetterhead: renderTricolorLetterhead,
    downloadSingleBlindPng,

    printCurrent() {
      let html = ST.lastHtml;
      if (ST.lastTitle === 'চেস্ট কার্ড (A4)') html = buildChestCardsHtml() || html;
      else if (ST.lastTitle === 'সার্টিফিকেট (A4)') html = buildCertificatesHtml() || html;
      ST.lastHtml = html || '';
      printDoc(ST.lastHtml, ST.lastTitle, ST.lastOpts || {});
    },
    downloadCurrent() {
      let html = ST.lastHtml;
      if (ST.lastTitle === 'চেস্ট কার্ড (A4)') html = buildChestCardsHtml() || html;
      else if (ST.lastTitle === 'সার্টিফিকেট (A4)') html = buildCertificatesHtml() || html;
      ST.lastHtml = html || '';
      downloadDoc(ST.lastHtml, ST.lastTitle, ST.lastOpts || {});
    },
    closePreview() { const h = $('sa-pv-host'); if (h) h.innerHTML = ''; if ((ST.lastTitle === 'চেস্ট কার্ড (A4)' || ST.lastTitle === 'সার্টিফিকেট (A4)') && _pvDirty) { _pvDirty = false; SA.Shell.render(); } },
    setFieldSub(s) { ST.fieldSub = s; SA.Shell.render(); },
    setEvIdx(i) { ST.evIdx = i; ST.allEventsMode = false; SA.Shell.render(); },
    setSheetOpt(k, v) { ST[k] = v; SA.Shell.render(); },
    setBlind(k, v) { ST[k] = v; SA.Shell.render(); },
    setGym(k, v) { ST[k] = v; SA.Shell.render(); },
    setCertOpt(k, v) { const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim()); ST[k] = v; SA.Shell.render(); this._refreshCertPreviewIfOpen(pvOpen); },
    _refreshChestPreviewIfOpen(wasOpen) {
      if (wasOpen && ST.lastTitle === 'চেস্ট কার্ড (A4)') {
        showPreview(buildChestCardsHtml(), 'চেস্ট কার্ড (A4)', { noWatermark: true, noScroll: true, isChestPreview: true });
      }
    },
    setChestPrintOpt(k, v) {
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      ST[k] = v;
      if (k === 'chestColorBy' && v === 'div_preset') {
        ST.chestPresetOpen = true;
        ST.chestBw = false;
      }
      SA.Shell.render();
      this._refreshChestPreviewIfOpen(pvOpen);
    },
    setChestPreviewTarget(targetKey) {
      ST.chestPresetTarget = targetKey || 'boys:A';
      showPreview(buildChestCardsHtml(), 'চেস্ট কার্ড (A4)', { noWatermark: true, noScroll: true, isChestPreview: true });
    },
    setChestPreviewPart(part) {
      if (!['both', 'frame', 'num'].includes(part)) return;
      ST.chestApplyPart = part;
      showPreview(buildChestCardsHtml(), 'চেস্ট কার্ড (A4)', { noWatermark: true, noScroll: true, isChestPreview: true });
    },
    applyChestPresetInPreview(presetId) {
      const p = CHEST_PRESET_MAP[presetId];
      if (!p) return;
      const part = ST.chestApplyPart || 'both';
      ST.chestDivPresets = ST.chestDivPresets || loadChestDivPresets();
      const target = ST.chestPresetTarget || 'all';
      const keys = target === 'all' ? getChestDivs().map(d => d.key) : [target];
      keys.forEach(k => {
        const cur = getDivPresetStyle(k);
        const nextFrame = (part === 'frame' || part === 'both') ? p.frame : cur.frame;
        const nextNum = (part === 'num' || part === 'both') ? p.num : cur.num;
        const nextFpId = (part === 'frame' || part === 'both') ? p.id : cur.framePresetId;
        const nextNpId = (part === 'num' || part === 'both') ? p.id : cur.numPresetId;
        ST.chestDivPresets[k] = {
          presetId: (nextFpId === nextNpId) ? nextFpId : 'custom',
          framePresetId: nextFpId,
          numPresetId: nextNpId,
          frame: nextFrame,
          num: nextNum
        };
      });
      ST.chestBw = false;
      ST.chestColorBy = 'div_preset';
      saveChestDivPresets();
      const partTxt = part === 'frame' ? 'ব্যাকগ্রাউন্ডে' : part === 'num' ? 'চেস্ট নম্বরে' : 'ব্যাকগ্রাউন্ড ও নম্বরে';
      const d = getChestDivs().find(x => x.key === target);
      _pvDirty = true;
      SA.toast(`${target === 'all' ? 'সব বিভাগে' : (d ? d.label : target) + ':'} ${partTxt} «${p.name}» ✔`);
      showPreview(buildChestCardsHtml(), 'চেস্ট কার্ড (A4)', { noWatermark: true, noScroll: true, isChestPreview: true });
    },
    livePreviewChestColor(part, hex, showMsg) {
      if (!hex || (part !== 'frame' && part !== 'num')) return;
      ST.chestDivPresets = ST.chestDivPresets || loadChestDivPresets();
      const target = ST.chestPresetTarget || 'all';
      const keys = target === 'all' ? getChestDivs().map(d => d.key) : [target];
      keys.forEach(k => {
        const cur = getDivPresetStyle(k);
        const nextFrame = part === 'frame' ? hex : cur.frame;
        const nextNum = part === 'num' ? hex : cur.num;
        const nextFpId = part === 'frame' ? 'custom' : cur.framePresetId;
        const nextNpId = part === 'num' ? 'custom' : cur.numPresetId;
        ST.chestDivPresets[k] = {
          presetId: 'custom',
          framePresetId: nextFpId,
          numPresetId: nextNpId,
          frame: nextFrame,
          num: nextNum
        };
      });
      ST.chestBw = false;
      ST.chestColorBy = 'div_preset';
      saveChestDivPresets();
      _pvDirty = true;
      const frame = $('sa-pv-frame');
      const html = buildChestCardsHtml();
      if (html && frame) {
        const land = /size:\s*A4\s+landscape/i.test(html);
        const pw = land ? 1123 : 794;
        const host = $('sa-pv-host');
        const hostW = (host && host.clientWidth) || global.innerWidth || 820;
        const zoom = Math.max(0.32, Math.min(1, (hostW - 28) / (pw + 24))).toFixed(3);
        ST.lastHtml = html;
        try { frame.srcdoc = buildPrintDoc(html, 'চেস্ট কার্ড (A4)', zoom, { noWatermark: true, isChestPreview: true }); } catch (_e) {}
      }
      if (showMsg) {
        SA.toast(`${part === 'frame' ? 'ব্যাকগ্রাউন্ড কালার' : 'চেস্ট নম্বর কালার'} ${String(hex).toUpperCase()} সেভ হয়েছে ✔`);
      }
    },
    toggleChestPresetPanel(forceOpen) {
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      ST.chestPresetOpen = typeof forceOpen === 'boolean' ? forceOpen : !ST.chestPresetOpen;
      SA.Shell.render();
      this._refreshChestPreviewIfOpen(pvOpen);
    },
    selectChestPresetTarget(targetKey, openPanel) {
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      ST.chestPresetTarget = targetKey || 'boys:A';
      if (openPanel) ST.chestPresetOpen = true;
      SA.Shell.render();
      this._refreshChestPreviewIfOpen(pvOpen);
    },
    setChestPresetCat(cat) {
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      ST.chestPresetCat = cat || 'all';
      SA.Shell.render();
      this._refreshChestPreviewIfOpen(pvOpen);
    },
    setChestApplyPart(part, inPopup) {
      if (!['both', 'frame', 'num'].includes(part)) return;
      ST.chestApplyPart = part;
      if (inPopup) {
        _popDirty = true;
        refreshChestPopupUi();
        return;
      }
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      SA.Shell.render();
      this._refreshChestPreviewIfOpen(pvOpen);
    },
    setChestPopupAuto(checked) {
      ST.chestPresetPopupAuto = !!checked;
      SA.toast(checked ? 'প্রিসেট বাছলেই পপ-আপ কার্ড দেখাবে ✔' : 'অটো পপ-আপ বন্ধ করা হয়েছে');
    },
    openChestPresetPopup() {
      _popDirty = false;
      refreshChestPopupUi();
    },
    closeChestPresetPopup(openFullPreview) {
      const pop = $('sa-chest-pop');
      if (pop) pop.style.display = 'none';
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      if (_popDirty) {
        _popDirty = false;
        SA.Shell.render();
        if (!openFullPreview) this._refreshChestPreviewIfOpen(pvOpen);
      }
      if (openFullPreview) {
        setTimeout(() => SA.Print.previewChestCards(), 40);
      }
    },
    setChestPopupOpt(k, v) {
      ST[k] = v;
      _popDirty = true;
      refreshChestPopupUi();
    },
    setChestPopupTarget(targetKey) {
      ST.chestPresetTarget = targetKey || 'boys:A';
      _popDirty = true;
      refreshChestPopupUi();
    },
    stepChestPreset(dir) {
      const target = ST.chestPresetTarget || 'all';
      const part = ST.chestApplyPart || 'both';
      const _d0 = getChestDivs()[0]; const ds = getDivPresetStyle(target === 'all' ? ((_d0 && _d0.key) || 'boys:A') : target);
      const curIdx = activePresetIndexFor(ds, part);
      const nextIdx = (curIdx < 0 ? 0 : curIdx + dir + CHEST_COLOR_PRESETS.length) % CHEST_COLOR_PRESETS.length;
      this.applyChestPreset(CHEST_COLOR_PRESETS[nextIdx].id, true);
    },
    applyChestPreset(presetId, fromPopup) {
      const p = CHEST_PRESET_MAP[presetId];
      if (!p) return;
      const part = ST.chestApplyPart || 'both';
      ST.chestDivPresets = ST.chestDivPresets || loadChestDivPresets();
      const target = ST.chestPresetTarget || 'all';
      const keys = target === 'all' ? getChestDivs().map(d => d.key) : [target];
      keys.forEach(k => {
        const cur = getDivPresetStyle(k);
        const nextFrame = (part === 'frame' || part === 'both') ? p.frame : cur.frame;
        const nextNum = (part === 'num' || part === 'both') ? p.num : cur.num;
        const nextFpId = (part === 'frame' || part === 'both') ? p.id : cur.framePresetId;
        const nextNpId = (part === 'num' || part === 'both') ? p.id : cur.numPresetId;
        ST.chestDivPresets[k] = {
          presetId: (nextFpId === nextNpId) ? nextFpId : 'custom',
          framePresetId: nextFpId,
          numPresetId: nextNpId,
          frame: nextFrame,
          num: nextNum
        };
      });
      ST.chestBw = false;
      ST.chestColorBy = 'div_preset';
      saveChestDivPresets();

      const partTxt = part === 'frame' ? 'ব্যাকগ্রাউন্ডে' : part === 'num' ? 'চেস্ট নম্বরে' : 'ব্যাকগ্রাউন্ড ও নম্বরে';
      if (target === 'all') {
        SA.toast(`সব বিভাগে ${partTxt} «${p.name}» সেট হয়েছে ✔`);
      } else {
        const d = getChestDivs().find(x => x.key === target);
        SA.toast(`${d ? d.label : target}: ${partTxt} «${p.name}» সেট হয়েছে ✔`);
      }

      if (fromPopup || ST.chestPresetPopupAuto !== false) {
        _popDirty = true;
        refreshChestPopupUi();
        return;
      }
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      SA.Shell.render();
      this._refreshChestPreviewIfOpen(pvOpen);
    },
    liveChestCustomColor(part, hex, showMsg) {
      if (!hex || (part !== 'frame' && part !== 'num')) return;
      ST.chestDivPresets = ST.chestDivPresets || loadChestDivPresets();
      const target = ST.chestPresetTarget || 'all';
      const keys = target === 'all' ? getChestDivs().map(d => d.key) : [target];
      keys.forEach(k => {
        const cur = getDivPresetStyle(k);
        const nextFrame = part === 'frame' ? hex : cur.frame;
        const nextNum = part === 'num' ? hex : cur.num;
        const nextFpId = part === 'frame' ? 'custom' : cur.framePresetId;
        const nextNpId = part === 'num' ? 'custom' : cur.numPresetId;
        ST.chestDivPresets[k] = {
          presetId: 'custom',
          framePresetId: nextFpId,
          numPresetId: nextNpId,
          frame: nextFrame,
          num: nextNum
        };
      });
      ST.chestBw = false;
      ST.chestColorBy = 'div_preset';
      saveChestDivPresets();
      _popDirty = true;
      const hxEl = $(part === 'frame' ? 'sa-cp-hex-frame' : 'sa-cp-hex-num');
      if (hxEl) hxEl.textContent = String(hex).toUpperCase();
      renderPopupCardIntoStage();
      if (showMsg) SA.toast(`${part === 'frame' ? 'ব্যাকগ্রাউন্ড কালার' : 'চেস্ট নম্বর কালার'} ${hex.toUpperCase()} সেভ হয়েছে ✔`);
    },
    setChestCustomColor(part, hex) {
      if (!hex || (part !== 'frame' && part !== 'num')) return;
      ST.chestDivPresets = ST.chestDivPresets || loadChestDivPresets();
      const target = ST.chestPresetTarget || 'all';
      const keys = target === 'all' ? getChestDivs().map(d => d.key) : [target];
      keys.forEach(k => {
        const cur = getDivPresetStyle(k);
        const nextFrame = part === 'frame' ? hex : cur.frame;
        const nextNum = part === 'num' ? hex : cur.num;
        const nextFpId = part === 'frame' ? 'custom' : cur.framePresetId;
        const nextNpId = part === 'num' ? 'custom' : cur.numPresetId;
        ST.chestDivPresets[k] = {
          presetId: 'custom',
          framePresetId: nextFpId,
          numPresetId: nextNpId,
          frame: nextFrame,
          num: nextNum
        };
      });
      ST.chestBw = false;
      ST.chestColorBy = 'div_preset';
      saveChestDivPresets();
      SA.toast(`${part === 'frame' ? 'ব্যাকগ্রাউন্ড কালার' : 'চেস্ট নম্বর কালার'} ${hex.toUpperCase()} সেভ হয়েছে ✔`);
      if (ST.chestPresetPopupAuto !== false) {
        _popDirty = true;
        refreshChestPopupUi();
        return;
      }
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      SA.Shell.render();
      this._refreshChestPreviewIfOpen(pvOpen);
    },
    autoSpreadChestPresets() {
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      ST.chestDivPresets = ST.chestDivPresets || loadChestDivPresets();
      const pool = CHEST_COLOR_PRESETS.slice();
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
      }
      const divs = getChestDivs();
      divs.forEach((d, idx) => {
        const p = pool[idx % pool.length];
        ST.chestDivPresets[d.key] = { presetId: p.id, framePresetId: p.id, numPresetId: p.id, frame: p.frame, num: p.num };
      });
      ST.chestBw = false;
      ST.chestColorBy = 'div_preset';
      saveChestDivPresets();
      SA.toast(`${divs.length}টি বিভাগে আলাদা আলাদা কালার প্রিসেট সাজানো হয়েছে ✔`);
      SA.Shell.render();
      this._refreshChestPreviewIfOpen(pvOpen);
    },
    resetChestPresets() {
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      ST.chestDivPresets = defaultChestDivPresets();
      ST.chestApplyPart = 'both';
      saveChestDivPresets();
      SA.toast('বিভাগ কালার প্রিসেট ডিফল্টে রিসেট হয়েছে ✔');
      SA.Shell.render();
      this._refreshChestPreviewIfOpen(pvOpen);
    },

    openEventFromQr(cat, sec, ev) {
      const all = SA.Rules.allEvents();
      const idx = all.findIndex(x => x[0] === cat && (x[1] || '') === (sec || '') && x[2] === ev);
      if (idx >= 0) {
        ST.fieldSub = 'sheets';
        ST.evIdx = idx;
        ST.allEventsMode = false;
        SA.Shell.setTab('field');
        SA.toast(`ইভেন্ট QR শনাক্ত: ${ev}`);
        setTimeout(() => SA.Print.previewEventSheets(), 120);
      }
    },

    previewChestCards(scope) {
      if (scope === 'new' || scope === 'all') ST.chestPrintScope = scope;
      const title = ST.chestPrintScope === 'new' ? 'নতুন চেস্ট কার্ড (A4)' : 'চেস্ট কার্ড (A4)';
      showPreview(buildChestCardsHtml(), title, { noWatermark: true, isChestPreview: true });
    },
    previewEscortBadges() {
      BADGE_ST = { tpl: 'escort_minimal', presetIdx: 6, role: 'ESCORT', count: 4, mode: 'escort' };
      showPreview(buildEscortBadgesHtml(null, 4, BADGE_ST), 'এসকর্ট আইডি ব্যাজ (প্রিমিয়াম)', { noWatermark: true });
    },
    previewOfficialBadges() {
      const role = prompt('ব্যাজের পদবী লিখুন (JUDGE / ESCORT / VOLUNTEER / শিক্ষক / শিক্ষিকা / STAFF):', 'JUDGE');
      if (!role) return;
      const cnt = prompt('কয়টি ব্যাজ প্রিন্ট করবেন?', '4');
      const rTrim = role.trim();
      const rm = badgeRoleMeta(rTrim);
      BADGE_ST = { tpl: rTrim.includes('শিক্ষক') ? 'teacher_classic' : 'royal_wave', presetIdx: rm.defPreset, role: rTrim, count: parseInt(cnt, 10) || 4, mode: 'official' };
      showPreview(buildEscortBadgesHtml(rTrim, BADGE_ST.count, BADGE_ST), `${rTrim} ব্যাজ (প্রিমিয়াম)`, { noWatermark: true });
    },
    updateBadgePreview(patch) {
      Object.assign(BADGE_ST, patch || {});
      if (patch && patch.role && patch.role !== 'ESCORT_LIST' && patch.presetIdx === undefined) {
        BADGE_ST.presetIdx = badgeRoleMeta(patch.role).defPreset;
      }
      const isEscList = BADGE_ST.mode === 'escort' || BADGE_ST.role === 'ESCORT_LIST';
      const html = buildEscortBadgesHtml(isEscList ? null : BADGE_ST.role, BADGE_ST.count, BADGE_ST);
      showPreview(html, isEscList ? 'এসকর্ট আইডি ব্যাজ (প্রিমিয়াম)' : `${BADGE_ST.role} ব্যাজ (প্রিমিয়াম)`, { noWatermark: true });
    },
    previewSchedule() { showPreview(buildScheduleHtml(), 'মাস্টার শিডিউল'); },
    previewEkNojor() {
      const hd = effHeader();
      const tl = SA.Rules.getScheduleTimeline(false).filter(x => x.kind === 'event');
      const aths = scopedAthletes();
      let sectionsHtml = '';
      tl.forEach(it => {
        const list = aths
          .filter(a => a.cat === it.cat && String(a.sec || '') === String(it.sec || '') && (a.events || []).includes(it.ev))
          .sort(cmpChest);
        if (!list.length) return;
        const divLbl = `${SA.Rules.catLabel(it.cat)}${it.sec ? ' ' + SA.Rules.secLabel(it.cat, it.sec) : ''}`;
        sectionsHtml += `
          <div style="margin-bottom:5mm;page-break-inside:avoid">
            <div style="background:#1e3a8a;color:#fff;padding:3px 8px;font-weight:800;font-size:11.5px;border-radius:3px 3px 0 0">
              #${it.seqNo} • বিভাগ: ${SA.esc(divLbl)} &nbsp;|&nbsp; প্রতিযোগিতা: ${SA.esc(it.ev)} (${list.length} জন)
            </div>
            <table>
              <thead><tr><th style="width:12%;text-align:center">ক্রমিক নং</th><th>প্রতিযোগীর নাম</th><th style="width:20%;text-align:center">চেস্ট নং</th></tr></thead>
              <tbody>
                ${list.map((a, idx) => `
                  <tr>
                    <td style="text-align:center">${idx + 1}</td>
                    <td><b>${SA.esc(a.name_bn || a.name || '')}</b>${a.name_bn && a.name ? ' (' + SA.esc(a.name) + ')' : ''}</td>
                    <td style="text-align:center;font-weight:800">${SA.esc(a.chest || '—')}</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>`;
      });
      const html = `<style>@page{size:A4 portrait;margin:7mm}</style>
        <div class="pg">
          ${renderTricolorLetterhead({
            title: SA.esc(hd.h),
            sub1: `${SA.esc(hd.unitName)}${hd.d ? ' • ' + SA.esc(hd.d) : ''}`,
            sub2: 'এক নজর তালিকা (মাস্টার শিডিউল অনুযায়ী — বিভাগ ও ইভেন্টভিত্তিক)',
            rightHtml: '<div style="width:12mm"></div>'
          })}
          ${sectionsHtml || '<p style="text-align:center">কোনো প্রতিযোগীর তথ্য পাওয়া যায়নি।</p>'}
        </div>`;
      showPreview(html, 'এক নজর তালিকা (A4)');
    },

    async setMsConfig(key, val) {
      const ms = SA.Rules.getMasterSchedule();
      ms[key] = val;
      await SA.Rules.saveMasterSchedule(ms);
      SA.toast('মাস্টার শিডিউল আপডেট হয়েছে ✔');
    },
    async toggleMsLock() {
      const ms = SA.Rules.getMasterSchedule();
      if (!ms) return;
      if (ms.locked) {
        const ok = await verifyUnitPinForSchedule('মাস্টার শিডিউলের লক খুলতে');
        if (!ok) return;
        ms.locked = false;
        await SA.Rules.saveMasterSchedule(ms);
        SA.toast('🔓 মাস্টার শিডিউল আনলক করা হয়েছে ✔');
      } else {
        ms.locked = true;
        await SA.Rules.saveMasterSchedule(ms);
        SA.toast('🔒 মাস্টার শিডিউল লক করা হয়েছে — এখন পিন ছাড়া ডিলিট বা পরিবর্তন হবে না ✔');
      }
      SA.Shell.render();
    },
    async sortMsBySerial() {
      if (isMsLockedGuard()) return;
      const ms = SA.Rules.getMasterSchedule();
      if (!ms || !Array.isArray(ms.items) || !ms.items.length) return;
      const inputs = [...document.querySelectorAll('.ms-sl-in')];
      const slMap = new Map();
      inputs.forEach(el => {
        const rIdx = parseInt(el.getAttribute('data-raw-idx'), 10);
        const val = parseFloat(el.value);
        if (!isNaN(rIdx) && !isNaN(val)) slMap.set(rIdx, val);
      });
      if (!slMap.size) return SA.toast('সাজানোর মতো কোনো সিরিয়াল নম্বর পাওয়া যায়নি।');
      const indexed = ms.items.map((item, rawIdx) => ({
        item,
        rawIdx,
        sl: slMap.has(rawIdx) ? slMap.get(rawIdx) : (item.hidden ? 999999 : 99999 + rawIdx)
      }));
      indexed.sort((a, b) => (a.sl - b.sl) || (a.rawIdx - b.rawIdx));
      ms.items = indexed.map(x => x.item);
      await SA.Rules.saveMasterSchedule(ms);
      SA.toast('🔢 সিরিয়াল নম্বর অনুযায়ী মাস্টার শিডিউল সাজানো হয়েছে ✔');
      SA.Shell.render();
    },
    async moveMsItem(idx, dir) {
      if (isMsLockedGuard()) return;
      const ms = SA.Rules.getMasterSchedule();
      const target = idx + dir;
      if (idx < 0 || target < 0 || idx >= ms.items.length || target >= ms.items.length) return;
      const tmp = ms.items[idx];
      ms.items[idx] = ms.items[target];
      ms.items[target] = tmp;
      await SA.Rules.saveMasterSchedule(ms);
    },
    async setMsCustomTime(idx, val) {
      const ms = SA.Rules.getMasterSchedule();
      if (!ms.items[idx]) return;
      ms.items[idx].customTime = String(val || '').trim();
      await SA.Rules.saveMasterSchedule(ms);
    },
    async setMsStartDate(val) {
      SA.SchedDates.setStartDate(val);
      const ms = SA.Rules.getMasterSchedule();
      ms.startDate = String(val || '').trim();
      await SA.Rules.saveMasterSchedule(ms);
      SA.toast('ডিফল্ট তারিখ সেভ হয়েছে ✔');
      SA.Shell.render();
    },
    addMsDate() {
      const el = $('ms-new-date-in');
      const val = (el && el.value) ? String(el.value).trim() : '';
      if (!val) return SA.toast('আগে ক্যালেন্ডার থেকে একটি তারিখ বাছুন।');
      SA.SchedDates.addDate(val);
      ST.schedPickDate = val;
      SA.toast(`তারিখ ${SA.SchedDates.fmt(val)} যুক্ত হয়েছে ✔`);
      SA.Shell.render();
    },
    async deleteMsDate(d) {
      const val = String(d || ST.schedPickDate || '').trim();
      if (!val) return;
      if (!confirm(`তারিখ ${SA.SchedDates.fmt(val)} তালিকা থেকে পুরোপুরি মুছে ফেলতে চান? এই তারিখের ইভেন্টগুলো ডিফল্ট তারিখে ফিরে যাবে।`)) return;
      SA.SchedDates.removeDate(val);
      const ms = SA.Rules.getMasterSchedule();
      if (ms) {
        if (ms.startDate === val) ms.startDate = SA.SchedDates.getStartDate() || '';
        if (Array.isArray(ms.items)) {
          ms.items.forEach(it => { if (it && it.customDate === val) it.customDate = ''; });
        }
        await SA.Rules.saveMasterSchedule(ms);
      }
      const rem = SA.SchedDates.getAllDates();
      ST.schedPickDate = rem[0] || '';
      SA.toast(`🗑️ তারিখ ${SA.SchedDates.fmt(val)} মুছে ফেলা হয়েছে ✔`);
      SA.Shell.render();
    },
    setSchedPickDate(d) {
      ST.schedPickDate = String(d || '').trim();
      SA.Shell.render();
    },
    toggleMsDateItem(itemKey, dateVal, checked) {
      SA.SchedDates.toggleKeyOnDate(itemKey, dateVal, checked);
      SA.Shell.render();
    },
    async setMsCustomDate(idx, val) {
      const ms = SA.Rules.getMasterSchedule();
      if (!ms.items[idx]) return;
      const d = String(val || '').trim();
      SA.SchedDates.setItemDate(ms.items[idx], d);
      ms.items[idx].customDate = d;
      await SA.Rules.saveMasterSchedule(ms);
      SA.toast(d ? `তারিখ ${SA.SchedDates.fmt(d)} সেভ হয়েছে ✔` : 'তারিখ ডিফল্টে ফিরেছে');
      SA.Shell.render();
    },
    async sortMsByDateTime() {
      if (isMsLockedGuard()) return;
      const ms = SA.Rules.getMasterSchedule();
      if (!ms || !Array.isArray(ms.items) || !ms.items.length) return;
      const tlAll = SA.Rules.getScheduleTimeline(true);
      const timeByRaw = new Map();
      tlAll.forEach(it => {
        const t = it.customTime || it.autoTime || it.displayTime || '';
        timeByRaw.set(it.rawIdx, parseTimeToMins(t));
      });
      const indexed = ms.items.map((item, rawIdx) => ({
        item,
        rawIdx,
        d: SA.SchedDates.getItemDate(item) || '9999-99-99',
        t: timeByRaw.has(rawIdx) ? timeByRaw.get(rawIdx) : 9999
      }));
      indexed.sort((a, b) => a.d.localeCompare(b.d) || (a.t - b.t) || (a.rawIdx - b.rawIdx));
      ms.items = indexed.map(x => x.item);
      await SA.Rules.saveMasterSchedule(ms);
      SA.toast('🕒 তারিখ ও সময় অনুযায়ী মাস্টার শিডিউল পরপর সাজানো হয়েছে ✔');
      SA.Shell.render();
    },
    previewScheduleCompact(filterDate) {
      showPreview(buildScheduleCompactHtml(filterDate || 'all'), '১-পাতা কমপ্যাক্ট মাস্টার শিডিউল (A4)');
    },
    async downloadScheduleTemplate() {
      const tl = SA.Rules.getScheduleTimeline(false);
      const headers = ['Sl', 'Date(DD-MM-YYYY)', 'Time', 'Type', 'Category', 'Group', 'Event / Break Title', 'Subtitle / Note'];
      const rows = [headers];
      const defDate = SA.SchedDates.getStartDate() || '';

      tl.forEach((it, idx) => {
        const dtIso = SA.SchedDates.getItemDate(it) || defDate;
        const dtDisp = dtIso ? SA.SchedDates.fmt(dtIso) : '';
        const tmDisp = it.customTime || it.displayTime || it.autoTime || '';
        if (it.kind === 'break') {
          rows.push([idx + 1, dtDisp, tmDisp, 'Break', '', '', it.title || 'Break', it.subtitle || '']);
        } else {
          rows.push([
            idx + 1,
            dtDisp,
            tmDisp,
            'Event',
            toEnCatName(it.cat, SA.Rules.catLabel(it.cat)),
            it.sec ? toEnSecName(it.cat, it.sec) : '',
            toEnEventName(it.ev),
            it.note || ''
          ]);
        }
      });

      const fileBase = 'sports-arena-master-schedule-template';
      if (typeof global.ExcelJS !== 'undefined') {
        try {
          const wb = new global.ExcelJS.Workbook();
          const ws = wb.addWorksheet('Schedule');
          const listWs = wb.addWorksheet('ScheduleLists');
          listWs.state = 'hidden';

          rows.forEach(r => ws.addRow(r));
          const hRow = ws.getRow(1);
          hRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
          hRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } };
          const widths = [8, 18, 14, 12, 16, 18, 30, 26];
          widths.forEach((w, i) => { ws.getColumn(i + 1).width = w; });

          const cats = (SA.Rules.getCategories && SA.Rules.getCategories()) || [];
          const catLabels = [];
          const secSet = new Set();
          const evSet = new Set();
          cats.forEach(c => {
            const cl = toEnCatName(c.id, c.label || c.id);
            if (cl && !catLabels.includes(cl)) catLabels.push(cl);
            const secs = (SA.Rules.getSections && SA.Rules.getSections(c.id)) || [];
            const secPairs = secs.length ? secs : [{ id: '' }];
            secPairs.forEach(sp => {
              if (sp && sp.id) {
                const sl = toEnSecName(c.id, sp.id);
                if (sl) secSet.add(sl);
              }
              ((SA.Rules.eventsFor && SA.Rules.eventsFor(c.id, sp ? sp.id : '')) || []).forEach(e => {
                const en = toEnEventName(e);
                if (en) evSet.add(en);
              });
            });
          });
          (SA.Rules.allEvents() || []).forEach(item => {
            if (item && item[2]) {
              const en = toEnEventName(item[2]);
              if (en) evSet.add(en);
            }
          });

          const secLabels = Array.from(secSet);
          const evLabels = Array.from(evSet);
          ['Event', 'Break'].forEach((v, i) => { listWs.getCell(i + 1, 1).value = v; });
          catLabels.forEach((v, i) => { listWs.getCell(i + 1, 2).value = v; });
          secLabels.forEach((v, i) => { listWs.getCell(i + 1, 3).value = v; });
          evLabels.forEach((v, i) => { listWs.getCell(i + 1, 4).value = v; });

          const maxR = Math.max(120, rows.length + 30);
          for (let r = 2; r <= maxR; r++) {
            ws.getCell(r, 4).dataValidation = { type: 'list', allowBlank: true, formulae: ['=ScheduleLists!$A$1:$A$2'], showErrorMessage: false };
            if (catLabels.length) ws.getCell(r, 5).dataValidation = { type: 'list', allowBlank: true, formulae: [`=ScheduleLists!$B$1:$B$${catLabels.length}`], showErrorMessage: false };
            if (secLabels.length) ws.getCell(r, 6).dataValidation = { type: 'list', allowBlank: true, formulae: [`=ScheduleLists!$C$1:$C$${secLabels.length}`], showErrorMessage: false };
            if (evLabels.length) ws.getCell(r, 7).dataValidation = { type: 'list', allowBlank: true, formulae: [`=ScheduleLists!$D$1:$D$${evLabels.length}`], showErrorMessage: false };
          }

          const buf = await wb.xlsx.writeBuffer();
          const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `${fileBase}.xlsx`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 5000);
          SA.toast('📄 মাস্টার শিডিউল এক্সেল টেমপ্লেট ডাউনলোড হয়েছে ✔');
          return;
        } catch (err) {
          console.warn('Schedule ExcelJS fallback:', err);
        }
      }
      if (typeof global.XLSX !== 'undefined') {
        const wb = global.XLSX.utils.book_new();
        const ws = global.XLSX.utils.aoa_to_sheet(rows);
        global.XLSX.utils.book_append_sheet(wb, ws, 'Schedule');
        global.XLSX.writeFile(wb, `${fileBase}.xlsx`);
      } else {
        const csv = rows.map(r => r.map(v => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${fileBase}.csv`;
        a.click();
      }
      SA.toast('📄 মাস্টার শিডিউল টেমপ্লেট ডাউনলোড হয়েছে ✔');
    },
    async importScheduleExcel(inp) {
      if (isMsLockedGuard()) { if (inp) inp.value = ''; return; }
      const f = inp && inp.files && inp.files[0];
      if (!f) return;
      let rawRows = [];
      try {
        if (typeof global.XLSX !== 'undefined' && !/\.csv$/i.test(f.name)) {
          const buf = await f.arrayBuffer();
          const wb = global.XLSX.read(buf);
          const ws = wb.Sheets.Schedule || wb.Sheets[wb.SheetNames[0]];
          rawRows = global.XLSX.utils.sheet_to_json(ws, { header: 1 });
        } else {
          const txt = await f.text();
          rawRows = txt.split(/\r?\n/).filter(Boolean).map(line => line.split(',').map(c => c.replace(/^"|"$/g, '').trim()));
        }
      } catch (err) {
        inp.value = '';
        return SA.toast('এক্সেল ফাইল পড়া যায়নি: ' + (err && err.message ? err.message : ''));
      }
      if (!rawRows || rawRows.length < 2) {
        inp.value = '';
        return SA.toast('এক্সেল শিটে কোনো ডেটা পাওয়া যায়নি।');
      }

      const hdr = (rawRows[0] || []).map(h => String(h || '').trim().toLowerCase());
      const findCol = names => {
        for (const n of names) {
          const idx = hdr.findIndex(h => h === n || h.includes(n));
          if (idx !== -1) return idx;
        }
        return -1;
      };
      const colSl   = findCol(['sl', 'serial', 'ক্রম', 'সিরিয়াল']);
      const colDate = findCol(['date', 'তারিখ']);
      const colTime = findCol(['time', 'সময়']);
      const colType = findCol(['type', 'ধরন']);
      const colCat  = findCol(['category', 'cat', 'বিভাগ']);
      const colGrp  = findCol(['group', 'sec', 'উপ-বিভাগ', 'উপবিভাগ']);
      const colEv   = findCol(['event', 'title', 'প্রতিযোগিতা', 'ইভেন্ট']);
      const colNote = findCol(['subtitle', 'note', 'মন্তব্য', 'বিবরণ']);

      const cleanStr = v => String(v || '').normalize('NFC')
        .replace(/\u09DC/g, '\u09A1\u09BC')
        .replace(/\u09DD/g, '\u09A2\u09BC')
        .replace(/\u09DF/g, '\u09AF\u09BC')
        .replace(/[\u200B-\u200D\uFEFF]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      const toAsciiDigits = v => String(v || '').replace(/[০-৯]/g, d => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
      const looseKey = v => toAsciiDigits(cleanStr(v)).toLowerCase().replace(/বিভাগ/g, '').replace(/[\s\-_.&+]+/g, '');

      const parseDateIso = val => {
        if (val == null || val === '') return '';
        if (typeof val === 'number' && val > 20000 && val < 80000) {
          const dt = new Date(Math.round((val - 25569) * 86400 * 1000));
          if (!isNaN(dt.getTime())) return dt.toISOString().slice(0, 10);
        }
        const s = toAsciiDigits(String(val)).trim();
        if (!s || s === '—' || s === '-') return '';
        if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
        const m = /^(\d{1,2})[\-\/.](\d{1,2})[\-\/.](\d{2,4})$/.exec(s);
        if (m) {
          const dd = m[1].padStart(2, '0');
          const mm = m[2].padStart(2, '0');
          const yy = m[3].length === 2 ? ('20' + m[3]) : m[3];
          return `${yy}-${mm}-${dd}`;
        }
        if (SA.Bn && SA.Bn.parseDobToIso) return SA.Bn.parseDobToIso(val) || '';
        return '';
      };

      const parseTimeStr = val => {
        if (val == null || val === '') return '';
        if (typeof val === 'number' && val >= 0 && val < 1) {
          const totalMins = Math.round(val * 24 * 60);
          let hh = Math.floor(totalMins / 60) % 24;
          const mm = String(totalMins % 60).padStart(2, '0');
          const ap = hh >= 12 ? 'PM' : 'AM';
          const h12 = hh % 12 || 12;
          return `${h12}:${mm} ${ap}`;
        }
        return cleanStr(val);
      };

      const cats = (SA.Rules.getCategories && SA.Rules.getCategories()) || [];
      const validCats = new Set(cats.map(c => c.id));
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
        const hit = cats.find(c => looseKey(c.label) === looseKey(raw) || looseKey(toEnCatName(c.id, c.label)) === looseKey(raw));
        return hit ? hit.id : low;
      };

      const normSec = (catId, v) => {
        const raw = cleanStr(v);
        if (!raw || raw === '—' || raw === '-') return '';
        const secs = (SA.Rules.getSections && SA.Rules.getSections(catId)) || [];
        const lKey = looseKey(raw);
        const hit = secs.find(s => {
          const idK = looseKey(s.id);
          const lblK = looseKey((SA.Rules.secLabel && SA.Rules.secLabel(catId, s.id, false)) || s.label || '');
          const enK = looseKey(toEnSecName(catId, s.id));
          return idK === lKey || lblK === lKey || enK === lKey;
        });
        return hit ? hit.id : raw;
      };

      const ms = SA.Rules.getMasterSchedule();
      const existingItems = Array.isArray(ms.items) ? ms.items.slice() : [];
      const allEvs = SA.Rules.allEvents() || [];
      const usedExistingIdx = new Set();
      const nextItems = [];
      let evOk = 0, brkOk = 0, badRows = [];

      for (let i = 1; i < rawRows.length; i++) {
        const r = rawRows[i] || [];
        const get = idx => (idx >= 0 && r[idx] != null) ? r[idx] : '';
        const dtIso = parseDateIso(get(colDate >= 0 ? colDate : 1));
        const tmStr = parseTimeStr(get(colTime >= 0 ? colTime : 2));
        const tyRaw = cleanStr(get(colType >= 0 ? colType : 3)).toLowerCase();
        const catRaw = cleanStr(get(colCat >= 0 ? colCat : 4));
        const grpRaw = cleanStr(get(colGrp >= 0 ? colGrp : 5));
        const evRaw = cleanStr(get(colEv >= 0 ? colEv : 6));
        const noteRaw = cleanStr(get(colNote >= 0 ? colNote : 7));

        if (!evRaw && !catRaw) continue;

        const isBreak = tyRaw.includes('break') || tyRaw.includes('বিরতি') || (!catRaw && !!evRaw);
        if (isBreak) {
          const brkItem = {
            id: 'brk_' + Date.now().toString(36) + '_' + i,
            kind: 'break',
            title: evRaw || 'বিরতি',
            subtitle: noteRaw,
            zone: 'all',
            customTime: tmStr,
            customDate: dtIso,
            hidden: false,
            done: false
          };
          const slNumB = parseFloat(toAsciiDigits(get(colSl >= 0 ? colSl : 0)));
          brkItem._excelSl = isNaN(slNumB) ? (99999 + i) : slNumB;
          nextItems.push(brkItem);
          if (dtIso) SA.SchedDates.setItemDate(brkItem, dtIso);
          brkOk++;
          continue;
        }

        const cat = normCat(catRaw);
        const catObj = SA.Rules.getCategory && SA.Rules.getCategory(cat);
        const sec = (catObj && catObj.noSec) ? '' : normSec(cat, grpRaw);
        const evKeyTarget = looseKey(evRaw);

        // Match existing event item in master schedule first
        let matchIdx = existingItems.findIndex((it, idx) => {
          if (usedExistingIdx.has(idx) || it.kind !== 'event') return false;
          if (it.cat !== cat) return false;
          if (String(it.sec || '') !== String(sec || '')) return false;
          return looseKey(it.ev) === evKeyTarget || looseKey(toEnEventName(it.ev)) === evKeyTarget;
        });

        let itemObj = null;
        if (matchIdx >= 0) {
          usedExistingIdx.add(matchIdx);
          itemObj = Object.assign({}, existingItems[matchIdx], {
            customTime: tmStr,
            customDate: dtIso,
            note: noteRaw || existingItems[matchIdx].note || '',
            hidden: false
          });
        } else {
          // Match canonical event name from SA.Rules.allEvents()
          const foundAll = allEvs.find(([c, s, e]) =>
            c === cat && String(s || '') === String(sec || '') &&
            (looseKey(e) === evKeyTarget || looseKey(toEnEventName(e)) === evKeyTarget)
          );
          if (!validCats.has(cat) || !evRaw) {
            badRows.push(i + 1);
            continue;
          }
          const canonEv = foundAll ? foundAll[2] : evRaw;
          itemObj = {
            id: `ev_${cat}_${sec || 'open'}_${i}`,
            kind: 'event',
            cat,
            sec: sec || '',
            ev: canonEv,
            zone: SA.Rules.zoneOf(cat, canonEv),
            customTime: tmStr,
            customDate: dtIso,
            note: noteRaw,
            hidden: false,
            status: 'pending'
          };
        }

        const slNumE = parseFloat(toAsciiDigits(get(colSl >= 0 ? colSl : 0)));
        itemObj._excelSl = isNaN(slNumE) ? (99999 + i) : slNumE;
        nextItems.push(itemObj);
        if (dtIso) SA.SchedDates.setItemDate(itemObj, dtIso);
        evOk++;
      }

      if (!nextItems.length) {
        inp.value = '';
        return SA.modal('ইমপোর্ট ব্যর্থ', '<p>এক্সেল শিটে কোনো বৈধ ইভেন্ট বা বিরতির সারি পাওয়া যায়নি।</p>');
      }

      // Preserve any remaining existing events not listed in Excel as hidden so nothing is lost
      existingItems.forEach((it, idx) => {
        if (!usedExistingIdx.has(idx) && it.kind === 'event') {
          nextItems.push(Object.assign({}, it, { hidden: true }));
        }
      });

      nextItems.sort((a, b) => ((a._excelSl ?? 999999) - (b._excelSl ?? 999999)));
      nextItems.forEach(x => { delete x._excelSl; });
      ms.items = nextItems;
      await SA.Rules.saveMasterSchedule(ms);
      inp.value = '';
      SA.modal('মাস্টার শিডিউল আপডেট সম্পন্ন ✔', `<p>✅ সাজানো ইভেন্ট: <b>${evOk}টি</b><br>⏸️ বিরতি / বিশেষ পর্ব: <b>${brkOk}টি</b>${badRows.length ? `<br>⚠️ বাদ পড়া সারি: ${badRows.join(', ')}` : ''}<br><br>চেস্ট নম্বর তালিকা, ডাবল-ইভেন্ট ক্ল্যাশ সতর্কতা, QR কার্ড ও মাইক কলিং ক্রম স্বয়ংক্রিয়ভাবে নতুন ক্রমে সিঙ্ক হয়ে গেছে।</p>`);
      SA.Shell.render();
    },
    async toggleMsHide(idx) {
      if (isMsLockedGuard()) return;
      const ms = SA.Rules.getMasterSchedule();
      if (!ms.items[idx]) return;
      ms.items[idx].hidden = !ms.items[idx].hidden;
      await SA.Rules.saveMasterSchedule(ms);
    },
    async deleteMsItem(idx) {
      const ms = SA.Rules.getMasterSchedule();
      if (!ms.items[idx] || ms.items[idx].kind !== 'break') return;
      const ok = await verifyUnitPinForSchedule(`«${ms.items[idx].title || 'বিরতি'}» পর্বটি ডিলিট`);
      if (!ok) return;
      ms.items.splice(idx, 1);
      await SA.Rules.saveMasterSchedule(ms);
      SA.toast('পর্বটি শিডিউল থেকে বাদ দেওয়া হয়েছে');
    },
    async addMsBreak() {
      const title = ($('ms-brk-title') && $('ms-brk-title').value.trim()) || '';
      if (!title) return SA.toast('বিরতি বা বিশেষ পর্বের নাম লিখুন');
      const subtitle = ($('ms-brk-sub') && $('ms-brk-sub').value.trim()) || '';
      const ms = SA.Rules.getMasterSchedule();
      ms.items.push({ id: 'brk_' + Date.now().toString(36), kind: 'break', title, subtitle, zone: 'all', customTime: '', hidden: false, done: false });
      await SA.Rules.saveMasterSchedule(ms);
      SA.toast(`«${title}» মাস্টার শিডিউলে যুক্ত হয়েছে ✔`);
    },
    async quickAddMsBreak(title) {
      const ms = SA.Rules.getMasterSchedule();
      const item = { id: 'brk_' + Date.now().toString(36), kind: 'break', title, subtitle: '', zone: 'all', customTime: '', hidden: false, done: false };
      if (/উদ্বোধন/.test(title)) ms.items.unshift(item);
      else ms.items.push(item);
      await SA.Rules.saveMasterSchedule(ms);
      SA.toast(`«${title}» শিডিউলে যুক্ত হয়েছে ✔`);
    },
    async cycleMsStatus(idx) {
      const ms = SA.Rules.getMasterSchedule();
      const it = ms.items[idx];
      if (!it) return;
      if (it.kind === 'break') {
        it.done = !it.done;
        await SA.Rules.saveMasterSchedule(ms);
        return;
      }
      const order = ['pending', 'calling', 'running', 'done'];
      const cur = SA.Rules.getEventStatus(it.cat, it.sec, it.ev);
      const next = order[(order.indexOf(cur) + 1) % order.length];
      if (SA.CallingFlow && SA.CallingFlow.setStatus) {
        await SA.CallingFlow.setStatus(it.cat, it.sec, it.ev, next);
      }
    },
    async resetMsOrder() {
      const ok = await verifyUnitPinForSchedule('পুরো মাস্টার শিডিউল রিসেট / মুছে ফেলতে');
      if (!ok) return;
      const ms = { startTime: '10:30', slotMins: 15, items: [], locked: false };
      await SA.Rules.saveMasterSchedule(ms, true);
      const fresh = SA.Rules.getMasterSchedule();
      await SA.Rules.saveMasterSchedule(fresh);
      SA.toast('মাস্টার শিডিউল ডিফল্ট ক্রমে রিসেট হয়েছে ✔');
    },
    jumpMsToMic(cat, sec, evName) {
      if (SA.LiveTTS && SA.LiveTTS.selectEventByKey) {
        SA.LiveTTS.selectEventByKey(cat, sec, evName);
      }
      SA.Shell.setTab('live');
    },
    previewEventSheets() { showPreview(buildEventSheetsHtml(), 'ইভেন্ট শিট (কাস্টম কপি)'); },
    previewZoneQrCards() { showPreview(buildZoneQrCardsHtml(ST.qrZone, ST.qrPerPage), 'জোন QR কন্ট্রোল কার্ড (A4)', { noWatermark: true }); },
    previewBlindQr() { showPreview(buildBlindQrSheetHtml(ST.blindSec, ST.blindEv), `ব্লাইন্ড QR স্টিকার (সাংস্কৃতিক ${SA.Rules.secLabel('cult', ST.blindSec, false)})`, { noWatermark: true }); },
    previewBlindSheet(withRank) { showPreview(buildBlindJudgeSheetHtml(ST.blindSec, ST.blindEv, withRank), withRank ? 'ব্লাইন্ড ফাইনাল জাজমেন্ট শিট' : 'ব্লাইন্ড ব্যক্তিগত বিচারক শিট'); },
    previewGymSingle() { showPreview(buildGymSheetHtml(ST.gymCat, ST.gymSec), `জিমন্যাস্টিক্স ৪-জাজ শিট (${ST.gymCat}-${ST.gymSec})`, { noWatermark: true }); },
    previewGymAll4() {
      const html = ['boys|B', 'boys|C', 'girls|B', 'girls|C'].map(k => {
        const [c, s] = k.split('|');
        return buildGymSheetHtml(c, s);
      }).join('');
      showPreview(html, 'জিমন্যাস্টিক্স ৪টি বিভাগ স্কোরিং গাইড ও ৪-জাজ শিট', { noWatermark: true });
    },

    setSubOpt(k, v) {
      ST[k] = v;
      try {
        if (k === 'subRowsPerPage') localStorage.setItem('sa_sub_rows_v1', String(v));
        if (k === 'subSplitMode') localStorage.setItem('sa_sub_split_v1', String(v));
      } catch (_e) {}
      this.previewUnitList(ST.subLastUnitId);
    },
    previewUnitList(unitId) {
      const u = unitId ? SA.Auth.getUnit(unitId) : SA.Auth.getCurrentUnit();
      const title = `জমা তালিকা — ${(u && u.name) || 'Sports Arena'}`;
      showPreview(buildUnitSubmissionListHtml(unitId), title);
    },
    printUnitList(unitId) {
      const u = unitId ? SA.Auth.getUnit(unitId) : SA.Auth.getCurrentUnit();
      const title = `জমা তালিকা — ${(u && u.name) || 'Sports Arena'}`;
      printDoc(buildUnitSubmissionListHtml(unitId), title);
    },

    async assignBlindCodes() {
      const items = getBlindAthletes(ST.blindSec, ST.blindEv, false);
      if (!items.length) return SA.toast('এই বিভাগে কোনো প্রতিযোগী নেই।');
      for (let i = 0; i < items.length; i++) {
        const a = items[i].athlete;
        a.blind_code = blindCodeAt(ST.blindSec, i);
        await SA.DB.upsert('sa_athletes', a);
      }
      await SA.DB.logAudit(SA.Auth.session, 'blind_code_assign', 'sa_athletes', ST.blindSec, { ev: ST.blindEv, count: items.length });
      SA.toast(`${items.length} জনের গোপন কোড সেভ হয়েছে ✔`);
      SA.Shell.render();
    },

    _refreshCertPreviewIfOpen(wasOpen) {
      if (wasOpen && ST.lastTitle === 'সার্টিফিকেট (A4)') {
        showPreview(buildCertificatesHtml(), 'সার্টিফিকেট (A4)', { noWatermark: true, noScroll: true, isCertPreview: true });
      }
    },
    selectCertTpl(tplId) {
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      ST.certTpl = tplId || 'royal_ornate';
      const def = CERT_TEMPLATES.find(t => t.id === ST.certTpl);
      if (def && def.defPreset && CERT_PRESET_MAP[def.defPreset]) {
        const p = CERT_PRESET_MAP[def.defPreset];
        ST.certStyle = { presetId: p.id, pri: p.pri, dark: p.dark, acc: p.acc, bg: p.bg, ink: p.ink };
        saveCertStyle();
      }
      SA.Shell.render();
      this._refreshCertPreviewIfOpen(pvOpen);
    },
    toggleCertPresetPanel(forceOpen) {
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      ST.certPresetOpen = typeof forceOpen === 'boolean' ? forceOpen : !ST.certPresetOpen;
      SA.Shell.render();
      this._refreshCertPreviewIfOpen(pvOpen);
    },
    setCertPresetCat(cat) {
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      ST.certPresetCat = cat || 'all';
      SA.Shell.render();
      this._refreshCertPreviewIfOpen(pvOpen);
    },
    setCertPopupAuto(checked) {
      ST.certPresetPopupAuto = !!checked;
      SA.toast(checked ? 'প্রিসেট বাছলেই সার্টিফিকেট পপ-আপ দেখাবে ✔' : 'সার্টিফিকেট অটো পপ-আপ বন্ধ হয়েছে');
    },
    openCertPresetPopup() {
      _certPopDirty = false;
      refreshCertPopupUi();
    },
    closeCertPresetPopup(openFullPreview) {
      const pop = $('sa-cert-pop');
      if (pop) pop.style.display = 'none';
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      if (_certPopDirty) {
        _certPopDirty = false;
        SA.Shell.render();
        if (!openFullPreview) this._refreshCertPreviewIfOpen(pvOpen);
      }
      if (openFullPreview) {
        setTimeout(() => SA.Print.previewCerts(), 40);
      }
    },
    setCertPopupOpt(k, v) {
      ST[k] = v;
      _certPopDirty = true;
      refreshCertPopupUi();
    },
    stepCertPreset(dir) {
      const st = getActiveCertStyle();
      const curIdx = CERT_COLOR_PRESETS.findIndex(p => p.id === st.presetId);
      const nextIdx = (curIdx < 0 ? 0 : curIdx + dir + CERT_COLOR_PRESETS.length) % CERT_COLOR_PRESETS.length;
      this.applyCertPreset(CERT_COLOR_PRESETS[nextIdx].id, true);
    },
    applyCertPreset(presetId, fromPopup) {
      const p = CERT_PRESET_MAP[presetId];
      if (!p) return;
      ST.certStyle = { presetId: p.id, pri: p.pri, dark: p.dark, acc: p.acc, bg: p.bg, ink: p.ink };
      saveCertStyle();
      SA.toast(`সার্টিফিকেট কালার «${p.name}» সেট হয়েছে ✔`);
      if (fromPopup || ST.certPresetPopupAuto !== false) {
        _certPopDirty = true;
        refreshCertPopupUi();
        return;
      }
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      SA.Shell.render();
      this._refreshCertPreviewIfOpen(pvOpen);
    },
    setCertCustomColor(part, hex) {
      if (!hex || !['pri', 'acc', 'bg'].includes(part)) return;
      const cur = getActiveCertStyle();
      ST.certStyle = {
        presetId: 'custom',
        pri: part === 'pri' ? hex : cur.pri,
        dark: part === 'pri' ? shadeHex(hex, -28) : cur.dark,
        acc: part === 'acc' ? hex : cur.acc,
        bg: part === 'bg' ? hex : cur.bg,
        ink: part === 'pri' ? shadeHex(hex, -18) : cur.ink
      };
      saveCertStyle();
      SA.toast(`সার্টিফিকেট কালার ${String(hex).toUpperCase()} সেভ হয়েছে ✔`);
      if (ST.certPresetPopupAuto !== false) {
        _certPopDirty = true;
        refreshCertPopupUi();
        return;
      }
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      SA.Shell.render();
      this._refreshCertPreviewIfOpen(pvOpen);
    },
    liveCertCustomColor(part, hex, showMsg) {
      if (!hex || !['pri', 'acc', 'bg'].includes(part)) return;
      const cur = getActiveCertStyle();
      ST.certStyle = {
        presetId: 'custom',
        pri: part === 'pri' ? hex : cur.pri,
        dark: part === 'pri' ? shadeHex(hex, -28) : cur.dark,
        acc: part === 'acc' ? hex : cur.acc,
        bg: part === 'bg' ? hex : cur.bg,
        ink: part === 'pri' ? shadeHex(hex, -18) : cur.ink
      };
      saveCertStyle();
      _certPopDirty = true;
      const hx = $('sa-cert-hex-' + part);
      if (hx) hx.textContent = String(hex).toUpperCase();
      renderCertPopupIntoStage();
      if (showMsg) SA.toast(`সার্টিফিকেট কালার ${String(hex).toUpperCase()} সেভ হয়েছে ✔`);
    },
    setCertPopTab(tab) {
      _certPopTab = tab || 'design';
      const ctrl = $('sa-cert-pop-controls');
      if (ctrl) {
        // Update tab buttons highlight and swap controls without flickering the preview
        refreshCertPopupUi();
      }
    },
    livePopupTypo(k, v, lblId, unit, markCustomPair, reRenderCtrl) {
      const ty = getCertTypo();
      ty[k] = v;
      if (markCustomPair) ty.pair = 'custom';
      saveCertTypo();
      _certPopDirty = true;
      if (lblId && $(lblId)) $(lblId).textContent = String(v) + (unit || '');
      if (reRenderCtrl) {
        const ctrl = $('sa-cert-pop-controls');
        if (ctrl) ctrl.innerHTML = buildCertPopControlsHtml();
      }
      renderCertPopupIntoStage();
    },
    applyCertFontPair(pairId, fromPopup) {
      const ty = getCertTypo();
      const fp = CERT_FONT_PAIRS.find(x => x.id === pairId);
      if (!fp) { ty.pair = 'custom'; saveCertTypo(); return; }
      ty.pair = fp.id;
      ty.headFont = fp.head;
      ty.subFont = fp.sub;
      ty.nameFont = fp.name;
      ty.bodyFont = fp.body;
      saveCertTypo();
      SA.toast(`ফন্ট পেয়ার «${fp.label.split('(')[0].trim()}» সেট হয়েছে ✔`);
      if (fromPopup || ($('sa-cert-pop') && $('sa-cert-pop').style.display === 'flex')) {
        _certPopDirty = true;
        refreshCertPopupUi();
        return;
      }
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      SA.Shell.render();
      this._refreshCertPreviewIfOpen(pvOpen);
    },
    setCertTypo(k, v, markCustomPair) {
      const ty = getCertTypo();
      ty[k] = v;
      if (markCustomPair) ty.pair = 'custom';
      saveCertTypo();
      if ($('sa-cert-pop') && $('sa-cert-pop').style.display === 'flex') {
        _certPopDirty = true;
        renderCertPopupIntoStage();
        return;
      }
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      SA.Shell.render();
      this._refreshCertPreviewIfOpen(pvOpen);
    },
    resetCertTypo(fromPopup) {
      ST.certTypo = defaultCertTypo();
      saveCertTypo();
      SA.toast('ফন্ট, বর্ডার ও পজিশন ডিফল্টে রিসেট হয়েছে ✔');
      if (fromPopup || ($('sa-cert-pop') && $('sa-cert-pop').style.display === 'flex')) {
        _certPopDirty = true;
        refreshCertPopupUi();
        return;
      }
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      SA.Shell.render();
      this._refreshCertPreviewIfOpen(pvOpen);
    },
    pickCustomCertBg(inp) {
      const f = inp && inp.files && inp.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        const ty = getCertTypo();
        ty.customBgImg = String(rd.result || '');
        ST.certTpl = 'custom_bg';
        saveCertTypo();
        const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
        SA.toast('নিজস্ব সার্টিফিকেট বর্ডার যুক্ত হয়েছে ✔');
        SA.Shell.render();
        this._refreshCertPreviewIfOpen(pvOpen);
      };
      rd.readAsDataURL(f);
    },
        resetCertPreset() {
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      ST.certStyle = defaultCertStyle();
      saveCertStyle();
      SA.toast('সার্টিফিকেট কালার প্রিসেট ডিফল্টে রিসেট হয়েছে ✔');
      SA.Shell.render();
      this._refreshCertPreviewIfOpen(pvOpen);
    },
    setCertPreviewOpt(k, v) {
      ST[k] = v;
      _pvDirty = true;
      showPreview(buildCertificatesHtml(), 'সার্টিফিকেট (A4)', { noWatermark: true, noScroll: true, isCertPreview: true });
    },
    applyCertPresetInPreview(presetId) {
      const p = CERT_PRESET_MAP[presetId];
      if (!p) return;
      ST.certStyle = { presetId: p.id, pri: p.pri, dark: p.dark, acc: p.acc, bg: p.bg, ink: p.ink };
      saveCertStyle();
      _pvDirty = true;
      SA.toast(`সার্টিফিকেট কালার «${p.name}» ✔`);
      showPreview(buildCertificatesHtml(), 'সার্টিফিকেট (A4)', { noWatermark: true, noScroll: true, isCertPreview: true });
    },
    livePreviewCertColor(part, hex, showMsg) {
      if (!hex || !['pri', 'acc', 'bg'].includes(part)) return;
      const cur = getActiveCertStyle();
      ST.certStyle = {
        presetId: 'custom',
        pri: part === 'pri' ? hex : cur.pri,
        dark: part === 'pri' ? shadeHex(hex, -28) : cur.dark,
        acc: part === 'acc' ? hex : cur.acc,
        bg: part === 'bg' ? hex : cur.bg,
        ink: part === 'pri' ? shadeHex(hex, -18) : cur.ink
      };
      saveCertStyle();
      _pvDirty = true;
      const frame = $('sa-pv-frame');
      const html = buildCertificatesHtml();
      if (html && frame) {
        const land = /size:\s*A4\s+landscape/i.test(html);
        const pw = land ? 1123 : 794;
        const host = $('sa-pv-host');
        const hostW = (host && host.clientWidth) || global.innerWidth || 820;
        const zoom = Math.max(0.32, Math.min(1, (hostW - 28) / (pw + 24))).toFixed(3);
        ST.lastHtml = html;
        try { frame.srcdoc = buildPrintDoc(html, 'সার্টিফিকেট (A4)', zoom, { noWatermark: true, isCertPreview: true }); } catch (_e) {}
      }
      if (showMsg) SA.toast(`সার্টিফিকেট কালার ${String(hex).toUpperCase()} সেভ হয়েছে ✔`);
    },

    async saveCertCfg() {
      const ev = SA.DB.getActiveEvent();
      if (!ev) return;
      const val = id => ($(id) ? $(id).value.trim() : '');
      ev.config = ev.config || {};
      ev.config.cert = Object.assign(getCertCfg(), {
        orgName: val('ct-org'),
        orgSub: val('ct-sub'),
        coOrg: val('ct-coorg'),
        eventBanner: val('ct-ebanner') || 'ANNUAL SPORTS COMPETITION',
        eventYear: val('ct-year'),
        titlePos: val('ct-tpos') || 'CERTIFICATE OF ACHIEVEMENT',
        titlePar: val('ct-tpar') || 'CERTIFICATE OF PARTICIPATION',
        venue: val('ct-venue'),
        date: val('ct-date'),
        extraPos: val('ct-epos'),
        extraPar: val('ct-epar'),
        logoShape: val('ct-lshape') || 'free',
        logoBackdrop: val('ct-lbackdrop') || 'none',
        logoSize: val('ct-lsize') || 'md',
        logoCaption: val('ct-lcap'),
        sig1Name: val('ct-s1n'),
        sig1Title: val('ct-s1t'),
        sig2Name: val('ct-s2n'),
        sig2Title: val('ct-s2t'),
        sig3Name: val('ct-s3n'),
        sig3Title: val('ct-s3t')
      });
      await SA.DB.upsert('sa_events', ev);
      SA.toast('সার্টিফিকেট সেটআপ সেভ হয়েছে ✔');
    },

    async setCertLogoMode(mode) {
      const ev = SA.DB.getActiveEvent();
      if (!ev) return;
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      ev.config = ev.config || {};
      ev.config.cert = Object.assign(getCertCfg(), { logoMode: mode });
      await SA.DB.upsert('sa_events', ev);
      SA.toast(mode === 'none' ? 'সার্টিফিকেট লোগো লুকানো হয়েছে' : 'লোগো মোড সেভ হয়েছে ✔');
      SA.Shell.render();
      this._refreshCertPreviewIfOpen(pvOpen);
    },

    async pickCertLogo(inp) {
      const f = inp && inp.files && inp.files[0];
      const ev = SA.DB.getActiveEvent();
      if (!f || !ev) return;
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      const comp = await SA.Media.compressImage(f, { passport: false, maxWidth: 420, quality: 0.9, transparent: true });
      const rec = await SA.DB.uploadMedia(comp.blob, { unitId: (SA.Auth.getCurrentUnit() || {}).id, unitName: 'cert', kind: 'logo', ext: comp.ext, label: 'cert_logo' });
      ev.config = ev.config || {};
      ev.config.cert = Object.assign(getCertCfg(), { logoImg: rec.public_url, logoMode: 'custom' });
      await SA.DB.upsert('sa_events', ev);
      SA.toast('স্কুল/সার্কেল লোগো আপলোড হয়েছে ✔');
      SA.Shell.render();
      this._refreshCertPreviewIfOpen(pvOpen);
    },

    async clearCertLogo() {
      const ev = SA.DB.getActiveEvent();
      if (!ev) return;
      const pvOpen = !!($('sa-pv-host') && $('sa-pv-host').innerHTML.trim());
      ev.config = ev.config || {};
      ev.config.cert = Object.assign(getCertCfg(), { logoImg: '', logoMode: 'default' });
      await SA.DB.upsert('sa_events', ev);
      SA.toast('কাস্টম লোগো মুছে ফেলা হয়েছে ✔');
      SA.Shell.render();
      this._refreshCertPreviewIfOpen(pvOpen);
    },

    async pickSig(inp, num) {
      const f = inp && inp.files && inp.files[0];
      const ev = SA.DB.getActiveEvent();
      if (!f || !ev) return;
      const comp = await SA.Media.compressImage(f, { passport: false, maxWidth: 360, quality: 0.85, transparent: true });
      const rec = await SA.DB.uploadMedia(comp.blob, { unitId: (SA.Auth.getCurrentUnit() || {}).id, unitName: 'cert', kind: 'logo', ext: comp.ext, label: 'sig_' + num });
      ev.config = ev.config || {};
      ev.config.cert = Object.assign(getCertCfg(), { ['sig' + num + 'Img']: rec.public_url });
      await SA.DB.upsert('sa_events', ev);
      SA.toast(`স্বাক্ষর ${num} আপলোড হয়েছে ✔`);
    },

    previewCerts(specificAthleteId) {
      showPreview(buildCertificatesHtml(specificAthleteId), 'সার্টিফিকেট (A4)', { noWatermark: true, isCertPreview: true });
    },

    copyPortalLink() {
      const u = (global.location.href || '').split('#')[0];
      if (navigator.clipboard) navigator.clipboard.writeText(u).then(() => SA.toast('পোর্টাল লিংক কপি হয়েছে ✔'));
      else SA.modal('পোর্টাল লিংক', `<input value="${SA.esc(u)}" readonly onclick="this.select()">`);
    }
  };
})(window);

;(function(){
  if (!window.SA || !SA.Print) return;
  SA.Print.formatChestHeaderStack = function(heading, unitOrSub, yearTag){
    var yr = yearTag || (new Date().getFullYear() + 1);
    var mainTxt = (heading && heading.trim()) ? heading.trim() : ('Annual Sports Meet ' + yr);
    var subTxt = (unitOrSub && unitOrSub.trim()) ? unitOrSub.trim() : '';
    return '<div class="sa-chest-hdr-stack"><div class="sa-chest-hdr-main">' + (SA.esc ? SA.esc(mainTxt) : mainTxt) + '</div>' +
      (subTxt ? '<div class="sa-chest-hdr-sub">' + (SA.esc ? SA.esc(subTxt) : subTxt) + '</div>' : '') + '</div>';
  };
})();

;(function(){
  if (!window.SA || !SA.Print) return;
  SA.Print.getUploadedNaLogo = function(isDarkBg){
    return isDarkBg ? 'logo-na-gold-emblem.png' : 'logo-na-royal-blue.png';
  };
})();


if (typeof window !== 'undefined') {
  window.SA_MicCheck = window.SA_MicCheck || {
    key: function(sheetType, id) {
      return 'sa_mic_' + String(sheetType || 'sheet') + '_' + String(id || '');
    },
    isChecked: function(sheetType, id) {
      try { return localStorage.getItem(this.key(sheetType, id)) === '1'; } catch(_){ return false; }
    },
    setChecked: function(sheetType, id, checked) {
      try { localStorage.setItem(this.key(sheetType, id), checked ? '1' : '0'); } catch(_){}
    },
    renderCellHtml: function(sheetType, id, label) {
      const checked = this.isChecked(sheetType, id) ? ' checked' : '';
      const safeId = String(id || '').replace(/"/g, '&quot;');
      const safeType = String(sheetType || 'sheet').replace(/"/g, '&quot;');
      const text = label || 'ঘোষিত';
      return '<td class="sa-mic-cell"><label class="sa-mic-check"><input type="checkbox" data-mic-type="' + safeType + '" data-mic-id="' + safeId + '"' + checked + ' onchange="window.SA_MicCheck.setChecked(this.dataset.micType, this.dataset.micId, this.checked)"><span>' + text + '</span></label></td>';
    },
    syncBeforePrint: function() {
      if (typeof document === 'undefined') return;
      document.querySelectorAll('input[type="checkbox"][data-mic-id]').forEach(function(cb) {
        if (cb.checked) cb.setAttribute('checked', 'checked');
        else cb.removeAttribute('checked');
      });
    }
  };
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('beforeprint', function() {
      window.SA_MicCheck.syncBeforePrint();
    });
  }
}


if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  (function() {
    function injectMicCheckColumns(root) {
      const scope = root || document;
      const tables = scope.querySelectorAll('table');
      tables.forEach(function(tbl, tIdx) {
        const cls = (tbl.className || '').toLowerCase();
        const id = (tbl.id || '').toLowerCase();
        const txt = (tbl.textContent || '');
        const isSheet = /sheet|result|event|program|schedule|ফলাফল|ইভেন্ট/.test(cls + ' ' + id + ' ' + txt.slice(0, 200));
        if (!isSheet) return;
        const thead = tbl.querySelector('thead tr');
        if (thead && !thead.querySelector('.sa-mic-th')) {
          const th = document.createElement('th');
          th.className = 'sa-mic-th sa-mic-cell';
          th.textContent = 'মাইকিং';
          thead.appendChild(th);
        }
        tbl.querySelectorAll('tbody tr').forEach(function(tr, rIdx) {
          if (tr.querySelector('.sa-mic-cell')) return;
          const rowId = tr.getAttribute('data-mic-id') || tr.getAttribute('data-id') || ('t' + tIdx + '_r' + rIdx);
          const sheetType = tbl.getAttribute('data-sheet-type') || (/result|ফলাফল/.test(cls + id + txt.slice(0, 120)) ? 'result' : 'event');
          const td = document.createElement('td');
          td.className = 'sa-mic-cell';
          const lbl = document.createElement('label');
          lbl.className = 'sa-mic-check';
          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.setAttribute('data-mic-type', sheetType);
          cb.setAttribute('data-mic-id', rowId);
          if (window.SA_MicCheck && window.SA_MicCheck.isChecked(sheetType, rowId)) {
            cb.checked = true;
            cb.setAttribute('checked', 'checked');
          }
          cb.addEventListener('change', function() {
            if (window.SA_MicCheck) window.SA_MicCheck.setChecked(sheetType, rowId, cb.checked);
            if (cb.checked) cb.setAttribute('checked', 'checked');
            else cb.removeAttribute('checked');
          });
          const sp = document.createElement('span');
          sp.textContent = 'ঘোষিত';
          lbl.appendChild(cb);
          lbl.appendChild(sp);
          td.appendChild(lbl);
          tr.appendChild(td);
        });
      });
    }
    window.SA_MicCheck = window.SA_MicCheck || {};
    window.SA_MicCheck.injectColumns = injectMicCheckColumns;
    const origSync = window.SA_MicCheck.syncBeforePrint;
    window.SA_MicCheck.syncBeforePrint = function() {
      injectMicCheckColumns(document);
      if (typeof origSync === 'function') origSync.call(window.SA_MicCheck);
    };
    window.addEventListener('beforeprint', function() {
      window.SA_MicCheck.syncBeforePrint();
    });
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function() { injectMicCheckColumns(document); });
    } else {
      injectMicCheckColumns(document);
    }
  })();
}


if (typeof window !== 'undefined' && window.SA && SA.EVENTS && typeof SA.EVENTS.getIntraSheetRows === 'function') {
  SA.EVENTS.resolvePrintSheetRows = function (ev, fallbackRows) {
    if (ev && ev.mode === 'intra') {
      const rows = SA.EVENTS.getIntraSheetRows();
      if (Array.isArray(rows) && rows.length) return rows;
    }
    return Array.isArray(fallbackRows) ? fallbackRows : [];
  };
}

SA.EVENTS.getPrintSheetRows = function(ev, fb){ return (SA.EVENTS.resolvePrintSheetRows ? SA.EVENTS.resolvePrintSheetRows(ev, fb) : (fb || [])); };


if (typeof window !== 'undefined' && window.SA) {
  SA.EVENTS = SA.EVENTS || {};
  const _origResolve = SA.EVENTS.resolvePrintSheetRows;
  SA.EVENTS.resolvePrintSheetRows = function (ev, fallbackRows) {
    try {
      const mode = (ev && ev.mode) || (SA.DB && SA.DB.state && SA.DB.state.event && SA.DB.state.event.mode) || 'chain';
      if (mode === 'intra' && typeof SA.EVENTS.getIntraSheetRows === 'function') {
        const rows = SA.EVENTS.getIntraSheetRows();
        if (Array.isArray(rows) && rows.length) return rows;
      }
      if (typeof _origResolve === 'function') {
        const res = _origResolve(ev, fallbackRows);
        if (Array.isArray(res) && res.length) return res;
      }
    } catch (_e) {}
    return Array.isArray(fallbackRows) ? fallbackRows : [];
  };
  SA.Print = SA.Print || {};
  SA.Print.resolveSheetRows = function (ev, fallbackRows) {
    return SA.EVENTS.resolvePrintSheetRows(ev, fallbackRows);
  };
}
