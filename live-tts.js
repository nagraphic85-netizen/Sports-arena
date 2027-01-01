/* ============================================================================
   Sports Arena v2.2 — ডাইনামিক স্টেডিয়াম অডিও ও মাইকিং স্টুডিও
   - অক্ষত সার্ভার ভয়েস (/api/tts: ভাস্কর, প্রদীপ, তনিষা) + লুক-অ্যাহেড প্রি-ফেচ (বিরতিহীন প্লে)
   - PA মাইক ক্লিয়ারিটি DSP (High-Pass + ভোকাল প্রেজেন্স EQ + ডায়নামিক কম্প্রেসার + স্টেডিয়াম ইকো)
   - স্মার্ট ঘোষণার কিউ (Queue) + জরুরি অগ্রাধিকার (Interrupt) + স্কিপ/পজ/রিজিউম
   - ৩টি ডাইনামিক স্টাইল (আনুষ্ঠানিক / প্রাণবন্ত স্টেডিয়াম / সংক্ষিপ্ত দ্রুত)
   - লাইভ ডেটা ভেরিয়েবল ও ইনলাইন সাউন্ড ট্যাগ ([বেল], [বিরতি], [ড্রাম], [তালি], [ফ্যানফেয়ার], [হুইসেল])
   - অটো বাংলা সংখ্যা/ইউনিট/স্কুল উচ্চারণ + ১০৩টি ফোনেটিক ম্যাপ + কাস্টম ডিকশনারি
   - ১-ক্লিক অফলাইন প্রি-ক্যাশ (মাঠে নেট না থাকলেও সার্ভার ভয়েস!) + MP3 ডাউনলোড + Wake Lock
   - উন্নত অটো-ডাকিং ব্যাকগ্রাউন্ড মিউজিক (ডিফল্ট বন্ধ; ৩ ওয়ার্ম মুড + নিজস্ব MP3)
   ============================================================================ */
(function (global) {
  'use strict';

  const SA = (global.SA = global.SA || {});
  const $ = id => document.getElementById(id);

  /* মূল অ্যাপ থেকে হুবহু সংরক্ষিত ১০৩টি বাংলা উচ্চারণ সংশোধনী তালিকা */
  const BASE_PHONETIC_MAP = [
    /* প্রতিষ্ঠান, বিভাগ ও প্রতিযোগী */
                                    ['বালক', 'বালক'],
    ['বালকদের', 'বালকদের'],
    ['শিক্ষক-শিক্ষিকা', 'শিক্ষক্, শিক্ষিকা'],
    ['শিক্ষকদের', 'শিক্ষক্‌দের'],
    ['শিক্ষক', 'শিক্ষক্'],
                                        
    /* উৎসাহ, স্বাগত, অভিনন্দন ও পুরস্কার বিতরণী */
                                                                            ['পুরস্কার', 'পুরস্কার'],
                    ['সম্মাননা', 'শম্মাননা'],
                                ['সুধী', 'শুধী'],
    ['সৌজন্যে', 'শৌজন্যে'],

    /* অতিথি, বিচারক, দর্শক ও কর্মকর্তাবৃন্দ */
                ['অতিথি', 'ওতিথি'],
                                            
    /* ক্রীড়া, সাংস্কৃতিক ইভেন্ট, ফলাফল ও ঘোষণা */
                                                        ['প্রথম', 'প্রথম'],
                                    ['উপস্থিতি', 'উপস্থিতি'],
    ['উপস্থিত', 'উপস্থিত্'],
    ['অনুপস্থিত', 'অনুপস্থিত্'],
    ['প্রস্তুত', 'প্রস্তুত্'],
    ['নির্ধারিত', 'নির্ধারিত্'],
    ['সম্মানিত', 'সম্মানিত্'],
    ['আয়োজিত', 'আয়োজিত্'],
    ['অনুষ্ঠিত', 'অনুষ্ঠিত্'],
    ['ঘোষিত', 'ঘোষিত্'],
    ['প্রকাশিত', 'প্রকাশিত্'],
    ['নির্বাচিত', 'নির্বাচিত্'],
    ['উৎসাহিত', 'উৎসাহিত্'],
    ['নিবেদিত', 'নিবেদিত্'],
                            ['সারিবদ্ধভাবে', 'শারিবদ্ধভাবে'],
    ['একসঙ্গে', 'এক্‌সঙ্গে'],
    ['সংগ্রহ', 'শংগ্রোহো']
  ];

  /* সাধারণ ইংরেজি স্কুল/ক্রীড়া শব্দের বাংলা উচ্চারণ ম্যাপ */
  const EN_WORD_BN = {
    'PRIMARY': 'প্রাইমারি', 'SCHOOL': 'স্কুল', 'HIGH': 'হাই', 'JUNIOR': 'জুনিয়র',
    'BASIC': 'বেসিক', 'GOVT': 'গভর্নমেন্ট', 'GOVERNMENT': 'গভর্নমেন্ট',
    'GP': 'জি পি', 'CIRCLE': 'সার্কেল', 'SUB': 'মহকুমা', 'DISTRICT': 'জেলা',
    'STATE': 'রাজ্য', 'DASPUR': 'দাসপুর', 'BHARATPUR': 'ভরতপুর', 'NARAJOLE': 'নাড়াজোল',
    'BASUDEBPUR': 'বাসুদেবপুর', 'GHATAL': 'ঘাটাল', 'MEDINIPUR': 'মেদিনীপুর',
    'PASCHIM': 'পশ্চিম', 'PS': 'প্রাথমিক বিদ্যালয়', 'HS': 'উচ্চ বিদ্যালয়',
    'SK': 'শেখ', 'MD': 'মোহাম্মদ', 'BOYS': 'বালক', 'GIRLS': 'বালিকা',
    'GROUP': 'বিভাগ', 'RACE': 'দৌড়', 'JUMP': 'লম্ফন'
  };

  const DEFAULT_OATH_LINES = [
    '... আ...ম...রা, সকল প্রতিযোগী, এই মর্মে শপথ গ্রহণ করছি যে,',
    'আমরা এই বার্ষিক ক্রীড়া প্রতিযোগিতায় সম্পূর্ণ সততা ও নিষ্ঠার সঙ্গে অংশগ্রহণ করব।',
    'আমরা খেলার সমস্ত নিয়মকানুন ও বিচারকদের সিদ্ধান্ত শ্রদ্ধার সঙ্গে মেনে চলব।',
    'আমরা প্রকৃত খেলোয়াড়সুলভ মনোভাব নিয়ে, বন্ধুত্ব ও সৌভ্রাতৃত্ব বজায় রাখব।',
    'জয় বা পরাজয় যাই হোক না কেন, আমরা আমাদের বিদ্যালয় ও অঞ্চলের গৌরব অক্ষুণ্ণ রাখব।',
    'জয় হিন্দ! বন্দে মাতরম্!'
  ];

  const VOICE_PROFILES = [
    { id: 'male_bashkar',    label: 'ভাস্কর (স্পষ্ট পুরুষ — সার্ভার)',     apiVoice: 'bn-IN-BashkarNeural',  pitch: '-1Hz' },
    { id: 'male_pradeep',    label: 'প্রদীপ (গম্ভীর পুরুষ — সার্ভার)',     apiVoice: 'bn-BD-PradeepNeural',  pitch: '-2Hz' },
    { id: 'female_tanishaa', label: 'তনিষা (মহিলা কণ্ঠ — সার্ভার)',        apiVoice: 'bn-IN-TanishaaNeural', pitch: '+0Hz' },
    { id: 'offline_native',  label: 'ডিভাইস বাংলা কণ্ঠ (অফলাইন ব্যাকআপ)',  apiVoice: '',                     pitch: '+0Hz' }
  ];

  const ANNOUNCE_STYLES = {
    formal:    { label: '🏛️ আনুষ্ঠানিক (গম্ভীর)',      rateMult: 0.96, pitchShift: '-1Hz', chimeBefore: true },
    energetic: { label: '🔥 প্রাণবন্ত (স্টেডিয়াম)',     rateMult: 1.06, pitchShift: '+1Hz', chimeBefore: true }
  };

  /* প্রো PA মাইক / স্পিকার অডিও প্রিসেট (ইকুয়ালাইজার + ইকো + কম্প্রেসার) */
  const PA_PRESETS = {
    field: {
      label: '🏟️ ওপেন মাঠ PA',
      desc: 'খোলা মাঠের বড় বক্সের জন্য স্পষ্ট ভয়েস ও হালকা স্টেডিয়াম ইকো',
      hp: 110, bass: -1.0, mid: 4.5, treble: 2.5, comp: 'med',
      echoOn: true, echoMix: 0.28, echoDelay: 145, echoFb: 0.25, gain: 1.22, duckDepth: 0.20
    },
    horn: {
      label: '📢 হর্ন / চোঙা মাইক',
      desc: 'চোঙা মাইকের গমগমে ভাব কমিয়ে পরিষ্কার ও জোরালো উচ্চারণ',
      hp: 155, bass: -4.0, mid: 5.5, treble: 1.5, comp: 'strong',
      echoOn: true, echoMix: 0.14, echoDelay: 105, echoFb: 0.15, gain: 1.32, duckDepth: 0.18
    },
    hall: {
      label: '🏛️ ইনডোর হল / কক্ষ',
      desc: 'হলের ভেতরের জন্য ব্যালান্সড উষ্ণ আওয়াজ, কম ইকো',
      hp: 85, bass: 1.5, mid: 2.5, treble: 2.0, comp: 'soft',
      echoOn: false, echoMix: 0.08, echoDelay: 90, echoFb: 0.12, gain: 1.05, duckDepth: 0.22
    },
    clean: {
      label: '🎙️ স্টুডিও ক্লিন',
      desc: 'ইকো ছাড়া একদম ন্যাচারাল ও ঝকঝকে ভয়েস',
      hp: 70, bass: 0.0, mid: 1.5, treble: 1.0, comp: 'soft',
      echoOn: false, echoMix: 0.0, echoDelay: 120, echoFb: 0.15, gain: 1.0, duckDepth: 0.25
    }
  };

  /* বাস্তবসম্মত ফিজিক্যাল-মডেলিং হাততালি প্রিসেট (প্রতিটি মানুষের আলাদা হাততালি + হল রিফ্লেকশন) */
  const APPLAUSE_PRESETS = {
    auditorium: { label: '🏛️ স্কুল অডিটোরিয়াম (বাস্তবসম্মত)', clappers: 34, dur: 2.7, rateMin: 3.1, rateMax: 4.5, room: 0.28, bright: 1.00 },
    vip:        { label: '🌟 জমজমাট VIP বরণ',                  clappers: 54, dur: 3.5, rateMin: 3.4, rateMax: 4.9, room: 0.36, bright: 1.08 },
    small:      { label: '👏 ছোট কক্ষ / ক্লাসরুম',             clappers: 15, dur: 2.2, rateMin: 2.9, rateMax: 4.1, room: 0.14, bright: 0.96 },
    stadium:    { label: '🏟️ বড় মাঠ / স্টেডিয়াম',             clappers: 68, dur: 3.7, rateMin: 3.3, rateMax: 4.8, room: 0.42, bright: 0.92 },
    off:        { label: '🔇 বিল্ট-ইন করতালি বন্ধ',            clappers: 0,  dur: 0.1, rateMin: 0,   rateMax: 0,   room: 0,    bright: 0 }
  };

  /* একঘেয়েমি দূর করতে ১ম কল, ২য় কল, ৩য় কল (কলিং রুম নয়—সরাসরি ভেন্যু ও জাজ রেডি) এবং ফলাফলের বহুরূপী ভ্যারিয়েশন (যুগল কণ্ঠ সাপোর্টসহ) */
  const CALL_VARIATIONS = {
    call1: {
      normal: [
        '[বেল] [পুরুষ] সুধী দর্শক ও প্রিয় প্রতিযোগীবৃন্দ, মনোযোগ আকর্ষণ করছি। এখন প্রথম আহ্বান জানানো হচ্ছে {catSec}, {event} প্রতিযোগিতার। [মহিলা] {names}। [বিরতি] [পুরুষ] দ্রুত এই প্রতিযোগীরা কলিং রুমে এখনই উপস্থিত হও।',
        '[বেল] [পুরুষ] দৃষ্টি আকর্ষণ করছি! {catSec}, {event}-এর প্রথম কল দেওয়া হচ্ছে। [মহিলা] {names}। [বিরতি] [পুরুষ] দ্রুত এই প্রতিযোগীরা কলিং রুমে এখনই চলে এসো।',
        '[বেল] [মহিলা] সকল বিদ্যালয়ের এসকর্ট শিক্ষক ও প্রতিযোগীদের জানানো হচ্ছে, {catSec}, {event} প্রতিযোগিতার প্রথম আহ্বান চলছে। [পুরুষ] {names}। [বিরতি] [মহিলা] অবিলম্বে এই প্রতিযোগীরা কলিং রুমে এখনই রিপোর্ট করো।',
        '[বেল] [পুরুষ] এবারের আয়োজন—{catSec}, {event}। প্রথম কল দেওয়া হচ্ছে। [মহিলা] {names}। [বিরতি] [পুরুষ] দেরি না করে কলিং রুমে এখনই হাজির হও।',
        '[বেল] [পুরুষ] মাঠের উত্তেজনা বাড়ছে! এখন আমরা ডাকছি {catSec}, {event} প্রতিযোগিতার প্রতিযোগীদের। [মহিলা] {names}। [বিরতি] [পুরুষ] দ্রুত এই প্রতিযোগীরা কলিং রুমে এখনই উপস্থিত হও।',
        '[বেল] [মহিলা] প্রিয় প্রতিযোগীরা, প্রস্তুত হয়ে যাও! {catSec}, {event}-এর প্রথম কল শুরু হলো। [পুরুষ] {names}। [বিরতি] [মহিলা] এখনই এই প্রতিযোগীরা কলিং রুমে চলে এসো।',
        '[বেল] [পুরুষ] প্রথম আহ্বান—{catSec}, {event}। [মহিলা] {names}। [বিরতি] [পুরুষ] দ্রুত এই প্রতিযোগীরা কলিং রুমে এখনই উপস্থিত হও।',
        '[বেল] [মহিলা] মনোযোগ দিন! {catSec}, {event}-এর ১ম কল শুরু হচ্ছে। [পুরুষ] {names}। [বিরতি] [মহিলা] দ্রুত এই প্রতিযোগীরা কলিং রুমে এখনই চলে এসো।',
        '[বেল] [পুরুষ] {catSec}, {event} ইভেন্টের প্রথম ডাক। [মহিলা] অংশগ্রহণকারীদের {names}। [বিরতি] [পুরুষ] এখনই কলিং রুমে রিপোর্ট করো।',
        '[বেল] [মহিলা] সম্মানিত শিক্ষক ও প্রতিযোগীবৃন্দ, {catSec}, {event}-এর প্রথম কল। [পুরুষ] {names}। [বিরতি] [মহিলা] দ্রুত এই প্রতিযোগীরা কলিং রুমে উপস্থিত হও।',
        '[বেল] [পুরুষ] ডাক পড়ল {catSec}, {event} প্রতিযোগিতার। প্রথম কল। [মহিলা] {names}। [বিরতি] [পুরুষ] দ্রুত এই প্রতিযোগীরা কলিং রুমে এখনই চলে এসো।',
        '[বেল] [মহিলা] {catSec}, {event} প্রতিযোগিতার প্রথম আহ্বান জানানো হচ্ছে। [পুরুষ] {names}। [বিরতি] [মহিলা] কলিং রুমে এখনই তোমরা উপস্থিত হও।'
      ],
      fast: [
        '[বেল] [পুরুষ] প্রথম কল, {catSec}, {event}: {names}। দ্রুত কলিং রুমে এসো।',
        '[বেল] [মহিলা] ১ম কল—{catSec}, {event}। {names}। এখনই কলিং রুমে উপস্থিত হও।',
        '[পুরুষ] দ্রুত ডাক, {catSec}, {event}: {names}। কলিং রুমে এখনই আসো।',
        '[বেল] [মহিলা] ফার্স্ট কল, {catSec}, {event}। {names}। দ্রুত কলিং রুমে রিপোর্ট করো।',
        '[পুরুষ] {catSec}, {event}, প্রথম কল: {names}। এখনই কলিং রুমে চলে এসো।'
      ]
    },
    call2: {
      normal: [
        '[বেল] [পুরুষ] দ্বিতীয় আহ্বান! {catSec}, {event} প্রতিযোগিতার {names}। [বিরতি] [মহিলা] দ্রুত এই প্রতিযোগীরা কলিং রুমে এখনই উপস্থিত হও।',
        '[বেল] [মহিলা] জরুরি দৃষ্টি আকর্ষণ! {catSec}, {event}-এর দ্বিতীয় কল চলছে। [পুরুষ] {names}। [বিরতি] [মহিলা] অনুপস্থিত প্রতিযোগীরা দ্রুত কলিং রুমে এখনই চলে এসো।',
        '[বেল] [পুরুষ] সংশ্লিষ্ট এসকর্ট শিক্ষকদের দৃষ্টি আকর্ষণ করছি। {catSec}, {event}-এর দ্বিতীয় আহ্বান। [মহিলা] {names}। [বিরতি] [পুরুষ] দ্রুত এই প্রতিযোগীরা কলিং রুমে উপস্থিত হোন।',
        '[বেল] [পুরুষ] দ্বিতীয়বার ডাকা হচ্ছে—{catSec}, {event}। [মহিলা] {names}। [বিরতি] [পুরুষ] আর দেরি না করে কলিং রুমে এখনই রিপোর্ট করো।',
        '[বেল] [মহিলা] আবারও আহ্বান জানাচ্ছি! {catSec}, {event}। [পুরুষ] {names}। [বিরতি] [মহিলা] দ্রুত এই প্রতিযোগীরা কলিং রুমে এখনই হাজির হও।',
        '[বেল] [পুরুষ] দ্বিতীয় কল—{catSec}, {event}। [মহিলা] {names}। [বিরতি] [পুরুষ] নাম ডাকা মাত্রই কলিং রুমে এখনই চলে এসো।',
        '[বেল] [মহিলা] ২য় কল দেওয়া হচ্ছে, {catSec}, {event}। [পুরুষ] {names}। [বিরতি] [মহিলা] দ্রুত কলিং রুমে উপস্থিত হও।',
        '[বেল] [পুরুষ] সময় খুবই কম! {catSec}, {event}-এর দ্বিতীয় ডাক। [মহিলা] {names}। [বিরতি] [পুরুষ] এখনই কলিং রুমে চলে এসো।',
        '[বেল] [মহিলা] দ্বিতীয় আহ্বান জানানো হচ্ছে, {catSec}, {event}। [পুরুষ] {names}। [বিরতি] [মহিলা] দ্রুত এই প্রতিযোগীরা কলিং রুমে এখনই আসো।',
        '[বেল] [পুরুষ] সেকেন্ড কল—{catSec}, {event}। [মহিলা] {names}। [বিরতি] [পুরুষ] দ্রুত কলিং রুমে রিপোর্ট করো।',
        '[বেল] [মহিলা] পুনরায় ডাকছি, {catSec}, {event}। [পুরুষ] {names}। [বিরতি] [মহিলা] কলিং রুমে এখনই উপস্থিত হও।',
        '[বেল] [পুরুষ] দ্বিতীয় ও সতর্কতামূলক কল, {catSec}, {event}। [মহিলা] {names}। [বিরতি] [পুরুষ] দ্রুত এই প্রতিযোগীরা কলিং রুমে এখনই চলে এসো।'
      ],
      fast: [
        '[বেল] [পুরুষ] দ্বিতীয় কল, {catSec}, {event}: {names}। দ্রুত কলিং রুমে এসো।',
        '[বেল] [মহিলা] ২য় কল—{catSec}, {event}। {names}। এখনই কলিং রুমে উপস্থিত হও।',
        '[পুরুষ] সেকেন্ড কল, {catSec}, {event}: {names}। দেরি না করে কলিং রুমে আসো।',
        '[বেল] [মহিলা] দ্বিতীয় আহ্বান, {catSec}, {event}। {names}। কলিং রুমে এখনই রিপোর্ট করো।',
        '[পুরুষ] {catSec}, {event}, ২য় ডাক: {names}। দ্রুত কলিং রুমে চলে এসো।'
      ]
    },
    call3: {
      normal: [
        '[হুইসেল] [পুরুষ] তৃতীয় ও শেষ আহ্বান! {catSec}, {event} প্রতিযোগিতা এখনই শুরু হতে চলেছে। {names}। [মহিলা] দ্রুত এই প্রতিযোগীরা কলিং রুম ছেড়ে সরাসরি {spot} প্রস্তুত হও এবং {judgeRole} নিজ নিজ স্থানে থাকুন।',
        '[বেল] [পুরুষ] চূড়ান্ত সতর্কবার্তা! {catSec}, {event}। [মহিলা] সরাসরি {spot} অবস্থান নাও এবং {judgeRole}-কে প্রস্তুত থাকার অনুরোধ করছি।',
        '[হুইসেল] [মহিলা] ফাইনাল রেডি কল! {catSec}, {event}-এর মূল পর্ব এখুনি শুরু হবে। [পুরুষ] প্রতিযোগীরা {spot} পজিশন নাও।',
        '[বেল] [পুরুষ] তৃতীয় ও চূড়ান্ত কল, {catSec}, {event}। [মহিলা] আর অপেক্ষা নয়—{spot} প্রস্তুত হও।',
        '[হুইসেল] [পুরুষ] মূল লড়াইয়ে নামার পালা, {catSec}, {event}। [মহিলা] সকল প্রতিযোগী {spot} একত্রিত হও।',
        '[বেল] [মহিলা] তৃতীয় আহ্বান—{catSec}, {event}। [পুরুষ] সবাই {spot} প্রস্তুত থাকো।',
        '[হুইসেল] [পুরুষ] শেষ কল ঘোষণা করছি, {catSec}, {event}। [মহিলা] দ্রুত {spot} রেডি হও।',
        '[বেল] [মহিলা] ফাইনাল ডাক, {catSec}, {event}। [পুরুষ] প্রতিযোগীরা {spot} চলে এসো।',
        '[হুইসেল] [পুরুষ] এখনই শুরু হবে {catSec}, {event}। [মহিলা] {spot} পজিশন নাও।',
        '[বেল] [মহিলা] চূড়ান্ত আহ্বান, {catSec}, {event}। [পুরুষ] বিচারকমণ্ডলী ও প্রতিযোগীরা {spot} প্রস্তুত হোন।',
        '[হুইসেল] [পুরুষ] কলিং পর্ব সমাপ্ত, {catSec}, {event}। [মহিলা] দ্রুত {spot} উপস্থিত হও।',
        '[বেল] [মহিলা] রেডি কল—{catSec}, {event}। [পুরুষ] এক্ষুনি {spot} প্রস্তুত হও।'
      ],
      fast: [
        '[হুইসেল] [পুরুষ] শেষ কল: {catSec}, {event}। সরাসরি {shortSpot} রেডি হও।',
        '[বেল] [পুরুষ] ফাইনাল কল—{catSec}, {event}। সবাই {shortSpot} পজিশন নাও।',
        '[হুইসেল] [মহিলা] {catSec}, {event} এখনই শুরু। {shortSpot} প্রস্তুত হও।',
        '[বেল] [পুরুষ] তৃতীয় কল: {catSec}, {event}। {shortSpot} চলে এসো।',
        '[হুইসেল] [পুরুষ] রেডি কল—{catSec}, {event}। {shortSpot} উপস্থিত হও।'
      ]
    },
    result: {
      normal: [
        '[ফ্যানফেয়ার] [পুরুষ] অভিনন্দন ও শুভেচ্ছা! এখন ঘোষণা করা হচ্ছে {catSec}, {event} প্রতিযোগিতার চূড়ান্ত ফলাফল। [বিরতি] [মহিলা] {winners} [তালি] [পুরুষ] সকল বিজয়ীকে আন্তরিক অভিনন্দন।',
        '[ফ্যানফেয়ার] [পুরুষ] দারুণ লড়াই শেষে চলে এলো ফলাফল! {catSec}, {event}-এর বিজয়ী তালিকা: [ড্রাম] [মহিলা] {winners} [তালি]',
        '[ফ্যানফেয়ার] [মহিলা] আনন্দঘন মুহূর্ত! {catSec}, {event} প্রতিযোগিতার বিজয়ী তালিকা: [বিরতি] [পুরুষ] {winners} [তালি]',
        '[ফ্যানফেয়ার] [পুরুষ] {catSec}, {event} প্রতিযোগিতার অফিসিয়াল ফলাফল: [ড্রাম] [মহিলা] {winners} [তালি]',
        '[ফ্যানফেয়ার] [মহিলা] গর্বের মুহূর্ত! {catSec}, {event} বিভাগের বিজয়ী তালিকা: [বিরতি] [পুরুষ] {winners} [তালি]',
        '[ফ্যানফেয়ার] [পুরুষ] পুরস্কার ও সম্মানের পালা! {catSec}, {event} ফলাফল: [ড্রাম] [মহিলা] {winners} [তালি]'
      ],
      fast: [
        '[ফ্যানফেয়ার] [পুরুষ] ফলাফল: {catSec}, {event}। [মহিলা] {winners} [তালি]',
        '[বেল] [পুরুষ] {catSec}, {event}-এর চূড়ান্ত ফল— [মহিলা] {winners} [তালি]',
        '[ফ্যানফেয়ার] [মহিলা] বিজয়ী তালিকা, {catSec}, {event}: [পুরুষ] {winners} [তালি]',
        '[বেল] [পুরুষ] রেজাল্ট ঘোষণা—{catSec}, {event}। [মহিলা] {winners} [তালি]'
      ]
    }
  };


  /* ৩-ধাপের ম্যানুয়াল পুরস্কার বিতরণী ভেরিয়েশন (ধাপ ১: ভিক্টরি স্ট্যান্ডে ডাকা, ধাপ ২: অতিথিকে অনুরোধ, ধাপ ৩: করতালি ও অভিনন্দন) */
  const PRIZE_STEP_VARIATIONS = {
    step1: [
      '[ফ্যানফেয়ার] [পুরুষ] এখন পুরস্কার বিতরণী পর্ব। {catSec}, {event} প্রতিযোগিতার বিজয়ীরা— [বিরতি] [মহিলা] {winners} [পুরুষ] তোমরা দ্রুত ভিক্টরি স্ট্যান্ডে উঠে নিজ নিজ স্থানে দাঁড়িয়ে যাও।',
      '[ড্রাম] [মহিলা] দারুণ লড়াইয়ের স্বীকৃতি দেওয়ার পালা! {catSec}, {event}-এ যাঁরা জয়ী হয়েছে— [বিরতি] [পুরুষ] {winners} [মহিলা] সোনালি মুহূর্তের জন্য দ্রুত ভিক্টরি স্ট্যান্ডে চলে এসো!',
      '[বেল] [পুরুষ] ভিক্টরি স্ট্যান্ডে আহ্বান জানাচ্ছি {catSec}, {event}-এর কৃতিদের— [বিরতি] [মহিলা] {winners} [পুরুষ] দ্রুত স্ট্যান্ডে অবস্থান নাও।',
      '[ফ্যানফেয়ার] [মহিলা] আমাদের কৃতি চ্যাম্পিয়নদের সম্মান জানানোর সময়! {catSec}, {event}-এর বিজয়ীরা হলো— [বিরতি] [পুরুষ] {winners} [মহিলা] হাসিমুখে ভিক্টরি স্ট্যান্ডে দাঁড়িয়ে পড়ো।',
      '[বেল] [পুরুষ] পরবর্তী পুরস্কারের জন্য মঞ্চে ডাকছি {catSec}, {event}-এর স্থানাধিকারীদের— [বিরতি] [মহিলা] {winners} [পুরুষ] অনুগ্রহ করে ভিক্টরি স্ট্যান্ডে চলে এসো।'
    ],
    step2: [
      '[পুরুষ] বিজয়ীদের হাতে পুরস্কার ও শংসাপত্র তুলে দেওয়ার জন্য বিনীত অনুরোধ জানাচ্ছি আমাদের সম্মানীয় {presenter} মহাশয়কে।',
      '[মহিলা] এই কৃতি প্রতিযোগীদের উৎসাহিত করতে এবং তাঁদের হাতে পুরস্কার তুলে দিতে মঞ্চে আহ্বান জানাচ্ছি {presenter}-কে।',
      '[পুরুষ] এখন বিজয়ীদের হাতে পুরস্কার তুলে দেবেন {presenter}। অনুগ্রহ করে ভিক্টরি স্ট্যান্ডের সামনে আসুন।',
      '[মহিলা] আজকের এই আনন্দের মুহূর্তে বিজয়ীদের হাতে মেডেল ও পুরস্কার তুলে দেওয়ার জন্য সাদর আমন্ত্রণ জানাচ্ছি {presenter}-কে।',
      '[পুরুষ] আমাদের সকল প্রতিযোগীর পক্ষ থেকে পুরস্কার প্রদানের জন্য আন্তরিক অনুরোধ করছি {presenter}-কে।'
    ],
    step3: [
      '[তালি] [মহিলা] অসংখ্য ধন্যবাদ {presenter}-কে এবং সকল বিজয়ীকে জানাই আন্তরিক অভিনন্দন!',
      '[তালি] [পুরুষ] দারুণ করতালি! বিজয়ীদের উজ্জ্বল ভবিষ্যৎ কামনা করছি।',
      '[তালি] [মহিলা] অভিনন্দন চ্যাম্পিয়নরা! এবার আমরা পরের পুরস্কারের দিকে এগোচ্ছি।'
    ]
  };

  const BGM_MOODS = {
    royal:     { label: '🏛️ রাজকীয় ও গম্ভীর (Royal Ceremonial — সেরা)' },
    patriotic: { label: '🇮🇳 দেশাত্মবোধক ও গম্ভীর (Patriotic Deep Swell)' },
    stadium:   { label: '🥁 স্টেডিয়াম গাম্ভীর্য (Epic Deep Pulse)' },
    ambient:   { label: '🎼 শান্ত ক্লাসিক্যাল ও স্নিগ্ধ (Soft Warm Pad)' },
    mp3:       { label: '🎵 নিজস্ব MP3 ট্র্যাক (অফলাইন সেভ)' }
  };

  const DEFAULT_TEMPLATES = {
    call1_formal:    '[বেল] মনোযোগ আকর্ষণ করছি। প্রথম আহ্বান। {catSec}, {event} প্রতিযোগিতার সকল প্রতিযোগীকে দ্রুত {dest} উপস্থিত হওয়ার জন্য অনুরোধ করা হচ্ছে। {names}',
    call1_energetic: '[বেল] দৃষ্টি আকর্ষণ করছি! জমজমাট লড়াইয়ের জন্য প্রস্তুত হও! {catSec}, {event}-এর প্রথম কল দেওয়া হচ্ছে। সকল প্রতিযোগী দ্রুত {dest} চলে এসো! {names}',
    call1_crisp:     '[বেল] প্রথম কল। {catSec}, {event}। সকল প্রতিযোগী দ্রুত {dest} রিপোর্ট করো। {names}',
    call2:           '[বেল] দ্বিতীয় আহ্বান। {catSec}, {event} প্রতিযোগিতার যে সকল প্রতিযোগী এখনও রিপোর্ট করোনি, তারা অবিলম্বে {dest} চলে এসো। {names}',
    call3:           '[হুইসেল] শেষ কল! আর কলিং রুমে নয়—{catSec}, {event} এখনই শুরু হতে চলেছে। সকল প্রতিযোগী সরাসরি {spot} মানসিকভাবে প্রস্তুত হও এবং {judgeRole}-কে নিজ নিজ স্থানে প্রস্তুত থাকার অনুরোধ করছি।',
    result_formal:   '[ফ্যানফেয়ার] অভিনন্দন। এখন ঘোষণা করা হচ্ছে {catSec}, {event} প্রতিযোগিতার চূড়ান্ত ফলাফল। [বিরতি] {winners} [তালি] সকল বিজয়ীকে আন্তরিক অভিনন্দন ও শুভেচ্ছা।',
    result_energetic:'[ফ্যানফেয়ার] দারুণ প্রতিযোগিতা! এবার {catSec}, {event}-এর চূড়ান্ত ফলাফল ঘোষণা করা হচ্ছে! [ড্রাম] {winners} [তালি] বিজয়ীদের জন্য দর্শকদের জোরে করতালির অনুরোধ করছি!',
    welcome:         '[বেল] সুপ্রভাত ও সাদর সম্ভাষণ। {heading}, {unit}-এর বার্ষিক ক্রীড়া ও সাংস্কৃতিক প্রতিযোগিতায় উপস্থিত সকল মাননীয় অতিথিবৃন্দ, বিচারকমণ্ডলী, শিক্ষক-শিক্ষিকা, অভিভাবকবৃন্দ এবং প্রিয় প্রতিযোগীদের জানাই আন্তরিক স্বাগতম। [বিরতি] আজকের অনুষ্ঠানের সম্মাননীয় অতিথি {guest}-কে মঞ্চে আসন গ্রহণের জন্য সাদর অনুরোধ করছি। [তালি]',
    prize:           '[ফ্যানফেয়ার] এখন ভিক্টরি স্ট্যান্ডে পুরস্কার বিতরণী পর্ব। {catSec}, {event} প্রতিযোগিতার বিজয়ী {winners}-কে দ্রুত ভিক্টরি স্ট্যান্ডে আসার জন্য অনুরোধ করা হচ্ছে। [বিরতি] আজকের সম্মাননীয় অতিথি {guest}-কে বিজয়ীদের হাতে পুরস্কার তুলে দেওয়ার জন্য বিনীত অনুরোধ করছি। [তালি]',
    race_start:      'সকল প্রতিযোগী নিজ নিজ লেনে প্রস্তুত হও। [বিরতি] অন ইয়োর মার্কস! [বিরতি] সেট! [হুইসেল]',
    closing:         '[ফ্যানফেয়ার] আজকের {heading} অত্যন্ত সুষ্ঠু ও আনন্দঘন পরিবেশে সম্পন্ন হওয়ায় সকল মাননীয় অতিথি, বিচারকমণ্ডলী, শিক্ষক-শিক্ষিকা, স্বেচ্ছাসেবক, অভিভাবক এবং প্রিয় ছাত্র-ছাত্রীদের জানাই আন্তরিক ধন্যবাদ ও শুভেচ্ছা। [বিরতি] আবার দেখা হবে আগামী বছর। নমস্কার! [তালি]'
  };

  /* ---------- ১. স্টেট ও লোকাল স্টোরেজ হেল্পার ---------- */
  function lsGet(k, def) { try { const v = localStorage.getItem(k); return v !== null ? v : def; } catch (_e) { return def; } }
  function lsSet(k, v) { try { localStorage.setItem(k, String(v)); } catch (_e) {} }

  function loadTemplates() {
    try {
      const raw = lsGet('sa_v2_tts_tpls', '');
      return Object.assign({}, DEFAULT_TEMPLATES, raw ? JSON.parse(raw) : {});
    } catch (_e) { return Object.assign({}, DEFAULT_TEMPLATES); }
  }

  const VAULT_SLOT_META = {
    sanai:   { label: '🎺 অতিথি বরণ সানাই ও মঙ্গলধ্বনি', defVol: 0.72, desc: 'অতিথি বরণে সানাই বা মঙ্গলধ্বনির MP3/MP4 (না থাকলে বিল্ট-ইন মৃদু সানাই)' },
    bell:    { label: '🔔 কলিং বেল / চাইম', defVol: 0.85, desc: 'ঘোষণার শুরুর বেলের নিজস্ব MP3/MP4' },
    fanfare: { label: '🏆 পুরস্কার ফ্যানফেয়ার / ট্রাম্পেট', defVol: 0.85, desc: 'পুরস্কার ও বিজয়ী ঘোষণার ফ্যানফেয়ার MP3/MP4' },
    march:   { label: '🥁 মার্চপাস্ট ড্রাম লুপ', defVol: 0.78, desc: 'কুচকাওয়াজের নিজস্ব ড্রাম বিট MP3/MP4 (লুপ হবে)' }
  };

  function loadVaultSlots() {
    const base = {};
    Object.keys(VAULT_SLOT_META).forEach(k => {
      base[k] = { name: '', mime: '', enabled: true, vol: VAULT_SLOT_META[k].defVol, hasIdb: false };
    });
    try {
      const saved = JSON.parse(lsGet('sa_v2_vault_slots', '') || 'null');
      if (saved && typeof saved === 'object') {
        Object.keys(base).forEach(k => {
          if (saved[k] && typeof saved[k] === 'object') Object.assign(base[k], saved[k]);
        });
      }
    } catch (_e) {}
    return base;
  }

  function loadCustomClips() {
    try {
      const arr = JSON.parse(lsGet('sa_v2_custom_clips', '[]') || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (_e) { return []; }
  }

  const ST = {
    liveSub: 'calling',       // 'calling' | 'results' | 'dynamic' | 'oath' | 'board' | 'backup'
    sportsViewMode: 'live',   // 'live' (প্লেন মিনিমাইজড) | 'setup' (খেলার পূর্ব-সেটিংস)
    studioPanel: '',          // '' (হাইড) | 'voice' | 'media' | 'cache'
    studioOpen: false,
    showZoneBoard: false,
    showHiddenResults: false,
    lastHiddenRes: null,
    // ৩-ইন-১ ডাইরেক্ট ফোন মাইক স্টেট
    micMode: lsGet('sa_v2_mic_mode', 'ai_voice'), // 'ai_voice' | 'walkie' | 'live_pa'
    micAutoSpeak: lsGet('sa_v2_mic_auto', '1') !== '0',
    micAutoBell: lsGet('sa_v2_mic_bell', '1') !== '0',
    micGain: parseFloat(lsGet('sa_v2_mic_gain', '1.35')) || 1.35,
    micPaRoute: lsGet('sa_v2_mic_pa_route', 'speaker'), // 'speaker' (AUX/লাউডস্পিকার) | 'handheld' (ইকো-কাট)
    micActive: false,
    micModalOpen: false,
    micNotice: '',
    micTranscript: '',
    micPendingText: '',
    micLastRecUrl: '',
    micLastRecMime: '',
    micLastRecBuf: null,
    // MP3 / MP4 অডিও ভল্ট ও ভলিউম মেমোরি
    vaultSlots: loadVaultSlots(),
    sanaiAutoWelcome: lsGet('sa_v2_sanai_auto', '0') === '1',
    customClips: loadCustomClips(),
    playingVaultKey: '',
    // ক্যাশ ও ব্যাকআপ স্ট্যাটাস
    cacheStats: { ttsCount: 0, mediaCount: 0, totalBytes: 0, loaded: false },
    // ওয়েক-লক ও লো-ব্যাটারি সতর্কতা
    wakeLockPinned: lsGet('sa_v2_wakelock_pin', '0') === '1',
    batteryPct: null,
    batteryCharging: true,
    evIdx: 0,
    evKey: lsGet('sa_v2_ev_key', ''),
    callFilter: 'all',  // 'all' | 'active' | 'pending' | 'done'
    callDateFilter: lsGet('sa_v2_call_date_filter', 'auto'), // 'auto' | 'all' | 'YYYY-MM-DD'
    boardDateFilter: lsGet('sa_v2_board_date_filter', 'auto'), // 'auto' | 'all' | 'YYYY-MM-DD'
    pipeTab: 'call1',   // 'call1' | 'call2' | 'call3' | 'active'
    autoAdvanceCall1: lsGet('sa_v2_auto_adv_c1', '1') !== '0',
    lastMovedBanner: null, // { evKey, label, fromStage, toStage, callNo }
    // ২-মোড ফলাফল ও পুরস্কার ঘোষণা স্টেট
    resMode: lsGet('sa_v2_res_mode', 'prize'),     // 'live' | 'prize'
    resLiveOrder: lsGet('sa_v2_res_lorder', 'entry'), // 'entry' | 'master'
    resPrizeOrder: lsGet('sa_v2_res_porder', 'girls_first'), // 'girls_first' | 'boys_first'
    resCurId: '',
    resDoneMap: (() => { try { return JSON.parse(lsGet('sa_v2_res_done', '{}') || '{}') || {}; } catch (_e) { return {}; } })(),
    prizeWinOrder: lsGet('sa_v2_prize_worder', '321'), // '321' (৩য়->২য়->১ম) | '123' (১ম->২য়->৩য়)
    prizeExtraPresenters: (() => { try { const a = JSON.parse(lsGet('sa_v2_prize_presenters', '[]') || '[]'); return Array.isArray(a) ? a : []; } catch (_e) { return []; } })(),
    prizePresenterKey: lsGet('sa_v2_prize_pres_key', ''),
    prizeVarIdx: { step1: -1, step2: -1, step3: -1 },
    dest: 'calling',    // 'calling' | 'field'
    withNames: true,
    voiceMode: lsGet('sa_v2_vmode', 'male'),     // 'male' | 'female' | 'dual'
    maleProf: lsGet('sa_v2_mprof', 'male_bashkar'), // 'male_bashkar' | 'male_pradeep'
    voiceProf: lsGet('sa_v2_vprof', 'male_bashkar'),
    marchDrumOn: false,
    callMode: lsGet('sa_v2_call_mode', 'normal'), // 'normal' | 'fast'
    chestOnly: lsGet('sa_v2_chest_only', '0') === '1', // শুধু চেস্ট নম্বর ও নাম দ্রুত ঘোষণা
    autoVar: lsGet('sa_v2_autovar', '1') !== '0', // স্বয়ংক্রিয় বহুরূপী ভ্যারিয়েশন
    varCursor: { call1: -1, call2: -1, call3: -1, result: -1 },
    lastVarInfo: '',
    style: lsGet('sa_v2_style', 'energetic'),
    speed: parseFloat(lsGet('sa_v2_vspd', '1.0')) || 1.0,
    echoOn: lsGet('sa_v2_echo', '1') !== '0',
    eqOn: lsGet('sa_v2_eq', '1') !== '0', // PA মাইক ক্লিয়ারিটি EQ + কম্প্রেসার
    mixerOpen: lsGet('sa_v2_mixer_open', '0') === '1',
    dspPreset: lsGet('sa_v2_dsp_preset', 'field'),
    dsp: (() => {
      const def = Object.assign({ pitch: 0 }, PA_PRESETS.field);
      try {
        const saved = JSON.parse(lsGet('sa_v2_dsp', '') || 'null');
        return saved ? Object.assign(def, saved) : def;
      } catch (_e) { return def; }
    })(),
    bgmOn: false,       // সর্বদা ডিফল্ট বন্ধ (Default OFF)
    resultRoyalBgm: lsGet('sa_v2_res_royal_bgm', '1') !== '0',
    customSecLabels: (() => { try { return JSON.parse(lsGet('sa_v2_custom_sec_labels', '{}') || '{}') || {}; } catch (_e) { return {}; } })(),
    bgmMood: lsGet('sa_v2_bgm_mood', 'royal'),
    bgmVol: parseFloat(lsGet('sa_v2_bgm_vol', '0.30')) || 0.30,
    bgmMp3Url: lsGet('sa_v2_bgm_mp3', ''),
    bgmMp3Name: lsGet('sa_v2_bgm_mp3_name', ''),
    bgmMp3HasIdb: lsGet('sa_v2_bgm_mp3_idb', '0') === '1',
    // বাস্তবসম্মত হাততালি ও নিজস্ব হাততালি MP3 অপশন (সব জায়গায় কাজ করবে)
    applauseStyle: lsGet('sa_v2_clap_style', 'auditorium'),
    applauseVol: parseFloat(lsGet('sa_v2_clap_vol', '0.88')) || 0.88,
    applauseMp3On: lsGet('sa_v2_clap_mp3_on', '0') === '1',
    applauseMp3Url: lsGet('sa_v2_clap_mp3_url', ''),
    applauseMp3Name: lsGet('sa_v2_clap_mp3_name', ''),
    applauseMp3HasIdb: lsGet('sa_v2_clap_mp3_idb', '0') === '1',
    // হাততালি ট্রিগার মোড: 'manual' (ডিফল্ট — শুধু বাটন চাপলে) | 'smart' (শুধু প্রশংসা/ফলাফলে অটো) | 'auto' (সবসময় অটো)
    applauseMode: lsGet('sa_v2_clap_mode', 'manual'),
    // হিট লেন সংখ্যা ও ২য় কল রিমাইন্ডার টাইমার
    heatSize: parseInt(lsGet('sa_v2_heat_size', '8'), 10) || 8,
    callTimerMins: parseInt(lsGet('sa_v2_call_timer_mins', '3'), 10) || 3,
    callTimerEnd: 0,
    callTimerEv: '',
    callTimerAlerted: false,
    speaking: false,
    paused: false,
    statusMsg: 'প্রস্তুত',
    // কিউ সিস্টেম
    queue: [],          // [{ id, title, text }]
    nowPlayingTitle: '',
    announcingEvKey: '',
    announcingLabel: '',
    // প্রি-ক্যাশ স্ট্যাটাস
    caching: false,
    cacheDone: 0,
    cacheTotal: 0,
    // ডাইনামিক স্ক্রিপ্ট ও অতিথি নাম
    guestName: lsGet('sa_v2_guest', 'মাননীয় প্রধান অতিথি মহাশয়'),
    quickDraft: '',
    templates: loadTemplates(),
    // উপস্থিতি ও কল লগ (কল লগ লোকাল স্টোরেজে সেভ থাকবে, উপস্থিতি ইভেন্ট কনফিগে ইউনিফাইড সিঙ্ক!)
    att: {},
    calls: (() => { try { return JSON.parse(lsGet('sa_v2_call_log', '{}') || '{}') || {}; } catch (_e) { return {}; } })(),
    callingLocked: lsGet('sa_v2_calling_locked', '0') === '1',
    lastAttUndo: null,
    // শপথ স্টেট
    oathLines: DEFAULT_OATH_LINES.slice(),
    oathIdx: 0,
    oathAuto: false,
    // হোম প্যানেল লগইন
    panelAuth: null
  };

  let _ttsSyncTimer = null;
  let _ttsSyncCh = null;
  let _lastHydratedSyncTs = Number(lsGet('sa_v2_tts_sync_ts', '0')) || 0;

  function getCustomPhonetics() {
    try { return JSON.parse(lsGet('sa_v2_phonetics', '[]')) || []; } catch (_e) { return []; }
  }

  function applySyncedTtsPayload(payload, fromLocal) {
    if (!payload || typeof payload !== 'object') return false;
    const ts = Number(payload.updatedAt) || 0;
    if (!fromLocal && ts && ts <= _lastHydratedSyncTs) return false;
    if (ts) {
      _lastHydratedSyncTs = ts;
      lsSet('sa_v2_tts_sync_ts', String(ts));
    }
    if (payload.voiceMode && ['male', 'female', 'dual'].includes(payload.voiceMode)) {
      ST.voiceMode = payload.voiceMode; lsSet('sa_v2_vmode', ST.voiceMode); syncVoiceAndDictToCloud(true);
    }
    if (payload.maleProf) { ST.maleProf = payload.maleProf; lsSet('sa_v2_mprof', ST.maleProf); syncVoiceAndDictToCloud(true); }
    if (payload.style) { ST.style = payload.style; lsSet('sa_v2_style', ST.style); }
    if (typeof payload.speed === 'number' && !isNaN(payload.speed)) {
      ST.speed = Math.max(0.75, Math.min(1.35, payload.speed)); lsSet('sa_v2_vspd', String(ST.speed));
    }
    if (payload.bgmMood) { ST.bgmMood = payload.bgmMood; lsSet('sa_v2_bgm_mood', ST.bgmMood); }
    if (typeof payload.bgmVol === 'number' && !isNaN(payload.bgmVol)) {
      ST.bgmVol = Math.max(0.05, Math.min(0.70, payload.bgmVol)); lsSet('sa_v2_bgm_vol', String(ST.bgmVol));
    }
    if (payload.applauseMode) { ST.applauseMode = payload.applauseMode; lsSet('sa_v2_clap_mode', ST.applauseMode); }
    if (Array.isArray(payload.phonetics)) {
      lsSet('sa_v2_phonetics', JSON.stringify(payload.phonetics));
    }
    return true;
  }

  function hydrateVoiceAndDictFromCloud() {
    try {
      const ev = SA.DB && SA.DB.getActiveEvent ? SA.DB.getActiveEvent() : null;
      const syncData = ev && ev.config && ev.config.ttsSync;
      if (syncData) applySyncedTtsPayload(syncData, false);
    } catch (_e) {}
  }

  function syncVoiceAndDictToCloud(immediate) {
    const now = Date.now();
    _lastHydratedSyncTs = now;
    lsSet('sa_v2_tts_sync_ts', String(now));
    const payload = {
      voiceMode: ST.voiceMode,
      maleProf: ST.maleProf,
      style: ST.style,
      speed: ST.speed,
      bgmMood: ST.bgmMood,
      bgmVol: ST.bgmVol,
      applauseMode: ST.applauseMode,
      phonetics: getCustomPhonetics(),
      updatedAt: now
    };
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        if (!_ttsSyncCh) _ttsSyncCh = new BroadcastChannel('sa_tts_sync');
        _ttsSyncCh.postMessage(payload);
      }
    } catch (_e) {}
    const pushDb = () => {
      try {
        const ev = SA.DB && SA.DB.getActiveEvent ? SA.DB.getActiveEvent() : null;
        if (!ev || !SA.DB || !SA.DB.upsert) return;
        ev.config = Object.assign({}, ev.config || {}, { ttsSync: payload });
        SA.DB.upsert('sa_events', ev);
      } catch (_e) {}
    };
    if (_ttsSyncTimer) clearTimeout(_ttsSyncTimer);
    if (immediate) pushDb();
    else _ttsSyncTimer = setTimeout(pushDb, 400);
  }

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      _ttsSyncCh = new BroadcastChannel('sa_tts_sync');
      _ttsSyncCh.onmessage = e => {
        if (e && e.data && applySyncedTtsPayload(e.data, false)) {
          if (SA.Shell && SA.Shell.render) SA.Shell.render();
        }
      };
    }
    global.addEventListener('storage', e => {
      if (e && e.key && /^sa_v2_(vmode|mprof|style|vspd|bgm_mood|bgm_vol|clap_mode|phonetics)$/.test(e.key)) {
        ST.voiceMode = lsGet('sa_v2_vmode', ST.voiceMode);
        ST.maleProf = lsGet('sa_v2_mprof', ST.maleProf);
        ST.style = lsGet('sa_v2_style', ST.style);
        ST.speed = parseFloat(lsGet('sa_v2_vspd', String(ST.speed))) || ST.speed;
        ST.bgmMood = lsGet('sa_v2_bgm_mood', ST.bgmMood);
        ST.bgmVol = parseFloat(lsGet('sa_v2_bgm_vol', String(ST.bgmVol))) || ST.bgmVol;
        ST.applauseMode = lsGet('sa_v2_clap_mode', ST.applauseMode);
        if (SA.Shell && SA.Shell.render) SA.Shell.render();
      }
    });
  } catch (_e) {}

  function saveCustomPhonetics(arr) {
    lsSet('sa_v2_phonetics', JSON.stringify(arr || []));
    syncVoiceAndDictToCloud(true);
  }

  const ADMIN_DEFAULT_PHONETICS = [
    ['GP', 'জি পি'],
    ['G.P.', 'জি পি'],
    ['GRAM PANCHAYAT', 'গ্রাম পঞ্চায়েত'],
    ['CIRCLE', 'সার্কেল'],
    ['SUBDIVISION', 'মহকুমা'],
    ['SUB-DIVISION', 'মহকুমা'],
    ['SUB DIVISION', 'মহকুমা'],
    ['DISTRICT', 'জেলা'],
    ['STATE', 'রাজ্য'],
    ['WEST BENGAL', 'পশ্চিমবঙ্গ'],
    ['PASCHIM MEDINIPUR', 'পশ্চিম মেদিনীপুর'],
    ['PURBA MEDINIPUR', 'পূর্ব মেদিনীপুর'],
    ['PRIMARY SCHOOL', 'প্রাথমিক বিদ্যালয়'],
    ['HIGH SCHOOL', 'উচ্চ বিদ্যালয়'],
    ['SHIKSHA SADAN', 'শিক্ষা সদন'],
    ['SIKSHA SADAN', 'শিক্ষা সদন']
  ];

  function getAutoDefaultPhonetics() {
    const seen = new Set();
    const out = [];
    const pushItem = (raw, forcedBn, tag) => {
      const s = String(raw || '').trim();
      if (!s || s.length < 2) return;
      const key = s.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      const bn = forcedBn || toBnSchoolOrName(s);
      out.push({ src: s, dst: bn, tag: tag || 'অটো' });
    };

    try {
      const ev = SA.DB && SA.DB.getActiveEvent ? SA.DB.getActiveEvent() : null;
      if (ev) {
        pushItem(ev.name, '', 'ইভেন্ট');
        pushItem(ev.venue, '', 'ভেন্যু');
      }
      ((SA.DB && SA.DB.state && SA.DB.state.units) || []).forEach(u => {
        const lbl = u.level === 'school' ? 'বিদ্যালয়' : u.level === 'gp' ? 'জিপি' : u.level === 'circle' ? 'সার্কেল' : u.level === 'subdiv' ? 'মহকুমা' : u.level === 'district' ? 'জেলা' : u.level === 'state' ? 'রাজ্য' : 'ইউনিট';
        pushItem(u.name, '', lbl);
        if (u.heading) pushItem(u.heading, '', lbl);
        if (u.venue) pushItem(u.venue, '', 'ভেন্যু');
      });
      ((SA.DB && SA.DB.state && SA.DB.state.athletes) || []).forEach(a => {
        if (a.school) pushItem(a.school, '', 'বিদ্যালয়');
        if (a.origin) {
          if (a.origin.school) pushItem(a.origin.school, '', 'বিদ্যালয়');
          if (a.origin.gp) pushItem(a.origin.gp, '', 'জিপি');
          if (a.origin.circle) pushItem(a.origin.circle, '', 'সার্কেল');
          if (a.origin.subdiv) pushItem(a.origin.subdiv, '', 'মহকুমা');
          if (a.origin.district) pushItem(a.origin.district, '', 'জেলা');
          if (a.origin.state) pushItem(a.origin.state, '', 'রাজ্য');
        }
      });
    } catch (_e) {}

    ADMIN_DEFAULT_PHONETICS.forEach(([k, v]) => pushItem(k, v, 'ডিফল্ট'));
    return out;
  }

  /* ---------- ২. স্মার্ট বাংলা টেক্সট নরমালাইজার ও ফোনেটিক ইঞ্জিন ---------- */
  function toBnSchoolOrName(str) {
    const raw = String(str || '').trim();
    if (!raw) return '';
    // যদি ইতিমধ্যেই বাংলা থাকে তবে যেমন আছে তেমনই রাখবে
    if (/[\u0980-\u09FF]/.test(raw)) return raw;
    if (SA.Dict && typeof SA.Dict.translateName === 'function') {
      const mapped = SA.Dict.translateName(raw, w => {
        const up = w.replace(/[^A-Za-z0-9-]/g, '').toUpperCase();
        if (EN_WORD_BN[up]) return EN_WORD_BN[up];
        if (/^[A-Za-z]+$/.test(up) && SA.Bn && SA.Bn.auto) return SA.Bn.auto(up);
        return w;
      });
      if (mapped) return mapped;
    }
    return raw.split(/\s+/).map(w => {
      const up = w.replace(/[^A-Za-z0-9-]/g, '').toUpperCase();
      if (EN_WORD_BN[up]) return EN_WORD_BN[up];
      if (/^[A-Za-z]+$/.test(up) && SA.Bn && SA.Bn.auto) return SA.Bn.auto(up);
      return w;
    }).join(' ');
  }


  const STANDARD_CLASS_OPTIONS = [
    'নার্সারি', 'নার্সারি–স্ট্যান্ডার্ড ওয়ান', 'এলকেজি', 'ইউকেজি',
    'স্ট্যান্ডার্ড ওয়ান', 'স্ট্যান্ডার্ড টু', 'স্ট্যান্ডার্ড থ্রি', 'স্ট্যান্ডার্ড ফোর',
    'স্ট্যান্ডার্ড ফাইভ', 'স্ট্যান্ডার্ড সিক্স', 'স্ট্যান্ডার্ড সেভেন', 'স্ট্যান্ডার্ড এইট'
  ];
  function isIntraEventMode() {
    try {
      const ev = (SA.DB && typeof SA.DB.getActiveEvent === 'function' && SA.DB.getActiveEvent())
        || (SA.DB && SA.DB.state && SA.DB.state.event)
        || (SA.CONFIG && SA.CONFIG.EVENT) || {};
      return String(ev.mode || '').toLowerCase() === 'intra';
    } catch (_e) { return false; }
  }
  function getSectionClassBracket(sec) {
    try {
      const ev = (SA.DB && typeof SA.DB.getActiveEvent === 'function' && SA.DB.getActiveEvent())
        || (SA.DB && SA.DB.state && SA.DB.state.event) || {};
      const map = ev.sectionClasses || ev.secClasses || {};
      const val = map[sec] || (SA.lsGet && SA.lsGet('sa_v2_sec_classes_' + sec, '')) || '';
      if (Array.isArray(val)) return val.filter(Boolean).join(' ও ');
      return String(val || '').trim();
    } catch (_e) { return ''; }
  }
  function formatSpokenCatSec(cat, sec) {
      const cLbl = (SA.Rules && SA.Rules.catLabel) ? SA.Rules.catLabel(cat) : (cat || '');
      const sRaw = sec ? ((SA.Rules && SA.Rules.secLabel) ? SA.Rules.secLabel(cat, sec, false) : sec) : '';
    const br = sec ? getSectionClassBracket(sec) : '';
    const spokenSec = sRaw ? `${sRaw} বিভাগ` : '';
    const spokenBr = br ? ` ( ${br} )` : '';
    return `${cLbl}${spokenSec ? ' , ' + spokenSec : ''}${spokenBr}`.trim();
  }
  function sanitizeScriptForMode(rawScript) {
    let s = String(rawScript || '');
    if (isIntraEventMode()) {
      s = s
        .replace(/সকল বিদ্যালয়ের এসকর্ট শিক্ষক ও প্রতিযোগীদের/g, 'সকল শিক্ষক-শিক্ষিকা ও প্রতিযোগীদের')
        .replace(/সংশ্লিষ্ট বিদ্যালয়ের এসকর্ট শিক্ষকদের/g, 'দায়িত্বপ্রাপ্ত শিক্ষক-শিক্ষিকাদের')
        .replace(/সম্মানীয় এসকর্ট শিক্ষক-শিক্ষিকাবৃন্দ/g, 'সম্মানীয় শিক্ষক-শিক্ষিকাবৃন্দ')
        .replace(/এসকর্ট শিক্ষক-শিক্ষিকা/g, 'দায়িত্বপ্রাপ্ত শিক্ষক-শিক্ষিকা')
        .replace(/এসকর্ট শিক্ষক/g, 'দায়িত্বপ্রাপ্ত শিক্ষক')
        .replace(/এসকর্ট/g, 'দায়িত্বপ্রাপ্ত শিক্ষক');
    }
    return s;
  }

  /* ০ থেকে ৯৯৯ পর্যন্ত সংখ্যার নিখুঁত বাংলা কথায় রূপান্তর (চেস্ট নম্বর, ইভেন্ট নম্বর ও দূরত্বের সঠিক উচ্চারণ) */
  const BN_NUM_0_99 = [
    'শূন্য', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়',
    'দশ', 'এগারো', 'বারো', 'তেরো', 'চোদ্দো', 'পনেরো', 'ষোলো', 'সতেরো', 'আঠারো', 'উনিশ',
    'বিশ', 'একুশ', 'বাইশ', 'তেইশ', 'চব্বিশ', 'পঁচিশ', 'ছাব্বিশ', 'সাতাশ', 'আটাশ', 'উনোত্রিশ',
    'ত্রিশ', 'একত্রিশ', 'বত্রিশ', 'তেত্রিশ', 'চৌত্রিশ', 'পঁয়ত্রিশ', 'ছত্রিশ', 'সাঁইত্রিশ', 'আটত্রিশ', 'উনোচল্লিশ',
    'চল্লিশ', 'একচল্লিশ', 'বিয়াল্লিশ', 'তেতাল্লিশ', 'চুয়াল্লিশ', 'পঁয়তাল্লিশ', 'ছেচল্লিশ', 'সাতচল্লিশ', 'আটচল্লিশ', 'উনোপঞ্চাশ',
    'পঞ্চাশ', 'একান্ন', 'বাহান্ন', 'তিপ্পান্ন', 'চুয়ান্ন', 'পঞ্চান্ন', 'ছাপ্পান্ন', 'সাতান্ন', 'আটান্ন', 'উনোষাট',
    'ষাট', 'একষট্টি', 'বাষট্টি', 'তেষট্টি', 'চৌষট্টি', 'পঁয়ষট্টি', 'ছেষট্টি', 'সাতষট্টি', 'আটষট্টি', 'উনোসত্তর',
    'সত্তর', 'একাত্তর', 'বাহাত্তর', 'তিয়াত্তর', 'চুয়াত্তর', 'পঁচাত্তর', 'ছিয়াত্তর', 'সাতাত্তর', 'আটাত্তর', 'উনাশি',
    'আশি', 'একাশি', 'বিরাশি', 'তিরাশি', 'চুরাশি', 'পঁচাশি', 'ছিয়াশি', 'সাতাশি', 'আটাশি', 'উনোনব্বই',
    'নব্বই', 'একানব্বই', 'বিরানব্বই', 'তিরানব্বই', 'চুরানব্বই', 'পঁচানব্বই', 'ছিয়ানব্বই', 'সাতানব্বই', 'আটানব্বই', 'নিরানব্বই'
  ];
  const BN_HUNDREDS = ['', 'একশো', 'দুইশো', 'তিনশো', 'চারশো', 'পাঁচশো', 'ছয়শো', 'সাতশো', 'আটশো', 'নয়শো'];

  function bnNumberToWords(numStr) {
    const ascii = String(numStr || '').replace(/[০-৯]/g, d => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
    const n = parseInt(ascii, 10);
    if (isNaN(n) || n < 0 || n > 999) return numStr;
    if (n < 100) return BN_NUM_0_99[n];
    const h = Math.floor(n / 100);
    const r = n % 100;
    return r === 0 ? BN_HUNDREDS[h] : `${BN_HUNDREDS[h]} ${BN_NUM_0_99[r]}`;
  }

  function convertSpeechNumbers(text) {
    return String(text || '').replace(
      /(^|[\s,।!?:;()\[\]])([0-9০-৯]{1,3})(?=$|[\s,।!?:;()\[\]])/g,
      (m, pre, num) => pre + bnNumberToWords(num)
    );
  }

  function normalizeForSpeech(text) {
    let out = String(text || '');
    out = out
      .replace(/\bT(\d+)\b/gi, 'টি $1')
      .replace(/(\d+)\.(\d+)\s*s\b/gi, '$1 দশমিক $2 সেকেন্ড')
      .replace(/(\d+)\s*s\b/gi, '$1 সেকেন্ড')
      .replace(/(\d+)\.(\d+)\s*m\b/gi, '$1 দশমিক $2 মিটার')
      .replace(/(\d+)\s*m\b/gi, '$1 মিটার')
      .replace(/মি\./g, 'মিটার')
      .replace(/প্রাঃ\s*বিঃ/g, 'প্রাথমিক বিদ্যালয়')
      .replace(/#/g, ' নম্বর ')
      .replace(/\bPRE[\s\-]*PRIMARY\b/gi, 'প্রাক-প্রাথমিক')
      .replace(/\bP\s*\.\s*P\s*\.?\b/gi, 'প্রাক-প্রাথমিক')
      .replace(/\bNURSERY\b/gi, 'নার্সারি')
      .replace(/\bL\s*\.\s*K\s*\.\s*G\s*\.?/gi, 'এল কে জি')
      .replace(/\bU\s*\.\s*K\s*\.\s*G\s*\.?/gi, 'ইউ কে জি')
      .replace(/\bLKG\b/gi, 'এল কে জি')
      .replace(/\bUKG\b/gi, 'ইউ কে জি')
      .replace(/\bK\s*\.\s*G\s*\.?/gi, 'কে জি')
      .replace(/\bKG\b/gi, 'কে জি')
      .replace(/\bSTD\.?[\s\-]*(VII|7)\s*(?:&|\+|and)\s*(VIII|8)\b/gi, 'স্ট্যান্ডার্ড সেভেন ও এইট')
      .replace(/\bSTD\.?[\s\-]*(V|5)\s*(?:&|\+|and)\s*(VI|6)\b/gi, 'স্ট্যান্ডার্ড ফাইভ ও সিক্স')
      .replace(/\bSTD\.?[\s\-]*(V|5)\s*(?:&|\+|and)\s*(VII|7)\b/gi, 'স্ট্যান্ডার্ড ফাইভ ও সেভেন')
      .replace(/\bSTD\.?[\s\-]*(VI|6)\s*(?:&|\+|and)\s*(VII|7)\b/gi, 'স্ট্যান্ডার্ড সিক্স ও সেভেন')
      .replace(/\bSTD\.?[\s\-]*(III|3)\s*(?:&|\+|and)\s*(IV|4)\b/gi, 'স্ট্যান্ডার্ড থ্রি ও ফোর')
      .replace(/\bSTD\.?[\s\-]*(I|1)\s*(?:&|\+|and)\s*(II|2)\b/gi, 'স্ট্যান্ডার্ড ওয়ান ও টু')
      .replace(/\bSTD\.?[\s\-]*(VIII|8)\b/gi, 'স্ট্যান্ডার্ড এইট')
      .replace(/\bSTD\.?[\s\-]*(VII|7)\b/gi, 'স্ট্যান্ডার্ড সেভেন')
      .replace(/\bSTD\.?[\s\-]*(VI|6)\b/gi, 'স্ট্যান্ডার্ড সিক্স')
      .replace(/\bSTD\.?[\s\-]*(IV|4)\b/gi, 'স্ট্যান্ডার্ড ফোর')
      .replace(/\bSTD\.?[\s\-]*(III|3)\b/gi, 'স্ট্যান্ডার্ড থ্রি')
      .replace(/\bSTD\.?[\s\-]*(II|2)\b/gi, 'স্ট্যান্ডার্ড টু')
      .replace(/\bSTD\.?[\s\-]*(V|5)\b/gi, 'স্ট্যান্ডার্ড ফাইভ')
      .replace(/\bSTD\.?[\s\-]*(I|1)\b/gi, 'স্ট্যান্ডার্ড ওয়ান')
      .replace(/\s*&\s*/g, ' ও ')
      .replace(/(ও\s+)VIII\b/gi, '$1এইট')
      .replace(/(ও\s+)VII\b/gi, '$1সেভেন')
      .replace(/(ও\s+)VI\b/gi, '$1সিক্স')
      .replace(/(ও\s+)IV\b/gi, '$1ফোর')
      .replace(/(ও\s+)III\b/gi, '$1থ্রি')
      .replace(/(ও\s+)II\b/gi, '$1টু')
      .replace(/(ও\s+)V\b/gi, '$1ফাইভ')
      .replace(/(ও\s+)I\b/gi, '$1ওয়ান')
      .replace(/\bCLASS[\s\-]*(VIII|8)\b/gi, 'ক্লাস এইট')
      .replace(/\bCLASS[\s\-]*(VII|7)\b/gi, 'ক্লাস সেভেন')
      .replace(/\bCLASS[\s\-]*(VI|6)\b/gi, 'ক্লাস সিক্স')
      .replace(/\bCLASS[\s\-]*(IV|4)\b/gi, 'ক্লাস ফোর')
      .replace(/\bCLASS[\s\-]*(III|3)\b/gi, 'ক্লাস থ্রি')
      .replace(/\bCLASS[\s\-]*(II|2)\b/gi, 'ক্লাস টু')
      .replace(/\bCLASS[\s\-]*(V|5)\b/gi, 'ক্লাস ফাইভ')
      .replace(/\bCLASS[\s\-]*(I|1)\b/gi, 'ক্লাস ওয়ান')
      .replace(/\bGP\b/gi, 'জি পি')
      .replace(/\bPS\b/gi, 'প্রাথমিক বিদ্যালয়')
      .replace(/[—–‐‑‒―|\/]+/g, ' ');

    const custom = getCustomPhonetics().slice().sort((a, b) => String(b[0] || '').length - String(a[0] || '').length);
    // ১. প্রথমে ইংরেজি বা মিশ্র কাস্টম ডিকশনারি (কেস-ইনসেন্সিটিভ, দীর্ঘ শব্দ আগে)
    custom.forEach(([src, dst]) => {
      if (!src || !dst) return;
      if (/[A-Za-z]/.test(src)) {
        const esc = src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        out = out.replace(new RegExp(esc, 'gi'), dst);
      }
    });

    // ২. প্রশাসনিক ও ডিফল্ট ইংরেজি পদবি/নাম (দীর্ঘ শব্দ আগে)
    ADMIN_DEFAULT_PHONETICS.forEach(([src, dst]) => {
      const esc = src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      out = out.replace(new RegExp('\\b' + esc + '\\b', 'gi'), dst);
    });

    out = out.replace(/\b[A-Za-z]{2,}\b/g, w => {
      const up = w.toUpperCase();
      if (EN_WORD_BN[up]) return EN_WORD_BN[up];
      return (SA.Bn && SA.Bn.auto) ? SA.Bn.auto(up) : w;
    });

    // ৩. ০-৯৯৯ সংখ্যাগুলোকে স্পষ্ট বাংলা কথায় রূপান্তর (যেমন: ৪৯ -> উনোপঞ্চাশ, ১৪৯ -> একশো উনোপঞ্চাশ)
    out = convertSpeechNumbers(out);

    // ৪. মূল বাংলা ফোনেটিক ম্যাপ (উপস্থিত -> উপস্থিত্ ইত্যাদি; সঠিক \\s বাউন্ডারি সহ)
    BASE_PHONETIC_MAP.forEach(([src, dst]) => {
      if (!src || !dst) return;
      const re = new RegExp('(^|[\\s,।!?:;()\\[\\]])' + src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=$|[\\s,।!?:;()\\[\\]])', 'g');
      out = out.replace(re, (_, pre) => pre + dst);
    });

    // ৫. বাংলা কাস্টম ডিকশনারি প্রতিস্থাপন (সবশেষে চলবে যাতে ইউজারের ডিকশনারি সবসময় প্রাধান্য পায়)
    custom.forEach(([src, dst]) => {
      if (src && dst && !/[A-Za-z]/.test(src)) out = out.split(src).join(dst);
    });

    // একসঙ্গে স্পষ্ট উচ্চারণ: চলে এসো / চলে আসুন
    out = out
      .replace(/চলে[\s,।-]+এসো/g, 'চলেএসো')
      .replace(/চলে[\s,।-]+আসুন/g, 'চলেআসুন');

    // বালক/বালিকা ক, খ, গ বিভাগ স্বাভাবিক বাংলা ছন্দে
    out = out
      .replace(/বালক[\s,]+ক(\s+বিভাগ)?/g, 'বালক ক বিভাগ')
      .replace(/বালিকা[\s,]+ক(\s+বিভাগ)?/g, 'বালিকা ক বিভাগ')
      .replace(/বালক[\s,]+খ(\s+বিভাগ)?/g, 'বালক খ বিভাগ')
      .replace(/বালিকা[\s,]+খ(\s+বিভাগ)?/g, 'বালিকা খ বিভাগ')
      .replace(/বালক[\s,]+গ(\s+বিভাগ)?/g, 'বালক গ বিভাগ')
      .replace(/বালিকা[\s,]+গ(\s+বিভাগ)?/g, 'বালিকা গ বিভাগ');

    // ডাবল/পুনরাবৃত্ত সম্মানসূচক শব্দ সংশোধন (যেমন: মাননীয় মাননীয় -> মাননীয়)
    out = out
      .replace(/(মাননীয়া?)(\s*,?\s*\1)+/g, '$1')
      .replace(/(সম্মানীয়া?)(\s*,?\s*\1)+/g, '$1')
      .replace(/(শ্রদ্ধেয়া?)(\s*,?\s*\1)+/g, '$1')
      .replace(/মাননীয়\s+মাননীয়া/g, 'মাননীয়া')
      .replace(/মাননীয়া\s+মাননীয়/g, 'মাননীয়া')
      .replace(/সম্মানীয়\s+মাননীয়/g, 'মাননীয়')
      .replace(/সম্মানীয়া\s+মাননীয়া/g, 'মাননীয়া')
      .replace(/মহাশয়\s+মহাশয়/g, 'মহাশয়')
      .replace(/মহাশয়া\s+মহাশয়া/g, 'মহাশয়া');

    if (SA.Dict && typeof SA.Dict.applyTtsMap === 'function') {
      out = SA.Dict.applyTtsMap(out);
    }
    // একা দাঁড়ি/কমা/যতিচিহ্ন পরিষ্কার করা (যাতে ভয়েস কখনো "দাঁড়ি" বা "কমা" না পড়ে)
    out = out
      .replace(/\s+/g, ' ')
      .replace(/([।!?.,:;])\s*([।!?.,:;])+/g, '$1')
      .replace(/^\s*[।,.:;\-]+\s*/g, '')
      .trim();
    if (!/[A-Za-z0-9\u0980-\u09FF]/.test(out)) return '';
    return out;
  }

  /* ---------- ৩. একীভূত Web Audio স্টুডিও ইঞ্জিন (PA EQ + কম্প্রেসার + ইকো + সাউন্ডবোর্ড + BGM) ---------- */
  let _ac = null, _voiceMaster = null, _voiceIn = null, _hpFilter = null, _bassFilter = null, _eqFilter = null, _trebleFilter = null, _compNode = null, _delayNode = null, _fbGain = null, _wetGain = null;
  let _bgmMaster = null, _bgmFilter = null, _bgmTimer = null, _bgmNodes = [], _bgmAudioEl = null;
  let _marchTimer = null, _marchMaster = null, _marchNoiseBuf = null;
  let _applauseObjUrl = '', _applauseHydrated = false;
  let _activeApplauseEl = null, _activeApplauseSrc = null, _activeApplauseDone = null, _applauseFadeTimer = null;
  const _applauseBufCache = new Map();
  let _activeAudio = null, _activeRunId = 0, _ducked = false, _wakeLock = null;
  const _memBlobCache = new Map();

  function getAC() {
    const Ctx = global.AudioContext || global.webkitAudioContext;
    if (!Ctx) return null;
    if (!_ac || _ac.state === 'closed') {
      try { _ac = new Ctx({ latencyHint: 'interactive' }); }
      catch (_e) { _ac = new Ctx(); }
    }
    if (_ac.state === 'suspended') _ac.resume().catch(() => {});
    return _ac;
  }

  // প্রথম ট্যাপেই Web Audio আনলক করে দেওয়া (মোবাইল ও লোকাল HTML-এ নিঃশব্দতা এড়াতে)
  (function bindFirstGestureUnlock() {
    if (typeof document === 'undefined') return;
    const unlockOnce = () => {
      ensureAudioUnlocked();
      document.removeEventListener('pointerdown', unlockOnce, true);
      document.removeEventListener('touchstart', unlockOnce, true);
      document.removeEventListener('click', unlockOnce, true);
    };
    document.addEventListener('pointerdown', unlockOnce, true);
    document.addEventListener('touchstart', unlockOnce, true);
    document.addEventListener('click', unlockOnce, true);
  })();

  async function ensureAudioUnlocked() {
    const ctx = getAC();
    if (!ctx) return null;
    try {
      if (ctx.state === 'suspended') await ctx.resume();
      // iOS / Android Chrome ওয়েক-আপ করার জন্য ১-স্যাম্পল নিঃশব্দ পালস
      const buf = ctx.createBuffer(1, 1, ctx.sampleRate || 44100);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
      if (ctx.state === 'suspended') await ctx.resume();
    } catch (_e) {}
    return ctx;
  }

  async function requestWakeLock() {
    try {
      if (navigator.wakeLock && !_wakeLock) {
        _wakeLock = await navigator.wakeLock.request('screen');
        _wakeLock.addEventListener('release', () => { _wakeLock = null; });
      }
    } catch (_e) {}
  }

  function releaseWakeLock() {
    if (_wakeLock && !ST.wakeLockPinned && !ST.bgmOn && !ST.speaking && !ST.marchDrumOn && !ST.micActive) {
      try { _wakeLock.release(); } catch (_e) {}
      _wakeLock = null;
    }
  }

  function initBatteryMonitor() {
    if (!navigator.getBattery) return;
    navigator.getBattery().then(bat => {
      const sync = () => {
        ST.batteryPct = Math.round((bat.level || 0) * 100);
        ST.batteryCharging = !!bat.charging;
        const b1 = $('sa-bat-badge');
        const b2 = $('sa-fb-bat');
        const low = ST.batteryPct !== null && ST.batteryPct <= 20 && !ST.batteryCharging;
        if (b1) { b1.style.display = low ? 'inline-flex' : 'none'; b1.textContent = `🪫 ব্যাটারি ${ST.batteryPct}%`; }
        if (b2) { b2.style.display = low ? 'inline-flex' : 'none'; b2.textContent = `🪫 ${ST.batteryPct}%`; }
      };
      sync();
      bat.addEventListener('levelchange', sync);
      bat.addEventListener('chargingchange', sync);
    }).catch(() => {});
  }

  function saveDsp() {
    lsSet('sa_v2_dsp', JSON.stringify(ST.dsp));
    lsSet('sa_v2_dsp_preset', ST.dspPreset || 'custom');
  }

  function applyDspParams() {
    if (!_ac || !_voiceIn) return;
    const d = ST.dsp || PA_PRESETS.field;
    const t = _ac.currentTime;
    try {
      if (_hpFilter) _hpFilter.frequency.setTargetAtTime(ST.eqOn ? Number(d.hp || 110) : 30, t, 0.02);
      if (_bassFilter) _bassFilter.gain.setTargetAtTime(ST.eqOn ? Number(d.bass || 0) : 0, t, 0.02);
      if (_eqFilter) _eqFilter.gain.setTargetAtTime(ST.eqOn ? Number(d.mid || 0) : 0, t, 0.02);
      if (_trebleFilter) _trebleFilter.gain.setTargetAtTime(ST.eqOn ? Number(d.treble || 0) : 0, t, 0.02);
      if (_compNode) {
        const mode = ST.eqOn ? (d.comp || 'med') : 'off';
        const cfg = mode === 'strong' ? { th: -22, kn: 12, r: 7.5 }
          : mode === 'med' ? { th: -16, kn: 18, r: 4.5 }
          : mode === 'soft' ? { th: -11, kn: 24, r: 2.4 }
          : { th: 0, kn: 0, r: 1 };
        _compNode.threshold.setTargetAtTime(cfg.th, t, 0.02);
        _compNode.knee.setTargetAtTime(cfg.kn, t, 0.02);
        _compNode.ratio.setTargetAtTime(cfg.r, t, 0.02);
      }
      if (_delayNode) _delayNode.delayTime.setTargetAtTime(Math.max(0.05, Math.min(0.45, (Number(d.echoDelay) || 145) / 1000)), t, 0.03);
      if (_fbGain) _fbGain.gain.setTargetAtTime(ST.echoOn ? Math.max(0.02, Math.min(0.62, Number(d.echoFb) || 0.25)) : 0, t, 0.02);
      if (_wetGain) _wetGain.gain.setTargetAtTime(ST.echoOn ? Math.max(0, Math.min(0.85, Number(d.echoMix) || 0)) : 0, t, 0.02);
      if (_voiceMaster) _voiceMaster.gain.setTargetAtTime(Math.max(0.4, Math.min(2.0, Number(d.gain) || 1.15)), t, 0.02);
    } catch (_e) {}
  }

  function ensureVoiceBus() {
    const ctx = getAC();
    if (!ctx) return null;
    if (_voiceIn) { applyDspParams(); return _voiceIn; }

    // ১. ইনপুট -> হাই-পাস (রাম্বল কাট) -> ৩-ব্যান্ড ইকুয়ালাইজার (Bass / Mid Clarity / Treble) -> ডায়নামিক কম্প্রেসার
    _voiceIn = ctx.createGain();
    _voiceIn.gain.value = 1.0;

    _hpFilter = ctx.createBiquadFilter();
    _hpFilter.type = 'highpass';

    _bassFilter = ctx.createBiquadFilter();
    _bassFilter.type = 'lowshelf';
    _bassFilter.frequency.value = 180;

    _eqFilter = ctx.createBiquadFilter();
    _eqFilter.type = 'peaking';
    _eqFilter.frequency.value = 2500;
    _eqFilter.Q.value = 1.1;

    _trebleFilter = ctx.createBiquadFilter();
    _trebleFilter.type = 'highshelf';
    _trebleFilter.frequency.value = 6000;

    _compNode = ctx.createDynamicsCompressor();
    _compNode.attack.value = 0.008;
    _compNode.release.value = 0.18;

    _voiceMaster = ctx.createGain();
    _voiceMaster.connect(ctx.destination);

    // ২. কাস্টম স্টেডিয়াম ইকো (ডিলে + ফিডব্যাক + ওয়েট মিক্স)
    _delayNode = ctx.createDelay(1.0);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2500;
    _fbGain = ctx.createGain();
    _wetGain = ctx.createGain();

    _voiceIn.connect(_hpFilter);
    _hpFilter.connect(_bassFilter);
    _bassFilter.connect(_eqFilter);
    _eqFilter.connect(_trebleFilter);
    _trebleFilter.connect(_compNode);
    _compNode.connect(_voiceMaster);

    _compNode.connect(_delayNode);
    _delayNode.connect(lp);
    lp.connect(_wetGain);
    _wetGain.connect(_voiceMaster);
    lp.connect(_fbGain);
    _fbGain.connect(_delayNode);

    applyDspParams();
    return _voiceIn;
  }

  function setDuck(isDucked) {
    _ducked = !!isDucked;
    const duckVal = Math.max(0.08, Math.min(0.6, Number((ST.dsp && ST.dsp.duckDepth) || 0.20)));
    const mult = _ducked ? duckVal : 1.0;
    const target = Math.max(0.01, ST.bgmVol * mult);
    if (_bgmMaster && _ac) {
      try { _bgmMaster.gain.setTargetAtTime(target, _ac.currentTime, _ducked ? 0.12 : 0.42); } catch (_e) {}
    }
    if (_bgmAudioEl) {
      _bgmAudioEl.volume = Math.max(0.02, Math.min(1, target));
    }
  }

  /* ---------- ৩ক. MP3/MP4 অডিও ভল্ট (সানাই, বেল, ফ্যানফেয়ার, মার্চ ড্রাম ও কাস্টম ক্লিপ) ---------- */
  const _vaultUrlMap = new Map();
  let _activeVaultEl = null;
  let _activeVaultDone = null;
  let _marchMp3El = null;

  function saveVaultSlots() { lsSet('sa_v2_vault_slots', JSON.stringify(ST.vaultSlots || {})); }
  function saveCustomClips() { lsSet('sa_v2_custom_clips', JSON.stringify(ST.customClips || [])); }

  function createMediaEl(url, mime) {
    const isVid = String(mime || '').toLowerCase().startsWith('video/') || /\.mp4($|\?)/i.test(String(url || ''));
    const el = isVid ? document.createElement('video') : new Audio();
    if (isVid) { el.playsInline = true; el.style.display = 'none'; }
    el.preload = 'auto';
    el.src = url;
    return el;
  }

  async function hydrateVaultUrl(idbKey, fallbackMime) {
    if (_vaultUrlMap.has(idbKey)) return _vaultUrlMap.get(idbKey);
    if (!SA.IDB || !SA.IDB.get) return null;
    try {
      const rec = await SA.IDB.get('kv', idbKey);
      if (rec && (rec.blob || rec.buf)) {
        const mime = rec.type || fallbackMime || 'audio/mpeg';
        const blobObj = rec.blob instanceof Blob ? rec.blob : new Blob([rec.buf], { type: mime });
        const url = URL.createObjectURL(blobObj);
        const out = { url, mime, name: rec.name || '' };
        _vaultUrlMap.set(idbKey, out);
        return out;
      }
    } catch (_e) {}
    return null;
  }

  function stopVaultClip() {
    if (_activeVaultEl) {
      try { _activeVaultEl.pause(); _activeVaultEl.currentTime = 0; } catch (_e) {}
      _activeVaultEl = null;
    }
    if (_activeVaultDone) {
      const fn = _activeVaultDone;
      _activeVaultDone = null;
      fn();
    }
    ST.playingVaultKey = '';
  }

  function playVaultMedia(idbKey, vol, maxMs, playKey) {
    return new Promise(async resolve => {
      const meta = await hydrateVaultUrl(idbKey, '');
      if (!meta || !meta.url) return resolve(false);
      stopVaultClip();
      const el = createMediaEl(meta.url, meta.mime);
      el.volume = Math.max(0.05, Math.min(1, Number(vol) || 0.8));
      _activeVaultEl = el;
      ST.playingVaultKey = playKey || idbKey;
      let settled = false;
      let timer = null;
      const done = ok => {
        if (settled) return;
        settled = true;
        if (timer) { clearTimeout(timer); timer = null; }
        if (_activeVaultEl === el) _activeVaultEl = null;
        if (_activeVaultDone === done) _activeVaultDone = null;
        if (ST.playingVaultKey === (playKey || idbKey)) ST.playingVaultKey = '';
        try { el.pause(); } catch (_e) {}
        resolve(ok);
        if (SA.Shell && SA.Shell.render && !ST.speaking) SA.Shell.render();
      };
      _activeVaultDone = () => done(true);
      el.onended = () => done(true);
      el.onerror = () => done(false);
      if (maxMs > 0) timer = setTimeout(() => done(true), maxMs);
      el.play().then(() => {
        if (SA.Shell && SA.Shell.render && !ST.speaking) SA.Shell.render();
      }).catch(() => done(false));
    });
  }

  function playSynthSanai(vol) {
    const ctx = getAC();
    if (!ctx) return Promise.resolve();
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(Math.max(0.05, Math.min(0.65, (Number(vol) || 0.72) * 0.24)), now);
    master.connect(ctx.destination);
    const notes = [
      [523.25, 0.00, 0.42], [587.33, 0.40, 0.36], [659.25, 0.74, 0.48],
      [783.99, 1.20, 0.56], [880.00, 1.74, 0.44], [783.99, 2.16, 0.72],
      [659.25, 2.84, 0.52], [523.25, 3.34, 0.85]
    ];
    notes.forEach(([freq, dt, dur]) => {
      const o = ctx.createOscillator();
      const vib = ctx.createOscillator();
      const vibG = ctx.createGain();
      const bp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(freq, now + dt);
      vib.frequency.setValueAtTime(5.6, now + dt);
      vibG.gain.setValueAtTime(freq * 0.011, now + dt);
      vib.connect(vibG); vibG.connect(o.frequency);
      bp.type = 'bandpass'; bp.frequency.setValueAtTime(freq * 1.9, now + dt); bp.Q.value = 1.8;
      g.gain.setValueAtTime(0.001, now + dt);
      g.gain.linearRampToValueAtTime(0.55, now + dt + 0.08);
      g.gain.setValueAtTime(0.45, now + dt + Math.max(0.12, dur - 0.14));
      g.gain.exponentialRampToValueAtTime(0.0008, now + dt + dur);
      o.connect(bp); bp.connect(g); g.connect(master);
      o.start(now + dt); vib.start(now + dt);
      o.stop(now + dt + dur + 0.03); vib.stop(now + dt + dur + 0.03);
    });
    return new Promise(r => setTimeout(r, 4250));
  }

  async function playSanaiAudio(forceFull) {
    const slot = ST.vaultSlots && ST.vaultSlots.sanai;
    if (slot && slot.enabled && (slot.hasIdb || slot.name)) {
      const ok = await playVaultMedia('vault_slot_sanai', slot.vol, forceFull ? 0 : 9500, 'slot_sanai');
      if (ok) return;
    }
    return playSynthSanai(slot ? slot.vol : 0.72);
  }

  /* ---------- ৩খ. ৩-ইন-১ ডাইরেক্ট ফোন মাইক ইঞ্জিন (বলে দিলেই AI / ওয়াকি-টকি / সরাসরি লাইভ PA) ---------- */
  let _speechRec = null, _speechAutoTimer = null;
  let _mediaRec = null, _mediaStream = null, _mediaChunks = [];
  let _liveMicStream = null, _liveMicSrc = null, _liveMicGain = null, _liveMicHp = null, _liveMicMid = null, _liveMicComp = null;
  let _micAnalyser = null, _micMeterSrc = null, _micMeterRaf = 0, _micMeterData = null;

  function stopMicMeter() {
    if (_micMeterRaf) { cancelAnimationFrame(_micMeterRaf); _micMeterRaf = 0; }
    if (_micMeterSrc) { try { _micMeterSrc.disconnect(); } catch (_e) {} _micMeterSrc = null; }
    if (_micAnalyser) { try { _micAnalyser.disconnect(); } catch (_e) {} _micAnalyser = null; }
    _micMeterData = null;
    const fill = $('sa-mic-vu-fill');
    const lbl = $('sa-mic-vu-lbl');
    if (fill) { fill.style.width = '0%'; fill.style.background = '#22c55e'; }
    if (lbl) lbl.textContent = 'প্রস্তুত';
  }

  function startMicMeter(ctx, sourceNode) {
    stopMicMeter();
    if (!ctx || !sourceNode) return;
    try {
      const an = ctx.createAnalyser();
      an.fftSize = 256;
      an.smoothingTimeConstant = 0.65;
      sourceNode.connect(an);
      _micAnalyser = an;
      _micMeterData = new Uint8Array(an.fftSize);

      const tick = () => {
        if (!_micAnalyser || !ST.micActive) { _micMeterRaf = 0; return; }
        _micAnalyser.getByteTimeDomainData(_micMeterData);
        let sumSq = 0;
        let peak = 0;
        for (let i = 0; i < _micMeterData.length; i++) {
          const v = (_micMeterData[i] - 128) / 128;
          const av = Math.abs(v);
          if (av > peak) peak = av;
          sumSq += v * v;
        }
        const rms = Math.sqrt(sumSq / _micMeterData.length);
        const pct = Math.min(100, Math.round(Math.max(rms * 280, peak * 120)));
        const fill = $('sa-mic-vu-fill');
        const lbl = $('sa-mic-vu-lbl');
        if (fill) {
          fill.style.width = pct + '%';
          fill.style.background = pct > 84 ? '#ef4444' : pct > 58 ? '#f59e0b' : '#22c55e';
        }
        if (lbl) {
          lbl.textContent = pct > 84 ? `🔴 বেশি জোরে (${pct}%)` : pct > 10 ? `🟢 কথা ঢুকছে (${pct}%)` : '⚪ শান্ত — কথা বলুন';
        }
        const acBtn = $('sa-mic-ac-warn');
        if (acBtn && _ac) {
          acBtn.style.display = _ac.state === 'running' ? 'none' : 'inline-flex';
        }
        _micMeterRaf = requestAnimationFrame(tick);
      };
      _micMeterRaf = requestAnimationFrame(tick);
    } catch (_e) {}
  }

  function isMicSecureContext() {
    try {
      if (global.location && (global.location.protocol === 'file:' || global.location.protocol === 'content:')) return false;
      if (typeof global.isSecureContext === 'boolean') return global.isSecureContext;
      return true;
    } catch (_e) { return true; }
  }

  function closeDirectMicModal() {
    ST.micModalOpen = false;
    stopDirectMic(true);
    const ov = $('sa-direct-mic-ov');
    if (ov) ov.remove();
    if (SA.Shell && SA.Shell.render) SA.Shell.render();
  }

  function renderDirectMicModalInner() {
    const isAi = ST.micMode === 'ai_voice';
    const isWalkie = ST.micMode === 'walkie';
    const isPa = ST.micMode === 'live_pa';
    const insecure = !isMicSecureContext();
    const hasSR = !!(global.SpeechRecognition || global.webkitSpeechRecognition);
    const statusTxt = ST.micActive
      ? (isWalkie ? '⏺️ রেকর্ড হচ্ছে... কথা বলা শেষ হলে নিচে «থামান ও বাজান» চাপুন'
        : isPa ? '🔴 লাইভ PA মাইক চালু আছে — সরাসরি স্পিকারে যাচ্ছে'
        : '🔴 শুনছি... ফোনের কাছে স্পষ্ট বাংলায় বলুন')
      : (ST.speaking ? '🔊 AI কণ্ঠে ঘোষণা চলছে...' : '🎙️ প্রস্তুত — কথা বলুন বা নিচের বক্সে লিখুন');

    const defaultTip = insecure
      ? '⚠️ লোকাল HTML ফাইলে ব্রাউজার সরাসরি মাইক বন্ধ রাখে (লাইভ https:// লিঙ্কে অটো কাজ করবে)। এখনই কাজ করতে নিচের বক্সে ট্যাপ করে ফোনের কিবোর্ডের 🎙️ (ভয়েস টাইপিং) দিয়ে বলুন বা লিখুন, তারপর «🔊 AI কণ্ঠে ঘোষণা» চাপুন।'
      : (!hasSR && isAi)
        ? 'ℹ️ এই ব্রাউজারে অটো ভয়েস-টু-টেক্সট নেই — নিচের বক্সে কিবোর্ডের 🎙️ ভয়েস টাইপিং দিয়ে বলুন অথবা «⏺️ ওয়াকি-টকি» মোড ব্যবহার করুন।'
        : '';
    const noticeTxt = ST.micNotice || defaultTip;

    return `
      <div style="background:var(--cd-solid);color:var(--tx);border:2px solid var(--acc);border-radius:18px;padding:15px 16px;max-width:560px;width:100%;max-height:92vh;overflow-y:auto;box-shadow:0 20px 50px rgba(0,0,0,0.52)">
        <div class="row-between" style="margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid var(--bd)">
          <div>
            <b style="font-size:16px;color:var(--h)">🎙️ সরাসরি কথা বলে / লিখে AI ঘোষণা</b>
            <div id="sa-direct-mic-status" style="font-size:12.5px;font-weight:700;color:${ST.micActive ? 'var(--err)' : 'var(--ok)'};margin-top:2px">${SA.esc(statusTxt)}</div>
          </div>
          <button type="button" class="b s d" onclick="SA.LiveTTS.closeDirectMicModal()">✕ বন্ধ</button>
        </div>

        <!-- ৩টি মোড সুইচ -->
        <div class="row-gap" style="margin-bottom:9px">
          <button type="button" class="b s${isAi ? ' on' : ''}" onclick="SA.LiveTTS.setMicMode('ai_voice')">🗣️ বলে/লিখে AI ঘোষণা</button>
          <button type="button" class="b s${isWalkie ? ' on' : ''}" onclick="SA.LiveTTS.setMicMode('walkie')">⏺️ ওয়াকি-টকি (অফলাইন)</button>
          <button type="button" class="b s${isPa ? ' on' : ''}" onclick="SA.LiveTTS.setMicMode('live_pa')">🎙️ সরাসরি লাইভ PA</button>
        </div>

        ${noticeTxt ? `<div class="alert-box" style="font-size:12.5px;margin:0 0 9px;padding:8px 10px">${SA.esc(noticeTxt)}</div>` : ''}

        ${isAi ? `
          <!-- বড় লাইভ এডিটেবল বক্স (যা বলবেন সাথে সাথে এখানে দেখাবে; চাইলে কিবোর্ড 🎙️ দিয়েও বলতে পারবেন) -->
          <label class="mu" style="font-weight:800;color:var(--h)">✍️ আপনার কথা এখানে সাথে সাথে লেখা হবে (চাইলে সরাসরি লিখুন বা কিবোর্ডের 🎙️ দিয়ে বলুন):</label>
          <textarea id="sa-direct-mic-box" rows="4" style="font-size:16px;line-height:1.5;border:2px solid ${ST.micActive ? '#e11d48' : 'var(--pri)'};margin-top:4px" placeholder="এখানে বাংলায় বলুন অথবা লিখুন... যেমন: দাসপুর প্রাথমিক বিদ্যালয়ের শিক্ষক মহাশয়কে কলিং কাউন্টারে আসার অনুরোধ করছি।" oninput="SA.LiveTTS.onDirectMicInput(this.value)">${SA.esc(ST.micPendingText || ST.micTranscript || '')}</textarea>

          <div class="row-gap" style="margin:4px 0 8px">
            <button type="button" class="b s" style="min-height:28px;padding:2px 8px;font-size:12px" onclick="SA.LiveTTS.insertDirectMicTag('[বেল]')">+🔔 বেল</button>
            <button type="button" class="b s" style="min-height:28px;padding:2px 8px;font-size:12px" onclick="SA.LiveTTS.insertDirectMicTag('[পুরুষ]')">+👨 পুরুষ</button>
            <button type="button" class="b s" style="min-height:28px;padding:2px 8px;font-size:12px" onclick="SA.LiveTTS.insertDirectMicTag('[মহিলা]')">+👩 মহিলা</button>
            <button type="button" class="b s" style="min-height:28px;padding:2px 8px;font-size:12px" onclick="SA.LiveTTS.insertDirectMicTag('[তালি]')">+👏 তালি</button>
            <button type="button" class="b s" style="min-height:28px;padding:2px 8px;font-size:12px" onclick="SA.LiveTTS.insertDirectMicTag('[সানাই]')">+🎺 সানাই</button>
          </div>

          <div class="row-gap" style="margin-bottom:10px;font-size:12.5px">
            <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;font-weight:700">
              <input type="checkbox" style="width:15px;height:15px;min-height:15px;margin:0;accent-color:var(--pri)"${ST.micAutoSpeak ? ' checked' : ''} onchange="SA.LiveTTS.setMicAutoSpeak(this.checked)"> কথা শেষ হলেই অটো AI ঘোষণা হবে
            </label>
            <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;font-weight:700">
              <input type="checkbox" style="width:15px;height:15px;min-height:15px;margin:0;accent-color:var(--pri)"${ST.micAutoBell ? ' checked' : ''} onchange="SA.LiveTTS.setMicAutoBell(this.checked)"> শুরুতে 🔔 বেল বাজবে
            </label>
          </div>

          <div class="row-gap" style="justify-content:space-between">
            <div class="row-gap">
              <button type="button" class="b${ST.micActive ? ' d' : ''}" onclick="SA.LiveTTS.toggleDirectMic()">${ST.micActive ? '⏹ শোনা থামান' : '🎙️ ভয়েস চালু করুন'}</button>
              <button type="button" class="b p" onclick="SA.LiveTTS.speakDirectMicBox(false)">🔊 AI কণ্ঠে ঘোষণা করুন</button>
            </div>
            <div class="row-gap">
              <button type="button" class="b s" onclick="SA.LiveTTS.speakDirectMicBox(true)">➕ কিউ</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.clearDirectMicBox()">🗑 পরিষ্কার</button>
            </div>
          </div>
        ` : isWalkie ? `
          <!-- ওয়াকি-টকি অফলাইন ভয়েস ব্রডকাস্ট + লাইভ ভয়েস মিটার -->
          <div style="padding:12px;border-radius:12px;background:var(--pale);border:1.5px solid ${ST.micActive ? '#e11d48' : 'var(--bd)'};text-align:center;margin-bottom:10px">
            <div style="font-size:14px;font-weight:800;color:var(--h);margin-bottom:6px">${ST.micActive ? '🔴 রেকর্ড হচ্ছে — আপনার কথা স্পষ্টভাবে বলুন!' : '⏺️ অফলাইন ওয়াকি-টকি (ফিডব্যাক-মুক্ত)'}</div>
            <div class="mu" style="font-size:12.5px;margin-bottom:8px">রেকর্ড করার সময় স্পিকার চুপ থাকবে। «থামান ও বাজান» চাপলেই বেল ও PA ক্লিয়ারিটি EQ-সহ আপনার নিজের কণ্ঠ স্পিকারে বাজবে।</div>
            ${ST.micActive ? `
              <div style="margin:6px auto 10px;max-width:340px;text-align:left">
                <div class="row-between" style="font-size:11.5px;font-weight:700;margin-bottom:3px">
                  <span>📊 লাইভ ভয়েস মিটার</span>
                  <span id="sa-mic-vu-lbl">⚪ শান্ত — কথা বলুন</span>
                </div>
                <div style="height:10px;border-radius:999px;background:rgba(148,163,184,0.28);overflow:hidden;border:1px solid var(--bd)">
                  <div id="sa-mic-vu-fill" style="height:100%;width:0%;background:#22c55e;transition:width 60ms linear"></div>
                </div>
              </div>` : ''}
            <button type="button" class="b ${ST.micActive ? 'd' : 'p'}" style="min-height:46px;padding:10px 20px;font-size:15px" onclick="SA.LiveTTS.toggleDirectMic()">
              ${ST.micActive ? '⏹ থামান ও এখনই স্পিকারে বাজান' : '⏺️ রেকর্ড শুরু করুন'}
            </button>
          </div>
          <div class="row-between">
            <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;font-weight:700;font-size:12.5px">
              <input type="checkbox" style="width:15px;height:15px;min-height:15px;margin:0;accent-color:var(--pri)"${ST.micAutoBell ? ' checked' : ''} onchange="SA.LiveTTS.setMicAutoBell(this.checked)"> বাজানোর আগে 🔔 বেল বাজবে
            </label>
            <div class="row-gap">
              ${ST.micLastRecUrl ? `<button type="button" class="b s p" onclick="SA.LiveTTS.replayWalkie()">🔁 আরেকবার বাজান</button><button type="button" class="b s" onclick="SA.LiveTTS.saveWalkieToVault()">💾 ভল্টে সেভ</button>` : ''}
            </div>
          </div>
        ` : `
          <!-- সরাসরি লাইভ PA মাইক (অ্যান্ড্রয়েড স্পিকার রাউটিং ফিক্স + AudioContext আনলক + লাইভ ভয়েস মিটার) -->
          <div style="padding:10px;border-radius:11px;background:var(--cd-solid);border:1px solid var(--bd);margin-bottom:8px">
            <div class="row-between" style="gap:6px;margin-bottom:5px">
              <span style="font-size:12.5px;font-weight:800;color:var(--h)">🔈 অ্যান্ড্রয়েড অডিও রাউটিং মোড:</span>
              <span class="badge ${(_ac && _ac.state === 'running') ? 'ok' : 'warn'}" style="font-size:11px">${(_ac && _ac.state === 'running') ? '🔊 অডিও ইঞ্জিন সচল' : '⏸ চালু করতে নিচে চাপুন'}</span>
            </div>
            <div class="row-gap">
              <button type="button" class="b s${ST.micPaRoute !== 'handheld' ? ' on' : ''}" onclick="SA.LiveTTS.setMicPaRoute('speaker')" title="ইকো-ক্যানসেলেশন বন্ধ — অ্যান্ড্রয়েডে বড় স্পিকার ও AUX কেবলে পুরো জোরালো আওয়াজ যাবে">🔊 লাউডস্পিকার / AUX (প্রস্তাবিত)</button>
              <button type="button" class="b s${ST.micPaRoute === 'handheld' ? ' on' : ''}" onclick="SA.LiveTTS.setMicPaRoute('handheld')" title="স্পিকার একদম কাছে থাকলে ফিডব্যাক কমানোর জন্য ইকো-কাট চালু">🛡️ ফিডব্যাক-কাট মোড</button>
            </div>
            <div class="mu" style="font-size:11.5px;margin-top:4px">
              ${ST.micPaRoute !== 'handheld'
                ? '✔ অ্যান্ড্রয়েডের মূল স্পিকার ও AUX কেবলে সরাসরি জোরালো আওয়াজ যাবে (ইয়ারপিসে আটকে যাবে না)।'
                : '🛡️ ইকো-ক্যানসেলেশন চালু — কিছু ফোনে এটি আওয়াজ উপরের ছোট ইয়ারপিসে পাঠাতে পারে, তখন «লাউডস্পিকার / AUX» বাছুন।'}
            </div>
          </div>

          <div style="padding:12px;border-radius:12px;background:var(--pale);border:1.5px solid ${ST.micActive ? '#e11d48' : 'var(--bd)'};text-align:center;margin-bottom:10px">
            <div style="font-size:14px;font-weight:800;color:var(--h);margin-bottom:5px">${ST.micActive ? '🔴 লাইভ PA মাইক চালু — কথা বলুন!' : '🎙️ সরাসরি লাইভ PA মাইক (১২০Hz ফিল্টার + লিমিটার)'}</div>
            <div class="mu" style="font-size:12px;margin-bottom:8px">বাতাসের গুমগুম শব্দ কাটা, ভয়েস ক্লিয়ারিটি EQ ও অটো BGM ডাকিং চালু থাকবে (স্টেডিয়াম ইকো ফিডব্যাক এড়াতে বাইপাস করা হয়েছে)।</div>

            <!-- লাইভ ভয়েস লেভেল মিটার -->
            <div style="margin:6px auto 10px;max-width:360px;text-align:left">
              <div class="row-between" style="font-size:11.5px;font-weight:700;margin-bottom:3px">
                <span>📊 লাইভ ভয়েস মিটার</span>
                <span id="sa-mic-vu-lbl">${ST.micActive ? '⚪ শান্ত — কথা বলুন' : 'মাইক বন্ধ'}</span>
              </div>
              <div style="height:11px;border-radius:999px;background:rgba(148,163,184,0.28);overflow:hidden;border:1px solid var(--bd)">
                <div id="sa-mic-vu-fill" style="height:100%;width:0%;background:#22c55e;transition:width 60ms linear"></div>
              </div>
            </div>

            <div class="row-gap" style="justify-content:center">
              <button type="button" class="b ${ST.micActive ? 'd' : 'p'}" style="min-height:46px;padding:10px 20px;font-size:15px" onclick="SA.LiveTTS.toggleDirectMic()">
                ${ST.micActive ? '⏹ লাইভ মাইক বন্ধ করুন' : '🎙️ লাইভ PA মাইক চালু করুন'}
              </button>
              <button type="button" id="sa-mic-ac-warn" class="b s p" style="display:${(ST.micActive && _ac && _ac.state !== 'running') ? 'inline-flex' : 'none'};background:linear-gradient(155deg,#ea580c,#c2410c);color:#fff" onclick="SA.LiveTTS.resumeLiveAudio()">🔊 অডিও আনলক করুন</button>
            </div>
          </div>

          <div class="row-gap">
            <span class="mu" style="font-weight:700">মাইক পাওয়ার (Gain): <b id="sa-val-micgain">${Math.round(ST.micGain * 100)}%</b></span>
            <input type="range" min="0.4" max="2.5" step="0.05" value="${ST.micGain}" style="flex:1;min-height:24px;padding:0;margin:0" oninput="SA.LiveTTS.setMicGain(this.value)">
          </div>
        `}
      </div>`;
  }

  function syncDirectMicModal() {
    if (!ST.micModalOpen) return;
    let ov = $('sa-direct-mic-ov');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'sa-direct-mic-ov';
      ov.style.cssText = 'position:fixed;inset:0;z-index:2400;background:rgba(15,23,42,0.72);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:14px';
      ov.onclick = e => { if (e.target === ov) closeDirectMicModal(); };
      document.body.appendChild(ov);
    }
    const prevBox = $('sa-direct-mic-box');
    const hadFocus = prevBox && document.activeElement === prevBox;
    ov.innerHTML = renderDirectMicModalInner();
    if (hadFocus && $('sa-direct-mic-box')) {
      const nb = $('sa-direct-mic-box');
      nb.focus();
      try { nb.setSelectionRange(nb.value.length, nb.value.length); } catch (_e) {}
    }
  }

  function openDirectMicModal(autoStart) {
    ST.micModalOpen = true;
    ST.micNotice = '';
    syncDirectMicModal();
    if (autoStart) {
      if (ST.micMode === 'ai_voice') {
        if (isMicSecureContext() && (global.SpeechRecognition || global.webkitSpeechRecognition)) {
          startAiVoiceMic();
        } else {
          const box = $('sa-direct-mic-box');
          if (box) setTimeout(() => box.focus(), 60);
        }
      } else if (ST.micMode === 'walkie' && isMicSecureContext()) {
        startWalkieMic();
      }
    } else {
      const box = $('sa-direct-mic-box');
      if (box) setTimeout(() => box.focus(), 60);
    }
  }

  function stopDirectMic(silent) {
    if (_speechAutoTimer) { clearTimeout(_speechAutoTimer); _speechAutoTimer = null; }
    if (_speechRec) {
      try { _speechRec.onend = null; _speechRec.stop(); } catch (_e) {}
      _speechRec = null;
    }
    if (_mediaRec && _mediaRec.state !== 'inactive') {
      try { _mediaRec.stop(); } catch (_e) {}
    }
    _mediaRec = null;
    if (_mediaStream) {
      try { _mediaStream.getTracks().forEach(t => t.stop()); } catch (_e) {}
      _mediaStream = null;
    }
    stopMicMeter();
    if (_liveMicSrc) { try { _liveMicSrc.disconnect(); } catch (_e) {} _liveMicSrc = null; }
    if (_liveMicHp) { try { _liveMicHp.disconnect(); } catch (_e) {} _liveMicHp = null; }
    if (_liveMicMid) { try { _liveMicMid.disconnect(); } catch (_e) {} _liveMicMid = null; }
    if (_liveMicComp) { try { _liveMicComp.disconnect(); } catch (_e) {} _liveMicComp = null; }
    if (_liveMicGain) { try { _liveMicGain.disconnect(); } catch (_e) {} _liveMicGain = null; }
    if (_liveMicStream) {
      try { _liveMicStream.getTracks().forEach(t => t.stop()); } catch (_e) {}
      _liveMicStream = null;
    }
    ST.micActive = false;
    setDuck(false);
    releaseWakeLock();
    syncDirectMicModal();
    if (!silent) { setStatus('প্রস্তুত'); SA.Shell.render(); }
  }

  function startAiVoiceMic() {
    ST.micModalOpen = true;
    ST.micNotice = '';
    if (!isMicSecureContext()) {
      ST.micNotice = '⚠️ আপনি লোকাল HTML ফাইল (file://) খুলেছেন—নিরাপত্তার কারণে ব্রাউজার সরাসরি মাইক ব্লক করে। নিচের বক্সে ট্যাপ করে ফোনের কিবোর্ডের 🎙️ (ভয়েস টাইপিং) দিয়ে বাংলায় বলুন বা লিখুন, তারপর «🔊 AI কণ্ঠে ঘোষণা করুন» চাপুন! (লাইভ https:// লিঙ্কে অটো মাইক কাজ করবে।)';
      syncDirectMicModal();
      const box = $('sa-direct-mic-box');
      if (box) setTimeout(() => box.focus(), 60);
      return;
    }
    const SR = global.SpeechRecognition || global.webkitSpeechRecognition;
    if (!SR) {
      ST.micNotice = 'ℹ️ এই ব্রাউজারে সরাসরি বাংলা ভয়েস-টু-টেক্সট সমর্থিত নয়। নিচের বক্সে ফোনের কিবোর্ডের 🎙️ ভয়েস টাইপিং ব্যবহার করে বলুন, অথবা ওপরে «⏺️ ওয়াকি-টকি» মোড বেছে নিন।';
      syncDirectMicModal();
      const box = $('sa-direct-mic-box');
      if (box) setTimeout(() => box.focus(), 60);
      return;
    }
    stopDirectMic(true);
    stopVoice(true, true);
    const rec = new SR();
    rec.lang = 'bn-IN';
    rec.continuous = true;
    rec.interimResults = true;
    _speechRec = rec;
    ST.micActive = true;
    ST.micTranscript = '';
    requestWakeLock();
    setDuck(true);
    setStatus('🔴 শুনছি... বাংলায় বলুন');
    syncDirectMicModal();
    SA.Shell.render();

    let finalAcc = '';
    const updateBoxLive = txt => {
      ST.micTranscript = txt;
      ST.micPendingText = txt;
      const box = $('sa-direct-mic-box');
      if (box) box.value = txt;
      const el = $('sa-mic-live-txt');
      if (el) el.textContent = txt || 'শুনছি...';
    };

    const scheduleAuto = () => {
      if (_speechAutoTimer) clearTimeout(_speechAutoTimer);
      if (!ST.micAutoSpeak) return;
      _speechAutoTimer = setTimeout(() => {
        const box = $('sa-direct-mic-box');
        const spoken = ((box && box.value) || finalAcc || ST.micTranscript || '').trim();
        stopDirectMic(true);
        if (spoken) {
          const script = (ST.micAutoBell && !spoken.startsWith('[বেল]') ? '[বেল] ' : '') + spoken;
          ST.quickDraft = script;
          ST.micPendingText = spoken;
          SA.toast('🔊 আপনার কথা অটো-ঘোষণা হচ্ছে...');
          speakText(script, { title: 'ডাইরেক্ট ভয়েস ঘোষণা' });
          syncDirectMicModal();
        } else {
          setStatus('কোনো কথা শোনা যায়নি');
          syncDirectMicModal();
          SA.Shell.render();
        }
      }, 1500);
    };

    rec.onresult = e => {
      let interim = '';
      finalAcc = '';
      for (let i = 0; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalAcc += e.results[i][0].transcript + ' ';
        else interim += e.results[i][0].transcript;
      }
      const combined = (finalAcc + interim).trim();
      updateBoxLive(combined);
      if (combined) scheduleAuto();
    };
    rec.onerror = err => {
      const code = err && err.error ? err.error : '';
      stopDirectMic(true);
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        ST.micNotice = '⚠️ মাইক্রোফোনের অনুমতি বন্ধ আছে। ব্রাউজার সেটিংস থেকে Microphone Allow করুন — অথবা এখনই নিচের বক্সে ফোনের কিবোর্ডের 🎙️ দিয়ে বলে «🔊 AI কণ্ঠে ঘোষণা করুন» চাপুন।';
      } else if (code === 'network') {
        ST.micNotice = '⚠️ ইন্টারনেট সংযোগ দুর্বল থাকায় ভয়েস-টু-টেক্সট হয়নি। নিচের বক্সে লিখুন অথবা অফলাইন «⏺️ ওয়াকি-টকি» মোড ব্যবহার করুন।';
      } else if (code === 'no-speech') {
        ST.micNotice = 'ℹ️ কোনো কথা শোনা যায়নি। আবার «🎙️ ভয়েস চালু করুন» চাপুন বা নিচের বক্সে সরাসরি বলুন/লিখুন।';
      } else {
        ST.micNotice = 'ℹ️ সরাসরি ব্রাউজার মাইক চালু হয়নি — নিচের বক্সে ফোনের কিবোর্ডের 🎙️ (ভয়েস টাইপিং) দিয়ে বলুন বা লিখুন, তারপর «🔊 AI কণ্ঠে ঘোষণা করুন» চাপুন।';
      }
      syncDirectMicModal();
      const box = $('sa-direct-mic-box');
      if (box) setTimeout(() => box.focus(), 60);
      SA.Shell.render();
    };
    rec.onend = () => {
      if (ST.micActive) {
        const box = $('sa-direct-mic-box');
        const spoken = ((box && box.value) || finalAcc || ST.micTranscript || '').trim();
        stopDirectMic(true);
        if (spoken && ST.micAutoSpeak) {
          const script = (ST.micAutoBell && !spoken.startsWith('[বেল]') ? '[বেল] ' : '') + spoken;
          ST.quickDraft = script;
          speakText(script, { title: 'ডাইরেক্ট ভয়েস ঘোষণা' });
        } else if (spoken) {
          ST.quickDraft = (ST.micAutoBell && !spoken.startsWith('[বেল]') ? '[বেল] ' : '') + spoken;
          SA.toast('কথা লেখা হয়েছে — «🔊 AI কণ্ঠে ঘোষণা করুন» চাপুন');
        }
        syncDirectMicModal();
        SA.Shell.render();
      }
    };
    try {
      rec.start();
    } catch (_e) {
      stopDirectMic(true);
      ST.micNotice = 'ℹ️ ব্রাউজার মাইক শুরু করা যায়নি — নিচের বক্সে কিবোর্ডের 🎙️ দিয়ে বলুন বা লিখুন, তারপর «🔊 AI কণ্ঠে ঘোষণা করুন» চাপুন।';
      syncDirectMicModal();
      SA.Shell.render();
    }
  }

  async function startWalkieMic() {
    ST.micModalOpen = true;
    ST.micNotice = '';
    if (!isMicSecureContext()) {
      ST.micNotice = '⚠️ লোকাল HTML ফাইলে (file://) ব্রাউজার মাইক্রোফোন রেকর্ডিং ব্লক করে। এটি আপনার লাইভ https:// ওয়েবসাইটে ১০০% কাজ করবে। এখন টেস্ট করতে «🗣️ বলে/লিখে AI ঘোষণা» মোডে নিচের বক্সে বলুন বা লিখুন।';
      syncDirectMicModal();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      ST.micNotice = 'এই ডিভাইসে মাইক্রোফোন রেকর্ডিং সমর্থিত নয়।';
      syncDirectMicModal();
      return;
    }
    stopDirectMic(true);
    stopVoice(true, true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      _mediaStream = stream;
      _mediaChunks = [];
      const mr = new MediaRecorder(stream);
      _mediaRec = mr;
      ST.micActive = true;
      requestWakeLock();
      setDuck(true);
      if (_bgmAudioEl) { try { _bgmAudioEl.volume = 0.01; } catch (_e) {} }
      if (_bgmMaster && _ac) { try { _bgmMaster.gain.setTargetAtTime(0.005, _ac.currentTime, 0.05); } catch (_e) {} }
      setStatus('⏺️ ওয়াকি-টকি রেকর্ড হচ্ছে — বলার পর থামান');
      syncDirectMicModal();
      SA.Shell.render();

      mr.ondataavailable = ev => { if (ev.data && ev.data.size > 0) _mediaChunks.push(ev.data); };
      mr.onstop = async () => {
        const mime = (mr.mimeType && mr.mimeType.split(';')[0]) || 'audio/webm';
        const blob = new Blob(_mediaChunks, { type: mime });
        if (_mediaStream) { try { _mediaStream.getTracks().forEach(t => t.stop()); } catch (_e) {} _mediaStream = null; }
        ST.micActive = false;
        if (!blob || blob.size < 300) {
          setDuck(false);
          syncDirectMicModal();
          SA.Shell.render();
          return;
        }
        try {
          ST.micLastRecBuf = await blob.arrayBuffer();
          ST.micLastRecMime = mime;
          if (ST.micLastRecUrl) { try { URL.revokeObjectURL(ST.micLastRecUrl); } catch (_e) {} }
          ST.micLastRecUrl = URL.createObjectURL(blob);
          syncDirectMicModal();
          await playWalkieBroadcast();
        } catch (_e) {
          setDuck(false);
          syncDirectMicModal();
          SA.Shell.render();
        }
      };
      mr.start();
      try {
        const wCtx = await ensureAudioUnlocked();
        if (wCtx && ST.micActive) {
          _micMeterSrc = wCtx.createMediaStreamSource(stream);
          startMicMeter(wCtx, _micMeterSrc);
        }
      } catch (_me) {}
    } catch (_e) {
      stopDirectMic(true);
      ST.micNotice = '⚠️ মাইক্রোফোনের অনুমতি পাওয়া যায়নি। ব্রাউজার অ্যাড্রেস বারে 🔒 আইকন থেকে Microphone Allow করুন।';
      syncDirectMicModal();
      SA.Shell.render();
    }
  }

  async function playWalkieBroadcast() {
    if (!ST.micLastRecUrl) return SA.toast('আগে ওয়াকি-টকি মোডে একটি ঘোষণা রেকর্ড করুন।');
    const runId = ++_activeRunId;
    ST.speaking = true;
    ST.nowPlayingTitle = 'ওয়াকি-টকি ভয়েস ঘোষণা';
    setDuck(true);
    setStatus('🔊 ওয়াকি-টকি ঘোষণা বাজছে...');
    syncDirectMicModal();
    SA.Shell.render();
    try {
      if (ST.micAutoBell) await playSfx('bell');
      if (runId !== _activeRunId) return;
      const blob = ST.micLastRecBuf ? new Blob([ST.micLastRecBuf], { type: ST.micLastRecMime || 'audio/webm' }) : null;
      if (blob) await playBlobThroughStudio(blob, runId);
      else {
        await new Promise(res => {
          const a = new Audio(ST.micLastRecUrl);
          _activeAudio = a;
          a.onended = res; a.onerror = res;
          a.play().catch(res);
        });
      }
    } finally {
      if (runId === _activeRunId) {
        ST.speaking = false;
        ST.nowPlayingTitle = '';
        setDuck(false);
        setStatus('প্রস্তুত ✔');
        releaseWakeLock();
        syncDirectMicModal();
        SA.Shell.render();
      }
    }
  }

  async function startLivePaMic() {
    ST.micModalOpen = true;
    ST.micNotice = '';
    if (!isMicSecureContext()) {
      ST.micNotice = '⚠️ লোকাল HTML ফাইলে (file://) ব্রাউজার লাইভ মাইক ব্লক করে। এটি http://localhost অথবা আপনার লাইভ https:// ওয়েবসাইটে ১০০% চালু হবে।';
      syncDirectMicModal();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      ST.micNotice = 'এই ডিভাইসে সরাসরি মাইক্রোফোন সমর্থিত নয়।';
      syncDirectMicModal();
      return;
    }
    stopDirectMic(true);
    stopVoice(true, true);
    try {
      // ১. ইউজার ট্যাপের সাথে সাথেই AudioContext আনলক করা (Android/iOS ফিক্স)
      const ctx = await ensureAudioUnlocked();
      if (!ctx) throw new Error('Web Audio API চালু করা যায়নি।');

      // ২. অ্যান্ড্রয়েড স্পিকার রাউটিং ফিক্স:
      // 'speaker' মোডে echoCancellation:false রাখলে Android ফোন-কল ইয়ারপিসে না পাঠিয়ে মূল লাউডস্পিকার / AUX কেবলে জোরালো আওয়াজ পাঠায়
      const isHandheld = ST.micPaRoute === 'handheld';
      const audioConstraints = isHandheld
        ? { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }
        : { echoCancellation: false, noiseSuppression: true, autoGainControl: false, channelCount: 1 };

      const stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints });

      // ৩. পারমিশন পপআপ বন্ধ হওয়ার পর অনেক ফোনে AudioContext আবার suspended হয়ে যায় — তাই পুনরায় resume নিশ্চিত করা
      if (ctx.state === 'suspended') {
        try { await ctx.resume(); } catch (_re) {}
      }

      _liveMicStream = stream;
      _liveMicSrc = ctx.createMediaStreamSource(stream);

      // ৪. ডেডিকেটেড লো-ল্যাটেন্সি PA চেইন (১২০Hz হাই-পাস + ভোকাল ক্লিয়ারিটি + লিমিটার + গেইন) — স্টেডিয়াম ইকো বাইপাস যাতে চিঁ-চিঁ ফিডব্যাক না হয়
      _liveMicHp = ctx.createBiquadFilter();
      _liveMicHp.type = 'highpass';
      _liveMicHp.frequency.value = 120;

      _liveMicMid = ctx.createBiquadFilter();
      _liveMicMid.type = 'peaking';
      _liveMicMid.frequency.value = 2400;
      _liveMicMid.Q.value = 1.0;
      _liveMicMid.gain.value = 2.8;

      _liveMicComp = ctx.createDynamicsCompressor();
      _liveMicComp.threshold.value = -14;
      _liveMicComp.knee.value = 12;
      _liveMicComp.ratio.value = 8;
      _liveMicComp.attack.value = 0.004;
      _liveMicComp.release.value = 0.14;

      _liveMicGain = ctx.createGain();
      _liveMicGain.gain.value = Math.max(0.4, Math.min(2.5, Number(ST.micGain) || 1.35));

      _liveMicSrc.connect(_liveMicHp);
      _liveMicHp.connect(_liveMicMid);
      _liveMicMid.connect(_liveMicComp);
      _liveMicComp.connect(_liveMicGain);
      _liveMicGain.connect(ctx.destination);

      ST.micActive = true;
      requestWakeLock();
      setDuck(true);
      setStatus(isHandheld ? '🎙️ লাইভ PA চালু (ইকো-কাট)' : '🎙️ লাইভ PA চালু (স্পিকার/AUX)');
      SA.toast(isHandheld ? '🎙️ লাইভ PA মাইক চালু (ফিডব্যাক-কাট মোড)' : '🎙️ লাইভ PA মাইক চালু (লাউডস্পিকার / AUX মোড) ✔');
      syncDirectMicModal();
      startMicMeter(ctx, _liveMicGain);
      SA.Shell.render();
    } catch (err) {
      stopDirectMic(true);
      const name = err && err.name ? err.name : '';
      ST.micNotice = (name === 'NotAllowedError' || name === 'PermissionDeniedError')
        ? '⚠️ মাইক্রোফোন অনুমতি বন্ধ আছে। ব্রাউজার অ্যাড্রেস বারের 🔒 আইকন থেকে Microphone Allow করুন।'
        : (name === 'NotFoundError')
          ? '⚠️ এই ডিভাইসে কোনো মাইক্রোফোন পাওয়া যায়নি।'
          : '⚠️ মাইক্রোফোন চালু করা যায়নি: ' + (err && err.message ? err.message : 'আবার চেষ্টা করুন');
      syncDirectMicModal();
      SA.Shell.render();
    }
  }

  function toggleDirectMic() {
    if (ST.micActive) {
      if (ST.micMode === 'walkie' && _mediaRec && _mediaRec.state === 'recording') {
        _mediaRec.stop();
        return;
      }
      if (ST.micMode === 'ai_voice') {
        const box = $('sa-direct-mic-box');
        const spoken = ((box && box.value) || ST.micTranscript || ST.micPendingText || '').trim();
        stopDirectMic(true);
        if (spoken && ST.micAutoSpeak) {
          const script = (ST.micAutoBell && !spoken.startsWith('[বেল]') ? '[বেল] ' : '') + spoken;
          ST.quickDraft = script;
          speakText(script, { title: 'ডাইরেক্ট ভয়েস ঘোষণা' });
        }
        syncDirectMicModal();
        SA.Shell.render();
        return;
      }
      stopDirectMic(false);
      return;
    }
    if (!ST.micModalOpen) {
      openDirectMicModal(true);
      return;
    }
    if (ST.micMode === 'walkie') startWalkieMic();
    else if (ST.micMode === 'live_pa') startLivePaMic();
    else startAiVoiceMic();
  }

  /* ---------- ৩গ. ১-ট্যাপ স্মুথ ফেড-আউট মিউট (০.৪ সেকেন্ড) ও প্রজেক্টর ডুয়াল-স্লাইড সিঙ্ক ---------- */
  function smoothMuteAll() {
    const fadeMs = 400;
    const ctx = _ac;
    if (ctx) {
      const t = ctx.currentTime;
      [_bgmMaster, _marchMaster, _voiceMaster, _liveMicGain].forEach(node => {
        if (node && node.gain) {
          try {
            node.gain.cancelScheduledValues(t);
            node.gain.setValueAtTime(node.gain.value, t);
            node.gain.linearRampToValueAtTime(0.0001, t + fadeMs / 1000);
          } catch (_e) {}
        }
      });
    }
    const els = [_bgmAudioEl, _activeAudio, _activeApplauseEl, _activeVaultEl, _marchMp3El].filter(Boolean);
    const startVols = els.map(el => el.volume);
    const t0 = Date.now();
    const iv = setInterval(() => {
      const frac = Math.min(1, (Date.now() - t0) / fadeMs);
      els.forEach((el, i) => {
        try { el.volume = Math.max(0, startVols[i] * (1 - frac)); } catch (_e) {}
      });
      if (frac >= 1) {
        clearInterval(iv);
        stopDirectMic(true);
        stopVoice(true, false);
        stopBgm();
        stopMarchDrum();
        stopVaultClip();
        if (SA.StageProgram && SA.StageProgram.stopTrack) SA.StageProgram.stopTrack();
        applyDspParams();
        setStatus('🔇 স্মুথ মিউট সম্পন্ন');
        SA.toast('🔇 সব অডিও মসৃণভাবে বন্ধ হয়েছে');
        SA.Shell.render();
      }
    }, 35);
  }

  let _slideChannel = null;
  function broadcastLiveSlide(payload) {
    if (!payload || typeof payload !== 'object') return;
    const data = Object.assign({ ts: Date.now() }, payload);
    try { localStorage.setItem('sa_v2_live_slide', JSON.stringify(data)); } catch (_e) {}
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        if (!_slideChannel) _slideChannel = new BroadcastChannel('sa_live_board');
        _slideChannel.postMessage(data);
      }
    } catch (_e) {}
    const bannerEl = $('sa-board-live-slide');
    if (bannerEl) bannerEl.innerHTML = renderLiveSlideBannerHtml(data);
  }

  function renderLiveSlideBannerHtml(s) {
    if (!s || !s.title) return '';
    const ageSec = Math.floor((Date.now() - (s.ts || 0)) / 1000);
    if (ageSec > 180) return '';
    const bg = s.kind === 'guest'
      ? 'linear-gradient(135deg,#581c87,#7e22ce,#9a3412)'
      : s.kind === 'prize' || s.kind === 'result'
        ? 'linear-gradient(135deg,#065f46,#0f766e,#b45309)'
        : 'linear-gradient(135deg,#1e3a8a,#3b82f6)';
    return `
      <div style="background:${bg};border:2px solid #FACC15;border-radius:16px;padding:14px 18px;margin-bottom:14px;box-shadow:0 12px 30px rgba(0,0,0,0.45)">
        <div class="row-between">
          <div>
            <span style="display:inline-block;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,0.2);font-size:13px;font-weight:800;color:#FEF08A;margin-bottom:5px">${SA.esc(s.badge || '🎙️ লাইভ ঘোষণা')}</span>
            <div style="font-size:28px;font-weight:900;color:#ffffff;line-height:1.2">${SA.esc(s.title)}</div>
            ${s.subtitle ? `<div style="font-size:17px;font-weight:700;color:#E2E8F0;margin-top:3px">${SA.esc(s.subtitle)}</div>` : ''}
            ${s.detail ? `<div style="font-size:14.5px;color:#FDE68A;margin-top:4px">${SA.esc(s.detail)}</div>` : ''}
          </div>
          <span style="font-size:12px;color:#E2E8F0;opacity:0.85">🔴 LIVE STAGE SYNC</span>
        </div>
      </div>`;
  }

  /* ৫ ধরনের অফলাইন স্টেডিয়াম সাউন্ড এফেক্ট (SFX) + সানাই ও MP3/MP4 ওভাররাইড */
  function playSfx(kind) {
    const ctx = getAC();
    if (!ctx) return Promise.resolve();
    const now = ctx.currentTime;

    if (kind === 'sanai') {
      return playSanaiAudio(false);
    }

    if (kind === 'bell') {
      const slot = ST.vaultSlots && ST.vaultSlots.bell;
      if (slot && slot.enabled && (slot.hasIdb || slot.name)) {
        return playVaultMedia('vault_slot_bell', slot.vol, 4500, 'slot_bell');
      }
      // মধুর ৩-নোট স্টেডিয়াম অ্যানাউন্সমেন্ট চাইম
      [[783.99, 0], [987.77, 0.14], [1174.66, 0.28]].forEach(([f, dt]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f, now + dt);
        g.gain.setValueAtTime(0.001, now + dt);
        g.gain.linearRampToValueAtTime(0.20, now + dt + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0005, now + dt + 0.68);
        o.connect(g); g.connect(ctx.destination);
        o.start(now + dt); o.stop(now + dt + 0.72);
      });
      return new Promise(r => setTimeout(r, 720));
    }

    if (kind === 'whistle') {
      const o = ctx.createOscillator(), lfo = ctx.createOscillator(), lfoG = ctx.createGain(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(2780, now);
      lfo.frequency.setValueAtTime(30, now); lfoG.gain.setValueAtTime(80, now);
      lfo.connect(lfoG); lfoG.connect(o.frequency);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.03);
      g.gain.setValueAtTime(0.18, now + 0.42);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.62);
      o.connect(g); g.connect(ctx.destination);
      o.start(now); lfo.start(now); o.stop(now + 0.65); lfo.stop(now + 0.65);
      return new Promise(r => setTimeout(r, 650));
    }

    if (kind === 'fanfare') {
      const slot = ST.vaultSlots && ST.vaultSlots.fanfare;
      if (slot && slot.enabled && (slot.hasIdb || slot.name)) {
        return playVaultMedia('vault_slot_fanfare', slot.vol, 6500, 'slot_fanfare');
      }
      // বিজয়ী ও পুরস্কার বিতরণীর উৎসবমুখর ব্রাস ফ্যানফেয়ার
      [[523.25, 0, 0.16], [659.25, 0.16, 0.16], [783.99, 0.32, 0.18], [1046.50, 0.50, 0.65]].forEach(([f, dt, dur]) => {
        const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(f, now + dt);
        lp.type = 'lowpass'; lp.frequency.value = 1800;
        g.gain.setValueAtTime(0.001, now + dt);
        g.gain.linearRampToValueAtTime(0.14, now + dt + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0008, now + dt + dur);
        o.connect(lp); lp.connect(g); g.connect(ctx.destination);
        o.start(now + dt); o.stop(now + dt + dur + 0.04);
      });
      return new Promise(r => setTimeout(r, 1180));
    }

    if (kind === 'drum') {
      // সাসপেন্স ড্রামরোল (বিজয়ী ঘোষণার আগে)
      const count = 16;
      for (let i = 0; i < count; i++) {
        const dt = i * 0.075;
        const amp = 0.05 + (i / count) * 0.16;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(140 + i * 3, now + dt);
        o.frequency.exponentialRampToValueAtTime(65, now + dt + 0.06);
        g.gain.setValueAtTime(amp, now + dt);
        g.gain.exponentialRampToValueAtTime(0.001, now + dt + 0.07);
        o.connect(g); g.connect(ctx.destination);
        o.start(now + dt); o.stop(now + dt + 0.075);
      }
      return new Promise(r => setTimeout(r, 1280));
    }

    if (kind === 'applause') {
      return playApplauseAudio(false);
    }

    return Promise.resolve();
  }

  /* ---------- ৩খ. বাস্তবসম্মত ফিজিক্যাল-মডেলিং হাততালি + নিজস্ব হাততালি MP3 ইঞ্জিন ---------- */
  async function hydrateApplauseMp3() {
    if (_applauseObjUrl) return _applauseObjUrl;
    if (!SA.IDB || !SA.IDB.get) return ST.applauseMp3Url || '';
    try {
      const rec = await SA.IDB.get('kv', 'custom_applause_mp3');
      if (rec && rec.buf) {
        const blob = new Blob([rec.buf], { type: rec.type || 'audio/mpeg' });
        _applauseObjUrl = URL.createObjectURL(blob);
        _applauseHydrated = true;
        if (rec.name && !ST.applauseMp3Name) {
          ST.applauseMp3Name = rec.name;
          lsSet('sa_v2_clap_mp3_name', rec.name);
        }
        if (!ST.applauseMp3HasIdb) {
          ST.applauseMp3HasIdb = true;
          lsSet('sa_v2_clap_mp3_idb', '1');
        }
        return _applauseObjUrl;
      }
    } catch (_e) {}
    _applauseHydrated = true;
    return ST.applauseMp3Url || '';
  }

  function hasCustomApplauseMp3() {
    return !!(_applauseObjUrl || ST.applauseMp3Url || ST.applauseMp3HasIdb || ST.applauseMp3Name);
  }

  function stopApplause() {
    if (_applauseFadeTimer) { clearInterval(_applauseFadeTimer); _applauseFadeTimer = null; }
    if (_activeApplauseEl) {
      try {
        _activeApplauseEl.onended = null;
        _activeApplauseEl.onerror = null;
        _activeApplauseEl.pause();
        _activeApplauseEl.currentTime = 0;
      } catch (_e) {}
      _activeApplauseEl = null;
    }
    if (_activeApplauseSrc) {
      try { _activeApplauseSrc.onended = null; _activeApplauseSrc.stop(); _activeApplauseSrc.disconnect(); } catch (_e) {}
      _activeApplauseSrc = null;
    }
    if (typeof _activeApplauseDone === 'function') {
      const fn = _activeApplauseDone;
      _activeApplauseDone = null;
      try { fn(); } catch (_e) {}
    }
  }

  /* সত্যিকারের মানুষের হাততালি সিন্থেসিস: প্রতিটি মানুষের আলাদা তালু-ধ্বনি + ছন্দ + জায়গার রিফ্লেকশন */
  function buildRealisticApplauseBuffer(ctx, presetKey) {
    const p = APPLAUSE_PRESETS[presetKey] || APPLAUSE_PRESETS.auditorium;
    const sr = ctx.sampleRate || 44100;
    const totalDur = p.dur + 0.65;
    const totalSamples = Math.max(1, Math.floor(sr * totalDur));
    const buf = ctx.createBuffer(2, totalSamples, sr);
    const L = buf.getChannelData(0);
    const R = buf.getChannelData(1);

    const clappers = p.clappers || 34;
    for (let c = 0; c < clappers; c++) {
      // প্রতিটি ব্যক্তির হাতের গড়ন (তালুর ক্যাভিটি রেজোন্যান্স) ও তালি দেওয়ার গতি আলাদা
      const startOff = Math.pow(Math.random(), 1.45) * 0.42;
      const endOff = Math.max(startOff + 0.55, p.dur - Math.pow(Math.random(), 1.25) * 0.72);
      const rate = p.rateMin + Math.random() * (p.rateMax - p.rateMin);
      const period = 1 / Math.max(1.5, rate);
      const pan = (Math.random() * 1.72) - 0.86;
      const gL = Math.cos((pan + 1) * Math.PI * 0.25);
      const gR = Math.sin((pan + 1) * Math.PI * 0.25);
      // দূরত্ব অনুযায়ী ভলিউম ও উজ্জ্বলতা
      const dist = 0.28 + Math.random() * 0.72;
      const bodyFreq = (660 + Math.random() * 880) * (0.85 + dist * 0.22);
      const slapFreq = (2100 + Math.random() * 1550) * p.bright;
      const bodyQ = 2.5 + Math.random() * 1.8;

      // 2nd-order Bandpass সহগ (তালুর ফাঁপা ধ্বনি)
      const w0 = 2 * Math.PI * Math.min(sr * 0.42, bodyFreq) / sr;
      const alpha = Math.sin(w0) / (2 * bodyQ);
      const b0 = alpha, b2 = -alpha;
      const a0 = 1 + alpha, a1 = -2 * Math.cos(w0), a2 = 1 - alpha;
      const nb0 = b0 / a0, nb2 = b2 / a0, na1 = a1 / a0, na2 = a2 / a0;

      // হাই-মিড স্ল্যাপ (আঙুল ও তালুর চটাৎ আওয়াজ)
      const w1 = 2 * Math.PI * Math.min(sr * 0.45, slapFreq) / sr;
      const al1 = Math.sin(w1) / (2 * 1.4);
      const sb0 = al1 / (1 + al1), sb2 = -al1 / (1 + al1), sa1 = (-2 * Math.cos(w1)) / (1 + al1), sa2 = (1 - al1) / (1 + al1);

      let t = startOff + Math.random() * period * 0.55;
      while (t < endOff) {
        const jitter = (Math.random() - 0.5) * 0.044;
        const hitTime = Math.max(0.005, t + jitter);
        const startIdx = Math.floor(hitTime * sr);
        const clapLen = Math.floor(sr * (0.046 + Math.random() * 0.022));
        if (startIdx >= totalSamples) break;

        // ক্রাউড সোয়েল এনভেলপ (শুরুতে জমে ওঠা ও শেষে নরমভাবে থামা)
        const normT = hitTime / Math.max(0.2, p.dur);
        const swell = normT < 0.14 ? (0.35 + 0.65 * (normT / 0.14))
          : normT > 0.72 ? Math.max(0.18, 1 - ((normT - 0.72) / 0.34))
          : 1.0;
        const amp = (0.32 + Math.random() * 0.48) * dist * swell;

        // ডাবল-পিক ইমপ্যাক্ট (আঙুল আগে, ২-৪ মি.সে. পর তালু)
        const secPeak = Math.floor(sr * (0.0022 + Math.random() * 0.0028));
        const tau1 = sr * (0.0042 + Math.random() * 0.0025);
        const tau2 = sr * (0.0115 + Math.random() * 0.0065);

        let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
        let sx1 = 0, sx2 = 0, sy1 = 0, sy2 = 0;
        const lim = Math.min(clapLen, totalSamples - startIdx);
        for (let k = 0; k < lim; k++) {
          const n = Math.random() * 2 - 1;
          let e = Math.exp(-k / tau1) * 0.72;
          if (k >= secPeak) e += Math.exp(-(k - secPeak) / tau2) * 0.95;
          const inp = n * e;

          const by = nb0 * inp + nb2 * x2 - na1 * y1 - na2 * y2;
          x2 = x1; x1 = inp; y2 = y1; y1 = by;

          const sy = sb0 * inp + sb2 * sx2 - sa1 * sy1 - sa2 * sy2;
          sx2 = sx1; sx1 = inp; sy2 = sy1; sy1 = sy;

          const sample = (by * 1.45 + sy * 0.62) * amp;
          const idx = startIdx + k;
          L[idx] += sample * gL;
          R[idx] += sample * gR;
        }
        t += period * (0.94 + Math.random() * 0.12);
      }
    }

    // হল/মাঠের প্রাকৃতিক আর্লি রিফ্লেকশন (মাল্টি-ট্যাপ স্টেরিও অ্যাম্বিয়েন্স)
    const roomAmt = p.room || 0.25;
    if (roomAmt > 0.02) {
      const taps = [
        [0.019, 0.34, true],  [0.034, 0.26, false],
        [0.053, 0.20, true],  [0.076, 0.15, false],
        [0.105, 0.11, true],  [0.142, 0.08, false]
      ];
      const dryL = L.slice(), dryR = R.slice();
      taps.forEach(([sec, gain, swap]) => {
        const d = Math.floor(sec * sr);
        const g = gain * roomAmt;
        for (let i = d; i < totalSamples; i++) {
          L[i] += (swap ? dryR[i - d] : dryL[i - d]) * g;
          R[i] += (swap ? dryL[i - d] : dryR[i - d]) * g;
        }
      });
    }

    // পিক নরমালাইজ + সফট ওয়ার্ম লিমিটার (ক্লিপিং মুক্ত ও জোরালো)
    let peak = 0.001;
    for (let i = 0; i < totalSamples; i++) {
      const a = Math.abs(L[i]), b = Math.abs(R[i]);
      if (a > peak) peak = a;
      if (b > peak) peak = b;
    }
    const norm = 1.35 / peak;
    const fadeOutLen = Math.floor(sr * 0.18);
    for (let i = 0; i < totalSamples; i++) {
      const tail = i > totalSamples - fadeOutLen ? (totalSamples - i) / fadeOutLen : 1;
      L[i] = Math.tanh(L[i] * norm) * 0.88 * tail;
      R[i] = Math.tanh(R[i] * norm) * 0.88 * tail;
    }
    return buf;
  }

  async function playApplauseAudio(forceCustomPreview) {
    stopApplause();
    if (SA.StageProgram && SA.StageProgram.stopTrack) {
      try { SA.StageProgram.stopTrack(); } catch (_e) {}
    }
    const vol = Math.max(0.05, Math.min(1, Number(ST.applauseVol) || 0.88));

    // ১) যদি "নিজস্ব হাততালি MP3 চালু" টিক দেওয়া থাকে (বা MP3 টেস্ট বাটন চাপা হয়)
    if (forceCustomPreview || ST.applauseMp3On) {
      const mp3Src = await hydrateApplauseMp3();
      if (mp3Src) {
        return new Promise(resolve => {
          const aud = new Audio();
          aud.src = mp3Src;
          aud.volume = vol;
          _activeApplauseEl = aud;
          let finished = false;
          const finish = () => {
            if (finished) return;
            finished = true;
            if (_applauseFadeTimer) { clearInterval(_applauseFadeTimer); _applauseFadeTimer = null; }
            if (_activeApplauseEl === aud) _activeApplauseEl = null;
            if (_activeApplauseDone === finish) _activeApplauseDone = null;
            try { aud.pause(); aud.currentTime = 0; } catch (_e) {}
            resolve();
          };
          _activeApplauseDone = finish;
          aud.onended = finish;
          aud.onerror = () => {
            finish();
          };
          aud.play().catch(() => finish());

          // ঘোষণার মাঝে ([তালি] ট্যাগে) খুব লম্বা ফাইল হলে ৮.৫ সেকেন্ড পর নরম ফেড-আউট
          if (!forceCustomPreview) {
            setTimeout(() => {
              if (finished || _activeApplauseEl !== aud) return;
              const stepMs = 50;
              const startVol = aud.volume;
              let step = 0;
              _applauseFadeTimer = setInterval(() => {
                step++;
                const left = Math.max(0, 1 - step / 11);
                try { aud.volume = startVol * left; } catch (_e) {}
                if (left <= 0.01) finish();
              }, stepMs);
            }, 8500);
          }
        });
      }
      if (forceCustomPreview) {
        SA.toast('কোনো হাততালি MP3 আপলোড করা নেই।');
        return;
      }
    }

    // ২) নিজস্ব MP3 টিক অফ থাকলে — বিল্ট-ইন বাস্তবসম্মত হাততালি বাজবে (যদি 'off' না করা থাকে)
    if (ST.applauseStyle === 'off') return;
    const ctx = getAC();
    if (!ctx) return;
    const styleKey = APPLAUSE_PRESETS[ST.applauseStyle] ? ST.applauseStyle : 'auditorium';
    // প্রতিবার হালকা বৈচিত্র্যের জন্য ২টি ভ্যারিয়েন্ট রোটেট ক্যাশ
    const varSlot = Math.floor(Math.random() * 2);
    const cacheKey = `${styleKey}_${varSlot}_${ctx.sampleRate}`;
    let buf = _applauseBufCache.get(cacheKey);
    if (!buf) {
      buf = buildRealisticApplauseBuffer(ctx, styleKey);
      _applauseBufCache.set(cacheKey, buf);
    }

    return new Promise(resolve => {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol * 0.92, ctx.currentTime);
      src.connect(g);
      g.connect(ctx.destination);
      _activeApplauseSrc = src;

      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        if (_activeApplauseSrc === src) _activeApplauseSrc = null;
        if (_activeApplauseDone === finish) _activeApplauseDone = null;
        try { src.disconnect(); g.disconnect(); } catch (_e) {}
        resolve();
      };
      _activeApplauseDone = finish;
      src.onended = finish;
      try {
        src.start(ctx.currentTime);
      } catch (_e) {
        finish();
      }
      // সেফটি টাইমার (হাততালি শেষে ঘোষণায় মসৃণভাবে ফেরার জন্য)
      const waitMs = Math.max(600, Math.round((buf.duration - 0.15) * 1000));
      setTimeout(() => { if (!finished) finish(); }, waitMs);
    });
  }

  /* মার্চপাস্টের জন্য অফলাইন Web Audio মার্চিং ড্রাম লুপ (স্ন্যায়ার + বেস ড্রাম ক্যাডেন্স) */
  function stopMarchDrum() {
    ST.marchDrumOn = false;
    if (_marchTimer) { clearInterval(_marchTimer); _marchTimer = null; }
    if (_marchMp3El) { try { _marchMp3El.pause(); _marchMp3El.currentTime = 0; } catch (_e) {} _marchMp3El = null; }
    if (_marchMaster) {
      try { _marchMaster.disconnect(); } catch (_e) {}
      _marchMaster = null;
    }
    releaseWakeLock();
  }

  function startMarchDrum() {
    stopMarchDrum();
    ST.marchDrumOn = true;
    requestWakeLock();
    const slot = ST.vaultSlots && ST.vaultSlots.march;
    if (slot && slot.enabled && (slot.hasIdb || slot.name)) {
      hydrateVaultUrl('vault_slot_march', slot.mime).then(meta => {
        if (!ST.marchDrumOn || !meta || !meta.url) return;
        const el = createMediaEl(meta.url, meta.mime);
        el.loop = true;
        el.volume = Math.max(0.05, Math.min(1, Number(slot.vol) || 0.78));
        _marchMp3El = el;
        el.play().catch(() => {});
      }).catch(() => {});
      return;
    }
    const ctx = getAC();
    if (!ctx) return;

    _marchMaster = ctx.createGain();
    _marchMaster.gain.value = 0.36;
    _marchMaster.connect(ctx.destination);

    if (!_marchNoiseBuf || _marchNoiseBuf.sampleRate !== ctx.sampleRate) {
      const len = Math.floor(ctx.sampleRate * 0.16);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.045));
      _marchNoiseBuf = buf;
    }

    const hitBass = t => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(118, t);
      o.frequency.exponentialRampToValueAtTime(44, t + 0.14);
      g.gain.setValueAtTime(0.55, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
      o.connect(g); g.connect(_marchMaster);
      o.start(t); o.stop(t + 0.18);
    };

    const hitSnare = (t, amp = 0.32) => {
      const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = _marchNoiseBuf;
      bp.type = 'bandpass'; bp.frequency.value = 1850; bp.Q.value = 1.1;
      g.gain.setValueAtTime(amp, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      src.connect(bp); bp.connect(g); g.connect(_marchMaster);
      src.start(t); src.stop(t + 0.12);
    };

    const beatSec = 0.525;
    let step = 0;
    const triggerBar = () => {
      if (!ST.marchDrumOn || !_marchMaster || !_ac) return;
      const t0 = _ac.currentTime + 0.03;
      const bar = step++ % 4;
      hitBass(t0);
      hitBass(t0 + beatSec * 2);
      hitSnare(t0, 0.28);
      hitSnare(t0 + beatSec * 0.5, 0.16);
      hitSnare(t0 + beatSec, 0.34);
      hitSnare(t0 + beatSec * 1.5, 0.18);
      hitSnare(t0 + beatSec * 2, 0.30);
      hitSnare(t0 + beatSec * 2.5, 0.16);
      hitSnare(t0 + beatSec * 3, 0.36);
      if (bar === 3) {
        hitSnare(t0 + beatSec * 3.25, 0.20);
        hitSnare(t0 + beatSec * 3.50, 0.24);
        hitSnare(t0 + beatSec * 3.75, 0.28);
      } else {
        hitSnare(t0 + beatSec * 3.5, 0.20);
      }
    };

    triggerBar();
    _marchTimer = setInterval(triggerBar, Math.round(beatSec * 4 * 1000));
  }

  /* উন্নত ৩-মুড ওয়ার্ম ব্যাকগ্রাউন্ড মিউজিক + MP3 প্লেয়ার */
  function stopBgmNodesOnly() {
    if (_bgmTimer) { clearInterval(_bgmTimer); _bgmTimer = null; }
    _bgmNodes.forEach(n => { try { if (n.stop) n.stop(); n.disconnect(); } catch (_e) {} });
    _bgmNodes = [];
    if (_bgmAudioEl) { try { _bgmAudioEl.pause(); } catch (_e) {} }
    if (_bgmMaster) { try { _bgmMaster.disconnect(); } catch (_e) {} _bgmMaster = null; }
  }

  let _bgmObjUrl = '';
  let _bgmHydrated = false;
  async function hydrateBgmMp3() {
    if (_bgmHydrated) return _bgmObjUrl || ST.bgmMp3Url || '';
    _bgmHydrated = true;
    try {
      if (SA.IDB && SA.IDB.get) {
        const rec = await SA.IDB.get('kv', 'custom_bgm_mp3');
        if (rec && rec.buf) {
          const blob = new Blob([rec.buf], { type: rec.type || 'audio/mpeg' });
          if (_bgmObjUrl) { try { URL.revokeObjectURL(_bgmObjUrl); } catch (_e) {} }
          _bgmObjUrl = URL.createObjectURL(blob);
          ST.bgmMp3HasIdb = true;
          if (!ST.bgmMp3Name && rec.name) ST.bgmMp3Name = rec.name;
          return _bgmObjUrl;
        }
      }
    } catch (_e) {}
    return ST.bgmMp3Url || '';
  }

  function startBgm() {
    stopBgmNodesOnly();
    ST.bgmOn = true;
    requestWakeLock();

    const activeMp3 = _bgmObjUrl || ST.bgmMp3Url;
    if (ST.bgmMood === 'mp3' && (activeMp3 || ST.bgmMp3HasIdb)) {
      const launchEl = url => {
        if (!url || !ST.bgmOn) return;
        const isVid = /\.mp4($|\?)/i.test(String(ST.bgmMp3Name || '')) || /\.mp4($|\?)/i.test(String(url || ''));
        if (_bgmAudioEl) { try { _bgmAudioEl.pause(); } catch (_e) {} }
        _bgmAudioEl = isVid ? document.createElement('video') : new Audio();
        if (isVid) { _bgmAudioEl.playsInline = true; _bgmAudioEl.style.display = 'none'; }
        _bgmAudioEl.loop = true;
        _bgmAudioEl.crossOrigin = 'anonymous';
        _bgmAudioEl.src = url;
        _bgmAudioEl.volume = Math.max(0.02, Math.min(1, ST.bgmVol * (_ducked ? 0.20 : 1)));
        _bgmAudioEl.play().catch(() => {});
      };
      if (activeMp3) launchEl(activeMp3);
      else hydrateBgmMp3().then(u => launchEl(u)).catch(() => {});
      return;
    }

    const ctx = getAC();
    if (!ctx) return;
    const now = ctx.currentTime;
    const mood = BGM_MOODS[ST.bgmMood] ? ST.bgmMood : 'royal';

    // গভীর ও উষ্ণ অর্কেস্ট্রাল বাস: লো-পাস + হালকা হল রিভার্ব ফিডব্যাক
    _bgmFilter = ctx.createBiquadFilter();
    _bgmFilter.type = 'lowpass';
    _bgmFilter.frequency.value = mood === 'royal' ? 680 : mood === 'patriotic' ? 760 : mood === 'stadium' ? 920 : 880;
    _bgmFilter.Q.value = 0.85;

    const bgmVerbDelay = ctx.createDelay(1.0);
    bgmVerbDelay.delayTime.value = 0.24;
    const bgmVerbFb = ctx.createGain();
    bgmVerbFb.gain.value = 0.34;
    const bgmVerbWet = ctx.createGain();
    bgmVerbWet.gain.value = 0.28;
    const bgmVerbLp = ctx.createBiquadFilter();
    bgmVerbLp.type = 'lowpass';
    bgmVerbLp.frequency.value = 1100;

    _bgmMaster = ctx.createGain();
    const tgt = Math.max(0.01, ST.bgmVol * (_ducked ? 0.20 : 1));
    _bgmMaster.gain.setValueAtTime(0.001, now);
    _bgmMaster.gain.linearRampToValueAtTime(tgt, now + 1.1);

    _bgmFilter.connect(_bgmMaster);
    _bgmFilter.connect(bgmVerbDelay);
    bgmVerbDelay.connect(bgmVerbLp);
    bgmVerbLp.connect(bgmVerbFb);
    bgmVerbFb.connect(bgmVerbDelay);
    bgmVerbLp.connect(bgmVerbWet);
    bgmVerbWet.connect(_bgmMaster);
    _bgmMaster.connect(ctx.destination);
    _bgmNodes.push(bgmVerbDelay, bgmVerbFb, bgmVerbWet, bgmVerbLp);

    const playDeepVoice = (freq, start, dur, amp, type, detune, atkRatio) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'triangle';
      o.frequency.setValueAtTime(freq, start);
      if (detune) o.detune.setValueAtTime(detune, start);
      const atk = Math.min(1.1, dur * (atkRatio || 0.32));
      g.gain.setValueAtTime(0.0004, start);
      g.gain.linearRampToValueAtTime(amp, start + atk);
      g.gain.setValueAtTime(amp * 0.86, start + Math.max(atk + 0.05, dur * 0.72));
      g.gain.exponentialRampToValueAtTime(0.0004, start + dur);
      o.connect(g); g.connect(_bgmFilter);
      o.start(start); o.stop(start + dur + 0.08);
      _bgmNodes.push(o, g);
    };

    // গভীর টিম্পানি / কনসার্ট ড্রাম স্পন্দন (গম্ভীর স্টেডিয়াম ও রাজকীয় আবহের জন্য)
    const playSoftTimpani = (freq, start, amp) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq * 1.28, start);
      o.frequency.exponentialRampToValueAtTime(freq, start + 0.14);
      g.gain.setValueAtTime(0.0005, start);
      g.gain.linearRampToValueAtTime(amp, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0005, start + 0.68);
      o.connect(g); g.connect(_bgmMaster);
      o.start(start); o.stop(start + 0.72);
      _bgmNodes.push(o, g);
    };

    const progressions = {
      // রাজকীয় ও গম্ভীর (D minor / F / Bb / A — গভীর চেলো, ফ্রেঞ্চ হর্ন ও স্ট্রিংস)
      royal: [
        { sub: 73.42, bass: 146.83, pad: [220.00, 293.66, 349.23], horn: [220.00, 293.66] },
        { sub: 58.27, bass: 116.54, pad: [174.61, 233.08, 293.66], horn: [233.08, 261.63] },
        { sub: 65.41, bass: 130.81, pad: [196.00, 261.63, 329.63], horn: [261.63, 293.66] },
        { sub: 55.00, bass: 110.00, pad: [164.81, 220.00, 277.18], horn: [220.00, 196.00] }
      ],
      // দেশাত্মবোধক ও গম্ভীর (C / Am / F / G — ধীর, মর্যাদাপূর্ণ, গভীর)
      patriotic: [
        { sub: 65.41, bass: 130.81, pad: [196.00, 261.63, 329.63], horn: [261.63, 329.63] },
        { sub: 55.00, bass: 110.00, pad: [164.81, 220.00, 261.63], horn: [220.00, 261.63] },
        { sub: 87.31, bass: 174.61, pad: [174.61, 220.00, 261.63], horn: [261.63, 293.66] },
        { sub: 98.00, bass: 196.00, pad: [196.00, 246.94, 293.66], horn: [293.66, 261.63] }
      ],
      // স্টেডিয়াম গাম্ভীর্য (গভীর টিম্পানি স্পন্দনসহ)
      stadium: [
        { sub: 73.42, bass: 146.83, pad: [220.00, 293.66, 369.99], horn: [293.66, 369.99, 440.00] },
        { sub: 82.41, bass: 164.81, pad: [246.94, 329.63, 392.00], horn: [329.63, 392.00, 440.00] },
        { sub: 65.41, bass: 130.81, pad: [196.00, 261.63, 329.63], horn: [261.63, 329.63, 392.00] },
        { sub: 73.42, bass: 146.83, pad: [220.00, 293.66, 329.63], horn: [329.63, 293.66, 220.00] }
      ],
      // শান্ত ক্লাসিক্যাল ও স্নিগ্ধ
      ambient: [
        { sub: 65.41, bass: 130.81, pad: [196.00, 261.63, 329.63], horn: [329.63, 392.00] },
        { sub: 55.00, bass: 110.00, pad: [164.81, 220.00, 329.63], horn: [293.66, 329.63] },
        { sub: 87.31, bass: 174.61, pad: [174.61, 220.00, 261.63], horn: [261.63, 329.63] },
        { sub: 98.00, bass: 196.00, pad: [196.00, 246.94, 293.66], horn: [293.66, 261.63] }
      ]
    };

    const prog = progressions[mood] || progressions.royal;
    const barMs = mood === 'royal' ? 4600 : mood === 'patriotic' ? 4200 : mood === 'stadium' ? 3200 : 3800;
    let step = 0;

    const triggerBar = () => {
      if (!ST.bgmOn || !_bgmMaster || !_ac) return;
      if (_bgmNodes.length > 96) _bgmNodes.splice(0, 48);
      const t0 = _ac.currentTime + 0.05;
      const barSec = barMs / 1000;
      const ch = prog[step++ % prog.length];

      // ১) গভীর সাব-বেস ও চেলো ড্রোন (গম্ভীর ভিত্তি)
      playDeepVoice(ch.sub,  t0, barSec * 1.04, 0.24, 'sine', 0, 0.25);
      playDeepVoice(ch.bass, t0, barSec * 1.02, 0.14, 'triangle', -5, 0.30);
      playDeepVoice(ch.bass, t0, barSec * 1.02, 0.10, 'sawtooth', 5, 0.35);

      // ২) ডিটিউনড অর্কেস্ট্রাল স্ট্রিং প্যাড (বিস্তৃত ও রাজকীয় ভাব)
      ch.pad.forEach(f => {
        playDeepVoice(f, t0, barSec * 1.04, 0.065, 'sawtooth', -7, 0.38);
        playDeepVoice(f, t0, barSec * 1.04, 0.065, 'triangle', 7, 0.38);
      });

      // ৩) মৃদু ফ্রেঞ্চ হর্ন / মেলোডি স্বেল
      const subStep = barSec / ch.horn.length;
      ch.horn.forEach((f, idx) => {
        playDeepVoice(f, t0 + idx * subStep, subStep * 0.96, mood === 'ambient' ? 0.045 : 0.058, 'sine', 0, 0.42);
      });

      // ৪) মৃদু গভীর টিম্পানি স্পন্দন (রাজকীয় ও স্টেডিয়াম মুডে)
      if (mood === 'royal') {
        playSoftTimpani(ch.sub * 1.0, t0, 0.16);
      } else if (mood === 'stadium') {
        playSoftTimpani(ch.sub * 1.0, t0, 0.20);
        playSoftTimpani(ch.sub * 1.0, t0 + barSec * 0.5, 0.13);
        playSoftTimpani(ch.sub * 1.0, t0 + barSec * 0.75, 0.10);
      } else if (mood === 'patriotic') {
        playSoftTimpani(ch.sub * 1.0, t0, 0.12);
      }
    };

    triggerBar();
    _bgmTimer = setInterval(triggerBar, barMs);
  }

  function stopBgm() {
    ST.bgmOn = false;
    stopBgmNodesOnly();
    releaseWakeLock();
  }

  /* ---------- ৪. লুক-অ্যাহেড প্রি-ফেচ সার্ভার ভয়েস ইঞ্জিন + ইনলাইন ট্যাগ পার্সার + কিউ ---------- */
  function setStatus(msg) {
    ST.statusMsg = msg;
    const el = $('sa-tts-status');
    if (el) el.textContent = msg;
  }

  function getProfileById(id) {
    return VOICE_PROFILES.find(p => p.id === id) || VOICE_PROFILES[0];
  }

  function activeVoiceProfile() {
    if (ST.voiceProf === 'offline_native') return getProfileById('offline_native');
    if (ST.voiceMode === 'female') return getProfileById('female_tanishaa');
    if (ST.voiceMode === 'male') return getProfileById(ST.maleProf || 'male_bashkar');
    return getProfileById(ST.maleProf || 'male_bashkar');
  }

  /* একক পুরুষ / একক মহিলা / যুগল কণ্ঠ (পুরুষ+মহিলা) অনুযায়ী প্রতিটি বাক্যের সঠিক ভয়েস নির্ধারণ */
  function resolveTokenProfile(tk, textIdx) {
    if (ST.voiceProf === 'offline_native') return getProfileById('offline_native');
    const maleP = getProfileById(ST.maleProf || 'male_bashkar');
    const femP = getProfileById('female_tanishaa');
    if (ST.voiceMode === 'male') return maleP;
    if (ST.voiceMode === 'female') return femP;
    if (tk && tk.voiceHint === 'female') return femP;
    if (tk && tk.voiceHint === 'male') return maleP;
    return (textIdx % 2 === 1) ? femP : maleP;
  }

  function effectiveSpeed() {
    const sty = ANNOUNCE_STYLES[ST.style] || ANNOUNCE_STYLES.energetic;
    const modeMult = ST.callMode === 'fast' ? 1.12 : (ST.chestOnly ? 1.16 : sty.rateMult);
    return Math.max(0.68, Math.min(1.55, ST.speed * modeMult));
  }

  function effectivePitchStr(profObj) {
    const base = parseInt(String(profObj && profObj.pitch || '0').replace(/[^0-9+-]/g, ''), 10) || 0;
    const off = parseInt((ST.dsp && ST.dsp.pitch) || 0, 10) || 0;
    const total = Math.max(-10, Math.min(10, base + off));
    return (total >= 0 ? '+' : '') + total + 'Hz';
  }

  async function fetchServerTtsBlob(cleanText, profObj) {
    const pitchStr = effectivePitchStr(profObj);
    const cacheKey = `${profObj.apiVoice}|${pitchStr}|${cleanText}`;
    if (_memBlobCache.has(cacheKey)) return _memBlobCache.get(cacheKey);

    try {
      const cached = await SA.IDB.get('tts_cache', cacheKey);
      if (cached && cached.buf) {
        const b = new Blob([cached.buf], { type: 'audio/mpeg' });
        _memBlobCache.set(cacheKey, b);
        return b;
      }
    } catch (_e) {}

    if (navigator.onLine === false) {
      throw new Error('Offline and not in cache');
    }
    const url = `${SA.CONFIG.TTS_API_URL}?voice=${encodeURIComponent(profObj.apiVoice)}&rate=${encodeURIComponent('+0%')}&pitch=${encodeURIComponent(pitchStr)}&text=${encodeURIComponent(cleanText)}`;
    let ab = null;
    let lastErr = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const tmr = ctrl ? setTimeout(() => ctrl.abort(), 10000) : null;
      try {
        const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
        if (!res.ok) throw new Error('TTS HTTP ' + res.status);
        const buf = await res.arrayBuffer();
        if (!buf || buf.byteLength < 200) throw new Error('Empty TTS audio');
        ab = buf;
        break;
      } catch (err) {
        lastErr = err;
        if (attempt === 0 && navigator.onLine !== false) {
          await new Promise(r => setTimeout(r, 350));
        }
      } finally {
        if (tmr) clearTimeout(tmr);
      }
    }
    if (!ab) throw (lastErr || new Error('TTS fetch failed'));

    const blob = new Blob([ab], { type: 'audio/mpeg' });
    _memBlobCache.set(cacheKey, blob);
    try { await SA.IDB.put('tts_cache', { buf: ab, ts: Date.now() }, cacheKey); } catch (_e) {}
    return blob;
  }

  async function playBlobThroughStudio(blob, runId) {
    const ctx = await ensureAudioUnlocked();
    return new Promise((resolve, reject) => {
      const blobUrl = URL.createObjectURL(blob);
      const aud = new Audio();
      aud.src = blobUrl;
      aud.preload = 'auto';
      aud.preservesPitch = true;
      aud.playbackRate = effectiveSpeed();
      aud.volume = 1.0;
      _activeAudio = aud;

      let _srcNode = null;
      try {
        // শুধুমাত্র AudioContext চালু (running) থাকলেই স্টুডিও বাসে যুক্ত হবে; নইলে সরাসরি স্পিকারে চলবে
        if (ctx && ctx.state === 'running') {
          const bus = ensureVoiceBus();
          if (bus) {
            _srcNode = ctx.createMediaElementSource(aud);
            _srcNode.connect(bus);
          }
        }
      } catch (_e) {}

      const cleanup = () => {
        try { if (_srcNode) _srcNode.disconnect(); } catch (_e) {}
        _srcNode = null;
        try { URL.revokeObjectURL(blobUrl); } catch (_e) {}
        if (_activeAudio === aud) _activeAudio = null;
      };
      aud.onended = () => { cleanup(); resolve(); };
      aud.onerror = err => { cleanup(); reject(err); };

      if (runId !== _activeRunId) { cleanup(); return resolve(); }
      aud.play().catch(err => {
        cleanup();
        reject(err);
      });
    });
  }

  function speakOfflineFallback(text, runId, profObj) {
    return new Promise(resolve => {
      if (typeof global.speechSynthesis === 'undefined') {
        SA.toast('🔇 এই ব্রাউজারে অফলাইন ভয়েস সাপোর্ট নেই।');
        return resolve();
      }
      try {
        global.speechSynthesis.cancel();
        setTimeout(() => {
          if (runId !== _activeRunId) return resolve();
          try {
            const u = new SpeechSynthesisUtterance(text);
            const voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
            const bnVoices = voices.filter(v => /^bn/i.test(v.lang || ''));
            const isFemale = profObj && (profObj.gender === 'female' || /Tanishaa|Nabanita|female/i.test(String(profObj.apiVoice || profObj.id || '')));
            if (bnVoices.length) {
              const pick = bnVoices.find(v => isFemale ? /female|tanishaa|nabanita|woman/i.test(v.name) : /male|bashkar|pradeep|man/i.test(v.name)) || bnVoices[0];
              u.voice = pick;
              u.lang = pick.lang || 'bn-IN';
            } else {
              u.lang = 'bn-IN';
            }
            u.rate = effectiveSpeed();
            u.pitch = isFemale ? 1.12 : 0.90;
            u.onend = () => resolve();
            u.onerror = () => resolve();
            global.speechSynthesis.speak(u);
          } catch (_e2) { resolve(); }
        }, 60);
      } catch (_e) { resolve(); }
    });
  }

  function splitSentences(text, maxLen = 115) {
    const raw = String(text || '').replace(/\s+/g, ' ').trim();
    if (!raw || !/[A-Za-z0-9\u0980-\u09FF]/.test(raw)) return [];
    const rawParts = raw.split(/(?<=[।!?.,])\s+/);
    const parts = [];
    rawParts.forEach(p => {
      const cleanP = String(p || '').replace(/^\s*[।,.:;\-]+\s*/g, '').trim();
      if (!cleanP || !/[A-Za-z0-9\u0980-\u09FF]/.test(cleanP)) return;
      if (cleanP.length <= maxLen) { parts.push(cleanP); return; }
      // ১০০-১২০ অক্ষরের বড় বাক্য হলে শব্দের সীমানায় ভাগ করা
      let chunk = '';
      cleanP.split(/\s+/).forEach(w => {
        if ((chunk + ' ' + w).length > maxLen && chunk) { parts.push(chunk.trim()); chunk = w; }
        else chunk = chunk ? chunk + ' ' + w : w;
      });
      if (chunk.trim()) parts.push(chunk.trim());
    });
    const out = [];
    let cur = '';
    parts.forEach(cleanP => {
      if ((cur + ' ' + cleanP).length > maxLen && cur) { out.push(cur.trim()); cur = cleanP; }
      else cur = cur ? cur + ' ' + cleanP : cleanP;
    });
    if (cur.trim() && /[A-Za-z0-9\u0980-\u09FF]/.test(cur)) out.push(cur.trim());
    return out;
  }

  /* ইনলাইন ডাইনামিক ট্যাগ ([বেল], [বিরতি], [ড্রাম], [তালি], [ফ্যানফেয়ার], [হুইসেল], [পুরুষ], [মহিলা]) আলাদা করে টোকেন লিস্ট বানায় */
  function tokenizeScript(rawScript) {
    rawScript = sanitizeScriptForMode(rawScript);
    const tagRe = /\[(বেল|বিরতি\s*২?|বিরতি|ড্রাম|তালি|ফ্যানফেয়ার|হুইসেল|সানাই|পুরুষ|মহিলা)\]/g;
    const tokens = [];
    let last = 0, m, curVoice = null, textSeq = 0;
    const pushSeg = rawSeg => {
      const seg = normalizeForSpeech(rawSeg);
      splitSentences(seg).forEach(s => {
        tokens.push({ type: 'text', val: s, voiceHint: curVoice, textIdx: textSeq++ });
      });
    };
    while ((m = tagRe.exec(rawScript)) !== null) {
      if (m.index > last) pushSeg(rawScript.slice(last, m.index));
      const tag = m[1].replace(/\s+/g, '');
      if (tag === 'পুরুষ') curVoice = 'male';
      else if (tag === 'মহিলা') curVoice = 'female';
      else if (tag === 'বেল') tokens.push({ type: 'sfx', val: 'bell' });
      else if (tag === 'হুইসেল') tokens.push({ type: 'sfx', val: 'whistle' });
      else if (tag === 'ড্রাম') tokens.push({ type: 'sfx', val: 'drum' });
      else if (tag === 'তালি') tokens.push({ type: 'sfx', val: 'applause' });
      else if (tag === 'ফ্যানফেয়ার') tokens.push({ type: 'sfx', val: 'fanfare' });
      else if (tag === 'সানাই') tokens.push({ type: 'sfx', val: 'sanai' });
      else if (tag === 'বিরতি২') tokens.push({ type: 'pause', ms: 2400 });
      else tokens.push({ type: 'pause', ms: 1100 });
      last = tagRe.lastIndex;
    }
    if (last < rawScript.length) pushSeg(rawScript.slice(last));
    return tokens;
  }

  async function executeScriptNow(rawText, opts = {}) {
    const runId = ++_activeRunId;
    const tokens = tokenizeScript(rawText);
    if (!tokens.length) return;

    await ensureAudioUnlocked();
    ST.speaking = true;
    ST.paused = false;
    ST.nowPlayingTitle = opts.title || 'লাইভ ঘোষণা';
    if (opts.evKey) {
      ST.announcingEvKey = opts.evKey;
      ST.announcingLabel = opts.evLabel || ST.nowPlayingTitle;
    }
    requestWakeLock();
    setDuck(true);
    setStatus(`🔊 চলছে: ${ST.nowPlayingTitle}`);
    if (opts.evKey && SA.Shell && SA.Shell.render) SA.Shell.render();

    const useServerVoice = ST.voiceProf !== 'offline_native';

    const prefetched = new Map();
    const warmUp = fromIdx => {
      if (!useServerVoice) return;
      let launched = 0;
      for (let k = fromIdx; k < tokens.length && launched < 2; k++) {
        if (tokens[k].type === 'text' && !prefetched.has(k)) {
          const pObj = resolveTokenProfile(tokens[k], tokens[k].textIdx || 0);
          if (pObj && pObj.apiVoice) {
            prefetched.set(k, fetchServerTtsBlob(tokens[k].val, pObj).catch(() => null));
            launched++;
          }
        }
      }
    };

    warmUp(0);

    try {
      for (let i = 0; i < tokens.length; i++) {
        if (runId !== _activeRunId) break;
        const tk = tokens[i];
        warmUp(i + 1);

        if (tk.type === 'sfx') {
          if (tk.val === 'applause') {
            const mode = ST.applauseMode || 'manual';
            if (mode === 'manual') continue;
            if (mode === 'smart') {
              const tTitle = String(opts.title || '');
              const isSmart = !!(opts.allowSmartApplause || /প্রশংসা|ফলাফল|পুরস্কার|পয়েন্ট|সমাপ্তি|ধন্যবাদ|ভিক্টরি|টেস্ট/.test(tTitle));
              if (!isSmart) continue;
            }
          }
          await playSfx(tk.val);
          await new Promise(r => setTimeout(r, 180));
          continue;
        }
        if (tk.type === 'pause') {
          await new Promise(r => setTimeout(r, tk.ms || 1000));
          continue;
        }
        const pObj = resolveTokenProfile(tk, tk.textIdx || 0);
        if (useServerVoice && pObj && pObj.apiVoice) {
          try {
            const p = prefetched.get(i) || fetchServerTtsBlob(tk.val, pObj);
            const blob = await p;
            if (runId !== _activeRunId) break;
            if (blob) {
              await playBlobThroughStudio(blob, runId);
              if (runId === _activeRunId) await new Promise(r => setTimeout(r, 120));
              continue;
            }
          } catch (_err) {
            setStatus('⚠️ অনলাইন ভয়েস পাওয়া যায়নি, অফলাইন ভয়েস চলছে...');
          }
        }
        await speakOfflineFallback(tk.val, runId, pObj);
      }
    } finally {
      if (runId === _activeRunId) {
        ST.speaking = false;
        ST.paused = false;
        ST.nowPlayingTitle = '';
        ST.announcingEvKey = '';
        ST.announcingLabel = '';
        if (typeof opts.onDone === 'function') opts.onDone();
        // কিউ-তে পরের ঘোষণা থাকলে স্বয়ংক্রিয়ভাবে চালু হবে
        if (ST.queue.length > 0) {
          const nextItem = ST.queue.shift();
          SA.Shell.render();
          setTimeout(() => executeScriptNow(nextItem.text, { title: nextItem.title }), 450);
        } else {
          setDuck(false);
          setStatus('প্রস্তুত ✔');
          releaseWakeLock();
          SA.Shell.render();
        }
      }
    }
  }

  function speakText(rawText, opts = {}) {
    rawText = String(rawText || '').replace(/(ঘোষণা করছি নাম ও চেস্ট নম্বর(?:\s*\[বিরতি\])?\s*)+/g, 'ঘোষণা করছি নাম ও চেস্ট নম্বর [বিরতি] ');
    hydrateVoiceAndDictFromCloud();
    if (!String(rawText || '').trim()) return;
    if (opts.enqueue && ST.speaking) {
      ST.queue.push({ id: SA.uid('aq'), title: opts.title || 'পরবর্তী ঘোষণা', text: rawText });
      SA.toast(`📋 কিউ-তে যুক্ত হয়েছে (মোট ${ST.queue.length}টি অপেক্ষমাণ)`);
      SA.Shell.render();
      return;
    }
    ensureAudioUnlocked();
    stopVoice(true);
    executeScriptNow(rawText, opts);
  }

  function pauseOrResumeVoice() {
    if (_activeAudio) {
      if (_activeAudio.paused) {
        _activeAudio.play().catch(() => {});
        ST.paused = false; setDuck(true); setStatus('🔊 পুনরায় চলছে...');
      } else {
        _activeAudio.pause();
        ST.paused = true; setDuck(false); setStatus('⏸ বিরতিতে আছে');
      }
      return;
    }
    if (typeof global.speechSynthesis !== 'undefined' && global.speechSynthesis.speaking) {
      if (global.speechSynthesis.paused) { global.speechSynthesis.resume(); ST.paused = false; setStatus('🔊 পুনরায় চলছে...'); }
      else { global.speechSynthesis.pause(); ST.paused = true; setStatus('⏸ বিরতিতে আছে'); }
    }
  }

  function stopVoice(silent, keepQueue = false) {
    _activeRunId++;
    ST.speaking = false;
    ST.paused = false;
    ST.oathAuto = false;
    ST.nowPlayingTitle = '';
    ST.announcingEvKey = '';
    ST.announcingLabel = '';
    if (!keepQueue) ST.queue = [];
    stopApplause();
    if (_activeAudio) {
      try { _activeAudio.pause(); _activeAudio.currentTime = 0; } catch (_e) {}
      _activeAudio = null;
    }
    if (typeof global.speechSynthesis !== 'undefined') {
      try { global.speechSynthesis.cancel(); } catch (_e) {}
    }
    setDuck(false);
    releaseWakeLock();
    if (!silent) { setStatus('⏹ থামানো হয়েছে'); SA.Shell.render(); }
  }

  /* ---------- ৫. ডাইনামিক টেমপ্লেট ভেরিয়েবল ও স্ক্রিপ্ট বিল্ডার ---------- */
  function scopedAthletes() {
    const me = SA.Auth.getCurrentUnit();
    if (!me) return SA.DB.state.athletes || [];
    const ids = SA.Auth.scopeUnitIds(me);
    return (SA.DB.state.athletes || []).filter(a => ids.includes(a.unit_id));
  }

  function scopedResults() {
    const me = SA.Auth.getCurrentUnit();
    if (!me) return SA.DB.state.results || [];
    const ids = SA.Auth.scopeUnitIds(me);
    return (SA.DB.state.results || []).filter(r => ids.includes(r.unit_id));
  }

  function athletesForEvent(item) {
    if (!item) return [];
    const [c, s, e] = item;
    return scopedAthletes()
      .filter(a => a.cat === c && (a.sec || '') === (s || '') && (a.events || []).includes(e))
      .sort((x, y) => String(x.chest || '').localeCompare(String(y.chest || ''), undefined, { numeric: true }));
  }

  function spokenCatSecOf(c, s) {
    const ev = (SA.DB && SA.DB.getActiveEvent) ? (SA.DB.getActiveEvent() || {}) : {};
    const evCustom = (ev.config && ev.config.customSecLabels && typeof ev.config.customSecLabels === 'object') ? ev.config.customSecLabels : {};
    const localCustom = (ST.customSecLabels && typeof ST.customSecLabels === 'object') ? ST.customSecLabels : {};
    const customMap = Object.assign({}, evCustom, localCustom);
    const cLbl = (customMap['cat:' + c] && String(customMap['cat:' + c]).trim()) || (SA.Rules && SA.Rules.catLabel ? SA.Rules.catLabel(c) : String(c || ''));
    if (!s) return cLbl;
    const customS = (customMap['sec:' + c + '|' + s] && String(customMap['sec:' + c + '|' + s]).trim())
      || (customMap['sec:' + s] && String(customMap['sec:' + s]).trim()) || '';
    let sLbl = customS;
    if (!sLbl) {
      const obj = (SA.Rules && SA.Rules.secObj) ? SA.Rules.secObj(c, s) : null;
      const rawNoDiv = (SA.Rules && SA.Rules.secLabel) ? String(SA.Rules.secLabel(c, s, false) || '').trim() : '';
      const objLbl = obj ? String(obj.label || obj.name || '').trim() : '';
      const picked = (objLbl && objLbl.length > 1) ? objLbl : (rawNoDiv || objLbl || String(s));
      const isClassicBn = /^(ক|খ|গ|ঘ)$/.test(picked);
      const isClassName = /(STD|CLASS|L\.?K\.?G|U\.?K\.?G|KG|NURSERY|PRE|স্ট্যান্ডার্ড|নার্সারি|এল\s*কে\s*জি|ইউ\s*কে\s*জি|শ্রেণি|প্রাক)/i.test(picked);
      const hasDivWord = /বিভাগ/.test(picked);
      if (isClassicBn) sLbl = `${picked} বিভাগ`;
      else if (isClassName || hasDivWord || isIntraEventMode()) sLbl = picked;
      else sLbl = `${picked} বিভাগ`;
    }
    return `${cLbl}${sLbl ? ', ' + sLbl : ''}`.trim();
  }

  function buildVars(item, resObj) {
    const ev = SA.DB.getActiveEvent() || {};
    const me = SA.Auth.getCurrentUnit() || {};
    const [c, s, e] = item || (resObj ? [resObj.cat, resObj.sec || '', resObj.ev] : ['boys', 'A', '']);
    const catSec = spokenCatSecOf(c, s);
    const dest = ST.dest === 'field' ? 'সরাসরি খেলার মাঠে' : 'কলিং রুমে';

    // বিজয়ীদের ফরম্যাট (৩য় -> ২য় -> ১ম)
    let winnersStr = '';
    if (resObj && Array.isArray(resObj.winners) && resObj.winners.length) {
      const posMap = { 1: 'প্রথম স্থান', 2: 'দ্বিতীয় স্থান', 3: 'তৃতীয় স্থান', 4: 'চতুর্থ স্থান' };
      const sorted = resObj.winners.slice().sort((a, b) => b.pos - a.pos);
      const skipSchool = isIntraEventMode();
      winnersStr = sorted.map(w => {
        const nm = w.name_bn || toBnSchoolOrName(w.name);
        const sch = (!skipSchool && w.school) ? `, ${toBnSchoolOrName(w.school)}` : '';
        return `${posMap[w.pos] || (w.pos + 'ম স্থান')} অধিকার করেছে, চেস্ট নম্বর ${w.chest || ''}, ${nm}${sch}।`;
      }).join(' [বিরতি] ');
    }

    // শীর্ষ ৩টি স্কুলের লাইভ পয়েন্ট
    const pts = {};
    scopedResults().forEach(r => (r.winners || []).forEach(w => {
      const k = w.school || w.unit_name || 'অন্যান্য';
      pts[k] = (pts[k] || 0) + (SA.CONFIG.POINTS[(w.pos || 4) - 1] || 0);
    }));
    const top3 = Object.entries(pts).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const top3Str = top3.length
      ? top3.map(([nm, p], idx) => `${['প্রথম', 'দ্বিতীয়', 'তৃতীয়'][idx]} স্থানে আছে ${toBnSchoolOrName(nm)}, মোট ${p} পয়েন্ট নিয়ে।`).join(' ')
      : 'এখনও কোনো পয়েন্ট জমা হয়নি।';

    const vInfo = eventVenueInfo(c, e);
    return {
      heading: me.heading || ev.name || 'বার্ষিক ক্রীড়া ও সাংস্কৃতিক প্রতিযোগিতা',
      unit: toBnSchoolOrName(me.name || 'দাসপুর'),
      venue: me.venue || 'খেলার ময়দান',
      date: me.event_date || '',
      guest: ST.guestName || 'মাননীয় প্রধান অতিথি মহাশয়',
      catSec,
      event: e || '',
      dest,
      spot: vInfo.spot,
      shortSpot: vInfo.shortSpot,
      judgeRole: vInfo.judgeRole,
      winners: winnersStr,
      top3points: top3Str
    };
  }

  /* ৩য় কলের জন্য ইভেন্টভিত্তিক নির্দিষ্ট ভেন্যু ও দায়িত্বপ্রাপ্ত বিচারকমণ্ডলী শনাক্তকরণ (কলিং রুম নয়) */
  function eventVenueInfo(cat, evName) {
    const s = String(evName || '').toLowerCase();
    if (/জিমন|gym/.test(s)) {
      return {
        spot: 'জিমন্যাস্টিক্স ফ্লোর ও ম্যাট এরিয়ায়',
        shortSpot: 'জিমন্যাস্টিক্স ফ্লোরে',
        judgeRole: 'জিমন্যাস্টিক্সের দায়িত্বপ্রাপ্ত বিচারকমণ্ডলী'
      };
    }
    if (/যোগ|yoga/.test(s)) {
      return {
        spot: 'যোগাসন মঞ্চ ও নির্ধারিত ম্যাটে',
        shortSpot: 'যোগাসন ম্যাটে',
        judgeRole: 'যোগাসন বিভাগের দায়িত্বপ্রাপ্ত বিচারকমণ্ডলী'
      };
    }
    if (/দীর্ঘ/.test(s)) {
      return {
        spot: 'দীর্ঘ লম্ফনের পিট ও ফিল্ড এরিয়ায়',
        shortSpot: 'দীর্ঘ লম্ফন পিটে',
        judgeRole: 'দীর্ঘ লম্ফনের দায়িত্বপ্রাপ্ত বিচারকমণ্ডলী'
      };
    }
    if (/উচ্চ/.test(s)) {
      return {
        spot: 'উচ্চ লম্ফনের বার ও ফিল্ড এরিয়ায়',
        shortSpot: 'উচ্চ লম্ফন পিটে',
        judgeRole: 'উচ্চ লম্ফনের দায়িত্বপ্রাপ্ত বিচারকমণ্ডলী'
      };
    }
    if (/লম্ফন|বল|ছোঁড়া|ছোঁড়া|নিক্ষেপ|jump|throw/.test(s)) {
      return {
        spot: 'ফিল্ড এরিয়ার নির্ধারিত স্থানে',
        shortSpot: 'ফিল্ড এরিয়ায়',
        judgeRole: 'ফিল্ড ইভেন্টের দায়িত্বপ্রাপ্ত বিচারকমণ্ডলী'
      };
    }
    if (cat === 'cult' || /অঙ্কন|আবৃত্তি|কুইজ|সাজো|গান|সংগীত|সঙ্গীত|নাচ|বক্তৃতা|ছড়া|draw|recit/.test(s)) {
      if (/অঙ্কন|draw/.test(s)) {
        return {
          spot: 'অঙ্কন প্রতিযোগিতার নির্ধারিত কক্ষে ও আসনে',
          shortSpot: 'অঙ্কন কক্ষে',
          judgeRole: 'অঙ্কন ও সাংস্কৃতিক বিভাগের বিচারকমণ্ডলী'
        };
      }
      if (/আবৃত্তি|recit/.test(s)) {
        return {
          spot: 'সাংস্কৃতিক মঞ্চ ও আবৃত্তি কক্ষে',
          shortSpot: 'আবৃত্তি মঞ্চে',
          judgeRole: 'আবৃত্তি ও সাংস্কৃতিক বিভাগের বিচারকমণ্ডলী'
        };
      }
      return {
        spot: 'সাংস্কৃতিক বিভাগের নির্ধারিত কক্ষ ও মঞ্চে',
        shortSpot: 'সাংস্কৃতিক কক্ষে',
        judgeRole: 'সাংস্কৃতিক বিভাগের দায়িত্বপ্রাপ্ত বিচারকমণ্ডলী'
      };
    }
    if (/দৌড়|দৌড়|শাটল|বিস্কুট|অঙ্ক|বস্তা|চামচ|মিউজিক্যাল|race|shuttle/.test(s) || cat === 'teach') {
      return {
        spot: 'দৌড়ের ট্র্যাক ও স্টার্টিং লাইনে',
        shortSpot: 'দৌড়ের ট্র্যাকে',
        judgeRole: 'স্টার্টার, টাইম-কিপার ও ট্র্যাক বিচারকমণ্ডলী'
      };
    }
    return {
      spot: 'প্রতিযোগিতার নির্ধারিত ফিল্ড এরিয়ায়',
      shortSpot: 'নির্ধারিত ফিল্ডে',
      judgeRole: 'সংশ্লিষ্ট দায়িত্বপ্রাপ্ত বিচারকমণ্ডলী'
    };
  }

  function pickVariation(kind, advance = true) {
    const mode = ST.callMode === 'fast' ? 'fast' : 'normal';
    const bank = (CALL_VARIATIONS[kind] && CALL_VARIATIONS[kind][mode]) || [];
    if (!bank.length) return { tpl: '', idx: 0, total: 0 };
    // অফলাইনে থাকলে সবসময় প্রথম ভ্যারিয়েসন (০) ব্যবহার করবে যাতে প্রি-ক্যাশ ১০০% ম্যাচ করে
    if (navigator.onLine === false) {
      return { tpl: bank[0], idx: 0, total: bank.length };
    }
    let cur = Number(ST.varCursor[kind]);
    if (isNaN(cur) || cur < 0) cur = 0;
    else if (advance) cur = (cur + 1) % bank.length;
    else cur = cur % bank.length;
    if (advance) {
      ST.varCursor[kind] = cur;
      const modeLbl = mode === 'fast' ? '⚡ দ্রুত' : '🎙️ নরমাল';
      const kLbl = kind === 'call1' ? '১ম কল' : kind === 'call2' ? '২য় কল' : kind === 'call3' ? '৩য় কল' : 'ফলাফল';
      ST.lastVarInfo = `${kLbl} (${modeLbl}) • ভ্যারিয়েশন ${cur + 1}/${bank.length}`;
    }
    return { tpl: bank[cur], idx: cur, total: bank.length };
  }

  function fillTemplate(tpl, vars) {
    return String(tpl || '').replace(/\{([a-zA-Z0-9_]+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : ''));
  }

  /* ইউনিফাইড উপস্থিতি (CallingFlow, LiveTTS, JudgeLive — সব জায়গায় ১টাই সিঙ্কড স্টোর!) */
  function isAthletePresent(item, aid) {
    if (!item || !aid) return false;
    const [c, s, e] = item;
    const attMap = SA.Rules && SA.Rules.getAttendanceMap ? SA.Rules.getAttendanceMap(c, s || '', e) : {};
    return attMap[aid] === 'P' || !!ST.att[`${aid}|${e}`];
  }

  async function setAthletePresent(item, aid, present) {
    if (!item || !aid) return;
    const [c, s, e] = item;
    const key = `${aid}|${e}`;
    if (present) ST.att[key] = true; else delete ST.att[key];
    if (SA.CallingFlow && SA.CallingFlow.toggleAttendance) {
      await SA.CallingFlow.toggleAttendance(c, s || '', e, aid, present ? 'P' : '');
    } else {
      SA.Shell.render();
    }
  }

  function resolveCurrentEvent(allEv) {
    if (!allEv || !allEv.length) return { item: ['boys', 'A', ''], idx: 0 };
    if (ST.evKey) {
      const kIdx = allEv.findIndex(x => `${x[0]}|${x[1] || ''}|${x[2]}` === ST.evKey);
      if (kIdx >= 0) {
        ST.evIdx = kIdx;
        return { item: allEv[kIdx], idx: kIdx };
      }
    }
    const safeIdx = Math.max(0, Math.min(allEv.length - 1, ST.evIdx || 0));
    ST.evIdx = safeIdx;
    const it = allEv[safeIdx];
    ST.evKey = `${it[0]}|${it[1] || ''}|${it[2]}`;
    return { item: it, idx: safeIdx };
  }

  function saveCallLog() {
    lsSet('sa_v2_call_log', JSON.stringify(ST.calls || {}));
  }

  function evKeyOf(item) {
    return item ? `${item[0]}|${item[1] || ''}|${item[2]}` : '';
  }

  function getEventPipeStage(cat, sec, evName) {
    const k = `${cat}|${sec || ''}|${evName}`;
    const flowSt = SA.Rules.getEventStatus(cat, sec || '', evName);
    const rec = ST.calls[k] || {};
    const curEv = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || {};
    const activeEid = String(curEv.id || (SA.DB && SA.DB.state && SA.DB.state.eventId) || '');
    const tCat = String(cat || '').trim().toLowerCase();
    const tSec = String(sec || '').trim().toLowerCase();
    const secLbl = (SA.Rules && SA.Rules.secLabel && sec) ? String(SA.Rules.secLabel(cat, sec, false) || '').trim().toLowerCase() : '';
    const normEv = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
    const tEv = normEv(evName);
    const tEvEn = normEv((SA.EVENTS && SA.EVENTS.EN_MAP && SA.EVENTS.EN_MAP[evName]) || '');

    const hasPublishedResult = ((SA.DB && SA.DB.state && SA.DB.state.results) || []).some(r => {
      if (!r || !Array.isArray(r.winners) || !r.winners.length) return false;
      if (activeEid && r.event_id && String(r.event_id) !== activeEid) return false;
      const rCat = String(r.cat || '').trim().toLowerCase();
      if (rCat !== tCat) return false;
      const rSec = String(r.sec || '').trim().toLowerCase();
      const rSecLbl = (SA.Rules && SA.Rules.secLabel && r.sec) ? String(SA.Rules.secLabel(r.cat, r.sec, false) || '').trim().toLowerCase() : '';
      const secMatch = !tSec || !rSec || rSec === tSec || (secLbl && rSec === secLbl) || (rSecLbl && rSecLbl === tSec) || (secLbl && rSecLbl && rSecLbl === secLbl);
      if (!secMatch) return false;
      const rEv = normEv(r.ev);
      const rEvEn = normEv((SA.EVENTS && SA.EVENTS.EN_MAP && SA.EVENTS.EN_MAP[r.ev]) || '');
      return rEv === tEv || (tEvEn && rEv === tEvEn) || (rEvEn && rEvEn === tEv) || (tEvEn && rEvEn && rEvEn === tEvEn);
    });

    if (hasPublishedResult || flowSt === 'done' || rec.stage === 'done') return 'done';
    if (flowSt === 'running' || rec.stage === 'running') return 'running';
    if (rec.stage === 'call3') return 'call3';
    if (rec.stage === 'call2') return 'call2';
    if (rec.c3) return 'running';
    if (rec.c2) return 'call3';
    if (rec.c1 || flowSt === 'calling') return 'call2';
    return 'call1';
  }

  function fmtMinsAgo(ts) {
    if (!ts) return '';
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 45) return 'এইমাত্র';
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins} মি. আগে`;
    return `${Math.floor(mins / 60)} ঘণ্টা আগে`;
  }

  function pipeTabForStage(st) {
    if (st === 'call1') return 'call1';
    if (st === 'call2') return 'call2';
    if (st === 'call3') return 'call3';
    return 'active';
  }

  function getActiveCallDateFilter() {
    const dates = (SA.SchedDates && SA.SchedDates.getAllDates) ? SA.SchedDates.getAllDates() : [];
    if (!dates.length) return 'all';
    if (ST.callDateFilter === 'all') return 'all';
    if (ST.callDateFilter && ST.callDateFilter !== 'auto' && dates.includes(ST.callDateFilter)) {
      return ST.callDateFilter;
    }
    // Auto-select today's date if it matches one of the schedule dates, otherwise 'all'
    const today = new Date().toISOString().slice(0, 10);
    if (dates.includes(today)) return today;
    return dates.length > 1 ? dates[0] : 'all';
  }

  function eventsInPipeTab(allEv, tab) {
    const activeDate = getActiveCallDateFilter();
    return (allEv || []).map((x, idx) => ({
      item: x,
      idx,
      key: evKeyOf(x),
      stage: getEventPipeStage(x[0], x[1], x[2]),
      rec: ST.calls[evKeyOf(x)] || {},
      meta: SA.Rules.eventScheduleMeta(x[0], x[1], x[2]),
      schedDate: (SA.SchedDates && SA.SchedDates.getEventDate) ? SA.SchedDates.getEventDate(x[0], x[1], x[2]) : ''
    })).filter(o => {
      if (activeDate && activeDate !== 'all' && o.schedDate && o.schedDate !== activeDate) return false;
      if (tab === 'call1') return o.stage === 'call1';
      if (tab === 'call2') return o.stage === 'call2';
      if (tab === 'call3') return o.stage === 'call3';
      return o.stage === 'running' || o.stage === 'done';
    });
  }

  function saveResDoneMap() {
    lsSet('sa_v2_res_done', JSON.stringify(ST.resDoneMap || {}));
  }

  /* ফলাফল ও পুরস্কার বিতরণী সর্টিং ইঞ্জিন (বালিকা-প্রথম ক্রম: বালিকা ক -> বালক ক -> বালিকা খ -> বালক খ...) */
  function getOrderedResultsForAnnounce() {
    const rs = scopedResults().slice();
    if (!rs.length) return [];
    const msMetaMap = new Map();
    SA.Rules.allEvents().forEach(([c, s, e], idx) => {
      msMetaMap.set(`${c}|${s || ''}|${e}`, idx);
    });

    if (ST.resMode === 'live') {
      if (ST.resLiveOrder === 'master') {
        return rs.sort((a, b) => {
          const ia = msMetaMap.has(`${a.cat}|${a.sec || ''}|${a.ev}`) ? msMetaMap.get(`${a.cat}|${a.sec || ''}|${a.ev}`) : 9999;
          const ib = msMetaMap.has(`${b.cat}|${b.sec || ''}|${b.ev}`) ? msMetaMap.get(`${b.cat}|${b.sec || ''}|${b.ev}`) : 9999;
          return ia - ib;
        });
      }
      // নতুন এন্ট্রি অনুযায়ী (সর্বশেষ প্রকাশিত ফলাফল সবার আগে)
      return rs.slice().reverse();
    }

    // পুরস্কার বিতরণী মোড (সাজানো ক্রম: বালিকা ক -> বালক ক -> বালিকা খ -> বালক খ -> বালিকা গ -> বালক গ -> সাংস্কৃতিক ক -> সাংস্কৃতিক খ -> শিক্ষক)
    const girlsFirst = ST.resPrizeOrder !== 'boys_first';
    const secWeight = s => ({ A: 0, B: 1, C: 2 }[s] ?? 3);
    const groupRank = r => {
      if (r.cat === 'girls' || r.cat === 'boys') {
        const sw = secWeight(r.sec);
        const gw = girlsFirst ? (r.cat === 'girls' ? 0 : 1) : (r.cat === 'boys' ? 0 : 1);
        return sw * 2 + gw; // 0: বালিকা ক, 1: বালক ক, 2: বালিকা খ, 3: বালক খ, 4: বালিকা গ, 5: বালক গ
      }
      if (r.cat === 'cult') return 10 + secWeight(r.sec); // 10: সাংস্কৃতিক ক, 11: সাংস্কৃতিক খ
      if (r.cat === 'teach') return 20;
      return 30;
    };

    return rs.sort((a, b) => {
      const ga = groupRank(a), gb = groupRank(b);
      if (ga !== gb) return ga - gb;
      const ia = msMetaMap.has(`${a.cat}|${a.sec || ''}|${a.ev}`) ? msMetaMap.get(`${a.cat}|${a.sec || ''}|${a.ev}`) : 9999;
      const ib = msMetaMap.has(`${b.cat}|${b.sec || ''}|${b.ev}`) ? msMetaMap.get(`${b.cat}|${b.sec || ''}|${b.ev}`) : 9999;
      return ia - ib || String(a.ev || '').localeCompare(String(b.ev || ''));
    });
  }

  
function saEvKey(item) {
  return Array.isArray(item) ? `${item[0]}|${item[1] || ''}|${item[2] || ''}` : '';
}
function saSelectCallEvent(evKey, opts = {}) {
  if (!evKey) return;
  ST.selectedCallKey = evKey;
  const allEv = (SA.Rules && SA.Rules.allEvents) ? SA.Rules.allEvents() : [];
  const idx = allEv.findIndex(it => saEvKey(it) === evKey);
  if (idx >= 0) ST.evIdx = idx;
  if (opts.stopPrevious) {
    bumpCallEpoch();
    try { if (typeof stopSpeech === 'function') stopSpeech(); } catch (_) {}
  }
  document.querySelectorAll('[data-call-key]').forEach(el => {
    const k = el.getAttribute('data-call-key');
    el.classList.toggle('sa-call-selected', k === evKey);
    if (opts.clearCalling) el.classList.remove('sa-call-active');
  });
}
function saMarkCallingKey(evKey) {
  ST.activeCallKey = evKey || ST.selectedCallKey || '';
  document.querySelectorAll('[data-call-key]').forEach(el => {
    const k = el.getAttribute('data-call-key');
    el.classList.toggle('sa-call-active', !!ST.activeCallKey && k === ST.activeCallKey);
    el.classList.toggle('sa-call-selected', !!ST.activeCallKey && k === ST.activeCallKey);
  });
}

function buildCallScript(callNo, item, opts = {}) {
    const [, , e] = item;
    const list = athletesForEvent(item);
    const absList = list.filter(a => !isAthletePresent(item, a.id));
    const isFast = ST.callMode === 'fast';
    const fmtNames = arr => arr.slice(0, 40).map(a => {
      const nm = a.name_bn || toBnSchoolOrName(a.name);
      const ch = a.chest ? (isFast ? `চেস্ট ${a.chest}, ` : `চেস্ট নম্বর ${a.chest}, `) : '';
      return `${ch}${nm}`;
    }).join('। ');
    const vars = buildVars(item, null);
    const advance = opts.advance !== false;

    if (callNo === 1) {
      vars.names = (ST.withNames && list.length)
        ? (isFast ? 'প্রতিযোগীদের চেস্ট নম্বর ও নাম: ' + fmtNames(list) : 'প্রতিযোগীদের চেস্ট নম্বর ও নাম ঘোষণা করছি: ' + fmtNames(list))
        : '';
      if (ST.autoVar) {
        const picked = pickVariation('call1', advance);
        return fillTemplate(picked.tpl, vars);
      }
      const key = isFast ? 'call1_crisp' : ST.style === 'energetic' ? 'call1_energetic' : 'call1_formal';
      return fillTemplate(ST.templates[key] || DEFAULT_TEMPLATES[key], vars);
    }
    if (callNo === 2) {
      if (list.length && !absList.length) {
        if (!opts.silent) SA.toast('✅ এই ইভেন্টের সবাই উপস্থিত আছেন!');
        return '';
      }
      vars.names = absList.length
        ? (isFast ? 'অনুপস্থিত প্রতিযোগী: ' + fmtNames(absList) : 'অনুপস্থিত প্রতিযোগীদের চেস্ট নম্বর ও নাম: ' + fmtNames(absList))
        : '';
      if (ST.autoVar) {
        const picked = pickVariation('call2', advance);
        return fillTemplate(picked.tpl, vars);
      }
      return fillTemplate(ST.templates.call2 || DEFAULT_TEMPLATES.call2, vars);
    }
    // ৩য় / শেষ কল: সরাসরি নির্ধারিত ইভেন্টের জায়গায় প্রতিযোগী ও বিচারকদের প্রস্তুতির আহ্বান (নামসহ)
    vars.names = (ST.withNames && list.length)
      ? ('অংশগ্রহণকারী প্রতিযোগী: ' + fmtNames(list))
      : '';
    if (ST.autoVar) {
      const picked = pickVariation('call3', advance);
      return fillTemplate(picked.tpl, vars);
    }
    return fillTemplate(ST.templates.call3 || DEFAULT_TEMPLATES.call3, vars);
  }

  function buildResultScript(resObj, opts = {}) {
    if (!resObj) return '';
    const vars = buildVars(null, resObj);
    const advance = opts.advance !== false;
    if (ST.autoVar) {
      const picked = pickVariation('result', advance);
      return fillTemplate(picked.tpl, vars);
    }
    const key = ST.style === 'energetic' ? 'result_energetic' : 'result_formal';
    return fillTemplate(ST.templates[key] || DEFAULT_TEMPLATES[key], vars);
  }

  /* ---------- ৬. অফলাইন প্রি-ক্যাশ (মাঠে নেট না থাকলেও সার্ভার ভয়েস!) ও MP3 এক্সপোর্ট ---------- */
  function abToBase64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function base64ToAb(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  function fmtBytesBn(bytes) {
    const b = Number(bytes) || 0;
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
    return (b / (1024 * 1024)).toFixed(2) + ' MB';
  }

  async function refreshCacheStats(silent) {
    try {
      const ttsEntries = (SA.IDB && SA.IDB.getAllEntries) ? await SA.IDB.getAllEntries('tts_cache') : [];
      const kvEntries = (SA.IDB && SA.IDB.getAllEntries) ? await SA.IDB.getAllEntries('kv') : [];
      const audioKv = kvEntries.filter(e => /^(custom_bgm_mp3|custom_applause_mp3|vault_slot_|vault_clip_)/.test(String(e.key || '')));
      let totalBytes = 0;
      ttsEntries.forEach(e => { if (e.value && e.value.buf) totalBytes += (e.value.buf.byteLength || 0); });
      audioKv.forEach(e => { if (e.value) totalBytes += (e.value.size || (e.value.blob && e.value.blob.size) || (e.value.buf && e.value.buf.byteLength) || 0); });
      ST.cacheStats = { ttsCount: ttsEntries.length, mediaCount: audioKv.length, totalBytes, loaded: true };
      if (!silent && SA.Shell && SA.Shell.render) SA.Shell.render();
    } catch (_e) {}
  }

  async function preCacheAllAnnouncements(scope = 'all') {
    const profObj = activeVoiceProfile();
    if (!profObj.apiVoice) return SA.toast('অফলাইন প্রি-ক্যাশের জন্য আগে ভাস্কর, প্রদীপ বা তনিষা সার্ভার ভয়েস নির্বাচন করুন।');
    if (ST.caching) return;

    const scripts = [];
    if (scope === 'sports' || scope === 'all') {
      const savedCursors = Object.assign({}, ST.varCursor);
      ST.varCursor = { call1: 0, call2: 0, call3: 0, result: 0 };
      SA.Rules.allEvents().forEach(item => {
        if (athletesForEvent(item).length) {
          scripts.push(buildCallScript(1, item, { advance: false, silent: true }));
          const c2 = buildCallScript(2, item, { advance: false, silent: true });
          if (c2) scripts.push(c2);
          scripts.push(buildCallScript(3, item, { advance: false, silent: true }));
        }
      });
      scopedResults().forEach(r => scripts.push(buildResultScript(r, { advance: false })));
      ST.varCursor = savedCursors;
      ST.oathLines.forEach(l => scripts.push(l));
    }
    if ((scope === 'stage' || scope === 'all') && SA.StageProgram && SA.StageProgram.getPreCacheScripts) {
      SA.StageProgram.getPreCacheScripts().forEach(s => scripts.push(s));
    }

    const chunkMap = new Map();
    scripts.forEach(sc => tokenizeScript(sc).forEach(tk => {
      if (tk.type === 'text') {
        const pObj = resolveTokenProfile(tk, tk.textIdx || 0);
        if (pObj && pObj.apiVoice) chunkMap.set(pObj.id + '|' + tk.val, { val: tk.val, prof: pObj });
      }
    }));
    const list = [...chunkMap.values()];
    if (!list.length) return SA.toast('প্রি-ক্যাশ করার মতো কোনো প্রতিযোগী, ফলাফল বা অতিথি এখনো নেই।');

    ST.caching = true;
    ST.cacheDone = 0;
    ST.cacheTotal = list.length;
    SA.Shell.render();

    let ok = 0;
    for (const item of list) {
      try {
        await fetchServerTtsBlob(item.val, item.prof);
        ok++;
      } catch (_e) {}
      ST.cacheDone++;
      const el = $('sa-cache-prog');
      if (el) el.textContent = `⚡ প্রি-ক্যাশ চলছে: ${ST.cacheDone} / ${ST.cacheTotal}`;
    }
    ST.caching = false;
    await refreshCacheStats(true);
    SA.toast(`✅ ${ok}/${list.length}টি অডিও অংশ অফলাইনে ক্যাশ হয়েছে — এখন নেট ছাড়াই চলবে!`);
    SA.Shell.render();
  }

  async function exportAudioCacheBackup() {
    SA.toast('📦 অফলাইন অডিও ক্যাশ ও MP3/MP4 ব্যাকআপ তৈরি হচ্ছে...');
    try {
      const ttsEntries = (SA.IDB && SA.IDB.getAllEntries) ? await SA.IDB.getAllEntries('tts_cache') : [];
      const kvEntries = (SA.IDB && SA.IDB.getAllEntries) ? await SA.IDB.getAllEntries('kv') : [];
      const audioKv = kvEntries.filter(e => /^(custom_bgm_mp3|custom_applause_mp3|vault_slot_|vault_clip_)/.test(String(e.key || '')));
      const payload = {
        format: 'sa_audio_cache_v1',
        exportedAt: new Date().toISOString(),
        version: SA.CONFIG.VERSION,
        settings: {
          vaultSlots: ST.vaultSlots,
          customClips: ST.customClips,
          sanaiAutoWelcome: ST.sanaiAutoWelcome,
          bgmMp3Name: ST.bgmMp3Name,
          applauseMp3Name: ST.applauseMp3Name,
          applauseMp3On: ST.applauseMp3On
        },
        ttsCache: ttsEntries.filter(e => e.value && e.value.buf).map(e => ({
          key: e.key,
          ts: e.value.ts || Date.now(),
          b64: abToBase64(e.value.buf)
        })),
        mediaVault: audioKv.filter(e => e.value && e.value.buf).map(e => ({
          key: e.key,
          type: e.value.type || 'audio/mpeg',
          name: e.value.name || '',
          ts: e.value.ts || Date.now(),
          b64: abToBase64(e.value.buf)
        }))
      };
      if (!payload.ttsCache.length && !payload.mediaVault.length) {
        return SA.toast('ব্যাকআপ করার মতো কোনো ক্যাশ বা MP3/MP4 এখনও জমা নেই।');
      }
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      const dt = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      a.download = `sports-arena-audio-cache-${dt}.sa-cache.json`;
      a.click();
      SA.toast(`✅ ক্যাশ ব্যাকআপ ডাউনলোড সম্পন্ন (${payload.ttsCache.length}টি TTS + ${payload.mediaVault.length}টি অডিও ফাইল) ✔`);
    } catch (err) {
      SA.toast('ক্যাশ ব্যাকআপ ব্যর্থ: ' + (err && err.message ? err.message : 'ত্রুটি'));
    }
  }

  async function importAudioCacheBackup(inp) {
    const f = inp && inp.files && inp.files[0];
    if (!f) return;
    SA.toast('⬆️ ক্যাশ ব্যাকআপ ফাইল রিস্টোর হচ্ছে...');
    try {
      const obj = JSON.parse(await f.text());
      if (!obj || obj.format !== 'sa_audio_cache_v1') {
        throw new Error('এটি সঠিক Sports Arena অডিও ক্যাশ ব্যাকআপ ফাইল নয়।');
      }
      let ttsOk = 0, medOk = 0;
      for (const item of (obj.ttsCache || [])) {
        if (item.key && item.b64) {
          const buf = base64ToAb(item.b64);
          await SA.IDB.put('tts_cache', { buf, ts: item.ts || Date.now() }, item.key);
          _memBlobCache.set(item.key, new Blob([buf], { type: 'audio/mpeg' }));
          ttsOk++;
        }
      }
      for (const item of (obj.mediaVault || [])) {
        if (item.key && item.b64) {
          const buf = base64ToAb(item.b64);
          await SA.IDB.put('kv', { buf, type: item.type || 'audio/mpeg', name: item.name || '', ts: item.ts || Date.now() }, item.key);
          _vaultUrlMap.delete(item.key);
          medOk++;
        }
      }
      if (obj.settings) {
        if (obj.settings.vaultSlots) { ST.vaultSlots = Object.assign(loadVaultSlots(), obj.settings.vaultSlots); saveVaultSlots(); }
        if (Array.isArray(obj.settings.customClips)) { ST.customClips = obj.settings.customClips; saveCustomClips(); }
        if (typeof obj.settings.sanaiAutoWelcome === 'boolean') { ST.sanaiAutoWelcome = obj.settings.sanaiAutoWelcome; lsSet('sa_v2_sanai_auto', ST.sanaiAutoWelcome ? '1' : '0'); }
        if (obj.settings.bgmMp3Name) { ST.bgmMp3Name = obj.settings.bgmMp3Name; ST.bgmMp3HasIdb = true; lsSet('sa_v2_bgm_mp3_name', ST.bgmMp3Name); lsSet('sa_v2_bgm_mp3_idb', '1'); _bgmHydrated = false; }
        if (obj.settings.applauseMp3Name) { ST.applauseMp3Name = obj.settings.applauseMp3Name; ST.applauseMp3HasIdb = true; lsSet('sa_v2_clap_mp3_name', ST.applauseMp3Name); lsSet('sa_v2_clap_mp3_idb', '1'); _applauseHydrated = false; }
      }
      await refreshCacheStats(true);
      SA.toast(`✅ রিস্টোর সম্পন্ন: ${ttsOk}টি TTS ক্যাশ + ${medOk}টি MP3/MP4 অডিও যুক্ত হয়েছে ✔`);
      SA.Shell.render();
    } catch (err) {
      SA.toast('ক্যাশ আপলোড ব্যর্থ: ' + (err && err.message ? err.message : 'ত্রুটি'));
    }
    if (inp) inp.value = '';
  }

  async function clearTtsCacheOnly() {
    if (!confirm('অফলাইন TTS প্রি-ক্যাশ অডিওগুলো মুছে ফেলতে চান? (আপলোড করা MP3/MP4 ভল্ট অক্ষত থাকবে)')) return;
    _memBlobCache.clear();
    if (SA.IDB && SA.IDB.clear) await SA.IDB.clear('tts_cache');
    await refreshCacheStats(true);
    SA.toast('🧹 TTS প্রি-ক্যাশ পরিষ্কার হয়েছে');
    SA.Shell.render();
  }

  async function downloadAnnouncementMp3(rawText, fileLabel) {
    const profObj = activeVoiceProfile();
    if (!profObj.apiVoice) return SA.toast('MP3 ডাউনলোডের জন্য সার্ভার ভয়েস (ভাস্কর/প্রদীপ/তনিষা) নির্বাচন করুন।');
    const tokens = tokenizeScript(rawText).filter(t => t.type === 'text');
    if (!tokens.length) return SA.toast('ডাউনলোড করার মতো কোনো টেক্সট নেই।');

    SA.toast(`⬇ ${tokens.length}টি অংশ মিলিয়ে MP3 তৈরি হচ্ছে...`);
    const parts = [];
    for (const tk of tokens) {
      try {
        const pObj = resolveTokenProfile(tk, tk.textIdx || 0);
        const blob = await fetchServerTtsBlob(tk.val, pObj && pObj.apiVoice ? pObj : profObj);
        parts.push(await blob.arrayBuffer());
      } catch (_e) {
        return SA.toast('সার্ভার থেকে অডিও আনা যায়নি — ইন্টারনেট যাচাই করুন।');
      }
    }
    const finalBlob = new Blob(parts, { type: 'audio/mpeg' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(finalBlob);
    a.download = `${SA.slug(fileLabel || 'announcement')}.mp3`;
    a.click();
    SA.toast('MP3 অডিও ডাউনলোড সম্পন্ন ✔');
  }

  /* ---------- ৭. লাইভ স্কোরবোর্ড, গেট QR ও JSON ব্যাকআপ ---------- */
  let _boardTimer = null;

  function getActiveBoardDateFilter() {
    const dates = (SA.SchedDates && SA.SchedDates.getAllDates) ? SA.SchedDates.getAllDates() : [];
    if (!dates.length) return 'all';
    if (ST.boardDateFilter === 'all') return 'all';
    if (ST.boardDateFilter && ST.boardDateFilter !== 'auto' && dates.includes(ST.boardDateFilter)) {
      return ST.boardDateFilter;
    }
    const today = new Date().toISOString().slice(0, 10);
    if (dates.includes(today)) return today;
    return dates.length > 1 ? dates[0] : 'all';
  }

  function renderBoardDateBarHtml(isFull) {
    const dates = (SA.SchedDates && SA.SchedDates.getAllDates) ? SA.SchedDates.getAllDates() : [];
    if (!dates.length) return '';
    const curD = getActiveBoardDateFilter();
    const wrapStyle = isFull
      ? 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:12px;padding:8px 12px;border-radius:12px;background:#131C31;border:1.5px solid #38BDF8'
      : 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0 10px;padding:6px 10px;border-radius:10px;background:var(--pale);border:1px solid var(--acc)';
    const lblColor = isFull ? '#7DD3FC' : 'var(--h)';
    return `
      <div style="${wrapStyle}">
        <span style="font-size:12.5px;font-weight:800;color:${lblColor}">📅 দিনের স্কোরবোর্ড:</span>
        <button type="button" class="b s${curD === 'all' ? ' on' : ''}" onclick="SA.LiveTTS.setBoardDateFilter('all')" style="min-height:28px;padding:2px 10px;font-size:12px">সব দিন</button>
        ${dates.map((d, di) => `<button type="button" class="b s${curD === d ? ' on' : ''}" onclick="SA.LiveTTS.setBoardDateFilter('${SA.esc(d)}')" style="min-height:28px;padding:2px 10px;font-size:12px">দিন ${di + 1}: ${SA.esc(SA.SchedDates.fmt(d))}</button>`).join('')}
      </div>`;
  }

  function buildLiveBoardBodyHtml(isFull) {
    const activeBoardDate = getActiveBoardDateFilter();
    const allEvRaw = SA.Rules.allEvents() || [];
    const matchBoardDate = (c, s, e) => {
      if (!activeBoardDate || activeBoardDate === 'all' || !SA.SchedDates || !SA.SchedDates.getEventDate) return true;
      const d = SA.SchedDates.getEventDate(c, s || '', e);
      return !d || d === activeBoardDate;
    };
    const allEv = allEvRaw.filter(x => matchBoardDate(x[0], x[1], x[2]));
    const curObj = resolveCurrentEvent(allEvRaw);
    let curItem = (curObj && curObj.item && matchBoardDate(curObj.item[0], curObj.item[1], curObj.item[2])) ? curObj.item : (allEv[0] || null);
    if (curItem && getEventPipeStage(curItem[0], curItem[1], curItem[2]) === 'done') {
      const nextPending = allEv.find(x => getEventPipeStage(x[0], x[1], x[2]) !== 'done');
      if (nextPending) curItem = nextPending;
    }
    const curAths = curItem ? athletesForEvent(curItem) : [];
    const curMeta = curItem ? SA.Rules.eventScheduleMeta(curItem[0], curItem[1], curItem[2]) : null;
    const curStage = curItem ? getEventPipeStage(curItem[0], curItem[1], curItem[2]) : 'call1';
    const stageMap = {
      call1: { lbl: '১ম কল / প্রস্তুতি', bg: '#1D4ED8' },
      call2: { lbl: '২য় কল / উপস্থিতি', bg: '#D97706' },
      call3: { lbl: '৩য় কল / ভেন্যু রেডি', bg: '#DC2626' },
      running: { lbl: '🏃 মাঠে চলমান', bg: '#16A34A' },
      done: { lbl: '✅ সম্পন্ন', bg: '#475569' }
    };
    const stInfo = stageMap[curStage] || stageMap.call1;
    const unitMap = new Map((SA.DB.state.units || []).map(u => [String(u.id), u.name || '']));

    // প্রকাশিত ফলাফল (পরপর)
    const rsAll = (SA.DB.state.results || []).filter(r => matchBoardDate(r.cat, r.sec, r.ev)).slice().sort((a, b) => (Number(b.ts) || 0) - (Number(a.ts) || 0));
    const rs = rsAll.slice(0, isFull ? 14 : 6);

    // শীর্ষ পয়েন্ট তালিকা
    const pts = {};
    rsAll.forEach(r => (r.winners || []).forEach(w => {
      const k = w.school || w.unit_name || 'অন্যান্য';
      pts[k] = (pts[k] || 0) + (SA.CONFIG.POINTS[(w.pos || 4) - 1] || 0);
    }));
    const topPts = Object.entries(pts).sort((a, b) => b[1] - a[1]).slice(0, isFull ? 10 : 6);

    // সম্ভাব্য সময়সূচি / পরবর্তী প্রতিযোগিতা
    const schedList = allEv.map((x, idx) => ({
      item: x,
      idx,
      stage: getEventPipeStage(x[0], x[1], x[2]),
      meta: SA.Rules.eventScheduleMeta(x[0], x[1], x[2])
    })).filter(o => o.stage !== 'done').slice(0, isFull ? 14 : 8);

    const cardBg = isFull ? '#131C31' : 'var(--card)';
    const cardBd = isFull ? '#334155' : 'var(--bd)';
    const txCol  = isFull ? '#F1F5F9' : 'var(--tx)';
    const muCol  = isFull ? '#94A3B8' : 'var(--mu)';
    const accCol = isFull ? '#38BDF8' : 'var(--pri)';
    const goldCol = isFull ? '#FACC15' : '#B45309';

    const curEvDate = (curItem && SA.SchedDates && SA.SchedDates.getEventDate) ? SA.SchedDates.getEventDate(curItem[0], curItem[1], curItem[2]) : '';
    return `
      ${renderBoardDateBarHtml(isFull)}
      <!-- ১. চলমান / নির্বাচিত প্রতিযোগিতা ও প্রতিযোগী তালিকা (উপরে বিভাগ ও ইভেন্ট, পাশে চেস্ট নম্বর) -->
      <div style="background:${cardBg};border:2px solid ${accCol};border-radius:14px;padding:14px;margin-bottom:16px;color:${txCol}">
        ${curItem ? `
          <div class="row-between" style="flex-wrap:wrap;gap:8px;border-bottom:1px solid ${cardBd};padding-bottom:10px;margin-bottom:10px">
            <div>
              <div style="font-size:${isFull ? '15px' : '13px'};font-weight:800;color:${accCol};letter-spacing:0.3px">
                বিভাগ: ${SA.esc(SA.Rules.catLabel(curItem[0]))}${curItem[1] ? ' • ' + SA.esc(SA.Rules.secLabel(curItem[0], curItem[1], false)) : ''}
                ${curEvDate ? ` &nbsp;|&nbsp; 📅 ${SA.esc(SA.SchedDates.fmt(curEvDate))}` : ''}${curMeta ? ` &nbsp;|&nbsp; ⏰ সম্ভাব্য সময়: ${SA.esc(curMeta.displayTime)}` : ''}
              </div>
              <div style="font-size:${isFull ? '26px' : '19px'};font-weight:900;margin-top:2px">
                🏟️ ${SA.esc(curItem[2])}
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <span style="background:${stInfo.bg};color:#fff;padding:5px 12px;border-radius:999px;font-weight:800;font-size:${isFull ? '14px' : '12px'}">${stInfo.lbl}</span>
              <span style="font-size:${isFull ? '14px' : '12px'};color:${muCol};font-weight:700">মোট প্রতিযোগী: ${curAths.length} জন</span>
            </div>
          </div>
          ${curAths.length ? `
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(${isFull ? '260px' : '210px'},1fr));gap:8px">
              ${curAths.map((a, i) => {
                const isP = isAthletePresent(curItem, a.id);
                const sch = a.school || unitMap.get(String(a.unit_id)) || '';
                return `
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:10px;background:${isFull ? '#0F172A' : 'var(--pale)'};border:1px solid ${isP ? '#16A34A' : cardBd}">
                    <div style="min-width:0">
                      <div style="font-size:${isFull ? '16px' : '13.5px'};font-weight:800;white-space:normal;word-break:break-word;line-height:1.25">
                        ${i + 1}. ${SA.esc(a.name_bn || a.name)}
                      </div>
                      ${sch ? `<div style="font-size:11.5px;color:${muCol};white-space:normal;word-break:break-word;line-height:1.2;margin-top:2px">${SA.esc(sch)}</div>` : ''}
                    </div>
                    <div style="text-align:right;flex-shrink:0">
                      <span style="display:inline-block;background:${accCol};color:${isFull ? '#0B1120' : '#fff'};font-weight:900;font-size:${isFull ? '15px' : '12.5px'};padding:3px 9px;border-radius:8px">#${SA.esc(a.chest || '-')}</span>
                      <div style="font-size:10.5px;margin-top:2px;color:${isP ? '#22C55E' : muCol}">${isP ? '✓ উপস্থিত' : 'অপেক্ষমাণ'}</div>
                    </div>
                  </div>`;
              }).join('')}
            </div>` : `<p style="color:${muCol};margin:4px 0">এই প্রতিযোগিতায় এখনও কোনো প্রতিযোগী যুক্ত হয়নি।</p>`}
        ` : `<p style="color:${muCol};margin:4px 0">কোনো চলমান প্রতিযোগিতা নির্বাচিত নেই।</p>`}
      </div>

      <!-- ২. প্রকাশিত ফলাফল (পরপর ১ম, ২য়, ৩য়) এবং ৩. সম্ভাব্য সময়সূচি + শীর্ষ পয়েন্ট -->
      <div class="grid-2" style="gap:16px;align-items:start">
        <div>
          <h2 style="color:${goldCol};font-size:${isFull ? '21px' : '16px'};margin:0 0 10px">🏆 প্রকাশিত ফলাফল (১ম • ২য় • ৩য়)</h2>
          ${rs.length ? rs.map(r => `
            <div style="background:${cardBg};border:1.5px solid ${cardBd};border-radius:12px;padding:11px;margin-bottom:10px;color:${txCol}">
              <div style="color:${accCol};font-size:${isFull ? '17px' : '14.5px'};font-weight:800;margin-bottom:6px">
                ${SA.esc(SA.Rules.catLabel(r.cat))}${r.sec ? ' • ' + SA.esc(SA.Rules.secLabel(r.cat, r.sec, false)) : ''} — ${SA.esc(r.ev)}
              </div>
              ${(r.winners || []).map(w => `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px dashed ${cardBd};font-size:${isFull ? '15.5px' : '13.5px'}">
                  <span>${['🥇','🥈','🥉','🏅'][(w.pos || 4) - 1] || '🏅'} <b>${w.pos}ম:</b> ${SA.esc(w.name)}</span>
                  <span style="color:${muCol};font-size:${isFull ? '13.5px' : '12px'};flex-shrink:0"><b>#${SA.esc(w.chest || '-')}</b>${w.school ? ' • ' + SA.esc(w.school) : ''}</span>
                </div>`).join('')}
            </div>`).join('') : `<p style="color:${muCol}">এখনও কোনো ফলাফল প্রকাশিত হয়নি।</p>`}
        </div>

        <div>
          <h2 style="color:${accCol};font-size:${isFull ? '21px' : '16px'};margin:0 0 10px">⏰ সম্ভাব্য সময়সূচি ও পরবর্তী প্রতিযোগিতা</h2>
          <div style="background:${cardBg};border:1.5px solid ${cardBd};border-radius:12px;padding:10px;margin-bottom:14px;color:${txCol}">
            ${schedList.length ? schedList.map(o => {
              const sBadge = stageMap[o.stage] || stageMap.call1;
              return `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 4px;border-bottom:1px solid ${cardBd};font-size:${isFull ? '15px' : '13px'}">
                  <div style="min-width:0">
                    ${(() => { const d = (SA.SchedDates && SA.SchedDates.getEventDate) ? SA.SchedDates.getEventDate(o.item[0], o.item[1], o.item[2]) : ''; return d ? `<span style="display:inline-block;font-weight:800;color:${accCol};margin-right:6px">📅 ${SA.esc(SA.SchedDates.fmt(d))}</span>` : ''; })()}<span style="display:inline-block;font-weight:800;color:${goldCol};margin-right:6px">⏰ ${SA.esc(o.meta ? o.meta.displayTime : 'শীঘ্রই')}</span>
                    <b>${SA.esc(o.item[2])}</b>
                    <span style="color:${muCol};font-size:12px"> (${SA.esc(SA.Rules.catLabel(o.item[0]))}${o.item[1] ? ' ' + SA.esc(SA.Rules.secLabel(o.item[0], o.item[1], false)) : ''})</span>
                  </div>
                  <span style="background:${sBadge.bg};color:#fff;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;flex-shrink:0">${sBadge.lbl}</span>
                </div>`;
            }).join('') : `<p style="color:${muCol};margin:4px 0">সব প্রতিযোগিতা সম্পন্ন হয়েছে।</p>`}
          </div>

          <h2 style="color:#4ADE80;font-size:${isFull ? '20px' : '15.5px'};margin:0 0 10px">📊 শীর্ষ পয়েন্ট তালিকা</h2>
          <div style="background:${cardBg};border:1.5px solid ${cardBd};border-radius:12px;padding:10px;color:${txCol}">
            ${topPts.length ? topPts.map(([nm, p], i) => `
              <div style="display:flex;justify-content:space-between;padding:7px 6px;border-bottom:1px solid ${cardBd};font-size:${isFull ? '16px' : '13.5px'}">
                <span><b>${i + 1}.</b> ${SA.esc(nm)}</span>
                <b style="color:${goldCol};font-size:${isFull ? '19px' : '15px'}">${p}</b>
              </div>`).join('') : `<p style="color:${muCol};margin:4px 0">কোনো পয়েন্ট নেই।</p>`}
          </div>
        </div>
      </div>`;
  }

  function closeScoreboard() {
    if (_boardTimer) { clearInterval(_boardTimer); _boardTimer = null; }
    const old = $('sa-board-ov');
    if (old) old.remove();
  }

  function refreshScoreboardBody() {
    const bodyEl = $('sa-board-body');
    if (bodyEl) bodyEl.innerHTML = buildLiveBoardBodyHtml(true);
    const cntEl = $('sa-board-res-cnt');
    if (cntEl) cntEl.textContent = String((SA.DB.state.results || []).length);
  }

  function openScoreboard() {
    closeScoreboard();
    const ev = SA.DB.getActiveEvent() || {};
    const ov = document.createElement('div');
    ov.id = 'sa-board-ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2600;background:#0B1120;color:#F1F5F9;overflow-y:auto;padding:20px';
    ov.innerHTML = `
      <div style="max-width:1320px;margin:0 auto">
        <div class="row-between" style="border-bottom:2px solid #38BDF8;padding-bottom:10px;margin-bottom:14px;flex-wrap:wrap;gap:10px">
          <div class="row-gap">
            <img src="logo-na.png" style="height:52px">
            <div>
              <h1 style="margin:0;color:#7DD3FC;font-size:26px">${SA.esc(ev.name || 'Sports Arena Live Scoreboard')}</h1>
              <div style="color:#94A3B8;font-size:13.5px">🔴 LIVE DISPLAY • অটো-আপডেট চালু • প্রকাশিত ফলাফল: <b id="sa-board-res-cnt">${(SA.DB.state.results || []).length}</b></div>
            </div>
          </div>
          <div class="row-gap">
            <button type="button" class="b s p" onclick="SA.LiveTTS.openScoreboard()">🔄 রিফ্রেশ</button>
            <button type="button" class="b s d" onclick="SA.LiveTTS.closeScoreboard()">✕ বন্ধ</button>
          </div>
        </div>
        <div id="sa-board-live-slide">${(() => {
          try { const s = JSON.parse(localStorage.getItem('sa_v2_live_slide') || 'null'); return renderLiveSlideBannerHtml(s); } catch (_e) { return ''; }
        })()}</div>
        <div id="sa-board-ev-picker" style="background:#131C31;border:1.5px solid #38BDF8;border-radius:12px;padding:12px 14px;margin-bottom:14px">
          <div class="row-between" style="flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <b style="color:#7DD3FC;font-size:16px">📋 ইভেন্ট অনুযায়ী প্রতিযোগীদের তালিকা ও ফলাফল</b>
            <div class="row-gap" style="gap:6px">
              <button type="button" id="sa-fs-btn-list" class="b s p" onclick="SA.LiveTTS.setBoardViewMode('list')">🏃 প্রতিযোগীদের তালিকা</button>
              <button type="button" id="sa-fs-btn-res" class="b s" onclick="SA.LiveTTS.setBoardViewMode('res')">🏆 ফলাফল</button>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <select id="sa-fs-ev-sel" onchange="SA.LiveTTS.renderBoardEventPanel()" style="flex:1;min-width:240px;background:#0F172A;color:#F8FAFC;border:1px solid #38BDF8;border-radius:8px;padding:8px 10px;font-size:14px">
              <option value="">— যেকোনো বিভাগ ও ইভেন্ট বাছুন —</option>
              ${(SA.Rules.allEvents() || []).map(([c, s, e], idx) => {
                const m = SA.Rules.eventScheduleMeta(c, s, e);
                const lbl = `#${m ? m.seqNo : idx + 1} • ${SA.Rules.catLabel(c)}${s ? ' ' + SA.Rules.secLabel(c, s, false) : ''} — ${e}`;
                return `<option value="${SA.esc(c + '|' + (s || '') + '|' + e)}">${SA.esc(lbl)}</option>`;
              }).join('')}
            </select>
          </div>
          <div id="sa-fs-ev-body" style="overflow-x:auto"></div>
        </div>
        <div id="sa-board-body">${buildLiveBoardBodyHtml(true)}</div>
      </div>`;
    document.body.appendChild(ov);
    const _syncPublicBoardData = async () => {
      try {
        if (SA.ensurePublicAthletesLoaded) {
          await SA.ensurePublicAthletesLoaded().catch(() => {});
        }
        const cfg = SA.CONFIG || {};
        const sbUrl = (cfg.SUPABASE_URL || cfg.SB_URL || cfg.supabaseUrl || '').replace(/\/+$/, '');
        const sbKey = cfg.SUPABASE_ANON_KEY || cfg.SUPABASE_KEY || cfg.SB_KEY || cfg.supabaseAnonKey || '';
        const curEv = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || {};
        const eid = curEv.id || (SA.DB && SA.DB.state && SA.DB.state.eventId) || '';

        if (sbUrl && sbKey && SA.DB && SA.DB.state) {
          const hdrs = { apikey: sbKey, Authorization: 'Bearer ' + sbKey };
          const fetchTbl = async (tbl) => {
            const q = eid ? `?event_id=eq.${encodeURIComponent(eid)}&select=*` : '?select=*';
            let res = await fetch(`${sbUrl}/rest/v1/${tbl}${q}`, { headers: hdrs });
            if (!res.ok) res = await fetch(`${sbUrl}/rest/v1/${tbl}?select=*`, { headers: hdrs });
            if (!res.ok) return null;
            const arr = await res.json();
            return Array.isArray(arr) ? arr : null;
          };
          const [aths, resList, units] = await Promise.all([
            fetchTbl('sa_athletes').catch(() => null),
            fetchTbl('sa_results').catch(() => null),
            fetchTbl('sa_units').catch(() => null)
          ]);
          if (aths && aths.length) SA.DB.state.athletes = aths;
          if (resList && resList.length) SA.DB.state.results = resList;
          if (units && units.length) SA.DB.state.units = units;
        }
      } catch (_e) {}
      refreshScoreboardBody();
      if (SA.LiveTTS && SA.LiveTTS.renderBoardEventPanel) SA.LiveTTS.renderBoardEventPanel();
    };
    _syncPublicBoardData();
    _boardTimer = setInterval(refreshScoreboardBody, 5000);
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        if (!_slideChannel) _slideChannel = new BroadcastChannel('sa_live_board');
        _slideChannel.onmessage = e => {
          const el = $('sa-board-live-slide');
          if (el && e && e.data) el.innerHTML = renderLiveSlideBannerHtml(e.data);
          refreshScoreboardBody();
        };
      }
    } catch (_e) {}
  }

  function printLiveQrPoster() {
    const url = (global.location.href || '').split('#')[0];
    const qrSrc = SA.QR.toPngDataUrl(url, 480, 4);
    const ev = SA.DB.getActiveEvent() || {};
    const me = SA.Auth.getCurrentUnit() || {};
    const logo = new URL('logo-na.png', global.location.href).href;
    const html = `<style>@page{size:A4 portrait;margin:12mm}</style>
      <div class="pg" style="text-align:center;border:6px double #4B1D96;border-radius:10mm;padding:14mm;min-height:265mm;display:flex;flex-direction:column;justify-content:space-between">
        <div>
          <img src="${logo}" style="height:24mm"><br>
          <div style="font-size:26px;font-weight:900;color:#4B1D96;margin-top:4mm">${SA.esc(me.heading || ev.name || 'Sports Arena')}</div>
          <div style="font-size:18px;color:#475569;margin-top:2mm">${SA.esc(me.name || '')}</div>
        </div>
        <div>
          <div style="display:inline-block;padding:4mm 10mm;background:#4B1D96;color:#fff;border-radius:999px;font-size:20px;font-weight:800;margin-bottom:8mm">📱 লাইভ ফলাফল ও পয়েন্ট দেখুন</div><br>
          <img src="${qrSrc}" style="width:92mm;height:92mm;border:3px solid #4B1D96;border-radius:6mm;padding:3mm;background:#fff">
          <div style="font-size:17px;font-weight:700;margin-top:6mm;color:#0f172a">মোবাইল ক্যামেরা দিয়ে QR কোড স্ক্যান করুন</div>
        </div>
        <div style="font-size:13px;color:#64748b">${SA.esc(url)}</div>
      </div>`;
    SA.Print.showPreview(html, 'লাইভ ট্র্যাকার গেট QR পোস্টার', { noWatermark: true });
  }

  function exportBackupJson() {
    const payload = {
      app: 'Sports Arena v2.2', exportedAt: new Date().toISOString(),
      eventId: SA.DB.state.eventId, events: SA.DB.state.events, units: SA.DB.state.units,
      athletes: SA.DB.state.athletes, escorts: SA.DB.state.escorts,
      results: SA.DB.state.results, promotions: SA.DB.state.promotions
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `sports-arena-v2-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    SA.toast('পূর্ণ JSON ব্যাকআপ ডাউনলোড সম্পন্ন ✔');
  }

  async function importMergeJson(inp) {
    const f = inp && inp.files && inp.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      let mergedRes = 0, mergedAth = 0;
      if (Array.isArray(data.athletes)) {
        for (const a of data.athletes) {
          if (!SA.DB.state.athletes.some(x => String(x.id) === String(a.id))) {
            await SA.DB.upsert('sa_athletes', a); mergedAth++;
          }
        }
      }
      if (Array.isArray(data.results)) {
        for (const r of data.results) {
          const existing = SA.DB.state.results.find(x => String(x.id) === String(r.id));
          if (!existing || (Number(r.ts) || 0) >= (Number(existing.ts) || 0)) {
            await SA.DB.upsert('sa_results', r); mergedRes++;
          }
        }
      }
      inp.value = '';
      SA.modal('JSON মার্জ সম্পন্ন ✔', `<p>নতুন/আপডেটেড ফলাফল: <b>${mergedRes}টি</b><br>নতুন প্রতিযোগী: <b>${mergedAth} জন</b></p>`);
      SA.Shell.render();
    } catch (err) { SA.toast('ভুল JSON ফাইল: ' + err.message); }
  }

  /* ---------- ৮. ভয়েস স্টুডিও বার ও সব সাব-ট্যাব UI ---------- */
  function renderVoiceStudioBar() {
    hydrateVoiceAndDictFromCloud();
    const voiceShort = ST.voiceMode === 'dual'
      ? `👨👩 যুগল (${ST.maleProf === 'male_pradeep' ? 'প্রদীপ' : 'ভাস্কর'}+তনিষা)`
      : ST.voiceMode === 'female' ? '👩 তনিষা'
      : (ST.maleProf === 'male_pradeep' ? '👨 প্রদীপ' : '👨 ভাস্কর');
    const moodShort = (BGM_MOODS[ST.bgmMood] && BGM_MOODS[ST.bgmMood].label.split(' ')[1]) || 'রাজকীয়';
    const lowBat = ST.batteryPct !== null && ST.batteryPct <= 20 && !ST.batteryCharging;
    const p = ST.studioPanel || '';
    const cs = ST.cacheStats || { ttsCount: 0, mediaCount: 0, totalBytes: 0, loaded: false };

    return `
      <div class="unit-card" style="border-color:var(--acc);padding:10px 12px">
        <div class="row-between" style="gap:6px">
          <div class="row-gap">
            <b style="color:var(--h)">🎙️ মাইক স্টুডিও</b>
            <span class="badge info">${voiceShort}</span>
            <span id="sa-tts-status" class="badge">${SA.esc(ST.statusMsg)}</span>
            <span id="sa-bat-badge" class="badge err" style="display:${lowBat ? 'inline-flex' : 'none'}">🪫 ব্যাটারি ${ST.batteryPct || 0}%</span>
          </div>
          <div class="row-gap">
            <button type="button" class="b s${ST.bgmOn ? ' on' : ''}" onclick="SA.LiveTTS.toggleBgm()" title="ব্যাকগ্রাউন্ড মিউজিক চালু/বন্ধ">${ST.bgmOn ? '🔊 BGM (' + moodShort + ')' : '🔇 BGM'}</button>
            <button type="button" class="b s" onclick="SA.LiveTTS.openPhoneticModal()" title="উচ্চারণ ডিকশনারি (সব জায়গায় সিঙ্ক হবে)">📖 ডিকশনারি</button>
            <button type="button" class="b s${ST.wakeLockPinned ? ' on' : ''}" onclick="SA.LiveTTS.toggleWakeLockPin()" title="অনুষ্ঠান চলাকালীন স্ক্রিন লক হওয়া বন্ধ রাখুন">${ST.wakeLockPinned ? '🔆 স্ক্রিন জাগ্রত' : '🌙 ওয়েক-লক'}</button>
            <button type="button" class="b s${p === 'voice' ? ' on' : ''}" onclick="SA.LiveTTS.toggleStudioPanel('voice')">⚙️ ভয়েস ${p === 'voice' ? '▲' : '▼'}</button>
            <button type="button" class="b s${p === 'media' ? ' on' : ''}" onclick="SA.LiveTTS.toggleStudioPanel('media')">🎵 অডিও ও মাইক ${p === 'media' ? '▲' : '▼'}</button>
            <button type="button" class="b s${p === 'cache' ? ' on' : ''}" onclick="SA.LiveTTS.toggleStudioPanel('cache')">💾 ক্যাশ ও ব্যাকআপ ${p === 'cache' ? '▲' : '▼'}</button>
          </div>
        </div>

        ${(ST.speaking || ST.queue.length) ? `
          <div class="alert-box ok" style="margin:8px 0 0;padding:7px 10px">
            <div class="row-between">
              <span>${ST.speaking ? `🔊 এখন চলছে: <b>${SA.esc(ST.nowPlayingTitle)}</b>` : '⏳ কিউ প্রস্তুত'} • অপেক্ষমাণ: <b>${ST.queue.length}টি</b></span>
              <div class="row-gap">
                <button type="button" class="b s" onclick="SA.LiveTTS.pauseResume()">⏯ পজ/চালু</button>
                <button type="button" class="b s" onclick="SA.LiveTTS.skipNext()">⏭ পরেরটা</button>
                <button type="button" class="b s d" onclick="SA.LiveTTS.smoothMuteAll()">🔇 স্মুথ মিউট</button>
              </div>
            </div>
            ${ST.queue.length ? `<div class="mu" style="margin-top:4px">লাইনে আছে: ${ST.queue.map((q, i) => `${i + 1}. ${SA.esc(q.title)}`).join(' • ')}</div>` : ''}
          </div>` : ''}

        ${(ST.micActive || ST.micPendingText) ? `
          <div class="alert-box ${ST.micActive ? 'err' : 'ok'}" style="margin:8px 0 0;padding:7px 10px">
            <div class="row-between">
              <div>
                <b>${ST.micActive ? (ST.micMode === 'walkie' ? '⏺️ ওয়াকি-টকি রেকর্ড হচ্ছে — বলার পর থামান' : ST.micMode === 'live_pa' ? '🎙️ লাইভ PA মাইক চালু — সরাসরি স্পিকারে যাচ্ছে' : '🗣️ শুনছি... বাংলায় বলুন') : '🗣️ ধরা পড়া ঘোষণা'}</b>
                <div id="sa-mic-live-txt" style="font-size:13px;margin-top:2px">${SA.esc(ST.micTranscript || ST.micPendingText || (ST.micMode === 'walkie' ? 'কথা বলার সময় স্পিকার চুপ থাকবে — থামালেই বেলসহ বাজবে' : 'কথা বলুন...'))}</div>
              </div>
              <div class="row-gap">
                ${ST.micActive
                  ? `<button type="button" class="b s d" onclick="SA.LiveTTS.toggleDirectMic()">⏹ থামান${ST.micMode === 'walkie' ? ' ও বাজান' : ''}</button>`
                  : `<button type="button" class="b s p" onclick="SA.LiveTTS.speakMicPending()">🔊 ঘোষণা করুন</button>
                     <button type="button" class="b s" onclick="SA.LiveTTS.clearMicPending()">✕</button>`}
              </div>
            </div>
          </div>` : ''}

        <!-- ট্যাব ১: ⚙️ ভয়েস ও PA মিক্সার সেটিংস -->
        ${p === 'voice' ? `
          <div style="margin-top:9px;padding-top:9px;border-top:1.5px dashed var(--bd)">
            <div style="padding:8px 10px;border-radius:11px;background:var(--pale);border:1px solid var(--bd)">
              <div class="row-between" style="margin-bottom:6px">
                <div class="row-gap">
                  <span class="mu" style="font-weight:700">🗣️ কণ্ঠ অপশন:</span>
                  <button type="button" class="b s${ST.voiceMode === 'male' ? ' on' : ''}" onclick="SA.LiveTTS.setVoiceMode('male')">👨 একক পুরুষ</button>
                  <button type="button" class="b s${ST.voiceMode === 'female' ? ' on' : ''}" onclick="SA.LiveTTS.setVoiceMode('female')">👩 একক মহিলা</button>
                  <button type="button" class="b s${ST.voiceMode === 'dual' ? ' on' : ''}" onclick="SA.LiveTTS.setVoiceMode('dual')">👨👩 যুগল</button>
                </div>
                <div class="row-gap">
                  <button type="button" class="b s${ST.callMode === 'normal' ? ' on' : ''}" onclick="SA.LiveTTS.setCallMode('normal')">🎙️ নরমাল</button>
                  <button type="button" class="b s${ST.callMode === 'fast' ? ' on' : ''}" onclick="SA.LiveTTS.setCallMode('fast')">⚡ দ্রুত</button>
                  <button type="button" class="b s${ST.chestOnly ? ' on' : ''}" onclick="SA.LiveTTS.toggleChestOnly()" title="সময় কম থাকলে শুধু চেস্ট নম্বর ও নাম দ্রুত বলবে">🔢 চেস্ট-নম্বর</button>
                  <button type="button" class="b s${ST.autoVar ? ' on' : ''}" onclick="SA.LiveTTS.toggleAutoVar()">🎲 ভ্যারিয়েশন: ${ST.autoVar ? 'চালু' : 'বন্ধ'}</button>
                </div>
              </div>
              <div class="row-gap" style="padding-top:6px;border-top:1px dashed var(--bd)">
                <span class="mu" style="font-weight:700">🎚️ PA সাউন্ড প্রিসেট:</span>
                ${Object.entries(PA_PRESETS).map(([k, pr]) => `<button type="button" class="b s${ST.dspPreset === k ? ' on' : ''}" onclick="SA.LiveTTS.applyPaPreset('${k}')" title="${SA.esc(pr.desc)}">${pr.label}</button>`).join('')}
              </div>
            </div>

            <div class="grid-3" style="margin-top:8px">
              <div>
                <label class="mu">${ST.voiceMode === 'dual' ? 'যুগল কণ্ঠ জুটি' : ST.voiceMode === 'female' ? 'মহিলা কণ্ঠ' : 'পুরুষ কণ্ঠ'}</label>
                ${ST.voiceMode === 'dual' ? `
                  <select onchange="SA.LiveTTS.setMaleProf(this.value)">
                    <option value="male_bashkar"${ST.maleProf === 'male_bashkar' && ST.voiceProf !== 'offline_native' ? ' selected' : ''}>👨👩 ভাস্কর + তনিষা (স্পষ্ট যুগল)</option>
                    <option value="male_pradeep"${ST.maleProf === 'male_pradeep' && ST.voiceProf !== 'offline_native' ? ' selected' : ''}>👨👩 প্রদীপ + তনিষা (গম্ভীর যুগল)</option>
                    <option value="offline_native"${ST.voiceProf === 'offline_native' ? ' selected' : ''}>📱 ডিভাইস বাংলা কণ্ঠ (অফলাইন)</option>
                  </select>` : ST.voiceMode === 'female' ? `
                  <select onchange="SA.LiveTTS.setVoiceProf(this.value)">
                    <option value="female_tanishaa"${ST.voiceProf !== 'offline_native' ? ' selected' : ''}>👩 তনিষা (মহিলা কণ্ঠ — সার্ভার)</option>
                    <option value="offline_native"${ST.voiceProf === 'offline_native' ? ' selected' : ''}>📱 ডিভাইস বাংলা কণ্ঠ (অফলাইন)</option>
                  </select>` : `
                  <select onchange="SA.LiveTTS.setMaleProf(this.value)">
                    <option value="male_bashkar"${ST.maleProf === 'male_bashkar' && ST.voiceProf !== 'offline_native' ? ' selected' : ''}>👨 ভাস্কর (স্পষ্ট পুরুষ)</option>
                    <option value="male_pradeep"${ST.maleProf === 'male_pradeep' && ST.voiceProf !== 'offline_native' ? ' selected' : ''}>👨 প্রদীপ (গম্ভীর পুরুষ)</option>
                    <option value="offline_native"${ST.voiceProf === 'offline_native' ? ' selected' : ''}>📱 ডিভাইস বাংলা কণ্ঠ (অফলাইন)</option>
                  </select>`}
              </div>
              <div>
                <label class="mu">ঘোষণার স্টাইল (টোন)</label>
                <select onchange="SA.LiveTTS.setStyle(this.value)">
                  ${Object.entries(ANNOUNCE_STYLES).map(([k, v]) => `<option value="${k}"${k === ST.style ? ' selected' : ''}>${v.label}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="mu">কথার গতি: <b id="sa-val-speed">${ST.speed.toFixed(2)}x</b></label>
                <input type="range" min="0.75" max="1.35" step="0.05" value="${ST.speed}" style="min-height:24px;padding:0;margin:2px 0 4px" oninput="SA.LiveTTS.setSpeed(this.value)">
                <div class="row-gap">
                  <button type="button" class="b s${ST.eqOn ? ' on' : ''}" onclick="SA.LiveTTS.toggleEq()">🎚️ EQ: ${ST.eqOn ? 'চালু' : 'বন্ধ'}</button>
                  <button type="button" class="b s${ST.echoOn ? ' on' : ''}" onclick="SA.LiveTTS.toggleEcho()">🏟️ ইকো: ${ST.echoOn ? Math.round((ST.dsp.echoMix || 0) * 100) + '%' : 'বন্ধ'}</button>
                  <button type="button" class="b s${ST.mixerOpen ? ' p' : ''}" onclick="SA.LiveTTS.toggleMixer()">🎛️ প্রো মিক্সার ${ST.mixerOpen ? '▲' : '▼'}</button>
                </div>
              </div>
            </div>

            ${ST.mixerOpen ? `
              <div style="margin-top:8px;padding:10px;border-radius:12px;border:1.5px solid var(--acc);background:var(--pale)">
                <div class="row-between" style="margin-bottom:6px">
                  <b>🎛️ ৩-ব্যান্ড ইকুয়ালাইজার (EQ), ইকো ও কম্প্রেসার</b>
                  <button type="button" class="b s" onclick="SA.LiveTTS.resetDsp()">↺ রিসেট</button>
                </div>
                <div class="grid-3">
                  <div style="padding:8px;border-radius:9px;background:var(--cd-solid);border:1px solid var(--bd)">
                    <label class="mu">বেস (180Hz): <b id="dsp-val-bass">${(ST.dsp.bass >= 0 ? '+' : '') + Number(ST.dsp.bass).toFixed(1)} dB</b></label>
                    <input type="range" min="-12" max="12" step="0.5" value="${ST.dsp.bass}" style="min-height:22px;padding:0;margin:1px 0 5px" oninput="SA.LiveTTS.setDspParam('bass',this.value)">
                    <label class="mu">ক্লিয়ারিটি (2.5kHz): <b id="dsp-val-mid">${(ST.dsp.mid >= 0 ? '+' : '') + Number(ST.dsp.mid).toFixed(1)} dB</b></label>
                    <input type="range" min="-12" max="12" step="0.5" value="${ST.dsp.mid}" style="min-height:22px;padding:0;margin:1px 0 5px" oninput="SA.LiveTTS.setDspParam('mid',this.value)">
                    <label class="mu">ট্রিবল (6kHz): <b id="dsp-val-treble">${(ST.dsp.treble >= 0 ? '+' : '') + Number(ST.dsp.treble).toFixed(1)} dB</b></label>
                    <input type="range" min="-12" max="12" step="0.5" value="${ST.dsp.treble}" style="min-height:22px;padding:0;margin:1px 0 5px" oninput="SA.LiveTTS.setDspParam('treble',this.value)">
                    <label class="mu">হাই-পাস: <b id="dsp-val-hp">${Math.round(ST.dsp.hp)} Hz</b></label>
                    <input type="range" min="50" max="220" step="5" value="${ST.dsp.hp}" style="min-height:22px;padding:0;margin:1px 0 2px" oninput="SA.LiveTTS.setDspParam('hp',this.value)">
                  </div>
                  <div style="padding:8px;border-radius:9px;background:var(--cd-solid);border:1px solid var(--bd)">
                    <label class="mu">ইকো লেভেল: <b id="dsp-val-echoMix">${Math.round((ST.dsp.echoMix || 0) * 100)}%</b></label>
                    <input type="range" min="0" max="0.75" step="0.02" value="${ST.dsp.echoMix}" style="min-height:22px;padding:0;margin:1px 0 5px" oninput="SA.LiveTTS.setDspParam('echoMix',this.value)">
                    <label class="mu">ইকো ডিলে: <b id="dsp-val-echoDelay">${Math.round(ST.dsp.echoDelay)} ms</b></label>
                    <input type="range" min="60" max="320" step="5" value="${ST.dsp.echoDelay}" style="min-height:22px;padding:0;margin:1px 0 5px" oninput="SA.LiveTTS.setDspParam('echoDelay',this.value)">
                    <label class="mu">ইকো ফিডব্যাক: <b id="dsp-val-echoFb">${Math.round((ST.dsp.echoFb || 0) * 100)}%</b></label>
                    <input type="range" min="0.05" max="0.55" step="0.02" value="${ST.dsp.echoFb}" style="min-height:22px;padding:0;margin:1px 0 5px" oninput="SA.LiveTTS.setDspParam('echoFb',this.value)">
                  </div>
                  <div style="padding:8px;border-radius:9px;background:var(--cd-solid);border:1px solid var(--bd)">
                    <label class="mu">ভয়েস পাওয়ার: <b id="dsp-val-gain">${Math.round((ST.dsp.gain || 1.15) * 100)}%</b></label>
                    <input type="range" min="0.5" max="1.8" step="0.05" value="${ST.dsp.gain}" style="min-height:22px;padding:0;margin:1px 0 5px" oninput="SA.LiveTTS.setDspParam('gain',this.value)">
                    <label class="mu">পিচ: <b id="dsp-val-pitch">${(ST.dsp.pitch >= 0 ? '+' : '') + (ST.dsp.pitch || 0)} Hz</b></label>
                    <input type="range" min="-6" max="6" step="1" value="${ST.dsp.pitch || 0}" style="min-height:22px;padding:0;margin:1px 0 5px" oninput="SA.LiveTTS.setDspParam('pitch',this.value)">
                    <label class="mu">মিউজিক ডাকিং: <b id="dsp-val-duckDepth">${Math.round((ST.dsp.duckDepth || 0.2) * 100)}%</b></label>
                    <input type="range" min="0.08" max="0.50" step="0.02" value="${ST.dsp.duckDepth || 0.2}" style="min-height:22px;padding:0;margin:1px 0 2px" oninput="SA.LiveTTS.setDspParam('duckDepth',this.value)">
                  </div>
                </div>
              </div>` : ''}

            <div class="row-between" style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--bd)">
              <div class="row-gap">
                <span class="mu" style="font-weight:700">👏 হাততালি:</span>
                <button type="button" class="b s${ST.applauseMode === 'manual' ? ' on' : ''}" onclick="SA.LiveTTS.setApplauseMode('manual')">🖐️ ম্যানুয়াল</button>
                <button type="button" class="b s${ST.applauseMode === 'smart' ? ' on' : ''}" onclick="SA.LiveTTS.setApplauseMode('smart')">🎯 স্মার্ট</button>
                <button type="button" class="b s${ST.applauseMode === 'auto' ? ' on' : ''}" onclick="SA.LiveTTS.setApplauseMode('auto')">🔁 অটো</button>
              </div>
              <div class="row-gap">
                <button type="button" class="b s" onclick="SA.LiveTTS.openPhoneticModal()">📖 উচ্চারণ ডিকশনারি</button>
                <button type="button" class="b s p" onclick="SA.LiveTTS.testVoice()">🔊 ভয়েস টেস্ট</button>
              </div>
            </div>
          </div>` : ''}

        <!-- ট্যাব ২: 🎵 অডিও ভল্ট (MP3/MP4) ও ৩-ইন-১ ডাইরেক্ট ফোন মাইক -->
        ${p === 'media' ? `
          <div style="margin-top:9px;padding-top:9px;border-top:1.5px dashed var(--bd)">
            <div style="padding:10px;border-radius:12px;background:var(--pale);border:1.5px solid var(--acc);margin-bottom:10px">
              <div class="row-between" style="margin-bottom:6px">
                <b style="color:var(--h)">🎙️ ৩-ইন-১ ডাইরেক্ট ফোন মাইক (সরাসরি কথা বললেই ঘোষণা)</b>
                <button type="button" class="b s${ST.micActive ? ' d' : ' p'}" onclick="SA.LiveTTS.openDirectMicModal(true)">${ST.micActive ? '🔴 মাইক পপআপ দেখুন' : '🎙️ ভয়েস / লেখা বক্স খুলুন'}</button>
              </div>
              <div class="row-gap" style="margin-bottom:7px">
                <button type="button" class="b s${ST.micMode === 'ai_voice' ? ' on' : ''}" onclick="SA.LiveTTS.setMicMode('ai_voice')" title="ফোনে বাংলায় বললেই স্টুডিও AI কণ্ঠে অটো ঘোষণা (ফিডব্যাক-মুক্ত)">🗣️ বলে দিলেই AI ঘোষণা</button>
                <button type="button" class="b s${ST.micMode === 'walkie' ? ' on' : ''}" onclick="SA.LiveTTS.setMicMode('walkie')" title="অফলাইন — রেকর্ড শেষে ছাড়লেই বেল ও EQ-সহ অটো বাজবে">⏺️ ওয়াকি-টকি (অফলাইন)</button>
                <button type="button" class="b s${ST.micMode === 'live_pa' ? ' on' : ''}" onclick="SA.LiveTTS.setMicMode('live_pa')" title="AUX কেবল দিয়ে সরাসরি PA-তে কথা বলার জন্য">🎙️ সরাসরি লাইভ PA</button>
              </div>
              <div class="row-between" style="font-size:12px;gap:8px">
                <div class="row-gap">
                  ${ST.micMode === 'ai_voice' ? `
                    <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;font-weight:700">
                      <input type="checkbox" style="width:14px;height:14px;min-height:14px;margin:0"${ST.micAutoSpeak ? ' checked' : ''} onchange="SA.LiveTTS.setMicAutoSpeak(this.checked)"> কথা শেষ হলেই অটো বলবে
                    </label>` : ''}
                  ${ST.micMode !== 'live_pa' ? `
                    <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;font-weight:700">
                      <input type="checkbox" style="width:14px;height:14px;min-height:14px;margin:0"${ST.micAutoBell ? ' checked' : ''} onchange="SA.LiveTTS.setMicAutoBell(this.checked)"> শুরুতে 🔔 বেল বাজাবে
                    </label>` : `
                    <span class="mu">মাইক গেইন: <b id="sa-val-micgain">${Math.round(ST.micGain * 100)}%</b> <input type="range" min="0.4" max="2.2" step="0.05" value="${ST.micGain}" style="width:80px;min-height:18px;padding:0;margin:0" oninput="SA.LiveTTS.setMicGain(this.value)"></span>
                    <span class="mu">💡 AUX কেবলে সেরা; Bluetooth-এ ওয়াকি-টকি/AI ব্যবহার করুন</span>`}
                </div>
                <div class="row-gap">
                  ${ST.micLastRecUrl ? `<button type="button" class="b s" onclick="SA.LiveTTS.replayWalkie()">🔁 শেষ রেকর্ড বাজান</button><button type="button" class="b s" onclick="SA.LiveTTS.saveWalkieToVault()">💾 ভল্টে সেভ</button>` : ''}
                </div>
              </div>
            </div>

            <div style="padding:9px 10px;border-radius:11px;background:var(--cd-solid);border:1px solid var(--bd);margin-bottom:8px">
              <div class="row-between" style="margin-bottom:6px">
                <b>🎵 ব্যাকগ্রাউন্ড মিউজিক (BGM — অটো-ডাকিং ও MP3/MP4 সাপোর্ট)</b>
                <div class="row-gap">
                  <button type="button" class="b s${ST.bgmOn ? ' on' : ''}" onclick="SA.LiveTTS.toggleBgm()">${ST.bgmOn ? '⏹ BGM বন্ধ' : '▶ BGM চালু'}</button>
                  <label class="b s" style="cursor:pointer">📁 MP3/MP4 আপলোড<input type="file" accept="audio/*,video/mp4,.mp3,.mp4,.m4a,.wav,.ogg" style="display:none" onchange="SA.LiveTTS.uploadCustomMp3(this)"></label>
                </div>
              </div>
              <div class="grid-2">
                <select style="min-height:34px;padding:4px 8px;margin:0" onchange="SA.LiveTTS.setBgmMood(this.value)">
                  ${Object.entries(BGM_MOODS).map(([k, v]) => `<option value="${k}"${k === ST.bgmMood ? ' selected' : ''}>${v.label}</option>`).join('')}
                </select>
                <div class="row-gap">
                  <span class="mu" style="font-size:12px">ভলিউম: <b id="sa-val-bgmvol">${Math.round(ST.bgmVol * 100)}%</b></span>
                  <input type="range" min="0.05" max="0.70" step="0.02" value="${ST.bgmVol}" style="flex:1;min-height:22px;padding:0;margin:0" oninput="SA.LiveTTS.setBgmVol(this.value)">
                  ${ST.bgmMp3Name ? `<span class="badge ok">${SA.esc(ST.bgmMp3Name).slice(0, 16)}</span>` : ''}
                </div>
              </div>
            </div>

            <div style="padding:9px 10px;border-radius:11px;background:var(--cd-solid);border:1px solid var(--bd);margin-bottom:8px">
              <div class="row-between" style="margin-bottom:6px">
                <b>🎺 সানাই, করতালি ও সাউন্ডবোর্ড MP3 / MP4 ভল্ট (আলাদা ভলিউম মেমোরি)</b>
                <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;font-size:12px;font-weight:700;color:var(--h)">
                  <input type="checkbox" style="width:15px;height:15px;min-height:15px;margin:0;accent-color:var(--pri)"${ST.sanaiAutoWelcome ? ' checked' : ''} onchange="SA.LiveTTS.setSanaiAutoWelcome(this.checked)">
                  <span>🎺 অতিথি বরণের আগে অটো-সানাই</span>
                </label>
              </div>
              <div class="sp-seq-list" style="margin-top:4px">
                ${Object.entries(VAULT_SLOT_META).map(([k, m]) => {
                  const sl = (ST.vaultSlots && ST.vaultSlots[k]) || { name: '', enabled: true, vol: m.defVol, hasIdb: false };
                  const hasFile = !!(sl.hasIdb || sl.name);
                  const isPlaying = ST.playingVaultKey === ('slot_' + k) || (k === 'march' && ST.marchDrumOn);
                  return `<div class="sp-seq-card" style="padding:7px 9px">
                    <div class="row-between" style="gap:6px">
                      <div style="min-width:0;flex:1">
                        <div style="font-weight:800;font-size:13px;color:var(--h)">${m.label} ${hasFile ? `<span class="badge ok" style="font-size:10.5px">${SA.esc(sl.name).slice(0, 18)}</span>` : '<span class="badge" style="font-size:10.5px">বিল্ট-ইন সুর</span>'}</div>
                        <div class="mu" style="font-size:11.5px">${m.desc}</div>
                      </div>
                      <div class="row-gap">
                        <span class="mu" style="font-size:11.5px">🔊<input type="range" min="0.1" max="1" step="0.05" value="${sl.vol}" style="width:58px;min-height:18px;padding:0;margin:0" oninput="SA.LiveTTS.setVaultSlotVol('${k}',this.value)"></span>
                        ${hasFile ? `<label style="display:inline-flex;align-items:center;gap:3px;font-size:11.5px;font-weight:700;cursor:pointer"><input type="checkbox" style="width:14px;height:14px;min-height:14px;margin:0"${sl.enabled ? ' checked' : ''} onchange="SA.LiveTTS.toggleVaultSlot('${k}',this.checked)">চালু</label>` : ''}
                        <button type="button" class="b s${isPlaying ? ' on' : ''}" onclick="SA.LiveTTS.testVaultSlot('${k}')">${isPlaying ? '⏹ থামান' : '▶ বাজান'}</button>
                        <label class="b s" style="cursor:pointer">📁 MP3/MP4<input type="file" accept="audio/*,video/mp4,.mp3,.mp4,.m4a,.wav,.ogg" style="display:none" onchange="SA.LiveTTS.uploadVaultSlot('${k}',this)"></label>
                        ${hasFile ? `<button type="button" class="b s d" onclick="SA.LiveTTS.clearVaultSlot('${k}')" title="মুছুন">🗑</button>` : ''}
                      </div>
                    </div>
                  </div>`;
                }).join('')}
                <div class="sp-seq-card" style="padding:7px 9px">
                  <div class="row-between" style="gap:6px">
                    <div style="min-width:0;flex:1">
                      <div style="font-weight:800;font-size:13px;color:var(--h)">👏 করতালি (Applause) ${hasCustomApplauseMp3() ? `<span class="badge ok" style="font-size:10.5px">${SA.esc((ST.applauseMp3Name || 'MP3').slice(0, 18))}</span>` : '<span class="badge" style="font-size:10.5px">বিল্ট-ইন বাস্তবসম্মত</span>'}</div>
                      <div class="row-gap" style="margin-top:3px">
                        <select style="width:auto;min-height:26px;padding:1px 6px;margin:0;font-size:11.5px" onchange="SA.LiveTTS.setApplauseStyle(this.value)">
                          ${Object.entries(APPLAUSE_PRESETS).map(([k, v]) => `<option value="${k}"${k === ST.applauseStyle ? ' selected' : ''}>${v.label}</option>`).join('')}
                        </select>
                        <label style="display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:700;cursor:pointer">
                          <input type="checkbox" style="width:14px;height:14px;min-height:14px;margin:0"${ST.applauseMp3On ? ' checked' : ''} onchange="SA.LiveTTS.setApplauseMp3On(this.checked)"> MP3/MP4 চালু
                        </label>
                      </div>
                    </div>
                    <div class="row-gap">
                      <span class="mu" style="font-size:11.5px">🔊<input type="range" min="0.15" max="1" step="0.05" value="${ST.applauseVol}" style="width:58px;min-height:18px;padding:0;margin:0" oninput="SA.LiveTTS.setApplauseVol(this.value)"></span>
                      <button type="button" class="b s" onclick="SA.LiveTTS.sfx('applause')">▶ বাজান</button>
                      <label class="b s" style="cursor:pointer">📁 MP3/MP4<input type="file" accept="audio/*,video/mp4,.mp3,.mp4,.m4a,.wav,.ogg" style="display:none" onchange="SA.LiveTTS.uploadApplauseMp3(this)"></label>
                      ${hasCustomApplauseMp3() ? `<button type="button" class="b s d" onclick="SA.LiveTTS.clearApplauseMp3()">🗑</button>` : ''}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div style="padding:9px 10px;border-radius:11px;background:var(--cd-solid);border:1px solid var(--bd)">
              <div class="row-between" style="margin-bottom:6px">
                <b>➕ অতিরিক্ত কাস্টম MP3 / MP4 সাউন্ডবোর্ড (${(ST.customClips || []).length}টি)</b>
                <div class="row-gap">
                  <input id="sa-clip-lbl" placeholder="ক্লিপের নাম (যেমন: শঙ্খধ্বনি / ঢাক)" style="width:190px;min-height:30px;padding:3px 8px;margin:0;font-size:12px">
                  <label class="b s p" style="cursor:pointer">⬆ MP3/MP4 যোগ করুন<input type="file" accept="audio/*,video/mp4,.mp3,.mp4,.m4a,.wav,.ogg" style="display:none" onchange="SA.LiveTTS.uploadCustomClip(this)"></label>
                </div>
              </div>
              ${(ST.customClips || []).length ? `
                <div class="row-gap">
                  ${ST.customClips.map(cl => {
                    const isPl = ST.playingVaultKey === ('clip_' + cl.id);
                    return `<div style="display:inline-flex;align-items:center;gap:4px;padding:4px 7px;border-radius:10px;background:var(--pale);border:1px solid var(--bd)">
                      <button type="button" class="b s${isPl ? ' on' : ''}" style="min-height:28px;padding:2px 9px" onclick="SA.LiveTTS.playCustomClip('${SA.esc(cl.id)}')">${isPl ? '⏹' : '▶'} ${SA.esc(cl.label)}</button>
                      <button type="button" class="b s d" style="min-height:28px;padding:2px 6px" onclick="SA.LiveTTS.deleteCustomClip('${SA.esc(cl.id)}')" title="মুছুন">✕</button>
                    </div>`;
                  }).join('')}
                </div>` : `<div class="mu" style="font-size:12px">যেকোনো বাড়তি MP3 বা MP4 (যেমন: শঙ্খধ্বনি, ঢাক, স্বাগত গান বা নিজের রেকর্ড করা ঘোষণা) এখানে সেভ করে ১ ট্যাপে বাজাতে পারবেন।</div>`}
            </div>
          </div>` : ''}

        <!-- ট্যাব ৩: 💾 এক ট্যাবে ক্যাশ, প্রি-ক্যাশ, ক্যাশ ডাউনলোড ও ক্যাশ আপলোড -->
        ${p === 'cache' ? `
          <div style="margin-top:9px;padding-top:9px;border-top:1.5px dashed var(--bd)">
            <div style="padding:9px 11px;border-radius:11px;background:var(--pale);border:1px solid var(--bd);margin-bottom:8px">
              <div class="row-between">
                <div>
                  <b style="color:var(--h)">1️⃣ অফলাইন অডিও ক্যাশ স্ট্যাটাস</b>
                  <div class="mu" style="font-size:12px">
                    TTS ক্লিপ: <b>${cs.ttsCount}টি</b> • অডিও/MP3/MP4 ভল্ট: <b>${cs.mediaCount}টি</b> • মোট সাইজ: <b>${fmtBytesBn(cs.totalBytes)}</b>
                  </div>
                </div>
                <div class="row-gap">
                  <button type="button" class="b s" onclick="SA.LiveTTS.refreshCacheStats()">🔄 রিফ্রেশ</button>
                  <button type="button" class="b s d" onclick="SA.LiveTTS.clearTtsCacheOnly()">🧹 TTS ক্যাশ পরিষ্কার</button>
                </div>
              </div>
            </div>

            <div style="padding:9px 11px;border-radius:11px;background:var(--cd-solid);border:1px solid var(--bd);margin-bottom:8px">
              <b style="color:var(--h)">2️⃣ প্রি-ক্যাশ (অনুষ্ঠানের আগে অফলাইনে ডাউনলোড করে রাখুন)</b>
              <div class="mu" style="font-size:12px;margin:2px 0 7px">ইন্টারনেট থাকা অবস্থায় একবার প্রি-ক্যাশ করে নিলে মাঠে নেট ছাড়াই সমস্ত ঘোষণা ঝকঝকে স্টুডিও কণ্ঠে বাজবে।</div>
              <div class="row-gap">
                <button type="button" class="b s p" id="sa-cache-prog" onclick="SA.LiveTTS.preCacheAll('all')">${ST.caching ? `⚡ প্রি-ক্যাশ চলছে: ${ST.cacheDone}/${ST.cacheTotal}` : '🚀 সবকিছুর সম্পূর্ণ প্রি-ক্যাশ (খেলা + মঞ্চ)'}</button>
                <button type="button" class="b s" onclick="SA.LiveTTS.preCacheAll('sports')">🏅 শুধু খেলার প্রি-ক্যাশ</button>
                <button type="button" class="b s" onclick="SA.LiveTTS.preCacheAll('stage')">💐 শুধু অতিথি ও মঞ্চ প্রি-ক্যাশ</button>
              </div>
            </div>

            <div class="grid-2">
              <div style="padding:9px 11px;border-radius:11px;background:var(--cd-solid);border:1px solid var(--bd)">
                <b style="color:var(--h)">3️⃣ ক্যাশ ডাউনলোড ব্যাকআপ</b>
                <div class="mu" style="font-size:12px;margin:2px 0 7px">সমস্ত প্রি-ক্যাশ TTS অডিও ও আপলোড করা MP3/MP4 একটি ব্যাকআপ ফাইলে সেভ করে রাখুন।</div>
                <button type="button" class="b s p" onclick="SA.LiveTTS.exportAudioCacheBackup()">⬇️ ক্যাশ ব্যাকআপ ডাউনলোড (.sa-cache.json)</button>
              </div>
              <div style="padding:9px 11px;border-radius:11px;background:var(--cd-solid);border:1px solid var(--bd)">
                <b style="color:var(--h)">4️⃣ ক্যাশ আপলোড / রিস্টোর</b>
                <div class="mu" style="font-size:12px;margin:2px 0 7px">আগের ডাউনলোড করা ব্যাকআপ ফাইল অন্য ফোন বা ব্রাউজারে আপলোড করলেই সব অফলাইনে চালু হবে।</div>
                <label class="b s p" style="cursor:pointer">
                  ⬆️ ক্যাশ ব্যাকআপ আপলোড করুন
                  <input type="file" accept=".json,.sa-cache.json,application/json" style="display:none" onchange="SA.LiveTTS.importAudioCacheBackup(this)">
                </label>
              </div>
            </div>
          </div>` : ''}
      </div>`;
  }

  function renderFloatingSoundBar() {
    const modeLbl = ST.micMode === 'walkie' ? '⏺️ ওয়াকি-টকি' : ST.micMode === 'live_pa' ? '🎙️ লাইভ PA' : '🗣️ বলুন (AI)';
    const lowBat = ST.batteryPct !== null && ST.batteryPct <= 20 && !ST.batteryCharging;
    return `
      <div class="sa-float-bar" id="sa-float-sound-bar" role="toolbar" aria-label="তাৎক্ষণিক সাউন্ড ও মাইক কন্ট্রোল">
        <button type="button" class="b s${ST.micActive ? ' d' : ' p'}" onclick="SA.LiveTTS.openDirectMicModal(true)" title="ফোনে সরাসরি কথা বলে বা লিখে AI ঘোষণা করুন (${modeLbl})">${ST.micActive ? '🔴 মাইক চালু' : '🎙️ বলুন / লিখুন'}</button>
        <button type="button" class="b s${ST.playingVaultKey === 'slot_sanai' ? ' on' : ''}" onclick="SA.LiveTTS.sfx('sanai')" title="অতিথি বরণের সানাই ও মঙ্গলধ্বনি বাজান">🎺 সানাই</button>
        <button type="button" class="b s fb-clap" onclick="SA.LiveTTS.sfx('applause')" title="ঠিক মুহূর্তে হাততালি বাজান">👏 তালি</button>
        <button type="button" class="b s" onclick="SA.LiveTTS.sfx('bell')" title="বেল বাজান">🔔 বেল</button>
        <button type="button" class="b s" onclick="SA.LiveTTS.pauseResume()" title="ঘোষণা পজ বা চালু">${ST.paused ? '▶ চালু' : '⏯ পজ'}</button>
        <button type="button" class="b s d" onclick="SA.LiveTTS.smoothMuteAll()" title="০.৪ সেকেন্ডে মসৃণ ফেড-আউট করে সব আওয়াজ বন্ধ">🔇 মিউট</button>
        <span id="sa-fb-bat" class="badge err" style="display:${lowBat ? 'inline-flex' : 'none'};font-size:11px;padding:1px 6px">🪫 ${ST.batteryPct || 0}%</span>
        <span class="fb-pill" title="বর্তমান অবস্থা">${ST.speaking ? '🔊 ' + SA.esc(ST.nowPlayingTitle) : ST.micActive ? '🎙️ মাইক চালু' : '🎙️ রেডি'}</span>
      </div>`;
  }

  function findAthleteClash(athlete, currentEvItem) {
    if (!athlete || !currentEvItem) return '';
    const otherEvs = (athlete.events || []).filter(e => e !== currentEvItem[2]);
    if (!otherEvs.length) return '';
    const busy = [];
    otherEvs.forEach(oe => {
      const st = SA.Rules.getEventStatus(athlete.cat, athlete.sec || '', oe);
      if (st === 'calling' || st === 'running') {
        busy.push(`${oe} (${st === 'running' ? 'চলছে' : 'কলিং'})`);
      }
    });
    if (busy.length) return `⚠️ অন্য ইভেন্টে ব্যস্ত: ${busy.join(', ')}`;
    return `২য় ইভেন্ট: ${otherEvs.join(', ')}`;
  }

  function renderCallingCenter() {
    const allEv = SA.Rules.allEvents();
    const list1 = eventsInPipeTab(allEv, 'call1');
    const list2 = eventsInPipeTab(allEv, 'call2');
    const list3 = eventsInPipeTab(allEv, 'call3');
    const list4 = eventsInPipeTab(allEv, 'active');

    const tabMap = { call1: list1, call2: list2, call3: list3, active: list4 };
    const curTabList = tabMap[ST.pipeTab] || list1;

    // ঘোষণা চলাকালীন যে ইভেন্টটি ঘোষণা হচ্ছে তার তালিকাই খোলা থাকবে (অন্য তালিকায় সরে যাবে না)
    let activeObj = null;
    if (ST.speaking && ST.announcingEvKey) {
      const aIdx = allEv.findIndex(x => evKeyOf(x) === ST.announcingEvKey);
      if (aIdx >= 0) {
        const ax = allEv[aIdx];
        activeObj = {
          item: ax,
          idx: aIdx,
          key: ST.announcingEvKey,
          stage: getEventPipeStage(ax[0], ax[1], ax[2]),
          rec: ST.calls[ST.announcingEvKey] || {},
          meta: SA.Rules.eventScheduleMeta(ax[0], ax[1], ax[2])
        };
      }
    }
    if (!activeObj) {
      activeObj = curTabList.find(o => o.key === ST.evKey) || curTabList[0] || null;
    }
    if (activeObj) {
      ST.evIdx = activeObj.idx;
      ST.evKey = activeObj.key;
    }

    const item = activeObj ? activeObj.item : null;
    const aths = item ? athletesForEvent(item) : [];
    const evName = item ? item[2] : '';
    const presentCnt = item ? aths.filter(a => isAthletePresent(item, a.id)).length : 0;
    const allPresent = item && aths.length > 0 && presentCnt === aths.length;
    const curPosInTab = activeObj ? curTabList.findIndex(o => o.key === activeObj.key) : -1;
    const prevInTab = curPosInTab > 0 ? curTabList[curPosInTab - 1] : null;
    const nextInTab = (curPosInTab >= 0 && curPosInTab < curTabList.length - 1) ? curTabList[curPosInTab + 1] : null;
    const curRec = activeObj ? activeObj.rec : {};
    const curMeta = activeObj ? activeObj.meta : null;

    const nowMs = Date.now();
    const remainSec = ST.callTimerEnd > nowMs ? Math.ceil((ST.callTimerEnd - nowMs) / 1000) : 0;
    const timerExpired = ST.callTimerEnd > 0 && remainSec === 0;
    const fmtCd = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

    const isTrack = item ? SA.Rules.zoneOf(item[0], item[2]) === 'track' : false;
    const heatSize = Math.max(4, Math.min(10, Number(ST.heatSize) || 8));
    const heats = [];
    if (aths.length) {
      for (let i = 0; i < aths.length; i += heatSize) heats.push(aths.slice(i, i + heatSize));
    }

    const tlEvs = SA.Rules.getScheduleTimeline(false).filter(x => x.kind === 'event');
    const doneCnt = tlEvs.filter(x => x.status === 'done').length;
    const zones = SA.EVENTS.ZONES || [];
    const zoneCards = zones.map(z => {
      const zList = tlEvs.filter(x => (x.zone || SA.Rules.zoneOf(x.cat, x.ev)) === z.id);
      const active = zList.find(x => x.status === 'running' || x.status === 'calling');
      const nextP = zList.find(x => x.status === 'pending');
      const zDone = zList.filter(x => x.status === 'done').length;
      const jumpTarget = active || nextP;
      return `
        <div class="stat-card" style="padding:8px 10px;cursor:${jumpTarget ? 'pointer' : 'default'}"${jumpTarget ? ` onclick="SA.LiveTTS.selectEventByKey('${SA.esc(jumpTarget.cat)}','${SA.esc(jumpTarget.sec || '')}','${SA.esc(jumpTarget.ev)}')"` : ''}>
          <div class="row-between" style="margin-bottom:3px">
            <b style="font-size:12.5px;color:var(--h)">${z.icon} ${SA.esc(z.label.split(' ')[0])}</b>
            <span class="badge ${zDone === zList.length && zList.length ? 'ok' : ''}" style="font-size:11px">${zDone}/${zList.length}</span>
          </div>
          <div style="font-size:12px">
            ${active
              ? `<div style="color:${active.status === 'running' ? '#1d4ed8' : 'var(--warn)'};font-weight:700">${active.status === 'running' ? '🔵 চলছে' : '🟡 কলিং'}: #${active.seqNo} ${SA.esc(active.ev)}</div>`
              : `<div class="mu">কোনো সক্রিয় ইভেন্ট নেই</div>`}
            ${nextP
              ? `<div class="mu" style="margin-top:2px">⏭️ পরের: <b>#${nextP.seqNo} ${SA.esc(nextP.ev)}</b></div>`
              : `<div style="color:var(--ok);font-size:11.5px;font-weight:700;margin-top:2px">✅ সব সম্পন্ন</div>`}
          </div>
        </div>`;
    }).join('');

    const fmtEvName = x => `${SA.Rules.catLabel(x[0])}${x[1] ? ' ' + SA.Rules.secLabel(x[0], x[1], false) : ''} — ${x[2]}`;
    const banner = ST.lastMovedBanner;

    let stagePanel = '';
    if (ST.pipeTab === 'active') {
      stagePanel = `
        <div class="unit-card" style="border-color:var(--ok)">
          <div class="row-between" style="margin-bottom:8px">
            <div>
              <h3 style="margin:0">4️⃣ মাঠে চলছে ও সম্পন্ন ইভেন্ট তালিকা</h3>
              <div class="mu">৩য় কল হওয়া ইভেন্টগুলো এখানে থাকবে—শেষ হলে ১ ট্যাপে «সম্পন্ন» বা «ফলাফল ঘোষণা» করুন।</div>
            </div>
            <span class="badge ok">✅ সম্পন্ন: ${list4.filter(o => o.stage === 'done').length} / ${allEv.length}</span>
          </div>
          ${list4.length ? `
            <div class="tw">
              <table>
                <tr><th style="width:7%">ক্রম</th><th>ইভেন্ট ও বিভাগ</th><th style="width:12%">অবস্থা</th><th style="width:36%">অ্যাকশন</th></tr>
                ${list4.map(o => {
                  const isDone = o.stage === 'done';
                  return `<tr style="${isDone ? 'opacity:0.68' : ''}">
                    <td style="text-align:center"><b>#${o.meta ? o.meta.seqNo : o.idx + 1}</b></td>
                    <td><b>${SA.esc(o.item[2])}</b> <span class="badge">${SA.esc(SA.Rules.catLabel(o.item[0]))}${o.item[1] ? ' ' + SA.esc(SA.Rules.secLabel(o.item[0], o.item[1], false)) : ''}</span>${o.rec.c3At ? `<br><span class="mu" style="font-size:11.5px">🏁 ৩য় কল: ${fmtMinsAgo(o.rec.c3At)}</span>` : ''}</td>
                    <td style="text-align:center"><span class="badge ${isDone ? 'ok' : 'info'}">${isDone ? '✅ সম্পন্ন' : '🔵 চলছে'}</span></td>
                    <td style="white-space:nowrap">
                      ${!isDone
                        ? `<button type="button" class="b s p" onclick="SA.LiveTTS.setEventPipeStage('${SA.esc(o.key)}','done')">✅ সম্পন্ন মার্ক</button>`
                        : `<button type="button" class="b s" onclick="SA.LiveTTS.setEventPipeStage('${SA.esc(o.key)}','running')">↩ চলছে করুন</button>`}
                      <button type="button" class="b s" onclick="SA.LiveTTS.repeatCallForKey('${SA.esc(o.key)}',3)" title="আবার ৩য় কল দিন">🔁 ৩য় কল</button>
                      <button type="button" class="b s" onclick="SA.LiveTTS.announceResultForKey('${SA.esc(o.key)}')" title="ফলাফল ঘোষণা করুন">🏆 ফলাফল</button>
                      <button type="button" class="b s" onclick="SA.LiveTTS.setEventPipeStage('${SA.esc(o.key)}','call3')" title="৩য় কল তালিকায় ফেরান">↩ ৩য় কল</button>
                    </td>
                  </tr>`;
                }).join('')}
              </table>
            </div>` : `<p class="mu">এখনও কোনো ইভেন্ট মাঠে শুরু হয়নি। <b>«3️⃣ ৩য় কল»</b> ট্যাব থেকে ভেন্যু ও জাজ রেডি ঘোষণা করলেই এখানে চলে আসবে।</p>`}
        </div>`;
    } else if (!activeObj) {
      const emptyMsg = ST.pipeTab === 'call1'
        ? '🎉 দারুণ! মাস্টার শিডিউলের সমস্ত ইভেন্টের ১ম কল দেওয়া হয়ে গেছে। এখন <b>«2️⃣ ২য় কল ও উপস্থিতি»</b> ট্যাবে যান।'
        : ST.pipeTab === 'call2'
          ? 'এখন ২য় কলের অপেক্ষায় কোনো ইভেন্ট নেই। <b>«1️⃣ ১ম কল বাকি»</b> ট্যাব থেকে ১ম কল দিলেই সেটি স্বয়ংক্রিয়ভাবে এখানে চলে আসবে।'
          : 'এখন ৩য় কলের অপেক্ষায় কোনো ইভেন্ট নেই। <b>«2️⃣ ২য় কল ও উপস্থিতি»</b> ট্যাবে ২য় কল দিলে বা সবাই উপস্থিত হলে সেটি এখানে চলে আসবে।';
      stagePanel = `<div class="unit-card"><p class="mu" style="margin:6px 0">${emptyMsg}</p></div>`;
    } else {
      const stageColor = ST.pipeTab === 'call1' ? 'var(--pri)' : ST.pipeTab === 'call2' ? '#d97706' : '#dc2626';
      const stageHeading = ST.pipeTab === 'call1'
        ? '1️⃣ ১ম কল — পরবর্তী ইভেন্ট (১ম কল দিলেই অটো ২য় কল লিস্টে যাবে ও পরের ইভেন্ট আসবে)'
        : ST.pipeTab === 'call2'
          ? '2️⃣ ২য় কল ও উপস্থিতি — ১ম কল হয়ে যাওয়া ইভেন্ট (প্রতিযোগীরা এলে উপস্থিতি নিয়ে ২য় কল দিন)'
          : '3️⃣ ৩য় কল: ভেন্যু ও জাজ রেডি — ২য় কল সম্পন্ন / সবাই উপস্থিত ইভেন্ট';

      stagePanel = `
        <div class="unit-card" id="sa-pipe-active-card" style="border-color:${stageColor}">
          <div class="row-between" style="margin-bottom:6px">
            <span class="mu" style="font-weight:800;color:var(--h)">${stageHeading}</span>
            ${ST.pipeTab === 'call1' ? `
              <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;font-size:12px;font-weight:700;color:var(--h)">
                <input type="checkbox" style="width:15px;height:15px;min-height:15px;margin:0;accent-color:var(--pri)"${ST.autoAdvanceCall1 ? ' checked' : ''} onchange="SA.LiveTTS.setAutoAdvanceCall1(this.checked)">
                <span>১ম কলের পর অটো পরের ইভেন্টে যান</span>
              </label>` : ''}
          </div>

          <div class="row-between" style="padding:9px 11px;border-radius:12px;background:var(--pale);border:1.5px solid var(--acc);margin-bottom:8px;gap:8px">
            <button type="button" class="b s" onclick="SA.LiveTTS.selectPipeKey('${prevInTab ? SA.esc(prevInTab.key) : ''}')"${!prevInTab ? ' disabled' : ''}>◀️ আগের</button>
            <div style="text-align:center;flex:1;min-width:170px">
              <div style="font-size:16px;font-weight:800;color:var(--h)">
                ${curMeta ? `<span class="badge info">#${curMeta.seqNo} • ${SA.esc(curMeta.displayTime)}</span> ` : ''}${SA.esc(fmtEvName(item))}
              </div>
              <div class="mu" style="font-size:12px;margin-top:2px">
                প্রতিযোগী: <b>${aths.length} জন</b> • উপস্থিত: <b>${presentCnt}/${aths.length}</b>
                ${curRec.c1Count ? ` • <span class="badge ok" style="font-size:11px">১ম কল ×${curRec.c1Count}${curRec.c1At ? ' (' + fmtMinsAgo(curRec.c1At) + ')' : ''}</span>` : ''}
                ${curRec.c2Count ? ` • <span class="badge warn" style="font-size:11px">২য় কল ×${curRec.c2Count}${curRec.c2At ? ' (' + fmtMinsAgo(curRec.c2At) + ')' : ''}</span>` : ''}
              </div>
            </div>
            <button type="button" class="b s" onclick="SA.LiveTTS.selectPipeKey('${nextInTab ? SA.esc(nextInTab.key) : ''}')"${!nextInTab ? ' disabled' : ''}>পরের ▶️</button>
          </div>

          <div class="row-gap" style="margin-bottom:8px">
            ${ST.pipeTab === 'call1' ? `
              <button type="button" class="b p" data-key="${SA.esc(activeObj.key)}" onclick="SA.LiveTTS.triggerCall(1,false,this.dataset.key)">📢 ১ম কল দিন (সবাই) → ২য় কল লিস্টে যাবে</button>
              <button type="button" class="b s" data-key="${SA.esc(activeObj.key)}" onclick="SA.LiveTTS.triggerCall(1,true,this.dataset.key)">➕ কিউ-তে যোগ</button>
              <button type="button" class="b s" data-key="${SA.esc(activeObj.key)}" onclick="SA.LiveTTS.previewNextCallInBox(1,this.dataset.key)">🔀 স্ক্রিপ্ট</button>
              <button type="button" class="b s" data-key="${SA.esc(activeObj.key)}" onclick="SA.LiveTTS.downloadCurrentCallMp3(this.dataset.key)">⬇ MP3</button>
            ` : ST.pipeTab === 'call2' ? `
              ${allPresent
                ? `<button type="button" class="b" style="background:linear-gradient(155deg,#16a34a,#15803d);color:#fff;border-color:#86efac" data-key="${SA.esc(activeObj.key)}" onclick="SA.LiveTTS.sendReadyToCall3(this.dataset.key)">✅ সবাই উপস্থিত (${presentCnt}/${aths.length}) → সরাসরি ৩য় কলে পাঠান ⏭️</button>`
                : `<button type="button" class="b p" data-key="${SA.esc(activeObj.key)}" onclick="SA.LiveTTS.triggerCall(2,false,this.dataset.key)">📣 ২য় কল দিন (অনুপস্থিত ${aths.length - presentCnt} জন) → ৩য় কলে যাবে</button>`}
              <button type="button" class="b s" data-key="${SA.esc(activeObj.key)}" onclick="SA.LiveTTS.repeatCallForKey(this.dataset.key,1)" title="২য় কল তালিকায় রেখেই আরেকবার ১ম কল ঘোষণা করবে">🔁 পুনরায় ১ম কল</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.scanAttendanceQr()">📷 QR উপস্থিতি</button>
              ${ST.lastAttUndo ? `<button type="button" class="b s" onclick="SA.LiveTTS.undoAtt()">↩ আনডু</button>` : ''}
              <button type="button" class="b s" data-key="${SA.esc(activeObj.key)}" onclick="SA.LiveTTS.setEventPipeStage(this.dataset.key,'call1')" title="ভুলে এগিয়ে গেলে ১ম কল তালিকায় ফেরান">↩ ১ম কলে ফেরান</button>
            ` : `
              <button type="button" class="b d" data-key="${SA.esc(activeObj.key)}" onclick="SA.LiveTTS.triggerCall(3,false,this.dataset.key)">🏁 ৩য় কল দিন: ভেন্যু ও জাজ রেডি → মাঠে শুরু</button>
              <button type="button" class="b s" data-key="${SA.esc(activeObj.key)}" onclick="SA.LiveTTS.repeatCallForKey(this.dataset.key,2)" title="৩য় কল তালিকায় রেখেই আরেকবার ২য় কল দিন">🔁 পুনরায় ২য় কল</button>
              <button type="button" class="b s" data-key="${SA.esc(activeObj.key)}" onclick="SA.LiveTTS.setEventPipeStage(this.dataset.key,'call2')" title="২য় কল তালিকায় ফেরান">↩ ২য় কলে ফেরান</button>
              <button type="button" class="b s" data-key="${SA.esc(activeObj.key)}" onclick="SA.LiveTTS.previewNextCallInBox(3,this.dataset.key)">🔀 স্ক্রিপ্ট</button>
              <button type="button" class="b s" data-key="${SA.esc(activeObj.key)}" onclick="SA.LiveTTS.downloadCurrentCallMp3(this.dataset.key)">⬇ MP3</button>
            `}
          </div>

          <div class="row-between" style="padding:5px 9px;border-radius:9px;background:var(--pale);border:1px solid var(--bd);font-size:12px;margin-bottom:7px">
            <span>📍 <b>${SA.esc(eventVenueInfo(item[0], item[2]).spot)}</b> • বিচারক: <b>${SA.esc(eventVenueInfo(item[0], item[2]).judgeRole)}</b></span>
            <span class="mu">${ST.dest === 'field' ? '🏟️ সরাসরি মাঠ' : '📢 কলিং রুম'} • ${ST.withNames ? 'নামসহ' : 'সংক্ষিপ্ত'}</span>
          </div>

          ${(ST.pipeTab === 'call3' || isTrack || heats.length > 1) && aths.length ? `
            <div style="margin:6px 0 8px;padding:8px 10px;border-radius:11px;background:var(--pale);border:1px dashed var(--acc)">
              <div class="row-between" style="margin-bottom:5px">
                <b style="font-size:12.5px;color:var(--h)">🏃 হিট ও লেন অ্যালটমেন্ট (${heats.length}টি হিট • প্রতি হিটে সর্বোচ্চ ${heatSize} লেন)</b>
                <select style="width:auto;min-height:26px;padding:1px 6px;margin:0;font-size:11.5px" onchange="SA.LiveTTS.setHeatSize(+this.value)">
                  ${[6, 8, 10].map(n => `<option value="${n}"${heatSize === n ? ' selected' : ''}>প্রতি হিটে ${n} লেন</option>`).join('')}
                </select>
              </div>
              <div class="row-gap">
                ${heats.map((hList, hIdx) => `<button type="button" class="b s p" data-key="${SA.esc(activeObj.key)}" onclick="SA.LiveTTS.announceHeat(${hIdx},this.dataset.key)">🔊 হিট-${hIdx + 1} লেনসহ ডাকুন (${hList.length} জন)</button>`).join('')}
              </div>
            </div>` : ''}

          ${(ST.pipeTab === 'call1' || ST.pipeTab === 'call2' || ST.pipeTab === 'call3' || aths.length) ? `
            <details open style="margin:6px 0">
              <summary style="position:sticky;top:0;z-index:10;background:var(--cd-solid);border-bottom:2px solid ${ST.speaking && ST.announcingEvKey === activeObj.key ? '#e11d48' : 'var(--acc)'};cursor:pointer;font-weight:800;font-size:13px;color:var(--h);padding:7px 8px;border-radius:8px 8px 0 0">
                ${ST.speaking && ST.announcingEvKey === activeObj.key ? `🔊 এখন ঘোষণা হচ্ছে: ${SA.esc(ST.announcingLabel || fmtEvName(item))} • ` : `📋 ${SA.esc(fmtEvName(item))} — `}প্রতিযোগী তালিকা (${presentCnt}/${aths.length} জন উপস্থিত)
              </summary>
              ${aths.length ? `
                <div class="tw" style="margin-top:6px">
                  <table>
                    <tr><th>চেস্ট</th><th>প্রতিযোগী ও ক্ল্যাশ চেক</th><th>অবস্থা (সিঙ্কড)</th><th>অ্যাকশন</th></tr>
                    ${aths.map(a => {
                      const isP = isAthletePresent(item, a.id);
                      const clashTxt = findAthleteClash(a, item);
                      const isHotClash = clashTxt.startsWith('⚠️');
                      return `<tr style="${isHotClash && !isP ? 'background:rgba(225,29,72,0.08)' : ''}">
                        <td><b>#${SA.esc(a.chest || '-')}</b></td>
                        <td>
                          <b>${SA.esc(a.name)}</b>${a.name_bn ? ' (' + SA.esc(a.name_bn) + ')' : ''}
                          ${clashTxt ? `<br><span class="badge ${isHotClash ? 'err' : 'info'}" style="font-size:11px;margin-top:2px">${SA.esc(clashTxt)}</span>` : ''}
                        </td>
                        <td><span class="badge ${isP ? 'ok' : 'warn'}">${isP ? '✓ উপস্থিত' : '⏳ অপেক্ষমাণ'}</span></td>
                        <td style="white-space:nowrap">
                          <button type="button" class="b s${isP ? '' : ' p'}" onclick="SA.LiveTTS.toggleAtt('${SA.esc(a.id)}','${SA.esc(evName)}')">${isP ? 'অনুপস্থিত' : '✓ উপস্থিত'}</button>
                          <button type="button" class="b s" data-key="${SA.esc(activeObj.key)}" onclick="SA.LiveTTS.callSingleAthlete('${SA.esc(a.id)}',this.dataset.key)">🔊 ডাকুন</button>
                        </td>
                      </tr>`;
                    }).join('')}
                  </table>
                </div>` : '<p class="mu">এই ইভেন্টে এখনো কোনো প্রতিযোগী নেই।</p>'}
            </details>` : ''}

          ${curTabList.length > 1 ? `
            <div style="margin-top:10px;padding-top:8px;border-top:1px dashed var(--bd)">
              <div class="mu" style="font-weight:800;color:var(--h);margin-bottom:4px">
                📑 এই ধাপে থাকা সব ইভেন্ট (${curTabList.length}টি — যেকোনোটিতে ট্যাপ করে নির্বাচন করুন):
              </div>
              <div class="pipe-queue-list">
                ${curTabList.map(o => {
                  const isSel = o.key === activeObj.key;
                  const oAths = athletesForEvent(o.item);
                  const oPres = oAths.filter(a => isAthletePresent(o.item, a.id)).length;
                  const oAllP = oAths.length > 0 && oPres === oAths.length;
                  return `
                    <div class="pipe-row${isSel ? ' active' : ''}" data-key="${SA.esc(o.key)}" onclick="SA.LiveTTS.selectPipeKey(this.dataset.key,true)">
                      <div style="min-width:0;flex:1">
                        <div style="font-weight:800;font-size:13.5px;color:var(--tx)">
                          #${o.meta ? o.meta.seqNo : o.idx + 1} • ${SA.esc(fmtEvName(o.item))}
                          ${isSel ? ' <span class="badge info" style="font-size:10.5px">চালু</span>' : ''}
                          ${oAllP && ST.pipeTab === 'call2' ? ' <span class="badge ok" style="font-size:10.5px">✓ সবাই উপস্থিত</span>' : ''}
                        </div>
                        <div class="mu" style="font-size:11.5px">
                          ${o.meta ? '⏰ ' + SA.esc(o.meta.displayTime) + ' • ' : ''}উপস্থিত: ${oPres}/${oAths.length}
                          ${o.rec.c1At && ST.pipeTab === 'call2' ? ' • ১ম কল: ' + fmtMinsAgo(o.rec.c1At) + (o.rec.c1Count > 1 ? ` (×${o.rec.c1Count})` : '') : ''}
                          ${o.rec.c2At && ST.pipeTab === 'call3' ? ' • ২য় কল: ' + fmtMinsAgo(o.rec.c2At) : ''}
                        </div>
                      </div>
                      <div class="row-gap" onclick="event.stopPropagation()">
                        ${ST.pipeTab === 'call1' ? `<button type="button" class="b s p" data-key="${SA.esc(o.key)}" onclick="SA.LiveTTS.triggerCallForKey(this.dataset.key,1,false)">📢 ১ম কল</button>` : ''}
                        ${ST.pipeTab === 'call2' ? `<button type="button" class="b s" data-key="${SA.esc(o.key)}" onclick="SA.LiveTTS.repeatCallForKey(this.dataset.key,1)" title="পুনরায় ১ম কল">🔁 ১ম</button><button type="button" class="b s p" data-key="${SA.esc(o.key)}" onclick="SA.LiveTTS.triggerCallForKey(this.dataset.key,2,false)">📣 ২য় কল</button>` : ''}
                        ${ST.pipeTab === 'call3' ? `<button type="button" class="b s d" data-key="${SA.esc(o.key)}" onclick="SA.LiveTTS.triggerCallForKey(this.dataset.key,3,false)">🏁 ৩য় কল</button>` : ''}
                      </div>
                    </div>`;
                }).join('')}
              </div>
            </div>` : ''}
        </div>`;
    }

    return `
      ${renderVoiceStudioBar()}

      ${(() => {
        const allDates = (SA.SchedDates && SA.SchedDates.getAllDates) ? SA.SchedDates.getAllDates() : [];
        if (!allDates.length) return '';
        const curD = getActiveCallDateFilter();
        return `
        <div class="row-gap" style="margin:6px 0 6px;padding:6px 9px;border-radius:10px;background:var(--pale);border:1px solid var(--acc);align-items:center">
          <span class="mu" style="font-size:12px;font-weight:800;color:var(--h)">📅 দিনের তালিকা:</span>
          <button type="button" class="b s${curD === 'all' ? ' on' : ''}" onclick="SA.LiveTTS.setCallDateFilter('all')" style="min-height:28px;padding:2px 9px;font-size:12px">সব দিন</button>
          ${allDates.map((d, di) => `<button type="button" class="b s${curD === d ? ' on' : ''}" onclick="SA.LiveTTS.setCallDateFilter('${SA.esc(d)}')" style="min-height:28px;padding:2px 9px;font-size:12px">দিন ${di + 1}: ${SA.esc(SA.SchedDates.fmt(d))}</button>`).join('')}
        </div>`;
      })()}

      <!-- ৪-ধাপের ধারাবাহিক কলিং পাইপলাইন ট্যাব বার -->
      <div class="pipe-tabs" role="tablist">
        <button type="button" class="pipe-tab${ST.pipeTab === 'call1' ? ' on' : ''}" onclick="SA.LiveTTS.setPipeTab('call1')">
          <span>1️⃣ ১ম কল বাকি</span>
          <span class="pt-cnt">${list1.length}</span>
        </button>
        <button type="button" class="pipe-tab${ST.pipeTab === 'call2' ? ' on' : ''}" onclick="SA.LiveTTS.setPipeTab('call2')">
          <span>2️⃣ ২য় কল ও উপস্থিতি</span>
          <span class="pt-cnt">${list2.length}</span>
        </button>
        <button type="button" class="pipe-tab${ST.pipeTab === 'call3' ? ' on' : ''}" onclick="SA.LiveTTS.setPipeTab('call3')">
          <span>3️⃣ ৩য় কল: ভেন্যু ও জাজ</span>
          <span class="pt-cnt">${list3.length}</span>
        </button>
        <button type="button" class="pipe-tab${ST.pipeTab === 'active' ? ' on' : ''}" onclick="SA.LiveTTS.setPipeTab('active')">
          <span>4️⃣ চলছে / সম্পন্ন</span>
          <span class="pt-cnt">${list4.length}</span>
        </button>
      </div>
      <div class="row-between" style="margin:6px 0 8px;gap:8px;flex-wrap:wrap">
        <span class="mu" style="font-size:12px">📢 কলিং করা ইভেন্ট: <b>${Object.keys(ST.calls || {}).length}টি</b></span>
        <div class="row-gap" style="gap:6px">
          <button type="button" class="b s p" onclick="SA.LiveTTS.scanEventQrForCalling()" title="ইভেন্ট QR স্ক্যান করে সরাসরি সেই ইভেন্টে যান">📷 ইভেন্ট QR স্ক্যান</button>
          <button type="button" class="b s" onclick="SA.LiveTTS.scanAttendanceQr()" title="চেস্ট কার্ড QR স্ক্যান করে উপস্থিতি নিন">📷 চেস্ট QR</button>
          <button type="button" class="b s ${ST.callingLocked ? 'd' : ''}" onclick="SA.LiveTTS.toggleCallingLock()" title="ভুলবশত রিসেট আটকাতে পিন দিয়ে লক/আনলক করুন">${ST.callingLocked ? '🔒 লকড (খুলুন PIN)' : '🔓 লক করুন'}</button>
          <button type="button" class="b s d" onclick="SA.LiveTTS.resetAllCalling()" title="সব ইভেন্টকে ১ম কলে (মাস্টার শিডিউল অনুযায়ী) ফিরিয়ে আনুন"${ST.callingLocked ? ' disabled' : ''}>🔄 সব রিসেট (PIN)</button>
        </div>
      </div>

      ${banner ? `
        <div class="alert-box ok" style="margin:4px 0 8px;padding:7px 10px">
          <div class="row-between">
            <span>✅ <b>${SA.esc(banner.label)}</b> → <b>${banner.toStage === 'call2' ? '২য় কল ও উপস্থিতি' : banner.toStage === 'call3' ? '৩য় কল (ভেন্যু ও জাজ)' : 'মাঠে চলছে'}</b> তালিকায় গেছে।</span>
            <div class="row-gap">
              ${banner.callNo ? `<button type="button" class="b s" onclick="SA.LiveTTS.repeatCallForKey('${SA.esc(banner.evKey)}',${banner.callNo})">🔁 আবার ${banner.callNo}ম কল দিন</button>` : ''}
              <button type="button" class="b s" onclick="SA.LiveTTS.setEventPipeStage('${SA.esc(banner.evKey)}','${SA.esc(banner.fromStage)}');SA.LiveTTS.clearMovedBanner()">↩ আগের ধাপে ফেরান</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.clearMovedBanner()">✕</button>
            </div>
          </div>
        </div>` : ''}

      ${(remainSec > 0 || timerExpired) ? `
        <div class="alert-box ${timerExpired ? 'err' : 'ok'}" style="margin:4px 0 8px;padding:7px 10px">
          <div class="row-between">
            <span id="sa-call-timer-lbl">${timerExpired ? `⏰ <b>২য় কলের সময় হয়েছে!</b> (${SA.esc(ST.callTimerEv)})` : `⏱️ ২য় কল রিমাইন্ডার (${SA.esc(ST.callTimerEv)}): বাকি <b id="sa-call-timer-val">${fmtCd(remainSec)}</b>`}</span>
            <div class="row-gap">
              ${timerExpired ? `<button type="button" class="b s p" onclick="SA.LiveTTS.clearCallTimer();SA.LiveTTS.setPipeTab('call2')">📣 ২য় কল ট্যাবে যান</button>` : ''}
              <button type="button" class="b s" onclick="SA.LiveTTS.clearCallTimer()">✕ বন্ধ</button>
            </div>
          </div>
        </div>` : ''}

      ${stagePanel}

      <div class="row-between" style="margin-top:8px;padding:7px 10px;border-radius:11px;background:var(--pale);border:1px solid var(--bd)">
        <span class="badge ok">✅ মোট সম্পন্ন: ${doneCnt}/${tlEvs.length} ইভেন্ট</span>
        <div class="row-gap">
          <button type="button" class="b s${ST.showZoneBoard ? ' on' : ''}" onclick="SA.LiveTTS.toggleZoneBoard()">🚦 ৪-জোন বোর্ড ${ST.showZoneBoard ? '▲' : '▼'}</button>
          <button type="button" class="b s" onclick="SA.LiveTTS.setSportsViewMode('setup')">⚙️ খেলার পূর্ব-সেটিংস</button>
        </div>
      </div>
      ${ST.showZoneBoard ? `
        <div class="unit-card" style="padding:10px 12px;margin-top:6px">
          <div class="grid-4">${zoneCards}</div>
        </div>` : ''}`;
  }


  function getAllPrizePresenters() {
    const out = [];
    const seen = new Set();
    const pushOne = (id, name, role, source) => {
      const nm = String(name || '').trim();
      if (!nm) return;
      const rl = String(role || '').trim();
      const k = (nm + '|' + rl).toLowerCase();
      if (seen.has(k)) return;
      seen.add(k);
      out.push({ id, name: nm, role: rl, source });
    };
    try {
      const stageGuests = (SA.StageProgram && SA.StageProgram.getGuests) ? SA.StageProgram.getGuests() : [];
      stageGuests.forEach((g, idx) => pushOne('sg_' + idx, g.name, g.designation || g.role || 'অতিথি', 'stage'));
    } catch (_e) {}
    (ST.prizeExtraPresenters || []).forEach(p => pushOne(p.id, p.name, p.role || '', 'custom'));
    if (!out.length) {
      pushOne('def_0', ST.guestName || 'মাননীয় প্রধান অতিথি মহাশয়', '', 'default');
    }
    return out;
  }

  function getActivePrizePresenter() {
    const list = getAllPrizePresenters();
    const found = list.find(p => p.id === ST.prizePresenterKey) || list[0];
    if (found && ST.prizePresenterKey !== found.id) {
      ST.prizePresenterKey = found.id;
    }
    return found || { id: 'def_0', name: ST.guestName || 'মাননীয় প্রধান অতিথি', role: '' };
  }

  function formatPresenterSpoken(p) {
    if (!p) return 'মাননীয় প্রধান অতিথি';
    const rl = String(p.role || '').trim();
    const nm = toBnSchoolOrName(p.name || '');
    return rl ? `${rl}, ${nm}` : nm;
  }

  function formatPrizeWinnersStr(resObj, orderMode) {
    if (!resObj || !Array.isArray(resObj.winners) || !resObj.winners.length) return '';
    const posMap = { 1: 'প্রথম স্থান', 2: 'দ্বিতীয় স্থান', 3: 'তৃতীয় স্থান', 4: 'চতুর্থ স্থান' };
    const sorted = resObj.winners.slice().sort((a, b) =>
      orderMode === '123' ? (a.pos - b.pos) : (b.pos - a.pos)
    );
    const skipSchool = isIntraEventMode();
    return sorted.map(w => {
      const nm = w.name_bn || toBnSchoolOrName(w.name);
      const sch = (!skipSchool && w.school) ? `, ${toBnSchoolOrName(w.school)}` : '';
      return `${posMap[w.pos] || (w.pos + 'ম স্থান')} অধিকার করেছে, চেস্ট নম্বর ${w.chest || ''}, ${nm}${sch}।`;
    }).join(' [বিরতি] ');
  }

  function pickPrizeStepVar(stepKey) {
    const bank = PRIZE_STEP_VARIATIONS[stepKey] || [];
    if (!bank.length) return '';
    const cur = (Number(ST.prizeVarIdx[stepKey]) + 1) % bank.length;
    ST.prizeVarIdx[stepKey] = cur;
    return bank[cur];
  }

  /* নতুন ডেডিকেটেড সাব-ট্যাব: ২-মোড ফলাফল ও পুরস্কার ঘোষণা কেন্দ্র (বালিকা-প্রথম ক্রম + লাইভ এন্ট্রি/মাস্টার ক্রম) */
  function renderResultsAnnounceHub() {
    const ordered = getOrderedResultsForAnnounce();
    const pendingRes = ordered.filter(r => !ST.resDoneMap[r.id]);
    const hiddenRes = ordered.filter(r => ST.resDoneMap[r.id]);
    let curIdx = pendingRes.findIndex(r => String(r.id) === String(ST.resCurId));
    if (curIdx < 0) curIdx = 0;
    const cur = pendingRes[curIdx] || null;
    if (cur) ST.resCurId = String(cur.id);
    const doneCnt = hiddenRes.length;
    const catSecLbl = r => `${SA.Rules.catLabel(r.cat)}${r.sec ? ' ' + SA.Rules.secLabel(r.cat, r.sec) : ''}`;
    const orderBadge = ST.resMode === 'prize'
      ? (ST.resPrizeOrder === 'boys_first' ? '👦 বালক আগে ক্রম' : '👧 বালিকা আগে ক্রম')
      : (ST.resLiveOrder === 'master' ? '📅 মাস্টার শিডিউল ক্রম' : '🆕 নতুন এন্ট্রি ক্রম');

    return `
      ${renderVoiceStudioBar()}

      <div class="unit-card" style="border-color:var(--acc);padding:11px 12px">
        <div class="row-between" style="margin-bottom:6px">
          <div class="row-gap">
            <b style="color:var(--h);font-size:14.5px">🏆 ফলাফল ও পুরস্কার ঘোষণা (বাকি: ${pendingRes.length}টি)</b>
            <span class="badge info">${orderBadge}</span>
            <button type="button" class="b s${ST.resultRoyalBgm ? ' on' : ''}" onclick="SA.LiveTTS.toggleResultRoyalBgm()" title="ফলাফল ও পুরস্কার ঘোষণার সময় রাজকীয় ব্যাকগ্রাউন্ড মিউজিক অটো চালু/বন্ধ">🏛️ রাজকীয় BGM: ${ST.resultRoyalBgm ? 'চালু' : 'বন্ধ'}</button>
            <span class="badge ok">✓ ঘোষিত: ${doneCnt}/${ordered.length}</span>
          </div>
          <div class="row-gap">
            <button type="button" class="b s p" onclick="SA.LiveTTS.scanEventQrForResults()" title="ইভেন্ট QR স্ক্যান করে সরাসরি ফলাফল ও পুরস্কারে যান">📷 ইভেন্ট QR স্ক্যান</button>
            <button type="button" class="b s" onclick="SA.LiveTTS.announceLivePoints(false)">📊 পয়েন্ট ঘোষণা</button>
            <button type="button" class="b s" onclick="SA.LiveTTS.setSportsViewMode('setup')">⚙️ ক্রম ও পুরস্কারদাতা সেটিং</button>
          </div>
        </div>

        ${ST.lastHiddenRes ? `
          <div class="alert-box ok" style="margin:4px 0 8px;padding:7px 10px">
            <div class="row-between">
              <span>✓ <b>${SA.esc(ST.lastHiddenRes.label)}</b> ঘোষিত ও হাইড করা হয়েছে।</span>
              <div class="row-gap">
                <button type="button" class="b s p" onclick="SA.LiveTTS.restoreResult('${SA.esc(ST.lastHiddenRes.id)}')">↩ ভুল হয়েছে? ফিরিয়ে আনুন</button>
                <button type="button" class="b s" onclick="SA.LiveTTS.clearLastHiddenRes()">✕</button>
              </div>
            </div>
          </div>` : ''}

        ${cur ? `
          <div class="unit-card" style="background:var(--cd-solid);border:2px solid var(--pri);margin:8px 0;padding:11px">
            <div class="row-between" style="margin-bottom:6px">
              <button type="button" class="b s" onclick="SA.LiveTTS.stepRes(-1)"${curIdx <= 0 ? ' disabled' : ''}>◀️ আগের</button>
              <div style="text-align:center;flex:1">
                <span class="badge info">#${curIdx + 1} / ${pendingRes.length}</span>
                <div style="font-size:16.5px;font-weight:800;color:var(--h);margin-top:2px">${SA.esc(catSecLbl(cur))} — ${SA.esc(cur.ev)}</div>
                <div class="mu" style="font-size:11.5px">পুরস্কারদাতা: <b>${SA.esc(ST.guestName || 'প্রধান অতিথি')}</b></div>
              </div>
              <button type="button" class="b s" onclick="SA.LiveTTS.stepRes(1)"${curIdx >= pendingRes.length - 1 ? ' disabled' : ''}>পরের ▶️</button>
            </div>

            <div class="grid-3" style="margin:6px 0">
              ${(cur.winners || []).slice(0, 3).map(w => `
                <div class="stat-card" style="padding:7px 9px">
                  <div style="font-weight:800;color:var(--h);font-size:12.5px">${w.pos === 1 ? '🥇 ১ম' : w.pos === 2 ? '🥈 ২য়' : '🥉 ৩য়'} • #${SA.esc(w.chest || '-')}</div>
                  <div style="font-weight:700;font-size:13.5px">${SA.esc(w.name_bn || w.name)}</div>
                  <div class="mu" style="font-size:11.5px">${SA.esc(w.school || '')}${w.mark ? ' • ' + SA.esc(w.mark) : ''}</div>
                </div>`).join('')}
            </div>

            <!-- পুরস্কারদাতা নির্বাচন (মঞ্চের অতিথি অটো-সিঙ্ক + নতুন শিক্ষক/ভলেন্টিয়ার যোগ) ও ক্রম টগল -->
            <div style="margin:8px 0;padding:8px 10px;border-radius:11px;background:var(--pale);border:1px dashed var(--acc)">
              <div class="row-between" style="gap:6px;flex-wrap:wrap;margin-bottom:6px">
                <div class="row-gap" style="gap:5px;flex:1;min-width:220px">
                  <span class="mu" style="font-weight:800;font-size:12px">🎖️ পুরস্কারদাতা:</span>
                  <select onchange="SA.LiveTTS.setPrizePresenter(this.value)" style="flex:1;min-width:170px;min-height:30px;padding:3px 7px;margin:0;font-size:12.5px;font-weight:700">
                    ${getAllPrizePresenters().map(p => `<option value="${SA.esc(p.id)}"${p.id === getActivePrizePresenter().id ? ' selected' : ''}>${SA.esc(p.name)}${p.role ? ' (' + SA.esc(p.role) + ')' : ''}${p.source === 'stage' ? ' [মঞ্চ]' : ''}</option>`).join('')}
                  </select>
                  <button type="button" class="b s" onclick="SA.LiveTTS.promptAddPrizePresenter()" title="নতুন অতিথি, শিক্ষক বা ভলেন্টিয়ার যোগ করুন">➕ যোগ</button>
                  ${getActivePrizePresenter().source === 'custom' ? `<button type="button" class="b s d" onclick="SA.LiveTTS.delPrizePresenter('${SA.esc(getActivePrizePresenter().id)}')" title="এই কাস্টম নামটি মুছুন">🗑</button>` : ''}
                </div>
                <div class="row-gap" style="gap:4px">
                  <button type="button" class="b s${ST.prizeWinOrder !== '123' ? ' on' : ''}" onclick="SA.LiveTTS.setPrizeWinOrder('321')" style="min-height:28px;padding:2px 8px;font-size:11.5px">🥉 ৩য়→২য়→১ম</button>
                  <button type="button" class="b s${ST.prizeWinOrder === '123' ? ' on' : ''}" onclick="SA.LiveTTS.setPrizeWinOrder('123')" style="min-height:28px;padding:2px 8px;font-size:11.5px">🥇 ১ম→২য়→৩য়</button>
                </div>
              </div>
              <div class="row-gap" style="justify-content:center;gap:6px;flex-wrap:wrap">
                <button type="button" class="b p" onclick="SA.LiveTTS.announcePrizeStep1('${SA.esc(cur.id)}')" title="বিজয়ীদের নাম ঘোষণা করে ভিক্টরি স্ট্যান্ডে ডাকবে (৫ ভেরিয়েশন)">1️⃣ 📢 বিজয়ীদের স্ট্যান্ডে ডাকুন</button>
                <button type="button" class="b" style="background:linear-gradient(155deg,#d97706,#b45309);color:#fff;border-color:#fde68a" onclick="SA.LiveTTS.announcePrizeStep2('${SA.esc(cur.id)}')" title="নির্বাচিত অতিথি/শিক্ষককে পুরস্কার দিতে অনুরোধ করবে (৫ ভেরিয়েশন)">2️⃣ 🏅 অতিথিকে পুরস্কারে ডাকুন</button>
                <button type="button" class="b" style="background:linear-gradient(155deg,#16a34a,#15803d);color:#fff;border-color:#86efac" onclick="SA.LiveTTS.announcePrizeStep3()" title="হাততালি ও অভিনন্দন বাজবে (৩ ভেরিয়েশন)">3️⃣ 👏 হাততালি ও অভিনন্দন</button>
              </div>
            </div>

            <div class="row-gap" style="justify-content:center;margin-top:4px">
              <button type="button" class="b s" onclick="SA.LiveTTS.announceResultById('${SA.esc(cur.id)}',false)">🔊 সাধারণ ফলাফল</button>
              <button type="button" class="b s" style="border-color:#16a34a" onclick="SA.LiveTTS.markResDoneAndNext('${SA.esc(cur.id)}')">✓ ঘোষিত ও হাইড ⏭️</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.announceResultById('${SA.esc(cur.id)}',true)">➕ কিউ</button>
            </div>
          </div>

          <div class="sp-seq-list">
            ${pendingRes.map((r, idx) => {
              const isSel = String(r.id) === String(cur.id);
              const wTxt = (r.winners || []).slice(0, 3).map(w => `${w.pos}ম: ${w.name_bn || w.name}`).join(' • ');
              return `<div class="sp-seq-card${isSel ? ' is-next' : ''}">
                <div class="sp-seq-head" onclick="SA.LiveTTS.selectResById('${SA.esc(r.id)}')">
                  <div class="sp-seq-left">
                    <div class="sp-seq-num">${idx + 1}</div>
                    <div style="min-width:0;flex:1">
                      <div class="sp-seq-title">${SA.esc(catSecLbl(r))} — ${SA.esc(r.ev)}</div>
                      <div class="sp-seq-sub">${SA.esc(wTxt || '—')}</div>
                    </div>
                  </div>
                  <div class="row-gap" onclick="event.stopPropagation()">
                    <button type="button" class="b s p" onclick="SA.LiveTTS.selectResById('${SA.esc(r.id)}');SA.LiveTTS.announceResultById('${SA.esc(r.id)}',false)">🔊 ফল</button>
                    <button type="button" class="b s" onclick="SA.LiveTTS.selectResById('${SA.esc(r.id)}');SA.LiveTTS.announcePrizeById('${SA.esc(r.id)}',false)">🏅 পুরস্কার</button>
                    <button type="button" class="b s" style="border-color:#16a34a" onclick="SA.LiveTTS.toggleResDone('${SA.esc(r.id)}')" title="ঘোষিত ও হাইড">✓</button>
                  </div>
                </div>
              </div>`;
            }).join('')}
          </div>` : ordered.length ? `
          <div class="alert-box ok" style="margin:6px 0">🎉 প্রকাশিত সব ফলাফল ঘোষণা সম্পন্ন হয়েছে!</div>` : `
          <p class="mu" style="margin-top:8px">এখনও কোনো ফলাফল প্রকাশিত হয়নি।</p>`}

        ${hiddenRes.length ? `
          <div style="margin-top:9px;padding-top:8px;border-top:1px dashed var(--bd)">
            <div class="row-between">
              <button type="button" class="b s" onclick="SA.LiveTTS.toggleHiddenResults()">
                👁️ ঘোষিত ও হাইড করা ফলাফল (${hiddenRes.length}টি) ${ST.showHiddenResults ? '▲' : '▼'}
              </button>
              ${ST.showHiddenResults ? `<button type="button" class="b s" onclick="SA.LiveTTS.restoreAllResults()">↩ সব ফলাফল ফিরিয়ে আনুন</button>` : ''}
            </div>
            ${ST.showHiddenResults ? `
              <div class="sp-seq-list" style="margin-top:7px">
                ${hiddenRes.map(r => `<div class="sp-seq-card is-done">
                  <div class="sp-seq-head" style="cursor:default">
                    <div class="sp-seq-left">
                      <div class="sp-seq-num">✓</div>
                      <div style="min-width:0;flex:1">
                        <div class="sp-seq-title">${SA.esc(catSecLbl(r))} — ${SA.esc(r.ev)}</div>
                        <div class="sp-seq-sub">${SA.esc((r.winners || []).slice(0, 3).map(w => `${w.pos}ম: ${w.name_bn || w.name}`).join(' • '))}</div>
                      </div>
                    </div>
                    <div class="row-gap">
                      <button type="button" class="b s p" onclick="SA.LiveTTS.restoreResult('${SA.esc(r.id)}')">↩ ফিরিয়ে আনুন</button>
                      <button type="button" class="b s" onclick="SA.LiveTTS.announceResultById('${SA.esc(r.id)}',false)">🔊 আবার বলুন</button>
                    </div>
                  </div>
                </div>`).join('')}
              </div>` : ''}
          </div>` : ''}
      </div>`;
  }

  /* নতুন সাব-ট্যাব: ডাইনামিক অনুষ্ঠান সঞ্চালনা বোর্ড ও কাস্টম টেমপ্লেট */
  function renderDynamicBoard() {
    const allEv = SA.Rules.allEvents();
    const item = allEv[ST.evIdx] || ['boys', 'A', ''];
    const rs = scopedResults();
    const activeRes = rs.find(x => x.cat === item[0] && (x.sec || '') === (item[1] || '') && x.ev === item[2]) || rs[0] || null;

    return `
      ${renderVoiceStudioBar()}

      ${SA.StageProgram && SA.StageProgram.renderCeremonyHub ? SA.StageProgram.renderCeremonyHub('sports') : (SA.StageProgram && SA.StageProgram.renderProtocolSection ? SA.StageProgram.renderProtocolSection('sports') : '')}

      <div class="unit-card">
        <div class="row-between" style="margin-bottom:6px">
          <div>
            <h3 style="margin:0">🎭 ১-ক্লিক ক্রীড়া অনুষ্ঠান সঞ্চালনা বোর্ড (মিনিমাইজড)</h3>
            <div class="mu" style="font-size:12px">অতিথি: <b>${SA.esc(ST.guestName || 'প্রধান অতিথি')}</b> • স্ক্রিপ্ট ও টেমপ্লেট সেটিং হাইড করা আছে</div>
          </div>
          <button type="button" class="b s" onclick="SA.LiveTTS.setSportsViewMode('setup')">⚙️ নাম ও টেমপ্লেট সেটিং</button>
        </div>

        <div class="grid-3" style="margin-top:8px">
          <div class="stat-card">
            <b>🎊 উদ্বোধনী স্বাগত ভাষণ</b>
            <p class="mu" style="font-size:12px">ইউনিট ও অতিথির নামসহ স্বাগত ঘোষণা</p>
            <div class="row-gap">
              <button type="button" class="b s p" onclick="SA.LiveTTS.playDynamic('welcome',false)">🔊 বলুন</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.playDynamic('welcome',true)">➕ কিউ</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.loadDynamicToBox('welcome')">✏ এডিট</button>
            </div>
          </div>

          <div class="stat-card">
            <b>🏁 রেস স্টার্ট কাউন্টডাউন</b>
            <p class="mu" style="font-size:12px">অন ইয়োর মার্কস → সেট → হুইসেল</p>
            <div class="row-gap">
              <button type="button" class="b s p" onclick="SA.LiveTTS.playDynamic('race_start',false)">🔊 বলুন</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.loadDynamicToBox('race_start')">✏ এডিট</button>
            </div>
          </div>

          <div class="stat-card">
            <b>🏆 ভিক্টরি স্ট্যান্ড পুরস্কার</b>
            <p class="mu" style="font-size:12px">${activeRes ? `${SA.esc(activeRes.ev)}-এর বিজয়ী ও অতিথিসহ` : 'আগে একটি ফলাফল প্রকাশ করুন'}</p>
            <div class="row-gap">
              <button type="button" class="b s p" onclick="SA.LiveTTS.playDynamic('prize',false)">🔊 বলুন</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.playDynamic('prize',true)">➕ কিউ</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.loadDynamicToBox('prize')">✏ এডিট</button>
            </div>
          </div>

          <div class="stat-card">
            <b>📊 লাইভ পয়েন্ট আপডেট</b>
            <p class="mu" style="font-size:12px">স্বয়ংক্রিয়ভাবে শীর্ষ ৩টি স্কুল ও পয়েন্ট বলবে</p>
            <div class="row-gap">
              <button type="button" class="b s p" onclick="SA.LiveTTS.announceLivePoints(false)">🔊 বলুন</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.announceLivePoints(true)">➕ কিউ</button>
            </div>
          </div>

          <div class="stat-card">
            <b>📜 সার্টিফিকেট / দায়িত্ব কল</b>
            <p class="mu" style="font-size:12px">মাঠের কাজের জরুরি শিক্ষক আহ্বান</p>
            <div class="row-gap">
              <button type="button" class="b s p" onclick="SA.LiveTTS.speakPreset('[বেল] সকল সম্মানীয় শিক্ষক-শিক্ষিকাদের অনুরোধ করা হচ্ছে, যাঁরা সার্টিফিকেট লেখার দায়িত্বে আছেন, অনুগ্রহ করে দ্রুত কলিং রুমে চলে আসুন।','সার্টিফিকেট টিম কল')">সার্টিফিকেট টিম</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.speakPreset('[বেল] সম্মানীয় এসকর্ট শিক্ষক-শিক্ষিকাদের অনুরোধ করা হচ্ছে, আপনাদের প্রতিযোগীদের চেস্ট কার্ড ও কাগজপত্র অফিস ডেস্ক থেকে সংগ্রহ করে নিন।','এসকর্ট কল')">এসকর্ট টিম</button>
            </div>
          </div>

          <div class="stat-card">
            <b>🙏 সমাপ্তি ও ধন্যবাদ জ্ঞাপন</b>
            <p class="mu" style="font-size:12px">অনুষ্ঠান শেষে ফ্যানফেয়ার ও করতালিসহ</p>
            <div class="row-gap">
              <button type="button" class="b s p" onclick="SA.LiveTTS.playDynamic('closing',false)">🔊 বলুন</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.loadDynamicToBox('closing')">✏ এডিট</button>
            </div>
          </div>

          <div class="stat-card">
            <b>🚧 ট্র্যাক ও মাঠ ফাঁকা রাখা</b>
            <p class="mu" style="font-size:12px">নিরাপত্তা ও শৃঙ্খলার তাৎক্ষণিক অনুরোধ</p>
            <div class="row-gap">
              <button type="button" class="b s p" onclick="SA.LiveTTS.speakPreset('[বেল] [পুরুষ] সকল দর্শক ও প্রিয় ছাত্র-ছাত্রীদের দৃষ্টি আকর্ষণ করছি। অনুগ্রহ করে দৌড়ের ট্র্যাক এবং খেলার মাঠের ভেতর থেকে সবাই সরে দাঁড়ান। [মহিলা] প্রতিযোগীদের নিরাপত্তার স্বার্থে ট্র্যাক সম্পূর্ণ ফাঁকা রাখার জন্য বিনীত অনুরোধ করছি।','ট্র্যাক ফাঁকা রাখা')">🚧 ট্র্যাক ফাঁকা</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.speakPreset('[বেল] [মহিলা] ঘোষণা করছি, এখন কিছুক্ষণের জন্য পানীয় জল ও টিফিন বিরতি। [পুরুষ] সম্মানীয় এসকর্ট শিক্ষক-শিক্ষিকাবৃন্দকে অনুরোধ করছি, আপনাদের ছাত্র-ছাত্রীদের টিফিন ও পানীয় জল নির্দিষ্ট কাউন্টার থেকে সংগ্রহ করে নিন।','টিফিন ও জল বিরতি')">🥤 টিফিন/জল</button>
            </div>
          </div>

          <div class="stat-card">
            <b>👨‍🏫 শিক্ষক-শিক্ষিকাদের খেলা</b>
            <p class="mu" style="font-size:12px">প্রাণবন্ত ও আনন্দঘন শিক্ষক ইভেন্ট আহ্বান</p>
            <div class="row-gap">
              <button type="button" class="b s p" onclick="SA.LiveTTS.speakPreset('[ফ্যানফেয়ার] [পুরুষ] এবারের পর্বটি সবার সবচেয়ে প্রিয় ও আনন্দঘন—সম্মানীয় শিক্ষক-শিক্ষিকাদের প্রতিযোগিতা! [মহিলা] অংশগ্রহণকারী সকল শিক্ষক-শিক্ষিকাবৃন্দকে অনুরোধ করছি, অনুগ্রহ করে দ্রুত খেলার মাঠে চলে আসুন। ছাত্র-ছাত্রীরা, স্যার ও দিদিমণিদের উৎসাহ দেওয়ার জন্য প্রস্তুত থাকো!','শিক্ষক-শিক্ষিকাদের খেলা')">🔊 শিক্ষক ইভেন্ট</button>
            </div>
          </div>

          <div class="stat-card">
            <b>🔎 হারানো বাচ্চা / সামগ্রী বিজ্ঞপ্তি</b>
            <p class="mu" style="font-size:12px">তাৎক্ষণিক নাম/বস্তু লিখে জরুরি ঘোষণা</p>
            <div class="row-gap">
              <button type="button" class="b s d" onclick="SA.LiveTTS.announceLostFound()">🔎 জরুরি বিজ্ঞপ্তি</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 🚩 মার্চপাস্ট কন্ট্রোল (প্রতিটি দলের জন্য ২-ধাপের আলাদা আলাদা ঘোষণা) -->
      <div class="unit-card" style="border-color:var(--acc);background:var(--pale)">
        <div class="row-between" style="margin-bottom:6px;gap:6px;flex-wrap:wrap">
          <div>
            <h3 style="margin:0">🚩 মার্চপাস্ট কন্ট্রোল (দলভিত্তিক ২-ধাপের ঘোষণা)</h3>
            <div class="mu" style="font-size:12px">প্রতিটি দলের জন্য <b>«🚩 এগিয়ে আসছে»</b> ও <b>«🫡 মঞ্চের সামনে»</b>—প্রতিবারে আলাদা আলাদা প্রাণবন্ত ভাষায় ঘোষণা হবে।</div>
          </div>
          <div class="row-gap" style="gap:5px">
            <button type="button" class="b s${ST.marchDrumOn ? ' on' : ' p'}" onclick="SA.LiveTTS.toggleMarchDrum()">${ST.marchDrumOn ? '⏹ ড্রাম বন্ধ' : '🥁 মার্চ ড্রাম চালু'}</button>
            <button type="button" class="b s" onclick="SA.LiveTTS.addMarchTeamPrompt()">➕ দল যোগ করুন</button>
          </div>
        </div>
        ${(() => {
          const teams = SA.LiveTTS.getMarchTeams();
          if (!teams.length) return '<div class="mu" style="font-size:12px">কোনো দল নেই। ওপরে «➕ দল যোগ করুন» চেপে দলের নাম যুক্ত করুন।</div>';
          return `<div class="sp-seq-list" style="margin-top:6px">
            ${teams.map((t, ti) => `
              <div class="sp-seq-card" style="padding:7px 9px">
                <div class="row-between" style="gap:6px;flex-wrap:wrap">
                  <div style="font-weight:800;font-size:13.5px;color:var(--h)">${ti + 1}. 🚩 ${SA.esc(t.name)}</div>
                  <div class="row-gap" style="gap:5px">
                    <button type="button" class="b s p" onclick="SA.LiveTTS.announceMarchTeam(${ti},'start')" title="দলটি চলতে শুরু করলে ঘোষণা করুন">🚩 এগিয়ে আসছে</button>
                    <button type="button" class="b s" style="background:linear-gradient(155deg,#d97706,#b45309);color:#fff;border-color:#fde68a" onclick="SA.LiveTTS.announceMarchTeam(${ti},'stage')" title="দলটি মঞ্চের সামনে এলে স্যালুট ঘোষণা করুন">🫡 মঞ্চের সামনে</button>
                    ${t.custom ? `<button type="button" class="b s d" onclick="SA.LiveTTS.removeMarchTeam('${SA.esc(t.id)}')" title="মুছুন">✕</button>` : ''}
                  </div>
                </div>
              </div>`).join('')}
          </div>`;
        })()}
      </div>

      <!-- 📌 সেভ করা বিশেষ ঘোষণা (নামসহ টেমপ্লেট) -->
      <div class="unit-card" style="border-color:var(--pri)">
        <h3 style="margin:0 0 6px">📌 সেভ করা বিশেষ ঘোষণা (নামসহ টেমপ্লেট)</h3>
        <div class="mu" style="font-size:12px;margin-bottom:8px">যেকোনো বিশেষ ঘোষণা নাম দিয়ে সেভ করে রাখুন এবং অনুষ্ঠানের সময় ১ ট্যাপে বাজান।</div>
        <div class="grid-2" style="gap:6px;margin-bottom:6px">
          <input id="sa-sp-tpl-name" placeholder="ঘোষণার নাম (যেমন: টিফিন বিরতি / গেট নির্দেশ / অভিভাবক বার্তা)" style="margin:0">
          <div class="row-gap">
            <button type="button" class="b s p" onclick="SA.LiveTTS.saveSpecialTpl()">💾 টেমপ্লেট সেভ করুন</button>
          </div>
        </div>
        <textarea id="sa-sp-tpl-text" rows="2" placeholder="বিশেষ ঘোষণার মূল লেখা লিখুন... (চাইলে [বেল], [পুরুষ], [মহিলা], [তালি] ট্যাগ দিতে পারেন)"></textarea>
        ${(() => {
          const list = SA.LiveTTS.getSpecialTpls();
          if (!list.length) return '<div class="mu" style="font-size:12px;margin-top:4px">এখনও কোনো বিশেষ ঘোষণা সেভ করা হয়নি।</div>';
          return `<div class="sp-seq-list" style="margin-top:8px">
            ${list.map((it, idx) => `
              <div class="sp-seq-card" style="padding:7px 9px">
                <div class="row-between" style="gap:6px;flex-wrap:wrap">
                  <div style="min-width:0;flex:1">
                    <div style="font-weight:800;font-size:13.5px;color:var(--h)">${idx + 1}. 📌 ${SA.esc(it.name)}</div>
                    <div class="mu" style="font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${SA.esc(it.text)}</div>
                  </div>
                  <div class="row-gap" style="gap:5px">
                    <button type="button" class="b s p" onclick="SA.LiveTTS.playSpecialTpl('${SA.esc(it.id)}')">🔊 বলুন</button>
                    <button type="button" class="b s" onclick="SA.LiveTTS.editSpecialTpl('${SA.esc(it.id)}')">✏ এডিট</button>
                    <button type="button" class="b s d" onclick="SA.LiveTTS.deleteSpecialTpl('${SA.esc(it.id)}')">🗑</button>
                  </div>
                </div>
              </div>`).join('')}
          </div>`;
        })()}
      </div>

      <details class="unit-card" style="padding:10px 12px">
        <summary style="cursor:pointer;font-weight:800;color:var(--h);font-size:13.5px">✍️ তাৎক্ষণিক স্ক্রিপ্ট এডিটর ও MP3 এক্সপোর্ট (প্রয়োজনে ট্যাপ করে খুলুন)</summary>
        <textarea id="sa-quick-mic" rows="3" style="margin-top:8px" placeholder="যেকোনো বাংলা ঘোষণা লিখুন...">${SA.esc(ST.quickDraft)}</textarea>
        <div class="row-gap">
          <button type="button" class="b s p" onclick="SA.LiveTTS.speakQuick(false)">🔊 এখনই বলুন</button>
          <button type="button" class="b s" onclick="SA.LiveTTS.speakQuick(true)">➕ কিউ-তে যোগ</button>
          <button type="button" class="b s" onclick="SA.LiveTTS.downloadQuickMp3()">⬇ MP3 সেভ</button>
          <button type="button" class="b s" onclick="SA.LiveTTS.openTemplateEditor()">⚙️ টেমপ্লেট এডিট</button>
        </div>
      </details>`;
  }

  function renderOathView() {
    if (SA.StageProgram && SA.StageProgram.renderOathSection) {
      return `${renderVoiceStudioBar()}${SA.StageProgram.renderOathSection()}`;
    }
    const nextLine = ST.oathLines[Math.min(ST.oathIdx, Math.max(0, ST.oathLines.length - 1))] || '';
    return `
      ${renderVoiceStudioBar()}
      <div class="unit-card" style="padding:12px">
        <div class="row-between" style="margin-bottom:8px">
          <b style="color:var(--h);font-size:15px">🕊️ ক্রীড়াবিদদের শপথ পাঠ</b>
          <span class="badge info">লাইন ${Math.min(ST.oathIdx, ST.oathLines.length)} / ${ST.oathLines.length}</span>
        </div>
        <div style="padding:12px;border-radius:12px;background:var(--pale);border:1.5px solid var(--acc);font-size:16px;font-weight:700;color:var(--h);margin-bottom:10px;text-align:center">
          ${ST.oathIdx >= ST.oathLines.length ? '✅ শপথ পাঠ সম্পূর্ণ হয়েছে' : `“${SA.esc(nextLine)}”`}
        </div>
        <div class="row-gap" style="justify-content:center">
          <button type="button" class="b p" onclick="SA.LiveTTS.oathNextLine()">▶ পরের লাইন বলুন</button>
          <button type="button" class="b s" onclick="SA.LiveTTS.oathReset()">↺ শুরু থেকে</button>
        </div>
      </div>`;
  }

  function renderBoardView() {
    const ev = SA.DB.getActiveEvent() || {};
    const jPin = (ev.config && ev.config.panelPin) || '1234';
    return `
      <div class="unit-card">
        <div class="row-between" style="flex-wrap:wrap;gap:8px">
          <h3 style="margin:0">📺 লাইভ প্রজেক্টর স্কোরবোর্ড ও গেট পোস্টার</h3>
          <div class="row-gap">
            <button type="button" class="b p" onclick="SA.LiveTTS.openScoreboard()">📺 ফুল-স্ক্রিন লাইভ স্ক্রিন খুলুন</button>
            <button type="button" class="b s${SA.LiveTTS.isPublicLiveEnabled() ? ' on' : ''}" onclick="SA.LiveTTS.togglePublicLive()" title="হোম পেজে লগইন ছাড়াই লাইভ ফুল-স্ক্রিন দেখানোর অপশন চালু/বন্ধ">🌐 পাবলিক হোমে লাইভ স্ক্রিন: ${SA.LiveTTS.isPublicLiveEnabled() ? 'চালু' : 'বন্ধ'}</button>
            <button type="button" class="b" onclick="SA.LiveTTS.printLiveQrPoster()">📱 গেট QR পোস্টার (A4 প্রিন্ট)</button>
          </div>
        </div>
        <div style="margin-top:12px">${buildLiveBoardBodyHtml(false)}</div>
      </div>
      <div class="unit-card">
        <h3>⚖️ হোম পেজের বিচারক ও কলিং রুম প্যানেল পিন</h3>
        <p class="mu">মাঠের বিচারক ও কলিং রুমের শিক্ষকদের জন্য হোম পেজে থাকা প্যানেলের পিন এখান থেকে বদলাতে পারবেন।</p>
        <div class="row-gap">
          <input id="sa-panel-pin-in" value="${SA.esc(jPin)}" style="max-width:180px;margin:0" placeholder="৪-ডিজিট পিন">
          <button type="button" class="b s p" onclick="SA.LiveTTS.savePanelPin()">💾 পিন সেভ করুন</button>
        </div>
      </div>
      <div id="sa-pv-host"></div>`;
  }

  function renderBackupView() {
    return `
      <div class="unit-card">
        <h3>💾 অফলাইন JSON ব্যাকআপ ও জাজ ফলাফল মার্জ</h3>
        <p class="mu">মাঠে ইন্টারনেট না থাকলে বিচারকদের ফোনের ব্যাকআপ JSON ফাইল এখানে আপলোড করলে আগের কোনো ডেটা না মুছেই ফলাফল জুড়ে যাবে।</p>
        <div class="row-gap" style="margin-top:8px">
          <button type="button" class="b p" onclick="SA.LiveTTS.exportBackupJson()">⬇ পুরো ডেটা ব্যাকআপ (.json)</button>
          <label class="b" style="cursor:pointer">
            ⬆ ফলাফল / ডেটা মার্জ করুন (.json)
            <input type="file" accept=".json,application/json" style="display:none" onchange="SA.LiveTTS.importMergeJson(this)">
          </label>
        </div>
      </div>`;
  }

  function renderSportsPreSetupView() {
    const guests = (SA.StageProgram && SA.StageProgram.getGuests) ? SA.StageProgram.getGuests() : [];
    const heatSize = Math.max(4, Math.min(10, Number(ST.heatSize) || 8));
    const ordered = getOrderedResultsForAnnounce();
    return `
      ${renderVoiceStudioBar()}

      <div class="unit-card" style="border-color:var(--acc)">
        <div class="row-between" style="margin-bottom:8px">
          <div>
            <h3 style="margin:0">⚙️ খেলার পূর্ব-সেটিংস (অনুষ্ঠানের আগেই সব সেট করে রাখুন)</h3>
            <div class="mu">এখানে কলিং, হিট, ফলাফল-পুরস্কারের ক্রম, শপথ ও স্ক্রিপ্ট সেটিং সাজিয়ে রাখলে লাইভ খেলার সময় স্ক্রিন একদম মিনিমাইজড ও পরিষ্কার থাকবে।</div>
          </div>
          <button type="button" class="b s p" onclick="SA.LiveTTS.setSportsViewMode('live')">🎙️ লাইভ খেলায় ফিরুন (মিনিমাইজড)</button>
        </div>

        <div class="unit-card" style="background:var(--pale)">
          <b style="color:var(--h)">1️⃣ কলিং রুম ও হিট পূর্ব-সেটিংস</b>
          <div class="grid-3" style="margin-top:8px">
            <div>
              <label class="mu">ডিফল্ট কলিং গন্তব্য</label>
              <div class="row-gap">
                <button type="button" class="b s${ST.dest === 'calling' ? ' on' : ''}" onclick="SA.LiveTTS.setDest('calling')">📢 কলিং রুমে</button>
                <button type="button" class="b s${ST.dest === 'field' ? ' on' : ''}" onclick="SA.LiveTTS.setDest('field')">🏟️ সরাসরি মাঠে</button>
              </div>
            </div>
            <div>
              <label class="mu">প্রতি হিটে সর্বোচ্চ লেন সংখ্যা</label>
              <select onchange="SA.LiveTTS.setHeatSize(+this.value)">
                ${[6, 8, 10].map(n => `<option value="${n}"${heatSize === n ? ' selected' : ''}>প্রতি হিটে ${n} লেন</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="mu">১ম কলের পর ২য় কল রিমাইন্ডার</label>
              <select onchange="SA.LiveTTS.setCallTimerMins(+this.value)">
                ${[0, 2, 3, 5].map(m => `<option value="${m}"${ST.callTimerMins === m ? ' selected' : ''}>${m === 0 ? '⏱ রিমাইন্ডার বন্ধ' : '⏱ ' + m + ' মিনিট পর'}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="row-gap" style="margin-top:6px">
            <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;font-weight:700;font-size:13px">
              <input type="checkbox" style="width:15px;height:15px;min-height:15px;margin:0"${ST.withNames ? ' checked' : ''} onchange="SA.LiveTTS.setWithNames(this.checked)"> কলিং-এ প্রতিযোগীদের নাম ধরে ডাকবে
            </label>
            <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;font-weight:700;font-size:13px">
              <input type="checkbox" style="width:15px;height:15px;min-height:15px;margin:0"${ST.autoAdvanceCall1 ? ' checked' : ''} onchange="SA.LiveTTS.setAutoAdvanceCall1(this.checked)"> ১ম কলের পর অটো পরের ইভেন্টে যাবে
            </label>
          </div>
        </div>

        <div class="unit-card" style="background:var(--pale)">
          <b style="color:var(--h)">2️⃣ ফলাফল ও পুরস্কার ঘোষণার ক্রম এবং পুরস্কারদাতা</b>
          <div class="grid-2" style="margin-top:8px">
            <div>
              <label class="mu">ঘোষণার মোড</label>
              <div class="row-gap">
                <button type="button" class="b s${ST.resMode === 'prize' ? ' on' : ''}" onclick="SA.LiveTTS.setResMode('prize')">🏅 পুরস্কার বিতরণী মোড</button>
                <button type="button" class="b s${ST.resMode === 'live' ? ' on' : ''}" onclick="SA.LiveTTS.setResMode('live')">⚡ লাইভ ফলাফল মোড</button>
              </div>
              <div class="row-gap" style="margin-top:6px">
                ${ST.resMode === 'prize' ? `
                  <button type="button" class="b s${ST.resPrizeOrder !== 'boys_first' ? ' on' : ''}" onclick="SA.LiveTTS.setResPrizeOrder('girls_first')">👧 বালিকা আগে (বালিকা ক → বালক ক...)</button>
                  <button type="button" class="b s${ST.resPrizeOrder === 'boys_first' ? ' on' : ''}" onclick="SA.LiveTTS.setResPrizeOrder('boys_first')">👦 বালক আগে</button>
                ` : `
                  <button type="button" class="b s${ST.resLiveOrder !== 'master' ? ' on' : ''}" onclick="SA.LiveTTS.setResLiveOrder('entry')">🆕 নতুন এন্ট্রি আগে</button>
                  <button type="button" class="b s${ST.resLiveOrder === 'master' ? ' on' : ''}" onclick="SA.LiveTTS.setResLiveOrder('master')">📅 মাস্টার শিডিউল ক্রম</button>
                `}
              </div>
            </div>
            <div>
              <label class="mu">প্রধান অতিথি / পুরস্কারদাতার নাম</label>
              ${guests.length ? `
                <select onchange="if(this.value)SA.LiveTTS.setGuestName(this.value)">
                  <option value="">— অতিথি তালিকা থেকে বাছুন —</option>
                  ${guests.map(g => `<option value="${SA.esc((g.designation ? g.designation + ', ' : '') + g.name)}"${ST.guestName.includes(g.name) ? ' selected' : ''}>${SA.esc(g.name)}</option>`).join('')}
                </select>` : ''}
              <input value="${SA.esc(ST.guestName)}" placeholder="যেমন: মাননীয় প্রধান অতিথি শ্রী ..." onchange="SA.LiveTTS.setGuestName(this.value)">
            </div>
          </div>
          ${ordered.length ? `<div class="row-gap" style="margin-top:6px"><button type="button" class="b s" onclick="SA.LiveTTS.restoreAllResults()">↩ সব ঘোষিত ফলাফল রিসেট/সক্রিয় করুন</button></div>` : ''}
        </div>

        <div class="grid-2">
          <div class="unit-card" style="margin:0">
            <b style="color:var(--h)">3️⃣ ক্রীড়াবিদদের শপথ বাক্য (প্রতি লাইনে একটি বাক্য)</b>
            <textarea id="sa-oath-txt" rows="6" onchange="SA.LiveTTS.updateOathText(this.value)">${SA.esc(ST.oathLines.join('\n'))}</textarea>
            <div class="row-gap">
              <button type="button" class="b s" onclick="SA.LiveTTS.downloadOathMp3()">⬇ শপথ MP3 সেভ</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.oathReset()">↺ লাইন রিসেট</button>
            </div>
          </div>
          <div class="unit-card" style="margin:0">
            <b style="color:var(--h)">4️⃣ তাৎক্ষণিক ডাইনামিক স্ক্রিপ্ট ও টেমপ্লেট সেটিং</b>
            <textarea id="sa-quick-mic" rows="4" placeholder="[বেল] [পুরুষ] সুধী দর্শকমণ্ডলী... [মহিলা] ... [তালি]">${SA.esc(ST.quickDraft)}</textarea>
            <div class="row-gap">
              <button type="button" class="b s p" onclick="SA.LiveTTS.speakQuick(false)">🔊 বলুন</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.downloadQuickMp3()">⬇ MP3</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.openTemplateEditor()">⚙️ সব টেমপ্লেট এডিট</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.openPhoneticModal()">📖 উচ্চারণ ডিকশনারি</button>
            </div>
          </div>
        </div>

        <div class="unit-card" style="background:var(--pale);margin-top:10px">
          <div class="row-between" style="margin-bottom:6px;flex-wrap:wrap;gap:6px">
            <div>
              <b style="color:var(--h)">5️⃣ বিভাগ ও উপ-বিভাগের নাম সেটিংস (মাইকিং-এর জন্য এডিট ও সেভ)</b>
              <div class="mu" style="font-size:12px">যেমন: <code>L.K.G</code> → <b>এল.কে.জি</b>, <code>STD I</code> → <b>স্ট্যান্ডার্ড ওয়ান</b> বা <code>ক</code> → <b>প্রথম বিভাগ</b>। এখানে বদলে সেভ করলে সব ঘোষণায় এই নামগুলোই বলবে।</div>
            </div>
            <div class="row-gap">
              <button type="button" class="b s p" onclick="SA.LiveTTS.saveCustomSecLabels()">💾 নাম সেভ করুন</button>
              <button type="button" class="b s" onclick="SA.LiveTTS.resetCustomSecLabels()">↺ ডিফল্ট রিসেট</button>
            </div>
          </div>
          <div id="sa-sec-label-editor" class="grid-2" style="gap:8px;margin-top:6px">
            ${(() => {
              const cmap = ST.customSecLabels || {};
              const cats = (SA.Rules && SA.Rules.getCategories && SA.Rules.getCategories()) || [];
              return cats.map(c => {
                const secs = (SA.Rules && SA.Rules.getSections && SA.Rules.getSections(c.id)) || [];
                const cKey = 'cat:' + c.id;
                const cVal = cmap[cKey] != null ? cmap[cKey] : c.label;
                return `
                  <div class="stat-card" style="padding:8px 10px">
                    <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">
                      <span class="mu" style="font-size:12px;min-width:65px">বিভাগ:</span>
                      <input type="text" data-sec-key="${SA.esc(cKey)}" value="${SA.esc(cVal)}" placeholder="${SA.esc(c.label)}" style="margin:0;padding:4px 8px;font-size:13px">
                    </div>
                    ${secs.filter(s => s && s.id).map(s => {
                      const sKey = 'sec:' + c.id + '|' + s.id;
                      const sVal = cmap[sKey] != null ? cmap[sKey] : (s.label || s.id);
                      return `
                        <div style="display:flex;align-items:center;gap:6px;margin-top:4px">
                          <span class="mu" style="font-size:11.5px;min-width:65px">${SA.esc(s.id)}:</span>
                          <input type="text" data-sec-key="${SA.esc(sKey)}" value="${SA.esc(sVal)}" placeholder="${SA.esc(s.label || s.id)}" style="margin:0;padding:3px 7px;font-size:12.5px">
                        </div>`;
                    }).join('')}
                  </div>`;
              }).join('');
            })()}
          </div>
        </div>

        <div style="margin-top:10px;text-align:right">
          <button type="button" class="b p" onclick="SA.LiveTTS.setSportsViewMode('live')">🎙️ সেটিং সম্পন্ন — লাইভ খেলায় ফিরুন (মিনিমাইজড)</button>
        </div>
      </div>`;
  }

  function renderHomePanelTile() {
    if (!ST.panelAuth) {
      return `
        <div class="cd">
          <h2>⚖️ বিচারক ও কলিং রুম প্যানেল (পিন-সুরক্ষিত)</h2>
          <p class="mu">মাঠের বিচারক ও কলিং রুমের দায়িত্বপ্রাপ্ত শিক্ষকরা পিন দিয়ে সরাসরি প্রবেশ করতে পারবেন (ডিফল্ট পিন: <code>1234</code>)।</p>
          <div class="grid-2">
            <select id="hp-mode">
              <option value="calling">📢 কলিং রুম ও ডাইনামিক মাইকিং প্যানেল</option>
              <option value="judge">📱 বিচারক প্যানেল (কাগজবিহীন লাইভ পরিচালনা)</option>
            </select>
            <input id="hp-pin" type="password" placeholder="প্যানেল পিন দিন" onkeydown="if(event.key==='Enter')SA.LiveTTS.unlockHomePanel()">
          </div>
          <button type="button" class="b p" onclick="SA.LiveTTS.unlockHomePanel()">🔓 প্যানেলে প্রবেশ করুন</button>
        </div>`;
    }

    return `
      <div class="cd">
        <div class="row-between" style="margin-bottom:10px">
          <h2 style="margin:0">${ST.panelAuth === 'calling' ? '📢 কলিং রুম ও ডাইনামিক মাইকিং' : '📱 কাগজবিহীন বিচারক প্যানেল'}</h2>
          <div class="row-gap">
            <button type="button" class="b s p" onclick="SA.LiveTTS.scanEventQrForCalling()">📷 ইভেন্ট QR স্ক্যান</button>
            <button type="button" class="b s" onclick="SA.QR.openScanner('auto')">📷 চেস্ট QR</button>
            <button type="button" class="b s d" onclick="SA.LiveTTS.lockHomePanel()">🔒 প্যানেল বন্ধ</button>
          </div>
        </div>
        ${ST.panelAuth === 'calling' ? `
          <div class="subtabs">
            <button type="button" class="b s${ST.hpSub !== 'flow' ? ' on' : ''}" onclick="SA.LiveTTS.setHpSub('mic')">📢 মাইকিং ও কলিং</button>
            <button type="button" class="b s${ST.hpSub === 'flow' ? ' on' : ''}" onclick="SA.LiveTTS.setHpSub('flow')">🎯 ইভেন্ট-লক QR উপস্থিতি ও ফ্লো</button>
          </div>
          ${ST.hpSub === 'flow' && SA.CallingFlow ? SA.CallingFlow.renderCallingFlowUI() : renderCallingCenter()}
        ` : (SA.JudgeLive ? SA.JudgeLive.renderJudgeConsole() : '')}
      </div>`;
  }

  /* ---------- ৯. পাবলিক API ---------- */
  SA.LiveTTS = {
    renderLiveTab() {
      const isSetup = ST.sportsViewMode === 'setup';
      const sub = `
        <div class="row-between" style="margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid var(--bd);gap:8px">
          <div class="row-gap">
            <button type="button" class="b s${!isSetup && ST.liveSub === 'calling' ? ' on' : ''}" onclick="SA.LiveTTS.setSportsViewMode('live');SA.LiveTTS.setSub('calling')">📢 কলিং ও মাইক</button>
            <button type="button" class="b s${!isSetup && ST.liveSub === 'results' ? ' on' : ''}" onclick="SA.LiveTTS.setSportsViewMode('live');SA.LiveTTS.setSub('results')">🏆 ফলাফল ও পুরস্কার</button>
            <button type="button" class="b s${!isSetup && ST.liveSub === 'dynamic' ? ' on' : ''}" onclick="SA.LiveTTS.setSportsViewMode('live');SA.LiveTTS.setSub('dynamic')">🎭 সঞ্চালনা বোর্ড</button>
            <button type="button" class="b s${!isSetup && ST.liveSub === 'oath' ? ' on' : ''}" onclick="SA.LiveTTS.setSportsViewMode('live');SA.LiveTTS.setSub('oath')">🕊️ শপথ</button>
            <button type="button" class="b s${!isSetup && ST.liveSub === 'board' ? ' on' : ''}" onclick="SA.LiveTTS.setSportsViewMode('live');SA.LiveTTS.setSub('board')">📺 স্কোরবোর্ড ও QR</button>
            <button type="button" class="b s${!isSetup && ST.liveSub === 'backup' ? ' on' : ''}" onclick="SA.LiveTTS.setSportsViewMode('live');SA.LiveTTS.setSub('backup')">💾 ডেটা ব্যাকআপ</button>
          </div>
          <div class="row-gap">
            <button type="button" class="b s${!isSetup ? ' on' : ''}" onclick="SA.LiveTTS.setSportsViewMode('live')" title="মিনিমাইজড লাইভ ঘোষণা ভিউ">🎙️ লাইভ</button>
            <button type="button" class="b s${isSetup ? ' on' : ' p'}" onclick="SA.LiveTTS.setSportsViewMode('setup')" title="খেলার সমস্ত পূর্ব-সেটিংস আগে থেকে সাজান">⚙️ পূর্ব-সেটিংস</button>
          </div>
        </div>`;
      let body = '';
      if (isSetup) body = renderSportsPreSetupView();
      else if (ST.liveSub === 'results') body = renderResultsAnnounceHub();
      else if (ST.liveSub === 'dynamic') body = renderDynamicBoard();
      else if (ST.liveSub === 'oath') body = renderOathView();
      else if (ST.liveSub === 'board') body = renderBoardView();
      else if (ST.liveSub === 'backup') body = renderBackupView();
      else body = renderCallingCenter();
      return `<div class="cd">${sub}${body}</div>`;
    },
    renderHomePanelTile,
    toggleResultRoyalBgm() {
      ST.resultRoyalBgm = !ST.resultRoyalBgm;
      try { localStorage.setItem('sa_v2_res_royal_bgm', ST.resultRoyalBgm ? '1' : '0'); } catch (_e) {}
      if (ST.resultRoyalBgm) {
        if (ST.bgmMood !== 'mp3') ST.bgmMood = 'royal';
        try { startBgm(); } catch (_e) {}
      } else if (ST.bgmOn) {
        try { stopBgm(); } catch (_e) {}
      }
      SA.toast(ST.resultRoyalBgm ? '🏛️ রাজকীয় ব্যাকগ্রাউন্ড মিউজিক চালু হয়েছে।' : '🔇 রাজকীয় ব্যাকগ্রাউন্ড মিউজিক বন্ধ করা হয়েছে।');
      SA.Shell.render();
    },
    isPublicLiveEnabled() {
      try {
        const ev = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || {};
        if (ev.config && typeof ev.config.publicLiveFullscreen === 'boolean') {
          return ev.config.publicLiveFullscreen;
        }
        const v = localStorage.getItem('sa_v2_public_live_fs');
        return v !== '0';
      } catch (_e) { return true; }
    },
    saveCustomSecLabels() {
      const box = document.getElementById('sa-sec-label-editor');
      if (!box) return;
      const next = Object.assign({}, ST.customSecLabels || {});
      box.querySelectorAll('input[data-sec-key]').forEach(inp => {
        const k = inp.getAttribute('data-sec-key');
        const v = String(inp.value || '').trim();
        if (k) {
          if (v) next[k] = v;
          else delete next[k];
        }
      });
      ST.customSecLabels = next;
      try { localStorage.setItem('sa_v2_custom_sec_labels', JSON.stringify(next)); } catch (_e) {}
      try {
        const ev = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || null;
        if (ev) {
          ev.config = Object.assign({}, ev.config || {}, { customSecLabels: next });
          if (SA.DB && typeof SA.DB.saveLocal === 'function') SA.DB.saveLocal();
          if (SA.DB && typeof SA.DB.syncEvent === 'function') SA.DB.syncEvent(ev);
        }
      } catch (_e) {}
      SA.toast('✅ বিভাগ ও উপ-বিভাগের নাম সংরক্ষণ করা হয়েছে।');
      SA.Shell.render();
    },
    resetCustomSecLabels() {
      ST.customSecLabels = {};
      try { localStorage.removeItem('sa_v2_custom_sec_labels'); } catch (_e) {}
      try {
        const ev = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || null;
        if (ev && ev.config && ev.config.customSecLabels) {
          delete ev.config.customSecLabels;
          if (SA.DB && typeof SA.DB.saveLocal === 'function') SA.DB.saveLocal();
          if (SA.DB && typeof SA.DB.syncEvent === 'function') SA.DB.syncEvent(ev);
        }
      } catch (_e) {}
      SA.toast('↺ বিভাগ ও উপ-বিভাগের নাম ডিফল্টে রিসেট করা হয়েছে।');
      SA.Shell.render();
    },
    togglePublicLive() {
      const next = !this.isPublicLiveEnabled();
      try { localStorage.setItem('sa_v2_public_live_fs', next ? '1' : '0'); } catch (_e) {}
      try {
        const ev = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || null;
        if (ev) {
          ev.config = Object.assign({}, ev.config || {}, { publicLiveFullscreen: next });
          if (SA.DB && typeof SA.DB.saveLocal === 'function') SA.DB.saveLocal();
          if (SA.DB && typeof SA.DB.syncEvent === 'function') SA.DB.syncEvent(ev);
        }
      } catch (_e) {}
      SA.toast(next ? '📺 পাবলিক হোম পেজে লাইভ ফুল-স্ক্রিন বাটন চালু করা হয়েছে।' : '🔒 পাবলিক হোম পেজ থেকে লাইভ ফুল-স্ক্রিন বাটন বন্ধ করা হয়েছে।');
      SA.Shell.render();
    },
    openScoreboard,
    closeScoreboard,
    printLiveQrPoster,
    exportBackupJson,
    importMergeJson,
    speakText,
    stopVoice,
    pauseResume: pauseOrResumeVoice,
    preCacheAll: preCacheAllAnnouncements,
    downloadMp3: downloadAnnouncementMp3,
    renderVoiceStudioBar,
    renderFloatingSoundBar,
    getVoiceMode() { return ST.voiceMode; },
    getCallMode() { return ST.callMode; },
    isAutoVar() { return !!ST.autoVar; },
    isMarchDrumOn() { return !!ST.marchDrumOn; },
    toggleMarchDrum() {
      if (ST.marchDrumOn) { stopMarchDrum(); SA.toast('🥁 মার্চিং ড্রাম বন্ধ হয়েছে'); }
      else { startMarchDrum(); SA.toast('🥁 মার্চপাস্ট ড্রাম চালু হয়েছে ✔'); }
      SA.Shell.render();
    },
    setVoiceMode(m) {
      ST.voiceMode = (m === 'female' || m === 'dual') ? m : 'male';
      lsSet('sa_v2_vmode', ST.voiceMode);
      if (ST.voiceMode === 'female') {
        ST.voiceProf = 'female_tanishaa';
        lsSet('sa_v2_vprof', 'female_tanishaa');
      } else {
        if (ST.voiceProf === 'female_tanishaa') ST.voiceProf = ST.maleProf || 'male_bashkar';
        lsSet('sa_v2_vprof', ST.voiceProf);
      }
      const lbl = ST.voiceMode === 'dual' ? '👨👩 যুগল কণ্ঠ (পুরুষ + মহিলা) চালু ✔'
        : ST.voiceMode === 'female' ? '👩 একক মহিলা কণ্ঠ (তনিষা) চালু ✔'
        : '👨 একক পুরুষ কণ্ঠ চালু ✔';
      SA.toast(lbl);
      SA.Shell.render();
    },
    setMaleProf(p) {
      if (p === 'offline_native') {
        ST.voiceProf = 'offline_native';
        lsSet('sa_v2_vprof', 'offline_native');
      } else {
        ST.maleProf = p === 'male_pradeep' ? 'male_pradeep' : 'male_bashkar';
        ST.voiceProf = ST.maleProf;
        lsSet('sa_v2_mprof', ST.maleProf);
        lsSet('sa_v2_vprof', ST.voiceProf);
      }
      SA.toast('কণ্ঠ সেটিংস আপডেট হয়েছে ✔');
      SA.Shell.render();
    },

    sfx(k) { playSfx(k); },
    skipNext() {
      if (ST.queue.length) {
        const nxt = ST.queue.shift();
        stopVoice(true, true);
        executeScriptNow(nxt.text, { title: nxt.title });
        SA.Shell.render();
      } else {
        stopVoice(false, false);
      }
    },

    setSub(s) { ST.liveSub = s; SA.Shell.render(); },
    setHpSub(s) { ST.hpSub = s; SA.Shell.render(); },
    toggleStudioSettings() { this.toggleStudioPanel('voice'); },
    toggleStudioPanel(name) {
      ST.studioPanel = (ST.studioPanel === name) ? '' : name;
      ST.studioOpen = !!ST.studioPanel;
      if (ST.studioPanel === 'cache') refreshCacheStats(false);
      else SA.Shell.render();
    },
    setSportsViewMode(m) {
      ST.sportsViewMode = m === 'setup' ? 'setup' : 'live';
      SA.Shell.render();
    },
    toggleZoneBoard() {
      ST.showZoneBoard = !ST.showZoneBoard;
      SA.Shell.render();
    },
    toggleWakeLockPin() {
      ST.wakeLockPinned = !ST.wakeLockPinned;
      lsSet('sa_v2_wakelock_pin', ST.wakeLockPinned ? '1' : '0');
      if (ST.wakeLockPinned) { requestWakeLock(); SA.toast('🔆 স্ক্রিন ওয়েক-লক চালু — অনুষ্ঠান চলাকালীন স্ক্রিন লক হবে না ✔'); }
      else { releaseWakeLock(); SA.toast('🌙 ওয়েক-লক সাধারণ মোডে ফিরেছে'); }
      SA.Shell.render();
    },
    smoothMuteAll,
    broadcastLiveSlide,
    shouldAutoSanaiOnWelcome() { return !!ST.sanaiAutoWelcome; },
    setSanaiAutoWelcome(on) {
      ST.sanaiAutoWelcome = !!on;
      lsSet('sa_v2_sanai_auto', ST.sanaiAutoWelcome ? '1' : '0');
      SA.toast(ST.sanaiAutoWelcome ? '🎺 অতিথি বরণের আগে অটো-সানাই চালু ✔' : 'অটো-সানাই বন্ধ (ম্যানুয়াল বাটন চালু)');
      SA.Shell.render();
    },
    /* ৩-ইন-১ ডাইরেক্ট ফোন মাইক API */
    openDirectMicModal,
    closeDirectMicModal,
    toggleDirectMic,
    onDirectMicInput(v) {
      ST.micPendingText = String(v || '');
      ST.micTranscript = ST.micPendingText;
    },
    insertDirectMicTag(tag) {
      const box = $('sa-direct-mic-box');
      if (!box) return;
      const cur = box.value || '';
      const next = (cur ? cur.trim() + ' ' : '') + tag + ' ';
      box.value = next;
      ST.micPendingText = next;
      ST.micTranscript = next;
      box.focus();
    },
    speakDirectMicBox(enqueue) {
      const box = $('sa-direct-mic-box');
      const txt = ((box && box.value) || ST.micPendingText || ST.micTranscript || '').trim();
      if (!txt) return SA.toast('আগে কিছু বলুন বা বক্সে লিখুন।');
      if (ST.micActive) stopDirectMic(true);
      const hasLeadTag = /^\[(বেল|সানাই|ফ্যানফেয়ার|ড্রাম|হুইসেল)\]/.test(txt);
      const sc = (ST.micAutoBell && !hasLeadTag ? '[বেল] ' : '') + txt;
      ST.quickDraft = sc;
      ST.micPendingText = txt;
      speakText(sc, { enqueue: !!enqueue, title: 'সরাসরি AI ঘোষণা' });
      syncDirectMicModal();
    },
    clearDirectMicBox() {
      ST.micPendingText = '';
      ST.micTranscript = '';
      const box = $('sa-direct-mic-box');
      if (box) { box.value = ''; box.focus(); }
    },
    setMicMode(m) {
      if (ST.micActive) stopDirectMic(true);
      ST.micMode = ['ai_voice', 'walkie', 'live_pa'].includes(m) ? m : 'ai_voice';
      ST.micNotice = '';
      lsSet('sa_v2_mic_mode', ST.micMode);
      syncDirectMicModal();
      SA.Shell.render();
    },
    setMicAutoSpeak(v) { ST.micAutoSpeak = !!v; lsSet('sa_v2_mic_auto', ST.micAutoSpeak ? '1' : '0'); },
    setMicAutoBell(v) { ST.micAutoBell = !!v; lsSet('sa_v2_mic_bell', ST.micAutoBell ? '1' : '0'); },
    setMicGain(v) {
      ST.micGain = Math.max(0.4, Math.min(2.5, parseFloat(v) || 1.35));
      lsSet('sa_v2_mic_gain', String(ST.micGain));
      if (_liveMicGain) _liveMicGain.gain.value = ST.micGain;
      const el = $('sa-val-micgain');
      if (el) el.textContent = Math.round(ST.micGain * 100) + '%';
    },
    setMicPaRoute(route) {
      const next = route === 'handheld' ? 'handheld' : 'speaker';
      const wasActive = ST.micActive && ST.micMode === 'live_pa';
      ST.micPaRoute = next;
      lsSet('sa_v2_mic_pa_route', next);
      if (wasActive) {
        startLivePaMic();
      } else {
        syncDirectMicModal();
        SA.Shell.render();
      }
    },
    async resumeLiveAudio() {
      const ctx = await ensureAudioUnlocked();
      if (ctx && ctx.state === 'running') {
        SA.toast('🔊 অডিও ইঞ্জিন আনলক ও সচল হয়েছে ✔');
      } else {
        SA.toast('অডিও চালু করতে আরেকবার ট্যাপ করুন।');
      }
      syncDirectMicModal();
    },
    speakMicPending() {
      const txt = (ST.micPendingText || ST.micTranscript || '').trim();
      if (!txt) return;
      const sc = (ST.micAutoBell ? '[বেল] ' : '') + txt;
      ST.quickDraft = sc;
      ST.micPendingText = '';
      speakText(sc, { title: 'ডাইরেক্ট ভয়েস ঘোষণা' });
      SA.Shell.render();
    },
    clearMicPending() { ST.micPendingText = ''; ST.micTranscript = ''; SA.Shell.render(); },
    replayWalkie() { playWalkieBroadcast(); },
    async saveWalkieToVault() {
      if (!ST.micLastRecBuf) return SA.toast('কোনো রেকর্ড করা অডিও নেই।');
      const lbl = prompt('এই রেকর্ডিংটির নাম দিন (যেমন: জরুরি ঘোষণা):', 'নিজস্ব রেকর্ড ঘোষণা');
      if (!lbl || !lbl.trim()) return;
      const id = 'cl_' + Date.now().toString(36);
      const idbKey = 'vault_clip_' + id;
      await SA.IDB.put('kv', { buf: ST.micLastRecBuf.slice(0), type: ST.micLastRecMime || 'audio/webm', name: lbl.trim(), ts: Date.now() }, idbKey);
      ST.customClips = ST.customClips || [];
      ST.customClips.push({ id, label: lbl.trim(), name: lbl.trim(), mime: ST.micLastRecMime || 'audio/webm' });
      saveCustomClips();
      refreshCacheStats(true);
      SA.toast(`💾 "${lbl.trim()}" কাস্টম সাউন্ডবোর্ডে সেভ হয়েছে ✔`);
      SA.Shell.render();
    },
    /* MP3/MP4 অডিও ভল্ট API */
    async uploadVaultSlot(slotKey, inp) {
      const f = inp && inp.files && inp.files[0];
      if (!f || !VAULT_SLOT_META[slotKey]) return;
      SA.toast(`📁 ${f.name} অফলাইন ভল্টে সেভ হচ্ছে...`);
      try {
        const mime = f.type || (/\.mp4$/i.test(f.name) ? 'video/mp4' : 'audio/mpeg');
        const idbKey = 'vault_slot_' + slotKey;
        await SA.IDB.put('kv', { blob: f, size: f.size || 0, type: mime, name: f.name, ts: Date.now() }, idbKey);
        _vaultUrlMap.delete(idbKey);
        ST.vaultSlots[slotKey] = Object.assign({}, ST.vaultSlots[slotKey] || { vol: VAULT_SLOT_META[slotKey].defVol }, {
          name: f.name, mime, enabled: true, hasIdb: true
        });
        saveVaultSlots();
        await refreshCacheStats(true);
        SA.toast(`✅ ${VAULT_SLOT_META[slotKey].label} সেভ হয়েছে ✔`);
        SA.Shell.render();
      } catch (err) {
        SA.toast('ফাইল সেভ ব্যর্থ: ' + (err && err.message ? err.message : 'ত্রুটি'));
      }
      if (inp) inp.value = '';
    },
    toggleVaultSlot(slotKey, on) {
      if (!ST.vaultSlots[slotKey]) return;
      ST.vaultSlots[slotKey].enabled = !!on;
      saveVaultSlots();
      SA.Shell.render();
    },
    setVaultSlotVol(slotKey, v) {
      if (!ST.vaultSlots[slotKey]) return;
      ST.vaultSlots[slotKey].vol = Math.max(0.1, Math.min(1, parseFloat(v) || 0.8));
      saveVaultSlots();
      if (_activeVaultEl && ST.playingVaultKey === ('slot_' + slotKey)) _activeVaultEl.volume = ST.vaultSlots[slotKey].vol;
      if (_marchMp3El && slotKey === 'march') _marchMp3El.volume = ST.vaultSlots[slotKey].vol;
    },
    testVaultSlot(slotKey) {
      if (slotKey === 'march') { this.toggleMarchDrum(); return; }
      if (ST.playingVaultKey === ('slot_' + slotKey)) { stopVaultClip(); SA.Shell.render(); return; }
      if (slotKey === 'sanai') playSanaiAudio(true);
      else playSfx(slotKey);
    },
    async clearVaultSlot(slotKey) {
      if (!VAULT_SLOT_META[slotKey]) return;
      if (slotKey === 'march') stopMarchDrum();
      if (ST.playingVaultKey === ('slot_' + slotKey)) stopVaultClip();
      const idbKey = 'vault_slot_' + slotKey;
      _vaultUrlMap.delete(idbKey);
      if (SA.IDB && SA.IDB.del) await SA.IDB.del('kv', idbKey);
      ST.vaultSlots[slotKey] = { name: '', mime: '', enabled: true, vol: VAULT_SLOT_META[slotKey].defVol, hasIdb: false };
      saveVaultSlots();
      await refreshCacheStats(true);
      SA.toast('🗑 স্লট খালি করা হয়েছে (বিল্ট-ইন সুর চালু)');
      SA.Shell.render();
    },
    async uploadCustomClip(inp) {
      const f = inp && inp.files && inp.files[0];
      if (!f) return;
      const lblIn = $('sa-clip-lbl');
      const label = (lblIn && lblIn.value.trim()) || f.name.replace(/\.[^.]+$/, '');
      try {
        const mime = f.type || (/\.mp4$/i.test(f.name) ? 'video/mp4' : 'audio/mpeg');
        const id = 'cl_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 4);
        await SA.IDB.put('kv', { blob: f, size: f.size || 0, type: mime, name: f.name, ts: Date.now() }, 'vault_clip_' + id);
        ST.customClips = ST.customClips || [];
        ST.customClips.push({ id, label, name: f.name, mime });
        saveCustomClips();
        if (lblIn) lblIn.value = '';
        await refreshCacheStats(true);
        SA.toast(`🎵 "${label}" কাস্টম সাউন্ডবোর্ডে যুক্ত হয়েছে ✔`);
        SA.Shell.render();
      } catch (err) {
        SA.toast('অডিও যোগ ব্যর্থ: ' + (err && err.message ? err.message : 'ত্রুটি'));
      }
      if (inp) inp.value = '';
    },
    playCustomClip(id) {
      const key = 'clip_' + id;
      if (ST.playingVaultKey === key) { stopVaultClip(); SA.Shell.render(); return; }
      playVaultMedia('vault_clip_' + id, 0.88, 0, key);
    },
    async deleteCustomClip(id) {
      if (ST.playingVaultKey === ('clip_' + id)) stopVaultClip();
      _vaultUrlMap.delete('vault_clip_' + id);
      if (SA.IDB && SA.IDB.del) await SA.IDB.del('kv', 'vault_clip_' + id);
      ST.customClips = (ST.customClips || []).filter(c => c.id !== id);
      saveCustomClips();
      await refreshCacheStats(true);
      SA.toast('কাস্টম ক্লিপ মুছে ফেলা হয়েছে');
      SA.Shell.render();
    },
    /* ক্যাশ ও ব্যাকআপ API */
    refreshCacheStats,
    exportAudioCacheBackup,
    importAudioCacheBackup,
    clearTtsCacheOnly,
    isIntraEventMode,
    formatSpokenCatSec,
    STANDARD_CLASS_OPTIONS,
    setCallFilter(f) { ST.callFilter = f || 'all'; SA.Shell.render(); },
    setBoardDateFilter(d) {
      ST.boardDateFilter = String(d || 'all');
      lsSet('sa_v2_board_date_filter', ST.boardDateFilter);
      refreshScoreboardBody();
      if (SA.Shell && SA.Shell.render) SA.Shell.render();
    },
    setCallDateFilter(d) {
      ST.callDateFilter = String(d || 'all');
      lsSet('sa_v2_call_date_filter', ST.callDateFilter);
      const list = eventsInPipeTab(SA.Rules.allEvents(), ST.pipeTab);
      if (list.length) {
        ST.evIdx = list[0].idx;
        ST.evKey = list[0].key;
        lsSet('sa_v2_ev_key', ST.evKey);
      }
      SA.Shell.render();
    },
    setEvIdx(i) {
      const all = SA.Rules.allEvents();
      const idx = Math.max(0, Math.min(Math.max(0, all.length - 1), Number(i) || 0));
      ST.evIdx = idx;
      if (all[idx]) {
        ST.evKey = `${all[idx][0]}|${all[idx][1] || ''}|${all[idx][2]}`;
        lsSet('sa_v2_ev_key', ST.evKey);
      }
      SA.Shell.render();
    },
    stepEvent(delta) {
      const all = SA.Rules.allEvents();
      if (!all.length) return;
      const cur = resolveCurrentEvent(all).idx;
      const nxt = Math.max(0, Math.min(all.length - 1, cur + delta));
      this.setEvIdx(nxt);
    },
    setDest(d) { ST.dest = d; SA.Shell.render(); },
    setWithNames(v) { ST.withNames = !!v; },
    setGuestName(v) { ST.guestName = String(v || '').trim(); lsSet('sa_v2_guest', ST.guestName); },
    setVoiceProf(p) {
      ST.voiceProf = p; lsSet('sa_v2_vprof', p);
      if (p === 'male_bashkar' || p === 'male_pradeep') { ST.maleProf = p; lsSet('sa_v2_mprof', p); }
      SA.toast('কণ্ঠ পরিবর্তন হয়েছে ✔');
      SA.Shell.render();
    },
    setCallMode(m) {
      ST.callMode = m === 'fast' ? 'fast' : 'normal';
      lsSet('sa_v2_call_mode', ST.callMode);
      if (_activeAudio) _activeAudio.playbackRate = effectiveSpeed();
      SA.toast(ST.callMode === 'fast' ? '⚡ দ্রুত মোড চালু (দীর্ঘ কথা ছাড়া সংক্ষিপ্ত ঘোষণা)' : '🎙️ নরমাল মোড চালু (পূর্ণাঙ্গ ও বহুরূপী ঘোষণা)');
      SA.Shell.render();
    },
    toggleAutoVar() {
      ST.autoVar = !ST.autoVar;
      lsSet('sa_v2_autovar', ST.autoVar ? '1' : '0');
      SA.toast(ST.autoVar ? '🎲 বহুরূপী ভ্যারিয়েশন চালু ✔' : '📝 কাস্টম/একক টেমপ্লেট মোড চালু');
      SA.Shell.render();
    },
    toggleMixer() {
      ST.mixerOpen = !ST.mixerOpen;
      lsSet('sa_v2_mixer_open', ST.mixerOpen ? '1' : '0');
      SA.Shell.render();
    },
    applyPaPreset(key) {
      const p = PA_PRESETS[key];
      if (!p) return;
      ST.dspPreset = key;
      ST.dsp = Object.assign({ pitch: ST.dsp.pitch || 0 }, p);
      ST.echoOn = !!p.echoOn;
      ST.eqOn = true;
      lsSet('sa_v2_echo', ST.echoOn ? '1' : '0');
      lsSet('sa_v2_eq', '1');
      saveDsp();
      applyDspParams();
      if (ST.bgmOn) setDuck(_ducked);
      SA.toast(`🎛️ প্রিসেট চালু: ${p.label}`);
      SA.Shell.render();
    },
    setDspParam(key, val) {
      ST.dspPreset = 'custom';
      if (key === 'comp') {
        ST.dsp.comp = String(val || 'med');
      } else {
        const num = parseFloat(val);
        if (!isNaN(num)) ST.dsp[key] = num;
      }
      if (key === 'echoMix' && ST.dsp.echoMix > 0 && !ST.echoOn) {
        ST.echoOn = true;
        lsSet('sa_v2_echo', '1');
      }
      saveDsp();
      applyDspParams();
      if (key === 'duckDepth' && ST.bgmOn) setDuck(_ducked);
      const el = $('dsp-val-' + key);
      if (el) {
        if (key === 'bass' || key === 'mid' || key === 'treble') el.textContent = (ST.dsp[key] >= 0 ? '+' : '') + Number(ST.dsp[key]).toFixed(1) + ' dB';
        else if (key === 'hp') el.textContent = Math.round(ST.dsp.hp) + ' Hz';
        else if (key === 'echoDelay') el.textContent = Math.round(ST.dsp.echoDelay) + ' ms';
        else if (key === 'pitch') el.textContent = (ST.dsp.pitch >= 0 ? '+' : '') + (ST.dsp.pitch || 0) + ' Hz';
        else el.textContent = Math.round(Number(ST.dsp[key]) * 100) + '%';
      }
    },
    resetDsp() {
      ST.dspPreset = 'field';
      ST.dsp = Object.assign({ pitch: 0 }, PA_PRESETS.field);
      ST.echoOn = true;
      ST.eqOn = true;
      lsSet('sa_v2_echo', '1');
      lsSet('sa_v2_eq', '1');
      saveDsp();
      applyDspParams();
      SA.toast('🎛️ অডিও মিক্সার ডিফল্টে রিসেট হয়েছে ✔');
      SA.Shell.render();
    },
    previewNextCallInBox(callNo, explicitKey) {
      const allEv = SA.Rules.allEvents();
      const item = (explicitKey && allEv.find(x => evKeyOf(x) === explicitKey)) || resolveCurrentEvent(allEv).item;
      if (!item) return;
      const sc = buildCallScript(callNo || 1, item, { advance: true });
      ST.quickDraft = sc;
      SA.Shell.render();
      const ta = $('sa-quick-mic');
      if (ta) { ta.value = sc; ta.focus(); }
      SA.toast('🔀 নতুন ভ্যারিয়েশন বক্সে লোড হয়েছে ✔');
    },
    setStyle(s) { ST.style = s; lsSet('sa_v2_style', s); syncVoiceAndDictToCloud(true); SA.toast('ঘোষণার স্টাইল পরিবর্তন হয়েছে ✔'); SA.Shell.render(); },
    setSpeed(v) {
      ST.speed = parseFloat(v) || 1;
      lsSet('sa_v2_vspd', ST.speed);
      if (_activeAudio) _activeAudio.playbackRate = effectiveSpeed();
      const el = $('sa-val-speed');
      if (el) el.textContent = ST.speed.toFixed(2) + 'x';
    },
    toggleEcho() {
      ST.echoOn = !ST.echoOn; lsSet('sa_v2_echo', ST.echoOn ? '1' : '0');
      if (ST.echoOn && (!ST.dsp.echoMix || ST.dsp.echoMix <= 0)) { ST.dsp.echoMix = 0.26; saveDsp(); }
      applyDspParams();
      SA.Shell.render();
    },
    toggleEq() {
      ST.eqOn = !ST.eqOn; lsSet('sa_v2_eq', ST.eqOn ? '1' : '0');
      applyDspParams();
      SA.Shell.render();
    },
    toggleBgm() { if (ST.bgmOn) stopBgm(); else startBgm(); SA.Shell.render(); },
    setBgmMood(m) { ST.bgmMood = m; lsSet('sa_v2_bgm_mood', m); syncVoiceAndDictToCloud(true); if (ST.bgmOn) startBgm(); SA.Shell.render(); },
    setBgmVol(v) {
      ST.bgmVol = Math.max(0.05, Math.min(0.65, parseFloat(v) || 0.26));
      lsSet('sa_v2_bgm_vol', ST.bgmVol); syncVoiceAndDictToCloud(false);
      if (ST.bgmOn) setDuck(_ducked);
      const el = $('sa-val-bgmvol');
      if (el) el.textContent = Math.round(ST.bgmVol * 100) + '%';
    },
    setApplauseStyle(v) {
      ST.applauseStyle = APPLAUSE_PRESETS[v] ? v : 'auditorium';
      lsSet('sa_v2_clap_style', ST.applauseStyle);
      if (ST.applauseStyle !== 'off' && !ST.applauseMp3On) playApplauseAudio(false);
      SA.toast('👏 হাততালি প্রিসেট: ' + (APPLAUSE_PRESETS[ST.applauseStyle] ? APPLAUSE_PRESETS[ST.applauseStyle].label : ST.applauseStyle));
      SA.Shell.render();
    },
    setApplauseVol(v) {
      const n = Math.max(0.15, Math.min(1, parseFloat(v) || 0.88));
      ST.applauseVol = n;
      lsSet('sa_v2_clap_vol', String(n));
      if (_activeApplauseEl) { try { _activeApplauseEl.volume = n; } catch (_e) {} }
    },
    setApplauseMp3On(v) {
      const wantOn = !!v;
      if (wantOn && !hasCustomApplauseMp3()) {
        ST.applauseMp3On = false;
        lsSet('sa_v2_clap_mp3_on', '0');
        SA.toast('আগে "📁 হাততালি MP3 আপলোড" বাটন থেকে একটি হাততালি MP3 আপলোড করুন।');
        SA.Shell.render();
        return;
      }
      ST.applauseMp3On = wantOn;
      lsSet('sa_v2_clap_mp3_on', wantOn ? '1' : '0');
      stopApplause();
      SA.toast(wantOn ? '✅ হাততালি MP3 চালু — এখন সমস্ত জায়গায় আপনার MP3 বাজবে ✔' : '⏸ হাততালি MP3 বন্ধ — এখন MP3 বাজবে না (বিল্ট-ইন বাস্তবসম্মত চালু)');
      SA.Shell.render();
    },
    async uploadApplauseMp3(inp) {
      const f = inp && inp.files && inp.files[0];
      if (!f) return;
      SA.toast('👏 হাততালি MP3 সেভ হচ্ছে...');
      try {
        const ab = await f.arrayBuffer();
        const mime = f.type || 'audio/mpeg';
        if (_applauseObjUrl) { try { URL.revokeObjectURL(_applauseObjUrl); } catch (_e) {} }
        _applauseObjUrl = URL.createObjectURL(new Blob([ab], { type: mime }));
        _applauseHydrated = true;
        if (SA.IDB && SA.IDB.put) {
          await SA.IDB.put('kv', { buf: ab, type: mime, name: f.name, ts: Date.now() }, 'custom_applause_mp3');
          ST.applauseMp3HasIdb = true;
          lsSet('sa_v2_clap_mp3_idb', '1');
        }
        // অনলাইন ও ডেমো মোড না থাকলে ক্লাউডেও ব্যাকআপ সেভ
        if (!SA.DEMO_LOCAL_ONLY && SA.DB && SA.DB.uploadMedia) {
          try {
            const me = SA.Auth.getCurrentUnit() || { id: null, name: 'audio' };
            const ext = (f.name.split('.').pop() || 'mp3').toLowerCase();
            const rec = await SA.DB.uploadMedia(f, { unitId: me.id, unitName: me.name, kind: 'audio', ext, label: 'applause_' + f.name.replace(/\.[^.]+$/, ''), originalName: f.name });
            if (rec && rec.public_url) {
              ST.applauseMp3Url = rec.public_url;
              lsSet('sa_v2_clap_mp3_url', ST.applauseMp3Url);
            }
          } catch (_e) {}
        }
        ST.applauseMp3Name = f.name;
        ST.applauseMp3On = true;
        lsSet('sa_v2_clap_mp3_name', f.name);
        lsSet('sa_v2_clap_mp3_on', '1');
        SA.toast(`👏 হাততালি MP3 যুক্ত ও চালু হয়েছে: ${f.name} ✔`);
        SA.Shell.render();
        playApplauseAudio(true);
      } catch (err) {
        SA.toast('হাততালি MP3 সেভ ব্যর্থ: ' + (err && err.message ? err.message : 'ত্রুটি'));
      }
      if (inp) inp.value = '';
    },
    testApplauseMp3() {
      playApplauseAudio(true);
    },
    async clearApplauseMp3() {
      stopApplause();
      if (_applauseObjUrl) { try { URL.revokeObjectURL(_applauseObjUrl); } catch (_e) {} _applauseObjUrl = ''; }
      if (SA.IDB && SA.IDB.del) { try { await SA.IDB.del('kv', 'custom_applause_mp3'); } catch (_e) {} }
      ST.applauseMp3Url = '';
      ST.applauseMp3Name = '';
      ST.applauseMp3HasIdb = false;
      ST.applauseMp3On = false;
      lsSet('sa_v2_clap_mp3_url', '');
      lsSet('sa_v2_clap_mp3_name', '');
      lsSet('sa_v2_clap_mp3_idb', '0');
      lsSet('sa_v2_clap_mp3_on', '0');
      SA.toast('🗑 নিজস্ব হাততালি MP3 মুছে ফেলা হয়েছে (বিল্ট-ইন বাস্তবসম্মত চালু)');
      SA.Shell.render();
    },

    async uploadCustomMp3(inp) {
      const f = inp && inp.files && inp.files[0];
      if (!f) return;
      SA.toast('নিজস্ব BGM MP3 অফলাইন ও ক্লাউডে সেভ হচ্ছে...');
      try {
        const ab = await f.arrayBuffer();
        const mime = f.type || 'audio/mpeg';
        if (_bgmObjUrl) { try { URL.revokeObjectURL(_bgmObjUrl); } catch (_e) {} }
        _bgmObjUrl = URL.createObjectURL(new Blob([ab], { type: mime }));
        _bgmHydrated = true;
        if (SA.IDB && SA.IDB.put) {
          await SA.IDB.put('kv', { buf: ab, type: mime, name: f.name, ts: Date.now() }, 'custom_bgm_mp3');
          ST.bgmMp3HasIdb = true;
          lsSet('sa_v2_bgm_mp3_idb', '1');
        }
        if (!SA.DEMO_LOCAL_ONLY && SA.DB && SA.DB.uploadMedia) {
          try {
            const me = SA.Auth.getCurrentUnit() || { id: null, name: 'audio' };
            const ext = (f.name.split('.').pop() || 'mp3').toLowerCase();
            const rec = await SA.DB.uploadMedia(f, { unitId: me.id, unitName: me.name, kind: 'audio', ext, label: f.name.replace(/\.[^.]+$/, ''), originalName: f.name });
            if (rec && rec.public_url) { ST.bgmMp3Url = rec.public_url; lsSet('sa_v2_bgm_mp3', ST.bgmMp3Url); }
          } catch (_e) {}
        }
        ST.bgmMp3Name = f.name; ST.bgmMood = 'mp3';
        lsSet('sa_v2_bgm_mp3_name', ST.bgmMp3Name); lsSet('sa_v2_bgm_mood', 'mp3');
        startBgm();
        SA.toast('🎵 নিজস্ব BGM MP3 অফলাইনে সেভ ও চালু হয়েছে ✔');
        SA.Shell.render();
      } catch (err) {
        SA.toast('BGM MP3 সেভ ব্যর্থ: ' + (err && err.message ? err.message : 'ত্রুটি'));
      }
      if (inp) inp.value = '';
    },
    testVoice() {
      speakText('[বেল] [পুরুষ] নমস্কার! স্পোর্টস অ্যারিনা ডাইনামিক অডিও স্টুডিও এখন সম্পূর্ণ প্রস্তুত। [বিরতি] [মহিলা] আজকের ক্রীড়া ও সাংস্কৃতিক অনুষ্ঠানে উপস্থিত সকলকে জানাই আন্তরিক স্বাগতম ও শুভেচ্ছা! [তালি]', { title: 'ভয়েস ও সাউন্ডবোর্ড টেস্ট' });
    },

    setPipeTab(t) {
      ST.pipeTab = ['call1', 'call2', 'call3', 'active'].includes(t) ? t : 'call1';
      const all = SA.Rules.allEvents();
      const list = eventsInPipeTab(all, ST.pipeTab);
      if (list.length && !list.some(o => o.key === ST.evKey)) {
        ST.evIdx = list[0].idx;
        ST.evKey = list[0].key;
        lsSet('sa_v2_ev_key', ST.evKey);
      }
      SA.Shell.render();
    },

    selectPipeKey(keyStr, scrollTop) {
      if (!keyStr) return;
      const all = SA.Rules.allEvents();
      const idx = all.findIndex(x => evKeyOf(x) === keyStr);
      if (idx >= 0) {
        ST.evIdx = idx;
        ST.evKey = keyStr;
        lsSet('sa_v2_ev_key', ST.evKey);
        SA.Shell.render();
        if (scrollTop) {
          const card = $('sa-pipe-active-card');
          if (card && card.scrollIntoView) {
            try { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (_e) {}
          }
        }
      }
    },

    setAutoAdvanceCall1(v) {
      ST.autoAdvanceCall1 = !!v;
      lsSet('sa_v2_auto_adv_c1', ST.autoAdvanceCall1 ? '1' : '0');
      SA.Shell.render();
    },

    clearMovedBanner() {
      ST.lastMovedBanner = null;
      SA.Shell.render();
    },

    async setEventPipeStage(keyStr, targetStage) {
      const all = SA.Rules.allEvents();
      const idx = all.findIndex(x => evKeyOf(x) === keyStr);
      if (idx < 0) return;
      const item = all[idx];
      ST.calls[keyStr] = ST.calls[keyStr] || {};
      ST.calls[keyStr].stage = targetStage;
      if (targetStage === 'call1') {
        ST.calls[keyStr].c1 = false;
        ST.calls[keyStr].c2 = false;
        ST.calls[keyStr].c3 = false;
      } else if (targetStage === 'call2') {
        ST.calls[keyStr].c1 = true;
        ST.calls[keyStr].c2 = false;
        ST.calls[keyStr].c3 = false;
      } else if (targetStage === 'call3') {
        ST.calls[keyStr].c1 = true;
        ST.calls[keyStr].c3 = false;
      }
      saveCallLog();
      if (SA.CallingFlow && SA.CallingFlow.setStatus) {
        const flowSt = targetStage === 'call1' ? 'pending'
          : (targetStage === 'call2' || targetStage === 'call3') ? 'calling'
          : targetStage === 'done' ? 'done' : 'running';
        await SA.CallingFlow.setStatus(item[0], item[1], item[2], flowSt, true);
      }
      ST.evIdx = idx;
      ST.evKey = keyStr;
      lsSet('sa_v2_ev_key', ST.evKey);
      ST.pipeTab = pipeTabForStage(targetStage);
      SA.Shell.render();
    },

    async sendReadyToCall3(keyStr) {
      const all = SA.Rules.allEvents();
      const idx = all.findIndex(x => evKeyOf(x) === keyStr);
      if (idx < 0) return;
      const item = all[idx];
      const lbl = `${SA.Rules.catLabel(item[0])}${item[1] ? ' ' + SA.Rules.secLabel(item[0], item[1], false) : ''} — ${item[2]}`;
      const beforeList = eventsInPipeTab(all, 'call2');
      const curPos = beforeList.findIndex(o => o.key === keyStr);
      ST.calls[keyStr] = ST.calls[keyStr] || {};
      ST.calls[keyStr].stage = 'call3';
      saveCallLog();
      ST.lastMovedBanner = { evKey: keyStr, label: lbl, fromStage: 'call2', toStage: 'call3', callNo: 0 };
      const afterList = eventsInPipeTab(all, 'call2');
      const nextObj = afterList[curPos] || afterList[0] || null;
      if (nextObj) { ST.evIdx = nextObj.idx; ST.evKey = nextObj.key; lsSet('sa_v2_ev_key', ST.evKey); }
      SA.toast(`✅ সবাই উপস্থিত — «${item[2]}» সরাসরি ৩য় কল তালিকায় গেছে ✔`);
      SA.Shell.render();
    },

    repeatCallForKey(keyStr, callNo) {
      const all = SA.Rules.allEvents();
      const idx = all.findIndex(x => evKeyOf(x) === keyStr);
      if (idx < 0) return;
      const item = all[idx];
      ST.evIdx = idx;
      ST.evKey = keyStr;
      lsSet('sa_v2_ev_key', ST.evKey);
      ST.calls[keyStr] = ST.calls[keyStr] || {};
      ST.calls[keyStr]['c' + callNo] = true;
      ST.calls[keyStr]['c' + callNo + 'Count'] = (ST.calls[keyStr]['c' + callNo + 'Count'] || 0) + 1;
      ST.calls[keyStr]['c' + callNo + 'At'] = Date.now();
      saveCallLog();
      const script = buildCallScript(callNo, item);
      const callTag = callNo === 3 ? '৩য় কল (পুনরায়)' : `${callNo}ম কল (পুনরায়)`;
      const evLabel = `${SA.Rules.catLabel(item[0])}${item[1] ? ' ' + SA.Rules.secLabel(item[0], item[1], false) : ''} — ${item[2]}`;
      const annLabel = `${callTag} • ${evLabel}`;
      if (script) {
        speakText(script, { title: `${callTag} — ${item[2]}`, evKey: keyStr, evLabel: annLabel });
      }
      SA.Shell.render();
    },

    announceResultForKey(keyStr) {
      const parts = String(keyStr || '').split('|');
      if (parts.length < 3) return;
      const cat = parts[0], sec = parts[1] || '', evName = parts.slice(2).join('|');
      const r = (SA.DB.state.results || []).find(x => x.cat === cat && (x.sec || '') === sec && x.ev === evName);
      if (!r) return SA.toast('এই ইভেন্টের ফলাফল এখনও প্রকাশিত হয়নি।');
      speakText(buildResultScript(r), { title: `ফলাফল — ${r.ev}`, allowSmartApplause: true });
    },

    triggerCallForKey(keyStr, callNo, enqueue) {
      if (!keyStr) return;
      this.triggerCall(callNo, enqueue, keyStr);
    },

    triggerCall(callNo, enqueue, explicitKey) {
      const allEv = SA.Rules.allEvents();
      let item = null;
      if (explicitKey) {
        const exIdx = allEv.findIndex(x => evKeyOf(x) === explicitKey);
        if (exIdx >= 0) {
          ST.evIdx = exIdx;
          ST.evKey = explicitKey;
          lsSet('sa_v2_ev_key', ST.evKey);
          item = allEv[exIdx];
        }
      }
      if (!item) item = resolveCurrentEvent(allEv).item;
      if (!item) return;
      const k = evKeyOf(item);
      const fromStage = getEventPipeStage(item[0], item[1], item[2]);
      const toStage = callNo === 1 ? 'call2' : callNo === 2 ? 'call3' : 'running';

      const script = buildCallScript(callNo, item);
      if (callNo === 2 && !script) {
        this.sendReadyToCall3(k);
        return;
      }

      const curTabList = eventsInPipeTab(allEv, ST.pipeTab);
      const posInTab = curTabList.findIndex(o => o.key === k);

      ST.calls[k] = ST.calls[k] || {};
      ST.calls[k]['c' + callNo] = true;
      ST.calls[k]['c' + callNo + 'Count'] = (ST.calls[k]['c' + callNo + 'Count'] || 0) + 1;
      ST.calls[k]['c' + callNo + 'At'] = Date.now();
      ST.calls[k].stage = toStage;
      saveCallLog();

      if (SA.CallingFlow && SA.CallingFlow.setStatus) {
        const nextSt = callNo === 3 ? 'running' : 'calling';
        SA.CallingFlow.setStatus(item[0], item[1], item[2], nextSt, true);
      }

      const evLabel = `${SA.Rules.catLabel(item[0])}${item[1] ? ' ' + SA.Rules.secLabel(item[0], item[1], false) : ''} — ${item[2]}`;
      if (callNo === 1 && ST.callTimerMins > 0) {
        this.startCallTimer(evLabel);
      } else if (callNo >= 2) {
        this.clearCallTimer(true);
      }

      ST.lastMovedBanner = { evKey: k, label: evLabel, fromStage, toStage, callNo };

      const shouldAutoNext = (callNo === 1 && ST.autoAdvanceCall1) || callNo === 2 || callNo === 3;
      if (shouldAutoNext) {
        const nextList = eventsInPipeTab(allEv, ST.pipeTab);
        const nextObj = nextList[posInTab] || nextList[0] || null;
        if (nextObj) {
          ST.evIdx = nextObj.idx;
          ST.evKey = nextObj.key;
          lsSet('sa_v2_ev_key', ST.evKey);
        }
      }

      const callTag = callNo === 3 ? '৩য় কল (ভেন্যু ও জাজ রেডি)' : `${callNo}ম কল`;
      const annLabel = `${callTag} • ${evLabel}`;
      if (script) {
        speakText(script, { enqueue: !!enqueue, title: `${callTag} — ${item[2]}`, evKey: !enqueue ? k : '', evLabel: !enqueue ? annLabel : '' });
      }
      SA.Shell.render();
    },

    setApplauseMode(m) {
      ST.applauseMode = (m === 'auto' || m === 'smart') ? m : 'manual';
      lsSet('sa_v2_clap_mode', ST.applauseMode);
      const msg = ST.applauseMode === 'manual' ? '🖐️ হাততালি ম্যানুয়াল মোড চালু (শুধু বাটন চাপলে বাজবে)' : ST.applauseMode === 'smart' ? '🎯 স্মার্ট হাততালি চালু (শুধু প্রশংসা ও ফলাফলে অটো)' : '🔁 সবসময় অটো হাততালি চালু';
      SA.toast(msg);
      SA.Shell.render();
    },

    selectEventByKey(cat, sec, evName) {
      const all = SA.Rules.allEvents();
      const idx = all.findIndex(x => x[0] === cat && (x[1] || '') === (sec || '') && x[2] === evName);
      if (idx >= 0) {
        ST.evIdx = idx;
        ST.evKey = `${cat}|${sec || ''}|${evName}`;
        lsSet('sa_v2_ev_key', ST.evKey);
        ST.pipeTab = pipeTabForStage(getEventPipeStage(cat, sec || '', evName));
        ST.liveSub = 'calling';
        SA.Shell.render();
      }
    },

    async setCurrentEventStatus(status) {
      const item = SA.Rules.allEvents()[ST.evIdx];
      if (!item || !SA.CallingFlow || !SA.CallingFlow.setStatus) return;
      await SA.CallingFlow.setStatus(item[0], item[1], item[2], status);
    },

    setHeatSize(n) {
      ST.heatSize = Math.max(4, Math.min(10, parseInt(n, 10) || 8));
      lsSet('sa_v2_heat_size', String(ST.heatSize));
      SA.Shell.render();
    },

    announceHeat(heatIdx, explicitKey) {
      const allEv = SA.Rules.allEvents();
      const item = (explicitKey && allEv.find(x => evKeyOf(x) === explicitKey)) || resolveCurrentEvent(allEv).item;
      if (!item) return;
      const aths = athletesForEvent(item);
      const sz = Math.max(4, Math.min(10, Number(ST.heatSize) || 8));
      const slice = aths.slice(heatIdx * sz, (heatIdx + 1) * sz);
      if (!slice.length) return SA.toast('এই হিটে কোনো প্রতিযোগী নেই');
      const _catSec = spokenCatSecOf(item[0], item[1]);
      const lanes = slice.map((a, i) => `লেন ${i + 1}, চেস্ট নম্বর ${a.chest || ''}, ${a.name_bn || toBnSchoolOrName(a.name)}`).join('। ');
      const sc = `[বেল] [পুরুষ] দৃষ্টি আকর্ষণ করছি! ${_catSec}, ${item[2]} প্রতিযোগিতার হিট নম্বর ${heatIdx + 1}-এর প্রতিযোগী ও লেন ঘোষণা করা হচ্ছে। [বিরতি] [মহিলা] ${lanes}। [পুরুষ] হিট নম্বর ${heatIdx + 1}-এর সকল প্রতিযোগীকে নিজেদের নির্ধারিত লেনে দ্রুত অবস্থান নেওয়ার অনুরোধ করছি।`;
      ST.quickDraft = sc;
      speakText(sc, { title: `হিট-${heatIdx + 1} লেন কল — ${item[2]}` });
    },

    setCallTimerMins(m) {
      ST.callTimerMins = Math.max(0, Math.min(15, parseInt(m, 10) || 0));
      lsSet('sa_v2_call_timer_mins', String(ST.callTimerMins));
      if (ST.callTimerMins === 0) this.clearCallTimer(true);
      SA.Shell.render();
    },

    startCallTimer(evLabel) {
      if (ST._callTimerInt) { clearInterval(ST._callTimerInt); ST._callTimerInt = null; }
      ST.callTimerEv = evLabel || '';
      ST.callTimerEnd = Date.now() + (ST.callTimerMins * 60 * 1000);
      ST.callTimerAlerted = false;
      ST._callTimerInt = setInterval(() => {
        const rem = Math.max(0, Math.ceil((ST.callTimerEnd - Date.now()) / 1000));
        const valEl = $('sa-call-timer-val');
        if (valEl) valEl.textContent = `${Math.floor(rem / 60)}:${String(rem % 60).padStart(2, '0')}`;
        if (rem <= 0 && !ST.callTimerAlerted) {
          ST.callTimerAlerted = true;
          clearInterval(ST._callTimerInt);
          ST._callTimerInt = null;
          playSfx('bell');
          SA.toast(`⏰ ২য় কলের সময় হয়েছে: ${ST.callTimerEv}`);
          if (SA.Shell && SA.Shell.render) SA.Shell.render();
        }
      }, 1000);
    },

    clearCallTimer(silent) {
      if (ST._callTimerInt) { clearInterval(ST._callTimerInt); ST._callTimerInt = null; }
      ST.callTimerEnd = 0;
      ST.callTimerEv = '';
      ST.callTimerAlerted = false;
      if (!silent && SA.Shell && SA.Shell.render) SA.Shell.render();
    },

    announceLostFound() {
      const detail = prompt('হারানো বাচ্চা বা জিনিসের বিবরণ লিখুন (যেমন: তৃতীয় শ্রেণির ছাত্র সোহম, বা একটি নীল জলের বোতল):', '');
      if (!detail || !detail.trim()) return;
      const sc = `[বেল] [পুরুষ] জরুরি বিজ্ঞপ্তি! সকলের দৃষ্টি আকর্ষণ করছি। [বিরতি] [মহিলা] ${detail.trim()}—এই বিষয়ে যেকোনো তথ্য বা সংশ্লিষ্ট অভিভাবক ও শিক্ষকদের অনুগ্রহ করে অবিলম্বে মূল মঞ্চের কন্ট্রোল ডেস্কে যোগাযোগ করার অনুরোধ জানানো হচ্ছে।`;
      ST.quickDraft = sc;
      speakText(sc, { title: 'জরুরি বিজ্ঞপ্তি (হারানো/পাওয়া)' });
    },
    downloadCurrentCallMp3(explicitKey) {
      const allEv = SA.Rules.allEvents();
      const item = (explicitKey && allEv.find(x => evKeyOf(x) === explicitKey)) || resolveCurrentEvent(allEv).item;
      if (!item) return;
      downloadAnnouncementMp3(buildCallScript(1, item), `call-${item[0]}-${item[1]}-${item[2]}`);
    },
    callSingleAthlete(aid, explicitKey) {
      const allEv = SA.Rules.allEvents();
      const item = (explicitKey && allEv.find(x => evKeyOf(x) === explicitKey)) || resolveCurrentEvent(allEv).item || ['boys', 'A', ''];
      const a = (SA.DB.state.athletes || []).find(x => String(x.id) === String(aid));
      if (!a) return;
      const destTxt = ST.dest === 'field' ? 'খেলার মাঠে' : 'কলিং রুমে';
      const _catSec = spokenCatSecOf(item[0], item[1]);
      speakText(`[বেল] ${_catSec}, ${item[2]} প্রতিযোগিতার জন্য ঘোষণা করছি নাম ও চেস্ট নম্বর [বিরতি] ${a.name_bn || toBnSchoolOrName(a.name)} [বিরতি] চেস্ট নম্বর ${a.chest || ''}। দ্রুত ${destTxt} রিপোর্ট করো।`, { title: `কল: #${a.chest}` });
    },
    announceResultById(resultId, enqueue) {
      const r = (SA.DB.state.results || []).find(x => String(x.id) === String(resultId));
      if (!r) return SA.toast('ফলাফল পাওয়া যায়নি।');
      if (ST.resultRoyalBgm && !ST.bgmOn) {
        if (ST.bgmMood !== 'mp3') ST.bgmMood = 'royal';
        startBgm();
      }
      const wStr = (r.winners || []).slice(0, 3).map(w => `${w.pos}ম: ${w.name_bn || w.name}`).join(' • ');
      broadcastLiveSlide({
        kind: 'result',
        badge: '🏆 চূড়ান্ত ফলাফল ঘোষণা',
        title: `${SA.Rules.catLabel(r.cat)} ${r.sec ? SA.Rules.secLabel(r.cat, r.sec) : ''} — ${r.ev}`,
        subtitle: wStr,
        detail: 'অভিনন্দন সকল বিজয়ী প্রতিযোগীকে!'
      });
      speakText(buildResultScript(r), { enqueue: !!enqueue, title: `ফলাফল — ${r.ev}`, allowSmartApplause: true });
    },
    announceCurrentResult() {
      const item = resolveCurrentEvent(SA.Rules.allEvents()).item;
      if (!item) return;
      const r = (SA.DB.state.results || []).find(x => x.cat === item[0] && (x.sec || '') === (item[1] || '') && x.ev === item[2]);
      if (!r) return SA.toast('এই ইভেন্টের ফলাফল এখনও প্রকাশিত হয়নি।');
      this.announceResultById(r.id, false);
    },
    setResMode(m) {
      ST.resMode = m === 'live' ? 'live' : 'prize';
      lsSet('sa_v2_res_mode', ST.resMode);
      ST.resCurId = '';
      SA.Shell.render();
    },
    setResLiveOrder(o) {
      ST.resLiveOrder = o === 'master' ? 'master' : 'entry';
      lsSet('sa_v2_res_lorder', ST.resLiveOrder);
      ST.resCurId = '';
      SA.Shell.render();
    },
    setResPrizeOrder(o) {
      ST.resPrizeOrder = o === 'boys_first' ? 'boys_first' : 'girls_first';
      lsSet('sa_v2_res_porder', ST.resPrizeOrder);
      ST.resCurId = '';
      SA.Shell.render();
    },
    selectResById(id) {
      ST.resCurId = String(id || '');
      SA.Shell.render();
    },
    stepRes(delta) {
      const pending = getOrderedResultsForAnnounce().filter(r => !ST.resDoneMap[r.id]);
      if (!pending.length) return;
      let idx = pending.findIndex(r => String(r.id) === String(ST.resCurId));
      if (idx < 0) idx = 0;
      const nxt = Math.max(0, Math.min(pending.length - 1, idx + delta));
      ST.resCurId = String(pending[nxt].id);
      SA.Shell.render();
    },
    toggleResDone(id) {
      const r = (SA.DB.state.results || []).find(x => String(x.id) === String(id));
      const lbl = r ? `${SA.Rules.catLabel(r.cat)} ${r.sec ? SA.Rules.secLabel(r.cat, r.sec) : ''} — ${r.ev}` : 'ফলাফল';
      if (ST.resDoneMap[id]) {
        delete ST.resDoneMap[id];
        if (ST.lastHiddenRes && String(ST.lastHiddenRes.id) === String(id)) ST.lastHiddenRes = null;
        SA.toast(`↩ "${lbl}" সক্রিয় তালিকায় ফিরেছে ✔`);
      } else {
        ST.resDoneMap[id] = true;
        ST.lastHiddenRes = { id, label: lbl };
        SA.toast(`✓ "${lbl}" ঘোষিত ও হাইড হয়েছে`);
      }
      saveResDoneMap();
      SA.Shell.render();
    },
    markResDoneAndNext(id) {
      const r = (SA.DB.state.results || []).find(x => String(x.id) === String(id));
      const lbl = r ? `${SA.Rules.catLabel(r.cat)} ${r.sec ? SA.Rules.secLabel(r.cat, r.sec) : ''} — ${r.ev}` : 'ফলাফল';
      ST.resDoneMap[id] = true;
      ST.lastHiddenRes = { id, label: lbl };
      saveResDoneMap();
      const pending = getOrderedResultsForAnnounce().filter(x => !ST.resDoneMap[x.id]);
      ST.resCurId = pending[0] ? String(pending[0].id) : '';
      SA.toast('✓ ঘোষিত ও হাইড হয়েছে — পরবর্তী ফলাফল প্রস্তুত ✔');
      SA.Shell.render();
    },
    restoreResult(id) {
      delete ST.resDoneMap[id];
      if (ST.lastHiddenRes && String(ST.lastHiddenRes.id) === String(id)) ST.lastHiddenRes = null;
      ST.resCurId = String(id || '');
      saveResDoneMap();
      SA.toast('↩ ফলাফলটি সক্রিয় তালিকায় ফিরিয়ে আনা হয়েছে ✔');
      SA.Shell.render();
    },
    restoreAllResults() {
      ST.resDoneMap = {};
      ST.lastHiddenRes = null;
      ST.showHiddenResults = false;
      saveResDoneMap();
      SA.toast('↩ সব ফলাফল পুনরায় সক্রিয় করা হয়েছে ✔');
      SA.Shell.render();
    },
    toggleHiddenResults() { ST.showHiddenResults = !ST.showHiddenResults; SA.Shell.render(); },
    clearLastHiddenRes() { ST.lastHiddenRes = null; SA.Shell.render(); },
    setPrizeWinOrder(ord) {
      ST.prizeWinOrder = ord === '123' ? '123' : '321';
      lsSet('sa_v2_prize_worder', ST.prizeWinOrder);
      SA.toast(ST.prizeWinOrder === '123' ? '🥇 ১ম → ২য় → ৩য় ক্রম সেট হয়েছে' : '🥉 ৩য় → ২য় → ১ম (সাসপেন্স) ক্রম সেট হয়েছে');
      SA.Shell.render();
    },
    setPrizePresenter(id) {
      ST.prizePresenterKey = String(id || '');
      lsSet('sa_v2_prize_pres_key', ST.prizePresenterKey);
      const p = getActivePrizePresenter();
      if (p && p.name) {
        ST.guestName = p.role ? `${p.role}, ${p.name}` : p.name;
        lsSet('sa_v2_guest', ST.guestName);
      }
      SA.Shell.render();
    },
    promptAddPrizePresenter() {
      const name = prompt('পুরস্কারদাতার নাম লিখুন (অতিথি / শিক্ষক / ভলেন্টিয়ার):', '');
      if (!name || !name.trim()) return;
      const role = prompt('পদবি / ভূমিকা লিখুন (যেমন: প্রধান শিক্ষক / সহকারী শিক্ষক / বিশেষ অতিথি / স্বেচ্ছাসেবক):', 'শিক্ষক মহাশয়');
      const id = 'cp_' + Date.now().toString(36);
      ST.prizeExtraPresenters = ST.prizeExtraPresenters || [];
      ST.prizeExtraPresenters.push({ id, name: name.trim(), role: (role || '').trim() });
      lsSet('sa_v2_prize_presenters', JSON.stringify(ST.prizeExtraPresenters));
      ST.prizePresenterKey = id;
      lsSet('sa_v2_prize_pres_key', id);
      SA.toast(`✅ ${name.trim()} পুরস্কারদাতা তালিকায় যুক্ত হয়েছে ✔`);
      SA.Shell.render();
    },
    delPrizePresenter(id) {
      ST.prizeExtraPresenters = (ST.prizeExtraPresenters || []).filter(p => p.id !== id);
      lsSet('sa_v2_prize_presenters', JSON.stringify(ST.prizeExtraPresenters));
      ST.prizePresenterKey = '';
      lsSet('sa_v2_prize_pres_key', '');
      SA.toast('পুরস্কারদাতা তালিকা থেকে মুছে ফেলা হয়েছে');
      SA.Shell.render();
    },
    announcePrizeStep1(resultId) {
      const r = (SA.DB.state.results || []).find(x => String(x.id) === String(resultId));
      if (!r) return SA.toast('ফলাফল পাওয়া যায়নি।');
      if (ST.resultRoyalBgm && !ST.bgmOn) {
        if (ST.bgmMood !== 'mp3') ST.bgmMood = 'royal';
        startBgm();
      }
      const vars = buildVars(null, r);
      vars.winners = formatPrizeWinnersStr(r, ST.prizeWinOrder);
      const tpl = pickPrizeStepVar('step1');
      const sc = fillTemplate(tpl, vars);
      ST.quickDraft = sc;
      const wStr = (r.winners || []).slice(0, 3).map(w => `${w.pos}ম: ${w.name_bn || w.name}`).join(' • ');
      broadcastLiveSlide({
        kind: 'prize',
        badge: '📢 ভিক্টরি স্ট্যান্ডে আহ্বান',
        title: `${SA.Rules.catLabel(r.cat)} ${r.sec ? SA.Rules.secLabel(r.cat, r.sec) : ''} — ${r.ev}`,
        subtitle: wStr,
        detail: 'বিজয়ীরা ভিক্টরি স্ট্যান্ডে অবস্থান নাও!'
      });
      speakText(sc, { title: `ভিক্টরি স্ট্যান্ড — ${r.ev}` });
    },
    announcePrizeStep2(resultId) {
      const r = (SA.DB.state.results || []).find(x => String(x.id) === String(resultId));
      const p = getActivePrizePresenter();
      const presSpoken = formatPresenterSpoken(p);
      const tpl = pickPrizeStepVar('step2');
      const sc = fillTemplate(tpl, { presenter: presSpoken });
      ST.quickDraft = sc;
      if (r) {
        broadcastLiveSlide({
          kind: 'prize',
          badge: '🏅 পুরস্কার প্রদান',
          title: `${p.name}${p.role ? ' (' + p.role + ')' : ''}`,
          subtitle: `${SA.Rules.catLabel(r.cat)} ${r.sec ? SA.Rules.secLabel(r.cat, r.sec) : ''} — ${r.ev}`,
          detail: 'বিজয়ীদের হাতে পুরস্কার তুলে দেওয়া হচ্ছে'
        });
      }
      speakText(sc, { title: `পুরস্কার প্রদান — ${p.name}` });
    },
    announcePrizeStep3() {
      const p = getActivePrizePresenter();
      const tpl = pickPrizeStepVar('step3');
      const sc = fillTemplate(tpl, { presenter: formatPresenterSpoken(p) });
      ST.quickDraft = sc;
      speakText(sc, { title: 'করতালি ও অভিনন্দন', allowSmartApplause: true });
    },
    announcePrizeById(resultId, enqueue) {
      const r = (SA.DB.state.results || []).find(x => String(x.id) === String(resultId));
      if (!r) return SA.toast('ফলাফল পাওয়া যায়নি।');
      if (ST.resultRoyalBgm && !ST.bgmOn) {
        if (ST.bgmMood !== 'mp3') ST.bgmMood = 'royal';
        startBgm();
      }
      const vars = buildVars(null, r);
      const sc = fillTemplate(ST.templates.prize || DEFAULT_TEMPLATES.prize, vars);
      ST.quickDraft = sc;
      const wStr = (r.winners || []).slice(0, 3).map(w => `${w.pos}ম: ${w.name_bn || w.name}`).join(' • ');
      broadcastLiveSlide({
        kind: 'prize',
        badge: '🏅 পুরস্কার বিতরণী মঞ্চ',
        title: `${SA.Rules.catLabel(r.cat)} ${r.sec ? SA.Rules.secLabel(r.cat, r.sec) : ''} — ${r.ev}`,
        subtitle: wStr,
        detail: `পুরস্কার প্রদান: ${ST.guestName || 'মাননীয় প্রধান অতিথি'}`
      });
      speakText(sc, { enqueue: !!enqueue, title: `পুরস্কার মঞ্চ — ${r.ev}`, allowSmartApplause: true });
    },

    /* ডাইনামিক বোর্ড অ্যাকশন */
    _resolveDynamicScript(key) {
      const allEv = SA.Rules.allEvents();
      const item = allEv[ST.evIdx] || ['boys', 'A', ''];
      const rs = scopedResults();
      const activeRes = rs.find(x => x.cat === item[0] && (x.sec || '') === (item[1] || '') && x.ev === item[2]) || rs[0] || null;
      const vars = buildVars(item, activeRes);
      return fillTemplate(ST.templates[key] || DEFAULT_TEMPLATES[key] || '', vars);
    },
    playDynamic(key, enqueue) {
      const sc = this._resolveDynamicScript(key);
      if (!sc) return;
      const labels = { welcome: 'উদ্বোধনী স্বাগত ভাষণ', race_start: 'রেস স্টার্ট কাউন্টডাউন', prize: 'ভিক্টরি স্ট্যান্ড পুরস্কার', closing: 'সমাপ্তি ও ধন্যবাদ' };
      speakText(sc, { enqueue: !!enqueue, title: labels[key] || key });
    },
    loadDynamicToBox(key) {
      ST.quickDraft = this._resolveDynamicScript(key);
      SA.Shell.render();
      const box = $('sa-quick-mic');
      if (box) box.focus();
    },
    announceLivePoints(enqueue) {
      const vars = buildVars(null, null);
      const sc = `[বেল] এখন জানিয়ে দিচ্ছি এখন পর্যন্ত শীর্ষ পয়েন্ট তালিকা। [বিরতি] ${vars.top3points} [তালি]`;
      speakText(sc, { enqueue: !!enqueue, title: 'লাইভ পয়েন্ট আপডেট' });
    },

    insertTag(tag) {
      const box = $('sa-quick-mic');
      if (!box) return;
      const pos = box.selectionStart || box.value.length;
      box.value = box.value.slice(0, pos) + ' ' + tag + ' ' + box.value.slice(pos);
      ST.quickDraft = box.value;
      box.focus();
    },
    speakQuick(enqueue) {
      const txt = ($('sa-quick-mic') ? $('sa-quick-mic').value : ST.quickDraft || '').trim();
      if (!txt) return SA.toast('ঘোষণার জন্য কিছু লিখুন।');
      ST.quickDraft = txt;
      speakText(txt, { enqueue: !!enqueue, title: txt.replace(/\[[^\]]+\]/g, '').trim().slice(0, 26) });
    },
    downloadQuickMp3() {
      const txt = ($('sa-quick-mic') ? $('sa-quick-mic').value : ST.quickDraft || '').trim();
      if (!txt) return SA.toast('আগে ঘোষণার টেক্সট লিখুন।');
      downloadAnnouncementMp3(txt, 'custom-announcement');
    },
    speakPreset(txt, title) { speakText(txt, { title: title || 'জরুরি ঘোষণা' }); },

    /* টেমপ্লেট এডিটর মডাল */
    openTemplateEditor() {
      const labels = {
        call1_energetic: '১ম কল (প্রাণবন্ত)',
        call1_formal: '১ম কল (আনুষ্ঠানিক)',
        call2: '২য় কল (অনুপস্থিত)',
        call3: 'শেষ কল (Final)',
        result_energetic: 'ফলাফল ঘোষণা (প্রাণবন্ত)',
        welcome: 'উদ্বোধনী স্বাগত',
        prize: 'ভিক্টরি স্ট্যান্ড পুরস্কার'
      };
      const mb = $('mb');
      mb.className = 'wide';
      mb.innerHTML = `
        <h2>⚙️ ডাইনামিক ঘোষণা টেমপ্লেট কাস্টমাইজ করুন</h2>
        <p class="mu">ভেরিয়েবল: <code>{heading}</code> <code>{unit}</code> <code>{guest}</code> <code>{catSec}</code> <code>{event}</code> <code>{dest}</code> <code>{names}</code> <code>{winners}</code> • সাউন্ড ট্যাগ: <code>[বেল]</code> <code>[বিরতি]</code> <code>[ড্রাম]</code> <code>[তালি]</code> <code>[ফ্যানফেয়ার]</code> <code>[হুইসেল]</code></p>
        ${Object.entries(labels).map(([k, lbl]) => `
          <label class="mu" style="font-weight:700">${lbl}</label>
          <textarea id="tpl-ed-${k}" rows="2" style="font-size:13px">${SA.esc(ST.templates[k] || DEFAULT_TEMPLATES[k])}</textarea>`).join('')}
        <div class="row-gap" style="margin-top:10px;justify-content:flex-end">
          <button type="button" class="b s" onclick="SA.LiveTTS.resetTemplates()">↺ ডিফল্ট ফিরিয়ে আনুন</button>
          <button type="button" class="b s" onclick="document.getElementById('md').style.display='none'">বাতিল</button>
          <button type="button" class="b s p" onclick="SA.LiveTTS.saveTemplates()">💾 টেমপ্লেট সেভ করুন</button>
        </div>`;
      $('md').style.display = 'flex';
    },
    saveTemplates() {
      ['call1_energetic', 'call1_formal', 'call2', 'call3', 'result_energetic', 'welcome', 'prize'].forEach(k => {
        const el = $(`tpl-ed-${k}`);
        if (el && el.value.trim()) ST.templates[k] = el.value.trim();
      });
      lsSet('sa_v2_tts_tpls', JSON.stringify(ST.templates));
      $('md').style.display = 'none';
      SA.toast('কাস্টম টেমপ্লেট সেভ হয়েছে ✔');
    },
    resetTemplates() {
      ST.templates = Object.assign({}, DEFAULT_TEMPLATES);
      lsSet('sa_v2_tts_tpls', JSON.stringify(ST.templates));
      this.openTemplateEditor();
      SA.toast('ডিফল্ট টেমপ্লেট রিস্টোর হয়েছে');
    },

    /* ইউনিফাইড উপস্থিতি ও QR (CallingFlow ও JudgeLive-এর সাথে ১০০% সিঙ্কড!) */
    async toggleAtt(aid, evName) {
      const item = resolveCurrentEvent(SA.Rules.allEvents()).item;
      const prev = isAthletePresent(item, aid);
      ST.lastAttUndo = { item, aid, prev };
      await setAthletePresent(item, aid, !prev);
    },
    async undoAtt() {
      if (!ST.lastAttUndo) return;
      const { item, aid, prev } = ST.lastAttUndo;
      ST.lastAttUndo = null;
      await setAthletePresent(item, aid, prev);
    },
    scanAttendanceQr() {
      const item = resolveCurrentEvent(SA.Rules.allEvents()).item;
      SA.QR.openScanner('att', async parsed => {
        const list = scopedAthletes();
        const a = list.find(x => (parsed.id && String(x.id) === String(parsed.id)) || (parsed.chest && String(x.chest || '').toUpperCase() === String(parsed.chest).toUpperCase()));
        if (!a) return SA.toast('প্রতিযোগী পাওয়া যায়নি।');
        if (item) await setAthletePresent(item, a.id, true);
        SA.toast(`✓ উপস্থিত (সিঙ্কড): #${a.chest} ${a.name}`);
      });
    },
    scanEventQrForCalling() {
      if (!SA.QR || !SA.QR.openScanner) return SA.toast('QR স্ক্যানার পাওয়া যায়নি।');
      SA.QR.openScanner('event', parsed => {
        if (!parsed) return;
        const pCat = String(parsed.cat || parsed.c || '').trim().toLowerCase();
        const pSec = String(parsed.sec || parsed.s || '').trim().toLowerCase();
        const pEv  = String(parsed.ev  || parsed.e || '').trim().toLowerCase();
        const all = SA.Rules.allEvents() || [];
        const hit = all.find(([c, s, e]) => {
          const cOk = !pCat || String(c || '').trim().toLowerCase() === pCat;
          const sOk = !pSec || String(s || '').trim().toLowerCase() === pSec;
          const eOk = String(e || '').trim().toLowerCase() === pEv || (pEv && String(e || '').trim().toLowerCase().includes(pEv));
          return cOk && sOk && eOk;
        }) || all.find(([c, s, e]) => String(e || '').trim().toLowerCase() === pEv);
        if (!hit) return SA.toast('এই QR-এর সাথে মিল থাকা কোনো ইভেন্ট পাওয়া যায়নি।');
        this.selectEventByKey(hit[0], hit[1] || '', hit[2]);
        SA.toast(`🎯 ইভেন্ট খোলা হয়েছে: ${SA.Rules.catLabel(hit[0])}${hit[1] ? ' ' + SA.Rules.secLabel(hit[0], hit[1], false) : ''} — ${hit[2]}`);
      });
    },
    scanEventQrForResults() {
      if (!SA.QR || !SA.QR.openScanner) return SA.toast('QR স্ক্যানার পাওয়া যায়নি।');
      SA.QR.openScanner('event', parsed => {
        if (!parsed) return;
        const pCat = String(parsed.cat || parsed.c || '').trim().toLowerCase();
        const pSec = String(parsed.sec || parsed.s || '').trim().toLowerCase();
        const pEv  = String(parsed.ev  || parsed.e || '').trim().toLowerCase();
        const rs = scopedResults();
        const hit = rs.find(r => {
          const cOk = !pCat || String(r.cat || '').trim().toLowerCase() === pCat;
          const sOk = !pSec || String(r.sec || '').trim().toLowerCase() === pSec;
          const eOk = String(r.ev || '').trim().toLowerCase() === pEv;
          return cOk && sOk && eOk;
        }) || rs.find(r => String(r.ev || '').trim().toLowerCase() === pEv);
        if (!hit) return SA.toast('এই ইভেন্টের প্রকাশিত ফলাফল এখনও পাওয়া যায়নি।');
        ST.liveSub = 'results';
        ST.resCurId = String(hit.id);
        if (ST.resDoneMap[hit.id]) {
          delete ST.resDoneMap[hit.id];
          saveResDoneMap();
        }
        SA.Shell.render();
        SA.toast(`🏆 ফলাফল খোলা হয়েছে: ${hit.ev}`);
      });
    },

    /* শপথ পাঠ */
    updateOathText(v) { ST.oathLines = String(v || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean); ST.oathIdx = 0; },
    oathReset() { stopVoice(true); ST.oathIdx = 0; SA.Shell.render(); },
    oathNextLine() {
      if (ST.oathIdx >= ST.oathLines.length) { ST.oathIdx = 0; SA.toast('শপথ পাঠ সম্পূর্ণ হয়েছে ✔'); SA.Shell.render(); return; }
      const line = ST.oathLines[ST.oathIdx++];
      SA.Shell.render();
      speakText(line, { title: `শপথ লাইন ${ST.oathIdx}` });
    },
    oathPlayAuto() {
      ST.oathAuto = true;
      if (ST.oathIdx >= ST.oathLines.length) ST.oathIdx = 0;
      const runNext = () => {
        if (!ST.oathAuto || ST.oathIdx >= ST.oathLines.length) { ST.oathAuto = false; SA.Shell.render(); return; }
        const line = ST.oathLines[ST.oathIdx++];
        SA.Shell.render();
        executeScriptNow(line, { title: `শপথ লাইন ${ST.oathIdx}`, onDone: () => { if (ST.oathAuto) setTimeout(runNext, 2600); } });
      };
      runNext();
    },
    downloadOathMp3() {
      downloadAnnouncementMp3(ST.oathLines.join(' [বিরতি] '), 'sports-oath');
    },

    /* উচ্চারণ ডিকশনারি (অটো-ডিফল্ট স্কুল/সার্কেল/জিপি/মহকুমা/জেলা/রাজ্য + সংশোধন) */
    openPhoneticModal() {
      hydrateVoiceAndDictFromCloud();
      const custom = getCustomPhonetics();
      const customMap = new Map(custom.map((p, idx) => [String(p[0] || '').toLowerCase(), { dst: p[1], idx }]));
      const autoList = getAutoDefaultPhonetics();
      const mb = $('mb');
      mb.className = 'wide';
      mb.innerHTML = `
        <h2>📖 বাংলা উচ্চারণ সংশোধনী ডিকশনারি</h2>
        <p class="mu">স্কুল, সার্কেল, জিপি, মহকুমা, জেলা ও রাজ্যের ইংরেজি/বাংলা নাম এখানে অটো-ডিফল্ট হিসেবে যুক্ত থাকে। যেকোনো নামের বাংলা উচ্চারণ ভুল মনে হলে এখান থেকেই সংশোধন ও টেস্ট করতে পারবেন (সব জায়গায় সিঙ্ক হবে)।</p>
        <div class="grid-2">
          <input id="ph-src" placeholder="মূল শব্দ (ইংরেজি বা বাংলা, যেমন: Daspur / দাসপুর)">
        <input id="ph-filter" placeholder="🔍 তালিকা খুঁজুন (নাম বা পদবি)..." oninput="SA.LiveTTS.filterPhoneticRows(this.value)" style="margin-top:6px">
          <input id="ph-dst" placeholder="সঠিক বাংলা উচ্চারণ (যেমন: দাশ্‌পুর্)">
        </div>
        <div class="row-gap" style="gap:6px;flex-wrap:wrap;margin-top:6px">
          <button type="button" class="b s p" onclick="SA.LiveTTS.addPhonetic()">+ যোগ / আপডেট করুন</button>
          <button type="button" class="b s" onclick="SA.LiveTTS.testPhoneticDraft(false)">🔊 উচ্চারণ টেস্ট (রূপ)</button>
          <button type="button" class="b s" onclick="SA.LiveTTS.testPhoneticDraft(true)">🎧 মূল + রূপ টেস্ট</button>
        </div>

        <h3 style="margin:12px 0 6px;font-size:14.5px">✏️ কাস্টম ও সংশোধিত শব্দ (${custom.length}টি)</h3>
        <div style="max-height:170px;overflow-y:auto;border:1px solid var(--bd);border-radius:10px;padding:6px 10px;background:var(--pale)">
          ${custom.length ? custom.map((p, i) => `
            <div class="row-between" style="padding:5px 0;border-bottom:1px solid var(--bd);gap:6px">
              <span style="font-size:13.5px"><b>${SA.esc(p[0])}</b> → ${SA.esc(p[1])}</span>
              <div class="row-gap" style="gap:4px">
                <button type="button" class="b s" onclick="SA.LiveTTS.fillPhoneticEdit(${i})" title="এডিট">✏</button>
                <button type="button" class="b s" onclick="SA.LiveTTS.testPhoneticItem(${i})" title="উচ্চারণ শুনুন">🔊</button>
                <button type="button" class="b s d" onclick="SA.LiveTTS.delPhonetic(${i})" title="মুছুন">✕</button>
              </div>
            </div>`).join('') : '<p class="mu" style="margin:4px 0">এখনো কোনো আলাদা সংশোধন যোগ করা হয়নি। নিচের অটো-ডিফল্ট তালিকা থেকে যেকোনো নাম সংশোধন করতে পারেন।</p>'}
        </div>

        <h3 style="margin:12px 0 6px;font-size:14.5px">🏫 অটো-ডিফল্ট তালিকা: স্কুল, সার্কেল, জিপি, মহকুমা, জেলা ও রাজ্য (${autoList.length}টি)</h3>
        <div style="max-height:220px;overflow-y:auto;border:1px solid var(--bd);border-radius:10px;padding:6px 10px">
          ${autoList.map((it, idx) => {
            const ov = customMap.get(it.src.toLowerCase());
            const curVal = ov ? ov.dst : it.dst;
            return `
              <div class="row-between" style="padding:5px 0;border-bottom:1px solid var(--bd);gap:6px;flex-wrap:wrap">
                <div style="min-width:140px;flex:1">
                  <span class="badge info" style="font-size:10.5px;margin-right:4px">${SA.esc(it.tag)}</span>
                  <b style="font-size:13px">${SA.esc(it.src)}</b>
                  ${ov ? '<span class="badge ok" style="font-size:10px;margin-left:4px">সংশোধিত</span>' : ''}
                </div>
                <div class="row-gap" style="gap:4px;flex:1.2;min-width:210px">
                  <input id="ph-auto-${idx}" value="${SA.esc(curVal)}" data-src="${SA.esc(it.src)}" style="flex:1;margin:0;padding:5px 8px;font-size:13px" placeholder="বাংলা উচ্চারণ">
                  <button type="button" class="b s" onclick="SA.LiveTTS.testAutoPhonetic(${idx})" title="শুনুন">🔊</button>
                  <button type="button" class="b s p" onclick="SA.LiveTTS.saveAutoPhonetic(${idx})" title="সংশোধন সেভ করুন">💾</button>
                </div>
              </div>`;
          }).join('')}
        </div>
        <div style="margin-top:12px;text-align:right"><button type="button" class="b" onclick="document.getElementById('md').style.display='none'">বন্ধ করুন</button></div>`;
      $('md').style.display = 'flex';
    },
    fillPhoneticEdit(i) {
      const arr = getCustomPhonetics();
      if (!arr[i]) return;
      if ($('ph-src')) $('ph-src').value = arr[i][0] || '';
      if ($('ph-dst')) $('ph-dst').value = arr[i][1] || '';
      if ($('ph-dst')) $('ph-dst').focus();
    },
    testAutoPhonetic(idx) {
      const el = $('ph-auto-' + idx);
      const val = (el ? el.value : '').trim();
      if (!val) return SA.toast('আগে বাংলা উচ্চারণ লিখুন');
      speakText(val, { title: 'ডিকশনারি উচ্চারণ টেস্ট' });
    },
    saveAutoPhonetic(idx) {
      const el = $('ph-auto-' + idx);
      if (!el) return;
      const src = (el.getAttribute('data-src') || '').trim();
      const dst = (el.value || '').trim();
      if (!src || !dst) return SA.toast('উচ্চারণ ঘরটি ফাঁকা রাখা যাবে না');
      const arr = getCustomPhonetics();
      const existIdx = arr.findIndex(p => String(p[0] || '').toLowerCase() === src.toLowerCase());
      if (existIdx >= 0) arr[existIdx] = [src, dst];
      else arr.unshift([src, dst]);
      saveCustomPhonetics(arr);
      SA.toast(`«${src}» → «${dst}» সেভ ও সিঙ্ক হয়েছে ✔`);
      this.openPhoneticModal();
    },
    addPhonetic() {
      const a = ($('ph-src') ? $('ph-src').value : '').trim();
      const b = ($('ph-dst') ? $('ph-dst').value : '').trim();
      if (!a || !b) return SA.toast('দুটি ঘরই পূরণ করুন');
      const arr = getCustomPhonetics();
      const existIdx = arr.findIndex(p => String(p[0] || '').toLowerCase() === a.toLowerCase());
      if (existIdx >= 0) arr[existIdx] = [a, b];
      else arr.unshift([a, b]);
      saveCustomPhonetics(arr);
      SA.toast('ডিকশনারি সেভ ও সিঙ্ক হয়েছে ✔');
      this.openPhoneticModal();
    },
    testPhoneticDraft(withSource) {
      const a = ($('ph-src') ? $('ph-src').value : '').trim();
      const b = ($('ph-dst') ? $('ph-dst').value : '').trim();
      const sample = b || a;
      if (!sample) return SA.toast('আগে মূল শব্দ বা উচ্চারণ রূপ লিখুন।');
      const txt = (withSource && a && b) ? `${a} — উচ্চারণ: ${b}` : sample;
      speakText(txt, { title: 'ডিকশনারি উচ্চারণ টেস্ট' });
    },
    testPhoneticItem(i) {
      const arr = getCustomPhonetics();
      const item = arr[i];
      if (!item) return;
      const [src, dst] = item;
      const txt = dst ? `${src || ''} — ${dst}` : src;
      speakText(txt, { title: 'ডিকশনারি টেস্ট' });
    },
    delPhonetic(i) {
      const arr = getCustomPhonetics();
      arr.splice(i, 1);
      saveCustomPhonetics(arr);
      this.openPhoneticModal();
    },

    /* হোম প্যানেল পিন */
    async savePanelPin() {
      const ev = SA.DB.getActiveEvent();
      const pin = ($('sa-panel-pin-in') ? $('sa-panel-pin-in').value : '').trim();
      if (!ev || pin.length < 4) return SA.toast('কমপক্ষে ৪ ডিজিট পিন দিন');
      ev.config = ev.config || {};
      ev.config.panelPin = pin;
      await SA.DB.upsert('sa_events', ev);
      SA.toast('প্যানেল পিন সেভ হয়েছে ✔');
    },
    async unlockHomePanel() {
      const ev = SA.DB.getActiveEvent() || {};
      const expected = String((ev.config && ev.config.panelPin) || '1234');
      const got = SA.Bn.digits(($('hp-pin') ? $('hp-pin').value : '').trim());
      if (got !== expected) return SA.toast('প্যানেল পিন সঠিক নয়!');
      ST.panelAuth = $('hp-mode') ? $('hp-mode').value : 'calling';
      if (!SA.DEMO_LOCAL_ONLY) await SA.DB.loadUnitScope(SA.DB.state.eventId || 1, null);
      SA.toast('প্যানেল আনলক হয়েছে ✔');
      SA.Shell.render();
    },
    lockHomePanel() { stopVoice(true); ST.panelAuth = null; SA.Shell.render(); },
    /* 📌 নামসহ বিশেষ ঘোষণা টেমপ্লেট */
    getSpecialTpls() {
      try {
        const arr = JSON.parse(lsGet('sa_v2_saved_special_tpls', '[]') || '[]');
        return Array.isArray(arr) ? arr : [];
      } catch (_e) { return []; }
    },
    saveSpecialTpl() {
      const nEl = $('sa-sp-tpl-name');
      const tEl = $('sa-sp-tpl-text');
      const name = (nEl && nEl.value.trim()) || '';
      const text = (tEl && tEl.value.trim()) || '';
      if (!name || !text) return SA.toast('ঘোষণার নাম এবং মূল লেখা—দুটিই লিখুন।');
      const list = this.getSpecialTpls();
      const editId = nEl && nEl.getAttribute('data-edit-id');
      if (editId) {
        const hit = list.find(x => x.id === editId);
        if (hit) { hit.name = name; hit.text = text; }
        else list.push({ id: 'sp_' + Date.now().toString(36), name, text });
        nEl.removeAttribute('data-edit-id');
      } else {
        list.push({ id: 'sp_' + Date.now().toString(36), name, text });
      }
      lsSet('sa_v2_saved_special_tpls', JSON.stringify(list));
      if (nEl) nEl.value = '';
      if (tEl) tEl.value = '';
      SA.toast(`📌 "${name}" টেমপ্লেট সেভ হয়েছে ✔`);
      SA.Shell.render();
    },
    playSpecialTpl(id) {
      const hit = this.getSpecialTpls().find(x => x.id === id);
      if (!hit) return;
      const sc = /^\[(বেল|সানাই|ফ্যানফেয়ার|ড্রাম|হুইসেল)\]/.test(hit.text) ? hit.text : '[বেল] ' + hit.text;
      speakText(sc, { title: hit.name });
    },
    editSpecialTpl(id) {
      const hit = this.getSpecialTpls().find(x => x.id === id);
      if (!hit) return;
      const nEl = $('sa-sp-tpl-name');
      const tEl = $('sa-sp-tpl-text');
      if (nEl) { nEl.value = hit.name; nEl.setAttribute('data-edit-id', hit.id); nEl.focus(); }
      if (tEl) tEl.value = hit.text;
      SA.toast('✏ এডিট করে «💾 টেমপ্লেট সেভ করুন» চাপুন');
    },
    deleteSpecialTpl(id) {
      const list = this.getSpecialTpls().filter(x => x.id !== id);
      lsSet('sa_v2_saved_special_tpls', JSON.stringify(list));
      SA.toast('🗑 টেমপ্লেট মুছে ফেলা হয়েছে');
      SA.Shell.render();
    },

    /* 🚩 মার্চপাস্ট ২-ধাপের দলভিত্তিক ঘোষণা (প্রতিটি দলের জন্য ভিন্ন ভিন্ন ভ্যারিয়েশন) */
    getMarchTeams() {
      const out = [];
      const seen = new Set();
      try {
        const units = (SA.DB && SA.DB.state && SA.DB.state.units) || [];
        units.filter(u => u && u.name && u.role !== 'owner').forEach(u => {
          const k = u.name.trim().toLowerCase();
          if (!seen.has(k)) { seen.add(k); out.push({ id: 'u_' + u.id, name: u.name.trim(), custom: false }); }
        });
      } catch (_e) {}
      try {
        const custom = JSON.parse(lsGet('sa_v2_mp_teams', '[]') || '[]');
        if (Array.isArray(custom)) {
          custom.forEach(c => {
            if (c && c.name) {
              const k = c.name.trim().toLowerCase();
              if (!seen.has(k)) { seen.add(k); out.push({ id: c.id, name: c.name.trim(), custom: true }); }
            }
          });
        }
      } catch (_e) {}
      return out;
    },
    addMarchTeamPrompt() {
      const nm = prompt('মার্চপাস্ট দলের নাম লিখুন (যেমন: সবুজ দল / লাল দল / প্রাথমিক বিভাগ):', '');
      if (!nm || !nm.trim()) return;
      let custom = [];
      try { custom = JSON.parse(lsGet('sa_v2_mp_teams', '[]') || '[]') || []; } catch (_e) {}
      custom.push({ id: 'mp_' + Date.now().toString(36), name: nm.trim() });
      lsSet('sa_v2_mp_teams', JSON.stringify(custom));
      SA.toast(`🚩 "${nm.trim()}" মার্চপাস্ট তালিকায় যুক্ত হয়েছে ✔`);
      SA.Shell.render();
    },
    removeMarchTeam(id) {
      let custom = [];
      try { custom = JSON.parse(lsGet('sa_v2_mp_teams', '[]') || '[]') || []; } catch (_e) {}
      custom = custom.filter(c => c.id !== id);
      lsSet('sa_v2_mp_teams', JSON.stringify(custom));
      SA.Shell.render();
    },
    announceMarchTeam(idx, phase) {
      const teams = this.getMarchTeams();
      const t = teams[idx];
      if (!t) return;
      const tName = toBnSchoolOrName(t.name);
      const startVars = [
        `[পুরুষ] সুধী দর্শকমণ্ডলী, এবার কুচকাওয়াজের ছন্দে সম্মুখে এগিয়ে চলেছে ${tName}! [মহিলা] চমৎকার শৃঙ্খলা ও দৃঢ় পদক্ষেপে তারা মাঠ প্রদক্ষিণ করছে।`,
        `[মহিলা] দৃষ্টি আকর্ষণ করছি! এখন ড্রামের তালে তালে সামনের দিকে এগিয়ে আসছে ${tName}। [পুরুষ] সকল দর্শককে করতালির মাধ্যমে তাদের উৎসাহিত করার অনুরোধ করছি।`,
        `[পুরুষ] কুচকাওয়াজের পরবর্তী দল—${tName}, আত্মবিশ্বাসের সঙ্গে এগিয়ে চলেছে! [মহিলা] তাদের ঐক্য ও ছন্দ সত্যিই প্রশংসনীয়।`,
        `[মহিলা] এবার মাঠের মধ্য দিয়ে এগিয়ে আসছে ${tName}। [পুরুষ] শৃঙ্খলাবদ্ধ এই পদযাত্রা আজকের অনুষ্ঠানকে আরও উজ্জ্বল করে তুলেছে।`,
        `[পুরুষ] দেখুন, সুশৃঙ্খল সারিতে এগিয়ে চলেছে ${tName}! [মহিলা] প্রত্যেকের চোখেমুখে আজ ক্রীড়া-উৎসবের আনন্দ।`,
        `[মহিলা] এবারের মার্চপাস্টে সামনে এগিয়ে আসছে ${tName}। [পুরুষ] দারুণ ছন্দে এগিয়ে চলেছে আমাদের এই দলটি।`
      ];
      const stageVars = [
        `[পুরুষ] এখন মূল মঞ্চের ঠিক সামনে উপস্থিত হয়েছে ${tName}! [মহিলা] তারা মাননীয় অতিথিবৃন্দকে সশ্রদ্ধ অভিবাদন ও স্যালুট জানাচ্ছে। [তালি]`,
        `[মহিলা] মঞ্চের সামনে এসে পৌঁছেছে ${tName}। [পুরুষ] অভিবাদন মঞ্চের সামনে তাদের নিখুঁত স্যালুট—সকলকে জোরে করতালির অনুরোধ করছি! [তালি]`,
        `[পুরুষ] স্বাগতম ${tName}! তারা এখন মঞ্চের সামনে দিয়ে অতিক্রম করছে এবং পতাকা ও অতিথিবৃন্দকে সম্মান প্রদর্শন করছে। [তালি]`,
        `[মহিলা] দারুণ মুহূর্ত! মঞ্চের একদম কাছাকাছি চলে এসেছে ${tName}। [পুরুষ] সম্মানীয় অতিথিবৃন্দ তাদের অভিবাদন গ্রহণ করছেন। [তালি]`,
        `[পুরুষ] মঞ্চের সামনে সুসজ্জিত ${tName}—তাদের সুন্দর প্রদর্শন ও স্যালুটের জন্য জানাই আন্তরিক অভিনন্দন! [তালি]`,
        `[মহিলা] অভিবাদন মঞ্চ অতিক্রম করছে ${tName}। [পুরুষ] শৃঙ্খলা ও সৌন্দর্যের অনন্য নিদর্শন! [তালি]`
      ];
      const bank = phase === 'stage' ? stageVars : startVars;
      const script = bank[idx % bank.length];
      speakText(script, { title: `মার্চপাস্ট (${phase === 'stage' ? 'মঞ্চের সামনে' : 'এগিয়ে আসছে'}): ${t.name}`, allowSmartApplause: phase === 'stage' });
    },

    /* 🪪 নাম ডেকে চেস্ট কার্ড বিতরণ */
    getChestDistMap() {
      try { return JSON.parse(lsGet('sa_v2_chest_dist_map', '{}') || '{}') || {}; } catch (_e) { return {}; }
    },
    isChestDistributed(aid) {
      return !!this.getChestDistMap()[String(aid)];
    },
    toggleChestDistributed(aid) {
      const m = this.getChestDistMap();
      const k = String(aid);
      if (m[k]) delete m[k]; else m[k] = true;
      lsSet('sa_v2_chest_dist_map', JSON.stringify(m));
      if (SA.Shell && SA.Shell.render) SA.Shell.render();
    },
    announceChestDistGroup(label) {
      const grpTxt = label ? `${label}-এর` : 'সকল প্রতিযোগীর';
      const sc = `[বেল] [পুরুষ] মনোযোগ আকর্ষণ করছি! এখন ${grpTxt} চেস্ট কার্ড বিতরণ করা হচ্ছে। [মহিলা] নাম ও চেস্ট নম্বর ডাকা মাত্রই প্রতিযোগীরা সামনে এসে নিজের চেস্ট কার্ড সংগ্রহ করে নাও।`;
      speakText(sc, { title: `চেস্ট কার্ড বিতরণ: ${label || 'সকল গ্রুপ'}` });
    },
    announceChestDistSingle(aid) {
      const a = (SA.DB && SA.DB.state && SA.DB.state.athletes || []).find(x => String(x.id) === String(aid));
      if (!a) return SA.toast('প্রতিযোগী পাওয়া যায়নি।');
      const m = this.getChestDistMap();
      m[String(aid)] = true;
      lsSet('sa_v2_chest_dist_map', JSON.stringify(m));
      const nm = a.name_bn || toBnSchoolOrName(a.name);
      const ch = a.chest ? `চেস্ট নম্বর ${a.chest}, ` : '';
      const clsRaw = String(a.cls || '').trim();
      const clsOrDept = clsRaw
        ? `, শ্রেণি ${clsRaw}`
        : (a.cat ? `, ${spokenCatSecOf(a.cat, a.sec || '')}` : '');
      const core = `${ch}${nm}${clsOrDept}`;
      const vars = [
        `[পুরুষ] ${core}—চেস্ট কার্ড নিয়ে যাও।`,
        `[মহিলা] ${core}—সামনে এসে কার্ড সংগ্রহ করো।`,
        `[পুরুষ] পরবর্তী নাম: ${core}—কার্ডটা নিয়ে যাও।`,
        `[মহিলা] ${core}—তোমার চেস্ট কার্ড প্রস্তুত, চলে এসো।`,
        `[পুরুষ] ${core}—দ্রুত সামনে এসে কার্ড নাও।`,
        `[মহিলা] এবার ডাকছি ${core}—চেস্ট কার্ড নাও।`,
        `[পুরুষ] ${core}—মঞ্চের সামনে থেকে কার্ড নিয়ে যাও।`,
        `[মহিলা] ${core}—দ্রুত কার্ড সংগ্রহ করো।`,
        `[পুরুষ] পরের প্রতিযোগী: ${core}—কার্ড নাও।`,
        `[মহিলা] ${core}—চেস্ট কার্ডটা নিয়ে যাও।`,
        `[পুরুষ] ${core}—সামনে এসো, কার্ড প্রস্তুত।`,
        `[মহিলা] এখন ${core}—কার্ড সংগ্রহ করো।`,
        `[পুরুষ] ${core}—তোমার কার্ড নিয়ে যাও।`,
        `[মহিলা] ${core}—চলে এসো, চেস্ট কার্ড নাও।`,
        `[পুরুষ] পরবর্তী: ${core}—দ্রুত কার্ড নিয়ে যাও।`
      ];
      ST._chestDistVarIdx = ((Number(ST._chestDistVarIdx) || 0) + 1) % vars.length;
      const sc = vars[ST._chestDistVarIdx];
      speakText(sc, { title: `চেস্ট কার্ড: #${a.chest || ''} ${nm}` });
      if (SA.Shell && SA.Shell.render) SA.Shell.render();
    },

    async verifyUnitPinForCalling(actionLabel) {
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
    },
    async toggleCallingLock() {
      if (ST.callingLocked) {
        const ok = await this.verifyUnitPinForCalling('মাইকিং ও কলিং-এর লক খুলতে');
        if (!ok) return;
        ST.callingLocked = false;
        lsSet('sa_v2_calling_locked', '0');
        SA.toast('🔓 মাইকিং ও কলিং আনলক করা হয়েছে ✔');
      } else {
        ST.callingLocked = true;
        lsSet('sa_v2_calling_locked', '1');
        SA.toast('🔒 মাইকিং ও কলিং লক করা হয়েছে — এখন পিন দিয়ে আনলক না করলে রিসেট করা যাবে না ✔');
      }
      SA.Shell.render();
    },
    async resetAllCalling() {
      if (ST.callingLocked) {
        return SA.toast('🔒 মাইকিং লক করা আছে! রিসেট করতে আগে পিন দিয়ে আনলক করুন।');
      }
      const ok = await this.verifyUnitPinForCalling('সব ইভেন্টকে ১ম কলে (মাস্টার শিডিউল অনুযায়ী) রিসেট');
      if (!ok) return;
      stopVoice(true);
      ST.calls = {};
      ST.att = {};
      ST.lastMovedBanner = null;
      ST.callTimerEnd = 0;
      ST.pipeTab = 'call1';
      saveCallLog();
      const allEv = SA.Rules.allEvents() || [];
      if (SA.CallingFlow && SA.CallingFlow.setStatus) {
        for (const [c, s, e] of allEv) {
          try { await SA.CallingFlow.setStatus(c, s || '', e, 'pending', true); } catch (_e) {}
        }
      }
      if (allEv.length) {
        ST.evIdx = 0;
        ST.evKey = evKeyOf(allEv[0]);
        lsSet('sa_v2_ev_key', ST.evKey);
      }
      SA.toast('✅ সব ইভেন্ট ১ম কলে (মাস্টার শিডিউল অনুযায়ী) রিসেট হয়েছে ✔');
      SA.Shell.render();
    }
  };
  // পেজ লোড হলে অফলাইন IndexedDB থেকে সেভ করা হাততালি MP3 অটো-রিস্টোর
  setTimeout(() => {
    if (ST.applauseMp3HasIdb || ST.applauseMp3Name) {
      hydrateApplauseMp3().then(() => {
        if (SA.Shell && SA.Shell.render && SA.Auth && SA.Auth.session) SA.Shell.render();
      }).catch(() => {});
    }
    if (ST.bgmMp3HasIdb || ST.bgmMp3Name) {
      hydrateBgmMp3().catch(() => {});
    }
    initBatteryMonitor();
    refreshCacheStats(true);
    if (ST.wakeLockPinned) requestWakeLock();
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && ST.micActive && _ac && _ac.state === 'suspended') {
          _ac.resume().catch(() => {});
        }
      });
    }
  }, 350);

})(window);


if (typeof window !== 'undefined') {
  window.SA_shouldSkipSchoolInAnnouncement = function(mode, ev) {
    const m = String(mode || (ev && ev.mode) || '').toLowerCase();
    if (m !== 'intra') return false;
    if (window.SA_AdminAnnounce && typeof window.SA_AdminAnnounce.getSkipSchoolInIntra === 'function') {
      return window.SA_AdminAnnounce.getSkipSchoolInIntra(ev);
    }
    return true;
  };
}


;(function(){
  if (!window.SA || !SA.LiveTTS) return;
  let _fsMode = 'list';
  SA.LiveTTS.setBoardViewMode = function(mode){
    _fsMode = (mode === 'res') ? 'res' : 'list';
    const b1 = document.getElementById('sa-fs-btn-list');
    const b2 = document.getElementById('sa-fs-btn-res');
    if (b1) b1.className = _fsMode === 'list' ? 'b s p' : 'b s';
    if (b2) b2.className = _fsMode === 'res' ? 'b s p' : 'b s';
    SA.LiveTTS.renderBoardEventPanel();
  };
  SA.LiveTTS.renderBoardEventPanel = function(){
    const sel = document.getElementById('sa-fs-ev-sel');
    const body = document.getElementById('sa-fs-ev-body');
    if (!sel || !body) return;
    const val = sel.value;
    const curEv = (SA.DB && SA.DB.getActiveEvent && SA.DB.getActiveEvent()) || {};
    const activeEid = String(curEv.id || (SA.DB && SA.DB.state && SA.DB.state.eventId) || '');
    const isIntra = curEv.mode === 'intra';
    const modeObj = (SA.MODES && SA.MODES[curEv.mode]) || null;
    const modeLabel = (modeObj && modeObj.label) || (isIntra ? 'ইন্ট্রা-স্কুল মোড' : 'চেইন / ইন্টার-স্কুল মোড');
    const modeBg = isIntra ? '#0F766E' : '#1D4ED8';
    const modeTag = `<span style="background:${modeBg};color:#fff;padding:2px 8px;border-radius:999px;font-size:11.5px;font-weight:700">🏟️ ${SA.esc(modeLabel)}</span>`;

    if (!val) {
      body.innerHTML = `<div style="color:#94A3B8;font-size:13px">${modeTag} &nbsp; ওপর থেকে যেকোনো ইভেন্ট বেছে নিলে সেই ইভেন্টের প্রতিযোগীদের তালিকা ও ফলাফল এখানে বড় করে দেখাবে।</div>`;
      return;
    }
    const parts = val.split('|');
    const cat = parts[0], sec = parts[1] || '', ev = parts.slice(2).join('|');
    const unitMap = new Map((SA.DB.state.units || []).map(u => [String(u.id), u]));

    if (_fsMode === 'list') {
      const aths = (SA.DB.state.athletes || [])
        .filter(a => {
          if (activeEid && a.event_id && String(a.event_id) !== activeEid) return false;
          const aCat = String(a.cat || '').trim().toLowerCase();
          const tCat = String(cat || '').trim().toLowerCase();
          const aSec = String(a.sec || '').trim().toLowerCase();
          const tSec = String(sec || '').trim().toLowerCase();
          const secLbl = (SA.Rules && SA.Rules.secLabel && sec) ? String(SA.Rules.secLabel(cat, sec, false) || '').trim().toLowerCase() : '';
          const secOk = !tSec || aSec === tSec || (secLbl && aSec === secLbl);
          const evs = Array.isArray(a.events) ? a.events.map(x => String(x || '').trim()) : [];
          return aCat === tCat && secOk && evs.includes(String(ev || '').trim());
        })
        .sort((x, y) => (parseInt(String(x.chest || '').replace(/\D/g, ''), 10) || 99999) - (parseInt(String(y.chest || '').replace(/\D/g, ''), 10) || 99999));
      if (!aths.length) {
        body.innerHTML = `<div style="color:#FBBF24;font-size:13.5px">${modeTag} &nbsp; এই ইভেন্টে এখনো কোনো প্রতিযোগী এন্ট্রি হয়নি।</div>`;
        return;
      }
      const fourthHeader = isIntra ? 'শ্রেণি / হাউস' : 'বিদ্যালয় / ইউনিট';
      body.innerHTML = `
        <div style="margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
          ${modeTag}
          <span style="color:#CBD5E1;font-size:12.5px">মোট প্রতিযোগী: <b>${aths.length} জন</b></span>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:14px;color:#F8FAFC">
          <thead>
            <tr style="background:#1E293B;color:#7DD3FC">
              <th style="padding:7px;border:1px solid #334155;width:65px;text-align:center">ক্রমিক</th>
              <th style="padding:7px;border:1px solid #334155;text-align:left">প্রতিযোগীর নাম</th>
              <th style="padding:7px;border:1px solid #334155;width:110px;text-align:center">চেস্ট নং</th>
              <th style="padding:7px;border:1px solid #334155;text-align:left">${fourthHeader}</th>
            </tr>
          </thead>
          <tbody>
            ${aths.map((a, i) => {
              const uObj = unitMap.get(String(a.unit_id));
              const col4 = isIntra
                ? [a.cls ? ('শ্রেণি ' + a.cls) : '', (uObj && uObj.role === 'house') ? uObj.name : ''].filter(Boolean).join(' • ') || '—'
                : ((a.origin && a.origin.school) || (uObj && uObj.name) || '—');
              return `
                <tr>
                  <td style="padding:7px;border:1px solid #334155;text-align:center">${i + 1}</td>
                  <td style="padding:7px;border:1px solid #334155"><b>${SA.esc(a.name_bn || a.name || '')}</b>${a.name_bn && a.name ? ' (' + SA.esc(a.name) + ')' : ''}</td>
                  <td style="padding:7px;border:1px solid #334155;text-align:center;font-weight:800;color:#FACC15">${SA.esc(a.chest || '—')}</td>
                  <td style="padding:7px;border:1px solid #334155">${SA.esc(col4)}</td>
                </tr>`;
            }).join('')}
          </tbody>
        </table>`;
    } else {
      const res = (SA.DB.state.results || []).find(r => {
        if (activeEid && r.event_id && String(r.event_id) !== activeEid) return false;
        return r.cat === cat && String(r.sec || '') === sec && r.ev === ev;
      });
      if (!res || !(res.winners || []).length) {
        body.innerHTML = `<div style="color:#FBBF24;font-size:13.5px">${modeTag} &nbsp; এই ইভেন্টের ফলাফল এখনো প্রকাশিত হয়নি।</div>`;
        return;
      }
      body.innerHTML = `
        <div style="margin-bottom:6px">${modeTag}</div>
        <table style="width:100%;border-collapse:collapse;font-size:14px;color:#F8FAFC">
          <thead>
            <tr style="background:#1E293B;color:#FACC15">
              <th style="padding:7px;border:1px solid #334155;width:85px;text-align:center">স্থান</th>
              <th style="padding:7px;border:1px solid #334155;text-align:left">বিজয়ীর নাম</th>
              <th style="padding:7px;border:1px solid #334155;width:110px;text-align:center">চেস্ট নং</th>
              ${isIntra ? '' : '<th style="padding:7px;border:1px solid #334155;text-align:left">বিদ্যালয় / ইউনিট</th>'}
            </tr>
          </thead>
          <tbody>
            ${res.winners.map(w => `
              <tr>
                <td style="padding:7px;border:1px solid #334155;text-align:center;font-weight:800;color:#FACC15">${w.pos === 1 ? '🥇 ১ম' : w.pos === 2 ? '🥈 ২য়' : w.pos === 3 ? '🥉 ৩য়' : (w.pos + 'ম')}</td>
                <td style="padding:7px;border:1px solid #334155"><b>${SA.esc(w.name_bn || w.name || '')}</b></td>
                <td style="padding:7px;border:1px solid #334155;text-align:center;font-weight:800">${SA.esc(w.chest || '—')}</td>
                ${isIntra ? '' : `<td style="padding:7px;border:1px solid #334155">${SA.esc(w.school || w.unit_name || '—')}</td>`}
              </tr>`).join('')}
          </tbody>
        </table>`;
    }
  };
})();
