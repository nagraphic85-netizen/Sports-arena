/* ============================================================================
   Sports Arena v2.0 — স্কোপ-ভিত্তিক Supabase সিঙ্ক + IndexedDB অফলাইন ক্যাশ
   - localStorage-এর ৫MB সীমা এড়াতে IndexedDB ব্যবহার করা হয়েছে।
   - অনলাইন থাকলে Supabase v2 রিলেশনাল টেবিলে সাথে সাথে সেভ হয়; অফলাইন বা
     টেবিল রান না থাকলে স্বয়ংক্রিয়ভাবে লোকাল IndexedDB-তে সেভ হয়ে Outbox-এ থাকে।
   - ফাইল স্টোরেজ: media/{year}/{eventSlug}/{unitSlug}/{kind}/{cleanName}
   - স্থায়ী ডিলিটে ডেটাবেস ও স্টোরেজ — দু'জায়গা থেকেই পরিষ্কার হয়।
   ============================================================================ */
(function (global) {
  'use strict';

  const SA = (global.SA = global.SA || {});
  const CFG = SA.CONFIG;

  /* ---------- ১. IndexedDB অফলাইন স্টোর ---------- */
  const IDB_NAME = 'sports_arena_v2_db';
  const IDB_VER = 1;
  let _idbPromise = null;

  function openIDB() {
    if (_idbPromise) return _idbPromise;
    _idbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(IDB_NAME, IDB_VER);
      req.onupgradeneeded = e => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        if (!db.objectStoreNames.contains('outbox')) db.createObjectStore('outbox', { keyPath: 'qid' });
        if (!db.objectStoreNames.contains('tts_cache')) db.createObjectStore('tts_cache');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return _idbPromise;
  }

  const _memFallback = { kv: new Map(), outbox: new Map(), tts_cache: new Map() };

  SA.IDB = {
    async get(store, key) {
      try {
        const db = await openIDB();
        return await new Promise((res, rej) => {
          const tx = db.transaction(store, 'readonly');
          const req = tx.objectStore(store).get(key);
          req.onsuccess = () => res(req.result);
          req.onerror = () => rej(req.error);
        });
      } catch (_e) {
        return _memFallback[store] ? _memFallback[store].get(key) : undefined;
      }
    },
    async put(store, val, key) {
      if (_memFallback[store]) _memFallback[store].set(key !== undefined ? key : (val && val.qid), val);
      try {
        const db = await openIDB();
        return await new Promise((res, rej) => {
          const tx = db.transaction(store, 'readwrite');
          const req = key !== undefined ? tx.objectStore(store).put(val, key) : tx.objectStore(store).put(val);
          req.onsuccess = () => res(req.result);
          req.onerror = () => rej(req.error);
        });
      } catch (_e) {
        return true;
      }
    },
    async del(store, key) {
      if (_memFallback[store]) _memFallback[store].delete(key);
      try {
        const db = await openIDB();
        return await new Promise((res, rej) => {
          const tx = db.transaction(store, 'readwrite');
          const req = tx.objectStore(store).delete(key);
          req.onsuccess = () => res(true);
          req.onerror = () => rej(req.error);
        });
      } catch (_e) {
        return true;
      }
    },
    async getAll(store) {
      try {
        const db = await openIDB();
        return await new Promise((res, rej) => {
          const tx = db.transaction(store, 'readonly');
          const req = tx.objectStore(store).getAll();
          req.onsuccess = () => res(req.result || []);
          req.onerror = () => rej(req.error);
        });
      } catch (_e) {
        return _memFallback[store] ? [..._memFallback[store].values()] : [];
      }
    },
    async getAllEntries(store) {
      try {
        const db = await openIDB();
        return await new Promise((res, rej) => {
          const tx = db.transaction(store, 'readonly');
          const out = [];
          const req = tx.objectStore(store).openCursor();
          req.onsuccess = e => {
            const cur = e.target.result;
            if (cur) {
              out.push({ key: cur.key, value: cur.value });
              cur.continue();
            } else {
              res(out);
            }
          };
          req.onerror = () => rej(req.error);
        });
      } catch (_e) {
        return _memFallback[store] ? [..._memFallback[store].entries()].map(([key, value]) => ({ key, value })) : [];
      }
    },
    async clear(store) {
      if (_memFallback[store]) _memFallback[store].clear();
      try {
        const db = await openIDB();
        return await new Promise((res, rej) => {
          const tx = db.transaction(store, 'readwrite');
          const req = tx.objectStore(store).clear();
          req.onsuccess = () => res(true);
          req.onerror = () => rej(req.error);
        });
      } catch (_e) {
        return true;
      }
    }
  };

  /* ---------- ২. সিঙ্ক স্ট্যাটাস পিল ---------- */
  const SyncState = { status: 'synced', pendingCount: 0, onlineOk: false };

  function updateSyncPill(status, note) {
    SyncState.status = status;
    const el = document.getElementById('sa-sync-pill');
    if (!el) return;
    el.className = 'sync-pill ' + status;
    if (status === 'synced') el.textContent = '🟢 সিঙ্কড';
    else if (status === 'syncing') el.textContent = '🔄 সিঙ্ক হচ্ছে...';
    else if (status === 'pending') el.textContent = `🟡 পেন্ডিং (${SyncState.pendingCount})`;
    else el.textContent = '🔴 অফলাইন';
    if (note) el.title = note;
  }

  /* ---------- ৩. Supabase REST হেল্পার ---------- */
  const headers = (extra = {}) => Object.assign({
    apikey: CFG.SUPABASE_ANON_KEY,
    Authorization: 'Bearer ' + CFG.SUPABASE_ANON_KEY,
    'Content-Type': 'application/json'
  }, extra);

  async function sbFetch(path, opt = {}, timeoutMs = 14000) {
    const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ac ? setTimeout(() => ac.abort(), timeoutMs) : null;
    try {
      const res = await fetch(CFG.SUPABASE_URL + path, Object.assign({ signal: ac ? ac.signal : undefined }, opt));
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status}: ${body.slice(0, 180)}`);
      }
      const ct = res.headers.get('content-type') || '';
      return ct.includes('application/json') ? res.json() : res.text();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  /* ---------- ৪. কেন্দ্রীয় ডেটা স্টেট ও অফলাইন-সুরক্ষিত CRUD ---------- */
  const TABLE_TO_KEY = {
    sa_events: 'events',
    sa_units: 'units',
    sa_athletes: 'athletes',
    sa_escorts: 'escorts',
    sa_results: 'results',
    sa_promotions: 'promotions',
    sa_media_files: 'media',
    sa_audit_logs: 'audits'
  };

  SA.DB = {
    state: {
      eventId: 1,
      events: [],
      units: [],
      athletes: [],
      escorts: [],
      results: [],
      promotions: [],
      media: [],
      venues: [],
      audits: [],
      trash: { units: [], athletes: [], escorts: [], media: [] }
    },

    getActiveEvent() {
      return this.state.events.find(e => String(e.id) === String(this.state.eventId)) || this.state.events[0] || null;
    },

    async saveLocalSnapshot() {
      const eid = this.state.eventId || 1;
      try {
        await SA.IDB.put('kv', this.state.events, 'events_all');
        await SA.IDB.put('kv', {
          units: this.state.units,
          athletes: this.state.athletes,
          escorts: this.state.escorts,
          results: this.state.results,
          promotions: this.state.promotions,
          media: this.state.media,
          venues: this.state.venues,
          audits: this.state.audits,
          trash: this.state.trash,
          ts: Date.now()
        }, `scope_${eid}`);
      } catch (_e) {}
    },

    async loadLocalSnapshot(eid) {
      const id = eid || this.state.eventId || 1;
      try {
        const evs = await SA.IDB.get('kv', 'events_all');
        if (Array.isArray(evs) && evs.length) this.state.events = evs;
        const snap = await SA.IDB.get('kv', `scope_${id}`);
        if (snap) {
          ['units', 'athletes', 'escorts', 'results', 'promotions', 'media', 'venues', 'audits'].forEach(k => {
            if (Array.isArray(snap[k])) this.state[k] = snap[k];
          });
          if (snap.trash) this.state.trash = snap.trash;
        }
      } catch (_e) {}
    },

    async ensureDefaultEventLocal() {
      if (!this.state.events.length) {
        this.state.events = [{
          id: 1,
          code: 'WB-CHAIN-2026',
          name: 'বার্ষিক ক্রীড়া ও সাংস্কৃতিক প্রতিযোগিতা',
          sub_heading: 'পশ্চিমবঙ্গ প্রাথমিক বিদ্যালয় ক্রীড়া',
          event_year: new Date().getFullYear(),
          mode: 'chain',
          cutoff_date: `${new Date().getFullYear() + 1}-01-01`,
          custom_events: { add: [], off: {} },
          config: {}
        }];
      }
      if (!this.state.eventId || !this.state.events.some(e => String(e.id) === String(this.state.eventId))) {
        this.state.eventId = this.state.events[0].id;
      }
    },

    async testConnection() {
      try {
        const rows = await sbFetch('/rest/v1/sa_events?deleted_at=is.null&order=id.asc', { headers: headers() });
        this.state.events = Array.isArray(rows) ? rows : [];
        await this.ensureDefaultEventLocal();
        await this.saveLocalSnapshot();
        SyncState.onlineOk = true;
        updateSyncPill(SyncState.pendingCount ? 'pending' : 'synced', 'Supabase v2 সংযুক্ত');
        return { ok: true, count: this.state.events.length, events: this.state.events };
      } catch (err) {
        SyncState.onlineOk = false;
        await this.loadLocalSnapshot();
        await this.ensureDefaultEventLocal();
        updateSyncPill('offline', err.message);
        return { ok: false, error: err.message, events: this.state.events };
      }
    },

    /* লগআউট অবস্থায় কেবল সংবেদনশীল তথ্যমুক্ত পাবলিক ভিউ লোড */
    async loadPublicScope(eventId) {
      const eid = eventId || this.state.eventId || 1;
      this.state.eventId = eid;
      try {
        const [results, venues, media] = await Promise.all([
          sbFetch(`/rest/v1/sa_public_results?event_id=eq.${eid}&order=ts.desc`, { headers: headers() }),
          sbFetch(`/rest/v1/sa_public_venues?event_id=eq.${eid}`, { headers: headers() }),
          sbFetch(`/rest/v1/sa_public_media?event_id=eq.${eid}&order=created_at.desc`, { headers: headers() })
        ]);
        this.state.results = results || [];
        this.state.venues = venues || [];
        this.state.media = media || [];
        await this.saveLocalSnapshot();
        updateSyncPill(SyncState.pendingCount ? 'pending' : 'synced');
        return true;
      } catch (err) {
        await this.loadLocalSnapshot(eid);
        updateSyncPill('offline', err.message);
        return false;
      }
    },

    /* লগইনের জন্য ইউনিট তালিকা লোড (অনলাইন/অফলাইন) */
    async loadUnitsForEvent(eventId) {
      const eid = eventId || this.state.eventId || 1;
      try {
        const units = await sbFetch(`/rest/v1/sa_units?event_id=eq.${eid}&deleted_at=is.null&order=created_at.asc`, { headers: headers() });
        if (Array.isArray(units)) {
          this.state.units = units;
          await this.saveLocalSnapshot();
        }
        return this.state.units;
      } catch (_e) {
        await this.loadLocalSnapshot(eid);
        return this.state.units;
      }
    },

    /* অ্যাডমিন / এন্ট্রি-অ্যাডমিনের নিজস্ব স্কোপ অনুযায়ী ডেটা লোড */
    async loadUnitScope(eventId, unitIds) {
      const eid = eventId || this.state.eventId || 1;
      this.state.eventId = eid;
      const inList = Array.isArray(unitIds) && unitIds.length
        ? `&unit_id=in.(${unitIds.map(encodeURIComponent).join(',')})`
        : '';
      try {
        const [units, athletes, escorts, results, promotions, media, audits] = await Promise.all([
          sbFetch(`/rest/v1/sa_units?event_id=eq.${eid}&deleted_at=is.null&order=created_at.asc`, { headers: headers() }),
          sbFetch(`/rest/v1/sa_athletes?event_id=eq.${eid}${inList}&deleted_at=is.null&order=created_at.asc`, { headers: headers() }),
          sbFetch(`/rest/v1/sa_escorts?event_id=eq.${eid}${inList}&deleted_at=is.null&order=created_at.asc`, { headers: headers() }),
          sbFetch(`/rest/v1/sa_results?event_id=eq.${eid}${inList}&deleted_at=is.null&order=ts.desc`, { headers: headers() }),
          sbFetch(`/rest/v1/sa_promotions?event_id=eq.${eid}&order=created_at.desc`, { headers: headers() }),
          sbFetch(`/rest/v1/sa_media_files?event_id=eq.${eid}${inList}&deleted_at=is.null&order=created_at.desc`, { headers: headers() }),
          sbFetch(`/rest/v1/sa_audit_logs?event_id=eq.${eid}&order=created_at.desc&limit=80`, { headers: headers() })
        ]);
        Object.assign(this.state, {
          units: units || [],
          athletes: athletes || [],
          escorts: escorts || [],
          results: results || [],
          promotions: promotions || [],
          media: media || [],
          audits: audits || []
        });
        await this.saveLocalSnapshot();
        updateSyncPill(SyncState.pendingCount ? 'pending' : 'synced');
        return true;
      } catch (err) {
        await this.loadLocalSnapshot(eid);
        updateSyncPill('offline', err.message);
        return false;
      }
    },

    /* ৩০ দিনের রিসাইকেল বিন লোড */
    async loadTrash(eventId) {
      const eid = eventId || this.state.eventId || 1;
      try {
        const [units, athletes, escorts, media] = await Promise.all([
          sbFetch(`/rest/v1/sa_units?event_id=eq.${eid}&deleted_at=not.is.null&order=deleted_at.desc`, { headers: headers() }),
          sbFetch(`/rest/v1/sa_athletes?event_id=eq.${eid}&deleted_at=not.is.null&order=deleted_at.desc`, { headers: headers() }),
          sbFetch(`/rest/v1/sa_escorts?event_id=eq.${eid}&deleted_at=not.is.null&order=deleted_at.desc`, { headers: headers() }),
          sbFetch(`/rest/v1/sa_media_files?event_id=eq.${eid}&deleted_at=not.is.null&order=deleted_at.desc`, { headers: headers() })
        ]);
        this.state.trash = {
          units: units || [],
          athletes: athletes || [],
          escorts: escorts || [],
          media: media || []
        };
        await this.saveLocalSnapshot();
      } catch (_e) {}
      return this.state.trash;
    },

    /* লোকাল স্টেটে তাৎক্ষণিক আপডেট + Supabase Upsert + অফলাইন Outbox */
    _applyLocalUpsert(table, row) {
      const key = TABLE_TO_KEY[table];
      if (!key || !Array.isArray(this.state[key])) return;
      const arr = this.state[key];
      const idx = row.id !== undefined ? arr.findIndex(x => String(x.id) === String(row.id)) : -1;
      if (idx >= 0) arr[idx] = Object.assign({}, arr[idx], row);
      else if (table === 'sa_audit_logs') arr.unshift(row);
      else arr.push(row);
    },

    async upsert(table, row) {
      const cleanRow = Object.assign({}, row);
      if (cleanRow.dob === '') cleanRow.dob = null;
      if (cleanRow.cutoff_date === '') cleanRow.cutoff_date = null;
      this._applyLocalUpsert(table, cleanRow);
      await this.saveLocalSnapshot();
      if (SA.DEMO_LOCAL_ONLY) return { ok: true, localDemo: true, data: [cleanRow] };

      const op = { qid: SA.uid('q'), method: 'POST', table, row: cleanRow, ts: Date.now() };
      try {
        updateSyncPill('syncing');
        const out = await sbFetch(`/rest/v1/${table}`, {
          method: 'POST',
          headers: headers({ Prefer: 'resolution=merge-duplicates,return=representation' }),
          body: JSON.stringify(cleanRow)
        });
        if (Array.isArray(out) && out[0]) {
          this._applyLocalUpsert(table, out[0]);
          await this.saveLocalSnapshot();
        }
        await this.flushOutbox();
        return { ok: true, data: out };
      } catch (err) {
        await SA.IDB.put('outbox', op);
        await this.refreshPendingCount();
        return { ok: false, queued: true, error: err.message };
      }
    },

    /* ৩০ দিনের রিসাইকেল বিন (Soft Delete) ও রিস্টোর */
    async softDelete(table, id) {
      const deleted_at = new Date().toISOString();
      const key = TABLE_TO_KEY[table];
      if (key && Array.isArray(this.state[key])) {
        const idx = this.state[key].findIndex(x => String(x.id) === String(id));
        if (idx >= 0) {
          const item = Object.assign({}, this.state[key][idx], { deleted_at });
          this.state[key].splice(idx, 1);
          if (this.state.trash && Array.isArray(this.state.trash[key])) {
            this.state.trash[key].unshift(item);
          }
          await this.saveLocalSnapshot();
        }
      }
      if (SA.DEMO_LOCAL_ONLY) return { ok: true, localDemo: true };
      try {
        await sbFetch(`/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: headers(),
          body: JSON.stringify({ deleted_at })
        });
        return { ok: true };
      } catch (err) {
        await SA.IDB.put('outbox', { qid: SA.uid('q'), method: 'PATCH', table, id, body: { deleted_at }, ts: Date.now() });
        await this.refreshPendingCount();
        return { ok: false, queued: true, error: err.message };
      }
    },

    async restore(table, id) {
      const key = TABLE_TO_KEY[table];
      if (key && this.state.trash && Array.isArray(this.state.trash[key])) {
        const idx = this.state.trash[key].findIndex(x => String(x.id) === String(id));
        if (idx >= 0) {
          const item = Object.assign({}, this.state.trash[key][idx], { deleted_at: null });
          this.state.trash[key].splice(idx, 1);
          this._applyLocalUpsert(table, item);
          await this.saveLocalSnapshot();
        }
      }
      if (SA.DEMO_LOCAL_ONLY) return { ok: true, localDemo: true };
      try {
        await sbFetch(`/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: headers(),
          body: JSON.stringify({ deleted_at: null })
        });
        return { ok: true };
      } catch (err) {
        await SA.IDB.put('outbox', { qid: SA.uid('q'), method: 'PATCH', table, id, body: { deleted_at: null }, ts: Date.now() });
        await this.refreshPendingCount();
        return { ok: false, queued: true, error: err.message };
      }
    },

    async hardDelete(table, id) {
      const key = TABLE_TO_KEY[table];
      if (key && this.state.trash && Array.isArray(this.state.trash[key])) {
        this.state.trash[key] = this.state.trash[key].filter(x => String(x.id) !== String(id));
        await this.saveLocalSnapshot();
      }
      if (SA.DEMO_LOCAL_ONLY) return { ok: true, localDemo: true };
      try {
        await sbFetch(`/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: headers()
        });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },

    /* ---------- ৫. গোছানো ফোল্ডার স্টোরেজ আপলোড ও অটো-ডিলিট ---------- */
    async uploadMedia(blob, meta) {
      const ev = this.getActiveEvent();
      const year = meta.year || (ev && ev.event_year) || new Date().getFullYear();
      const evSlug = SA.slug(meta.eventCode || (ev && ev.code) || 'main');
      const unitSlug = SA.slug(meta.unitName || 'general');
      const kind = meta.kind || 'photo';
      const ext = (meta.ext || 'webp').replace(/^\./, '');
      const cleanBase = SA.slug(meta.label || Date.now().toString(36));
      const storagePath = `${year}/${evSlug}/${unitSlug}/${kind}/${cleanBase}_${Date.now().toString(36)}.${ext}`;

      try {
        const res = await fetch(`${CFG.SUPABASE_URL}/storage/v1/object/${CFG.MEDIA_BUCKET}/${storagePath}`, {
          method: 'POST',
          headers: {
            apikey: CFG.SUPABASE_ANON_KEY,
            Authorization: 'Bearer ' + CFG.SUPABASE_ANON_KEY,
            'Content-Type': blob.type || 'application/octet-stream',
            'x-upsert': 'true'
          },
          body: blob
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const publicUrl = `${CFG.SUPABASE_URL}/storage/v1/object/public/${CFG.MEDIA_BUCKET}/${storagePath}`;
        const record = {
          id: SA.uid('med'),
          event_id: meta.eventId || this.state.eventId,
          unit_id: meta.unitId || null,
          athlete_id: meta.athleteId || null,
          bucket: CFG.MEDIA_BUCKET,
          storage_path: storagePath,
          public_url: publicUrl,
          kind,
          original_name: meta.originalName || `${cleanBase}.${ext}`,
          mime_type: blob.type || '',
          size_bytes: blob.size || 0
        };
        await this.upsert('sa_media_files', record);
        return record;
      } catch (_err) {
        // অফলাইন ফলব্যাক: কমপ্রেস করা ছোট DataURL হিসেবে রাখুন যাতে কাজ না থামে
        const dataUrl = await new Promise((resolve, reject) => {
          const fr = new FileReader();
          fr.onload = () => resolve(fr.result);
          fr.onerror = () => reject(fr.error);
          fr.readAsDataURL(blob);
        });
        return {
          id: SA.uid('med_loc'),
          storage_path: storagePath,
          public_url: dataUrl,
          kind,
          size_bytes: blob.size || 0,
          localOnly: true
        };
      }
    },

    async hardDeleteMedia(mediaRecord) {
      if (!mediaRecord || !mediaRecord.storage_path) return false;
      try {
        await fetch(`${CFG.SUPABASE_URL}/storage/v1/object/${mediaRecord.bucket || CFG.MEDIA_BUCKET}/${mediaRecord.storage_path}`, {
          method: 'DELETE',
          headers: {
            apikey: CFG.SUPABASE_ANON_KEY,
            Authorization: 'Bearer ' + CFG.SUPABASE_ANON_KEY
          }
        });
      } catch (_e) {}
      if (mediaRecord.id) {
        await this.hardDelete('sa_media_files', mediaRecord.id);
        this.state.media = this.state.media.filter(m => String(m.id) !== String(mediaRecord.id));
        await this.saveLocalSnapshot();
      }
      return true;
    },

    async logAudit(actor, action, entityType, entityId, details = {}) {
      if (!actor) return;
      const row = {
        event_id: this.state.eventId,
        actor_id: actor.id || 'unknown',
        actor_name: actor.name || '',
        actor_role: actor.sessionMode ? `${actor.role}:${actor.sessionMode}` : (actor.role || ''),
        action,
        entity_type: entityType,
        entity_id: String(entityId || ''),
        details,
        created_at: new Date().toISOString()
      };
      return this.upsert('sa_audit_logs', row);
    },

    async refreshPendingCount() {
      const items = await SA.IDB.getAll('outbox').catch(() => []);
      SyncState.pendingCount = items.length;
      if (!navigator.onLine) updateSyncPill('offline');
      else updateSyncPill(items.length ? 'pending' : 'synced');
      return items.length;
    },

    async flushOutbox() {
      const items = await SA.IDB.getAll('outbox').catch(() => []);
      if (!items.length) {
        updateSyncPill(navigator.onLine ? 'synced' : 'offline');
        return 0;
      }
      if (!navigator.onLine) {
        updateSyncPill('offline');
        return 0;
      }
      updateSyncPill('syncing');
      let flushed = 0;
      for (const op of items.sort((a, b) => a.ts - b.ts)) {
        try {
          if (op.method === 'POST') {
            await sbFetch(`/rest/v1/${op.table}`, {
              method: 'POST',
              headers: headers({ Prefer: 'resolution=merge-duplicates' }),
              body: JSON.stringify(op.row)
            });
          } else if (op.method === 'PATCH') {
            await sbFetch(`/rest/v1/${op.table}?id=eq.${encodeURIComponent(op.id)}`, {
              method: 'PATCH',
              headers: headers(),
              body: JSON.stringify(op.body)
            });
          }
          await SA.IDB.del('outbox', op.qid);
          flushed++;
        } catch (_e) {
          break;
        }
      }
      await this.refreshPendingCount();
      return flushed;
    }
  };

  global.addEventListener('online', () => { SA.DB.flushOutbox(); });
  global.addEventListener('offline', () => { updateSyncPill('offline'); });
})(window);


if (typeof window !== 'undefined' && window.SA && SA.DB) {
  SA.DB.removeEventCascade = async function (table, id) {
    if (!id) return { ok: false };
    try {
      if (typeof SA.DB.hardDelete === 'function') {
        await SA.DB.hardDelete(table, id);
      }
      if (table === 'sa_events' && typeof SA.DB.hardDelete === 'function') {
        try { await SA.DB.hardDelete('sa_units', id, 'event_id'); } catch (_e) {}
        try { await SA.DB.hardDelete('sa_entries', id, 'event_id'); } catch (_e) { try { if (SA.DB.remove) await SA.DB.remove('sa_entries', id); } catch (_e2) {} }
      }
    } catch (_e) {}
    return { ok: true };
  };
}
