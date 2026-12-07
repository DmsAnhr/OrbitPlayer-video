'use strict';
(() => {
  /* ---------------- util ---------------- */
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad = (n) => String(n).padStart(2, '0');
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* abaikan */ } };
  const readJSON = (k, d) => { try { return JSON.parse(lsGet(k)) ?? d; } catch { return d; } };
  const fileUrl = (p) => 'file://' + p.split('/').map(encodeURIComponent).join('/');

  const fmtTime = (s) => {
    if (!isFinite(s) || s < 0) s = 0;
    s = Math.floor(s);
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    return h ? `${h}:${pad(m)}:${pad(x)}` : `${m}:${pad(x)}`;
  };
  const fmtSize = (b) => {
    const u = ['B', 'KB', 'MB', 'GB', 'TB'];
    let i = 0;
    while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
    return b.toLocaleString('id-ID', { maximumFractionDigits: i > 1 ? 1 : 0 }) + ' ' + u[i];
  };
  const fmtDate = (ms) => new Date(ms).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  const naturalCmp = new Intl.Collator('id', { numeric: true, sensitivity: 'base' });

  /* ---------------- ikon (gaya SF Symbols) ---------------- */
  const S = (inner) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${inner}</svg>`;
  const stroke = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
  const I = {
    play: S('<path d="M8 5.6v12.8a1 1 0 0 0 1.52.85l10.3-6.4a1 1 0 0 0 0-1.7L9.52 4.75A1 1 0 0 0 8 5.6z"/>'),
    pause: S('<rect x="6" y="4.5" width="4.2" height="15" rx="1.4"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.4"/>'),
    fwd5: S(`<path d="M12 4.5a7.5 7.5 0 1 0 7.5 7.5" ${stroke} stroke-width="1.8"/><path d="M12 1.2l4 3.3-4 3.3z"/><text x="12" y="15.4" font-size="8.2" font-weight="700" text-anchor="middle" font-family="-apple-system, sans-serif">5</text>`),
    back5: S(`<path d="M12 4.5a7.5 7.5 0 1 1-7.5 7.5" ${stroke} stroke-width="1.8"/><path d="M12 1.2l-4 3.3 4 3.3z"/><text x="12" y="15.4" font-size="8.2" font-weight="700" text-anchor="middle" font-family="-apple-system, sans-serif">5</text>`),
    prev: S('<rect x="4.6" y="5" width="2.2" height="14" rx="1.1"/><path d="M19.2 6.3v11.4a.8.8 0 0 1-1.24.67L9.2 12.67a.8.8 0 0 1 0-1.34l8.76-5.7a.8.8 0 0 1 1.24.67z"/>'),
    next: S('<rect x="17.2" y="5" width="2.2" height="14" rx="1.1"/><path d="M4.8 6.3v11.4a.8.8 0 0 0 1.24.67l8.76-5.7a.8.8 0 0 0 0-1.34L6.04 5.63a.8.8 0 0 0-1.24.67z"/>'),
    volMute: S(`<path d="M4 9.5v5h3.4l4.6 3.8V5.7L7.4 9.5H4z"/><path d="M15.6 9.6l5 4.8M20.6 9.6l-5 4.8" ${stroke} stroke-width="1.7"/>`),
    volLow: S(`<path d="M4 9.5v5h3.4l4.6 3.8V5.7L7.4 9.5H4z"/><path d="M15.4 9.3a4 4 0 0 1 0 5.4" ${stroke} stroke-width="1.7"/>`),
    volHigh: S(`<path d="M4 9.5v5h3.4l4.6 3.8V5.7L7.4 9.5H4z"/><path d="M15.4 9.3a4 4 0 0 1 0 5.4M18 6.8a7.6 7.6 0 0 1 0 10.4" ${stroke} stroke-width="1.7"/>`),
    fsEnter: S(`<path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15" ${stroke} stroke-width="1.8"/>`),
    fsExit: S(`<path d="M9 4v3.5A1.5 1.5 0 0 1 7.5 9H4M20 9h-3.5A1.5 1.5 0 0 1 15 7.5V4M15 20v-3.5a1.5 1.5 0 0 1 1.5-1.5H20M4 15h3.5A1.5 1.5 0 0 1 9 16.5V20" ${stroke} stroke-width="1.8"/>`),
    chevL: S(`<path d="M15 5l-7 7 7 7" ${stroke} stroke-width="2.2"/>`),
    chevR: S(`<path d="M9 5l7 7-7 7" ${stroke} stroke-width="2.6"/>`),
    folder: S('<path d="M3 7.2A2.2 2.2 0 0 1 5.2 5h3.5c.6 0 1.15.25 1.55.68L11.7 7H18.8A2.2 2.2 0 0 1 21 9.2v8.1a2.2 2.2 0 0 1-2.2 2.2H5.2A2.2 2.2 0 0 1 3 17.3V7.2z"/>'),
    film: S('<path fill-rule="evenodd" d="M5 4.5h14A2.5 2.5 0 0 1 21.5 7v10a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 17V7A2.5 2.5 0 0 1 5 4.5zm4.6 3.4v8.2l6.6-4.1z"/>'),
    eye: S('<path fill-rule="evenodd" d="M12 5c-4.6 0-8.2 3.2-9.7 7 1.5 3.8 5.1 7 9.7 7s8.2-3.2 9.7-7C20.2 8.2 16.6 5 12 5zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm0-6.2a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z"/>'),
    eyeOff: S('<path fill-rule="evenodd" d="M12 5c-4.6 0-8.2 3.2-9.7 7 1.5 3.8 5.1 7 9.7 7s8.2-3.2 9.7-7C20.2 8.2 16.6 5 12 5zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8z" opacity=".55"/><path d="M4.5 4.5l15 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
    search: S(`<circle cx="10.5" cy="10.5" r="5.8" ${stroke} stroke-width="2"/><path d="M15 15l5 5" ${stroke} stroke-width="2"/>`),
    warn: S(`<circle cx="12" cy="12" r="9.5" ${stroke} stroke-width="1.6"/><path d="M12 7v6.2" ${stroke} stroke-width="1.8"/><circle cx="12" cy="16.7" r="1.1"/>`)
  };

  /* ---------------- state ---------------- */
  let ROOT = '';
  let cur = '';
  let hist = [];
  let hi = -1;
  let listing = null;
  let showHidden = lsGet('orbit.hidden') === '1';
  let sortBy = lsGet('orbit.sort') || 'name';
  let query = '';
  let shownVideos = [];
  const open = new Set();
  const treeCache = new Map();
  let treeToken = 0;

  // Riwayat posisi putar lama (fitur lanjut nonton) sudah dihapus — bersihkan sisa datanya
  try { localStorage.removeItem('orbit.pos'); } catch { /* abaikan */ }
  const thumbMem = new Map();
  const thumbFail = new Set();
  const durMem = new Map();

  /* ================= PUSTAKA ================= */
  const dirListing = async (dir) => {
    if (!treeCache.has(dir)) treeCache.set(dir, await api.list(dir, showHidden));
    return treeCache.get(dir);
  };

  async function renderTree() {
    const token = ++treeToken;
    const frag = document.createDocumentFragment();
    async function node(dir, name, depth, hasKids, hidden) {
      const isOpen = open.has(dir) && hasKids;
      const row = el('div', 'row' + (dir === cur ? ' sel' : '') + (hidden ? ' hid' : ''));
      row.dataset.path = dir;
      row.style.paddingLeft = 8 + depth * 14 + 'px';
      row.innerHTML =
        `<span class="chev ${hasKids ? '' : 'none'} ${isOpen ? 'open' : ''}">${I.chevR}</span>` +
        `<span class="fi">${depth === 0 ? I.film : I.folder}</span><span class="nm">${esc(name)}</span>`;
      frag.append(row);
      if (isOpen) {
        let l;
        try { l = await dirListing(dir); } catch { return; }
        for (const f of l.folders) {
          if (token !== treeToken) return;
          await node(f.path, f.name, depth + 1, f.folderCount > 0, f.hidden);
        }
      }
    }
    let rootKids = true;
    try { rootKids = (await dirListing(ROOT)).folders.length > 0; } catch { /* diabaikan */ }
    await node(ROOT, 'Movies', 0, rootKids, false);
    if (token !== treeToken) return;
    $('#tree').replaceChildren(frag);
  }

  function ancestors(p) {
    const out = [];
    let d = p;
    while (d && d !== ROOT && d.startsWith(ROOT)) {
      d = d.slice(0, d.lastIndexOf('/'));
      if (d.startsWith(ROOT)) out.push(d);
    }
    return out;
  }

  async function navigate(p, push = true) {
    try {
      const l = await api.list(p, showHidden);
      listing = l;
      treeCache.set(p, l);
    } catch (err) {
      if (p !== ROOT) return navigate(ROOT, push);
      listing = null;
      cur = ROOT;
      renderError(err);
      return;
    }
    cur = p;
    if (push && hist[hi] !== p) {
      hist = hist.slice(0, hi + 1);
      hist.push(p);
      hi = hist.length - 1;
    }
    ancestors(p).forEach((a) => open.add(a));
    open.add(p);
    query = '';
    $('#search').value = '';
    $('#scroll').scrollTop = 0;
    renderContent();
    renderTree();
    updateNav();
  }

  function updateNav() {
    $('#btn-back').disabled = hi <= 0;
    $('#btn-fwd').disabled = hi >= hist.length - 1;
  }
  const goBack = () => { if (hi > 0) { hi--; navigate(hist[hi], false); } };
  const goFwd = () => { if (hi < hist.length - 1) { hi++; navigate(hist[hi], false); } };

  function renderError(err) {
    $('#folder-title').textContent = 'Movies';
    $('#folder-sub').textContent = '';
    $('#content').innerHTML =
      `<div class="empty"><div class="big">${I.warn}</div><h3>Folder Movies tidak bisa dibaca</h3>` +
      `<p>Izinkan akses di Pengaturan Sistem › Privasi &amp; Keamanan › File dan Folder › Orbit Player › Movies, lalu buka ulang app.</p></div>`;
    console.error(err);
  }

  /* ---- thumbnail ---- */
  function genThumb(path) {
    return new Promise((resolve) => {
      const v = document.createElement('video');
      v.muted = true;
      v.preload = 'metadata';
      v.playsInline = true;
      let done = false;
      const finish = (r) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        v.removeAttribute('src');
        try { v.load(); } catch { /* abaikan */ }
        resolve(r);
      };
      const timer = setTimeout(() => finish(null), 15000);
      v.addEventListener('error', () => finish(null));
      v.addEventListener('loadedmetadata', () => {
        const d = v.duration;
        if (!isFinite(d) || d <= 0) { v.currentTime = 0; return; }
        v.currentTime = d < 4 ? d * 0.2 : Math.min(Math.max(d * 0.1, 2), 120);
      });
      v.addEventListener('seeked', () => {
        try {
          const w = v.videoWidth, h = v.videoHeight;
          if (!w || !h) return finish(null);
          const c = document.createElement('canvas');
          c.width = 480;
          c.height = Math.max(1, Math.round((480 * h) / w));
          c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
          finish({ data: c.toDataURL('image/jpeg', 0.8), dur: v.duration });
        } catch { finish(null); }
      });
      v.src = fileUrl(path);
    });
  }

  const tq = [];
  let tRunning = 0;
  const T_MAX = 2;

  async function resolveThumb(v) {
    const key = v.path + '|' + v.mtime;
    if (thumbMem.has(key)) return thumbMem.get(key);
    if (thumbFail.has(key)) return null;
    let r = await api.thumbGet(v.path);
    if (!r) {
      r = await genThumb(v.path);
      if (r) api.thumbSave(v.path, r.data, r.dur);
      else r = await api.thumbNative(v.path);
    }
    if (r) thumbMem.set(key, r); else thumbFail.add(key);
    return r;
  }

  function applyThumb(box, r) {
    if (!box.isConnected || !r) return;
    const img = box.querySelector('img');
    img.onload = () => { img.classList.add('ready'); box.querySelector('.ph')?.remove(); };
    img.src = r.data;
    if (r.dur && !box.querySelector('.dur')) {
      box.querySelector('.play-ov').insertAdjacentHTML('beforebegin', `<span class="dur">${fmtTime(r.dur)}</span>`);
    }
  }

  function pumpThumbs() {
    while (tRunning < T_MAX && tq.length) {
      const { v, box } = tq.shift();
      if (!box.isConnected) continue;
      tRunning++;
      resolveThumb(v)
        .then((r) => applyThumb(box, r))
        .catch(() => {})
        .finally(() => { tRunning--; pumpThumbs(); });
    }
  }

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      const v = shownVideos[Number(e.target.parentElement.dataset.i)];
      if (v) { tq.push({ v, box: e.target }); }
    }
    pumpThumbs();
  }, { root: $('#scroll'), rootMargin: '300px' });

  /* ---- konten ---- */
  function renderContent() {
    io.disconnect();
    tq.length = 0;
    const content = $('#content');
    content.textContent = '';
    if (!listing) return;

    const q = query.trim().toLowerCase();
    let folders = listing.folders;
    let videos = listing.videos.slice();
    if (q) {
      folders = folders.filter((f) => f.name.toLowerCase().includes(q));
      videos = videos.filter((v) => v.name.toLowerCase().includes(q));
    }
    if (sortBy === 'date') videos.sort((a, b) => b.mtime - a.mtime);
    else if (sortBy === 'size') videos.sort((a, b) => b.size - a.size);
    else videos.sort((a, b) => naturalCmp.compare(a.name, b.name));
    shownVideos = videos;

    $('#folder-title').textContent = listing.name;
    $('#folder-sub').textContent = `${listing.folders.length} folder · ${listing.videos.length} video`;

    if (!folders.length && !videos.length) {
      content.innerHTML = q
        ? `<div class="empty"><div class="big">${I.search}</div><h3>Tidak ditemukan</h3><p>Tidak ada folder atau video yang cocok dengan “${esc(query)}”.</p></div>`
        : `<div class="empty"><div class="big">${I.film}</div><h3>Folder ini kosong</h3><p>Tidak ada video di sini.${showHidden ? '' : ' Coba tombol “Tersembunyi” untuk melihat folder tersembunyi.'}</p></div>`;
      return;
    }

    if (folders.length) {
      const sec = el('section', 'section');
      sec.append(el('h2', 'sec-title', `Folder <small>${folders.length}</small>`));
      const grid = el('div', 'folders');
      for (const f of folders) {
        const c = el('div', 'fcard' + (f.hidden ? ' hid' : ''));
        c.dataset.path = f.path;
        const parts = [];
        if (f.videoCount) parts.push(`${f.videoCount} video`);
        if (f.folderCount) parts.push(`${f.folderCount} folder`);
        c.innerHTML = `<span class="fi">${I.folder}</span><div class="ft"><div class="fn">${esc(f.name)}</div><div class="fc">${parts.join(' · ') || 'Kosong'}</div></div>`;
        grid.append(c);
      }
      sec.append(grid);
      content.append(sec);
    }

    if (videos.length) {
      const sec = el('section', 'section');
      sec.append(el('h2', 'sec-title', `Video <small>${videos.length}</small>`));
      const grid = el('div', 'videos');
      videos.forEach((v, i) => {
        const c = el('div', 'vcard' + (v.hidden ? ' hid' : ''));
        c.dataset.i = i;
        const mem = thumbMem.get(v.path + '|' + v.mtime);
        const dur = (mem && mem.dur) || durMem.get(v.path);
        c.innerHTML =
          `<div class="thumb"><img alt="" draggable="false"><div class="ph">${I.film}</div>` +
          (dur ? `<span class="dur">${fmtTime(dur)}</span>` : '') +
          `<div class="play-ov"><span>${I.play}</span></div>` +
          `</div><div class="vt">${esc(v.base)}</div>` +
          `<div class="vs">${v.ext.toUpperCase()} · ${fmtSize(v.size)} · ${fmtDate(v.mtime)}</div>`;
        grid.append(c);
        io.observe(c.querySelector('.thumb'));
      });
      sec.append(grid);
      content.append(sec);
    }
  }

  async function refresh() {
    if (!ROOT || !$('#player').hidden) return;
    let l;
    try { l = await api.list(cur, showHidden); } catch { return navigate(ROOT); }
    const sig = (x) => x.folders.map((f) => f.name + f.videoCount + f.folderCount).join('|') + '#' +
      x.videos.map((v) => v.name + v.size + v.mtime).join('|');
    if (listing && sig(l) === sig(listing)) return;
    listing = l;
    treeCache.clear();
    treeCache.set(cur, l);
    renderContent();
    renderTree();
  }

  async function toggleHidden() {
    showHidden = !showHidden;
    lsSet('orbit.hidden', showHidden ? '1' : '0');
    syncHiddenBtn();
    treeCache.clear();
    await navigate(cur, false);
  }
  function syncHiddenBtn() {
    const b = $('#btn-hidden');
    b.classList.toggle('on', showHidden);
    b.querySelector('.ic').innerHTML = showHidden ? I.eye : I.eyeOff;
    b.querySelector('.lbl').textContent = showHidden ? 'Tersembunyi: Tampil' : 'Tersembunyi';
  }

  /* ================= PLAYER ================= */
  const video = $('#video');
  const player = $('#player');
  const hudEl = $('#hud');
  let playlist = [];
  let pi = -1;
  let isFs = false;
  let playerOpen = false;
  let vol = clamp(parseFloat(lsGet('orbit.vol') ?? '1'), 0, 1);
  if (!isFinite(vol)) vol = 1;
  let muted = lsGet('orbit.muted') === '1';
  const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];
  let rate = parseFloat(lsGet('orbit.rate') || '1');
  if (!RATES.includes(rate)) rate = 1;
  let raf = 0;
  let idleT = 0;
  let overBar = false;
  let hudT = 0;
  let singleT = 0;

  function openPlayer(list, i) {
    playlist = list;
    pi = i;
    playerOpen = true;
    player.hidden = false;
    loadCurrent();
    wake();
  }

  function loadCurrent() {
    const v = playlist[pi];
    if (!v) return;
    $('#p-error').hidden = true;
    video.src = fileUrl(v.path);
    video.defaultPlaybackRate = rate;
    video.playbackRate = rate;
    video.volume = vol;
    video.muted = muted;
    $('#p-title').textContent = v.base;
    document.title = v.base + ' — Orbit Player';
    $('#t-cur').textContent = '0:00';
    $('#t-dur').textContent = '0:00';
    setSeekUI(0);
    $('#seek-buf').style.width = '0%';
    updateNavBtns();
    updatePlayBtn();
    video.play().catch(() => {});
  }

  function closePlayer() {
    if (!playerOpen) return;
    playerOpen = false;
    cancelAnimationFrame(raf);
    video.pause();
    video.removeAttribute('src');
    video.load();
    player.hidden = true;
    player.classList.remove('idle');
    if (isFs) api.setFullscreen(false);
    document.title = 'Orbit Player';
    renderContent();
  }

  /* --- UI sinkron --- */
  function setSeekUI(r) {
    r = clamp(r, 0, 1) * 100;
    $('#seek-fill').style.width = r + '%';
    $('#seek-knob').style.left = r + '%';
  }
  function tick() {
    const d = video.duration;
    const t = video.currentTime;
    $('#t-cur').textContent = fmtTime(t);
    if (isFinite(d) && d > 0) {
      setSeekUI(t / d);
      $('#t-dur').textContent = fmtTime(d - t);
    }
  }
  function loop() {
    tick();
    if (playerOpen && !video.paused) raf = requestAnimationFrame(loop);
  }
  function updatePlayBtn() { $('#b-play').innerHTML = video.paused ? I.play : I.pause; }
  function updateNavBtns() {
    $('#b-prev').disabled = pi <= 0;
    $('#b-next').disabled = pi >= playlist.length - 1;
  }
  function updateVolUI() {
    const lvl = muted || vol === 0 ? 0 : vol;
    $('#vol-fill').style.width = lvl * 100 + '%';
    $('#b-mute').innerHTML = lvl === 0 ? I.volMute : lvl < 0.5 ? I.volLow : I.volHigh;
  }
  function updateFsBtn() { $('#b-fs').innerHTML = isFs ? I.fsExit : I.fsEnter; }

  // HUD: lingkaran kaca berisi ikon saja. pos: 'c' tengah, 'l' kiri, 'r' kanan
  const ring = (p) => {
    if (p <= 0) return '';
    const r = 46, C = 2 * Math.PI * r;
    return `<svg class="hud-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(C * Math.min(p, 1)).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 50 50)"/></svg>`;
  };
  const circle = (inner, p = null) => `<div class="hud-circle">${inner}${p == null ? '' : ring(p)}</div>`;
  function hud(html, ms = 800, pos = 'c') {
    // Posisi HUD tidak pernah dianimasikan; hanya lingkaran di dalamnya yang memudar + membesar sedikit.
    const same = hudEl.classList.contains('show') && hudEl.dataset.pos === pos;
    if (!same) {
      hudEl.className = 'hud ' + pos;
      hudEl.dataset.pos = pos;
    }
    hudEl.innerHTML = html;
    if (!same) {
      void hudEl.offsetWidth;
      hudEl.classList.add('show');
    }
    clearTimeout(hudT);
    hudT = setTimeout(() => hudEl.classList.remove('show'), ms);
  }

  /* --- aksi --- */
  function togglePlay() {
    if (!playerOpen) return;
    if (video.paused) { video.play().catch(() => {}); hud(circle(I.play), 600); }
    else { video.pause(); hud(circle(I.pause), 600); }
  }
  function skip(d) {
    const dur = video.duration;
    if (!isFinite(dur)) return;
    video.currentTime = clamp(video.currentTime + d, 0, dur);
    tick();
    hud(circle(d > 0 ? I.fwd5 : I.back5), 700, d > 0 ? 'r' : 'l');
  }
  function setVolume(v, showHud = true) {
    vol = clamp(Math.round(v * 100) / 100, 0, 1);
    video.volume = vol;
    if (vol > 0 && muted) { muted = false; video.muted = false; lsSet('orbit.muted', '0'); }
    lsSet('orbit.vol', String(vol));
    updateVolUI();
    if (showHud) {
      hud(circle(vol === 0 ? I.volMute : vol < 0.5 ? I.volLow : I.volHigh, vol), 900);
    }
  }
  function toggleMute() {
    muted = !muted;
    video.muted = muted;
    lsSet('orbit.muted', muted ? '1' : '0');
    updateVolUI();
    hud(circle(muted ? I.volMute : vol < 0.5 ? I.volLow : I.volHigh), 800);
  }
  function setRate(r, showHud = true) {
    rate = r;
    video.defaultPlaybackRate = r;
    video.playbackRate = r;
    lsSet('orbit.rate', String(r));
    $('#b-speed').textContent = (r === 1 ? '1' : String(r).replace('.', ',')) + '×';
    if (showHud) hud(circle(`<span class="hud-txt">${String(r).replace('.', ',')}×</span>`), 800);
  }
  const stepRate = (dir) => {
    const i = clamp(RATES.indexOf(rate) + dir, 0, RATES.length - 1);
    setRate(RATES[i]);
  };
  function cycleRate() { setRate(RATES[(RATES.indexOf(rate) + 1) % RATES.length]); }
  function toggleFs() { api.setFullscreen(!isFs); }
  function nextVideo() {
    if (pi < playlist.length - 1) { pi++; loadCurrent(); }
  }
  function prevVideo() {
    if (pi > 0) { pi--; loadCurrent(); }
  }

  /* --- kontrol melayang auto-hide --- */
  function wake() {
    player.classList.remove('idle');
    clearTimeout(idleT);
    if (!video.paused && !overBar && $('#p-error').hidden) {
      idleT = setTimeout(() => { if (!overBar && !video.paused) player.classList.add('idle'); }, 2500);
    }
  }
  player.addEventListener('mousemove', wake);
  player.addEventListener('mousedown', wake);
  $('#p-bar').addEventListener('mouseenter', () => { overBar = true; wake(); });
  $('#p-bar').addEventListener('mouseleave', () => { overBar = false; wake(); });

  /* --- event video --- */
  video.addEventListener('loadedmetadata', () => {
    durMem.set(playlist[pi]?.path, video.duration);
    $('#t-dur').textContent = fmtTime(video.duration);
  });
  video.addEventListener('play', () => { updatePlayBtn(); cancelAnimationFrame(raf); loop(); wake(); });
  video.addEventListener('pause', () => { updatePlayBtn(); tick(); wake(); });
  video.addEventListener('timeupdate', tick);
  video.addEventListener('seeked', tick);
  video.addEventListener('progress', () => {
    const d = video.duration;
    const b = video.buffered;
    if (isFinite(d) && d > 0 && b.length) $('#seek-buf').style.width = (b.end(b.length - 1) / d) * 100 + '%';
  });
  video.addEventListener('ended', () => {
    if (pi < playlist.length - 1) nextVideo();
    else { updatePlayBtn(); player.classList.remove('idle'); }
  });
  video.addEventListener('error', () => {
    if (!playerOpen || !video.getAttribute('src')) return;
    const code = video.error ? video.error.code : 0;
    $('#err-msg').textContent = code === 4
      ? 'Format atau codec video ini belum didukung oleh pemutar. Kamu bisa membukanya dengan aplikasi lain.'
      : 'Terjadi masalah saat membaca file video ini.';
    $('#p-error').hidden = false;
    player.classList.remove('idle');
  });
  video.addEventListener('click', () => {
    clearTimeout(singleT);
    singleT = setTimeout(togglePlay, 220);
  });
  video.addEventListener('dblclick', () => {
    clearTimeout(singleT);
    toggleFs();
  });

  /* --- slider seek & volume --- */
  function bindSlider(node, onValue) {
    let drag = false;
    const calc = (e) => {
      const r = node.getBoundingClientRect();
      return clamp((e.clientX - r.left) / r.width, 0, 1);
    };
    node.addEventListener('pointerdown', (e) => {
      drag = true;
      node.setPointerCapture(e.pointerId);
      node.classList.add('drag');
      onValue(calc(e));
    });
    node.addEventListener('pointermove', (e) => { if (drag) onValue(calc(e)); });
    const end = (e) => {
      if (!drag) return;
      drag = false;
      node.classList.remove('drag');
      onValue(calc(e));
    };
    node.addEventListener('pointerup', end);
    node.addEventListener('pointercancel', end);
  }
  bindSlider($('#seek'), (r) => {
    const d = video.duration;
    if (!isFinite(d)) return;
    video.currentTime = r * d;
    tick();
  });
  $('#seek').addEventListener('pointermove', (e) => {
    const n = $('#seek');
    const rect = n.getBoundingClientRect();
    const r = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const tip = $('#seek-tip');
    tip.style.left = clamp(r * rect.width, 24, rect.width - 24) + 'px';
    tip.textContent = fmtTime(r * (video.duration || 0));
  });
  bindSlider($('#vol'), (r) => setVolume(r, false));

  /* --- tombol --- */
  $('#b-play').addEventListener('click', togglePlay);
  $('#b-back').addEventListener('click', () => skip(-5));
  $('#b-fwd').addEventListener('click', () => skip(5));
  $('#b-prev').addEventListener('click', prevVideo);
  $('#b-next').addEventListener('click', nextVideo);
  $('#b-mute').addEventListener('click', toggleMute);
  $('#b-speed').addEventListener('click', cycleRate);
  $('#b-fs').addEventListener('click', toggleFs);
  $('#p-back').addEventListener('click', closePlayer);
  $('#err-open').addEventListener('click', () => { const v = playlist[pi]; if (v) api.open(v.path); });
  $('#err-reveal').addEventListener('click', () => { const v = playlist[pi]; if (v) api.reveal(v.path); });
  // Tombol tidak boleh menahan fokus (supaya Spasi & panah tetap milik player)
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) b.blur();
  });

  /* ================= KEYBOARD ================= */
  window.addEventListener('keydown', (e) => {
    if (playerOpen) {
      if (e.metaKey && e.code === 'BracketLeft') { e.preventDefault(); closePlayer(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      switch (e.code) {
        case 'Space':
          e.preventDefault();
          if (!e.repeat) togglePlay();
          break;
        case 'ArrowRight': e.preventDefault(); skip(5); break;
        case 'ArrowLeft': e.preventDefault(); skip(-5); break;
        case 'ArrowUp': e.preventDefault(); setVolume(vol + 0.05); break;
        case 'ArrowDown': e.preventDefault(); setVolume(vol - 0.05); break;
        case 'KeyF': e.preventDefault(); if (!e.repeat) toggleFs(); break;
        case 'Escape': e.preventDefault(); if (isFs) api.setFullscreen(false); break;
        case 'KeyM': e.preventDefault(); if (!e.repeat) toggleMute(); break;
        case 'KeyN': e.preventDefault(); if (!e.repeat) nextVideo(); break;
        case 'KeyP': e.preventDefault(); if (!e.repeat) prevVideo(); break;
        case 'BracketLeft': e.preventDefault(); stepRate(-1); break;
        case 'BracketRight': e.preventDefault(); stepRate(1); break;
        case 'Backspace': e.preventDefault(); closePlayer(); break;
        default: return;
      }
      return;
    }
    // Pustaka
    if (e.metaKey && e.code === 'BracketLeft') { e.preventDefault(); goBack(); }
    else if (e.metaKey && e.code === 'BracketRight') { e.preventDefault(); goFwd(); }
    else if (e.metaKey && e.code === 'KeyF') { e.preventDefault(); $('#search').focus(); $('#search').select(); }
    else if (e.code === 'Escape' && document.activeElement === $('#search')) {
      $('#search').value = '';
      query = '';
      $('#search').blur();
      renderContent();
    }
  });

  /* ================= INIT ================= */
  $('#btn-back').innerHTML = I.chevL;
  $('#btn-fwd').innerHTML = I.chevR;
  $('#ic-search').innerHTML = I.search;
  $('#p-back .ic').innerHTML = I.chevL;
  $('#b-prev').innerHTML = I.prev;
  $('#b-next').innerHTML = I.next;
  $('#b-back').innerHTML = I.back5;
  $('#b-fwd').innerHTML = I.fwd5;
  $('.err-ic').innerHTML = I.warn;
  $('#sort').value = sortBy;
  syncHiddenBtn();
  updateVolUI();
  updateFsBtn();
  setRate(rate, false);

  $('#btn-back').addEventListener('click', goBack);
  $('#btn-fwd').addEventListener('click', goFwd);
  $('#btn-hidden').addEventListener('click', toggleHidden);
  $('#sort').addEventListener('change', (e) => {
    sortBy = e.target.value;
    lsSet('orbit.sort', sortBy);
    e.target.blur();
    renderContent();
  });
  $('#search').addEventListener('input', (e) => { query = e.target.value; renderContent(); });

  $('#tree').addEventListener('click', (e) => {
    const row = e.target.closest('.row');
    if (!row) return;
    const p = row.dataset.path;
    if (e.target.closest('.chev') && !e.target.closest('.chev').classList.contains('none')) {
      if (open.has(p)) open.delete(p); else open.add(p);
      renderTree();
      return;
    }
    if (p !== cur) navigate(p);
  });
  $('#content').addEventListener('click', (e) => {
    const f = e.target.closest('.fcard');
    if (f) { navigate(f.dataset.path); return; }
    const v = e.target.closest('.vcard');
    if (v) openPlayer(shownVideos.slice(), Number(v.dataset.i));
  });

  api.onFullscreen((v) => {
    isFs = v;
    document.body.classList.toggle('fs', v);
    updateFsBtn();
  });
  api.onToggleHidden(toggleHidden);
  api.onRefresh(() => { treeCache.clear(); refresh(); });
  window.addEventListener('focus', refresh);

  (async () => {
    ROOT = await api.root();
    cur = ROOT;
    open.add(ROOT);
    isFs = await api.getFullscreen();
    document.body.classList.toggle('fs', isFs);
    updateFsBtn();
    await navigate(ROOT);
  })();
})();
