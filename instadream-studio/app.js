// Instadream Studio — Interactive Film Prop UI Engine
(function () {
  const STORAGE_KEY = 'instadream_studio_state_v8';

  // Deep clone helper
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // Load saved state or automatically migrate from any previous version key (v7..v1)
  function findLatestLegacyRaw() {
    const olderKeys = [
      'instadream_studio_state_v7',
      'instadream_studio_state_v6',
      'instadream_studio_state_v5',
      'instadream_studio_state_v4',
      'instadream_studio_state_v3',
      'instadream_studio_state_v2',
      'instadream_studio_state_v1'
    ];
    let best = null;
    let bestLen = 0;
    for (const k of olderKeys) {
      const raw = localStorage.getItem(k);
      if (raw && raw.length > bestLen) {
        best = { key: k, raw };
        bestLen = raw.length;
      }
    }
    return best;
  }

  function loadInitialState() {
    const base = deepClone(DEFAULT_STATE);
    const restoredFlag = 'instadream_legacy_restored_v8';
    try {
      // One-time automatic recovery from v7..v1 even if v8 was already initialized with defaults
      if (!localStorage.getItem(restoredFlag)) {
        const legacy = findLatestLegacyRaw();
        if (legacy) {
          const saved = JSON.parse(legacy.raw);
          const merged = mergeDeep(base, saved);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
            localStorage.setItem(restoredFlag, legacy.key);
          } catch (e) {}
          return merged;
        }
        try { localStorage.setItem(restoredFlag, 'none'); } catch (e) {}
      }

      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return mergeDeep(base, JSON.parse(raw));
      }
      const legacy = findLatestLegacyRaw();
      if (legacy) {
        const merged = mergeDeep(base, JSON.parse(legacy.raw));
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(merged)); } catch (e) {}
        return merged;
      }
      return base;
    } catch (e) {
      return base;
    }
  }

  function mergeDeep(target, source) {
    if (!source || typeof source !== 'object') return target;
    for (const key of Object.keys(source)) {
      if (Array.isArray(source[key])) {
        target[key] = source[key];
      } else if (source[key] && typeof source[key] === 'object' && target[key] && typeof target[key] === 'object') {
        mergeDeep(target[key], source[key]);
      } else if (source[key] !== undefined) {
        target[key] = source[key];
      }
    }
    return target;
  }

  let state = loadInitialState();
  let isHydrated = false;

  // Animation runtime state (not persisted)
  const anim = {
    inspectorMode: 'screen', // 'screen' | 'sequence'
    uploadPlaying: false,
    uploadRafId: null,
    uploadLastTs: 0,
    liveCommentPlaying: false,
    liveCommentVisibleCount: null, // null = show all
    liveCommentTimer: null,
    followerTimer: null,
    seqPlaying: false,
    seqTimers: [],
    seqRafId: null,
    seqSpotlightCommentId: null,
    activeStoryId: null, // null | 'own' | 's1'..
    popupReplayKey: 0,
    cascadeVisibleCount: null, // null = show all
    cascadeTimer: null,
    cascadePlaying: false,
    zoomMode: 'auto',
    recordBg: 'black',
    videoMuted: true
  };

  function openIdb() {
    return new Promise((resolve) => {
      if (!window.indexedDB) { resolve(null); return; }
      try {
        const req = indexedDB.open('instadream_studio_db', 2);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
          if (!db.objectStoreNames.contains('projects')) db.createObjectStore('projects', { keyPath: 'id' });
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    });
  }

  async function idbListProjects() {
    const db = await openIdb();
    if (!db) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction('projects', 'readonly');
        const req = tx.objectStore('projects').getAll();
        req.onsuccess = () => {
          const list = Array.isArray(req.result) ? req.result : [];
          list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
          resolve(list);
        };
        req.onerror = () => resolve([]);
      } catch (e) {
        resolve([]);
      }
    });
  }

  async function idbSaveProjectRecord(proj) {
    const db = await openIdb();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction('projects', 'readwrite');
        tx.objectStore('projects').put(proj);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });
  }

  async function idbDeleteProjectRecord(id) {
    const db = await openIdb();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction('projects', 'readwrite');
        tx.objectStore('projects').delete(id);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });
  }

  async function idbSave(val) {
    const db = await openIdb();
    if (!db) return;
    try {
      const tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(val, 'current');
    } catch (e) {}
  }

  async function idbLoad() {
    const db = await openIdb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction('kv', 'readonly');
        const req = tx.objectStore('kv').get('current');
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    });
  }

  function getCleanStateSnapshot() {
    const clone = deepClone(state);
    clone._savedAt = Date.now();
    if (clone.beranda.uploadCustomMediaUrl?.startsWith('blob:')) clone.beranda.uploadCustomMediaUrl = '';
    if (clone.beranda.feedCustomMediaUrl?.startsWith('blob:')) clone.beranda.feedCustomMediaUrl = '';
    if (clone.beranda.ownStory?.mediaUrl?.startsWith('blob:')) clone.beranda.ownStory.mediaUrl = '';
    if (Array.isArray(clone.beranda.stories)) {
      clone.beranda.stories.forEach((s) => {
        if (s.storyMediaUrl?.startsWith('blob:')) s.storyMediaUrl = '';
      });
    }
    if (clone.reels.customMediaUrl?.startsWith('blob:')) clone.reels.customMediaUrl = '';
    if (clone.seminarPost.customMediaUrl?.startsWith('blob:')) clone.seminarPost.customMediaUrl = '';
    return clone;
  }

  async function saveCurrentToProject(projectId = null, projectName = null) {
    const id = projectId || state._activeProjectId || ('proj_' + Date.now());
    const name = (projectName || state._activeProjectName || `Projek @${state.profile.username}`).trim();
    state._activeProjectId = id;
    state._activeProjectName = name;
    const snap = getCleanStateSnapshot();
    await idbSaveProjectRecord({
      id,
      name,
      updatedAt: Date.now(),
      data: snap
    });
    saveState();
    // Also mirror to separate repo file project-save.json when running on localhost server
    try {
      await fetch('/api/save-project-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(snap)
      });
    } catch (e) {}
    showToast(`Projek "${name}" tersimpan di aplikasi & project-save.json!`);
    if (anim.inspectorMode === 'projects') renderInspector();
  }

  let repoSyncTimer = null;
  function syncRepoFileDebounced(snapshot) {
    if (location.hostname !== '127.0.0.1' && location.hostname !== 'localhost') return;
    try { localStorage.removeItem('instadream_repo_cleared'); } catch (e) {}
    clearTimeout(repoSyncTimer);
    repoSyncTimer = setTimeout(() => {
      fetch('/api/save-project-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(snapshot)
      }).catch(() => {});
    }, 650);
  }

  function saveState() {
    if (!isHydrated) return;
    const clone = getCleanStateSnapshot();

    // Always persist full state (including large photos) to IndexedDB
    idbSave(clone);

    // Best-effort mirror to localStorage
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clone));
    } catch (e) {
      // If localStorage 5MB quota is exceeded, IndexedDB still holds the full state safely
    }

    // Automatically sync to separate repo file project-save.json on localhost
    syncRepoFileDebounced(clone);
  }

  function readMediaFilePersistently(file, onDone) {
    const isVid = file.type.startsWith('video/');
    if (isVid) {
      onDone(URL.createObjectURL(file), true);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      // Compress large photos (>350KB) to crisp max-1280px JPEG so they fit in both localStorage & IndexedDB
      if (typeof dataUrl === 'string' && dataUrl.length > 350000) {
        const img = new Image();
        img.onload = () => {
          const maxSide = 1280;
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxSide || h > maxSide) {
            const r = Math.min(maxSide / w, maxSide / h);
            w = Math.round(w * r);
            h = Math.round(h * r);
          }
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          try {
            onDone(c.toDataURL('image/jpeg', 0.88), false);
          } catch (e) {
            onDone(dataUrl, false);
          }
        };
        img.onerror = () => onDone(dataUrl, false);
        img.src = dataUrl;
      } else {
        onDone(dataUrl, false);
      }
    };
    reader.readAsDataURL(file);
  }

  // Real Indonesian & Southeast Asian women/mother portraits (real photography, non-AI)
  const MOM_PORTRAIT_POOLS = {
    hijab_kasual: [
      'https://images.pexels.com/photos/8680897/pexels-photo-8680897.jpeg?auto=compress&cs=tinysrgb&w=240&h=240&fit=crop',
      'https://images.pexels.com/photos/36063721/pexels-photo-36063721/free-photo-of-portrait-of-a-smiling-woman-in-city-park.jpeg?auto=compress&cs=tinysrgb&w=240&h=240&fit=crop',
      'https://images.pexels.com/photos/6812228/pexels-photo-6812228.jpeg?auto=compress&cs=tinysrgb&w=240&h=240&fit=crop'
    ],
    hijab_formal: [
      'https://images.pexels.com/photos/29472304/pexels-photo-29472304.jpeg?auto=compress&cs=tinysrgb&w=240&h=240&fit=crop',
      'https://images.pexels.com/photos/29961623/pexels-photo-29961623.jpeg?auto=compress&cs=tinysrgb&w=240&h=240&fit=crop',
      'https://images.pexels.com/photos/17877413/pexels-photo-17877413/free-photo-of-woman-sitting-in-traditional-clothing.jpeg?auto=compress&cs=tinysrgb&w=240&h=240&fit=crop',
      'https://images.pexels.com/photos/6812228/pexels-photo-6812228.jpeg?auto=compress&cs=tinysrgb&w=240&h=240&fit=crop'
    ],
    nonhijab_kasual: [
      'https://images.pexels.com/photos/19999456/pexels-photo-19999456/free-photo-of-portrait-of-a-brunette-wearing-a-white-sweater.jpeg?auto=compress&cs=tinysrgb&w=240&h=240&fit=crop',
      'https://images.pexels.com/photos/16024490/pexels-photo-16024490/free-photo-of-woman-in-hat-by-counter.jpeg?auto=compress&cs=tinysrgb&w=240&h=240&fit=crop',
      'https://images.pexels.com/photos/9841353/pexels-photo-9841353.jpeg?auto=compress&cs=tinysrgb&w=240&h=240&fit=crop'
    ],
    nonhijab_formal: [
      'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=240&h=240&fit=crop',
      'https://images.pexels.com/photos/7640730/pexels-photo-7640730.jpeg?auto=compress&cs=tinysrgb&w=240&h=240&fit=crop',
      'https://images.pexels.com/photos/5668858/pexels-photo-5668858.jpeg?auto=compress&cs=tinysrgb&w=240&h=240&fit=crop'
    ]
  };
  const ALL_MOM_PORTRAITS = [
    ...MOM_PORTRAIT_POOLS.hijab_kasual,
    ...MOM_PORTRAIT_POOLS.hijab_formal,
    ...MOM_PORTRAIT_POOLS.nonhijab_kasual,
    ...MOM_PORTRAIT_POOLS.nonhijab_formal
  ];
  const momPoolCursors = { campur: 0, hijab_kasual: 0, hijab_formal: 0, nonhijab_kasual: 0, nonhijab_formal: 0 };

  function pickMomPortraitByStyle(style = 'campur') {
    const pool = MOM_PORTRAIT_POOLS[style] || ALL_MOM_PORTRAITS;
    const idx = momPoolCursors[style] || 0;
    momPoolCursors[style] = (idx + 1) % pool.length;
    return pool[idx % pool.length];
  }

  function renderMomStyleOptions(selected = 'campur') {
    return `
      <option value="campur" ${selected === 'campur' ? 'selected' : ''}>🌏 Campur (Indo/Asia)</option>
      <option value="hijab_kasual" ${selected === 'hijab_kasual' ? 'selected' : ''}>🧕 Hijab · Santai</option>
      <option value="hijab_formal" ${selected === 'hijab_formal' ? 'selected' : ''}>🧕 Hijab · Formal</option>
      <option value="nonhijab_kasual" ${selected === 'nonhijab_kasual' ? 'selected' : ''}>👩 Non-Hijab · Santai</option>
      <option value="nonhijab_formal" ${selected === 'nonhijab_formal' ? 'selected' : ''}>👩‍💼 Non-Hijab · Formal</option>
    `;
  }

  // Toast helper
  let toastTimeout = null;
  function showToast(msg) {
    const el = document.getElementById('studioToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // Format caption hashtags nicely
  function formatCaption(text) {
    const safe = escapeHtml(text || '');
    return safe.replace(/(#[\w\u00C0-\u024F]+)/g, '<span class="hashtag">$1</span>');
  }

  // VFX Tracking Markers HTML
  function trackingMarkersHtml() {
    if (!state.trackingMarkers) return '';
    return `
      <div class="vfx-markers">
        <span class="vfx-mark tl"></span>
        <span class="vfx-mark tr"></span>
        <span class="vfx-mark bl"></span>
        <span class="vfx-mark br"></span>
        <span class="vfx-mark cc"></span>
      </div>
    `;
  }

  // Generic media box renderer (supports greenscreen, bluescreen, custom image/video, or fallback HTML)
  function renderMediaBox({ mode, customUrl, customType, fallbackHtml = '', showMarkers = true }) {
    if (mode === 'greenscreen') {
      return `<div class="media-box mode-greenscreen">${showMarkers ? trackingMarkersHtml() : ''}</div>`;
    }
    if (mode === 'bluescreen') {
      return `<div class="media-box mode-bluescreen">${showMarkers ? trackingMarkersHtml() : ''}</div>`;
    }
    if (mode === 'custom' && customUrl) {
      if (customType === 'video') {
        return `
          <div class="media-box">
            <video src="${customUrl}" autoplay loop ${anim.videoMuted ? 'muted' : ''} playsinline></video>
          </div>
        `;
      }
      return `<div class="media-box"><img src="${customUrl}" alt="Custom media" /></div>`;
    }
    return `<div class="media-box">${fallbackHtml}</div>`;
  }

  // =========================================================================
  // PHONE SHARED COMPONENTS
  // =========================================================================

  function renderStatusBar(overlay = false) {
    if (!state.showStatusBar) return '';
    return `
      <div class="ig-status-bar ${overlay ? 'overlay-status' : ''}">
        <span>${escapeHtml(state.statusTime)}</span>
        <div class="status-icons">
          ${IG_ICONS.signal}
          ${IG_ICONS.wifi}
          <div class="battery-icon"><div class="battery-fill"></div></div>
        </div>
      </div>
    `;
  }

  function renderBottomNav(activeKey) {
    const b = state.beranda;
    const shapeCls = (b.notifShape || 'circle') === 'circle' ? 'shape-circle' : '';
    let dmBadgeHtml = '';
    if (b.dmBadgeMode === 'pill' && b.dmBadgeText) {
      dmBadgeHtml = `<span class="notif-pill-badge ${shapeCls}">${escapeHtml(b.dmBadgeText)}</span>`;
    } else if (b.dmBadgeMode === 'dot') {
      dmBadgeHtml = `<span class="red-dot"></span>`;
    }

    return `
      <div class="ig-bottom-nav">
        <div class="ig-nav-item ${activeKey === 'beranda' ? 'active' : ''}" data-nav-go="beranda" title="Beranda">
          ${activeKey === 'beranda' ? IG_ICONS.homeFilled : IG_ICONS.homeOutline}
        </div>
        <div class="ig-nav-item ${activeKey === 'reels' ? 'active' : ''}" data-nav-go="reels" title="Reels">
          ${activeKey === 'reels' ? IG_ICONS.reelsFilled : IG_ICONS.reelsOutline}
        </div>
        <div class="ig-nav-item" data-nav-go="komentar" title="Komentar / Pesan DM">
          <div class="ig-nav-icon-wrap">
            ${IG_ICONS.paperPlane}
            ${dmBadgeHtml}
          </div>
        </div>
        <div class="ig-nav-item" data-nav-go="post" title="Postingan Seminar">
          ${IG_ICONS.search}
        </div>
        <div class="ig-nav-item ${activeKey === 'profil' ? 'active' : ''}" data-nav-go="profil" title="Profil @aninditasafitri">
          <div class="ig-nav-avatar-wrap">
            <img class="ig-nav-avatar" src="${state.profile.avatarUrl}" alt="Profile" />
            <span class="ig-nav-avatar-dot"></span>
          </div>
        </div>
      </div>
      <div class="ig-home-indicator"><span></span></div>
    `;
  }

  // =========================================================================
  // SCREEN 1: BERANDA & UPLOAD PROGRESS BAR (0–100% BLUE BAR)
  // =========================================================================

  function renderBerandaScreen() {
    const b = state.beranda;
    const p = state.profile;
    const pct = Math.max(0, Math.min(100, Math.round(b.uploadProgress)));
    const isDone = pct >= 100;

    const uploadThumbHtml = renderMediaBox({
      mode: b.uploadMediaMode === 'placeholder' ? 'placeholder' : b.uploadMediaMode,
      customUrl: b.uploadCustomMediaUrl,
      customType: b.uploadCustomMediaType,
      showMarkers: false,
      fallbackHtml: `<img src="${state.gridItems[0].thumbUrl}" alt="Uploading" />`
    });

    const feedUsername = b.feedPostIsAnindita ? p.username : b.feedUsername;
    const feedAvatar = b.feedPostIsAnindita ? p.avatarUrl : makeAvatarDataUri('AS', '#5A7D6C', '#2B4237');

    const feedMediaHtml = renderMediaBox({
      mode: b.feedMediaMode,
      customUrl: b.feedCustomMediaUrl,
      customType: b.feedCustomMediaType,
      showMarkers: true,
      fallbackHtml: `<img src="${state.gridItems[0].thumbUrl}" alt="Preview postingan" />`
    });

    const ringMode = b.aninditaStoryRing || (b.ownStory?.hasStory ? 'ring' : 'none');
    const hasAninditaRing = ringMode === 'ring';
    const ownStoryRingClass = hasAninditaRing ? 'unseen' : 'own';
    const storiesHtml = `
      <div class="story-item" style="cursor:pointer;">
        <div class="story-ring ${ownStoryRingClass}" ${b.ownStory?.hasStory ? 'data-open-story="own"' : 'data-upload-story="true"'}>
          <div class="story-avatar-inner"><img src="${p.avatarUrl}" alt="Cerita Anda" /></div>
          <span class="story-plus-badge" data-upload-story="true" title="Upload Story">+</span>
        </div>
        <span class="story-label">Cerita Anda</span>
      </div>
      ${b.stories.map((s) => `
        <div class="story-item" data-open-story="${s.id}" style="cursor:pointer;" title="Klik untuk buka Story @${escapeHtml(s.username)}">
          <div class="story-ring ${s.unseen ? 'unseen' : 'seen'}">
            <div class="story-avatar-inner"><img src="${s.avatar}" alt="${escapeHtml(s.username)}" /></div>
          </div>
          <span class="story-label">${escapeHtml(s.username)}</span>
        </div>
      `).join('')}
    `;

    function renderUploadCardHtml(extraStyle = '') {
      const pctLocal = Math.max(0, Math.min(100, Math.round(b.uploadProgress)));
      const doneLocal = pctLocal >= 100;
      const titleText = doneLocal
        ? (b.uploadDoneText || 'Postingan Berhasil Diunggah')
        : (b.uploadTitleText || 'Mengunggah Postingan');
      const themeMode = b.uploadCardTheme || 'blend';
      const doneStyleCls = (b.uploadDoneStyle || 'celebration') === 'classic' ? 'done-classic' : '';
      const customBg = themeMode === 'custom' ? `background:${b.uploadCardCustomBg || '#121316'}; border-color:rgba(255,255,255,0.14);` : '';
      const styleAttr = (customBg + extraStyle) ? `style="${customBg}${extraStyle}"` : '';

      return `
        <div class="ig-upload-bar theme-${themeMode} ${doneLocal ? `is-done ${doneStyleCls}` : ''}" id="igUploadBar" ${styleAttr}>
          <div class="upload-thumb">${uploadThumbHtml}</div>
          <div class="upload-info">
            <div class="upload-header-row">
              <span class="upload-title-pill" id="igUploadTitlePill">
                ${doneLocal ? ((b.uploadDoneStyle || 'celebration') === 'classic' ? IG_ICONS.uploadArrow : IG_ICONS.uploadDoneCheck) : IG_ICONS.uploadArrow}
                <span>${escapeHtml(titleText)}</span>
              </span>
              ${b.showPercentage ? `<div class="upload-pct-badge" id="igUploadPct">${doneLocal && (b.uploadDoneStyle || 'celebration') !== 'classic' ? '✓ 100%' : `${pctLocal}%`}</div>` : ''}
            </div>
            <div class="upload-track">
              <div class="upload-fill" id="igUploadFill" style="width:${pctLocal}%"></div>
            </div>
          </div>
        </div>
      `;
    }

    const uploadBarHtml = b.showUploadBar ? renderUploadCardHtml() : '';

    const ratioClass = b.feedAspectRatio === '16/9'
      ? 'ratio-16-9'
      : b.feedAspectRatio === '1.85/1'
        ? 'ratio-185-1'
        : b.feedAspectRatio === '1/1'
          ? 'ratio-1-1'
          : '';

    const shapeCls = (b.notifShape || 'circle') === 'circle' ? 'shape-circle' : '';
    const notifHtml = b.showNotifBadge && b.notifBadgeText
      ? `<span class="notif-pill-badge ${shapeCls}">${escapeHtml(b.notifBadgeText)}</span>`
      : `<span class="red-dot"></span>`;

    const actionsOrPendingHtml = b.feedUploadingPreview
      ? `<div class="feed-preview-pending-bar">
           <span>⏳ Preview · Postingan sedang diupload</span>
           <span class="feed-preview-pending-sub">Belum ada suka &amp; komentar</span>
         </div>`
      : `<div class="ig-post-actions">
           <div class="ig-post-actions-left">
             <span class="action-icon-wrap">${IG_ICONS.heartOutline} <span>${escapeHtml(b.feedLikes)}</span></span>
             <span class="action-icon-wrap" data-nav-go="komentar">${IG_ICONS.comment} <span>${escapeHtml(b.feedCommentsCount)}</span></span>
             <span class="action-icon-wrap">${IG_ICONS.paperPlane}</span>
           </div>
           <span class="action-icon-wrap">${IG_ICONS.bookmark}</span>
         </div>`;

    return `
      ${renderStatusBar(false)}
      <div class="ig-viewport">
        <div class="ig-topbar">
          <div class="ig-icon-btn" data-upload-story="true" title="Upload Story">${IG_ICONS.plus}</div>
          <svg viewBox="0 0 210 42" class="instadream-wordmark" aria-label="${escapeHtml(state.appName || 'Instadream')}">
            <text x="105" y="31" text-anchor="middle" class="wordmark-text">${escapeHtml(state.appName || 'Instadream')}</text>
          </svg>
          <div class="ig-icon-btn">
            ${IG_ICONS.heartOutline}
            ${notifHtml}
          </div>
        </div>

        <div class="ig-scroll-body" id="igBerandaScroll">
          <div class="ig-stories-row">${storiesHtml}</div>
          ${uploadBarHtml}

          <article class="ig-feed-post">
            <div class="ig-post-header">
              <div class="ig-post-user">
                <div class="post-avatar-ring ${b.feedPostIsAnindita && !hasAninditaRing ? 'no-ring' : ''}"><img src="${feedAvatar}" alt="${escapeHtml(feedUsername)}" /></div>
                <div class="post-user-meta">
                  <div class="post-username-line">
                    <span>${escapeHtml(feedUsername)}</span>
                    ${b.feedPostIsAnindita && p.verified ? IG_ICONS.verified : ''}
                  </div>
                  ${b.feedAudioText ? `<div class="post-subline">${IG_ICONS.musicNote} <span>${escapeHtml(b.feedAudioText)}</span></div>` : ''}
                </div>
              </div>
              <div class="ig-icon-btn" style="width:26px; height:26px;">${IG_ICONS.twoLinesMenu}</div>
            </div>

            <div class="ig-post-media ${ratioClass} ${b.feedDimWhileUploading && !isDone ? 'dim-uploading' : ''}">
              ${feedMediaHtml}
            </div>

            ${actionsOrPendingHtml}

            <div class="ig-post-body">
              <div class="ig-caption-text">
                <span class="cap-user">${escapeHtml(feedUsername)}</span>${formatCaption(b.feedCaption)}
              </div>
              <div class="ig-time-ago">${escapeHtml(b.feedTimeAgo)}</div>
            </div>
          </article>
        </div>

        ${renderBottomNav('beranda')}
        ${renderStoryViewerOverlay()}
      </div>
    `;
  }

  function renderStoryViewerOverlay() {
    if (!anim.activeStoryId) return '';
    const b = state.beranda;
    const p = state.profile;
    const allStories = [
      ...(b.ownStory?.hasStory ? [{
        id: 'own',
        username: p.username,
        avatar: p.avatarUrl,
        storyTime: b.ownStory.timeAgo || 'Baru saja',
        storyMediaMode: b.ownStory.mediaUrl ? 'custom' : 'card',
        storyMediaUrl: b.ownStory.mediaUrl,
        storyMediaType: b.ownStory.mediaType,
        storyText: b.ownStory.caption || 'Cerita Anda'
      }] : []),
      ...b.stories
    ];

    const curIdx = allStories.findIndex((x) => x.id === anim.activeStoryId);
    if (curIdx < 0) return '';
    const cur = allStories[curIdx];

    let mediaHtml = '';
    if (cur.storyMediaMode === 'greenscreen') {
      mediaHtml = `<div class="media-box mode-greenscreen"></div>`;
    } else if (cur.storyMediaMode === 'bluescreen') {
      mediaHtml = `<div class="media-box mode-bluescreen"></div>`;
    } else if (cur.storyMediaMode === 'custom' && cur.storyMediaUrl) {
      mediaHtml = cur.storyMediaType === 'video'
        ? `<div class="media-box"><video src="${cur.storyMediaUrl}" autoplay loop muted playsinline></video></div>`
        : `<div class="media-box"><img src="${cur.storyMediaUrl}" alt="${escapeHtml(cur.username)}" /></div>`;
    } else {
      mediaHtml = `
        <div class="story-viewer-card-bg">
          <div class="story-viewer-card-quote">${escapeHtml(cur.storyText || 'Semangat hari ini! 🤍')}</div>
          <div class="story-viewer-card-handle">@${escapeHtml(cur.username)}</div>
        </div>
      `;
    }

    return `
      <div class="story-viewer-overlay">
        <div class="story-viewer-media">${mediaHtml}</div>
        <div class="story-viewer-top">
          <div class="story-progress-bars">
            ${allStories.map((_, idx) => `
              <div class="story-prog-seg ${idx < curIdx ? 'done' : idx === curIdx ? 'active' : ''}"><span></span></div>
            `).join('')}
          </div>
          <div class="story-viewer-header">
            <div class="story-viewer-user">
              <img src="${cur.avatar}" alt="${escapeHtml(cur.username)}" />
              <span class="story-viewer-name">${escapeHtml(cur.username)}</span>
              <span class="story-viewer-time">${escapeHtml(cur.storyTime || '2j')}</span>
            </div>
            <button class="story-viewer-close" id="btnCloseStoryViewer" title="Tutup Story">✕</button>
          </div>
        </div>
        <div class="story-tap-zones">
          <div class="story-tap-left" id="btnStoryPrev"></div>
          <div class="story-tap-right" id="btnStoryNext"></div>
        </div>
        <div class="story-viewer-bottom">
          <div class="story-reply-pill">Kirim pesan...</div>
          ${IG_ICONS.heartOutline}
          ${IG_ICONS.paperPlane}
        </div>
      </div>
    `;
  }

  // =========================================================================
  // SCREEN 2: PROFIL @aninditasafitri
  // =========================================================================

  function renderProfileGridTile1() {
    const sp = state.seminarPost;
    let inner = '';
    if (sp.mediaMode === 'greenscreen') {
      inner = `<div class="media-box mode-greenscreen"></div>`;
    } else if (sp.mediaMode === 'bluescreen') {
      inner = `<div class="media-box mode-bluescreen"></div>`;
    } else if (sp.mediaMode === 'custom' && sp.customMediaUrl) {
      inner = `<img src="${sp.customMediaUrl}" alt="Poster Seminar" />`;
    } else {
      inner = buildSeminarPosterHtml(sp, state.profile.avatarUrl);
    }
    return `
      <div class="grid-tile" data-nav-go="post" title="Klik untuk lihat 1 Postingan Poster Seminar">
        ${inner}
        ${state.profile.tile1Pinned ? `<div class="grid-tile-badge-tr">${IG_ICONS.pinBadge}</div>` : ''}
      </div>
    `;
  }

  function renderProfilScreen() {
    const p = state.profile;
    const isReelsTab = p.activeTab === 'reels';

    const topLeft = p.isOwnProfile
      ? `<div class="ig-icon-btn">${IG_ICONS.plus}</div>`
      : `<div class="ig-icon-btn" data-nav-go="beranda">${IG_ICONS.backArrow}</div>`;

    const topRight = p.isOwnProfile
      ? `<div class="profile-top-right">
           <div class="ig-icon-btn" style="width:26px;">${IG_ICONS.threadsSwirl}</div>
           <div class="ig-icon-btn" style="width:26px;">${IG_ICONS.hamburger}</div>
         </div>`
      : `<div class="profile-top-right">
           <div class="ig-icon-btn" style="width:26px;">${IG_ICONS.moreHorizontal}</div>
         </div>`;

    const actionButtons = p.isOwnProfile
      ? `<button class="ig-prof-btn">Edit profil</button>
         <button class="ig-prof-btn">Bagikan profil</button>
         <button class="ig-prof-btn icon-only">${IG_ICONS.addPerson}</button>`
      : `<button class="ig-prof-btn follow-primary">Ikuti</button>
         <button class="ig-prof-btn">Pesan</button>
         <button class="ig-prof-btn">Email</button>
         <button class="ig-prof-btn icon-only">${IG_ICONS.addPerson}</button>`;

    const highlightsHtml = p.showHighlights === false ? '' : `
      <div class="profile-highlights">
        ${p.isOwnProfile ? `
          <div class="hl-item">
            <div class="hl-circle new-hl">+</div>
            <span class="hl-label">Baru</span>
          </div>
        ` : ''}
        ${p.highlights.map((h) => `
          <div class="hl-item">
            <div class="hl-circle">
              <div class="hl-inner" style="background:linear-gradient(135deg, ${h.color1}, ${h.color2});">
                ${h.imageUrl ? `<img src="${h.imageUrl}" alt="${escapeHtml(h.label)}" />` : h.icon}
              </div>
            </div>
            <span class="hl-label">${escapeHtml(h.label)}</span>
          </div>
        `).join('')}
      </div>
    `;

    // Build grid items depending on active profile tab
    let gridHtml = '';
    if (isReelsTab) {
      const reelsItems = state.gridItems.filter((g) => g.type === 'reels');
      const list = p.gridNineFullscreen ? reelsItems.slice(0, 9) : reelsItems;
      gridHtml = list.map((item) => `
        <div class="grid-tile" data-nav-go="reels" title="Klik untuk buka Reels UI">
          ${p.reelsGridGreenscreen
            ? `<div class="media-box mode-greenscreen"></div>`
            : `<img src="${item.customThumbUrl || item.thumbUrl}" alt="${escapeHtml(item.title)}" />`}
          <div class="grid-tile-views">${IG_ICONS.playOutline} <span>${escapeHtml(item.views || '120 RB')}</span></div>
        </div>
      `).join('');
    } else if (p.activeTab === 'grid') {
      const list = p.gridNineFullscreen ? state.gridItems.slice(0, 8) : state.gridItems;
      gridHtml = renderProfileGridTile1() + list.map((item) => `
        <div class="grid-tile" data-nav-go="${item.type === 'reels' ? 'reels' : 'post'}">
          ${item.type === 'reels' && p.reelsGridGreenscreen
            ? `<div class="media-box mode-greenscreen"></div>`
            : `<img src="${item.customThumbUrl || item.thumbUrl}" alt="${escapeHtml(item.title)}" />`}
          <div class="grid-tile-badge-tr">
            ${item.pinned ? IG_ICONS.pinBadge : ''}
            ${item.type === 'reels' ? IG_ICONS.reelsOutline : ''}
            ${item.type === 'carousel' ? IG_ICONS.carouselBadge : ''}
          </div>
          ${item.type === 'reels' && item.views ? `<div class="grid-tile-views">${IG_ICONS.playOutline} <span>${escapeHtml(item.views)}</span></div>` : ''}
        </div>
      `).join('');
    } else {
      gridHtml = state.gridItems.slice(0, 6).map((item) => `
        <div class="grid-tile">
          <img src="${item.customThumbUrl || item.thumbUrl}" alt="${escapeHtml(item.title)}" />
        </div>
      `).join('');
    }

    return `
      ${renderStatusBar(false)}
      <div class="ig-viewport">
        <div class="profile-topbar">
          ${topLeft}
          <div class="profile-username-head">
            <span>${escapeHtml(p.username)}</span>
            ${p.verified ? IG_ICONS.verified : ''}
            ${p.isOwnProfile ? `<span class="chevron" style="display:inline-flex;">${IG_ICONS.chevronDown}</span>` : ''}
          </div>
          ${topRight}
        </div>

        <div class="ig-scroll-body" id="igProfileScroll">
          <div class="profile-header-block">
            <div class="profile-row-top">
              <div class="profile-avatar-col">
                ${p.showNote && p.noteText ? `<div class="profile-note-bubble">${escapeHtml(p.noteText)}</div>` : ''}
                <div class="profile-avatar-img-wrap">
                  <img src="${p.avatarUrl}" alt="${escapeHtml(p.displayName)}" />
                  ${p.isOwnProfile ? `<span class="profile-avatar-plus">+</span>` : ''}
                </div>
              </div>

              <div class="profile-stats-col">
                <div class="profile-display-name">${escapeHtml(p.displayName)}</div>
                <div class="profile-stats-row">
                  <div class="stat-cell">
                    <span class="stat-num">${escapeHtml(p.postsCount)}</span>
                    <span class="stat-label">postingan</span>
                  </div>
                  <div class="stat-cell">
                    <span class="stat-num" id="igProfileFollowerNum">${escapeHtml(p.followersCount)}</span>
                    <span class="stat-label">pengikut</span>
                  </div>
                  <div class="stat-cell">
                    <span class="stat-num">${escapeHtml(p.followingCount)}</span>
                    <span class="stat-label">mengikuti</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="profile-bio-block">
              ${p.showCategory && p.category ? `<div class="profile-category">${escapeHtml(p.category)}</div>` : ''}
              <div class="profile-bio-text">${escapeHtml(p.bio)}</div>
              ${p.showLink && p.linkText ? `<div class="profile-link-row">${IG_ICONS.linkIcon} <span>${escapeHtml(p.linkText)}</span></div>` : ''}
            </div>

            ${p.showProDashboard ? `
              <div class="pro-dashboard-card">
                <div class="pro-dash-title">Dasbor profesional</div>
                <div class="pro-dash-sub">${escapeHtml(p.proDashboardText)}</div>
              </div>
            ` : ''}

            <div class="profile-actions-row">${actionButtons}</div>
          </div>

          <div class="profile-highlights-wrap">${highlightsHtml}</div>

          <div class="profile-tabs">
            <div class="profile-tab-item ${p.activeTab === 'grid' ? 'active' : ''}" data-prof-tab="grid">${IG_ICONS.gridTab}</div>
            <div class="profile-tab-item ${p.activeTab === 'reels' ? 'active' : ''}" data-prof-tab="reels">${IG_ICONS.reelsOutline}</div>
            <div class="profile-tab-item ${p.activeTab === 'repost' ? 'active' : ''}" data-prof-tab="repost">${IG_ICONS.repostTab}</div>
            <div class="profile-tab-item ${p.activeTab === 'tagged' ? 'active' : ''}" data-prof-tab="tagged">${IG_ICONS.taggedTab}</div>
          </div>

          <div class="profile-grid ${isReelsTab ? 'reels-grid' : ''} ${p.gridNineFullscreen ? 'nine-fullscreen' : ''}">
            ${gridHtml}
          </div>
        </div>

        ${renderBottomNav('profil')}
      </div>
    `;
  }

  // =========================================================================
  // SCREEN 3: REELS PLAYER UI (HIGH VIEWS + GREENSCREEN / OWN VIDEO)
  // =========================================================================

  function renderReelsScreen() {
    const r = state.reels;
    const p = state.profile;

    const mediaHtml = renderMediaBox({
      mode: r.mediaMode,
      customUrl: r.customMediaUrl,
      customType: r.customMediaType,
      showMarkers: true,
      fallbackHtml: `<img src="${state.gridItems[0].thumbUrl}" alt="Reels" />`
    });

    return `
      ${renderStatusBar(true)}
      <div class="ig-viewport">
        <div class="reels-stage ${state.cleanKeyOverlay ? 'clean-key' : ''}">
          <div class="reels-media-layer">${mediaHtml}</div>
          <div class="reels-scrim-top"></div>
          <div class="reels-scrim-bottom"></div>

          <div class="reels-top-overlay">
            <div class="reels-top-title">
              <span>Reels</span>
              ${r.showViewsPill ? `
                <span class="reels-views-pill">${IG_ICONS.playSolid} ${escapeHtml(r.viewsCount)} tayangan</span>
              ` : ''}
            </div>
            <div class="ig-icon-btn" style="color:#fff;">${IG_ICONS.camera}</div>
          </div>

          <div class="reels-right-rail">
            <div class="reels-rail-btn" id="btnToggleReelsLike">
              ${r.liked ? IG_ICONS.heartFilled : IG_ICONS.heartOutline}
              <span class="reels-rail-count">${escapeHtml(r.likesCount)}</span>
            </div>
            <div class="reels-rail-btn" data-nav-go="komentar">
              ${IG_ICONS.comment}
              <span class="reels-rail-count">${escapeHtml(r.commentsCount)}</span>
            </div>
            <div class="reels-rail-btn">
              ${IG_ICONS.paperPlane}
              <span class="reels-rail-count">${escapeHtml(r.sharesCount)}</span>
            </div>
            <div class="reels-rail-btn">
              ${IG_ICONS.moreVertical}
            </div>
            <div class="reels-audio-disc">
              <img src="${p.avatarUrl}" alt="Audio" />
            </div>
          </div>

          <div class="reels-bottom-meta">
            <div class="reels-author-row">
              <img class="reels-author-avatar" src="${p.avatarUrl}" alt="${escapeHtml(p.username)}" />
              <span class="reels-author-name">
                ${escapeHtml(p.username)}
                ${p.verified ? IG_ICONS.verified : ''}
              </span>
              ${r.showFollowBtn ? `<span class="reels-follow-pill">Ikuti</span>` : ''}
            </div>
            <div class="reels-caption">${formatCaption(r.caption)}</div>
            <div class="reels-audio-bar">
              ${IG_ICONS.musicNote}
              <span>${escapeHtml(r.audioLabel)}</span>
            </div>
          </div>

          <div class="reels-progress-line"><span></span></div>
        </div>
        ${r.showBottomNav ? renderBottomNav('reels') : '<div class="ig-home-indicator"><span></span></div>'}
      </div>
    `;
  }

  // =========================================================================
  // SCREEN 4: 1 POSTINGAN (POSTER ACARA SEMINAR ONLINE ANINDITA)
  // =========================================================================

  function renderSeminarPostScreen() {
    const sp = state.seminarPost;
    const p = state.profile;

    let mediaHtml = '';
    if (sp.mediaMode === 'greenscreen') {
      mediaHtml = `<div class="media-box mode-greenscreen">${trackingMarkersHtml()}</div>`;
    } else if (sp.mediaMode === 'bluescreen') {
      mediaHtml = `<div class="media-box mode-bluescreen">${trackingMarkersHtml()}</div>`;
    } else if (sp.mediaMode === 'custom' && sp.customMediaUrl) {
      mediaHtml = `<div class="media-box"><img src="${sp.customMediaUrl}" alt="Poster Seminar Online" /></div>`;
    } else {
      mediaHtml = buildSeminarPosterHtml(sp, state.profile.avatarUrl);
    }

    return `
      ${renderStatusBar(false)}
      <div class="ig-viewport">
        <div class="single-post-topbar">
          <div class="ig-icon-btn" data-nav-go="profil">${IG_ICONS.backArrow}</div>
          <div class="single-post-title-col">
            <span class="single-post-title">Postingan</span>
            <span class="single-post-sub">${escapeHtml(p.username)}</span>
          </div>
        </div>

        <div class="ig-scroll-body">
          <article class="ig-feed-post">
            <div class="ig-post-header">
              <div class="ig-post-user">
                <div class="post-avatar-ring"><img src="${p.avatarUrl}" alt="${escapeHtml(p.username)}" /></div>
                <div class="post-user-meta">
                  <div class="post-username-line">
                    <span>${escapeHtml(p.username)}</span>
                    ${p.verified ? IG_ICONS.verified : ''}
                  </div>
                  ${sp.location ? `<div class="post-subline">${escapeHtml(sp.location)}</div>` : ''}
                </div>
              </div>
              <div class="ig-icon-btn" style="width:26px;">${IG_ICONS.moreVertical}</div>
            </div>

            <div class="ig-post-media ${sp.aspectRatio === '1/1' ? 'ratio-1-1' : sp.aspectRatio === '4/3' ? 'ratio-4-3' : ''}">
              ${mediaHtml}
            </div>

            <div class="ig-post-actions">
              <div class="ig-post-actions-left">
                <span class="action-icon-wrap" id="btnTogglePostLike">
                  ${sp.liked ? IG_ICONS.heartFilled : IG_ICONS.heartOutline}
                  <span>${escapeHtml(sp.likesIconText || '1.842')}</span>
                </span>
                <span class="action-icon-wrap" data-nav-go="komentar">
                  ${IG_ICONS.comment}
                  <span>${escapeHtml(sp.commentsTotal || '148')}</span>
                </span>
                <span class="action-icon-wrap">
                  ${IG_ICONS.paperPlane}
                  <span>${escapeHtml(sp.sharesCount || '86')}</span>
                </span>
              </div>
              <span class="action-icon-wrap" id="btnTogglePostSave">${sp.saved ? IG_ICONS.bookmarkFilled : IG_ICONS.bookmark}</span>
            </div>

            <div class="ig-post-body">
              <div class="ig-likes-text">${escapeHtml(sp.likesCount)}</div>
              <div class="ig-caption-text">
                <span class="cap-user">${escapeHtml(p.username)}</span>${formatCaption(sp.caption)}
              </div>
              <div class="ig-view-comments-link" data-nav-go="komentar">
                Lihat semua ${escapeHtml(sp.commentsTotal)} komentar
              </div>
              <div class="ig-time-ago">${escapeHtml(sp.timeAgo)}</div>
            </div>
          </article>
        </div>

        ${renderBottomNav('profil')}
      </div>
    `;
  }

  // =========================================================================
  // SCREEN 5: KOLOM KOMENTAR (EDITABLE BOTTOM SHEET MATCHING SCREENSHOT 4)
  // =========================================================================

  function renderCommentsScreen() {
    const cm = state.comments;
    const p = state.profile;
    const isFull = cm.backdropMode === 'fullscreen';

    let backdropHtml = '';
    if (cm.backdropMode === 'greenscreen') {
      backdropHtml = `<div class="media-box mode-greenscreen"></div>`;
    } else if (cm.backdropMode === 'poster') {
      backdropHtml = state.seminarPost.mediaMode === 'custom' && state.seminarPost.customMediaUrl
        ? `<div class="media-box"><img src="${state.seminarPost.customMediaUrl}" alt="Poster" style="filter:brightness(0.45);" /></div>`
        : `<div style="width:100%; height:100%; filter:brightness(0.45);">${buildSeminarPosterHtml(state.seminarPost, state.profile.avatarUrl)}</div>`;
    } else if (cm.backdropMode === 'reels') {
      backdropHtml = state.reels.mediaMode === 'custom' && state.reels.customMediaUrl
        ? `<div class="media-box"><img src="${state.reels.customMediaUrl}" alt="Reels" style="filter:brightness(0.4);" /></div>`
        : `<div class="media-box" style="background:linear-gradient(160deg,#2c4238,#0d1411);"></div>`;
    } else {
      backdropHtml = `<div class="media-box" style="background:#000;"></div>`;
    }

    const visibleList = anim.liveCommentVisibleCount === null
      ? cm.list
      : cm.list.slice(0, anim.liveCommentVisibleCount);

    let listBodyHtml = '';
    if (cm.emptyState || visibleList.length === 0) {
      listBodyHtml = `
        <div class="comments-empty-state">
          <div class="comments-empty-title">Belum ada komentar</div>
          <div class="comments-empty-sub">Mulai percakapan.</div>
        </div>
      `;
    } else {
      listBodyHtml = `
        <div class="comments-list-area" id="igCommentsScroll">
          ${visibleList.map((c) => `
            <div class="comment-item ${anim.seqSpotlightCommentId === c.id ? 'seq-spotlight' : ''}" data-comment-id="${c.id}">
              <img class="comment-avatar" src="${c.avatar || makeAvatarDataUri(c.username.slice(0, 2).toUpperCase(), '#6D8B74', '#3E5744')}" alt="${escapeHtml(c.username)}" />
              <div class="comment-content">
                <div class="comment-meta-line">
                  <span class="comment-user">${escapeHtml(c.username)}</span>
                  ${c.verified ? IG_ICONS.verified : ''}
                  <span class="comment-time">${escapeHtml(c.time)}</span>
                  ${c.pinned ? `<span class="comment-pin-tag">${IG_ICONS.pinBadge} Disematkan</span>` : ''}
                </div>
                <div class="comment-text">${escapeHtml(c.text)}</div>
                <div class="comment-footer-actions">
                  <span>Balas</span>
                  ${c.likedByCreator ? `
                    <span class="creator-heart-pill">
                      <span class="creator-heart-mini">
                        <img src="${p.avatarUrl}" alt="Creator" />
                        <span>❤️</span>
                      </span>
                      <span>Disukai oleh kreator</span>
                    </span>
                  ` : ''}
                </div>

                ${c.replies && c.replies.length > 0 ? `
                  <div class="comment-replies">
                    ${c.replies.map((rep) => `
                      <div class="reply-item">
                        <img class="reply-avatar" src="${rep.isCreator ? p.avatarUrl : makeAvatarDataUri((rep.username || 'U').slice(0, 2).toUpperCase(), '#7C6E9B', '#4B3F6B')}" alt="${escapeHtml(rep.username)}" />
                        <div class="comment-content">
                          <div class="comment-meta-line">
                            <span class="comment-user">${escapeHtml(rep.isCreator ? p.username : rep.username)}</span>
                            ${rep.isCreator ? `<span class="creator-badge-chip">· Kreator</span>` : ''}
                            <span class="comment-time">${escapeHtml(rep.time)}</span>
                          </div>
                          <div class="comment-text">${escapeHtml(rep.text)}</div>
                          <div class="comment-footer-actions"><span>Balas</span></div>
                        </div>
                        <div class="comment-like-col">
                          ${IG_ICONS.heartOutline}
                          <span>${escapeHtml(rep.likes || '')}</span>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}
              </div>

              <div class="comment-like-col" data-toggle-comment-like="${c.id}">
                ${c.liked ? IG_ICONS.heartFilled : IG_ICONS.heartOutline}
                <span>${escapeHtml(c.likes)}</span>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    const emojis = ['❤️', '🙌', '🔥', '👏', '😢', '😍', '😮', '😂'];

    return `
      ${isFull ? renderStatusBar(false) : renderStatusBar(true)}
      <div class="ig-viewport">
        <div class="comments-screen-wrap">
          <div class="comments-backdrop">${backdropHtml}</div>

          <div class="comments-sheet ${isFull ? 'full-height' : ''}">
            <div class="sheet-handle-row"><span class="sheet-handle"></span></div>
            <div class="sheet-header">
              <span class="sheet-title">${escapeHtml(cm.sheetTitle)}</span>
              <span class="sheet-more-btn">${IG_ICONS.moreVertical}</span>
            </div>

            ${listBodyHtml}

            <div class="comments-bottom-dock">
              <div class="emoji-quick-row">
                ${emojis.map((e) => `<span>${e}</span>`).join('')}
              </div>
              <div class="comment-input-row">
                <img class="comment-input-avatar" src="${p.avatarUrl}" alt="Avatar" />
                <div class="comment-input-pill">
                  <span class="comment-input-placeholder">Berkomentar sebagai ${escapeHtml(cm.replyingAs || p.username)}...</span>
                  <div class="comment-input-icons">
                    ${IG_ICONS.galleryInput}
                    ${IG_ICONS.stickerInput}
                  </div>
                </div>
              </div>
            </div>
            <div class="ig-home-indicator" style="background:transparent;"><span></span></div>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // SCREEN 6: DEDICATED UI UPLOAD (VFX COMPOSITING LAYER)
  // =========================================================================

  function renderUploadVfxScreen() {
    const b = state.beranda;
    const pct = Math.max(0, Math.min(100, Math.round(b.uploadProgress)));
    const isDone = pct >= 100;
    const titleText = isDone
      ? (b.uploadDoneText || 'Postingan Berhasil Diunggah')
      : (b.uploadTitleText || 'Mengunggah Postingan');

    const uploadThumbHtml = renderMediaBox({
      mode: b.uploadMediaMode === 'placeholder' ? 'placeholder' : b.uploadMediaMode,
      customUrl: b.uploadCustomMediaUrl,
      customType: b.uploadCustomMediaType,
      showMarkers: false,
      fallbackHtml: `<img src="${state.gridItems[0].thumbUrl}" alt="Uploading" />`
    });

    const bgColor = b.uploadVfxBg === 'bluescreen'
      ? '#0000ff'
      : b.uploadVfxBg === 'black'
        ? '#000000'
        : '#00ff00';

    const posClass = b.uploadVfxPosition === 'top'
      ? 'pos-top'
      : b.uploadVfxPosition === 'bottom'
        ? 'pos-bottom'
        : 'pos-center';

    const scale = Number(b.uploadVfxScale) || 1.08;
    const themeMode = b.uploadCardTheme || 'blend';
    const doneStyleCls = (b.uploadDoneStyle || 'celebration') === 'classic' ? 'done-classic' : '';
    const customBg = themeMode === 'custom' ? `background:${b.uploadCardCustomBg || '#121316'}; border-color:rgba(255,255,255,0.14);` : '';

    return `
      <div class="ig-viewport" style="background:${bgColor}; position:relative;">
        ${trackingMarkersHtml()}
        <div class="upload-vfx-stage ${posClass}">
          <div class="ig-upload-bar theme-${themeMode} ${isDone ? `is-done ${doneStyleCls}` : ''}" id="igUploadBar" style="${customBg} transform:scale(${scale});">
            <div class="upload-thumb">${uploadThumbHtml}</div>
            <div class="upload-info">
              <div class="upload-header-row">
                <span class="upload-title-pill" id="igUploadTitlePill">
                  ${isDone ? ((b.uploadDoneStyle || 'celebration') === 'classic' ? IG_ICONS.uploadArrow : IG_ICONS.uploadDoneCheck) : IG_ICONS.uploadArrow}
                  <span>${escapeHtml(titleText)}</span>
                </span>
                ${b.showPercentage ? `<div class="upload-pct-badge" id="igUploadPct">${isDone && (b.uploadDoneStyle || 'celebration') !== 'classic' ? '✓ 100%' : `${pct}%`}</div>` : ''}
              </div>
              <div class="upload-track">
                <div class="upload-fill" id="igUploadFill" style="width:${pct}%"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // SCREEN 7: POP-UP SEPARATE ASSETS (VFX MOTION GRAPHICS)
  // =========================================================================

  function buildCascadeItemHtml(c) {
    return `
      <div class="vfx-cascade-item" data-cascade-id="${c.id}">
        <div class="comment-item" style="animation:none;">
          <img class="comment-avatar" src="${c.avatar}" alt="${escapeHtml(c.username)}" style="width:30px; height:30px;" />
          <div class="comment-content">
            <div class="comment-meta-line">
              <span class="comment-user">${escapeHtml(c.username)}</span>
              <span class="comment-time">${escapeHtml(c.time)}</span>
            </div>
            <div class="comment-text" style="font-size:12.5px;">${escapeHtml(c.text)}</div>
          </div>
          <div class="comment-like-col">${IG_ICONS.heartFilled}<span>${escapeHtml(c.likes)}</span></div>
        </div>
      </div>
    `;
  }

  /** Build reusable HTML markup for any Instadream VFX graphic asset */
  function buildVfxGraphicMarkup(assetType, opts = {}) {
    const pv = state.popupVfx;
    const p = state.profile;
    const b = state.beranda;

    if (assetType === 'notif_love') {
      return `
        <div class="vfx-pill-notif">
          <span class="vfx-pill-item">${IG_ICONS.heartFilled.replace('#FF3040', '#FFFFFF')} <span>${escapeHtml(pv.notifLikes)}</span></span>
          <span class="vfx-pill-item">${IG_ICONS.comment} <span>${escapeHtml(pv.notifComments)}</span></span>
          <span class="vfx-pill-item">${IG_ICONS.addPerson} <span>+${escapeHtml(pv.notifFollows)}</span></span>
        </div>
      `;
    }
    if (assetType === 'notif_dm') {
      return `
        <div class="vfx-dm-toast">
          <div class="vfx-dm-icon">${IG_ICONS.paperPlane}</div>
          <div style="min-width:0; flex:1;">
            <div style="font-size:12.5px; font-weight:700;">@${escapeHtml(pv.dmSender)}</div>
            <div style="font-size:11.5px; color:#cbd5e1; margin-top:2px; line-height:1.3;">${escapeHtml(pv.dmText)}</div>
          </div>
        </div>
      `;
    }
    if (assetType === 'views_badge') {
      return `
        <div class="reels-views-pill" style="padding:10px 18px; font-size:16px; background:rgba(16,18,22,0.88); border-width:1.5px; box-shadow:0 10px 28px rgba(0,0,0,0.45);">
          ${IG_ICONS.playSolid} <span>${escapeHtml(state.reels.viewsCount)} tayangan</span>
        </div>
      `;
    }
    if (assetType === 'comment_card') {
      const targetId = opts.commentId || pv.commentId;
      const c = state.comments.list.find((x) => x.id === targetId) || state.comments.list[0];
      return c ? `
        <div class="vfx-floating-card">
          <div class="comment-item" style="animation:none;">
            <img class="comment-avatar" src="${c.avatar}" alt="${escapeHtml(c.username)}" />
            <div class="comment-content">
              <div class="comment-meta-line">
                <span class="comment-user">${escapeHtml(c.username)}</span>
                <span class="comment-time">${escapeHtml(c.time)}</span>
              </div>
              <div class="comment-text">${escapeHtml(c.text)}</div>
              <div class="comment-footer-actions">
                <span class="creator-heart-pill">
                  <span class="creator-heart-mini"><img src="${p.avatarUrl}" alt="Creator" /><span>❤️</span></span>
                  <span>Disukai oleh kreator</span>
                </span>
              </div>
            </div>
            <div class="comment-like-col">${IG_ICONS.heartFilled}<span>${escapeHtml(c.likes)}</span></div>
          </div>
        </div>
      ` : '';
    }
    if (assetType === 'comment_cascade' || assetType === 'comment_cascade_down') {
      const total = state.comments.list.length;
      const count = opts.forStudio ? Math.min(3, total) : (anim.cascadeVisibleCount === null ? total : anim.cascadeVisibleCount);
      const sliced = state.comments.list.slice(0, count);
      const items = assetType === 'comment_cascade_down' ? sliced : sliced.slice().reverse();
      return `
        <div class="vfx-cascade-list" ${opts.forStudio ? '' : 'id="vfxCascadeList"'}>
          ${items.map((c) => buildCascadeItemHtml(c)).join('')}
        </div>
      `;
    }
    if (assetType === 'follower_card') {
      return `
        <div class="vfx-follower-pill">
          <img src="${p.avatarUrl}" alt="${escapeHtml(p.username)}" style="width:38px; height:38px; border-radius:50%; object-fit:cover; border:2px solid #0095f6;" />
          <div>
            <div style="font-size:15px; font-weight:800;">${escapeHtml(pv.followerLabel)}</div>
            <div style="font-size:11.5px; color:#38bdf8; font-weight:600;">@${escapeHtml(p.username)} · ↑ Naik</div>
          </div>
        </div>
      `;
    }
    if (assetType === 'upload_bar' || assetType === 'upload_bar_wide') {
      const isWide = assetType === 'upload_bar_wide';
      const pct = Math.max(0, Math.min(100, Math.round(b.uploadProgress)));
      const isDone = pct >= 100;
      const titleText = isDone ? (b.uploadDoneText || 'Postingan Berhasil Diunggah') : (b.uploadTitleText || 'Mengunggah Postingan');
      const themeMode = b.uploadCardTheme || 'blend';
      const doneStyleCls = (b.uploadDoneStyle || 'celebration') === 'classic' ? 'done-classic' : '';
      const customBg = themeMode === 'custom' ? `background:${b.uploadCardCustomBg || '#121316'}; border-color:rgba(255,255,255,0.14);` : '';
      const thumbHtml = renderMediaBox({
        mode: b.uploadMediaMode === 'placeholder' ? 'placeholder' : b.uploadMediaMode,
        customUrl: b.uploadCustomMediaUrl,
        customType: b.uploadCustomMediaType,
        showMarkers: false,
        fallbackHtml: `<img src="${state.gridItems[0].thumbUrl}" alt="Uploading" />`
      });
      return `
        <div class="ig-upload-bar theme-${themeMode} ${isWide ? 'is-wide' : ''} ${isDone ? `is-done ${doneStyleCls}` : ''}" ${opts.forStudio ? '' : 'id="igUploadBar"'} style="${customBg} ${isWide ? 'width:396px;' : 'width:292px;'} margin:0;">
          <div class="upload-thumb">${thumbHtml}</div>
          <div class="upload-info">
            <div class="upload-header-row">
              <span class="upload-title-pill" ${opts.forStudio ? '' : 'id="igUploadTitlePill"'}>${isDone ? ((b.uploadDoneStyle || 'celebration') === 'classic' ? IG_ICONS.uploadArrow : IG_ICONS.uploadDoneCheck) : IG_ICONS.uploadArrow}<span>${escapeHtml(titleText)}</span></span>
              ${b.showPercentage !== false ? `<div class="upload-pct-badge" ${opts.forStudio ? '' : 'id="igUploadPct"'}>${isDone && (b.uploadDoneStyle || 'celebration') !== 'classic' ? '✓ 100%' : `${pct}%`}</div>` : ''}
            </div>
            <div class="upload-track"><div class="upload-fill" ${opts.forStudio ? '' : 'id="igUploadFill"'} style="width:${pct}%"></div></div>
          </div>
        </div>
      `;
    }
    if (assetType === 'profile_popup') {
      return `
        <div class="vfx-profile-popup-card">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
            <div style="display:flex; align-items:center; gap:6px; font-weight:800; font-size:14px;">
              <span>${escapeHtml(p.username)}</span>
              ${p.verified ? IG_ICONS.verified : ''}
            </div>
            <span style="font-size:11px; color:#38bdf8; font-weight:600;">Profil Akun</span>
          </div>
          <div style="display:flex; align-items:center; gap:14px; margin-bottom:10px;">
            <img src="${p.avatarUrl}" alt="${escapeHtml(p.username)}" style="width:62px; height:62px; border-radius:50%; object-fit:cover; border:2px solid #0095f6; flex-shrink:0;" />
            <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:8px; flex:1; text-align:center;">
              <div><div style="font-weight:800; font-size:14px;">${escapeHtml(p.postsCount)}</div><div style="font-size:10px; color:#a8a8a8;">postingan</div></div>
              <div><div style="font-weight:800; font-size:14px;">${escapeHtml(p.followersCount)}</div><div style="font-size:10px; color:#a8a8a8;">pengikut</div></div>
              <div><div style="font-weight:800; font-size:14px;">${escapeHtml(p.followingCount)}</div><div style="font-size:10px; color:#a8a8a8;">mengikuti</div></div>
            </div>
          </div>
          <div style="font-weight:700; font-size:12.5px;">${escapeHtml(p.displayName)}</div>
          <div style="font-size:11px; color:#94a3b8; margin-bottom:3px;">${escapeHtml(p.category)}</div>
          <div style="font-size:11.5px; line-height:1.35; color:#e2e8f0; white-space:pre-line;">${escapeHtml(p.bio)}</div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:10px;">
            <div style="background:#0095f6; color:#fff; text-align:center; padding:6px 0; border-radius:8px; font-size:12px; font-weight:700;">Ikuti</div>
            <div style="background:#262626; color:#fff; text-align:center; padding:6px 0; border-radius:8px; font-size:12px; font-weight:700;">Kirim Pesan</div>
          </div>
        </div>
      `;
    }
    if (assetType === 'seminar_post_popup') {
      const sp = state.seminarPost;
      const posterHtml = sp.mediaMode === 'custom' && sp.customMediaUrl
        ? `<img src="${sp.customMediaUrl}" alt="Poster Seminar" style="width:100%; height:100%; object-fit:cover; display:block;" />`
        : buildSeminarPosterHtml(sp, p.avatarUrl);
      return `
        <div class="vfx-post-popup-card">
          <div style="display:flex; align-items:center; gap:8px; padding:8px 10px;">
            <img src="${p.avatarUrl}" alt="${escapeHtml(p.username)}" style="width:28px; height:28px; border-radius:50%; object-fit:cover;" />
            <div style="min-width:0; flex:1;">
              <div style="display:flex; align-items:center; gap:4px; font-size:12px; font-weight:700;">
                <span>${escapeHtml(p.username)}</span>
                ${p.verified ? IG_ICONS.verified : ''}
              </div>
              ${sp.location ? `<div style="font-size:10px; color:#a8a8a8;">${escapeHtml(sp.location)}</div>` : ''}
            </div>
          </div>
          <div style="width:300px; height:375px; overflow:hidden; position:relative; background:#0d0d0d;">
            ${posterHtml}
          </div>
          <div style="display:flex; align-items:center; justify-content:space-between; padding:8px 10px 4px;">
            <div style="display:flex; align-items:center; gap:12px;">
              <span class="action-icon-wrap" style="font-size:12px;">${sp.liked ? IG_ICONS.heartFilled : IG_ICONS.heartOutline}<span>${escapeHtml(sp.likesIconText || '1.842')}</span></span>
              <span class="action-icon-wrap" style="font-size:12px;">${IG_ICONS.comment}<span>${escapeHtml(sp.commentsTotal || '148')}</span></span>
              <span class="action-icon-wrap" style="font-size:12px;">${IG_ICONS.paperPlane}<span>${escapeHtml(sp.sharesCount || '86')}</span></span>
            </div>
            <span class="action-icon-wrap">${sp.saved ? IG_ICONS.bookmarkFilled : IG_ICONS.bookmark}</span>
          </div>
          <div style="padding:2px 10px 10px; font-size:11.5px; line-height:1.35;">
            <span style="font-weight:700; margin-right:5px;">${escapeHtml(p.username)}</span>${escapeHtml((sp.caption || '').split('\n')[0])}
          </div>
        </div>
      `;
    }
    if (assetType === 'comments_sheet_popup') {
      const cm = state.comments;
      return `
        <div class="vfx-comments-popup-sheet">
          <div class="sheet-grabber"></div>
          <div class="sheet-header">
            <span>${escapeHtml(cm.sheetTitle || 'Komentar')}</span>
          </div>
          <div class="comments-list-area" style="max-height:390px;">
            ${cm.list.map((c) => `
              <div class="comment-item" style="animation:none;">
                <img class="comment-avatar" src="${c.avatar}" alt="${escapeHtml(c.username)}" />
                <div class="comment-content">
                  <div class="comment-meta-line">
                    <span class="comment-user">${escapeHtml(c.username)}</span>
                    ${c.verified ? IG_ICONS.verified : ''}
                    <span class="comment-time">${escapeHtml(c.time)}</span>
                  </div>
                  <div class="comment-text">${escapeHtml(c.text)}</div>
                  ${c.likedByCreator ? `
                    <div class="comment-footer-actions">
                      <span class="creator-heart-pill">
                        <span class="creator-heart-mini"><img src="${p.avatarUrl}" alt="Creator" /><span>❤️</span></span>
                        <span>Disukai oleh kreator</span>
                      </span>
                    </div>
                  ` : ''}
                </div>
                <div class="comment-like-col">${IG_ICONS.heartFilled}<span>${escapeHtml(c.likes)}</span></div>
              </div>
            `).join('')}
          </div>
          <div class="comment-input-bar">
            <img src="${p.avatarUrl}" alt="You" style="width:28px; height:28px; border-radius:50%; object-fit:cover;" />
            <div class="comment-input-fake">Tambahkan komentar untuk ${escapeHtml(p.username)}...</div>
          </div>
        </div>
      `;
    }
    if (assetType === 'seminar_poster') {
      return `
        <div class="vfx-layer-poster-card">
          ${buildSeminarPosterHtml(state.seminarPost, p.avatarUrl)}
        </div>
      `;
    }
    return '';
  }

  function renderPopupVfxScreen() {
    const pv = state.popupVfx;
    const isTransparent = pv.bgMode === 'transparent';
    const bgColor = isTransparent
      ? 'transparent'
      : pv.bgMode === 'bluescreen'
        ? '#0000ff'
        : pv.bgMode === 'black'
          ? '#000000'
          : '#00ff00';

    const isCascade = pv.assetType === 'comment_cascade' || pv.assetType === 'comment_cascade_down';
    const posClass = isCascade
      ? 'anchor-left'
      : pv.position === 'top'
        ? 'pos-top'
        : pv.position === 'bottom'
          ? 'pos-bottom'
          : 'pos-center';

    const scale = Number(pv.scale) || 1.25;
    const assetHtml = buildVfxGraphicMarkup(pv.assetType, { forStudio: false });

    return `
      <div class="ig-viewport ${isTransparent ? 'vfx-checkerboard' : ''}" style="background-color:${isTransparent ? 'transparent' : bgColor}; position:relative;">
        ${trackingMarkersHtml()}
        <div class="popup-vfx-stage ${posClass}">
          <div style="transform:scale(${scale}); transform-origin:${isCascade ? 'top left' : 'center center'};">
            <div class="${isCascade ? '' : `popup-anim-wrap anim-${pv.animStyle}`}" data-replay="${anim.popupReplayKey}">
              ${assetHtml}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function stopCommentCascade() {
    anim.cascadePlaying = false;
    clearInterval(anim.cascadeTimer);
    clearTimeout(anim.cascadeOutTimer);
    clearTimeout(anim.cascadeEndTimer);
    anim.cascadeTimer = null;
    anim.cascadeOutTimer = null;
    anim.cascadeEndTimer = null;
  }

  function startCommentCascade() {
    stopCommentCascade();
    if (state.popupVfx.assetType !== 'comment_cascade' && state.popupVfx.assetType !== 'comment_cascade_down') {
      state.popupVfx.assetType = 'comment_cascade_down';
    }
    if (state.activeScreen !== 'popup_vfx') {
      switchScreen('popup_vfx');
    }
    anim.cascadePlaying = true;
    anim.cascadeVisibleCount = 0;
    renderPhone();

    const pv = state.popupVfx;
    const total = state.comments.list.length;
    const isStayTop = pv.assetType === 'comment_cascade_down';
    const totalMs = Math.max(2500, (Number(pv.cascadeTotalSec) || 7.0) * 1000);
    const outDurationMs = 520;
    const appearSpanMs = Math.max(1000, totalMs - 1400);
    const stepMs = Math.max(220, Math.round(appearSpanMs / Math.max(1, total)));
    const startTs = performance.now();

    const triggerOutAndFinish = () => {
      const elapsed = performance.now() - startTs;
      const waitHoldMs = Math.max(250, totalMs - elapsed - outDurationMs);
      anim.cascadeOutTimer = setTimeout(() => {
        const listEl = document.getElementById('vfxCascadeList');
        if (listEl) {
          listEl.classList.add(pv.cascadeOutStyle === 'collapse_point' ? 'is-exiting-point' : 'is-exiting-left');
        }
        anim.cascadeEndTimer = setTimeout(() => {
          stopCommentCascade();
          showToast('Animasi cascade komentar selesai!');
        }, outDurationMs + 40);
      }, waitHoldMs);
    };

    if (total === 0) {
      triggerOutAndFinish();
      return;
    }

    const appendNext = () => {
      if (!anim.cascadePlaying) return;
      if (anim.cascadeVisibleCount < total) {
        const c = state.comments.list[anim.cascadeVisibleCount];
        anim.cascadeVisibleCount += 1;
        const listEl = document.getElementById('vfxCascadeList');
        if (listEl && c) {
          // Insert only the new comment DOM node so previously appeared comments stay completely still!
          listEl.insertAdjacentHTML(isStayTop ? 'beforeend' : 'afterbegin', buildCascadeItemHtml(c));
        }
        if (anim.cascadeVisibleCount >= total) {
          clearInterval(anim.cascadeTimer);
          anim.cascadeTimer = null;
          triggerOutAndFinish();
        }
      }
    };

    appendNext();
    if (anim.cascadeVisibleCount < total) {
      anim.cascadeTimer = setInterval(appendNext, stepMs);
    }
  }

  // =========================================================================
  // SCREEN 8: VFX STUDIO COMPOSITOR & MOTION TRACKER (MATCH-FOOTAGE 3D)
  // =========================================================================

  const vfxRuntime = {
    footageUrl: '',
    footageType: '', // 'video' | 'image'
    currentTime: 0,
    playing: false,
    rafId: null,
    lastTickMs: 0,
    tracking: false,
    trackingStopRequested: false,
    dragState: null
  };

  function getVfxStudioState() {
    if (!state.vfxStudio) {
      state.vfxStudio = deepClone(DEFAULT_STATE.vfxStudio);
    }
    return state.vfxStudio;
  }

  function getVfxCanvasDims() {
    const vs = getVfxStudioState();
    const preset = vs.canvasPreset || '4k_16x9';
    if (preset === '4k_dci_flat') return { w: 999, h: 540, outW: 3996, outH: 2160, label: '4K DCI 1.85:1 (3996×2160)' };
    if (preset === '4k_16x9') return { w: 960, h: 540, outW: 3840, outH: 2160, label: '4K 16:9 (3840×2160)' };
    if (preset === '1080p_16x9') return { w: 960, h: 540, outW: 1920, outH: 1080, label: 'FHD 16:9 (1920×1080)' };
    if (preset === '4k_9x16') return { w: 450, h: 800, outW: 2160, outH: 3840, label: '4K HP 9:16 (2160×3840)' };
    const fw = Math.max(16, Number(vs.footageWidth) || 1920);
    const fh = Math.max(16, Number(vs.footageHeight) || 1080);
    if (fw >= fh) {
      const h = Math.max(240, Math.round(960 * (fh / fw)));
      return { w: 960, h, outW: fw, outH: fh, label: `Footage (${fw}×${fh})` };
    }
    const w = Math.max(240, Math.round(760 * (fw / fh)));
    return { w, h: 760, outW: fw, outH: fh, label: `Footage (${fw}×${fh})` };
  }

  function evalTrackerAt(tracker, t) {
    const kfs = Array.isArray(tracker?.keyframes) ? [...tracker.keyframes].sort((a, b) => a.time - b.time) : [];
    if (!kfs.length) return { x: 50, y: 50 };
    if (t <= kfs[0].time) return { x: kfs[0].x, y: kfs[0].y };
    const last = kfs[kfs.length - 1];
    if (t >= last.time) return { x: last.x, y: last.y };
    for (let i = 0; i < kfs.length - 1; i++) {
      const a = kfs[i];
      const b = kfs[i + 1];
      if (t >= a.time && t <= b.time) {
        const span = Math.max(0.0001, b.time - a.time);
        const u = (t - a.time) / span;
        return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
      }
    }
    return { x: last.x, y: last.y };
  }

  function recordTrackerKeyframe(trackerId, t, xPct, yPct) {
    const vs = getVfxStudioState();
    const tr = vs.trackers.find((x) => x.id === trackerId);
    if (!tr) return;
    const qt = Number(t.toFixed(2));
    const qx = Number(Math.max(0, Math.min(100, xPct)).toFixed(2));
    const qy = Number(Math.max(0, Math.min(100, yPct)).toFixed(2));
    const existing = tr.keyframes.find((k) => Math.abs(k.time - qt) < 0.025);
    if (existing) {
      existing.time = qt;
      existing.x = qx;
      existing.y = qy;
    } else {
      tr.keyframes.push({ time: qt, x: qx, y: qy });
    }
    tr.keyframes.sort((a, b) => a.time - b.time);
  }

  function evalVfxLayerState(layer, t, vs) {
    const startT = Number(layer.startTime) || 0;
    const endT = Number(layer.endTime) || 10;
    const dur = Math.max(0.05, Number(layer.animDuration) || 0.45);
    const tr = layer.trackerId ? vs.trackers.find((x) => x.id === layer.trackerId) : null;
    let dxTrack = 0;
    let dyTrack = 0;
    if (tr) {
      const refPos = evalTrackerAt(tr, Number(layer.anchorTime) || 0);
      const curPos = evalTrackerAt(tr, t);
      dxTrack = curPos.x - refPos.x;
      dyTrack = curPos.y - refPos.y;
    }

    const targetX = (Number(layer.x) || 50) + dxTrack;
    const targetY = (Number(layer.y) || 50) + dyTrack;
    const originX = (Number(layer.originX) ?? 50) + (layer.originFollowsTrack && tr ? dxTrack : 0);
    const originY = (Number(layer.originY) ?? 60) + (layer.originFollowsTrack && tr ? dyTrack : 0);

    if (!layer.visible || t < startT || t > endT) {
      return { shown: false, cx: targetX, cy: targetY, targetX, targetY, originX, originY, popScale: 1, opacity: 0 };
    }

    const elapsed = t - startT;
    const u = Math.max(0, Math.min(1, elapsed / dur));
    const style = layer.animStyle || 'spring';
    let ease = 1;
    let popScale = 1;
    let popAlpha = 1;
    let cx = targetX;
    let cy = targetY;

    if (style === 'instant') {
      ease = 1;
    } else if (style === 'spring') {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      ease = u >= 1 ? 1 : 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
      cx = originX + (targetX - originX) * ease;
      cy = originY + (targetY - originY) * ease;
      popScale = Math.max(0.15, 0.22 + 0.78 * ease);
      popAlpha = Math.min(1, u / 0.2);
    } else if (style === 'slide') {
      ease = 1 - Math.pow(1 - u, 3);
      cx = originX + (targetX - originX) * ease;
      cy = originY + (targetY - originY) * ease;
      popScale = 0.78 + 0.22 * ease;
      popAlpha = Math.min(1, u / 0.25);
    } else {
      // fade_scale
      ease = 1 - Math.pow(1 - u, 3);
      popScale = 0.35 + 0.65 * ease;
      popAlpha = ease;
    }

    const remaining = endT - t;
    const exitFade = remaining < 0.18 ? Math.max(0, remaining / 0.18) : 1;
    const finalOpacity = Math.max(0, Math.min(1, (Number(layer.opacity) ?? 1) * popAlpha * exitFade));

    return { shown: true, cx, cy, targetX, targetY, originX, originY, popScale, opacity: finalOpacity };
  }

  function applyVfxFrameToDom(rootEl, t, isCleanRender = false) {
    const vs = getVfxStudioState();
    const selId = vs.selectedLayerId;

    rootEl.querySelectorAll('.vfx-layer-node').forEach((node) => {
      const id = node.getAttribute('data-layer-id');
      const layer = vs.layers.find((l) => l.id === id);
      if (!layer) return;
      const st = evalVfxLayerState(layer, t, vs);
      if (!st.shown) {
        node.style.display = 'none';
        return;
      }
      node.style.display = '';
      node.style.left = `${st.cx.toFixed(3)}%`;
      node.style.top = `${st.cy.toFixed(3)}%`;
      node.style.opacity = String(st.opacity.toFixed(3));
      const totalScale = (Number(layer.scale) || 1) * st.popScale;
      const persp = Number(layer.perspective) || 750;
      const rx = Number(layer.rotX) || 0;
      const ry = Number(layer.rotY) || 0;
      const rz = Number(layer.rotZ) || 0;
      node.style.transform = `translate(-50%, -50%) perspective(${persp}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${totalScale.toFixed(4)})`;
      node.classList.toggle('is-selected', !isCleanRender && id === selId);

      // Time-driven 0->100% progress animation for upload_bar & upload_bar_wide inside VFX Studio
      if ((layer.assetType === 'upload_bar' || layer.assetType === 'upload_bar_wide') && layer.uploadAutoAnim !== false) {
        const upDur = Math.max(0.5, Number(layer.uploadAnimDur) || Number(state.beranda.uploadDurationSec) || 4.5);
        const startT = Number(layer.startTime) || 0;
        const pct = t <= startT ? 0 : Math.min(100, Math.round(((t - startT) / upDur) * 100));
        const isDone = pct >= 100;
        const isClassic = (state.beranda.uploadDoneStyle || 'celebration') === 'classic';
        const barEl = node.querySelector('.ig-upload-bar');
        const fillEl = node.querySelector('.upload-fill');
        const pctEl = node.querySelector('.upload-pct-badge');
        const titleSpan = node.querySelector('.upload-title-pill span');
        if (barEl) {
          barEl.classList.toggle('is-done', isDone);
          barEl.classList.toggle('done-classic', isDone && isClassic);
        }
        if (fillEl) fillEl.style.width = `${pct}%`;
        if (pctEl) pctEl.textContent = isDone && !isClassic ? '✓ 100%' : `${pct}%`;
        if (titleSpan) {
          titleSpan.textContent = isDone
            ? (state.beranda.uploadDoneText || 'Postingan Berhasil Diunggah')
            : (state.beranda.uploadTitleText || 'Mengunggah Postingan');
        }
      }
    });

    if (isCleanRender) return;

    // Update tracker reticles
    vs.trackers.forEach((tr) => {
      const m = rootEl.querySelector(`.vfx-track-marker[data-tracker-id="${tr.id}"]`);
      if (!m) return;
      const pos = evalTrackerAt(tr, t);
      m.style.left = `${pos.x.toFixed(2)}%`;
      m.style.top = `${pos.y.toFixed(2)}%`;
    });

    // Update selected layer origin marker & trajectory line
    const selLayer = vs.layers.find((l) => l.id === selId) || vs.layers[0];
    const originMarker = rootEl.querySelector('#vfxOriginMarker');
    const originLine = rootEl.querySelector('#vfxOriginTrajectory');
    if (selLayer && originMarker && originLine) {
      const st = evalVfxLayerState({ ...selLayer, visible: true, startTime: -99, endTime: 999 }, t, vs);
      originMarker.style.display = '';
      originMarker.style.left = `${st.originX.toFixed(2)}%`;
      originMarker.style.top = `${st.originY.toFixed(2)}%`;
      originLine.setAttribute('x1', `${st.originX.toFixed(2)}%`);
      originLine.setAttribute('y1', `${st.originY.toFixed(2)}%`);
      originLine.setAttribute('x2', `${st.targetX.toFixed(2)}%`);
      originLine.setAttribute('y2', `${st.targetY.toFixed(2)}%`);
    } else if (originMarker) {
      originMarker.style.display = 'none';
    }
  }

  function updateVfxFrameDOM(t = vfxRuntime.currentTime) {
    const vs = getVfxStudioState();
    const box = document.getElementById('vfxCanvasBox');
    if (box) applyVfxFrameToDom(box, t, false);

    const tcEl = document.getElementById('vfxTimecodeReadout');
    const sliderEl = document.getElementById('vfxTimelineSlider');
    const dur = Math.max(0.5, Number(vs.footageDuration) || 8.0);
    const frame = Math.round(t * 25);
    const maxFrame = Math.round(dur * 25);
    if (tcEl) tcEl.textContent = `${t.toFixed(2)}s · Fr ${frame}/${maxFrame} (25fps)`;
    if (sliderEl && !vfxRuntime.dragState) {
      sliderEl.max = String(dur);
      sliderEl.value = String(Math.min(dur, Math.max(0, t)));
    }
  }

  function stopVfxPlayback() {
    vfxRuntime.playing = false;
    if (vfxRuntime.rafId) {
      cancelAnimationFrame(vfxRuntime.rafId);
      vfxRuntime.rafId = null;
    }
    const vid = document.getElementById('vfxFootageVideo');
    if (vid && !vid.paused) {
      try { vid.pause(); } catch (e) {}
    }
    const playBtn = document.getElementById('btnVfxPlayToggle');
    if (playBtn) playBtn.textContent = '▶ Putar';
  }

  function startVfxPlayback() {
    if (vfxRuntime.playing) return;
    const vs = getVfxStudioState();
    const dur = Math.max(0.5, Number(vs.footageDuration) || 8.0);
    if (vfxRuntime.currentTime >= dur - 0.04) {
      vfxRuntime.currentTime = 0;
    }
    vfxRuntime.playing = true;
    vfxRuntime.lastTickMs = performance.now();
    const playBtn = document.getElementById('btnVfxPlayToggle');
    if (playBtn) playBtn.textContent = '⏸ Jeda';

    const vid = document.getElementById('vfxFootageVideo');
    if (vid && vfxRuntime.footageType === 'video') {
      try {
        vid.currentTime = vfxRuntime.currentTime;
        vid.play();
      } catch (e) {}
    }

    const tick = (now) => {
      if (!vfxRuntime.playing || state.activeScreen !== 'vfx_studio') return;
      const vidEl = document.getElementById('vfxFootageVideo');
      if (vidEl && vfxRuntime.footageType === 'video' && !vidEl.paused) {
        vfxRuntime.currentTime = vidEl.currentTime;
      } else {
        const dt = (now - vfxRuntime.lastTickMs) / 1000;
        vfxRuntime.lastTickMs = now;
        vfxRuntime.currentTime += dt;
      }
      if (vfxRuntime.currentTime >= dur) {
        vfxRuntime.currentTime = 0;
        if (vidEl && vfxRuntime.footageType === 'video') {
          try { vidEl.currentTime = 0; } catch (e) {}
        }
      }
      updateVfxFrameDOM(vfxRuntime.currentTime);
      vfxRuntime.rafId = requestAnimationFrame(tick);
    };
    vfxRuntime.rafId = requestAnimationFrame(tick);
  }

  function seekVfxTime(t) {
    const vs = getVfxStudioState();
    const dur = Math.max(0.5, Number(vs.footageDuration) || 8.0);
    const clamped = Math.max(0, Math.min(dur, Number(t) || 0));
    vfxRuntime.currentTime = clamped;
    const vid = document.getElementById('vfxFootageVideo');
    if (vid && vfxRuntime.footageType === 'video') {
      try { vid.currentTime = clamped; } catch (e) {}
    }
    updateVfxFrameDOM(clamped);
  }

  async function runAutoTrack25fps(trackerId) {
    const vid = document.getElementById('vfxFootageVideo');
    if (!vid || vfxRuntime.footageType !== 'video' || !vfxRuntime.footageUrl) {
      showToast('Upload footage VIDEO terlebih dahulu untuk Auto-Track, atau seret titik tracker manual per keyframe!');
      return;
    }
    if (vfxRuntime.tracking) {
      vfxRuntime.trackingStopRequested = true;
      return;
    }
    stopVfxPlayback();
    const vs = getVfxStudioState();
    const tr = vs.trackers.find((x) => x.id === trackerId);
    if (!tr) return;

    vfxRuntime.tracking = true;
    vfxRuntime.trackingStopRequested = false;
    renderVfxStudioInspector(document.getElementById('inspectorPanel'));

    const dur = Math.min(Number(vs.footageDuration) || vid.duration || 8, vid.duration || 8);
    const startT = Math.max(0, Math.min(dur - 0.04, vfxRuntime.currentTime));
    const startPos = evalTrackerAt(tr, startT);

    // Prepare 240px-wide offscreen canvas for fast 25fps luminance+RGB SAD template tracking
    const vw = vid.videoWidth || 640;
    const vh = vid.videoHeight || 360;
    const aw = 240;
    const ah = Math.max(135, Math.round(aw * (vh / vw)));
    const offCanvas = document.createElement('canvas');
    offCanvas.width = aw;
    offCanvas.height = ah;
    const ctx = offCanvas.getContext('2d', { willReadFrequently: true });

    const seekAndGrab = (targetTime) => new Promise((resolve) => {
      let done = false;
      const onSeeked = () => {
        if (done) return;
        done = true;
        vid.removeEventListener('seeked', onSeeked);
        ctx.drawImage(vid, 0, 0, aw, ah);
        resolve(ctx.getImageData(0, 0, aw, ah).data);
      };
      vid.addEventListener('seeked', onSeeked);
      setTimeout(onSeeked, 400);
      vid.currentTime = targetTime;
    });

    const patchR = 8; // 17x17 template patch
    const searchR = 16; // +-16px search window per 1/25s step
    let cx = Math.round((startPos.x / 100) * aw);
    let cy = Math.round((startPos.y / 100) * ah);

    const frame0Data = await seekAndGrab(startT);
    const patchSize = (patchR * 2 + 1) * (patchR * 2 + 1) * 3;
    const template = new Uint8Array(patchSize);
    let ti = 0;
    for (let dy = -patchR; dy <= patchR; dy++) {
      for (let dx = -patchR; dx <= patchR; dx++) {
        const px = Math.max(0, Math.min(aw - 1, cx + dx));
        const py = Math.max(0, Math.min(ah - 1, cy + dy));
        const idx = (py * aw + px) * 4;
        template[ti++] = frame0Data[idx];
        template[ti++] = frame0Data[idx + 1];
        template[ti++] = frame0Data[idx + 2];
      }
    }

    // Drop old keyframes strictly after startT before re-tracking forward
    tr.keyframes = tr.keyframes.filter((k) => k.time <= startT + 0.01);
    recordTrackerKeyframe(trackerId, startT, (cx / aw) * 100, (cy / ah) * 100);

    const step = 1 / 25;
    let trackedFrames = 0;
    for (let t = startT + step; t <= dur + 0.001; t += step) {
      if (vfxRuntime.trackingStopRequested || state.activeScreen !== 'vfx_studio') break;
      const frameData = await seekAndGrab(Math.min(dur, t));

      let bestSad = Infinity;
      let bestX = cx;
      let bestY = cy;
      for (let sy = -searchR; sy <= searchR; sy++) {
        const candY = cy + sy;
        if (candY < patchR || candY >= ah - patchR) continue;
        for (let sx = -searchR; sx <= searchR; sx++) {
          const candX = cx + sx;
          if (candX < patchR || candX >= aw - patchR) continue;
          let sad = 0;
          let k = 0;
          for (let dy = -patchR; dy <= patchR; dy += 2) {
            const rowOff = ((candY + dy) * aw) * 4;
            for (let dx = -patchR; dx <= patchR; dx += 2) {
              const pIdx = rowOff + (candX + dx) * 4;
              const tIdx = ((dy + patchR) * (patchR * 2 + 1) + (dx + patchR)) * 3;
              sad += Math.abs(frameData[pIdx] - template[tIdx])
                   + Math.abs(frameData[pIdx + 1] - template[tIdx + 1])
                   + Math.abs(frameData[pIdx + 2] - template[tIdx + 2]);
              k++;
            }
          }
          if (sad < bestSad) {
            bestSad = sad;
            bestX = candX;
            bestY = candY;
          }
        }
      }

      cx = bestX;
      cy = bestY;
      // Blend 15% of matched patch to handle subtle lighting/perspective changes
      let bi = 0;
      for (let dy = -patchR; dy <= patchR; dy++) {
        for (let dx = -patchR; dx <= patchR; dx++) {
          const px = Math.max(0, Math.min(aw - 1, cx + dx));
          const py = Math.max(0, Math.min(ah - 1, cy + dy));
          const idx = (py * aw + px) * 4;
          template[bi] = Math.round(template[bi] * 0.85 + frameData[idx] * 0.15);
          template[bi + 1] = Math.round(template[bi + 1] * 0.85 + frameData[idx + 1] * 0.15);
          template[bi + 2] = Math.round(template[bi + 2] * 0.85 + frameData[idx + 2] * 0.15);
          bi += 3;
        }
      }

      // Record keyframe every 2 frames (or every frame for tight motion)
      vfxRuntime.currentTime = Math.min(dur, t);
      recordTrackerKeyframe(trackerId, vfxRuntime.currentTime, (cx / aw) * 100, (cy / ah) * 100);
      trackedFrames += 1;
      if (trackedFrames % 3 === 0) updateVfxFrameDOM(vfxRuntime.currentTime);
    }

    vfxRuntime.tracking = false;
    vfxRuntime.trackingStopRequested = false;
    saveState();
    updateVfxFrameDOM(vfxRuntime.currentTime);
    renderVfxStudioInspector(document.getElementById('inspectorPanel'));
    showToast(`Auto-Track selesai! ${trackedFrames} frame @ 25fps terekam.`);
  }

  function renderVfxStudioStage() {
    const host = document.getElementById('vfxStudioContainer');
    if (!host) return;
    const vs = getVfxStudioState();
    const dims = getVfxCanvasDims();
    const selLayer = vs.layers.find((l) => l.id === vs.selectedLayerId) || vs.layers[0];
    if (selLayer && vs.selectedLayerId !== selLayer.id) {
      vs.selectedLayerId = selLayer.id;
    }

    const footageHtml = vs.showFootageBg && vfxRuntime.footageUrl
      ? (vfxRuntime.footageType === 'video'
        ? `<video id="vfxFootageVideo" class="vfx-footage-media" src="${vfxRuntime.footageUrl}" muted playsinline preload="auto"></video>`
        : `<img id="vfxFootageImg" class="vfx-footage-media" src="${vfxRuntime.footageUrl}" alt="Footage Referensi" />`)
      : (vs.showFootageBg && !vfxRuntime.footageUrl
        ? `<div class="vfx-empty-footage-hint">
             <div style="font-size:28px;">🎥</div>
             <div style="font-weight:700; color:#fff;">Upload Footage Film Anda di Panel Kanan</div>
             <div style="font-size:12px; max-width:440px;">Setelah footage masuk, Anda bisa menggeser semua grafis dengan kursor, atur perspektif 3D, pasang titik track HP, dan tentukan titik muncul pop-up lalu render ke Greenscreen / Bluescreen.</div>
           </div>`
        : '');

    const layersHtml = vs.layers.map((layer) => {
      const markup = buildVfxGraphicMarkup(layer.assetType, { forStudio: true, commentId: layer.commentId });
      return `
        <div class="vfx-layer-node ${layer.id === vs.selectedLayerId ? 'is-selected' : ''}" data-layer-id="${layer.id}">
          <div class="vfx-layer-badge">${escapeHtml(layer.name)}</div>
          ${markup}
        </div>
      `;
    }).join('');

    const trackersHtml = vs.trackers.map((tr) => `
      <div class="vfx-track-marker" data-tracker-id="${tr.id}" style="border-color:${tr.color}; color:${tr.color};">
        <span class="vfx-marker-tag">${escapeHtml(tr.id.toUpperCase())}</span>
      </div>
    `).join('');

    const dur = Math.max(0.5, Number(vs.footageDuration) || 8.0);
    const tool = vs.cursorTool || 'move_layer';

    host.innerHTML = `
      <div class="vfx-canvas-scaler" id="vfxCanvasScaler">
        <div class="vfx-canvas-box bg-${vs.vfxBgMode || 'greenscreen'}" id="vfxCanvasBox" style="width:${dims.w}px; height:${dims.h}px;">
          ${footageHtml}
          <div class="vfx-layers-stage" id="vfxLayersStage">${layersHtml}</div>
          ${vs.showTrackGuides ? `
            <div class="vfx-guide-layer">
              <svg class="vfx-origin-svg">
                <line id="vfxOriginTrajectory" x1="50%" y1="60%" x2="56%" y2="34%" stroke="#f472b6" stroke-width="1.8" stroke-dasharray="5 4" opacity="0.85" />
              </svg>
              <div class="vfx-origin-marker" id="vfxOriginMarker" title="Seret untuk mengatur Titik Muncul Animasi Pop-Up">🚀</div>
              ${trackersHtml}
            </div>
          ` : ''}
        </div>
      </div>

      <div class="vfx-transport-bar">
        <div class="vfx-transport-row">
          <button class="studio-btn primary sm" id="btnVfxPlayToggle">${vfxRuntime.playing ? '⏸ Jeda' : '▶ Putar'}</button>
          <button class="studio-btn sm" id="btnVfxStepBack" title="Mundur 1 frame (1/25 dtk)">-1f</button>
          <button class="studio-btn sm" id="btnVfxStepFwd" title="Maju 1 frame (1/25 dtk)">+1f</button>
          <div class="vfx-timeline-track-wrap" style="flex:1; min-width:160px;">
            <input type="range" id="vfxTimelineSlider" min="0" max="${dur}" step="0.04" value="${vfxRuntime.currentTime}" style="width:100%;" />
          </div>
          <span class="vfx-timecode" id="vfxTimecodeReadout">0.00s · Fr 0/${Math.round(dur * 25)} (25fps)</span>
        </div>
        <div class="vfx-transport-row" style="justify-content:space-between;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button class="studio-btn sm vfx-tool-btn ${tool === 'move_layer' ? 'active' : ''}" data-vfx-tool="move_layer">✋ Geser Grafis</button>
            <button class="studio-btn sm vfx-tool-btn ${tool === 'set_origin' ? 'active' : ''}" data-vfx-tool="set_origin">🚀 Titik Muncul</button>
            <button class="studio-btn sm vfx-tool-btn ${tool === 'set_track1' ? 'active' : ''}" data-vfx-tool="set_track1">🎯 Track #1 (HP)</button>
            <button class="studio-btn sm vfx-tool-btn ${tool === 'set_track2' ? 'active' : ''}" data-vfx-tool="set_track2">🎯 Track #2 (Objek)</button>
          </div>
          <span style="font-size:11px; color:var(--studio-muted);">Output: <strong style="color:#fff;">${dims.outW}×${dims.outH}</strong></span>
        </div>
      </div>
    `;

    // Sync video time without jarring reload
    const vidEl = host.querySelector('#vfxFootageVideo');
    if (vidEl) {
      vidEl.addEventListener('loadedmetadata', () => {
        if (vidEl.videoWidth && vidEl.videoHeight) {
          vs.footageWidth = vidEl.videoWidth;
          vs.footageHeight = vidEl.videoHeight;
        }
        if (vidEl.duration && isFinite(vidEl.duration)) {
          vs.footageDuration = Number(vidEl.duration.toFixed(2));
        }
        try { vidEl.currentTime = vfxRuntime.currentTime; } catch (e) {}
        updateVfxFrameDOM(vfxRuntime.currentTime);
        renderVfxStudioInspector(document.getElementById('inspectorPanel'));
      });
      try { vidEl.currentTime = vfxRuntime.currentTime; } catch (e) {}
    }

    // Bind transport bar controls
    host.querySelector('#btnVfxPlayToggle').addEventListener('click', () => {
      if (vfxRuntime.playing) stopVfxPlayback();
      else startVfxPlayback();
    });
    host.querySelector('#btnVfxStepBack').addEventListener('click', () => {
      stopVfxPlayback();
      seekVfxTime(vfxRuntime.currentTime - 1 / 25);
    });
    host.querySelector('#btnVfxStepFwd').addEventListener('click', () => {
      stopVfxPlayback();
      seekVfxTime(vfxRuntime.currentTime + 1 / 25);
    });
    host.querySelector('#vfxTimelineSlider').addEventListener('input', (e) => {
      stopVfxPlayback();
      seekVfxTime(parseFloat(e.target.value));
    });
    host.querySelectorAll('[data-vfx-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        vs.cursorTool = btn.getAttribute('data-vfx-tool');
        saveState();
        renderVfxStudioStage();
      });
    });

    // Interactive direct pointer manipulation on #vfxCanvasBox
    const canvasBox = host.querySelector('#vfxCanvasBox');
    const clientToPct = (clientX, clientY) => {
      const rect = canvasBox.getBoundingClientRect();
      return {
        x: Math.max(0, Math.min(100, ((clientX - rect.left) / Math.max(1, rect.width)) * 100)),
        y: Math.max(0, Math.min(100, ((clientY - rect.top) / Math.max(1, rect.height)) * 100))
      };
    };

    canvasBox.addEventListener('pointerdown', (e) => {
      const originEl = e.target.closest('#vfxOriginMarker');
      const trackEl = e.target.closest('.vfx-track-marker');
      const layerEl = e.target.closest('.vfx-layer-node');
      const pt = clientToPct(e.clientX, e.clientY);

      if (trackEl || vs.cursorTool === 'set_track1' || vs.cursorTool === 'set_track2') {
        const tid = trackEl
          ? trackEl.getAttribute('data-tracker-id')
          : (vs.cursorTool === 'set_track2' ? 't2' : 't1');
        vs.activeTrackerId = tid;
        recordTrackerKeyframe(tid, vfxRuntime.currentTime, pt.x, pt.y);
        vfxRuntime.dragState = { type: 'tracker', id: tid };
        canvasBox.setPointerCapture(e.pointerId);
        updateVfxFrameDOM(vfxRuntime.currentTime);
        e.preventDefault();
        return;
      }

      if (originEl || vs.cursorTool === 'set_origin') {
        const layer = vs.layers.find((l) => l.id === vs.selectedLayerId) || vs.layers[0];
        if (!layer) return;
        const tr = layer.trackerId ? vs.trackers.find((x) => x.id === layer.trackerId) : null;
        let dx = 0;
        let dy = 0;
        if (layer.originFollowsTrack && tr) {
          const refPos = evalTrackerAt(tr, Number(layer.anchorTime) || 0);
          const curPos = evalTrackerAt(tr, vfxRuntime.currentTime);
          dx = curPos.x - refPos.x;
          dy = curPos.y - refPos.y;
        }
        layer.originX = Number((pt.x - dx).toFixed(2));
        layer.originY = Number((pt.y - dy).toFixed(2));
        vfxRuntime.dragState = { type: 'origin', id: layer.id };
        canvasBox.setPointerCapture(e.pointerId);
        updateVfxFrameDOM(vfxRuntime.currentTime);
        e.preventDefault();
        return;
      }

      if (layerEl) {
        const lid = layerEl.getAttribute('data-layer-id');
        vs.selectedLayerId = lid;
        const layer = vs.layers.find((l) => l.id === lid);
        if (!layer) return;
        const tr = layer.trackerId ? vs.trackers.find((x) => x.id === layer.trackerId) : null;
        let dx = 0;
        let dy = 0;
        if (tr) {
          const refPos = evalTrackerAt(tr, Number(layer.anchorTime) || 0);
          const curPos = evalTrackerAt(tr, vfxRuntime.currentTime);
          dx = curPos.x - refPos.x;
          dy = curPos.y - refPos.y;
        }
        vfxRuntime.dragState = {
          type: 'layer',
          id: lid,
          offsetX: pt.x - (Number(layer.x) + dx),
          offsetY: pt.y - (Number(layer.y) + dy),
          trackDx: dx,
          trackDy: dy
        };
        canvasBox.setPointerCapture(e.pointerId);
        updateVfxFrameDOM(vfxRuntime.currentTime);
        renderVfxStudioInspector(document.getElementById('inspectorPanel'));
        e.preventDefault();
      }
    });

    canvasBox.addEventListener('pointermove', (e) => {
      if (!vfxRuntime.dragState) return;
      const pt = clientToPct(e.clientX, e.clientY);
      const ds = vfxRuntime.dragState;
      if (ds.type === 'tracker') {
        recordTrackerKeyframe(ds.id, vfxRuntime.currentTime, pt.x, pt.y);
      } else if (ds.type === 'origin') {
        const layer = vs.layers.find((l) => l.id === ds.id);
        if (layer) {
          const tr = layer.trackerId ? vs.trackers.find((x) => x.id === layer.trackerId) : null;
          let dx = 0;
          let dy = 0;
          if (layer.originFollowsTrack && tr) {
            const refPos = evalTrackerAt(tr, Number(layer.anchorTime) || 0);
            const curPos = evalTrackerAt(tr, vfxRuntime.currentTime);
            dx = curPos.x - refPos.x;
            dy = curPos.y - refPos.y;
          }
          layer.originX = Number((pt.x - dx).toFixed(2));
          layer.originY = Number((pt.y - dy).toFixed(2));
        }
      } else if (ds.type === 'layer') {
        const layer = vs.layers.find((l) => l.id === ds.id);
        if (layer) {
          layer.x = Number(Math.max(0, Math.min(100, pt.x - ds.offsetX - ds.trackDx)).toFixed(2));
          layer.y = Number(Math.max(0, Math.min(100, pt.y - ds.offsetY - ds.trackDy)).toFixed(2));
        }
      }
      updateVfxFrameDOM(vfxRuntime.currentTime);
    });

    const endDrag = () => {
      if (!vfxRuntime.dragState) return;
      vfxRuntime.dragState = null;
      saveState();
      renderVfxStudioInspector(document.getElementById('inspectorPanel'));
    };
    canvasBox.addEventListener('pointerup', endDrag);
    canvasBox.addEventListener('pointercancel', endDrag);

    updateVfxFrameDOM(vfxRuntime.currentTime);
    setTimeout(applyZoom, 15);
  }

  function renderVfxStudioInspector(panel) {
    if (!panel) return;
    const vs = getVfxStudioState();
    const selLayer = vs.layers.find((l) => l.id === vs.selectedLayerId) || vs.layers[0];
    const activeTr = vs.trackers.find((x) => x.id === vs.activeTrackerId) || vs.trackers[0];
    const dims = getVfxCanvasDims();

    const assetLabels = {
      notif_love: '❤️ Pil Notif Love/Komen/Follow',
      notif_dm: '📩 Toast Notif DM',
      comment_card: '💬 Bubble Komentar Tunggal',
      comment_cascade: '⬇️ Komentar Baru Masuk Atas (Dorong Bawah)',
      comment_cascade_down: '⬇️ Komentar Stay Atas (Baru Lanjut Bawah)',
      views_badge: '▶ Pill Tayangan Reels',
      follower_card: '👤 Kartu Pengikut',
      upload_bar: '📤 Bar Upload Terbaru',
      upload_bar_wide: '📤 Bar Upload Memanjang 1 Baris (Wide)',
      profile_popup: '👤 Kartu Profil Akun',
      seminar_post_popup: '🖼️ Kartu Postingan Seminar',
      comments_sheet_popup: '📋 Kolom Komentar Full',
      seminar_poster: '🖼️ Poster Seminar Parenting'
    };

    panel.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">1. Footage Film &amp; Kanvas</div>
        <label class="file-drop-btn">
          🎬 Upload Footage Video / Foto (MP4/MOV/PNG)
          <input type="file" id="inpVfxFootage" accept="video/*,image/*" hidden />
        </label>
        <div style="font-size:11px; color:var(--studio-muted); display:flex; justify-content:space-between; align-items:center;">
          <span>${vs.footageName ? `🎞️ ${escapeHtml(vs.footageName)} (${vs.footageWidth}×${vs.footageHeight})` : 'Belum ada footage referensi'}</span>
          ${vfxRuntime.footageUrl ? `<button class="mini-btn" id="btnVfxClearFootage">Hapus</button>` : ''}
        </div>

        <div class="field-row">
          <div class="field">
            <label>Ukuran Kanvas / Export</label>
            <select id="selVfxCanvasPreset">
              <option value="match_footage" ${vs.canvasPreset === 'match_footage' ? 'selected' : ''}>Ikuti Footage (${vs.footageWidth}×${vs.footageHeight})</option>
              <option value="4k_dci_flat" ${vs.canvasPreset === '4k_dci_flat' ? 'selected' : ''}>4K DCI 1.85:1 (3996×2160)</option>
              <option value="4k_16x9" ${vs.canvasPreset === '4k_16x9' ? 'selected' : ''}>4K 16:9 (3840×2160)</option>
              <option value="1080p_16x9" ${vs.canvasPreset === '1080p_16x9' ? 'selected' : ''}>FHD 16:9 (1920×1080)</option>
              <option value="4k_9x16" ${vs.canvasPreset === '4k_9x16' ? 'selected' : ''}>4K HP 9:16 (2160×3840)</option>
            </select>
          </div>
          <div class="field">
            <label>Durasi (detik)</label>
            <input type="number" id="inpVfxDur" step="0.5" min="1" max="120" value="${Number(vs.footageDuration) || 8}" />
          </div>
        </div>

        <label class="toggle-row">
          <span>Tampilkan Footage Referensi</span>
          <input type="checkbox" id="chkVfxShowFootage" ${vs.showFootageBg ? 'checked' : ''} />
        </label>
        <label class="toggle-row">
          <span>Tampilkan Titik Track &amp; Origin</span>
          <input type="checkbox" id="chkVfxShowGuides" ${vs.showTrackGuides ? 'checked' : ''} />
        </label>
      </div>

      <div class="panel-card">
        <div class="panel-card-title">2. Layer Grafis (${vs.layers.length})</div>
        <div style="display:flex; gap:6px;">
          <select id="selVfxAddAsset" style="flex:1;">
            ${Object.entries(assetLabels).map(([k, lbl]) => `<option value="${k}">${lbl}</option>`).join('')}
          </select>
          <button class="studio-btn primary sm" id="btnVfxAddLayer">+ Tambah</button>
        </div>

        <div style="display:flex; flex-direction:column; gap:5px; max-height:165px; overflow-y:auto;">
          ${vs.layers.map((l) => `
            <div class="vfx-layer-row ${selLayer && l.id === selLayer.id ? 'active' : ''}" data-sel-layer="${l.id}">
              <button class="mini-btn" data-toggle-vis="${l.id}" title="Tampilkan/Sembunyikan">${l.visible ? '👁' : '🚫'}</button>
              <div style="flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600;">
                ${escapeHtml(l.name)}
                <span style="font-size:10px; color:#94a3b8;">${l.trackerId ? `[${l.trackerId.toUpperCase()}]` : '[Statis]'}</span>
              </div>
              <button class="mini-btn" data-dup-layer="${l.id}" title="Duplikat">⧉</button>
              <button class="mini-btn" data-del-layer="${l.id}" title="Hapus" style="color:#fda4af;">✕</button>
            </div>
          `).join('')}
        </div>
      </div>

      ${selLayer ? `
        <div class="panel-card">
          <div class="panel-card-title">3. Posisi, Perspektif 3D &amp; Pop-Up</div>
          <div class="field-row">
            <div class="field"><label>Posisi X (%)</label><input type="number" id="inpVlX" step="0.5" value="${selLayer.x}" /></div>
            <div class="field"><label>Posisi Y (%)</label><input type="number" id="inpVlY" step="0.5" value="${selLayer.y}" /></div>
          </div>
          <div class="field-row">
            <div class="field"><label>Ukuran (Scale)</label><input type="range" id="inpVlScale" min="0.25" max="2.5" step="0.05" value="${selLayer.scale}" /></div>
            <div class="field"><label>Opasitas</label><input type="range" id="inpVlOpacity" min="0" max="1" step="0.05" value="${selLayer.opacity ?? 1}" /></div>
          </div>

          <div class="field-row">
            <div class="field"><label>Tilt Vertikal (RotX: ${selLayer.rotX}°)</label><input type="range" id="inpVlRotX" min="-65" max="65" step="1" value="${selLayer.rotX}" /></div>
            <div class="field"><label>Tilt Horz (RotY: ${selLayer.rotY}°)</label><input type="range" id="inpVlRotY" min="-65" max="65" step="1" value="${selLayer.rotY}" /></div>
          </div>
          <div class="field-row">
            <div class="field"><label>Putar 2D (RotZ: ${selLayer.rotZ}°)</label><input type="range" id="inpVlRotZ" min="-180" max="180" step="1" value="${selLayer.rotZ}" /></div>
            <div class="field"><label>Perspektif (${selLayer.perspective}px)</label><input type="range" id="inpVlPersp" min="250" max="2000" step="25" value="${selLayer.perspective}" /></div>
          </div>
          <button class="mini-btn" id="btnVfxResetPersp" style="align-self:flex-start;">📐 Reset Sudut Perspektif 0°</button>

          <div class="field-row-3" style="margin-top:4px;">
            <div class="field"><label>Muncul (dtk)</label><input type="number" id="inpVlStart" step="0.1" min="0" value="${selLayer.startTime}" /></div>
            <div class="field"><label>Hilang (dtk)</label><input type="number" id="inpVlEnd" step="0.1" min="0" value="${selLayer.endTime}" /></div>
            <div class="field"><label>Durasi Pop</label><input type="number" id="inpVlAnimDur" step="0.05" min="0.05" max="3" value="${selLayer.animDuration}" /></div>
          </div>

          <div class="field-row">
            <div class="field">
              <label>Animasi Pop-Up</label>
              <select id="selVlAnimStyle">
                <option value="spring" ${selLayer.animStyle === 'spring' ? 'selected' : ''}>Pop Membal dari Titik Asal</option>
                <option value="slide" ${selLayer.animStyle === 'slide' ? 'selected' : ''}>Meluncur Halus dari Titik Asal</option>
                <option value="fade_scale" ${selLayer.animStyle === 'fade_scale' ? 'selected' : ''}>Fade + Zoom di Tempat</option>
                <option value="instant" ${selLayer.animStyle === 'instant' ? 'selected' : ''}>Muncul Langsung</option>
              </select>
            </div>
            <div class="field" style="justify-content:flex-end;">
              <button class="studio-btn sm" id="btnPickOriginCanvas" title="Klik di layar footage untuk tentukan titik muncul pop-up">🚀 Pilih Titik Muncul</button>
            </div>
          </div>

          <label class="toggle-row">
            <span>Titik Muncul Ikut Gerakan Tracker</span>
            <input type="checkbox" id="chkVlOriginTrack" ${selLayer.originFollowsTrack ? 'checked' : ''} />
          </label>

          ${(() => {
            const at = selLayer.assetType;
            const pv = state.popupVfx;
            const b = state.beranda;
            const p = state.profile;
            const curComment = state.comments.list.find((c) => c.id === selLayer.commentId) || state.comments.list[0];
            let customHtml = '';
            if (at === 'notif_love') {
              customHtml = `
                <div class="field-row-3">
                  <div class="field"><label>Love</label><input type="text" id="inpVlPvLikes" value="${escapeHtml(pv.notifLikes)}" /></div>
                  <div class="field"><label>Komen</label><input type="text" id="inpVlPvComms" value="${escapeHtml(pv.notifComments)}" /></div>
                  <div class="field"><label>Follow</label><input type="text" id="inpVlPvFollows" value="${escapeHtml(pv.notifFollows)}" /></div>
                </div>
              `;
            } else if (at === 'notif_dm') {
              customHtml = `
                <div class="field"><label>Pengirim DM</label><input type="text" id="inpVlDmSender" value="${escapeHtml(pv.dmSender)}" /></div>
                <div class="field"><label>Isi Pesan DM</label><textarea id="inpVlDmText">${escapeHtml(pv.dmText)}</textarea></div>
              `;
            } else if (at === 'comment_card') {
              customHtml = `
                <div class="field">
                  <label>Pilih Komentar</label>
                  <select id="selVlCommentId">
                    ${state.comments.list.map((c) => `<option value="${c.id}" ${selLayer.commentId === c.id ? 'selected' : ''}>@${escapeHtml(c.username)}: ${escapeHtml(c.text.slice(0, 26))}...</option>`).join('')}
                  </select>
                </div>
                ${curComment ? `
                  <div class="field-row">
                    <div class="field"><label>Username</label><input type="text" id="inpVlComUser" value="${escapeHtml(curComment.username)}" /></div>
                    <div class="field"><label>Like</label><input type="text" id="inpVlComLikes" value="${escapeHtml(curComment.likes)}" /></div>
                  </div>
                  <div class="field"><label>Isi Komentar</label><textarea id="inpVlComText">${escapeHtml(curComment.text)}</textarea></div>
                  <label class="toggle-row">
                    <span>Disukai oleh Kreator</span>
                    <input type="checkbox" id="chkVlComCreator" ${curComment.likedByCreator ? 'checked' : ''} />
                  </label>
                ` : ''}
              `;
            } else if (at === 'views_badge') {
              customHtml = `<div class="field"><label>Jumlah Tayangan</label><input type="text" id="inpVlViews" value="${escapeHtml(state.reels.viewsCount)}" /></div>`;
            } else if (at === 'follower_card') {
              customHtml = `<div class="field"><label>Teks Follower</label><input type="text" id="inpVlFollower" value="${escapeHtml(pv.followerLabel)}" /></div>`;
            } else if (at === 'upload_bar' || at === 'upload_bar_wide') {
              customHtml = `
                <div class="field">
                  <label>Warna Kartu Upload</label>
                  <div class="segmented">
                    <button class="seg-btn ${(b.uploadCardTheme || 'blend') === 'blend' ? 'active' : ''}" data-vl-up-theme="blend">Hitam</button>
                    <button class="seg-btn ${b.uploadCardTheme === 'soft' ? 'active' : ''}" data-vl-up-theme="soft">Gelap</button>
                    <button class="seg-btn ${b.uploadCardTheme === 'card' ? 'active' : ''}" data-vl-up-theme="card">Abu</button>
                    <button class="seg-btn ${b.uploadCardTheme === 'custom' ? 'active' : ''}" data-vl-up-theme="custom">Kustom</button>
                  </div>
                </div>
                ${b.uploadCardTheme === 'custom' ? `
                  <div class="field"><label>Pilih Warna Latar Kartu</label><input type="color" id="inpVlUpCustomBg" value="${b.uploadCardCustomBg || '#121316'}" style="height:30px; padding:2px;" /></div>
                ` : ''}
                <div class="field-row">
                  <div class="field"><label>Progress Statis (%)</label><input type="number" id="inpVlUpPct" min="0" max="100" value="${Math.round(b.uploadProgress || 0)}" /></div>
                  <div class="field"><label>Gaya Selesai</label>
                    <select id="selVlUpDoneStyle">
                      <option value="celebration" ${(b.uploadDoneStyle || 'celebration') === 'celebration' ? 'selected' : ''}>Celebration Hijau</option>
                      <option value="classic" ${b.uploadDoneStyle === 'classic' ? 'selected' : ''}>Klasik</option>
                    </select>
                  </div>
                </div>
                <div class="field-row">
                  <div class="field"><label>Durasi 0→100% (dtk)</label><input type="number" id="inpVlUpAnimDur" min="0.5" max="30" step="0.5" value="${Number(selLayer.uploadAnimDur) || Number(b.uploadDurationSec) || 4.5}" /></div>
                  <label class="toggle-row" style="margin-top:14px;">
                    <span>Animasi 0→100%</span>
                    <input type="checkbox" id="chkVlUpAutoAnim" ${selLayer.uploadAutoAnim !== false ? 'checked' : ''} />
                  </label>
                </div>
                <div class="field"><label>Teks Upload / Selesai</label><input type="text" id="inpVlUpTitle" value="${escapeHtml(Math.round(b.uploadProgress) >= 100 ? (b.uploadDoneText || 'Postingan Berhasil Diunggah') : (b.uploadTitleText || 'Mengunggah Postingan'))}" /></div>
              `;
            } else if (at === 'profile_popup') {
              customHtml = `
                <div class="field-row">
                  <div class="field"><label>Nama Profil</label><input type="text" id="inpVlProfName" value="${escapeHtml(p.displayName)}" /></div>
                  <div class="field"><label>Pengikut</label><input type="text" id="inpVlProfFollowers" value="${escapeHtml(p.followersCount)}" /></div>
                </div>
                <div class="field"><label>Bio Profil</label><textarea id="inpVlProfBio">${escapeHtml(p.bio)}</textarea></div>
              `;
            } else if (at === 'comment_cascade' || at === 'comments_sheet_popup') {
              customHtml = `
                <div class="field"><label>Judul Sheet Komentar</label><input type="text" id="inpVlSheetTitle" value="${escapeHtml(state.comments.sheetTitle || 'Komentar')}" /></div>
                <button class="studio-btn sm" id="btnVlEditCommentsTab">💬 Edit Semua Komentar di Tab Komentar</button>
              `;
            } else if (at === 'seminar_post_popup' || at === 'seminar_poster') {
              customHtml = `<button class="studio-btn sm" id="btnVlEditPostTab">🖼️ Edit Poster &amp; Teks di Tab Postingan</button>`;
            }
            const canOpenPopup = at !== 'seminar_poster';
            return `
              <div style="border-top:1px solid rgba(255,255,255,0.08); margin-top:6px; padding-top:8px; display:flex; flex-direction:column; gap:6px;">
                <div style="font-size:10.5px; font-weight:700; color:#38bdf8; text-transform:uppercase;">Isi &amp; Warna (Terhubung ke Tab Pop-Up)</div>
                ${customHtml}
                ${canOpenPopup ? `<button class="studio-btn sm" id="btnVfxOpenInPopup" style="justify-content:center;">✨ Sinkron &amp; Buka di Tab Pop-Up VFX</button>` : ''}
              </div>
            `;
          })()}
        </div>
      ` : ''}

      <div class="panel-card">
        <div class="panel-card-title">4. Motion Tracker (Ikuti Gerakan HP)</div>
        ${selLayer ? `
          <div class="field-row">
            <div class="field">
              <label>Link Layer Ini ke Tracker</label>
              <select id="selVlTracker">
                <option value="" ${!selLayer.trackerId ? 'selected' : ''}>Tidak Di-track (Statis)</option>
                ${vs.trackers.map((t) => `<option value="${t.id}" ${selLayer.trackerId === t.id ? 'selected' : ''}>${escapeHtml(t.name)}</option>`).join('')}
              </select>
            </div>
            <div class="field" style="justify-content:flex-end;">
              <button class="studio-btn sm" id="btnVlAnchorNow" title="Jadikan posisi tracker di frame ini sebagai titik acuan layer">📌 Kunci Offset</button>
            </div>
          </div>
        ` : ''}

        <div class="segmented">
          ${vs.trackers.map((t) => `<button class="seg-btn ${vs.activeTrackerId === t.id ? 'active' : ''}" data-pick-tracker="${t.id}">${escapeHtml(t.id.toUpperCase())} (${t.keyframes.length} kf)</button>`).join('')}
        </div>

        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button class="studio-btn sm" id="btnVfxSetKf">🎯 Set Keyframe Frame Ini</button>
          <button class="studio-btn primary sm" id="btnVfxAutoTrack">${vfxRuntime.tracking ? '⏹ Stop Track' : '⚡ Auto-Track 25fps'}</button>
          <button class="studio-btn sm" id="btnVfxClearKfs" title="Reset keyframe tracker aktif">↺ Reset Track</button>
        </div>

        ${activeTr ? `
          <div class="vfx-kf-bar">
            ${activeTr.keyframes.slice(0, 12).map((k, idx) => `
              <span class="vfx-kf-chip" data-jump-kf="${k.time}" title="Klik untuk lompat ke detik ${k.time}s">
                ${k.time}s
                ${activeTr.keyframes.length > 1 ? `<b data-del-kf="${idx}" style="color:#fda4af;">×</b>` : ''}
              </span>
            `).join('')}
            ${activeTr.keyframes.length > 12 ? `<span style="font-size:10px; color:var(--studio-muted);">+${activeTr.keyframes.length - 12} frame lagi</span>` : ''}
          </div>
        ` : ''}
      </div>

      <div class="panel-card">
        <div class="panel-card-title">5. Render VFX Output (${dims.outW}×${dims.outH} · 25fps)</div>
        <div class="field">
          <label>Latar Chroma / Alpha saat Render</label>
          <div class="segmented">
            <button class="seg-btn ${vs.vfxBgMode === 'greenscreen' ? 'active' : ''}" data-vfx-bg="greenscreen">🟩 Green</button>
            <button class="seg-btn ${vs.vfxBgMode === 'bluescreen' ? 'active' : ''}" data-vfx-bg="bluescreen">🟦 Blue</button>
            <button class="seg-btn ${vs.vfxBgMode === 'black' ? 'active' : ''}" data-vfx-bg="black">⬛ Hitam</button>
            <button class="seg-btn ${vs.vfxBgMode === 'transparent' ? 'active' : ''}" data-vfx-bg="transparent">🔳 Alpha</button>
          </div>
        </div>
        <button class="studio-btn record-btn sm" id="btnVfxRenderVideo" style="justify-content:center;">
          🎬 Render Video VFX 25fps (MP4/MOV)
        </button>
        <button class="studio-btn sm" id="btnVfxExportPng" style="justify-content:center;">
          📸 Export Frame PNG (${dims.outW}×${dims.outH})
        </button>
      </div>
    `;

    // Bind Card 1 events
    panel.querySelector('#inpVfxFootage')?.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      stopVfxPlayback();
      if (vfxRuntime.footageUrl && vfxRuntime.footageUrl.startsWith('blob:')) {
        try { URL.revokeObjectURL(vfxRuntime.footageUrl); } catch (err) {}
      }
      const isVid = file.type.startsWith('video/');
      vs.footageName = file.name;
      vs.showFootageBg = true;
      vfxRuntime.currentTime = 0;
      if (isVid) {
        vfxRuntime.footageUrl = URL.createObjectURL(file);
        vfxRuntime.footageType = 'video';
        saveState();
        renderVfxStudioStage();
        renderVfxStudioInspector(panel);
        showToast('Footage video siap di-layout & track!');
      } else {
        readMediaFilePersistently(file, (url) => {
          vfxRuntime.footageUrl = url;
          vfxRuntime.footageType = 'image';
          const img = new Image();
          img.onload = () => {
            vs.footageWidth = img.naturalWidth || 1920;
            vs.footageHeight = img.naturalHeight || 1080;
            saveState();
            renderVfxStudioStage();
            renderVfxStudioInspector(panel);
          };
          img.src = url;
          showToast('Gambar referensi footage dimuat!');
        });
      }
    });
    panel.querySelector('#btnVfxClearFootage')?.addEventListener('click', () => {
      stopVfxPlayback();
      vfxRuntime.footageUrl = '';
      vfxRuntime.footageType = '';
      vs.footageName = '';
      saveState();
      renderVfxStudioStage();
      renderVfxStudioInspector(panel);
    });
    panel.querySelector('#selVfxCanvasPreset')?.addEventListener('change', (e) => {
      vs.canvasPreset = e.target.value;
      saveState();
      renderVfxStudioStage();
      renderVfxStudioInspector(panel);
    });
    panel.querySelector('#inpVfxDur')?.addEventListener('change', (e) => {
      vs.footageDuration = Math.max(1, parseFloat(e.target.value) || 8);
      saveState();
      renderVfxStudioStage();
    });
    panel.querySelector('#chkVfxShowFootage')?.addEventListener('change', (e) => {
      vs.showFootageBg = e.target.checked;
      saveState();
      renderVfxStudioStage();
    });
    panel.querySelector('#chkVfxShowGuides')?.addEventListener('change', (e) => {
      vs.showTrackGuides = e.target.checked;
      saveState();
      renderVfxStudioStage();
    });

    // Bind Card 2 events
    panel.querySelector('#btnVfxAddLayer')?.addEventListener('click', () => {
      const type = panel.querySelector('#selVfxAddAsset')?.value || 'notif_love';
      const newId = 'vl_' + Date.now().toString(36);
      const trPos = activeTr ? evalTrackerAt(activeTr, vfxRuntime.currentTime) : { x: 50, y: 60 };
      const newLayer = {
        id: newId,
        name: (assetLabels[type] || 'Grafis VFX').replace(/^[^\s]+\s+/, ''),
        assetType: type,
        visible: true,
        x: Math.min(82, Math.max(18, trPos.x + 10)),
        y: Math.min(82, Math.max(18, trPos.y - 18)),
        scale: type === 'seminar_poster' ? 0.85 : 1.0,
        opacity: 1.0,
        perspective: 750,
        rotX: 0,
        rotY: 0,
        rotZ: 0,
        trackerId: activeTr ? activeTr.id : '',
        anchorTime: Number(vfxRuntime.currentTime.toFixed(2)),
        startTime: Number(vfxRuntime.currentTime.toFixed(2)),
        endTime: Number(vs.footageDuration) || 8,
        animDuration: 0.45,
        animStyle: 'spring',
        originX: trPos.x,
        originY: trPos.y,
        originFollowsTrack: true,
        commentId: state.comments.list[0]?.id || 'c1'
      };
      vs.layers.push(newLayer);
      vs.selectedLayerId = newId;
      saveState();
      renderVfxStudioStage();
      renderVfxStudioInspector(panel);
    });

    panel.querySelectorAll('[data-sel-layer]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        vs.selectedLayerId = row.getAttribute('data-sel-layer');
        saveState();
        updateVfxFrameDOM(vfxRuntime.currentTime);
        renderVfxStudioInspector(panel);
      });
    });
    panel.querySelectorAll('[data-toggle-vis]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const l = vs.layers.find((x) => x.id === btn.getAttribute('data-toggle-vis'));
        if (l) { l.visible = !l.visible; saveState(); updateVfxFrameDOM(vfxRuntime.currentTime); renderVfxStudioInspector(panel); }
      });
    });
    panel.querySelectorAll('[data-dup-layer]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const orig = vs.layers.find((x) => x.id === btn.getAttribute('data-dup-layer'));
        if (!orig) return;
        const copy = deepClone(orig);
        copy.id = 'vl_' + Date.now().toString(36);
        copy.name = orig.name + ' (Copy)';
        copy.x = Math.min(90, copy.x + 5);
        copy.y = Math.min(90, copy.y + 5);
        vs.layers.push(copy);
        vs.selectedLayerId = copy.id;
        saveState();
        renderVfxStudioStage();
        renderVfxStudioInspector(panel);
      });
    });
    panel.querySelectorAll('[data-del-layer]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-del-layer');
        vs.layers = vs.layers.filter((x) => x.id !== id);
        if (vs.selectedLayerId === id) vs.selectedLayerId = vs.layers[0]?.id || '';
        saveState();
        renderVfxStudioStage();
        renderVfxStudioInspector(panel);
      });
    });

    // Bind Card 3 (selected layer properties)
    if (selLayer) {
      const bindNum = (sel, key, isFloat = true) => {
        const el = panel.querySelector(sel);
        if (!el) return;
        el.addEventListener('input', () => {
          selLayer[key] = isFloat ? parseFloat(el.value) || 0 : parseInt(el.value, 10) || 0;
          saveState();
          updateVfxFrameDOM(vfxRuntime.currentTime);
        });
      };
      bindNum('#inpVlX', 'x');
      bindNum('#inpVlY', 'y');
      bindNum('#inpVlScale', 'scale');
      bindNum('#inpVlOpacity', 'opacity');
      bindNum('#inpVlRotX', 'rotX', false);
      bindNum('#inpVlRotY', 'rotY', false);
      bindNum('#inpVlRotZ', 'rotZ', false);
      bindNum('#inpVlPersp', 'perspective', false);
      bindNum('#inpVlStart', 'startTime');
      bindNum('#inpVlEnd', 'endTime');
      bindNum('#inpVlAnimDur', 'animDuration');

      panel.querySelector('#btnVfxResetPersp')?.addEventListener('click', () => {
        selLayer.rotX = 0; selLayer.rotY = 0; selLayer.rotZ = 0; selLayer.perspective = 800;
        saveState();
        updateVfxFrameDOM(vfxRuntime.currentTime);
        renderVfxStudioInspector(panel);
      });
      panel.querySelector('#selVlAnimStyle')?.addEventListener('change', (e) => {
        selLayer.animStyle = e.target.value;
        saveState();
        updateVfxFrameDOM(vfxRuntime.currentTime);
      });
      panel.querySelector('#btnPickOriginCanvas')?.addEventListener('click', () => {
        vs.cursorTool = 'set_origin';
        saveState();
        renderVfxStudioStage();
        showToast('Klik atau seret 🚀 di atas footage untuk menentukan Titik Muncul animasi!');
      });
      panel.querySelector('#chkVlOriginTrack')?.addEventListener('change', (e) => {
        selLayer.originFollowsTrack = e.target.checked;
        saveState();
        updateVfxFrameDOM(vfxRuntime.currentTime);
      });
      panel.querySelector('#selVlCommentId')?.addEventListener('change', (e) => {
        selLayer.commentId = e.target.value;
        state.popupVfx.commentId = e.target.value;
        saveState();
        renderVfxStudioStage();
        renderVfxStudioInspector(panel);
      });
      const refreshStageOnly = () => {
        saveState();
        renderVfxStudioStage();
      };
      const bindSynced = (sel, getter, setter, rerenderStage = true) => {
        const el = panel.querySelector(sel);
        if (!el) return;
        el.addEventListener('input', (e) => {
          setter(e.target.value);
          saveState();
          if (rerenderStage) renderVfxStudioStage();
        });
      };
      bindSynced('#inpVlPvLikes', () => state.popupVfx.notifLikes, (v) => { state.popupVfx.notifLikes = v; });
      bindSynced('#inpVlPvComms', () => state.popupVfx.notifComments, (v) => { state.popupVfx.notifComments = v; });
      bindSynced('#inpVlPvFollows', () => state.popupVfx.notifFollows, (v) => { state.popupVfx.notifFollows = v; });
      bindSynced('#inpVlDmSender', () => state.popupVfx.dmSender, (v) => { state.popupVfx.dmSender = v; });
      bindSynced('#inpVlDmText', () => state.popupVfx.dmText, (v) => { state.popupVfx.dmText = v; });
      bindSynced('#inpVlViews', () => state.reels.viewsCount, (v) => { state.reels.viewsCount = v; });
      bindSynced('#inpVlFollower', () => state.popupVfx.followerLabel, (v) => { state.popupVfx.followerLabel = v; });
      bindSynced('#inpVlProfName', () => state.profile.displayName, (v) => { state.profile.displayName = v; });
      bindSynced('#inpVlProfFollowers', () => state.profile.followersCount, (v) => { state.profile.followersCount = v; });
      bindSynced('#inpVlProfBio', () => state.profile.bio, (v) => { state.profile.bio = v; });
      bindSynced('#inpVlSheetTitle', () => state.comments.sheetTitle, (v) => { state.comments.sheetTitle = v; });

      const curC = state.comments.list.find((c) => c.id === selLayer.commentId) || state.comments.list[0];
      if (curC) {
        bindSynced('#inpVlComUser', () => curC.username, (v) => { curC.username = v; });
        bindSynced('#inpVlComLikes', () => curC.likes, (v) => { curC.likes = v; });
        bindSynced('#inpVlComText', () => curC.text, (v) => { curC.text = v; });
        panel.querySelector('#chkVlComCreator')?.addEventListener('change', (e) => {
          curC.likedByCreator = e.target.checked;
          refreshStageOnly();
        });
      }

      panel.querySelectorAll('[data-vl-up-theme]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.beranda.uploadCardTheme = btn.getAttribute('data-vl-up-theme');
          saveState();
          renderVfxStudioStage();
          renderVfxStudioInspector(panel);
        });
      });
      bindSynced('#inpVlUpCustomBg', () => state.beranda.uploadCardCustomBg, (v) => { state.beranda.uploadCardCustomBg = v; });
      bindSynced('#inpVlUpPct', () => state.beranda.uploadProgress, (v) => { state.beranda.uploadProgress = Math.max(0, Math.min(100, Number(v) || 0)); });
      panel.querySelector('#inpVlUpAnimDur')?.addEventListener('input', (e) => {
        selLayer.uploadAnimDur = Math.max(0.5, parseFloat(e.target.value) || 4.5);
        saveState();
        updateVfxFrameDOM(vfxRuntime.currentTime);
      });
      panel.querySelector('#chkVlUpAutoAnim')?.addEventListener('change', (e) => {
        selLayer.uploadAutoAnim = e.target.checked;
        saveState();
        if (selLayer.uploadAutoAnim) updateVfxFrameDOM(vfxRuntime.currentTime);
        else renderVfxStudioStage();
      });
      panel.querySelector('#selVlUpDoneStyle')?.addEventListener('change', (e) => {
        state.beranda.uploadDoneStyle = e.target.value;
        refreshStageOnly();
      });
      bindSynced('#inpVlUpTitle', () => state.beranda.uploadTitleText, (v) => {
        if (Math.round(state.beranda.uploadProgress) >= 100) state.beranda.uploadDoneText = v;
        else state.beranda.uploadTitleText = v;
      });
      panel.querySelector('#btnVlEditCommentsTab')?.addEventListener('click', () => switchScreen('komentar'));
      panel.querySelector('#btnVlEditPostTab')?.addEventListener('click', () => switchScreen('post'));
      panel.querySelector('#btnVfxOpenInPopup')?.addEventListener('click', () => {
        state.popupVfx.assetType = selLayer.assetType;
        if (selLayer.commentId) state.popupVfx.commentId = selLayer.commentId;
        switchScreen('popup_vfx');
        showToast('Aset disinkronkan ke Tab Pop-Up VFX!');
      });
      panel.querySelector('#selVlTracker')?.addEventListener('change', (e) => {
        selLayer.trackerId = e.target.value;
        selLayer.anchorTime = Number(vfxRuntime.currentTime.toFixed(2));
        saveState();
        updateVfxFrameDOM(vfxRuntime.currentTime);
        renderVfxStudioInspector(panel);
      });
      panel.querySelector('#btnVlAnchorNow')?.addEventListener('click', () => {
        selLayer.anchorTime = Number(vfxRuntime.currentTime.toFixed(2));
        saveState();
        updateVfxFrameDOM(vfxRuntime.currentTime);
        showToast(`Offset layer dikunci pada ${selLayer.anchorTime}s.`);
      });
    }

    // Bind Card 4 (Tracker)
    panel.querySelectorAll('[data-pick-tracker]').forEach((btn) => {
      btn.addEventListener('click', () => {
        vs.activeTrackerId = btn.getAttribute('data-pick-tracker');
        vs.cursorTool = vs.activeTrackerId === 't2' ? 'set_track2' : 'set_track1';
        saveState();
        renderVfxStudioStage();
        renderVfxStudioInspector(panel);
      });
    });
    panel.querySelector('#btnVfxSetKf')?.addEventListener('click', () => {
      if (!activeTr) return;
      const cur = evalTrackerAt(activeTr, vfxRuntime.currentTime);
      recordTrackerKeyframe(activeTr.id, vfxRuntime.currentTime, cur.x, cur.y);
      saveState();
      renderVfxStudioInspector(panel);
      showToast(`Keyframe dicatat pada ${vfxRuntime.currentTime.toFixed(2)}s — seret crosshair di video untuk posisi tepat!`);
    });
    panel.querySelector('#btnVfxAutoTrack')?.addEventListener('click', () => {
      if (activeTr) runAutoTrack25fps(activeTr.id);
    });
    panel.querySelector('#btnVfxClearKfs')?.addEventListener('click', () => {
      if (!activeTr) return;
      const p0 = evalTrackerAt(activeTr, 0);
      activeTr.keyframes = [{ time: 0, x: p0.x, y: p0.y }];
      saveState();
      updateVfxFrameDOM(vfxRuntime.currentTime);
      renderVfxStudioInspector(panel);
      showToast('Keyframe tracker direset.');
    });
    panel.querySelectorAll('[data-jump-kf]').forEach((chip) => {
      chip.addEventListener('click', (e) => {
        const delIdx = e.target.getAttribute('data-del-kf');
        if (delIdx !== null && activeTr) {
          activeTr.keyframes.splice(Number(delIdx), 1);
          saveState();
          updateVfxFrameDOM(vfxRuntime.currentTime);
          renderVfxStudioInspector(panel);
          return;
        }
        stopVfxPlayback();
        seekVfxTime(parseFloat(chip.getAttribute('data-jump-kf')));
      });
    });

    // Bind Card 5 (Chroma/Render)
    panel.querySelectorAll('[data-vfx-bg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        vs.vfxBgMode = btn.getAttribute('data-vfx-bg');
        saveState();
        renderVfxStudioStage();
        renderVfxStudioInspector(panel);
      });
    });
    panel.querySelector('#btnVfxRenderVideo')?.addEventListener('click', () => toggleRender4K());
    panel.querySelector('#btnVfxExportPng')?.addEventListener('click', () => exportSnapshot4K());
  }

  // =========================================================================
  // RENDER PHONE VIEWPORT
  // =========================================================================

  function renderPhone() {
    const phoneWrap = document.getElementById('phoneScaleWrapper');
    const vfxHost = document.getElementById('vfxStudioContainer');
    const resLbl = document.getElementById('stageResolutionLabel');
    if (state.activeScreen === 'vfx_studio') {
      if (phoneWrap) phoneWrap.style.display = 'none';
      if (vfxHost) vfxHost.style.display = 'flex';
      const dims = getVfxCanvasDims();
      if (resLbl) resLbl.textContent = dims.label;
      renderVfxStudioStage();
      return;
    }

    stopVfxPlayback();
    if (vfxHost) vfxHost.style.display = 'none';
    if (phoneWrap) phoneWrap.style.display = 'flex';
    if (resLbl) resLbl.textContent = '9:16 · 375×812';

    const screen = document.getElementById('phoneScreen');
    const frame = document.getElementById('phoneFrame');
    screen.setAttribute('data-ig-theme', state.theme);
    frame.classList.toggle('no-bezel', !state.showPhoneBezel);

    // Update sidebar avatar & username
    const sideAv = document.getElementById('sidebarAvatarPreview');
    const sideUser = document.getElementById('sidebarUsernameLabel');
    if (sideAv) sideAv.src = state.profile.avatarUrl;
    if (sideUser) sideUser.textContent = '@' + state.profile.username;

    let html = '';
    if (state.activeScreen === 'beranda') html = renderBerandaScreen();
    else if (state.activeScreen === 'upload_vfx') html = renderUploadVfxScreen();
    else if (state.activeScreen === 'popup_vfx') html = renderPopupVfxScreen();
    else if (state.activeScreen === 'profil') html = renderProfilScreen();
    else if (state.activeScreen === 'reels') html = renderReelsScreen();
    else if (state.activeScreen === 'post') html = renderSeminarPostScreen();
    else if (state.activeScreen === 'komentar') html = renderCommentsScreen();

    screen.innerHTML = html;

    // Bind interactive taps inside the phone screen
    screen.querySelectorAll('[data-nav-go]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const target = el.getAttribute('data-nav-go');
        if (target && target !== state.activeScreen) {
          switchScreen(target);
        }
      });
    });

    screen.querySelectorAll('[data-prof-tab]').forEach((el) => {
      el.addEventListener('click', () => {
        state.profile.activeTab = el.getAttribute('data-prof-tab');
        saveState();
        renderPhone();
        renderInspector();
      });
    });

    const btnReelsLike = screen.querySelector('#btnToggleReelsLike');
    if (btnReelsLike) {
      btnReelsLike.addEventListener('click', () => {
        state.reels.liked = !state.reels.liked;
        saveState();
        renderPhone();
        renderInspector();
      });
    }

    const btnPostLike = screen.querySelector('#btnTogglePostLike');
    if (btnPostLike) {
      btnPostLike.addEventListener('click', () => {
        state.seminarPost.liked = !state.seminarPost.liked;
        saveState();
        renderPhone();
      });
    }

    const btnPostSave = screen.querySelector('#btnTogglePostSave');
    if (btnPostSave) {
      btnPostSave.addEventListener('click', () => {
        state.seminarPost.saved = !state.seminarPost.saved;
        saveState();
        renderPhone();
      });
    }

    screen.querySelectorAll('[data-toggle-comment-like]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.getAttribute('data-toggle-comment-like');
        const c = state.comments.list.find((item) => item.id === id);
        if (c) {
          c.liked = !c.liked;
          saveState();
          renderPhone();
        }
      });
    });

    // Story Viewer & Upload Story interactions
    screen.querySelectorAll('[data-upload-story]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('inputUploadOwnStory')?.click();
      });
    });

    screen.querySelectorAll('[data-open-story]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        anim.activeStoryId = el.getAttribute('data-open-story');
        renderPhone();
      });
    });

    const btnCloseStory = screen.querySelector('#btnCloseStoryViewer');
    if (btnCloseStory) {
      btnCloseStory.addEventListener('click', () => {
        anim.activeStoryId = null;
        renderPhone();
      });
    }

    const stepStory = (dir) => {
      const b = state.beranda;
      const ids = [
        ...(b.ownStory?.hasStory ? ['own'] : []),
        ...b.stories.map((s) => s.id)
      ];
      const idx = ids.indexOf(anim.activeStoryId);
      const next = idx + dir;
      if (next >= 0 && next < ids.length) {
        anim.activeStoryId = ids[next];
      } else {
        anim.activeStoryId = null;
      }
      renderPhone();
    };

    const btnStoryPrev = screen.querySelector('#btnStoryPrev');
    if (btnStoryPrev) btnStoryPrev.addEventListener('click', () => stepStory(-1));
    const btnStoryNext = screen.querySelector('#btnStoryNext');
    if (btnStoryNext) btnStoryNext.addEventListener('click', () => stepStory(1));
  }

  // =========================================================================
  // UPLOAD 0–100% BLUE BAR ANIMATION ENGINE (60FPS)
  // =========================================================================

  function updateUploadBarDomOnly() {
    const pct = Math.max(0, Math.min(100, Math.round(state.beranda.uploadProgress)));
    const isDone = pct >= 100;

    const bar = document.getElementById('igUploadBar');
    const fill = document.getElementById('igUploadFill');
    const pctEl = document.getElementById('igUploadPct');
    const titlePill = document.getElementById('igUploadTitlePill');
    const isClassic = (state.beranda.uploadDoneStyle || 'celebration') === 'classic';
    const wasDone = bar ? bar.classList.contains('is-done') : false;
    if (bar) {
      bar.classList.toggle('is-done', isDone);
      bar.classList.toggle('done-classic', isDone && isClassic);
    }
    if (fill) fill.style.width = pct + '%';
    if (pctEl) pctEl.textContent = (isDone && !isClassic) ? '✓ 100%' : (pct + '%');
    if (titlePill && (wasDone !== isDone || !titlePill.querySelector('svg'))) {
      const doneIcon = isClassic ? IG_ICONS.uploadArrow : IG_ICONS.uploadDoneCheck;
      titlePill.innerHTML = `${isDone ? doneIcon : IG_ICONS.uploadArrow}<span>${escapeHtml(isDone ? (state.beranda.uploadDoneText || 'Postingan Berhasil Diunggah') : (state.beranda.uploadTitleText || 'Mengunggah Postingan'))}</span>`;
    } else if (titlePill) {
      const span = titlePill.querySelector('span');
      if (span) span.textContent = isDone ? (state.beranda.uploadDoneText || 'Postingan Berhasil Diunggah') : (state.beranda.uploadTitleText || 'Mengunggah Postingan');
    }

    const slider = document.getElementById('sliderUploadProgress');
    const sliderVal = document.getElementById('sliderUploadVal');
    if (slider) slider.value = String(pct);
    if (sliderVal) sliderVal.textContent = pct + '%';
  }

  function updateUploadPlayButtons() {
    const label = anim.uploadPlaying ? '⏸ Pause' : '▶ Play 0–100%';
    ['btnQuickUploadPlay', 'hudUploadPlay', 'btnInspUploadPlay'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = label;
    });
  }

  function stopUploadAnim() {
    anim.uploadPlaying = false;
    if (anim.uploadRafId) cancelAnimationFrame(anim.uploadRafId);
    anim.uploadRafId = null;
    updateUploadPlayButtons();
  }

  function startUploadAnim() {
    if (state.activeScreen !== 'beranda' && state.activeScreen !== 'upload_vfx' && state.activeScreen !== 'popup_vfx') {
      switchScreen('beranda');
    }
    if (state.activeScreen === 'beranda' && !state.beranda.showUploadBar) {
      state.beranda.showUploadBar = true;
      renderPhone();
    }
    const startPct = Math.max(0, Math.min(100, Number(state.beranda.uploadStartPct ?? 0)));
    const endPct = Math.max(startPct, Math.min(100, Number(state.beranda.uploadEndPct ?? 100)));
    const span = Math.max(0.1, endPct - startPct);

    if (state.beranda.uploadProgress < startPct || state.beranda.uploadProgress >= endPct) {
      state.beranda.uploadProgress = startPct;
    }
    anim.uploadPlaying = true;
    anim.uploadLastTs = performance.now();
    updateUploadPlayButtons();

    function step(ts) {
      if (!anim.uploadPlaying) return;
      const dt = (ts - anim.uploadLastTs) / 1000;
      anim.uploadLastTs = ts;
      const duration = Math.max(0.5, Number(state.beranda.uploadDurationSec) || 8);
      state.beranda.uploadProgress += (dt / duration) * span;

      if (state.beranda.uploadProgress >= endPct) {
        if (state.beranda.uploadLoop) {
          state.beranda.uploadProgress = startPct;
        } else {
          state.beranda.uploadProgress = endPct;
          updateUploadBarDomOnly();
          stopUploadAnim();
          saveState();
          showToast(`Upload mencapai ${Math.round(endPct)}% selesai!`);
          return;
        }
      }
      updateUploadBarDomOnly();
      anim.uploadRafId = requestAnimationFrame(step);
    }
    anim.uploadRafId = requestAnimationFrame(step);
  }

  function toggleUploadAnim() {
    if (anim.uploadPlaying) stopUploadAnim();
    else startUploadAnim();
  }

  function resetUploadAnim() {
    stopUploadAnim();
    const startPct = Math.max(0, Math.min(100, Number(state.beranda.uploadStartPct ?? 0)));
    state.beranda.uploadProgress = startPct;
    updateUploadBarDomOnly();
    saveState();
  }

  // =========================================================================
  // LIVE COMMENT POP-IN SIMULATION (FOR FILMING VIRAL MOMENTS)
  // =========================================================================

  function stopLiveComments() {
    anim.liveCommentPlaying = false;
    clearInterval(anim.liveCommentTimer);
    anim.liveCommentTimer = null;
    anim.liveCommentVisibleCount = null;
  }

  function startLiveCommentsSimulation() {
    if (state.activeScreen !== 'komentar') {
      switchScreen('komentar');
    }
    stopLiveComments();
    state.comments.emptyState = false;
    anim.liveCommentPlaying = true;
    anim.liveCommentVisibleCount = 0;
    renderPhone();

    const interval = Math.max(350, Number(state.comments.autoPlayIntervalMs) || 1200);
    anim.liveCommentTimer = setInterval(() => {
      if (anim.liveCommentVisibleCount < state.comments.list.length) {
        anim.liveCommentVisibleCount += 1;
        renderPhone();
        const scroller = document.getElementById('igCommentsScroll');
        if (scroller) scroller.scrollTop = scroller.scrollHeight;
      } else {
        clearInterval(anim.liveCommentTimer);
        anim.liveCommentPlaying = false;
        anim.liveCommentVisibleCount = null;
        showToast('Semua komentar telah masuk!');
      }
    }, interval);
  }

  // =========================================================================
  // FOLLOWER GROWTH SIMULATION (10,0 RB -> 10,8 RB)
  // =========================================================================

  function animateFollowersRising() {
    clearInterval(anim.followerTimer);
    if (state.activeScreen !== 'profil') switchScreen('profil');
    let count = 10000;
    const target = 10850;
    anim.followerTimer = setInterval(() => {
      count += Math.floor(Math.random() * 45) + 22;
      if (count >= target) {
        count = target;
        clearInterval(anim.followerTimer);
        state.profile.followersCount = '10,8 RB';
        saveState();
        renderPhone();
        renderInspector();
        showToast('Simulasi follower naik selesai!');
        return;
      }
      const formatted = count.toLocaleString('id-ID');
      const el = document.getElementById('igProfileFollowerNum');
      if (el) el.textContent = formatted;
    }, 110);
  }

  // =========================================================================
  // AUTOMATED FILM SEQUENCE ENGINE (DETERMINISTIC VIRTUAL CLOCK)
  // =========================================================================

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function easeOutCubic(t) {
    const u = clamp01(t);
    return 1 - Math.pow(1 - u, 3);
  }

  function easeInOutCubic(t) {
    const u = clamp01(t);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  }

  function getSequenceTimeline(seq = state.sequence) {
    const s = seq || {};
    const numOr = (val, def) => {
      if (val === '' || val === null || val === undefined) return def;
      const n = Number(val);
      return Number.isNaN(n) ? def : Math.max(0, n);
    };
    const rawPhases = [
      { key: 'berandaHold', label: '1/10 · Diam di Beranda', dur: numOr(s.berandaHoldSec, 2.5) },
      { key: 'transBerandaToProf', label: '2/10 · Transisi Beranda → Profil', dur: numOr(s.transBerandaToProfSec, 0.6) },
      { key: 'profileHold', label: '3/10 · Diam di Profil', dur: numOr(s.profileHoldSec, 3.0) },
      { key: 'profileScroll', label: '4/10 · Scroll Grid Profil', dur: numOr(s.profileScrollSec, 2.5) },
      { key: 'profileGridHold', label: '5/10 · Diam Lihat Views', dur: numOr(s.profileGridHoldSec, 2.0) },
      { key: 'transOpenPost', label: '6/10 · Transisi Buka Postingan', dur: numOr(s.transOpenPostSec, 0.6) },
      { key: 'postHold', label: '7/10 · Diam di Postingan', dur: numOr(s.postHoldSec, 2.5) },
      { key: 'transOpenComments', label: '8/10 · Transisi Buka Komentar', dur: numOr(s.transOpenCommentsSec, 0.6) },
      { key: 'commentsScroll', label: '9/10 · Scroll Komentar', dur: numOr(s.commentsScrollSec, 2.8) },
      { key: 'commentsEndHold', label: '10/10 · Sorot Komentar Baik', dur: numOr(s.commentsEndHoldSec, 3.0) }
    ];
    let cursor = 0;
    const phases = rawPhases.map((ph) => {
      const start = cursor;
      cursor += ph.dur;
      return { ...ph, start, end: cursor };
    });
    return {
      phases,
      totalDurationSec: Math.max(0.04, Number(cursor.toFixed(3)))
    };
  }

  function smoothScrollEl(el, toTop, durationMs) {
    if (!el) return;
    if (anim.seqRafId) cancelAnimationFrame(anim.seqRafId);
    const startTop = el.scrollTop;
    const diff = toTop - startTop;
    const dur = Math.max(150, durationMs);
    const startTime = performance.now();

    function tick(now) {
      if (!anim.seqPlaying) return;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / dur);
      el.scrollTop = startTop + diff * easeInOutCubic(progress);
      if (progress < 1) {
        anim.seqRafId = requestAnimationFrame(tick);
      }
    }
    anim.seqRafId = requestAnimationFrame(tick);
  }

  function updateSequenceStatusUI(statusText = '') {
    const hudPill = document.getElementById('hudSeqStatus');
    const hudBtn = document.getElementById('hudSeqPlay');
    const quickBtn = document.getElementById('btnQuickSequencePlay');
    const inspBtn = document.getElementById('btnPlaySequenceInsp');

    if (hudPill) {
      hudPill.style.display = anim.seqPlaying ? 'inline-block' : 'none';
      hudPill.textContent = statusText || 'Sequence berjalan...';
    }
    const label = anim.seqPlaying ? '⏹ Stop Sequence' : '🎞️ Putar Sequence Full';
    if (hudBtn) hudBtn.textContent = anim.seqPlaying ? '⏹ Stop (S)' : '🎞️ Putar Sequence (S)';
    if (quickBtn) quickBtn.textContent = label;
    if (inspBtn) inspBtn.textContent = label;
  }

  function stopFullSequence(silent = false) {
    anim.seqPlaying = false;
    anim.seqTimers.forEach((id) => clearTimeout(id));
    anim.seqTimers = [];
    if (anim.seqRafId) cancelAnimationFrame(anim.seqRafId);
    anim.seqRafId = null;
    const screen = document.getElementById('phoneScreen');
    if (screen && !renderState.active) {
      screen.classList.remove('is-offline-render');
    }
    updateSequenceStatusUI('');
    if (!silent) showToast('Sequence dihentikan.');
  }

  function setActiveScreenOnly(screenName) {
    state.activeScreen = screenName;
    document.querySelectorAll('#assetTabs .asset-tab-btn').forEach((btn) => {
      const ds = btn.getAttribute('data-screen');
      btn.classList.toggle('active', ds === screenName);
    });
    renderPhone();
  }

  function renderSequenceAtTime(tSeconds, isOfflineRender = false) {
    const seq = state.sequence;
    const tl = getSequenceTimeline(seq);
    const t = Math.max(0, Math.min(tl.totalDurationSec, Number(tSeconds) || 0));
    const screen = document.getElementById('phoneScreen');
    if (screen) {
      screen.classList.toggle('is-offline-render', !!isOfflineRender);
    }

    const nonZeroPhases = tl.phases.filter((ph) => ph.dur > 0);
    let activePhase = nonZeroPhases.find((ph) => t < ph.end);
    let isAtVeryEnd = false;
    if (!activePhase) {
      activePhase = nonZeroPhases[nonZeroPhases.length - 1] || tl.phases[tl.phases.length - 1];
      isAtVeryEnd = true;
    }

    const p = activePhase.dur > 0
      ? (isAtVeryEnd ? 1 : clamp01((t - activePhase.start) / activePhase.dur))
      : 1;
    const e = easeInOutCubic(p);
    const eo = easeOutCubic(p);

    const ensureSeqScreen = (targetScreen, spotlightId = null) => {
      const needsReRender =
        !screen ||
        !screen.firstElementChild ||
        state.activeScreen !== targetScreen ||
        anim.seqSpotlightCommentId !== spotlightId ||
        (targetScreen === 'profil' && state.profile.activeTab !== 'grid') ||
        (targetScreen === 'komentar' && (state.comments.emptyState || anim.liveCommentVisibleCount !== null));

      if (needsReRender) {
        if (targetScreen === 'profil') state.profile.activeTab = 'grid';
        if (targetScreen === 'komentar') {
          state.comments.emptyState = false;
          anim.liveCommentVisibleCount = null;
        }
        anim.seqSpotlightCommentId = spotlightId;
        setActiveScreenOnly(targetScreen);
      }
    };

    const clearTransientViewport = () => {
      if (!screen) return;
      const vp = screen.querySelector('.ig-viewport');
      if (vp) {
        vp.style.opacity = '';
        vp.style.transform = '';
      }
      screen.querySelectorAll('.ig-nav-item, .grid-tile').forEach((el) => {
        el.style.transform = '';
        el.style.filter = '';
      });
      const bd = screen.querySelector('.comments-backdrop');
      const sh = screen.querySelector('.comments-sheet');
      if (bd) bd.style.opacity = '';
      if (sh) sh.style.transform = '';
    };

    const applyUploadPct = (pctVal) => {
      if (seq.playUploadInSequence && !state.beranda.showUploadBar) {
        state.beranda.showUploadBar = true;
        renderPhone();
      }
      state.beranda.uploadProgress = pctVal;
      updateUploadBarDomOnly();
      const fill = document.getElementById('igUploadFill');
      if (fill) fill.style.transition = 'none';
    };

    const sPct = Math.max(0, Math.min(100, Number(seq.uploadStartPct ?? state.beranda.uploadStartPct ?? 0)));
    const ePct = Math.max(sPct, Math.min(100, Number(seq.uploadEndPct ?? state.beranda.uploadEndPct ?? 100)));
    const postTargetScreen = seq.postTarget === 'reels' ? 'reels' : 'post';

    switch (activePhase.key) {
      case 'berandaHold': {
        ensureSeqScreen('beranda', null);
        clearTransientViewport();
        if (seq.playUploadInSequence) {
          applyUploadPct(sPct + (ePct - sPct) * p);
        }
        break;
      }
      case 'transBerandaToProf': {
        if (p < 0.28) {
          ensureSeqScreen('beranda', null);
          clearTransientViewport();
          if (seq.playUploadInSequence) applyUploadPct(ePct);
          const pressScale = 1 - 0.14 * Math.sin((p / 0.28) * Math.PI);
          const navProf = screen?.querySelector('.ig-nav-item[data-nav-go="profil"]');
          if (navProf) navProf.style.transform = `scale(${pressScale.toFixed(4)})`;
          const vp = screen?.querySelector('.ig-viewport');
          if (vp && p > 0.14) {
            vp.style.opacity = (1 - 0.25 * clamp01((p - 0.14) / 0.14)).toFixed(4);
          }
        } else {
          ensureSeqScreen('profil', null);
          const scroller = document.getElementById('igProfileScroll');
          if (scroller) scroller.scrollTop = 0;
          const sub = easeOutCubic((p - 0.28) / 0.72);
          const vp = screen?.querySelector('.ig-viewport');
          if (vp) {
            vp.style.opacity = (0.25 + 0.75 * sub).toFixed(4);
            vp.style.transform = `translateX(${((1 - sub) * 34).toFixed(2)}px)`;
          }
        }
        break;
      }
      case 'profileHold': {
        ensureSeqScreen('profil', null);
        clearTransientViewport();
        const scroller = document.getElementById('igProfileScroll');
        if (scroller) scroller.scrollTop = 0;
        break;
      }
      case 'profileScroll': {
        ensureSeqScreen('profil', null);
        clearTransientViewport();
        const scroller = document.getElementById('igProfileScroll');
        if (scroller) {
          const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
          scroller.scrollTop = e * maxScroll;
        }
        break;
      }
      case 'profileGridHold': {
        ensureSeqScreen('profil', null);
        clearTransientViewport();
        const scroller = document.getElementById('igProfileScroll');
        if (scroller) {
          scroller.scrollTop = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        }
        break;
      }
      case 'transOpenPost': {
        if (p < 0.28) {
          ensureSeqScreen('profil', null);
          clearTransientViewport();
          const scroller = document.getElementById('igProfileScroll');
          if (scroller) scroller.scrollTop = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
          const tileSel = postTargetScreen === 'reels' ? '.grid-tile[data-nav-go="reels"]' : '.grid-tile[data-nav-go="post"]';
          const tile = screen?.querySelector(tileSel) || screen?.querySelector('.grid-tile');
          if (tile) {
            const pulse = Math.sin((p / 0.28) * Math.PI);
            tile.style.transform = `scale(${(1 - 0.08 * pulse).toFixed(4)})`;
            tile.style.filter = `brightness(${(1 - 0.22 * pulse).toFixed(3)})`;
          }
        } else {
          ensureSeqScreen(postTargetScreen, null);
          clearTransientViewport();
          const sub = easeOutCubic((p - 0.28) / 0.72);
          const vp = screen?.querySelector('.ig-viewport');
          if (vp) {
            vp.style.opacity = (0.2 + 0.8 * sub).toFixed(4);
            vp.style.transform = `scale(${(0.92 + 0.08 * sub).toFixed(4)})`;
          }
        }
        break;
      }
      case 'postHold': {
        ensureSeqScreen(postTargetScreen, null);
        clearTransientViewport();
        break;
      }
      case 'transOpenComments': {
        ensureSeqScreen('komentar', null);
        clearTransientViewport();
        const scroller = document.getElementById('igCommentsScroll');
        if (scroller) scroller.scrollTop = 0;
        const bd = screen?.querySelector('.comments-backdrop');
        const sh = screen?.querySelector('.comments-sheet');
        if (bd) bd.style.opacity = eo.toFixed(4);
        if (sh) sh.style.transform = `translateY(${((1 - eo) * 100).toFixed(2)}%)`;
        break;
      }
      case 'commentsScroll': {
        ensureSeqScreen('komentar', null);
        clearTransientViewport();
        const scroller = document.getElementById('igCommentsScroll');
        if (scroller) {
          const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
          const targetEl = scroller.querySelector(`[data-comment-id="${seq.commentsTargetId}"]`);
          const destTop = targetEl
            ? Math.max(0, Math.min(maxScroll, targetEl.offsetTop - 90))
            : maxScroll;
          scroller.scrollTop = e * destTop;
        }
        break;
      }
      case 'commentsEndHold': {
        ensureSeqScreen('komentar', seq.commentsTargetId);
        clearTransientViewport();
        const scroller = document.getElementById('igCommentsScroll');
        if (scroller) {
          const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
          const targetEl = scroller.querySelector(`[data-comment-id="${seq.commentsTargetId}"]`);
          const destTop = targetEl
            ? Math.max(0, Math.min(maxScroll, targetEl.offsetTop - 90))
            : maxScroll;
          scroller.scrollTop = destTop;
        }
        break;
      }
    }

    if (anim.seqPlaying && !isOfflineRender) {
      updateSequenceStatusUI(`${activePhase.label} (${t.toFixed(1)}/${tl.totalDurationSec.toFixed(1)}s)`);
    }
    return { activePhase, progress: p, t, totalDurationSec: tl.totalDurationSec };
  }

  function startFullSequence() {
    stopFullSequence(true);
    stopUploadAnim();
    stopLiveComments();
    anim.seqPlaying = true;
    anim.seqSpotlightCommentId = null;

    const seq = state.sequence;
    if (seq.playUploadInSequence) {
      const sPct = Math.max(0, Math.min(100, Number(seq.uploadStartPct ?? state.beranda.uploadStartPct ?? 0)));
      const ePct = Math.max(sPct, Math.min(100, Number(seq.uploadEndPct ?? state.beranda.uploadEndPct ?? 100)));
      state.beranda.uploadStartPct = sPct;
      state.beranda.uploadEndPct = ePct;
      state.beranda.uploadProgress = sPct;
    }

    const tl = getSequenceTimeline(seq);
    const startTs = performance.now();

    function step(now) {
      if (!anim.seqPlaying) return;
      const elapsedSec = (now - startTs) / 1000;
      if (elapsedSec >= tl.totalDurationSec) {
        renderSequenceAtTime(tl.totalDurationSec, false);
        stopFullSequence(true);
        showToast(`Sequence adegan selesai (${tl.totalDurationSec.toFixed(1)} dtk)!`);
        return;
      }
      renderSequenceAtTime(elapsedSec, false);
      anim.seqRafId = requestAnimationFrame(step);
    }

    renderSequenceAtTime(0, false);
    anim.seqRafId = requestAnimationFrame(step);
  }

  function toggleFullSequence() {
    if (anim.seqPlaying) stopFullSequence();
    else startFullSequence();
  }

  // =========================================================================
  // RIGHT INSPECTOR RENDERERS (CONTEXTUAL PER SCREEN)
  // =========================================================================

  function renderInspector() {
    const panel = document.getElementById('inspectorPanel');
    if (anim.inspectorMode === 'sequence') {
      renderSequenceInspector(panel);
      return;
    }
    if (anim.inspectorMode === 'projects') {
      renderProjectsInspector(panel);
      return;
    }
    if (state.activeScreen === 'beranda') renderBerandaInspector(panel);
    else if (state.activeScreen === 'upload_vfx') renderUploadVfxInspector(panel);
    else if (state.activeScreen === 'popup_vfx') renderPopupVfxInspector(panel);
    else if (state.activeScreen === 'profil') renderProfilInspector(panel);
    else if (state.activeScreen === 'reels') renderReelsInspector(panel);
    else if (state.activeScreen === 'post') renderSeminarPostInspector(panel);
    else if (state.activeScreen === 'komentar') renderCommentsInspector(panel);
    else if (state.activeScreen === 'vfx_studio') renderVfxStudioInspector(panel);
  }

  async function renderProjectsInspector(panel) {
    panel.innerHTML = `<div class="panel-card"><div class="panel-card-title">Memuat Projek Tersimpan...</div></div>`;
    const projects = await idbListProjects();

    panel.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">Simpan Projek di Aplikasi</div>
        <p class="hint-text">
          Semua perubahan (foto, teks, komentar, poster) disimpan langsung di dalam aplikasi Instadream Studio — tidak perlu unduh file ke komputer.
        </p>

        ${state._activeProjectName ? `
          <div style="background:#0e1117; border:1px solid rgba(56,189,248,0.35); border-radius:8px; padding:8px 10px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
            <div style="min-width:0;">
              <div style="font-size:10.5px; color:#38bdf8; font-weight:700;">PROJEK AKTIF</div>
              <div style="font-size:12.5px; font-weight:700; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(state._activeProjectName)}</div>
            </div>
            <button class="studio-btn primary sm" id="btnUpdateActiveProj">💾 Simpan Perubahan</button>
          </div>
        ` : ''}

        <div class="field">
          <label>Simpan Sebagai Projek Baru</label>
          <div style="display:flex; gap:6px;">
            <input type="text" id="inpNewProjectName" placeholder="Contoh: Scene Seminar Take 1" value="${escapeHtml(state._activeProjectName || `Projek @${state.profile.username}`)}" />
            <button class="studio-btn primary sm" id="btnCreateNewProj" style="white-space:nowrap;">+ Simpan Baru</button>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-card-title">
          <span>Daftar Projek Tersimpan (${projects.length})</span>
        </div>
        ${projects.length === 0 ? `
          <p class="hint-text">Belum ada slot projek tersimpan. Klik <b>+ Simpan Baru</b> atau <b>💾 Simpan Projek</b> di bar atas.</p>
        ` : `
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${projects.map((pr) => {
              const dt = new Date(pr.updatedAt || Date.now());
              const timeStr = dt.toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
              const isCur = state._activeProjectId === pr.id;
              return `
                <div class="comment-editor-card" style="padding:9px; ${isCur ? 'border-color:#0095f6;' : ''}">
                  <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
                    <div style="min-width:0;">
                      <strong style="font-size:12.5px;">${escapeHtml(pr.name)}</strong>
                      <div style="font-size:10.5px; color:var(--studio-muted);">Disimpan: ${timeStr}</div>
                    </div>
                    <div class="mini-icon-actions">
                      <button class="mini-btn" data-proj-load="${pr.id}" title="Buka projek ini">📂 Buka</button>
                      <button class="mini-btn" data-proj-overwrite="${pr.id}" title="Timpa dengan perubahan sekarang">💾 Update</button>
                      <button class="mini-btn del" data-proj-del="${pr.id}" title="Hapus projek">✕</button>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      <div class="panel-card">
        <div class="panel-card-title">Simpan ke File Repo (Terpisah &amp; Bisa Dihapus)</div>
        <p class="hint-text">
          Menyimpan perubahan ke file terpisah <code>project-save.json</code> di folder localhost agar ikut terbawa ke GitHub/device lain, tanpa mengubah kode sumber utama.
        </p>
        <div style="display:flex; flex-direction:column; gap:6px;">
          <button class="studio-btn primary sm" id="btnSaveRepoFile" style="justify-content:center;">💾 Simpan ke project-save.json</button>
          <div style="display:flex; gap:6px;">
            <button class="studio-btn sm" id="btnLoadRepoFile" style="flex:1; justify-content:center;">📂 Muat dari File</button>
            <button class="studio-btn danger sm" id="btnDelRepoFile" style="flex:1; justify-content:center;">🗑 Hapus File</button>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-card-title">Cadangan Eksternal (Opsional)</div>
        <div style="display:flex; gap:6px;">
          <button class="studio-btn sm" id="btnExportJson" style="flex:1; justify-content:center;">⬇ Ekspor .JSON</button>
          <label class="studio-btn sm" style="flex:1; justify-content:center; cursor:pointer;">
            ⬆ Impor .JSON
            <input type="file" id="inputImportJson" accept=".json" hidden />
          </label>
        </div>
      </div>
    `;

    panel.querySelector('#btnUpdateActiveProj')?.addEventListener('click', () => {
      saveCurrentToProject(state._activeProjectId, state._activeProjectName);
    });

    panel.querySelector('#btnCreateNewProj')?.addEventListener('click', () => {
      const name = panel.querySelector('#inpNewProjectName')?.value.trim() || `Projek @${state.profile.username}`;
      saveCurrentToProject('proj_' + Date.now(), name);
    });

    panel.querySelectorAll('[data-proj-load]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-proj-load');
        const found = projects.find((x) => x.id === id);
        if (!found || !found.data) return;
        state = mergeDeep(deepClone(DEFAULT_STATE), found.data);
        state._activeProjectId = found.id;
        state._activeProjectName = found.name;
        saveState();
        document.querySelectorAll('[data-theme-pick]').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-theme-pick') === state.theme);
        });
        const inpAppName = document.getElementById('inputAppName');
        if (inpAppName) inpAppName.value = state.appName || 'Instadream';
        switchScreen(state.activeScreen || 'beranda');
        showToast(`Projek "${found.name}" dibuka!`);
      });
    });

    panel.querySelectorAll('[data-proj-overwrite]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-proj-overwrite');
        const found = projects.find((x) => x.id === id);
        if (!found) return;
        saveCurrentToProject(found.id, found.name);
      });
    });

    panel.querySelectorAll('[data-proj-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-proj-del');
        await idbDeleteProjectRecord(id);
        if (state._activeProjectId === id) {
          state._activeProjectId = null;
          state._activeProjectName = '';
          saveState();
        }
        renderInspector();
        showToast('Projek dihapus.');
      });
    });

    panel.querySelector('#btnSaveRepoFile')?.addEventListener('click', async () => {
      try {
        const clone = deepClone(state);
        clone._savedAt = Date.now();
        const resp = await fetch('/api/save-project-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(clone)
        });
        if (!resp.ok) throw new Error('Server tidak mendukung simpan file');
        showToast('Perubahan disimpan ke project-save.json (siap masuk repo GitHub)!');
      } catch (e) {
        showToast('Gagal menulis ke localhost (pastikan pakai Jalankan-Server-Lokal.bat).');
      }
    });

    panel.querySelector('#btnLoadRepoFile')?.addEventListener('click', async () => {
      try {
        const resp = await fetch('./project-save.json?t=' + Date.now());
        if (!resp.ok) throw new Error('File project-save.json tidak ditemukan');
        const data = await resp.json();
        state = mergeDeep(deepClone(DEFAULT_STATE), data);
        saveState();
        switchScreen(state.activeScreen || 'beranda');
        showToast('Berhasil memuat projek dari project-save.json!');
      } catch (e) {
        showToast('File project-save.json belum ada atau sudah dihapus.');
      }
    });

    panel.querySelector('#btnDelRepoFile')?.addEventListener('click', async () => {
      try {
        const resp = await fetch('/api/save-project-file', { method: 'DELETE' });
        if (!resp.ok) throw new Error('Gagal hapus');
        showToast('File project-save.json berhasil dihapus dari folder!');
      } catch (e) {
        showToast('Gagal menghapus project-save.json.');
      }
    });

    panel.querySelector('#btnExportJson')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(getCleanStateSnapshot(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `instadream-${state.profile.username}-preset.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('File JSON berhasil diekspor!');
    });

    panel.querySelector('#inputImportJson')?.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          state = mergeDeep(deepClone(DEFAULT_STATE), parsed);
          saveState();
          switchScreen(state.activeScreen || 'beranda');
          showToast('File JSON berhasil dimuat!');
        } catch (err) {
          showToast('File JSON tidak valid.');
        }
      };
      reader.readAsText(file);
    });
  }

  function renderPopupVfxInspector(panel) {
    const pv = state.popupVfx;
    panel.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">Aset Pop-Up Terpisah (VFX Grafis Film)</div>
        <p class="hint-text">
          Pilih elemen UI satu per satu di atas Greenscreen/Bluescreen untuk dijadikan motion graphics di film Anda (bisa langsung di-render <b>4K 25fps</b>!).
        </p>

        <div class="field">
          <label>Pilih Aset yang Muncul</label>
          <select id="selPopupAsset">
            <option value="notif_love" ${pv.assetType === 'notif_love' ? 'selected' : ''}>❤️ Pop-Up Notifikasi Love / Komen / Follow</option>
            <option value="notif_dm" ${pv.assetType === 'notif_dm' ? 'selected' : ''}>✉️ Pop-Up Notifikasi DM Masuk</option>
            <option value="views_badge" ${pv.assetType === 'views_badge' ? 'selected' : ''}>▶️ Pop-Up Badge Views Viral</option>
            <option value="comment_card" ${pv.assetType === 'comment_card' ? 'selected' : ''}>💬 Pop-Up 1 Kartu Komentar Baik (1-by-1)</option>
            <option value="comment_cascade" ${pv.assetType === 'comment_cascade' ? 'selected' : ''}>⬇️ Pop-Up Komentar Dorong ke Bawah</option>
            <option value="comment_cascade_down" ${pv.assetType === 'comment_cascade_down' ? 'selected' : ''}>⬇️ Pop-Up Komentar Stay Atas (Lanjut Bawah)</option>
            <option value="comments_sheet_popup" ${pv.assetType === 'comments_sheet_popup' ? 'selected' : ''}>📋 Pop-Up Kolom Komentar Full (Tanpa Feed)</option>
            <option value="follower_card" ${pv.assetType === 'follower_card' ? 'selected' : ''}>📈 Pop-Up Follower Naik (10,4 RB)</option>
            <option value="upload_bar" ${pv.assetType === 'upload_bar' ? 'selected' : ''}>📤 Pop-Up Upload Terbaru (0–100%)</option>
            <option value="upload_bar_wide" ${pv.assetType === 'upload_bar_wide' ? 'selected' : ''}>📤 Pop-Up Upload Memanjang 1 Baris (Wide)</option>
            <option value="profile_popup" ${pv.assetType === 'profile_popup' ? 'selected' : ''}>👤 Pop-Up Profil Akun (@aninditasafitri)</option>
            <option value="seminar_post_popup" ${pv.assetType === 'seminar_post_popup' ? 'selected' : ''}>🖼️ Pop-Up Postingan Seminar Tersendiri</option>
          </select>
        </div>

        ${(pv.assetType === 'comment_cascade' || pv.assetType === 'comment_cascade_down') ? `
          <div class="field-row">
            <div class="field">
              <label>Total Durasi Muncul → Hilang (dtk)</label>
              <input type="number" id="inpCascadeTotalSec" min="2.5" max="30" step="0.5" value="${Number(pv.cascadeTotalSec) || 7.0}" />
            </div>
            <div class="field">
              <label>Animasi Hilang (Out)</label>
              <select id="selCascadeOutStyle">
                <option value="fade_left" ${(pv.cascadeOutStyle || 'fade_left') === 'fade_left' ? 'selected' : ''}>Fade ke Samping Kiri</option>
                <option value="collapse_point" ${pv.cascadeOutStyle === 'collapse_point' ? 'selected' : ''}>Hilang ke Satu Titik</option>
              </select>
            </div>
          </div>
          <button class="studio-btn primary" id="btnPlayCascade" style="justify-content:center;">
            ▶ Putar Animasi Komentar (${pv.assetType === 'comment_cascade_down' ? 'Stay Atas -> Lanjut Bawah' : 'Dorong ke Bawah'})
          </button>
        ` : `
          <div class="field">
            <label>Gaya Animasi Pop-Up</label>
            <div class="segmented">
              <button class="seg-btn ${pv.animStyle === 'bounce' ? 'active' : ''}" data-pv-anim="bounce">Bounce</button>
              <button class="seg-btn ${pv.animStyle === 'slide_up' ? 'active' : ''}" data-pv-anim="slide_up">Slide Naik</button>
              <button class="seg-btn ${pv.animStyle === 'zoom' ? 'active' : ''}" data-pv-anim="zoom">Zoom</button>
              <button class="seg-btn ${pv.animStyle === 'pulse' ? 'active' : ''}" data-pv-anim="pulse">Pulse</button>
            </div>
          </div>

          <button class="studio-btn primary" id="btnReplayPopupAnim" style="justify-content:center;">
            ▶ Putar Ulang Animasi Pop-Up
          </button>
          ${(pv.assetType === 'upload_bar' || pv.assetType === 'upload_bar_wide') ? `
            <button class="studio-btn sm" id="btnPvPlayUpload" style="justify-content:center;">
              📤 Putar Animasi Upload 0→100%
            </button>
          ` : ''}
        `}

        <div class="field">
          <label>Latar Belakang (Keying / PNG Transparan)</label>
          <div class="segmented">
            <button class="seg-btn green-seg ${pv.bgMode === 'greenscreen' ? 'active' : ''}" data-pv-bg="greenscreen">Green</button>
            <button class="seg-btn ${pv.bgMode === 'bluescreen' ? 'active' : ''}" data-pv-bg="bluescreen">Blue</button>
            <button class="seg-btn ${pv.bgMode === 'black' ? 'active' : ''}" data-pv-bg="black">Hitam</button>
            <button class="seg-btn ${pv.bgMode === 'transparent' ? 'active' : ''}" data-pv-bg="transparent">Transparan</button>
          </div>
        </div>

        <div style="display:flex; gap:6px;">
          <button class="studio-btn record-btn sm" id="btnPopupRenderVideo4K" style="flex:1; justify-content:center;">
            🎬 Video 4K 25fps
          </button>
          <button class="studio-btn sm" id="btnExportPopupPng" style="flex:1; justify-content:center;">
            📸 PNG 4K
          </button>
        </div>

        <div class="field">
          <label>Posisi Aset</label>
          <div class="segmented">
            <button class="seg-btn ${pv.position === 'top' ? 'active' : ''}" data-pv-pos="top">Atas</button>
            <button class="seg-btn ${pv.position === 'center' ? 'active' : ''}" data-pv-pos="center">Tengah</button>
            <button class="seg-btn ${pv.position === 'bottom' ? 'active' : ''}" data-pv-pos="bottom">Bawah</button>
          </div>
        </div>

        <div class="field">
          <label>Ukuran Aset <span class="range-val" id="pvScaleVal">${Number(pv.scale || 1.25).toFixed(2)}×</span></label>
          <div class="range-row">
            <input type="range" id="sliderPvScale" min="0.8" max="1.65" step="0.05" value="${pv.scale || 1.25}" />
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-card-title">Edit Teks Aset Pop-Up</div>
        ${pv.assetType === 'notif_love' ? `
          <div class="field-row-3">
            <div class="field"><label>Love</label><input type="text" id="inpPvLikes" value="${escapeHtml(pv.notifLikes)}" /></div>
            <div class="field"><label>Komen</label><input type="text" id="inpPvComms" value="${escapeHtml(pv.notifComments)}" /></div>
            <div class="field"><label>Follow</label><input type="text" id="inpPvFollows" value="${escapeHtml(pv.notifFollows)}" /></div>
          </div>
        ` : pv.assetType === 'notif_dm' ? `
          <div class="field"><label>Pengirim DM</label><input type="text" id="inpPvDmSender" value="${escapeHtml(pv.dmSender)}" /></div>
          <div class="field"><label>Isi Pesan DM</label><textarea id="inpPvDmText">${escapeHtml(pv.dmText)}</textarea></div>
        ` : pv.assetType === 'comment_card' ? `
          <div class="field">
            <label>Pilih Komentar yang Ditampilkan</label>
            <select id="selPvComment">
              ${state.comments.list.map((c, i) => `
                <option value="${c.id}" ${pv.commentId === c.id ? 'selected' : ''}>#${i + 1} @${escapeHtml(c.username)}</option>
              `).join('')}
            </select>
          </div>
        ` : pv.assetType === 'follower_card' ? `
          <div class="field"><label>Teks Follower</label><input type="text" id="inpPvFollowerLabel" value="${escapeHtml(pv.followerLabel)}" /></div>
        ` : (pv.assetType === 'upload_bar' || pv.assetType === 'upload_bar_wide') ? `
          <div class="field">
            <label>Tema Warna Kartu Upload (Versi Upload VFX)</label>
            <div class="segmented">
              <button class="seg-btn ${(state.beranda.uploadCardTheme || 'blend') === 'blend' ? 'active' : ''}" data-pv-up-theme="blend">Hitam</button>
              <button class="seg-btn ${state.beranda.uploadCardTheme === 'soft' ? 'active' : ''}" data-pv-up-theme="soft">Gelap</button>
              <button class="seg-btn ${state.beranda.uploadCardTheme === 'card' ? 'active' : ''}" data-pv-up-theme="card">Abu</button>
              <button class="seg-btn ${state.beranda.uploadCardTheme === 'custom' ? 'active' : ''}" data-pv-up-theme="custom">Kustom</button>
            </div>
          </div>
          ${state.beranda.uploadCardTheme === 'custom' ? `
            <div class="field"><label>Warna Kustom Kartu</label><input type="color" id="inpPvUpCustomBg" value="${state.beranda.uploadCardCustomBg || '#121316'}" style="height:30px; padding:2px;" /></div>
          ` : ''}
          <div class="field-row">
            <div class="field"><label>Durasi Upload (dtk)</label><input type="number" id="inpPvUpDur" min="1" max="30" step="0.5" value="${state.beranda.uploadDurationSec || 8}" /></div>
            <div class="field"><label>Gaya Selesai</label>
              <select id="selPvUpDoneStyle">
                <option value="celebration" ${(state.beranda.uploadDoneStyle || 'celebration') === 'celebration' ? 'selected' : ''}>Celebration Hijau</option>
                <option value="classic" ${state.beranda.uploadDoneStyle === 'classic' ? 'selected' : ''}>Klasik</option>
              </select>
            </div>
          </div>
        ` : `
          <p class="hint-text">Teks/angka mengikuti pengaturan di tab Reels / Upload.</p>
        `}
      </div>
    `;

    panel.querySelector('#selPopupAsset').addEventListener('change', (e) => {
      stopCommentCascade();
      anim.cascadeVisibleCount = null;
      pv.assetType = e.target.value; anim.popupReplayKey += 1; saveState(); renderPhone(); renderInspector();
    });
    panel.querySelectorAll('[data-pv-anim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pv.animStyle = btn.getAttribute('data-pv-anim'); anim.popupReplayKey += 1; saveState(); renderPhone(); renderInspector();
      });
    });
    panel.querySelector('#btnReplayPopupAnim')?.addEventListener('click', () => {
      anim.popupReplayKey += 1; renderPhone();
    });
    panel.querySelector('#btnPvPlayUpload')?.addEventListener('click', () => {
      resetUploadAnim();
      startUploadAnim();
    });
    panel.querySelector('#inpCascadeTotalSec')?.addEventListener('input', (e) => {
      pv.cascadeTotalSec = Math.max(2.5, parseFloat(e.target.value) || 7.0);
      saveState();
    });
    panel.querySelector('#selCascadeOutStyle')?.addEventListener('change', (e) => {
      pv.cascadeOutStyle = e.target.value;
      saveState();
    });
    panel.querySelector('#btnPlayCascade')?.addEventListener('click', startCommentCascade);
    panel.querySelector('#btnPopupRenderVideo4K')?.addEventListener('click', toggleRender4K);
    panel.querySelector('#btnExportPopupPng')?.addEventListener('click', exportSnapshot4K);
    panel.querySelectorAll('[data-pv-bg]').forEach((btn) => {
      btn.addEventListener('click', () => { pv.bgMode = btn.getAttribute('data-pv-bg'); saveState(); renderPhone(); renderInspector(); });
    });
    panel.querySelectorAll('[data-pv-pos]').forEach((btn) => {
      btn.addEventListener('click', () => { pv.position = btn.getAttribute('data-pv-pos'); saveState(); renderPhone(); renderInspector(); });
    });
    panel.querySelector('#sliderPvScale').addEventListener('input', (e) => {
      pv.scale = Number(e.target.value);
      panel.querySelector('#pvScaleVal').textContent = pv.scale.toFixed(2) + '×';
      saveState(); renderPhone();
    });

    const bindPv = (sel, key) => {
      const el = panel.querySelector(sel);
      if (el) el.addEventListener('input', (e) => { pv[key] = e.target.value; saveState(); renderPhone(); });
    };
    bindPv('#inpPvLikes', 'notifLikes');
    bindPv('#inpPvComms', 'notifComments');
    bindPv('#inpPvFollows', 'notifFollows');
    bindPv('#inpPvDmSender', 'dmSender');
    bindPv('#inpPvDmText', 'dmText');
    bindPv('#inpPvFollowerLabel', 'followerLabel');
    const selC = panel.querySelector('#selPvComment');
    if (selC) selC.addEventListener('change', (e) => { pv.commentId = e.target.value; saveState(); renderPhone(); });
    panel.querySelectorAll('[data-pv-up-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.beranda.uploadCardTheme = btn.getAttribute('data-pv-up-theme');
        saveState(); renderPhone(); renderInspector();
      });
    });
    panel.querySelector('#inpPvUpCustomBg')?.addEventListener('input', (e) => {
      state.beranda.uploadCardCustomBg = e.target.value; saveState(); renderPhone();
    });
    panel.querySelector('#inpPvUpDur')?.addEventListener('input', (e) => {
      state.beranda.uploadDurationSec = Math.max(1, parseFloat(e.target.value) || 8); saveState();
    });
    panel.querySelector('#selPvUpDoneStyle')?.addEventListener('change', (e) => {
      state.beranda.uploadDoneStyle = e.target.value; saveState(); renderPhone();
    });
  }

  function renderUploadVfxInspector(panel) {
    const b = state.beranda;
    panel.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">UI Upload (Versi Khusus VFX Film)</div>
        <p class="hint-text">
          Layar ini hanya menampilkan komponen <b>Mengunggah Postingan</b> di atas latar <b>Greenscreen / Bluescreen</b> agar mudah di-keying ke dalam footage film Anda.
        </p>

        <div class="field">
          <label>Warna Latar Belakang (Keying)</label>
          <div class="segmented">
            <button class="seg-btn green-seg ${b.uploadVfxBg === 'greenscreen' ? 'active' : ''}" data-vfx-bg="greenscreen">Green (#0F0)</button>
            <button class="seg-btn ${b.uploadVfxBg === 'bluescreen' ? 'active' : ''}" data-vfx-bg="bluescreen">Blue (#00F)</button>
            <button class="seg-btn ${b.uploadVfxBg === 'black' ? 'active' : ''}" data-vfx-bg="black">Hitam (#000)</button>
          </div>
        </div>

        <div class="field">
          <label>Posisi Widget Upload</label>
          <div class="segmented">
            <button class="seg-btn ${b.uploadVfxPosition === 'top' ? 'active' : ''}" data-vfx-pos="top">Atas</button>
            <button class="seg-btn ${b.uploadVfxPosition === 'center' ? 'active' : ''}" data-vfx-pos="center">Tengah</button>
            <button class="seg-btn ${b.uploadVfxPosition === 'bottom' ? 'active' : ''}" data-vfx-pos="bottom">Bawah</button>
          </div>
        </div>

        <div class="field">
          <label>Ukuran Widget <span class="range-val" id="vfxScaleVal">${Number(b.uploadVfxScale || 1.08).toFixed(2)}×</span></label>
          <div class="range-row">
            <input type="range" id="sliderVfxScale" min="0.8" max="1.35" step="0.02" value="${b.uploadVfxScale || 1.08}" />
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-card-title">Kontrol Animasi Upload 0–100%</div>

        <div style="display:flex; gap:6px;">
          <button class="studio-btn primary sm" id="btnInspUploadPlay" style="flex:1; justify-content:center;">
            ${anim.uploadPlaying ? '⏸ Pause' : `▶ Play ${Math.round(b.uploadStartPct ?? 0)}–${Math.round(b.uploadEndPct ?? 100)}%`}
          </button>
          <button class="studio-btn sm" id="btnInspUploadReset">↺ ${Math.round(b.uploadStartPct ?? 0)}%</button>
          <button class="studio-btn sm" id="btnInspUpload100">✓ 100%</button>
        </div>

        <div class="field-row">
          <div class="field">
            <label>Mulai dari (%)</label>
            <input type="number" id="inpUploadStartPct" min="0" max="100" value="${Math.round(b.uploadStartPct ?? 0)}" />
          </div>
          <div class="field">
            <label>Sampai (%)</label>
            <input type="number" id="inpUploadEndPct" min="0" max="100" value="${Math.round(b.uploadEndPct ?? 100)}" />
          </div>
        </div>

        <div class="field">
          <label>Progress Manual <span class="range-val" id="sliderUploadVal">${Math.round(b.uploadProgress)}%</span></label>
          <div class="range-row">
            <input type="range" id="sliderUploadProgress" min="0" max="100" value="${Math.round(b.uploadProgress)}" />
          </div>
        </div>

        <div class="field-row">
          <div class="field">
            <label>Durasi (detik)</label>
            <input type="number" id="inpUploadDuration" min="1" max="60" value="${b.uploadDurationSec}" />
          </div>
          <div class="field" style="justify-content:flex-end;">
            <label class="toggle-row" style="margin-bottom:6px;">
              <span>Ulangi (Loop)</span>
              <input type="checkbox" id="chkUploadLoop" ${b.uploadLoop ? 'checked' : ''} />
            </label>
          </div>
        </div>

        <label class="toggle-row">
          <span>Tampilkan Angka Persen (0%–100%)</span>
          <input type="checkbox" id="chkShowPct" ${b.showPercentage ? 'checked' : ''} />
        </label>

        <div class="field">
          <label>Teks Proses Upload</label>
          <input type="text" id="inpUploadTitleText" value="${escapeHtml(b.uploadTitleText || 'Mengunggah Postingan')}" />
        </div>

        <div class="field">
          <label>Teks Saat Selesai (100%)</label>
          <input type="text" id="inpUploadDoneText" value="${escapeHtml(b.uploadDoneText || 'Postingan Berhasil Diunggah')}" />
        </div>

        <div class="field">
          <label>Gaya Animasi Selesai (100%)</label>
          <div class="segmented">
            <button class="seg-btn ${(b.uploadDoneStyle || 'celebration') === 'celebration' ? 'active' : ''}" data-done-style="celebration">✨ Mencolok (Hijau)</button>
            <button class="seg-btn ${b.uploadDoneStyle === 'classic' ? 'active' : ''}" data-done-style="classic">🔵 Biru Klasik</button>
          </div>
        </div>

        <div class="field">
          <label>Warna Shape Upload</label>
          <div class="segmented">
            <button class="seg-btn ${(b.uploadCardTheme || 'blend') === 'blend' ? 'active' : ''}" data-up-theme="blend">Nyaru BG</button>
            <button class="seg-btn ${b.uploadCardTheme === 'soft' ? 'active' : ''}" data-up-theme="soft">Abu Halus</button>
            <button class="seg-btn ${b.uploadCardTheme === 'card' ? 'active' : ''}" data-up-theme="card">Abu Kartu</button>
            <button class="seg-btn ${b.uploadCardTheme === 'custom' ? 'active' : ''}" data-up-theme="custom">Kustom</button>
          </div>
        </div>
        ${b.uploadCardTheme === 'custom' ? `
          <div class="field-row" style="align-items:center;">
            <span style="font-size:12px; color:#cbd5e1;">Pilih Warna Shape:</span>
            <input type="color" id="inpUploadCardColor" value="${b.uploadCardCustomBg || '#121316'}" style="width:100%; height:32px; background:#0e1117; border:1px solid var(--studio-border-strong); border-radius:6px; cursor:pointer;" />
          </div>
        ` : ''}

        <div class="field">
          <label>Thumbnail Kecil di Bar Upload</label>
          <div class="segmented">
            <button class="seg-btn green-seg ${b.uploadMediaMode === 'greenscreen' ? 'active' : ''}" data-up-media="greenscreen">Greenscreen</button>
            <button class="seg-btn ${b.uploadMediaMode === 'bluescreen' ? 'active' : ''}" data-up-media="bluescreen">Blue</button>
            <button class="seg-btn ${b.uploadMediaMode === 'custom' ? 'active' : ''}" data-up-media="custom">Video/Foto</button>
          </div>
        </div>

        <label class="file-drop-btn">
          🖼️ Ganti Thumbnail Upload
          <input type="file" id="inpVfxUploadThumb" accept="video/*,image/*" hidden />
        </label>
      </div>
    `;

    panel.querySelectorAll('[data-vfx-bg]').forEach((btn) => {
      btn.addEventListener('click', () => { b.uploadVfxBg = btn.getAttribute('data-vfx-bg'); saveState(); renderPhone(); renderInspector(); });
    });
    panel.querySelectorAll('[data-vfx-pos]').forEach((btn) => {
      btn.addEventListener('click', () => { b.uploadVfxPosition = btn.getAttribute('data-vfx-pos'); saveState(); renderPhone(); renderInspector(); });
    });
    panel.querySelector('#sliderVfxScale').addEventListener('input', (e) => {
      b.uploadVfxScale = Number(e.target.value);
      panel.querySelector('#vfxScaleVal').textContent = b.uploadVfxScale.toFixed(2) + '×';
      saveState(); renderPhone();
    });

    panel.querySelector('#btnInspUploadPlay').addEventListener('click', toggleUploadAnim);
    panel.querySelector('#btnInspUploadReset').addEventListener('click', resetUploadAnim);
    panel.querySelector('#btnInspUpload100').addEventListener('click', () => {
      stopUploadAnim(); b.uploadProgress = 100; updateUploadBarDomOnly(); saveState();
    });
    panel.querySelector('#sliderUploadProgress').addEventListener('input', (e) => {
      stopUploadAnim(); b.uploadProgress = Number(e.target.value); updateUploadBarDomOnly(); saveState();
    });
    panel.querySelector('#inpUploadDuration').addEventListener('input', (e) => {
      b.uploadDurationSec = Math.max(0.5, Number(e.target.value) || 5); saveState();
    });
    panel.querySelector('#inpUploadStartPct')?.addEventListener('input', (e) => {
      b.uploadStartPct = Math.max(0, Math.min(100, Number(e.target.value) || 0));
      const playBtn = panel.querySelector('#btnInspUploadPlay');
      const rstBtn = panel.querySelector('#btnInspUploadReset');
      if (playBtn && !anim.uploadPlaying) playBtn.textContent = `▶ Play ${Math.round(b.uploadStartPct)}–${Math.round(b.uploadEndPct ?? 100)}%`;
      if (rstBtn) rstBtn.textContent = `↺ ${Math.round(b.uploadStartPct)}%`;
      saveState();
    });
    panel.querySelector('#inpUploadEndPct')?.addEventListener('input', (e) => {
      b.uploadEndPct = Math.max(0, Math.min(100, Number(e.target.value) || 100));
      const playBtn = panel.querySelector('#btnInspUploadPlay');
      if (playBtn && !anim.uploadPlaying) playBtn.textContent = `▶ Play ${Math.round(b.uploadStartPct ?? 0)}–${Math.round(b.uploadEndPct)}%`;
      saveState();
    });
    panel.querySelector('#chkUploadLoop').addEventListener('change', (e) => {
      b.uploadLoop = e.target.checked; saveState();
    });
    panel.querySelector('#chkShowPct').addEventListener('change', (e) => {
      b.showPercentage = e.target.checked; saveState(); renderPhone();
    });
    panel.querySelector('#inpUploadTitleText').addEventListener('input', (e) => {
      b.uploadTitleText = e.target.value; saveState(); updateUploadBarDomOnly();
    });
    panel.querySelector('#inpUploadDoneText').addEventListener('input', (e) => {
      b.uploadDoneText = e.target.value; saveState(); updateUploadBarDomOnly();
    });
    panel.querySelectorAll('[data-up-media]').forEach((btn) => {
      btn.addEventListener('click', () => {
        b.uploadMediaMode = btn.getAttribute('data-up-media');
        saveState(); renderPhone(); renderInspector();
      });
    });

    panel.querySelectorAll('[data-done-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        b.uploadDoneStyle = btn.getAttribute('data-done-style');
        saveState(); renderPhone(); renderInspector();
      });
    });

    panel.querySelectorAll('[data-up-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        b.uploadCardTheme = btn.getAttribute('data-up-theme');
        saveState(); renderPhone(); renderInspector();
      });
    });
    const inpUpColor = panel.querySelector('#inpUploadCardColor');
    if (inpUpColor) {
      inpUpColor.addEventListener('input', (e) => {
        b.uploadCardCustomBg = e.target.value; saveState(); renderPhone();
      });
    }
    panel.querySelector('#inpVfxUploadThumb').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const isVid = file.type.startsWith('video/');
      b.uploadCustomMediaUrl = URL.createObjectURL(file);
      b.uploadCustomMediaType = isVid ? 'video' : 'image';
      b.uploadMediaMode = 'custom';
      renderPhone(); renderInspector();
      showToast('Thumbnail upload VFX diperbarui!');
    });
  }

  function renderSequenceInspector(panel) {
    const seq = state.sequence;
    const tl = getSequenceTimeline(seq);
    const totalSecStr = tl.totalDurationSec.toFixed(1);
    const totalFrames25 = Math.round(tl.totalDurationSec * 25);

    const numVal = (v, def) => (v === undefined || v === null || Number.isNaN(Number(v)) ? def : Number(v));

    panel.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">
          <span>Sutradara Animasi Sequence</span>
          <span id="seqTotalBadge" style="color:#38bdf8; font-size:11px;">Total ${totalSecStr} dtk · ${totalFrames25} fr @ 25fps</span>
        </div>
        <p class="hint-text">
          Timeline deterministik 10 fase (detik, step <code>0.1</code>, isi <code>0</code> untuk skip). Sinkron 1:1 antara Preview &amp; Render 25fps CFR.
        </p>

        <button class="studio-btn primary" id="btnPlaySequenceInsp" style="justify-content:center; padding:9px;">
          ${anim.seqPlaying ? '⏹ Stop Sequence' : '🎞️ Putar Sequence Full'}
        </button>
        <button class="studio-btn record-btn sm" id="btnRenderSequenceInsp" style="justify-content:center; margin-top:6px;">
          🎬 Render Sequence (1080×1920 @ 25fps CFR)
        </button>

        <div class="field-row">
          <div class="field">
            <label>1. Diam di Beranda (dtk)</label>
            <input type="number" step="0.1" min="0" max="60" id="seqBerandaHold" value="${numVal(seq.berandaHoldSec, 2.5)}" />
          </div>
          <div class="field" style="justify-content:flex-end;">
            <label class="toggle-row" style="margin-bottom:6px;">
              <span>Jalankan Upload</span>
              <input type="checkbox" id="seqPlayUpload" ${seq.playUploadInSequence ? 'checked' : ''} />
            </label>
          </div>
        </div>

        ${seq.playUploadInSequence ? `
          <div class="field-row">
            <div class="field">
              <label>Upload Mulai (%)</label>
              <input type="number" min="0" max="100" id="seqUpStartPct" value="${Math.round(seq.uploadStartPct ?? state.beranda.uploadStartPct ?? 0)}" />
            </div>
            <div class="field">
              <label>Upload Sampai (%)</label>
              <input type="number" min="0" max="100" id="seqUpEndPct" value="${Math.round(seq.uploadEndPct ?? state.beranda.uploadEndPct ?? 100)}" />
            </div>
          </div>
        ` : ''}

        <div class="field-row">
          <div class="field">
            <label>2. Transisi Beranda → Profil (dtk)</label>
            <input type="number" step="0.1" min="0" max="15" id="seqTransBerandaToProf" value="${numVal(seq.transBerandaToProfSec, 0.6)}" />
          </div>
          <div class="field">
            <label>3. Diam di Profil (dtk)</label>
            <input type="number" step="0.1" min="0" max="60" id="seqProfHold" value="${numVal(seq.profileHoldSec, 3.0)}" />
          </div>
        </div>

        <div class="field-row">
          <div class="field">
            <label>4. Durasi Scroll Grid Profil (dtk)</label>
            <input type="number" step="0.1" min="0" max="30" id="seqProfScroll" value="${numVal(seq.profileScrollSec, 2.5)}" />
          </div>
          <div class="field">
            <label>5. Diam Lihat Grid/Views (dtk)</label>
            <input type="number" step="0.1" min="0" max="60" id="seqGridHold" value="${numVal(seq.profileGridHoldSec, 2.0)}" />
          </div>
        </div>

        <div class="field-row">
          <div class="field">
            <label>6. Transisi Klik &amp; Buka Postingan (dtk)</label>
            <input type="number" step="0.1" min="0" max="15" id="seqTransOpenPost" value="${numVal(seq.transOpenPostSec, 0.6)}" />
          </div>
          <div class="field">
            <label>7. Diam di Postingan (dtk)</label>
            <input type="number" step="0.1" min="0" max="60" id="seqPostHold" value="${numVal(seq.postHoldSec, 2.5)}" />
          </div>
        </div>

        <div class="field">
          <label>Postingan yang Dibuka</label>
          <select id="seqPostTarget">
            <option value="seminar" ${seq.postTarget === 'seminar' ? 'selected' : ''}>🖼️ Postingan 1 (Poster Seminar)</option>
            <option value="reels" ${seq.postTarget === 'reels' ? 'selected' : ''}>🎬 Reels UI (View Tinggi)</option>
          </select>
        </div>

        <div class="field-row">
          <div class="field">
            <label>8. Transisi Buka Kolom Komentar (dtk)</label>
            <input type="number" step="0.1" min="0" max="15" id="seqTransOpenComments" value="${numVal(seq.transOpenCommentsSec, 0.6)}" />
          </div>
          <div class="field">
            <label>9. Durasi Scroll Komentar (dtk)</label>
            <input type="number" step="0.1" min="0" max="30" id="seqCommScroll" value="${numVal(seq.commentsScrollSec, 2.8)}" />
          </div>
        </div>

        <div class="field-row">
          <div class="field">
            <label>10. Berhenti &amp; Sorot Komentar (dtk)</label>
            <input type="number" step="0.1" min="0" max="60" id="seqCommEnd" value="${numVal(seq.commentsEndHoldSec, 3.0)}" />
          </div>
        </div>

        <div class="field">
          <label>Komentar yang Disorot:</label>
          <select id="seqCommTarget">
            ${state.comments.list.map((c, i) => `
              <option value="${c.id}" ${seq.commentsTargetId === c.id ? 'selected' : ''}>
                #${i + 1} @${escapeHtml(c.username)} — "${escapeHtml(c.text.slice(0, 34))}..."
              </option>
            `).join('')}
          </select>
        </div>
      </div>
    `;

    const refreshTotals = () => {
      const nextTl = getSequenceTimeline(seq);
      const badge = panel.querySelector('#seqTotalBadge');
      if (badge) {
        badge.textContent = `Total ${nextTl.totalDurationSec.toFixed(1)} dtk · ${Math.round(nextTl.totalDurationSec * 25)} fr @ 25fps`;
      }
      const modeSel = document.getElementById('selectRenderAutoMode');
      const durInp = document.getElementById('inpRenderDurSec');
      if (modeSel && modeSel.value === 'sequence' && durInp) {
        durInp.value = nextTl.totalDurationSec.toFixed(1);
      }
    };

    panel.querySelector('#btnPlaySequenceInsp').addEventListener('click', toggleFullSequence);
    panel.querySelector('#btnRenderSequenceInsp')?.addEventListener('click', () => {
      const modeSel = document.getElementById('selectRenderAutoMode');
      if (modeSel) modeSel.value = 'sequence';
      const fpsSel = document.getElementById('selectRenderFps');
      if (fpsSel) fpsSel.value = '25';
      const resSel = document.getElementById('selectRenderRes');
      if (resSel && !resSel.value) resSel.value = '1080_vertical';
      refreshTotals();
      toggleRender4K();
    });

    const bindNum = (sel, key) => {
      panel.querySelector(sel)?.addEventListener('input', (e) => {
        const raw = e.target.value;
        if (raw === '') return;
        const val = Number(raw);
        if (!Number.isNaN(val)) {
          seq[key] = Math.max(0, Number(val.toFixed(2)));
          refreshTotals();
          saveState();
        }
      });
    };
    bindNum('#seqBerandaHold', 'berandaHoldSec');
    bindNum('#seqTransBerandaToProf', 'transBerandaToProfSec');
    bindNum('#seqProfHold', 'profileHoldSec');
    bindNum('#seqProfScroll', 'profileScrollSec');
    bindNum('#seqGridHold', 'profileGridHoldSec');
    bindNum('#seqTransOpenPost', 'transOpenPostSec');
    bindNum('#seqPostHold', 'postHoldSec');
    bindNum('#seqTransOpenComments', 'transOpenCommentsSec');
    bindNum('#seqCommScroll', 'commentsScrollSec');
    bindNum('#seqCommEnd', 'commentsEndHoldSec');

    panel.querySelector('#seqPlayUpload').addEventListener('change', (e) => {
      seq.playUploadInSequence = e.target.checked; saveState(); renderInspector();
    });
    panel.querySelector('#seqUpStartPct')?.addEventListener('input', (e) => {
      seq.uploadStartPct = Math.max(0, Math.min(100, Number(e.target.value) || 0));
      state.beranda.uploadStartPct = seq.uploadStartPct;
      saveState();
    });
    panel.querySelector('#seqUpEndPct')?.addEventListener('input', (e) => {
      seq.uploadEndPct = Math.max(0, Math.min(100, Number(e.target.value) || 100));
      state.beranda.uploadEndPct = seq.uploadEndPct;
      saveState();
    });
    panel.querySelector('#seqPostTarget').addEventListener('change', (e) => {
      seq.postTarget = e.target.value; saveState();
    });
    panel.querySelector('#seqCommTarget').addEventListener('change', (e) => {
      seq.commentsTargetId = e.target.value; saveState();
    });
  }

  function renderBerandaInspector(panel) {
    const b = state.beranda;
    panel.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">Preview Postingan Beranda (Rasio &amp; Greenscreen)</div>

        <div class="field">
          <label>Rasio Layar Preview Postingan</label>
          <div class="segmented">
            <button class="seg-btn ${b.feedAspectRatio === '16/9' ? 'active' : ''}" data-feed-ratio="16/9">16:9</button>
            <button class="seg-btn ${b.feedAspectRatio === '1.85/1' ? 'active' : ''}" data-feed-ratio="1.85/1">1.85:1</button>
            <button class="seg-btn ${b.feedAspectRatio === '4/5' ? 'active' : ''}" data-feed-ratio="4/5">4:5</button>
            <button class="seg-btn ${b.feedAspectRatio === '1/1' ? 'active' : ''}" data-feed-ratio="1/1">1:1</button>
          </div>
        </div>

        <div class="field">
          <label>Mode Konten Preview Postingan</label>
          <div class="segmented">
            <button class="seg-btn green-seg ${b.feedMediaMode === 'greenscreen' ? 'active' : ''}" data-feed-media="greenscreen">Greenscreen</button>
            <button class="seg-btn ${b.feedMediaMode === 'bluescreen' ? 'active' : ''}" data-feed-media="bluescreen">Blue</button>
            <button class="seg-btn ${b.feedMediaMode === 'custom' ? 'active' : ''}" data-feed-media="custom">Video/Foto</button>
          </div>
        </div>

        <label class="file-drop-btn">
          📁 Pilih Video / Gambar Khusus Postingan Beranda
          <input type="file" id="inpFeedCustomMedia" accept="video/*,image/*" hidden />
        </label>

        <label class="toggle-row">
          <span>Mode Preview Sedang Upload (Tanpa Like/Komen)</span>
          <input type="checkbox" id="chkFeedUploadPreview" ${b.feedUploadingPreview ? 'checked' : ''} />
        </label>

        <label class="toggle-row">
          <span>Gunakan Akun @${escapeHtml(state.profile.username)}</span>
          <input type="checkbox" id="chkFeedIsAnindita" ${b.feedPostIsAnindita ? 'checked' : ''} />
        </label>

        <div class="field">
          <label>Border Story Akun @${escapeHtml(state.profile.username)} (Beranda)</label>
          <div class="segmented">
            <button class="seg-btn ${(b.aninditaStoryRing || (b.ownStory?.hasStory ? 'ring' : 'none')) === 'ring' ? 'active' : ''}" data-anindita-ring="ring">⭕ Ada Border Story</button>
            <button class="seg-btn ${(b.aninditaStoryRing || (b.ownStory?.hasStory ? 'ring' : 'none')) === 'none' ? 'active' : ''}" data-anindita-ring="none">Tanpa Border</button>
          </div>
        </div>

        ${!b.feedPostIsAnindita ? `
          <div class="field">
            <label>Username Postingan Beranda</label>
            <input type="text" id="inpFeedUsername" value="${escapeHtml(b.feedUsername)}" />
          </div>
        ` : ''}

        <label class="toggle-row">
          <span>Redupkan Preview Saat Upload</span>
          <input type="checkbox" id="chkFeedDim" ${b.feedDimWhileUploading ? 'checked' : ''} />
        </label>

        <div class="field">
          <label>Teks Audio / Lokasi (Sub-baris)</label>
          <input type="text" id="inpFeedAudio" value="${escapeHtml(b.feedAudioText)}" />
        </div>

        <div class="field">
          <label>Caption Postingan</label>
          <textarea id="inpFeedCaption">${escapeHtml(b.feedCaption)}</textarea>
        </div>

        ${!b.feedUploadingPreview ? `
          <div class="field-row">
            <div class="field">
              <label>Angka Like</label>
              <input type="text" id="inpFeedLikes" value="${escapeHtml(b.feedLikes)}" />
            </div>
            <div class="field">
              <label>Angka Komen</label>
              <input type="text" id="inpFeedComments" value="${escapeHtml(b.feedCommentsCount)}" />
            </div>
          </div>
        ` : ''}

        <div class="field">
          <label>Waktu Postingan</label>
          <input type="text" id="inpFeedTime" value="${escapeHtml(b.feedTimeAgo)}" />
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-card-title">Notifikasi Love &amp; DM (Ikon Pesawat)</div>
        <div class="field">
          <label>Bentuk Badge Love &amp; DM</label>
          <div class="segmented">
            <button class="seg-btn ${(b.notifShape || 'circle') === 'circle' ? 'active' : ''}" data-notif-shape="circle">● Bulat</button>
            <button class="seg-btn ${b.notifShape === 'pill' ? 'active' : ''}" data-notif-shape="pill">💊 Pil Kapsul</button>
          </div>
        </div>
        <label class="toggle-row">
          <span>Tampilkan Angka Love (Atas Kanan)</span>
          <input type="checkbox" id="chkShowNotifBadge" ${b.showNotifBadge ? 'checked' : ''} />
        </label>
        ${b.showNotifBadge ? `
          <div class="field-row" style="align-items:center;">
            <input type="text" id="inpNotifBadgeText" value="${escapeHtml(b.notifBadgeText)}" placeholder="+99" />
            <div class="quick-chips">
              <button class="chip-btn" data-set-notif="+99">+99</button>
              <button class="chip-btn" data-set-notif="99+">99+</button>
              <button class="chip-btn" data-set-notif="50+">50+</button>
            </div>
          </div>
        ` : ''}

        <div class="field" style="margin-top:4px;">
          <label>Tanda Merah / Angka pada Ikon DM (Pesawat)</label>
          <div class="segmented">
            <button class="seg-btn ${b.dmBadgeMode === 'pill' ? 'active' : ''}" data-dm-mode="pill">Angka (+99)</button>
            <button class="seg-btn ${b.dmBadgeMode === 'dot' ? 'active' : ''}" data-dm-mode="dot">Titik Merah</button>
            <button class="seg-btn ${b.dmBadgeMode === 'none' ? 'active' : ''}" data-dm-mode="none">Mati</button>
          </div>
        </div>
        ${b.dmBadgeMode === 'pill' ? `
          <div class="field-row" style="align-items:center;">
            <input type="text" id="inpDmBadgeText" value="${escapeHtml(b.dmBadgeText || '+99')}" placeholder="+99" />
            <div class="quick-chips">
              <button class="chip-btn" data-set-dm="+99">+99</button>
              <button class="chip-btn" data-set-dm="9+">9+</button>
              <button class="chip-btn" data-set-dm="24">24</button>
            </div>
          </div>
        ` : ''}
      </div>

      <div class="panel-card">
        <div class="panel-card-title">
          <span>Story Anda &amp; Akun yang Diikuti</span>
          <div style="display:flex; gap:4px;">
            <button class="studio-btn sm" id="btnGenAllStoryAvatars" title="Generate foto profil wajah ibu-ibu asli untuk semua akun">🎲 Foto Ibu</button>
            <button class="studio-btn sm" id="btnAddStoryAcc" title="Tambah akun diikuti">+ Akun</button>
            <button class="studio-btn primary sm" id="btnInspUploadOwnStory">+ Story</button>
          </div>
        </div>
        ${b.ownStory?.hasStory ? `
          <div style="display:flex; gap:6px; align-items:center; justify-content:space-between; background:#0e1117; padding:7px 9px; border-radius:8px; border:1px solid var(--studio-border);">
            <span style="font-size:12px; color:#38bdf8; font-weight:600;">Story @${escapeHtml(state.profile.username)} Aktif</span>
            <div style="display:flex; gap:4px;">
              <button class="mini-btn" id="btnInspOpenOwnStory">👁 Buka</button>
              <button class="mini-btn del" id="btnInspClearOwnStory">Hapus</button>
            </div>
          </div>
        ` : `<p class="hint-text">Klik ikon <b>+</b> di HP atau tombol di atas untuk upload Story Anindita.</p>`}
        <div style="display:flex; flex-direction:column; gap:7px;">
          ${b.stories.map((s) => `
            <div class="comment-editor-card" style="padding:7px;">
              <div style="display:flex; align-items:center; gap:5px;">
                <img src="${s.avatar}" alt="${escapeHtml(s.username)}" style="width:24px; height:24px; border-radius:50%; object-fit:cover; flex-shrink:0;" />
                <input type="text" data-story-user="${s.id}" value="${escapeHtml(s.username)}" style="flex:1; min-width:70px;" />
                <button class="mini-btn" data-story-move="-1" data-sid="${s.id}" title="Geser Kiri/Naik">↑</button>
                <button class="mini-btn" data-story-move="1" data-sid="${s.id}" title="Geser Kanan/Turun">↓</button>
                <button class="mini-btn del" data-story-del="${s.id}" title="Hapus akun">✕</button>
              </div>
              <div style="display:flex; align-items:center; gap:5px; margin-top:2px;">
                <select data-story-mom-style="${s.id}" style="flex:1; padding:4px 5px; font-size:10.5px;">
                  ${renderMomStyleOptions(s.momStyle || 'campur')}
                </select>
                <button class="mini-btn" data-story-gen-avatar="${s.id}" title="Generate foto sesuai pilihan">🎲</button>
                <label class="mini-btn" style="cursor:pointer;" title="Ganti foto profil sendiri">
                  📷
                  <input type="file" data-story-avatar="${s.id}" accept="image/*" hidden />
                </label>
                <label class="mini-btn" style="cursor:pointer;" title="Upload isi Story akun ini">
                  🖼️
                  <input type="file" data-story-media="${s.id}" accept="image/*,video/*" hidden />
                </label>
                <button class="mini-btn" data-insp-open-story="${s.id}" title="Buka Story">👁</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-card-title">
          <span>Kolom Loading Upload (0–100% Garis Biru)</span>
        </div>

        <label class="toggle-row">
          <span>Tampilkan Bar Loading Upload</span>
          <input type="checkbox" id="chkShowUploadBar" ${b.showUploadBar ? 'checked' : ''} />
        </label>

        <div style="display:flex; gap:6px;">
          <button class="studio-btn primary sm" id="btnInspUploadPlay" style="flex:1; justify-content:center;">
            ${anim.uploadPlaying ? '⏸ Pause' : `▶ Play ${Math.round(b.uploadStartPct ?? 0)}–${Math.round(b.uploadEndPct ?? 100)}%`}
          </button>
          <button class="studio-btn sm" id="btnInspUploadReset">↺ ${Math.round(b.uploadStartPct ?? 0)}%</button>
          <button class="studio-btn sm" id="btnInspUpload100">✓ 100%</button>
        </div>

        <div class="field-row">
          <div class="field">
            <label>Mulai dari (%)</label>
            <input type="number" id="inpUploadStartPct" min="0" max="100" value="${Math.round(b.uploadStartPct ?? 0)}" />
          </div>
          <div class="field">
            <label>Sampai (%)</label>
            <input type="number" id="inpUploadEndPct" min="0" max="100" value="${Math.round(b.uploadEndPct ?? 100)}" />
          </div>
        </div>

        <div class="field">
          <label>Progress Manual <span class="range-val" id="sliderUploadVal">${Math.round(b.uploadProgress)}%</span></label>
          <div class="range-row">
            <input type="range" id="sliderUploadProgress" min="0" max="100" value="${Math.round(b.uploadProgress)}" />
          </div>
        </div>

        <div class="field-row">
          <div class="field">
            <label>Durasi (detik)</label>
            <input type="number" id="inpUploadDuration" min="1" max="60" value="${b.uploadDurationSec}" />
          </div>
          <div class="field" style="justify-content:flex-end;">
            <label class="toggle-row" style="margin-bottom:6px;">
              <span>Ulangi (Loop)</span>
              <input type="checkbox" id="chkUploadLoop" ${b.uploadLoop ? 'checked' : ''} />
            </label>
          </div>
        </div>

        <label class="toggle-row">
          <span>Tampilkan Angka Persen (0%–100%)</span>
          <input type="checkbox" id="chkShowPct" ${b.showPercentage ? 'checked' : ''} />
        </label>

        <div class="field">
          <label>Teks Proses Upload</label>
          <input type="text" id="inpUploadTitleText" value="${escapeHtml(b.uploadTitleText || 'Mengunggah Postingan')}" />
        </div>

        <div class="field">
          <label>Teks Saat Selesai (100%)</label>
          <input type="text" id="inpUploadDoneText" value="${escapeHtml(b.uploadDoneText || 'Postingan Berhasil Diunggah')}" />
        </div>

        <div class="field">
          <label>Gaya Animasi Selesai (100%)</label>
          <div class="segmented">
            <button class="seg-btn ${(b.uploadDoneStyle || 'celebration') === 'celebration' ? 'active' : ''}" data-done-style="celebration">✨ Mencolok (Hijau)</button>
            <button class="seg-btn ${b.uploadDoneStyle === 'classic' ? 'active' : ''}" data-done-style="classic">🔵 Biru Klasik</button>
          </div>
        </div>

        <div class="field">
          <label>Warna Shape Upload</label>
          <div class="segmented">
            <button class="seg-btn ${(b.uploadCardTheme || 'blend') === 'blend' ? 'active' : ''}" data-up-theme="blend">Nyaru BG</button>
            <button class="seg-btn ${b.uploadCardTheme === 'soft' ? 'active' : ''}" data-up-theme="soft">Abu Halus</button>
            <button class="seg-btn ${b.uploadCardTheme === 'card' ? 'active' : ''}" data-up-theme="card">Abu Kartu</button>
            <button class="seg-btn ${b.uploadCardTheme === 'custom' ? 'active' : ''}" data-up-theme="custom">Kustom</button>
          </div>
        </div>
        ${b.uploadCardTheme === 'custom' ? `
          <div class="field-row" style="align-items:center;">
            <span style="font-size:12px; color:#cbd5e1;">Pilih Warna Shape:</span>
            <input type="color" id="inpUploadCardColor" value="${b.uploadCardCustomBg || '#121316'}" style="width:100%; height:32px; background:#0e1117; border:1px solid var(--studio-border-strong); border-radius:6px; cursor:pointer;" />
          </div>
        ` : ''}

        <div class="field">
          <label>Thumbnail Kecil di Bar Upload</label>
          <div class="segmented">
            <button class="seg-btn green-seg ${b.uploadMediaMode === 'greenscreen' ? 'active' : ''}" data-up-media="greenscreen">Greenscreen</button>
            <button class="seg-btn ${b.uploadMediaMode === 'bluescreen' ? 'active' : ''}" data-up-media="bluescreen">Blue</button>
            <button class="seg-btn ${b.uploadMediaMode === 'custom' ? 'active' : ''}" data-up-media="custom">Video/Foto</button>
          </div>
        </div>

        <label class="file-drop-btn" style="border-color:rgba(0,149,246,0.55); background:rgba(0,149,246,0.1);">
          📤 Upload Postingan Preview ke Beranda &amp; Mulai
          <input type="file" id="inpBerandaBothMedia" accept="video/*,image/*" hidden />
        </label>
      </div>
    `;

    // Bind events
    panel.querySelectorAll('[data-notif-shape]').forEach((btn) => {
      btn.addEventListener('click', () => {
        b.notifShape = btn.getAttribute('data-notif-shape');
        saveState(); renderPhone(); renderInspector();
      });
    });
    panel.querySelector('#chkShowNotifBadge').addEventListener('change', (e) => {
      b.showNotifBadge = e.target.checked; saveState(); renderPhone(); renderInspector();
    });
    const inpNotif = panel.querySelector('#inpNotifBadgeText');
    if (inpNotif) {
      inpNotif.addEventListener('input', (e) => { b.notifBadgeText = e.target.value; saveState(); renderPhone(); });
    }
    panel.querySelectorAll('[data-set-notif]').forEach((btn) => {
      btn.addEventListener('click', () => {
        b.notifBadgeText = btn.getAttribute('data-set-notif');
        saveState(); renderPhone(); renderInspector();
      });
    });

    panel.querySelectorAll('[data-dm-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        b.dmBadgeMode = btn.getAttribute('data-dm-mode');
        saveState(); renderPhone(); renderInspector();
      });
    });
    const inpDm = panel.querySelector('#inpDmBadgeText');
    if (inpDm) {
      inpDm.addEventListener('input', (e) => { b.dmBadgeText = e.target.value; saveState(); renderPhone(); });
    }
    panel.querySelectorAll('[data-set-dm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        b.dmBadgeText = btn.getAttribute('data-set-dm');
        saveState(); renderPhone(); renderInspector();
      });
    });

    panel.querySelector('#btnGenAllStoryAvatars')?.addEventListener('click', () => {
      for (const s of b.stories) {
        s.avatar = pickMomPortraitByStyle(s.momStyle || 'campur');
      }
      saveState(); renderPhone(); renderInspector();
      showToast('Foto profil ibu-ibu Asia/Indonesia diperbarui!');
    });
    panel.querySelectorAll('[data-story-mom-style]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const s = b.stories.find((x) => x.id === sel.getAttribute('data-story-mom-style'));
        if (s) {
          s.momStyle = sel.value;
          s.avatar = pickMomPortraitByStyle(s.momStyle);
          saveState(); renderPhone(); renderInspector();
        }
      });
    });
    panel.querySelectorAll('[data-story-gen-avatar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = b.stories.find((x) => x.id === btn.getAttribute('data-story-gen-avatar'));
        if (!s) return;
        s.avatar = pickMomPortraitByStyle(s.momStyle || 'campur');
        saveState(); renderPhone(); renderInspector();
        showToast('Foto @' + s.username + ' diganti!');
      });
    });

    panel.querySelector('#btnAddStoryAcc')?.addEventListener('click', () => {
      const varied = ['floral', 'sky', 'coffee', 'sunset', 'mountain', 'journal', 'camera'];
      b.stories.push({
        id: 's_' + Date.now(),
        username: 'bunda.sahabat' + (b.stories.length + 1),
        avatar: makeVariedAvatar(varied[b.stories.length % varied.length]),
        unseen: true,
        storyMediaMode: 'card',
        storyMediaUrl: '',
        storyMediaType: 'image',
        storyTime: '1j',
        storyText: 'Semangat parenting hari ini Bu! 🤍'
      });
      saveState(); renderPhone(); renderInspector();
    });
    panel.querySelectorAll('[data-story-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-sid');
        const dir = Number(btn.getAttribute('data-story-move'));
        const idx = b.stories.findIndex((x) => x.id === sid);
        const next = idx + dir;
        if (idx >= 0 && next >= 0 && next < b.stories.length) {
          const tmp = b.stories[idx];
          b.stories[idx] = b.stories[next];
          b.stories[next] = tmp;
          saveState(); renderPhone(); renderInspector();
        }
      });
    });
    panel.querySelectorAll('[data-story-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-story-del');
        b.stories = b.stories.filter((x) => x.id !== sid);
        saveState(); renderPhone(); renderInspector();
      });
    });

    panel.querySelector('#btnInspUploadOwnStory')?.addEventListener('click', () => {
      document.getElementById('inputUploadOwnStory')?.click();
    });
    panel.querySelector('#btnInspOpenOwnStory')?.addEventListener('click', () => {
      anim.activeStoryId = 'own'; renderPhone();
    });
    panel.querySelector('#btnInspClearOwnStory')?.addEventListener('click', () => {
      b.ownStory.hasStory = false; b.ownStory.mediaUrl = ''; anim.activeStoryId = null;
      saveState(); renderPhone(); renderInspector();
    });

    panel.querySelectorAll('[data-story-user]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const s = b.stories.find((x) => x.id === inp.getAttribute('data-story-user'));
        if (s) { s.username = inp.value; saveState(); renderPhone(); }
      });
    });
    panel.querySelectorAll('[data-story-media]').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const s = b.stories.find((x) => x.id === inp.getAttribute('data-story-media'));
        if (!s) return;
        const isVid = file.type.startsWith('video/');
        s.storyMediaUrl = URL.createObjectURL(file);
        s.storyMediaType = isVid ? 'video' : 'image';
        s.storyMediaMode = 'custom';
        anim.activeStoryId = s.id;
        renderPhone();
        showToast('Isi Story @' + s.username + ' diperbarui!');
      });
    });
    panel.querySelectorAll('[data-insp-open-story]').forEach((btn) => {
      btn.addEventListener('click', () => {
        anim.activeStoryId = btn.getAttribute('data-insp-open-story');
        renderPhone();
      });
    });
    panel.querySelectorAll('[data-story-avatar]').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const s = b.stories.find((x) => x.id === inp.getAttribute('data-story-avatar'));
        if (!s) return;
        const reader = new FileReader();
        reader.onload = () => {
          s.avatar = reader.result;
          saveState(); renderPhone(); renderInspector();
          showToast('Foto profil @' + s.username + ' diperbarui!');
        };
        reader.readAsDataURL(file);
      });
    });

    panel.querySelector('#chkShowUploadBar').addEventListener('change', (e) => {
      b.showUploadBar = e.target.checked; saveState(); renderPhone();
    });
    panel.querySelector('#btnInspUploadPlay').addEventListener('click', toggleUploadAnim);
    panel.querySelector('#btnInspUploadReset').addEventListener('click', resetUploadAnim);
    panel.querySelector('#btnInspUpload100').addEventListener('click', () => {
      stopUploadAnim(); b.uploadProgress = 100; updateUploadBarDomOnly(); saveState();
    });
    panel.querySelector('#sliderUploadProgress').addEventListener('input', (e) => {
      stopUploadAnim(); b.uploadProgress = Number(e.target.value); updateUploadBarDomOnly(); saveState();
    });
    panel.querySelector('#inpUploadDuration').addEventListener('input', (e) => {
      b.uploadDurationSec = Math.max(0.5, Number(e.target.value) || 5); saveState();
    });
    panel.querySelector('#inpUploadStartPct')?.addEventListener('input', (e) => {
      b.uploadStartPct = Math.max(0, Math.min(100, Number(e.target.value) || 0));
      const playBtn = panel.querySelector('#btnInspUploadPlay');
      const rstBtn = panel.querySelector('#btnInspUploadReset');
      if (playBtn && !anim.uploadPlaying) playBtn.textContent = `▶ Play ${Math.round(b.uploadStartPct)}–${Math.round(b.uploadEndPct ?? 100)}%`;
      if (rstBtn) rstBtn.textContent = `↺ ${Math.round(b.uploadStartPct)}%`;
      saveState();
    });
    panel.querySelector('#inpUploadEndPct')?.addEventListener('input', (e) => {
      b.uploadEndPct = Math.max(0, Math.min(100, Number(e.target.value) || 100));
      const playBtn = panel.querySelector('#btnInspUploadPlay');
      if (playBtn && !anim.uploadPlaying) playBtn.textContent = `▶ Play ${Math.round(b.uploadStartPct ?? 0)}–${Math.round(b.uploadEndPct)}%`;
      saveState();
    });
    panel.querySelector('#chkUploadLoop').addEventListener('change', (e) => {
      b.uploadLoop = e.target.checked; saveState();
    });
    panel.querySelector('#chkShowPct').addEventListener('change', (e) => {
      b.showPercentage = e.target.checked; saveState(); renderPhone();
    });
    panel.querySelector('#inpUploadTitleText').addEventListener('input', (e) => {
      b.uploadTitleText = e.target.value; saveState(); updateUploadBarDomOnly();
    });
    panel.querySelector('#inpUploadDoneText').addEventListener('input', (e) => {
      b.uploadDoneText = e.target.value; saveState(); updateUploadBarDomOnly();
    });

    panel.querySelectorAll('[data-up-media]').forEach((btn) => {
      btn.addEventListener('click', () => {
        b.uploadMediaMode = btn.getAttribute('data-up-media');
        saveState(); renderPhone(); renderInspector();
      });
    });

    panel.querySelectorAll('[data-done-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        b.uploadDoneStyle = btn.getAttribute('data-done-style');
        saveState(); renderPhone(); renderInspector();
      });
    });

    panel.querySelectorAll('[data-up-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        b.uploadCardTheme = btn.getAttribute('data-up-theme');
        saveState(); renderPhone(); renderInspector();
      });
    });
    const inpUpColor = panel.querySelector('#inpUploadCardColor');
    if (inpUpColor) {
      inpUpColor.addEventListener('input', (e) => {
        b.uploadCardCustomBg = e.target.value; saveState(); renderPhone();
      });
    }

    panel.querySelectorAll('[data-feed-ratio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        b.feedAspectRatio = btn.getAttribute('data-feed-ratio');
        saveState(); renderPhone(); renderInspector();
      });
    });

    panel.querySelector('#chkFeedUploadPreview').addEventListener('change', (e) => {
      b.feedUploadingPreview = e.target.checked;
      saveState(); renderPhone(); renderInspector();
    });
    const inpBadge = panel.querySelector('#inpFeedPreviewBadge');
    if (inpBadge) {
      inpBadge.addEventListener('input', (e) => { b.feedPreviewBadgeText = e.target.value; saveState(); renderPhone(); });
    }

    panel.querySelectorAll('[data-feed-media]').forEach((btn) => {
      btn.addEventListener('click', () => {
        b.feedMediaMode = btn.getAttribute('data-feed-media');
        saveState(); renderPhone(); renderInspector();
      });
    });

    // Upload media for BOTH upload thumb and feed preview at once & start preview upload
    panel.querySelector('#inpBerandaBothMedia').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      readMediaFilePersistently(file, (url, isVid) => {
        b.uploadCustomMediaUrl = url;
        b.uploadCustomMediaType = isVid ? 'video' : 'image';
        b.uploadMediaMode = 'custom';
        b.feedCustomMediaUrl = url;
        b.feedCustomMediaType = isVid ? 'video' : 'image';
        b.feedMediaMode = 'custom';
        b.showUploadBar = true;
        b.feedUploadingPreview = true;
        b.uploadProgress = 0;
        saveState(); renderPhone(); renderInspector();
        startUploadAnim();
        showToast(isVid ? 'Video preview diupload ke Beranda!' : 'Gambar preview diupload & tersimpan!');
      });
    });

    panel.querySelector('#inpFeedCustomMedia').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      readMediaFilePersistently(file, (url, isVid) => {
        b.feedCustomMediaUrl = url;
        b.feedCustomMediaType = isVid ? 'video' : 'image';
        b.feedMediaMode = 'custom';
        saveState(); renderPhone(); renderInspector();
        showToast('Konten postingan beranda diganti & tersimpan!');
      });
    });

    panel.querySelector('#chkFeedIsAnindita').addEventListener('change', (e) => {
      b.feedPostIsAnindita = e.target.checked; saveState(); renderPhone(); renderInspector();
    });
    panel.querySelectorAll('[data-anindita-ring]').forEach((btn) => {
      btn.addEventListener('click', () => {
        b.aninditaStoryRing = btn.getAttribute('data-anindita-ring');
        saveState(); renderPhone(); renderInspector();
      });
    });
    const feedUserInp = panel.querySelector('#inpFeedUsername');
    if (feedUserInp) {
      feedUserInp.addEventListener('input', (e) => {
        b.feedUsername = e.target.value; saveState(); renderPhone();
      });
    }
    panel.querySelector('#chkFeedDim').addEventListener('change', (e) => {
      b.feedDimWhileUploading = e.target.checked; saveState(); renderPhone();
    });
    panel.querySelector('#inpFeedAudio').addEventListener('input', (e) => {
      b.feedAudioText = e.target.value; saveState(); renderPhone();
    });
    panel.querySelector('#inpFeedCaption').addEventListener('input', (e) => {
      b.feedCaption = e.target.value; saveState(); renderPhone();
    });
    const inpLikes = panel.querySelector('#inpFeedLikes');
    if (inpLikes) inpLikes.addEventListener('input', (e) => { b.feedLikes = e.target.value; saveState(); renderPhone(); });
    const inpComms = panel.querySelector('#inpFeedComments');
    if (inpComms) inpComms.addEventListener('input', (e) => { b.feedCommentsCount = e.target.value; saveState(); renderPhone(); });
    panel.querySelector('#inpFeedTime').addEventListener('input', (e) => {
      b.feedTimeAgo = e.target.value; saveState(); renderPhone();
    });
  }

  function renderProfilInspector(panel) {
    const p = state.profile;
    panel.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">Profil @${escapeHtml(p.username)}</div>

        <div class="field-row">
          <div class="field">
            <label>Username</label>
            <input type="text" id="inpProfUser" value="${escapeHtml(p.username)}" />
          </div>
          <div class="field">
            <label>Nama Tampilan</label>
            <input type="text" id="inpProfName" value="${escapeHtml(p.displayName)}" />
          </div>
        </div>

        <div class="field">
          <label>Sudut Pandang Profil</label>
          <div class="segmented">
            <button class="seg-btn ${p.isOwnProfile ? 'active' : ''}" data-prof-own="true">Akun Sendiri (Edit)</button>
            <button class="seg-btn ${!p.isOwnProfile ? 'active' : ''}" data-prof-own="false">Pengunjung (Ikuti)</button>
          </div>
        </div>

        <label class="toggle-row">
          <span>Centang Biru (Verified)</span>
          <input type="checkbox" id="chkProfVerified" ${p.verified ? 'checked' : ''} />
        </label>

        <div class="field-row-3">
          <div class="field">
            <label>Postingan</label>
            <input type="text" id="inpProfPosts" value="${escapeHtml(p.postsCount)}" />
          </div>
          <div class="field">
            <label>Pengikut</label>
            <input type="text" id="inpProfFollowers" value="${escapeHtml(p.followersCount)}" />
          </div>
          <div class="field">
            <label>Mengikuti</label>
            <input type="text" id="inpProfFollowing" value="${escapeHtml(p.followingCount)}" />
          </div>
        </div>

        <div class="quick-chips">
          <button class="chip-btn" data-set-follow="10 RB">10 RB</button>
          <button class="chip-btn" data-set-follow="10,4 RB">10,4 RB</button>
          <button class="chip-btn" data-set-follow="12,8 RB">12,8 RB</button>
          <button class="chip-btn" data-set-follow="25,6 RB">25,6 RB</button>
          <button class="chip-btn" data-set-posts="96">96 Post</button>
          <button class="chip-btn" data-set-posts="104">104 Post</button>
        </div>

        <button class="studio-btn sm" id="btnSimFollowerUp" style="justify-content:center;">
          📈 Simulasi Follower Naik (Adegan Viral)
        </button>
      </div>

      <div class="panel-card">
        <div class="panel-card-title">Bio Ibu Sharenting / Parenting (Editable)</div>

        <label class="toggle-row">
          <span>Tampilkan Kategori Kreator</span>
          <input type="checkbox" id="chkShowCat" ${p.showCategory ? 'checked' : ''} />
        </label>
        ${p.showCategory ? `
          <div class="field">
            <input type="text" id="inpProfCat" value="${escapeHtml(p.category)}" />
          </div>
        ` : ''}

        <div class="field">
          <label>Isi Bio</label>
          <textarea id="inpProfBio" style="min-height:86px;">${escapeHtml(p.bio)}</textarea>
        </div>

        <label class="toggle-row">
          <span>Tampilkan Link Bio</span>
          <input type="checkbox" id="chkShowLink" ${p.showLink ? 'checked' : ''} />
        </label>
        ${p.showLink ? `
          <div class="field">
            <input type="text" id="inpProfLink" value="${escapeHtml(p.linkText)}" />
          </div>
        ` : ''}

        <label class="toggle-row">
          <span>Tampilkan Balon Catatan di Foto Profil</span>
          <input type="checkbox" id="chkShowNote" ${p.showNote ? 'checked' : ''} />
        </label>
        ${p.showNote ? `
          <div class="field">
            <input type="text" id="inpProfNote" value="${escapeHtml(p.noteText)}" />
          </div>
        ` : ''}

        <label class="toggle-row">
          <span>Tampilkan Dasbor Profesional (Influencer Naik)</span>
          <input type="checkbox" id="chkShowProDash" ${p.showProDashboard ? 'checked' : ''} />
        </label>
        ${p.showProDashboard ? `
          <div class="field">
            <input type="text" id="inpProfDashText" value="${escapeHtml(p.proDashboardText)}" />
          </div>
        ` : ''}
      </div>

      <div class="panel-card">
        <div class="panel-card-title">
          <span>Sorotan (Highlights)</span>
          <button class="studio-btn primary sm" id="btnAddHighlight">+ Tambah</button>
        </div>

        <label class="toggle-row">
          <span>Tampilkan Sorotan di Profil</span>
          <input type="checkbox" id="chkShowHighlights" ${p.showHighlights !== false ? 'checked' : ''} />
        </label>

        ${p.showHighlights !== false ? `
          <div style="display:flex; flex-direction:column; gap:7px;">
            ${p.highlights.map((h, hIdx) => `
              <div class="comment-editor-card" style="padding:7px;">
                <div style="display:flex; align-items:center; gap:6px;">
                  <input type="text" data-hl-label="${h.id}" value="${escapeHtml(h.label)}" style="flex:1;" placeholder="Nama sorotan" />
                  <label class="mini-btn" style="cursor:pointer;" title="Ganti gambar sorotan">
                    📷 Gambar
                    <input type="file" data-hl-img="${h.id}" accept="image/*" hidden />
                  </label>
                  ${h.imageUrl ? `<button class="mini-btn" data-hl-reset="${h.id}" title="Reset ikon">↺</button>` : ''}
                  <button class="mini-btn del" data-hl-del="${hIdx}" title="Hapus sorotan">✕</button>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>

      <div class="panel-card">
        <div class="panel-card-title">Tab Grid &amp; Thumbnail Postingan</div>

        <div class="segmented">
          <button class="seg-btn ${p.activeTab === 'grid' ? 'active' : ''}" data-insp-ptab="grid">Grid Utama</button>
          <button class="seg-btn ${p.activeTab === 'reels' ? 'active' : ''}" data-insp-ptab="reels">Tab Reels</button>
        </div>

        <label class="toggle-row">
          <span>Mode Grid 9 Postingan Full Screen (Saat di-scroll)</span>
          <input type="checkbox" id="chkGridNineFullscreen" ${p.gridNineFullscreen ? 'checked' : ''} />
        </label>

        <label class="toggle-row">
          <span>Greenscreen pada Thumbnail Reels di Profil</span>
          <input type="checkbox" id="chkReelsGridGreen" ${p.reelsGridGreenscreen ? 'checked' : ''} />
        </label>

        <p class="hint-text">
          <b>Postingan #1 (kiri atas)</b> terhubung dengan <b>Poster Seminar Online</b> di tab "1 Postingan". Anda bisa mengganti gambar thumbnail postingan lainnya &amp; angka view di bawah ini:
        </p>

        <div style="display:flex; flex-direction:column; gap:7px;">
          <div class="comment-editor-card" style="padding:7px; border-color:rgba(0,149,246,0.35);">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
              <span style="font-size:11.5px; color:#38bdf8; font-weight:700;">#1 · Poster Seminar (Foto Terbaru)</span>
              <label class="toggle-row" style="gap:5px; font-size:11px;">
                <input type="checkbox" id="chkTile1Pinned" ${p.tile1Pinned ? 'checked' : ''} />
                <span>📌 Sematkan</span>
              </label>
            </div>
          </div>
          ${state.gridItems.map((item, idx) => `
            <div class="comment-editor-card" style="padding:7px;">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
                <span style="font-size:11.5px; color:#cbd5e1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; flex:1;">
                  #${idx + 2} · ${escapeHtml(item.title.replace(/\n/g, ' '))}
                </span>
                <label class="mini-btn" style="cursor:pointer;">
                  🖼️ Ganti Foto
                  <input type="file" data-grid-thumb="${item.id}" accept="image/*" hidden />
                </label>
                ${item.customThumbUrl ? `<button class="mini-btn" data-grid-thumb-reset="${item.id}" title="Kembalikan default">↺</button>` : ''}
              </div>
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:4px;">
                <select data-grid-type="${item.id}" style="flex:1; padding:4px 6px; font-size:11px;">
                  <option value="reels" ${item.type === 'reels' ? 'selected' : ''}>🎬 Video (Reels)</option>
                  <option value="single" ${item.type === 'single' ? 'selected' : ''}>🖼️ Foto</option>
                  <option value="carousel" ${item.type === 'carousel' ? 'selected' : ''}>📑 Carousel</option>
                </select>
                <label class="toggle-row" style="gap:5px; font-size:11px; white-space:nowrap;">
                  <input type="checkbox" data-grid-pin="${item.id}" ${item.pinned ? 'checked' : ''} />
                  <span>📌 Sematkan</span>
                </label>
              </div>
              ${item.type === 'reels' ? `
                <div class="field-row" style="align-items:center; margin-top:4px;">
                  <span style="font-size:11px; color:var(--studio-muted);">Jumlah Views:</span>
                  <input type="text" data-edit-grid-views="${item.id}" value="${escapeHtml(item.views || '120 RB')}" placeholder="248 RB" />
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // Bind events
    panel.querySelector('#inpProfUser').addEventListener('input', (e) => { p.username = e.target.value; saveState(); renderPhone(); });
    panel.querySelector('#inpProfName').addEventListener('input', (e) => { p.displayName = e.target.value; saveState(); renderPhone(); });
    panel.querySelectorAll('[data-prof-own]').forEach((btn) => {
      btn.addEventListener('click', () => { p.isOwnProfile = btn.getAttribute('data-prof-own') === 'true'; saveState(); renderPhone(); renderInspector(); });
    });
    panel.querySelector('#chkProfVerified').addEventListener('change', (e) => { p.verified = e.target.checked; saveState(); renderPhone(); });
    panel.querySelector('#inpProfPosts').addEventListener('input', (e) => { p.postsCount = e.target.value; saveState(); renderPhone(); });
    panel.querySelector('#inpProfFollowers').addEventListener('input', (e) => { p.followersCount = e.target.value; saveState(); renderPhone(); });
    panel.querySelector('#inpProfFollowing').addEventListener('input', (e) => { p.followingCount = e.target.value; saveState(); renderPhone(); });

    panel.querySelectorAll('[data-set-follow]').forEach((btn) => {
      btn.addEventListener('click', () => {
        p.followersCount = btn.getAttribute('data-set-follow');
        panel.querySelector('#inpProfFollowers').value = p.followersCount;
        saveState(); renderPhone();
      });
    });
    panel.querySelectorAll('[data-set-posts]').forEach((btn) => {
      btn.addEventListener('click', () => {
        p.postsCount = btn.getAttribute('data-set-posts');
        panel.querySelector('#inpProfPosts').value = p.postsCount;
        saveState(); renderPhone();
      });
    });

    panel.querySelector('#btnSimFollowerUp').addEventListener('click', animateFollowersRising);

    panel.querySelector('#chkShowCat').addEventListener('change', (e) => { p.showCategory = e.target.checked; saveState(); renderPhone(); renderInspector(); });
    const inpCat = panel.querySelector('#inpProfCat');
    if (inpCat) inpCat.addEventListener('input', (e) => { p.category = e.target.value; saveState(); renderPhone(); });

    panel.querySelector('#inpProfBio').addEventListener('input', (e) => { p.bio = e.target.value; saveState(); renderPhone(); });

    panel.querySelector('#chkShowLink').addEventListener('change', (e) => { p.showLink = e.target.checked; saveState(); renderPhone(); renderInspector(); });
    const inpLink = panel.querySelector('#inpProfLink');
    if (inpLink) inpLink.addEventListener('input', (e) => { p.linkText = e.target.value; saveState(); renderPhone(); });

    panel.querySelector('#chkShowNote').addEventListener('change', (e) => { p.showNote = e.target.checked; saveState(); renderPhone(); renderInspector(); });
    const inpNote = panel.querySelector('#inpProfNote');
    if (inpNote) inpNote.addEventListener('input', (e) => { p.noteText = e.target.value; saveState(); renderPhone(); });

    panel.querySelector('#chkShowProDash').addEventListener('change', (e) => { p.showProDashboard = e.target.checked; saveState(); renderPhone(); renderInspector(); });
    const inpDash = panel.querySelector('#inpProfDashText');
    if (inpDash) inpDash.addEventListener('input', (e) => { p.proDashboardText = e.target.value; saveState(); renderPhone(); });

    panel.querySelectorAll('[data-insp-ptab]').forEach((btn) => {
      btn.addEventListener('click', () => { p.activeTab = btn.getAttribute('data-insp-ptab'); saveState(); renderPhone(); renderInspector(); });
    });
    panel.querySelector('#chkGridNineFullscreen').addEventListener('change', (e) => {
      p.gridNineFullscreen = e.target.checked; saveState(); renderPhone();
    });
    panel.querySelector('#chkReelsGridGreen').addEventListener('change', (e) => { p.reelsGridGreenscreen = e.target.checked; saveState(); renderPhone(); });

    panel.querySelector('#chkTile1Pinned')?.addEventListener('change', (e) => {
      p.tile1Pinned = e.target.checked; saveState(); renderPhone();
    });
    panel.querySelectorAll('[data-grid-type]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const found = state.gridItems.find((g) => g.id === sel.getAttribute('data-grid-type'));
        if (found) {
          found.type = sel.value;
          if (found.type === 'reels' && !found.views) found.views = '120 RB';
          saveState(); renderPhone(); renderInspector();
        }
      });
    });
    panel.querySelectorAll('[data-grid-pin]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const found = state.gridItems.find((g) => g.id === chk.getAttribute('data-grid-pin'));
        if (found) { found.pinned = chk.checked; saveState(); renderPhone(); }
      });
    });

    panel.querySelectorAll('[data-edit-grid-views]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const id = inp.getAttribute('data-edit-grid-views');
        const found = state.gridItems.find((g) => g.id === id);
        if (found) {
          found.views = e.target.value;
          saveState(); renderPhone();
        }
      });
    });

    // Sorotan (Highlights) bindings
    panel.querySelector('#chkShowHighlights').addEventListener('change', (e) => {
      p.showHighlights = e.target.checked; saveState(); renderPhone(); renderInspector();
    });
    panel.querySelector('#btnAddHighlight').addEventListener('click', () => {
      p.showHighlights = true;
      p.highlights.push({
        id: 'h_' + Date.now(),
        label: 'Sorotan',
        color1: '#6D8B74',
        color2: '#435B48',
        icon: '✨',
        imageUrl: ''
      });
      saveState(); renderPhone(); renderInspector();
    });
    panel.querySelectorAll('[data-hl-label]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const h = p.highlights.find((x) => x.id === inp.getAttribute('data-hl-label'));
        if (h) { h.label = inp.value; saveState(); renderPhone(); }
      });
    });
    panel.querySelectorAll('[data-hl-img]').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const h = p.highlights.find((x) => x.id === inp.getAttribute('data-hl-img'));
        if (!h) return;
        const reader = new FileReader();
        reader.onload = () => {
          h.imageUrl = reader.result;
          saveState(); renderPhone(); renderInspector();
          showToast('Gambar sorotan diperbarui!');
        };
        reader.readAsDataURL(file);
      });
    });
    panel.querySelectorAll('[data-hl-reset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const h = p.highlights.find((x) => x.id === btn.getAttribute('data-hl-reset'));
        if (h) { h.imageUrl = ''; saveState(); renderPhone(); renderInspector(); }
      });
    });
    panel.querySelectorAll('[data-hl-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-hl-del'));
        p.highlights.splice(idx, 1);
        saveState(); renderPhone(); renderInspector();
      });
    });

    // Grid thumbnail replacement bindings
    panel.querySelectorAll('[data-grid-thumb]').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const item = state.gridItems.find((g) => g.id === inp.getAttribute('data-grid-thumb'));
        if (!item) return;
        const reader = new FileReader();
        reader.onload = () => {
          item.customThumbUrl = reader.result;
          saveState(); renderPhone(); renderInspector();
          showToast('Thumbnail postingan diganti!');
        };
        reader.readAsDataURL(file);
      });
    });
    panel.querySelectorAll('[data-grid-thumb-reset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.gridItems.find((g) => g.id === btn.getAttribute('data-grid-thumb-reset'));
        if (item) {
          item.customThumbUrl = '';
          saveState(); renderPhone(); renderInspector();
        }
      });
    });
  }

  function renderReelsInspector(panel) {
    const r = state.reels;
    panel.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">Layar Video Reels (9:16)</div>

        <div class="field">
          <label>Mode Latar Video Reels</label>
          <div class="segmented">
            <button class="seg-btn green-seg ${r.mediaMode === 'greenscreen' ? 'active' : ''}" data-reels-mode="greenscreen">Greenscreen</button>
            <button class="seg-btn ${r.mediaMode === 'bluescreen' ? 'active' : ''}" data-reels-mode="bluescreen">Blue</button>
            <button class="seg-btn ${r.mediaMode === 'custom' ? 'active' : ''}" data-reels-mode="custom">Video Sendiri</button>
          </div>
        </div>

        <label class="file-drop-btn">
          🎥 Upload Video MP4 / Gambar Sendiri ke Reels
          <input type="file" id="inpReelsMedia" accept="video/*,image/*" hidden />
        </label>

        ${r.mediaMode === 'custom' && r.customMediaType === 'video' && r.customMediaUrl ? `
          <label class="toggle-row">
            <span>Suara Video (Unmute)</span>
            <input type="checkbox" id="chkReelsUnmute" ${!anim.videoMuted ? 'checked' : ''} />
          </label>
        ` : ''}

        <p class="hint-text">Tip VFX: Untuk chroma key paling bersih di After Effects / Premiere, aktifkan <b>Clean Key</b> di sidebar kiri.</p>
      </div>

      <div class="panel-card">
        <div class="panel-card-title">Statistik Viral &amp; Views Tinggi</div>

        <label class="toggle-row">
          <span>Tampilkan Badge Jumlah Views</span>
          <input type="checkbox" id="chkReelsViewsPill" ${r.showViewsPill ? 'checked' : ''} />
        </label>

        <div class="field">
          <label>Jumlah Views (Tayangan)</label>
          <input type="text" id="inpReelsViews" value="${escapeHtml(r.viewsCount)}" />
        </div>

        <div class="quick-chips">
          <button class="chip-btn" data-set-rviews="128,4 RB">128,4 RB</button>
          <button class="chip-btn" data-set-rviews="248,6 RB">248,6 RB</button>
          <button class="chip-btn" data-set-rviews="512 RB">512 RB</button>
          <button class="chip-btn" data-set-rviews="1,2 JT">1,2 JT</button>
        </div>

        <div class="field-row-3">
          <div class="field">
            <label>Suka</label>
            <input type="text" id="inpReelsLikes" value="${escapeHtml(r.likesCount)}" />
          </div>
          <div class="field">
            <label>Komentar</label>
            <input type="text" id="inpReelsComments" value="${escapeHtml(r.commentsCount)}" />
          </div>
          <div class="field">
            <label>Bagikan</label>
            <input type="text" id="inpReelsShares" value="${escapeHtml(r.sharesCount)}" />
          </div>
        </div>

        <label class="toggle-row">
          <span>Tombol Suka Aktif (Merah)</span>
          <input type="checkbox" id="chkReelsLiked" ${r.liked ? 'checked' : ''} />
        </label>

        <label class="toggle-row">
          <span>Tampilkan Tombol "Ikuti"</span>
          <input type="checkbox" id="chkReelsFollow" ${r.showFollowBtn ? 'checked' : ''} />
        </label>

        <label class="toggle-row">
          <span>Tampilkan Navigasi Bawah</span>
          <input type="checkbox" id="chkReelsBottomNav" ${r.showBottomNav ? 'checked' : ''} />
        </label>
      </div>

      <div class="panel-card">
        <div class="panel-card-title">Caption &amp; Audio Reels</div>
        <div class="field">
          <label>Caption Reels</label>
          <textarea id="inpReelsCaption">${escapeHtml(r.caption)}</textarea>
        </div>
        <div class="field">
          <label>Label Audio</label>
          <input type="text" id="inpReelsAudio" value="${escapeHtml(r.audioLabel)}" />
        </div>
      </div>
    `;

    panel.querySelectorAll('[data-reels-mode]').forEach((btn) => {
      btn.addEventListener('click', () => { r.mediaMode = btn.getAttribute('data-reels-mode'); saveState(); renderPhone(); renderInspector(); });
    });
    panel.querySelector('#inpReelsMedia').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const isVid = file.type.startsWith('video/');
      r.customMediaUrl = URL.createObjectURL(file);
      r.customMediaType = isVid ? 'video' : 'image';
      r.mediaMode = 'custom';
      renderPhone(); renderInspector();
      showToast('Media Reels berhasil dipasang!');
    });
    const unmuteEl = panel.querySelector('#chkReelsUnmute');
    if (unmuteEl) {
      unmuteEl.addEventListener('change', (e) => { anim.videoMuted = !e.target.checked; renderPhone(); });
    }
    panel.querySelector('#chkReelsViewsPill').addEventListener('change', (e) => { r.showViewsPill = e.target.checked; saveState(); renderPhone(); });
    panel.querySelector('#inpReelsViews').addEventListener('input', (e) => { r.viewsCount = e.target.value; saveState(); renderPhone(); });
    panel.querySelectorAll('[data-set-rviews]').forEach((btn) => {
      btn.addEventListener('click', () => {
        r.viewsCount = btn.getAttribute('data-set-rviews');
        panel.querySelector('#inpReelsViews').value = r.viewsCount;
        saveState(); renderPhone();
      });
    });
    panel.querySelector('#inpReelsLikes').addEventListener('input', (e) => { r.likesCount = e.target.value; saveState(); renderPhone(); });
    panel.querySelector('#inpReelsComments').addEventListener('input', (e) => { r.commentsCount = e.target.value; saveState(); renderPhone(); });
    panel.querySelector('#inpReelsShares').addEventListener('input', (e) => { r.sharesCount = e.target.value; saveState(); renderPhone(); });
    panel.querySelector('#chkReelsLiked').addEventListener('change', (e) => { r.liked = e.target.checked; saveState(); renderPhone(); });
    panel.querySelector('#chkReelsFollow').addEventListener('change', (e) => { r.showFollowBtn = e.target.checked; saveState(); renderPhone(); });
    panel.querySelector('#chkReelsBottomNav').addEventListener('change', (e) => { r.showBottomNav = e.target.checked; saveState(); renderPhone(); });
    panel.querySelector('#inpReelsCaption').addEventListener('input', (e) => { r.caption = e.target.value; saveState(); renderPhone(); });
    panel.querySelector('#inpReelsAudio').addEventListener('input', (e) => { r.audioLabel = e.target.value; saveState(); renderPhone(); });
  }

  function renderSeminarPostInspector(panel) {
    const sp = state.seminarPost;
    panel.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">Media Poster Seminar Online</div>

        <div class="field">
          <label>Sumber Gambar Poster (Postingan Terakhir)</label>
          <div class="segmented">
            <button class="seg-btn ${sp.mediaMode === 'poster' ? 'active' : ''}" data-sp-mode="poster">Poster Bawaan</button>
            <button class="seg-btn ${sp.mediaMode === 'custom' ? 'active' : ''}" data-sp-mode="custom">Upload Poster</button>
            <button class="seg-btn green-seg ${sp.mediaMode === 'greenscreen' ? 'active' : ''}" data-sp-mode="greenscreen">Green</button>
          </div>
        </div>

        <label class="file-drop-btn">
          🖼️ Upload Poster Seminar Sendiri (PNG/JPG)
          <input type="file" id="inpSeminarPosterFile" accept="image/*" hidden />
        </label>

        <div class="field">
          <label>Rasio Postingan</label>
          <div class="segmented">
            <button class="seg-btn ${sp.aspectRatio === '4/5' ? 'active' : ''}" data-sp-ratio="4/5">4:5</button>
            <button class="seg-btn ${sp.aspectRatio === '1/1' ? 'active' : ''}" data-sp-ratio="1/1">1:1</button>
            <button class="seg-btn ${sp.aspectRatio === '4/3' ? 'active' : ''}" data-sp-ratio="4/3">4:3</button>
          </div>
        </div>
      </div>

      ${sp.mediaMode === 'poster' ? `
        <div class="panel-card">
          <div class="panel-card-title">Warna &amp; Desain Poster Seminar</div>
          <div class="segmented">
            <button class="seg-btn ${(sp.posterTheme || 'purple') === 'purple' ? 'active' : ''}" data-sp-theme="purple">Ungu</button>
            <button class="seg-btn ${sp.posterTheme === 'teal' ? 'active' : ''}" data-sp-theme="teal">Teal</button>
            <button class="seg-btn ${sp.posterTheme === 'terracotta' ? 'active' : ''}" data-sp-theme="terracotta">Terracotta</button>
            <button class="seg-btn ${sp.posterTheme === 'navy' ? 'active' : ''}" data-sp-theme="navy">Biru</button>
            <button class="seg-btn ${sp.posterTheme === 'custom' ? 'active' : ''}" data-sp-theme="custom">Kustom</button>
          </div>

          ${sp.posterTheme === 'custom' ? `
            <div class="field-row" style="gap:6px;">
              <div class="field"><label>Latar</label><input type="color" id="inpSpColBg" value="${sp.posterCustomBg || '#653D99'}" style="height:30px; padding:2px;" /></div>
              <div class="field"><label>Judul/Aksen</label><input type="color" id="inpSpColAcc" value="${sp.posterCustomAccent || '#FDE047'}" style="height:30px; padding:2px;" /></div>
              <div class="field"><label>Pita Nama</label><input type="color" id="inpSpColPlate" value="${sp.posterCustomPlate || '#28C0D6'}" style="height:30px; padding:2px;" /></div>
              <div class="field"><label>Teks</label><input type="color" id="inpSpColText" value="${sp.posterCustomText || '#FFFFFF'}" style="height:30px; padding:2px;" /></div>
            </div>
          ` : ''}

          <label class="file-drop-btn">
            📷 Upload Foto Narasumber Khusus Poster
            <input type="file" id="inpSpSpeakerPhoto" accept="image/*" hidden />
          </label>
          ${sp.posterSpeakerPhoto ? `<button class="mini-btn" id="btnResetSpPhoto" style="align-self:flex-start;">↺ Gunakan Foto Profil Anindita</button>` : ''}

          <label class="file-drop-btn">
            📲 Upload QR Code Sendiri (PNG/JPG)
            <input type="file" id="inpSpQrPhoto" accept="image/*" hidden />
          </label>
          ${sp.posterQrUrl ? `<button class="mini-btn" id="btnResetSpQr" style="align-self:flex-start;">↺ Gunakan QR Code Bawaan</button>` : ''}

          <div class="field">
            <label>Sub-judul Atas</label>
            <input type="text" id="inpSpTag" value="${escapeHtml(sp.posterTag || '')}" />
          </div>
          <div class="field">
            <label>Judul Baris 1</label>
            <input type="text" id="inpSpT1" value="${escapeHtml(sp.posterTitleLine1 || 'Seminar Parenting:')}" />
          </div>
          <div class="field-row">
            <div class="field"><label>Judul Baris 2</label><input type="text" id="inpSpT2" value="${escapeHtml(sp.posterTitleLine2 || 'Mengelola Emosi')}" /></div>
            <div class="field"><label>Judul Baris 3</label><input type="text" id="inpSpT3" value="${escapeHtml(sp.posterTitleLine3 || 'Dalam Mendidik Anak')}" /></div>
          </div>

          <div class="field-row-3">
            <div class="field"><label>Platform</label><input type="text" id="inpSpPlat" value="${escapeHtml(sp.posterPlatform || 'ZMEET')}" /></div>
            <div class="field"><label>Tanggal</label><input type="text" id="inpSpDate" value="${escapeHtml(sp.posterDate || '')}" /></div>
            <div class="field"><label>Jam</label><input type="text" id="inpSpTime" value="${escapeHtml(sp.posterTime || '')}" /></div>
          </div>

          <div class="field-row">
            <div class="field"><label>Investasi Kelas</label><input type="text" id="inpSpPriceVal" value="${escapeHtml(sp.posterPriceVal || 'IDR 100.000')}" /></div>
            <div class="field"><label>Kuota Peserta</label><input type="text" id="inpSpQuotaVal" value="${escapeHtml(sp.posterQuotaVal || '50 Peserta')}" /></div>
          </div>

          <div class="field-row-3">
            <div class="field"><label>Benefit 1</label><input type="text" id="inpSpBen1" value="${escapeHtml(sp.posterBenefit1 || 'E-sertifikat')}" /></div>
            <div class="field"><label>Benefit 2</label><input type="text" id="inpSpBen2" value="${escapeHtml(sp.posterBenefit2 || 'Rekaman ZMEET dan Materi .pdf')}" /></div>
            <div class="field"><label>Benefit 3</label><input type="text" id="inpSpBen3" value="${escapeHtml(sp.posterBenefit3 || 'Ilmu yang bermanfaat')}" /></div>
          </div>

          <div class="field-row">
            <div class="field"><label>Link Pendaftaran</label><input type="text" id="inpSpLink" value="${escapeHtml(sp.posterLink || 'bit.ly/SeminarAnindita')}" /></div>
            <div class="field"><label>Footer Akun</label><input type="text" id="inpSpFooter" value="${escapeHtml(sp.posterFooter || '@aninditasafitri | www.aninditasafitri.id')}" /></div>
          </div>

          <div class="field-row">
            <div class="field"><label>Nama Narasumber</label><input type="text" id="inpSpSpeaker" value="${escapeHtml(sp.posterSpeaker || 'Anindita Safitri')}" /></div>
            <div class="field"><label>Jabatan / Peran</label><input type="text" id="inpSpRole" value="${escapeHtml(sp.posterSpeakerRole || '')}" /></div>
          </div>
        </div>
      ` : ''}

      <div class="panel-card">
        <div class="panel-card-title">Detail &amp; Caption Postingan</div>
        <div class="field">
          <label>Lokasi</label>
          <input type="text" id="inpSpLoc" value="${escapeHtml(sp.location)}" />
        </div>
        <div class="field-row">
          <div class="field">
            <label>Angka Love (Samping Ikon)</label>
            <input type="text" id="inpSpLikesIcon" value="${escapeHtml(sp.likesIconText || '1.842')}" />
          </div>
          <div class="field">
            <label>Teks Suka Bawah</label>
            <input type="text" id="inpSpLikes" value="${escapeHtml(sp.likesCount)}" />
          </div>
        </div>
        <div class="field-row-3">
          <div class="field">
            <label>Angka Komen</label>
            <input type="text" id="inpSpCommTotal" value="${escapeHtml(sp.commentsTotal)}" />
          </div>
          <div class="field">
            <label>Angka Share</label>
            <input type="text" id="inpSpShares" value="${escapeHtml(sp.sharesCount || '86')}" />
          </div>
          <div class="field">
            <label>Waktu</label>
            <input type="text" id="inpSpAgo" value="${escapeHtml(sp.timeAgo)}" />
          </div>
        </div>
        <div class="field">
          <label>Caption Lengkap Seminar</label>
          <textarea id="inpSpCaption" style="min-height:110px;">${escapeHtml(sp.caption)}</textarea>
        </div>
      </div>
    `;

    panel.querySelectorAll('[data-sp-mode]').forEach((btn) => {
      btn.addEventListener('click', () => { sp.mediaMode = btn.getAttribute('data-sp-mode'); saveState(); renderPhone(); renderInspector(); });
    });
    panel.querySelectorAll('[data-sp-ratio]').forEach((btn) => {
      btn.addEventListener('click', () => { sp.aspectRatio = btn.getAttribute('data-sp-ratio'); saveState(); renderPhone(); renderInspector(); });
    });
    panel.querySelector('#inpSeminarPosterFile').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        sp.customMediaUrl = reader.result;
        sp.mediaMode = 'custom';
        saveState(); renderPhone(); renderInspector();
        showToast('Poster seminar berhasil diupload & otomatis muncul di Profil!');
      };
      reader.readAsDataURL(file);
    });

    panel.querySelectorAll('[data-sp-theme]').forEach((btn) => {
      btn.addEventListener('click', () => { sp.posterTheme = btn.getAttribute('data-sp-theme'); saveState(); renderPhone(); renderInspector(); });
    });
    panel.querySelector('#inpSpSpeakerPhoto')?.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      readMediaFilePersistently(file, (url) => {
        sp.posterSpeakerPhoto = url;
        saveState(); renderPhone(); renderInspector();
        showToast('Foto narasumber poster diperbarui!');
      });
    });
    panel.querySelector('#btnResetSpPhoto')?.addEventListener('click', () => {
      sp.posterSpeakerPhoto = ''; saveState(); renderPhone(); renderInspector();
    });
    panel.querySelector('#inpSpQrPhoto')?.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      readMediaFilePersistently(file, (url) => {
        sp.posterQrUrl = url;
        saveState(); renderPhone(); renderInspector();
        showToast('QR Code poster berhasil diupload!');
      });
    });
    panel.querySelector('#btnResetSpQr')?.addEventListener('click', () => {
      sp.posterQrUrl = ''; saveState(); renderPhone(); renderInspector();
      showToast('QR Code dikembalikan ke bawaan.');
    });

    const bindVal = (sel, key) => {
      const el = panel.querySelector(sel);
      if (el) el.addEventListener('input', (e) => { sp[key] = e.target.value; saveState(); renderPhone(); });
    };
    bindVal('#inpSpColBg', 'posterCustomBg');
    bindVal('#inpSpColAcc', 'posterCustomAccent');
    bindVal('#inpSpColPlate', 'posterCustomPlate');
    bindVal('#inpSpColText', 'posterCustomText');
    bindVal('#inpSpTag', 'posterTag');
    bindVal('#inpSpT1', 'posterTitleLine1');
    bindVal('#inpSpT2', 'posterTitleLine2');
    bindVal('#inpSpT3', 'posterTitleLine3');
    bindVal('#inpSpPlat', 'posterPlatform');
    bindVal('#inpSpDate', 'posterDate');
    bindVal('#inpSpTime', 'posterTime');
    bindVal('#inpSpPriceVal', 'posterPriceVal');
    bindVal('#inpSpQuotaVal', 'posterQuotaVal');
    bindVal('#inpSpBen1', 'posterBenefit1');
    bindVal('#inpSpBen2', 'posterBenefit2');
    bindVal('#inpSpBen3', 'posterBenefit3');
    bindVal('#inpSpLink', 'posterLink');
    bindVal('#inpSpFooter', 'posterFooter');
    bindVal('#inpSpSpeaker', 'posterSpeaker');
    bindVal('#inpSpRole', 'posterSpeakerRole');
    bindVal('#inpSpLoc', 'location');
    bindVal('#inpSpLikesIcon', 'likesIconText');
    bindVal('#inpSpLikes', 'likesCount');
    bindVal('#inpSpCommTotal', 'commentsTotal');
    bindVal('#inpSpShares', 'sharesCount');
    bindVal('#inpSpAgo', 'timeAgo');
    bindVal('#inpSpCaption', 'caption');
  }

  function renderCommentsInspector(panel) {
    const cm = state.comments;
    panel.innerHTML = `
      <div class="panel-card">
        <div class="panel-card-title">Pengaturan Sheet Komentar</div>

        <div class="field">
          <label>Latar Belakang Sheet Komentar</label>
          <select id="selCommentBackdrop">
            <option value="greenscreen" ${cm.backdropMode === 'greenscreen' ? 'selected' : ''}>Greenscreen (#00FF00) di bagian atas</option>
            <option value="poster" ${cm.backdropMode === 'poster' ? 'selected' : ''}>Di atas Poster Seminar</option>
            <option value="reels" ${cm.backdropMode === 'reels' ? 'selected' : ''}>Di atas Reels Gelap</option>
            <option value="dark" ${cm.backdropMode === 'dark' ? 'selected' : ''}>Hitam Solid</option>
            <option value="fullscreen" ${cm.backdropMode === 'fullscreen' ? 'selected' : ''}>Full Layar 100%</option>
          </select>
        </div>

        <label class="toggle-row">
          <span>Mode Kosong ("Belum ada komentar")</span>
          <input type="checkbox" id="chkCommentEmpty" ${cm.emptyState ? 'checked' : ''} />
        </label>

        <div class="field-row">
          <div class="field">
            <label>Judul Sheet</label>
            <input type="text" id="inpSheetTitle" value="${escapeHtml(cm.sheetTitle)}" />
          </div>
          <div class="field">
            <label>Berkomentar sebagai</label>
            <input type="text" id="inpReplyingAs" value="${escapeHtml(cm.replyingAs)}" />
          </div>
        </div>

        <div class="field">
          <label>Simulasi Komentar Masuk (Interval: <span id="lblAutoMs">${(cm.autoPlayIntervalMs / 1000).toFixed(1)}d</span>)</label>
          <div class="range-row">
            <input type="range" id="sliderAutoMs" min="400" max="3000" step="100" value="${cm.autoPlayIntervalMs}" />
            <button class="studio-btn primary sm" id="btnPlayLiveComments">▶ Simulasi</button>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-card-title">
          <span>Daftar Komentar (${cm.list.length})</span>
          <div style="display:flex; gap:4px;">
            <button class="studio-btn sm" id="btnGenAllCommentAvatars" title="Generate foto profil wajah ibu-ibu asli untuk semua komentar">🎲 Foto Ibu</button>
            <button class="studio-btn primary sm" id="btnAddComment">+ Tambah</button>
          </div>
        </div>

        <div style="display:flex; flex-direction:column; gap:9px;" id="commentsEditorList">
          ${cm.list.map((c, idx) => `
            <div class="comment-editor-card" data-cid="${c.id}">
              <div class="comment-editor-head">
                <strong>#${idx + 1} · @${escapeHtml(c.username)}</strong>
                <div class="mini-icon-actions">
                  <button class="mini-btn" data-cm-gen-avatar="${c.id}" title="Generate foto wajah ibu-ibu asli">🎲</button>
                  <label class="mini-btn" style="cursor:pointer;" title="Ganti foto profil akun ini">
                    📷 Foto
                    <input type="file" data-cm-avatar="${c.id}" accept="image/*" hidden />
                  </label>
                  <button class="mini-btn" data-cm-move="-1" data-cid="${c.id}" title="Naik">↑</button>
                  <button class="mini-btn" data-cm-move="1" data-cid="${c.id}" title="Turun">↓</button>
                  <button class="mini-btn" data-cm-reply="${c.id}" title="Tambah Balasan Anindita">+ Balas</button>
                  <button class="mini-btn del" data-cm-del="${c.id}" title="Hapus">✕</button>
                </div>
              </div>

              <div style="display:flex; align-items:center; gap:5px;">
                <select data-cm-mom-style="${c.id}" style="flex:1; padding:4px 5px; font-size:10.5px;">
                  ${renderMomStyleOptions(c.momStyle || 'campur')}
                </select>
                <button class="mini-btn" data-cm-gen-avatar="${c.id}" title="Generate foto sesuai pilihan">🎲 Acak</button>
              </div>

              <div class="field-row-3">
                <div class="field">
                  <input type="text" data-cm-field="username" data-cid="${c.id}" value="${escapeHtml(c.username)}" placeholder="username" />
                </div>
                <div class="field">
                  <input type="text" data-cm-field="time" data-cid="${c.id}" value="${escapeHtml(c.time)}" placeholder="12m" />
                </div>
                <div class="field">
                  <input type="text" data-cm-field="likes" data-cid="${c.id}" value="${escapeHtml(c.likes)}" placeholder="42" />
                </div>
              </div>

              <div class="field">
                <textarea data-cm-field="text" data-cid="${c.id}" style="min-height:48px;">${escapeHtml(c.text)}</textarea>
              </div>

              <div style="display:flex; gap:12px; font-size:11.5px;">
                <label class="toggle-row" style="gap:5px;">
                  <input type="checkbox" data-cm-chk="pinned" data-cid="${c.id}" ${c.pinned ? 'checked' : ''} />
                  <span>Pin</span>
                </label>
                <label class="toggle-row" style="gap:5px;">
                  <input type="checkbox" data-cm-chk="likedByCreator" data-cid="${c.id}" ${c.likedByCreator ? 'checked' : ''} />
                  <span>❤️ Kreator</span>
                </label>
                <label class="toggle-row" style="gap:5px;">
                  <input type="checkbox" data-cm-chk="verified" data-cid="${c.id}" ${c.verified ? 'checked' : ''} />
                  <span>Verified</span>
                </label>
              </div>

              ${(c.replies || []).map((rep, rIdx) => `
                <div class="reply-box-edit">
                  <div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; color:#94a0b8;">
                    <span>Balasan @${escapeHtml(rep.isCreator ? state.profile.username : rep.username)}</span>
                    <button class="mini-btn del" data-rep-del="${c.id}:${rIdx}">Hapus</button>
                  </div>
                  <input type="text" data-rep-text="${c.id}:${rIdx}" value="${escapeHtml(rep.text)}" style="background:#13161d; border:1px solid rgba(255,255,255,0.12); color:#fff; border-radius:6px; padding:5px 7px; font-size:11.5px;" />
                </div>
              `).join('')}
            </div>
          `).join('')}
        </div>
      </div>
    `;

    panel.querySelector('#selCommentBackdrop').addEventListener('change', (e) => {
      cm.backdropMode = e.target.value; saveState(); renderPhone();
    });
    panel.querySelector('#chkCommentEmpty').addEventListener('change', (e) => {
      stopLiveComments(); cm.emptyState = e.target.checked; saveState(); renderPhone();
    });
    panel.querySelector('#inpSheetTitle').addEventListener('input', (e) => { cm.sheetTitle = e.target.value; saveState(); renderPhone(); });
    panel.querySelector('#inpReplyingAs').addEventListener('input', (e) => { cm.replyingAs = e.target.value; saveState(); renderPhone(); });
    panel.querySelector('#sliderAutoMs').addEventListener('input', (e) => {
      cm.autoPlayIntervalMs = Number(e.target.value);
      panel.querySelector('#lblAutoMs').textContent = (cm.autoPlayIntervalMs / 1000).toFixed(1) + 'd';
      saveState();
    });
    panel.querySelector('#btnPlayLiveComments').addEventListener('click', startLiveCommentsSimulation);

    panel.querySelector('#btnGenAllCommentAvatars')?.addEventListener('click', () => {
      for (const c of cm.list) {
        c.avatar = pickMomPortraitByStyle(c.momStyle || 'campur');
      }
      saveState(); renderPhone(); renderInspector();
      showToast('Semua foto akun komentar diganti wajah ibu-ibu Asia/Indonesia!');
    });
    panel.querySelectorAll('[data-cm-mom-style]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const item = cm.list.find((x) => x.id === sel.getAttribute('data-cm-mom-style'));
        if (item) {
          item.momStyle = sel.value;
          item.avatar = pickMomPortraitByStyle(item.momStyle);
          saveState(); renderPhone(); renderInspector();
        }
      });
    });
    panel.querySelectorAll('[data-cm-gen-avatar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = cm.list.find((x) => x.id === btn.getAttribute('data-cm-gen-avatar'));
        if (!item) return;
        item.avatar = pickMomPortraitByStyle(item.momStyle || 'campur');
        saveState(); renderPhone(); renderInspector();
        showToast('Foto @' + item.username + ' diganti!');
      });
    });

    panel.querySelector('#btnAddComment').addEventListener('click', () => {
      stopLiveComments();
      cm.emptyState = false;
      const variedList = ['floral', 'sky', 'coffee', 'camera', 'sunset', 'journal', 'mountain'];
      const pick = variedList[cm.list.length % variedList.length];
      cm.list.unshift({
        id: 'c_' + Date.now(),
        username: 'ibu_baru_' + (cm.list.length + 1),
        avatar: makeVariedAvatar(pick),
        verified: false,
        text: 'Keren banget sharing-nya Mbak Anindita! Langsung aku save ya 🤍',
        time: 'Baru saja',
        likes: '12',
        liked: false,
        likedByCreator: false,
        pinned: false,
        replies: []
      });
      saveState(); renderPhone(); renderInspector();
    });

    panel.querySelectorAll('[data-cm-field]').forEach((el) => {
      el.addEventListener('input', () => {
        const cid = el.getAttribute('data-cid');
        const field = el.getAttribute('data-cm-field');
        const item = cm.list.find((x) => x.id === cid);
        if (item) {
          item[field] = el.value;
          saveState(); renderPhone();
        }
      });
    });

    panel.querySelectorAll('[data-cm-chk]').forEach((el) => {
      el.addEventListener('change', () => {
        const cid = el.getAttribute('data-cid');
        const field = el.getAttribute('data-cm-chk');
        const item = cm.list.find((x) => x.id === cid);
        if (item) {
          item[field] = el.checked;
          saveState(); renderPhone();
        }
      });
    });

    panel.querySelectorAll('[data-cm-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-cm-del');
        cm.list = cm.list.filter((x) => x.id !== cid);
        saveState(); renderPhone(); renderInspector();
      });
    });

    panel.querySelectorAll('[data-cm-avatar]').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const item = cm.list.find((x) => x.id === inp.getAttribute('data-cm-avatar'));
        if (!item) return;
        const reader = new FileReader();
        reader.onload = () => {
          item.avatar = reader.result;
          saveState(); renderPhone(); renderInspector();
          showToast('Foto profil @' + item.username + ' diperbarui!');
        };
        reader.readAsDataURL(file);
      });
    });

    panel.querySelectorAll('[data-cm-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-cid');
        const dir = Number(btn.getAttribute('data-cm-move'));
        const idx = cm.list.findIndex((x) => x.id === cid);
        const next = idx + dir;
        if (idx >= 0 && next >= 0 && next < cm.list.length) {
          const tmp = cm.list[idx];
          cm.list[idx] = cm.list[next];
          cm.list[next] = tmp;
          saveState(); renderPhone(); renderInspector();
        }
      });
    });

    panel.querySelectorAll('[data-cm-reply]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-cm-reply');
        const item = cm.list.find((x) => x.id === cid);
        if (item) {
          item.replies = item.replies || [];
          item.replies.push({
            id: 'r_' + Date.now(),
            username: state.profile.username,
            isCreator: true,
            text: `@${item.username} Makasih banyak ya Bu 🤍`,
            time: 'Baru saja',
            likes: '5'
          });
          saveState(); renderPhone(); renderInspector();
        }
      });
    });

    panel.querySelectorAll('[data-rep-text]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const [cid, rIdx] = inp.getAttribute('data-rep-text').split(':');
        const item = cm.list.find((x) => x.id === cid);
        if (item && item.replies[Number(rIdx)]) {
          item.replies[Number(rIdx)].text = inp.value;
          saveState(); renderPhone();
        }
      });
    });

    panel.querySelectorAll('[data-rep-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [cid, rIdx] = btn.getAttribute('data-rep-del').split(':');
        const item = cm.list.find((x) => x.id === cid);
        if (item) {
          item.replies.splice(Number(rIdx), 1);
          saveState(); renderPhone(); renderInspector();
        }
      });
    });
  }

  // =========================================================================
  // SCREEN SWITCHING, ZOOM & GLOBAL CONTROLS
  // =========================================================================

  function switchScreen(screenName) {
    stopLiveComments();
    anim.inspectorMode = 'screen';
    anim.seqSpotlightCommentId = null;
    state.activeScreen = screenName;
    saveState();

    document.querySelectorAll('#assetTabs .asset-tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-screen') === screenName);
    });

    renderPhone();
    renderInspector();
  }

  function applyZoom() {
    const stage = document.getElementById('studioStage');
    if (state.activeScreen === 'vfx_studio') {
      const scaler = document.getElementById('vfxCanvasScaler');
      const box = document.getElementById('vfxCanvasBox');
      if (!stage || !scaler || !box) return;
      const dims = getVfxCanvasDims();
      if (anim.zoomMode === 'auto') {
        const availW = Math.max(260, (scaler.clientWidth || stage.clientWidth) - 24);
        const availH = Math.max(200, (scaler.clientHeight || stage.clientHeight) - 16);
        const s = Math.min(availW / dims.w, availH / dims.h, 1.15);
        box.style.transform = `scale(${s.toFixed(3)})`;
      } else {
        box.style.transform = `scale(${anim.zoomMode})`;
      }
      return;
    }

    const wrapper = document.getElementById('phoneScaleWrapper');
    if (!stage || !wrapper) return;

    const frameH = state.showPhoneBezel ? 844 : 812;
    const frameW = state.showPhoneBezel ? 390 : 375;

    if (anim.zoomMode === 'auto') {
      const padH = document.body.classList.contains('recording-mode') ? 24 : 88;
      const padW = 40;
      const availH = Math.max(300, stage.clientHeight - padH);
      const availW = Math.max(240, stage.clientWidth - padW);
      const scale = Math.min(availH / frameH, availW / frameW, 1.12);
      wrapper.style.transform = `scale(${scale.toFixed(3)})`;
    } else {
      wrapper.style.transform = `scale(${anim.zoomMode})`;
    }
  }

  function toggleRecordingMode(forceState) {
    const active = typeof forceState === 'boolean'
      ? forceState
      : !document.body.classList.contains('recording-mode');
    document.body.classList.toggle('recording-mode', active);
    document.body.classList.remove('hud-hidden');
    document.body.classList.toggle('record-bg-green', active && anim.recordBg === 'green');
    setTimeout(applyZoom, 30);
    if (active) {
      showToast('Mode Rekam Aktif — Tekan H untuk sembunyikan HUD, Esc untuk keluar');
    }
  }

  function bindGlobalEvents() {
    // Asset tabs
    document.querySelectorAll('#assetTabs .asset-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.getAttribute('data-open-seq') === 'true') {
          anim.inspectorMode = 'sequence';
          document.querySelectorAll('#assetTabs .asset-tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
          renderInspector();
          return;
        }
        switchScreen(btn.getAttribute('data-screen'));
      });
    });

    // Global avatar upload & app name
    document.getElementById('inputGlobalAvatar').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.profile.avatarUrl = reader.result;
        saveState(); renderPhone();
        showToast('Foto profil @' + state.profile.username + ' diperbarui di semua layar!');
      };
      reader.readAsDataURL(file);
    });

    const inpAppName = document.getElementById('inputAppName');
    if (inpAppName) {
      inpAppName.value = state.appName || 'Instadream';
      inpAppName.addEventListener('input', (e) => {
        state.appName = e.target.value;
        saveState(); renderPhone();
      });
    }

    // Upload Own Story (+ icon or Cerita Anda)
    const inpOwnStory = document.getElementById('inputUploadOwnStory');
    if (inpOwnStory) {
      inpOwnStory.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        readMediaFilePersistently(file, (url, isVid) => {
          state.beranda.ownStory.hasStory = true;
          state.beranda.ownStory.mediaUrl = url;
          state.beranda.ownStory.mediaType = isVid ? 'video' : 'image';
          state.beranda.ownStory.timeAgo = 'Baru saja';
          anim.activeStoryId = 'own';
          saveState();
          if (state.activeScreen !== 'beranda') {
            switchScreen('beranda');
          } else {
            renderPhone();
            renderInspector();
          }
          showToast('Story Anindita berhasil diupload!');
          inpOwnStory.value = '';
        });
      });
    }

    // Theme picker
    document.querySelectorAll('[data-theme-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.theme = btn.getAttribute('data-theme-pick');
        document.querySelectorAll('[data-theme-pick]').forEach((b) => b.classList.toggle('active', b === btn));
        saveState(); renderPhone();
      });
    });

    // Phone toggles
    const chkBezel = document.getElementById('chkPhoneBezel');
    chkBezel.checked = state.showPhoneBezel;
    chkBezel.addEventListener('change', (e) => {
      state.showPhoneBezel = e.target.checked; saveState(); renderPhone(); applyZoom();
    });

    const chkStatus = document.getElementById('chkStatusBar');
    chkStatus.checked = state.showStatusBar;
    chkStatus.addEventListener('change', (e) => {
      state.showStatusBar = e.target.checked; saveState(); renderPhone();
    });

    const inpTime = document.getElementById('inputStatusTime');
    inpTime.value = state.statusTime;
    inpTime.addEventListener('input', (e) => {
      state.statusTime = e.target.value; saveState(); renderPhone();
    });

    const chkMarkers = document.getElementById('chkTrackingMarkers');
    chkMarkers.checked = state.trackingMarkers;
    chkMarkers.addEventListener('change', (e) => {
      state.trackingMarkers = e.target.checked; saveState(); renderPhone();
    });

    const chkCleanKey = document.getElementById('chkCleanKey');
    chkCleanKey.checked = state.cleanKeyOverlay;
    chkCleanKey.addEventListener('change', (e) => {
      state.cleanKeyOverlay = e.target.checked; saveState(); renderPhone();
    });

    // Quick animation buttons
    document.getElementById('btnQuickSequencePlay').addEventListener('click', toggleFullSequence);
    document.getElementById('btnQuickUploadPlay').addEventListener('click', toggleUploadAnim);
    document.getElementById('btnQuickUploadReset').addEventListener('click', resetUploadAnim);
    document.getElementById('btnQuickLiveComments').addEventListener('click', startLiveCommentsSimulation);

    // 4K 25fps Render & PNG Export buttons
    document.getElementById('btnToggleRender4K').addEventListener('click', toggleRender4K);
    document.getElementById('btnTopRenderVideo4K')?.addEventListener('click', toggleRender4K);
    document.getElementById('btnSnapshot4K').addEventListener('click', exportSnapshot4K);
    document.getElementById('btnSidebarSnap4K').addEventListener('click', exportSnapshot4K);
    document.getElementById('btnCopyProresCmd')?.addEventListener('click', () => {
      const dim = getRenderDimensions();
      const fps = getRenderFps();
      const fmt = (document.getElementById('selectRenderFormat')?.value || 'mp4').toLowerCase();
      const cmd = `ffmpeg -i "instadream-${dim.key}-${fps}fps-${state.activeScreen}.${fmt}" -c:v prores_ks -profile:v 2 -pix_fmt yuv422p10le -r ${fps} -s ${dim.width}x${dim.height} "instadream-${dim.key}-${fps}fps-prores422.mov"`;
      navigator.clipboard?.writeText(cmd).then(
        () => showToast(`Perintah ProRes 422 (${dim.width}×${dim.height} @ ${fps}fps) disalin!`),
        () => showToast(cmd)
      );
    });
    document.getElementById('selectRenderRes')?.addEventListener('change', () => {
      const dim = getRenderDimensions();
      const badge = document.getElementById('renderResBadge');
      if (badge) badge.textContent = `${dim.width}×${dim.height}`;
      updateRenderUI();
    });
    document.getElementById('selectRenderFps')?.addEventListener('change', () => {
      updateRenderUI();
    });
    document.getElementById('selectRenderAutoMode')?.addEventListener('change', (e) => {
      const durInp = document.getElementById('inpRenderDurSec');
      if (e.target.value === 'sequence' && durInp) {
        durInp.value = getSequenceTimeline().totalDurationSec.toFixed(1);
      }
      updateRenderUI();
    });

    // Stage zoom & record bg
    document.getElementById('selectZoom').addEventListener('change', (e) => {
      anim.zoomMode = e.target.value; applyZoom();
    });
    document.getElementById('selectRecordBg').addEventListener('change', (e) => {
      anim.recordBg = e.target.value;
      document.body.classList.toggle('record-bg-green', document.body.classList.contains('recording-mode') && anim.recordBg === 'green');
    });

    // Recording mode & HUD
    document.getElementById('btnRecordMode').addEventListener('click', () => toggleRecordingMode(true));
    document.getElementById('hudExitRecord').addEventListener('click', () => toggleRecordingMode(false));
    document.getElementById('hudSeqPlay').addEventListener('click', toggleFullSequence);
    document.getElementById('hudUploadPlay').addEventListener('click', toggleUploadAnim);
    document.getElementById('hudUploadReset').addEventListener('click', resetUploadAnim);
    document.getElementById('hudHideBtn').addEventListener('click', () => {
      document.body.classList.add('hud-hidden');
      showToast('HUD disembunyikan — tekan tombol H untuk menampilkan lagi');
    });

    // In-App Project Save & Manager
    document.getElementById('btnSaveProjectQuick').addEventListener('click', () => {
      saveCurrentToProject();
    });

    document.getElementById('btnOpenProjects').addEventListener('click', () => {
      anim.inspectorMode = 'projects';
      renderInspector();
    });

    // Save / Delete separate repo file (project-save.json) from left sidebar
    document.getElementById('btnQuickSaveRepoFile')?.addEventListener('click', async () => {
      try {
        const snap = getCleanStateSnapshot();
        snap._savedAt = Date.now();
        const resp = await fetch('/api/save-project-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(snap)
        });
        if (!resp.ok) throw new Error('Gagal');
        showToast('Semua foto & perubahan disimpan ke file terpisah project-save.json!');
      } catch (e) {
        showToast('Gagal menyimpan project-save.json (pastikan jalan di server localhost).');
      }
    });
    document.getElementById('btnQuickDelRepoFile')?.addEventListener('click', async () => {
      try {
        clearTimeout(repoSyncTimer);
        try { localStorage.setItem('instadream_repo_cleared', '1'); } catch (e) {}
        const resp = await fetch('/api/save-project-file', { method: 'DELETE' });
        if (!resp.ok) throw new Error('Gagal');
        showToast('File project-save.json dihapus! Repo sekarang bersih tanpa data Anda.');
      } catch (e) {
        showToast('Gagal menghapus project-save.json.');
      }
    });

    // Restore Legacy Data (v1-v7)
    document.getElementById('btnRestoreLegacy')?.addEventListener('click', () => {
      const legacy = findLatestLegacyRaw();
      if (!legacy) {
        showToast('Tidak ada data versi lama (v1–v7) yang tersimpan di browser ini.');
        return;
      }
      try {
        const parsed = JSON.parse(legacy.raw);
        state = mergeDeep(deepClone(DEFAULT_STATE), parsed);
        saveState();
        localStorage.setItem('instadream_legacy_restored_v8', legacy.key);
        switchScreen(state.activeScreen || 'beranda');
        showToast('Editan lama dari ' + legacy.key + ' berhasil dipulihkan!');
      } catch (e) {
        showToast('Gagal memulihkan data lama.');
      }
    });

    // Reset All
    document.getElementById('btnResetAll').addEventListener('click', () => {
      if (!confirm('Kembalikan semua teks, komentar, dan pengaturan ke default @aninditasafitri?')) return;
      stopUploadAnim();
      stopLiveComments();
      localStorage.removeItem(STORAGE_KEY);
      state = deepClone(DEFAULT_STATE);
      switchScreen('beranda');
      showToast('Semua pengaturan dikembalikan ke default.');
    });

    // Keyboard shortcuts (especially handy in Recording Mode!)
    window.addEventListener('keydown', (e) => {
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'Escape' && document.body.classList.contains('recording-mode')) {
        toggleRecordingMode(false);
      } else if ((e.key === 'h' || e.key === 'H') && document.body.classList.contains('recording-mode')) {
        document.body.classList.toggle('hud-hidden');
      } else if (e.key === 's' || e.key === 'S') {
        toggleFullSequence();
      } else if (e.code === 'Space') {
        e.preventDefault();
        toggleUploadAnim();
      } else if (e.key === 'r' || e.key === 'R') {
        resetUploadAnim();
      }
    });

    window.addEventListener('resize', applyZoom);
  }

  // =========================================================================
  // 4K & 25FPS VIDEO / PNG RENDER ENGINE (CANVAS + MEDIARECORDER)
  // =========================================================================

  const renderState = {
    active: false,
    recorder: null,
    chunks: [],
    timerId: null,
    frameCount: 0,
    busy: false,
    cachedCss: null,
    embeddedFontCss: null,
    inlinedImages: {}
  };

  async function inlineCloneExternalImages(clone, sourceRoot) {
    const imgs = Array.from(clone.querySelectorAll('img'));
    const origImgs = sourceRoot ? Array.from(sourceRoot.querySelectorAll('img')) : [];
    for (let i = 0; i < imgs.length; i++) {
      const img = imgs[i];
      const src = img.getAttribute('src') || '';
      if (!src || src.startsWith('data:') || src.startsWith('blob:')) continue;
      if (renderState.inlinedImages[src]) {
        img.setAttribute('src', renderState.inlinedImages[src]);
        continue;
      }
      let dataUrl = '';
      try {
        const resp = await fetch(src, { mode: 'cors' });
        if (resp.ok) {
          const blob = await resp.blob();
          dataUrl = await new Promise((res) => {
            const r = new FileReader();
            r.onloadend = () => res(typeof r.result === 'string' ? r.result : '');
            r.readAsDataURL(blob);
          });
        }
      } catch (e) {}
      if (!dataUrl && origImgs[i] && origImgs[i].complete && origImgs[i].naturalWidth > 0) {
        try {
          const c = document.createElement('canvas');
          c.width = origImgs[i].naturalWidth;
          c.height = origImgs[i].naturalHeight;
          c.getContext('2d').drawImage(origImgs[i], 0, 0);
          dataUrl = c.toDataURL('image/jpeg', 0.88);
        } catch (e) {}
      }
      if (dataUrl) {
        renderState.inlinedImages[src] = dataUrl;
        img.setAttribute('src', dataUrl);
      }
    }
  }

  function getRenderDimensions() {
    const resKey = document.getElementById('selectRenderRes')?.value || '1080_vertical';
    if (resKey === '4k_phone_exact') return { width: 1846, height: 3996, key: '4k-hp-1846x3996' };
    if (resKey === '4k_dci_flat') return { width: 3996, height: 2160, key: '4k-3996x2160' };
    if (resKey === '4k_landscape') return { width: 3840, height: 2160, key: '4k-16x9' };
    if (resKey === '1080_landscape') return { width: 1920, height: 1080, key: '1080p-16x9' };
    if (resKey === '1080_vertical') return { width: 1080, height: 1920, key: '1080p-9x16' };
    return { width: 2160, height: 3840, key: '4k-9x16' };
  }

  function getRenderFps() {
    return Number(document.getElementById('selectRenderFps')?.value || 25);
  }

  async function ensureEmbeddedFontsCss() {
    if (renderState.embeddedFontCss !== null) return renderState.embeddedFontCss;
    try {
      const resp = await fetch('https://fonts.googleapis.com/css2?family=Grand+Hotel&display=swap');
      if (!resp.ok) throw new Error('font css fetch failed');
      let fontCss = await resp.text();
      const urls = [...new Set([...fontCss.matchAll(/url\((https:\/\/[^)]+)\)/g)].map((m) => m[1]))];
      for (const u of urls) {
        const fResp = await fetch(u);
        if (!fResp.ok) continue;
        const blob = await fResp.blob();
        const dataUri = await new Promise((res) => {
          const r = new FileReader();
          r.onloadend = () => res(r.result);
          r.readAsDataURL(blob);
        });
        fontCss = fontCss.split(u).join(dataUri);
      }
      renderState.embeddedFontCss = fontCss;
    } catch (e) {
      renderState.embeddedFontCss = '';
    }
    return renderState.embeddedFontCss;
  }

  function collectInlineStyles() {
    if (renderState.cachedCss !== null) return renderState.cachedCss;
    let cssText = '';
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        if (sheet.href && sheet.href.includes('fonts.googleapis.com')) continue;
        const rules = sheet.cssRules || sheet.rules;
        if (!rules) continue;
        for (const r of Array.from(rules)) {
          if (!r.cssText.startsWith('@import')) {
            cssText += r.cssText + '\n';
          }
        }
      } catch (e) {
        // Ignore cross-origin stylesheet restrictions
      }
    }
    const baseBodyFont = getComputedStyle(document.body).fontFamily || '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    cssText = `:host, *, *::before, *::after { box-sizing: border-box; }\n.render-svg-root, .phone-screen { font-family: ${baseBodyFont}; color: #ffffff; -webkit-font-smoothing: antialiased; }\n` + cssText;
    renderState.cachedCss = cssText;
    return cssText;
  }

  async function snapshotVfxStudioToCanvas(canvas, tOverride = null) {
    const box = document.getElementById('vfxCanvasBox');
    if (!box) return false;
    const dims = getVfxCanvasDims();
    const vs = getVfxStudioState();
    const t = tOverride !== null ? tOverride : vfxRuntime.currentTime;

    const clone = box.cloneNode(true);
    clone.style.transform = 'none';
    clone.style.width = `${dims.w}px`;
    clone.style.height = `${dims.h}px`;
    clone.style.background = 'transparent';
    clone.style.backgroundImage = 'none';
    clone.className = 'vfx-canvas-box is-rendering-clean';
    applyVfxFrameToDom(clone, t, true);
    await inlineCloneExternalImages(clone, box);

    return new Promise((resolve) => {

      const baseFont = getComputedStyle(document.body).fontFamily || '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      const fontCss = renderState.embeddedFontCss || '';
      const cssText = fontCss + '\n' + collectInlineStyles();
      const serialized = new XMLSerializer().serializeToString(clone);
      const svgMarkup = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${dims.w}" height="${dims.h}">
          <foreignObject width="100%" height="100%">
            <div xmlns="http://www.w3.org/1999/xhtml" class="render-svg-root" style="width:${dims.w}px; height:${dims.h}px; overflow:hidden; font-family:${escapeHtml(baseFont)};">
              <style>${cssText}</style>
              ${serialized}
            </div>
          </foreignObject>
        </svg>
      `;

      const svgUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgMarkup);
      const img = new Image();
      img.onload = () => {
        const ctx = canvas.getContext('2d');
        const cw = canvas.width;
        const ch = canvas.height;
        const bgMode = vs.vfxBgMode || 'greenscreen';
        if (bgMode === 'transparent') {
          ctx.clearRect(0, 0, cw, ch);
        } else {
          ctx.fillStyle = bgMode === 'bluescreen' ? '#0000ff' : bgMode === 'black' ? '#000000' : '#00ff00';
          ctx.fillRect(0, 0, cw, ch);
        }
        const scale = Math.min(cw / dims.w, ch / dims.h);
        const dw = dims.w * scale;
        const dh = dims.h * scale;
        const dx = (cw - dw) / 2;
        const dy = (ch - dh) / 2;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, dx, dy, dw, dh);
        resolve(true);
      };
      img.onerror = () => resolve(false);
      img.src = svgUrl;
    });
  }

  async function snapshotPhoneToCanvas(canvas, tOverride = null) {
    if (state.activeScreen === 'vfx_studio') {
      return snapshotVfxStudioToCanvas(canvas, tOverride);
    }
    const screenEl = document.getElementById('phoneScreen');
    if (!screenEl) return false;

    const srcW = screenEl.offsetWidth || 375;
    const srcH = screenEl.offsetHeight || 812;
    const clone = screenEl.cloneNode(true);
    await inlineCloneExternalImages(clone, screenEl);

    return new Promise((resolve) => {
      let vfxBgMode = document.getElementById('selectRenderVfxBg')?.value || 'black';
      if (state.activeScreen === 'popup_vfx') vfxBgMode = state.popupVfx.bgMode || 'greenscreen';
      else if (state.activeScreen === 'upload_vfx') vfxBgMode = state.beranda.uploadVfxBg || 'greenscreen';
      const isAlphaPopup = vfxBgMode === 'transparent' || vfxBgMode === 'alpha';
      if (isAlphaPopup) {
        clone.style.background = 'transparent';
        const vp = clone.querySelector('.ig-viewport');
        if (vp) {
          vp.classList.remove('vfx-checkerboard');
          vp.style.background = 'transparent';
        }
      }

      // Freeze CSS animations at deterministic timestamp tOverride when capturing offline 25fps frames
      if (tOverride !== null && state.activeScreen === 'popup_vfx') {
        const animEl = clone.querySelector('.popup-anim-wrap');
        if (animEl) {
          animEl.style.animationDelay = `-${tOverride.toFixed(3)}s`;
          animEl.style.animationPlayState = 'paused';
        }
      }
      const origScrolls = screenEl.querySelectorAll('.ig-scroll-body, .comments-list-area');
      const cloneScrolls = clone.querySelectorAll('.ig-scroll-body, .comments-list-area');
      origScrolls.forEach((orig, idx) => {
        const cEl = cloneScrolls[idx];
        if (!cEl || !orig.scrollTop) return;
        const shiftWrap = document.createElement('div');
        shiftWrap.style.transform = `translateY(-${orig.scrollTop}px)`;
        while (cEl.firstChild) shiftWrap.appendChild(cEl.firstChild);
        cEl.appendChild(shiftWrap);
      });

      // Replace <video> elements with current frame snapshots
      const origVideos = screenEl.querySelectorAll('video');
      const cloneVideos = clone.querySelectorAll('video');
      origVideos.forEach((vid, idx) => {
        const cVid = cloneVideos[idx];
        if (!cVid || vid.readyState < 2) return;
        try {
          const tmp = document.createElement('canvas');
          tmp.width = vid.videoWidth || 375;
          tmp.height = vid.videoHeight || 667;
          tmp.getContext('2d').drawImage(vid, 0, 0, tmp.width, tmp.height);
          const imgEl = document.createElement('img');
          imgEl.src = tmp.toDataURL('image/jpeg', 0.9);
          imgEl.style.width = '100%';
          imgEl.style.height = '100%';
          imgEl.style.objectFit = 'cover';
          cVid.replaceWith(imgEl);
        } catch (e) {}
      });

      const baseFont = getComputedStyle(document.body).fontFamily || '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      clone.style.fontFamily = baseFont;
      const fontCss = renderState.embeddedFontCss || '';
      const cssText = fontCss + '\n' + collectInlineStyles();
      const serializer = new XMLSerializer();
      const serialized = serializer.serializeToString(clone);

      const svgMarkup = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${srcW}" height="${srcH}">
          <foreignObject width="100%" height="100%">
            <div xmlns="http://www.w3.org/1999/xhtml" class="render-svg-root" style="width:${srcW}px; height:${srcH}px; overflow:hidden; font-family:${escapeHtml(baseFont)};">
              <style>${cssText}</style>
              ${serialized}
            </div>
          </foreignObject>
        </svg>
      `;

      const svgUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgMarkup);
      const img = new Image();
      img.onload = () => {
        const ctx = canvas.getContext('2d');
        const cw = canvas.width;
        const ch = canvas.height;
        if (isAlphaPopup) {
          ctx.clearRect(0, 0, cw, ch);
        } else {
          const fillHex = (vfxBgMode === 'green' || vfxBgMode === 'greenscreen' || anim.recordBg === 'green')
            ? '#00ff00'
            : (vfxBgMode === 'blue' || vfxBgMode === 'bluescreen')
              ? '#0000ff'
              : '#000000';
          ctx.fillStyle = fillHex;
          ctx.fillRect(0, 0, cw, ch);
        }

        const scale = Math.min(cw / srcW, ch / srcH);
        const dw = srcW * scale;
        const dh = srcH * scale;
        const dx = (cw - dw) / 2;
        const dy = (ch - dh) / 2;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, dx, dy, dw, dh);
        resolve(true);
      };
      img.onerror = () => resolve(false);
      img.src = svgUrl;
    });
  }

  async function exportSnapshot4K() {
    await ensureEmbeddedFontsCss();
    const dim = getRenderDimensions();
    const canvas = document.createElement('canvas');
    canvas.width = dim.width;
    canvas.height = dim.height;
    showToast(`Merender PNG ${dim.width}×${dim.height}...`);
    const ok = await snapshotPhoneToCanvas(canvas);
    if (!ok) {
      showToast('Gagal merender snapshot 4K.');
      return;
    }
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `instadream-${dim.key}-${state.activeScreen}.png`;
    a.click();
    showToast(`PNG ${dim.width}×${dim.height} berhasil disimpan!`);
  }

  function updateRenderUI() {
    const btn = document.getElementById('btnToggleRender4K');
    const topBtn = document.getElementById('btnTopRenderVideo4K');
    const vfxBtn = document.getElementById('btnVfxRenderVideo');
    const popupBtn = document.getElementById('btnPopupRenderVideo4K');
    const seqRenderBtn = document.getElementById('btnRenderSequenceInsp');
    const status = document.getElementById('render4kStatus');
    const dims = getRenderDimensions();
    const fps = getRenderFps();
    const totF = renderState.totalFrames || 0;
    const pct = totF > 0 ? Math.min(100, Math.round((renderState.frameCount / totF) * 100)) : 0;
    const estOutSec = totF > 0 ? (totF / fps).toFixed(2) : (renderState.frameCount / fps).toFixed(2);
    if (btn) {
      btn.textContent = renderState.active
        ? `⏹ Batal / Cancel (${renderState.frameCount}/${totF || '?'})`
        : `🎬 Render Video ${dims.width}×${dims.height} ${fps}fps`;
    }
    if (seqRenderBtn) {
      seqRenderBtn.textContent = renderState.active
        ? `⏹ Batal Render (${pct}%)`
        : `🎬 Render Sequence (${dims.width}×${dims.height} @ ${fps}fps CFR)`;
    }
    if (topBtn) {
      topBtn.textContent = renderState.active ? `⏹ Batal (${pct}%)` : '🎬 Render MP4';
    }
    if (popupBtn) {
      popupBtn.textContent = renderState.active ? `⏹ Batal (${renderState.frameCount}f)` : `🎬 Video ${dims.width}×${dims.height} ${fps}fps`;
    }
    if (vfxBtn) {
      vfxBtn.textContent = renderState.active
        ? `⏹ Batal (${renderState.frameCount}/${totF || '?'} fr)`
        : `🎬 Render Video VFX ${fps}fps (${dims.width}×${dims.height})`;
    }
    if (status) {
      status.style.display = renderState.active ? 'block' : 'none';
      status.textContent = totF > 0
        ? `● Rendering Frame ${renderState.frameCount} / ${totF} (${pct}%) · Out: ${estOutSec} dtk @ ${fps}fps CFR`
        : `● Rendering Frame ${renderState.frameCount} · Out: ${estOutSec} dtk @ ${fps}fps CFR`;
    }
  }

  function buildMp4FromH264Chunks(chunks, avcDesc, width, height, fps, isMov = false) {
    const enc = new TextEncoder();
    const u32 = (v) => new Uint8Array([(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]);
    const u16 = (v) => new Uint8Array([(v >>> 8) & 255, v & 255]);
    const concat = (...arrs) => {
      const total = arrs.reduce((s, a) => s + a.byteLength, 0);
      const out = new Uint8Array(total);
      let off = 0;
      for (const a of arrs) {
        const u8 = a instanceof Uint8Array ? a : new Uint8Array(a);
        out.set(u8, off);
        off += u8.byteLength;
      }
      return out;
    };
    const box = (type, ...payloads) => {
      const body = concat(...payloads);
      return concat(u32(body.byteLength + 8), enc.encode(type), body);
    };
    const fullBox = (type, version, flags, ...payloads) => {
      return box(type, new Uint8Array([version, (flags >>> 16) & 255, (flags >>> 8) & 255, flags & 255]), ...payloads);
    };

    const ftyp = isMov
      ? box('ftyp', enc.encode('qt  '), u32(0x20050300), enc.encode('qt  '))
      : box('ftyp', enc.encode('isom'), u32(0x00000200), enc.encode('isomiso2avc1mp41'));

    const timescale = Math.max(1, Math.round(fps)) * 1000;
    const totalSamples = chunks.length;
    const mvhdTimescale = 1000;
    const mvhdDur = Math.max(1, Math.round((totalSamples / fps) * mvhdTimescale));
    const mdhdDur = Math.max(1, totalSamples * 1000);
    const identityMatrix = concat(
      u32(0x00010000), u32(0), u32(0),
      u32(0), u32(0x00010000), u32(0),
      u32(0), u32(0), u32(0x40000000)
    );

    const mvhd = fullBox('mvhd', 0, 0,
      u32(0), u32(0), u32(mvhdTimescale), u32(mvhdDur),
      u32(0x00010000), u16(0x0100), new Uint8Array(10),
      identityMatrix, new Uint8Array(24), u32(2)
    );

    const tkhd = fullBox('tkhd', 0, 3,
      u32(0), u32(0), u32(1), u32(0), u32(mvhdDur),
      new Uint8Array(8), u16(0), u16(0), u16(0), u16(0),
      identityMatrix, u32((width & 0xffff) << 16), u32((height & 0xffff) << 16)
    );

    const mdhd = fullBox('mdhd', 0, 0,
      u32(0), u32(0), u32(timescale), u32(mdhdDur),
      u16(0x55c4), u16(0)
    );

    const hdlr = fullBox('hdlr', 0, 0,
      u32(0), enc.encode('vide'), new Uint8Array(12), enc.encode('VideoHandler\0')
    );

    const vmhd = fullBox('vmhd', 0, 1, u16(0), u16(0), u16(0), u16(0));
    const urlBox = fullBox('url ', 0, 1);
    const dref = fullBox('dref', 0, 0, u32(1), urlBox);
    const dinf = box('dinf', dref);

    const avcC = box('avcC', avcDesc instanceof Uint8Array ? avcDesc : new Uint8Array(avcDesc));
    const avc1 = box('avc1',
      new Uint8Array(6), u16(1),
      new Uint8Array(16),
      u16(width), u16(height),
      u32(0x00480000), u32(0x00480000),
      u32(0), u16(1),
      new Uint8Array(32),
      u16(0x0018), u16(0xffff),
      avcC
    );
    const stsd = fullBox('stsd', 0, 0, u32(1), avc1);
    const stts = fullBox('stts', 0, 0, u32(1), u32(totalSamples), u32(1000));

    const keyIndices = [];
    for (let i = 0; i < totalSamples; i++) {
      if (chunks[i].isKey) keyIndices.push(i + 1);
    }
    if (!keyIndices.length && totalSamples > 0) keyIndices.push(1);
    const stss = fullBox('stss', 0, 0, u32(keyIndices.length), ...keyIndices.map((idx) => u32(idx)));

    const stsc = fullBox('stsc', 0, 0, u32(1), u32(1), u32(totalSamples), u32(1));
    const stsz = fullBox('stsz', 0, 0, u32(0), u32(totalSamples), ...chunks.map((c) => u32(c.data.byteLength)));

    const buildMoovWithOffset = (mdatDataOffset) => {
      const stco = fullBox('stco', 0, 0, u32(1), u32(mdatDataOffset));
      const stbl = box('stbl', stsd, stts, stss, stsc, stsz, stco);
      const minf = box('minf', vmhd, dinf, stbl);
      const mdia = box('mdia', mdhd, hdlr, minf);
      const trak = box('trak', tkhd, mdia);
      return box('moov', mvhd, trak);
    };

    const dummyMoov = buildMoovWithOffset(0);
    const mdatDataOffset = ftyp.byteLength + dummyMoov.byteLength + 8;
    const moov = buildMoovWithOffset(mdatDataOffset);
    const mdat = box('mdat', ...chunks.map((c) => c.data));

    return new Blob([ftyp, moov, mdat], { type: isMov ? 'video/quicktime' : 'video/mp4' });
  }

  function stopRender4K() {
    if (!renderState.active) return;
    renderState.active = false;
    clearInterval(renderState.timerId);
    renderState.timerId = null;
    if (renderState.recorder && renderState.recorder.state !== 'inactive') {
      try { renderState.recorder.stop(); } catch (e) {}
    }
    document.getElementById('phoneScreen')?.classList.remove('is-offline-render');
    updateRenderUI();
  }

  async function waitPhoneImagesReady(screenEl) {
    if (!screenEl) return;
    const imgs = Array.from(screenEl.querySelectorAll('img')).filter((im) => im.getAttribute('src') && !im.complete);
    if (!imgs.length) return;
    await Promise.all(imgs.map((im) => new Promise((res) => {
      const done = () => res();
      im.addEventListener('load', done, { once: true });
      im.addEventListener('error', done, { once: true });
      setTimeout(done, 1200);
    })));
  }

  async function startRender4K() {
    await ensureEmbeddedFontsCss();
    const dim = getRenderDimensions();
    const fps = getRenderFps();
    const autoMode = document.getElementById('selectRenderAutoMode')?.value || 'current_tab';
    const format = (document.getElementById('selectRenderFormat')?.value || 'mp4').toLowerCase();
    const isMov = format === 'mov';
    const ext = isMov ? 'mov' : 'mp4';

    const workCanvas = document.createElement('canvas');
    workCanvas.width = dim.width;
    workCanvas.height = dim.height;

    const screenEl = document.getElementById('phoneScreen');
    const isVfxStudio = state.activeScreen === 'vfx_studio';
    const isSequenceMode = !isVfxStudio && (autoMode === 'sequence' || (autoMode === 'current_tab' && anim.inspectorMode === 'sequence'));
    const isUploadMode = !isVfxStudio && !isSequenceMode && (
      autoMode === 'upload' ||
      (autoMode === 'current_tab' && (
        state.activeScreen === 'upload_vfx' ||
        (state.activeScreen === 'beranda' && state.beranda.showUploadBar) ||
        (state.activeScreen === 'popup_vfx' && (state.popupVfx.assetType === 'upload_bar' || state.popupVfx.assetType === 'upload_bar_wide'))
      ))
    );
    const isCascadeMode = !isVfxStudio && !isSequenceMode && autoMode === 'current_tab' && state.activeScreen === 'popup_vfx' && (state.popupVfx.assetType === 'comment_cascade' || state.popupVfx.assetType === 'comment_cascade_down');

    const manualDurOverride = Number(document.getElementById('inpRenderDurSec')?.value || 0);
    let targetSec = 4.0;
    if (isSequenceMode) {
      // Sutradara sequence uses its own deterministic timeline sum (never truncated/sped up by manual field)
      const tl = getSequenceTimeline(state.sequence);
      targetSec = tl.totalDurationSec;
      const durInp = document.getElementById('inpRenderDurSec');
      if (durInp) durInp.value = targetSec.toFixed(1);
    } else if (manualDurOverride > 0) {
      targetSec = manualDurOverride;
    } else if (isVfxStudio) {
      stopVfxPlayback();
      targetSec = Math.max(0.5, Number(getVfxStudioState().footageDuration) || 8);
    } else if (isUploadMode) {
      stopUploadAnim();
      targetSec = Math.max(0.5, Number(state.beranda.uploadDurationSec) || 5) + 0.8;
    } else if (isCascadeMode) {
      targetSec = Math.max(2.5, Number(state.popupVfx.cascadeTotalSec) || 7.0);
    } else if (autoMode === 'manual') {
      targetSec = 10.0;
    } else if (state.activeScreen === 'popup_vfx') {
      anim.popupReplayKey += 1;
      renderPhone();
      targetSec = 4.0;
    } else {
      targetSec = 5.0;
    }

    const totalFrames = Math.max(1, Math.round(targetSec * fps));
    const upStart = Math.max(0, Math.min(100, Number(state.beranda.uploadStartPct ?? 0)));
    const upEnd = Math.max(upStart, Math.min(100, Number(state.beranda.uploadEndPct ?? 100)));
    const upDur = manualDurOverride > 0 ? manualDurOverride : Math.max(0.5, Number(state.beranda.uploadDurationSec) || 5);
    const targetBitrate = (dim.width >= 3840 || dim.height >= 3840)
      ? 35000000
      : (dim.width >= 2160 ? 25000000 : 14000000);

    renderState.chunks = [];
    renderState.frameCount = 0;
    renderState.totalFrames = totalFrames;
    renderState.busy = false;
    renderState.active = true;
    renderState.recorder = null;
    updateRenderUI();

    stopFullSequence(true);
    stopUploadAnim();
    stopLiveComments();

    if (screenEl) screenEl.classList.add('is-offline-render');

    // Check WebCodecs H.264 Baseline Profile first (no B-frames so DTS === PTS at exact CFR fps!)
    let useWebCodecs = typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined';
    let h264Codec = '';
    if (useWebCodecs) {
      const candidates = ['avc1.420033', 'avc1.42E02A', 'avc1.420028', 'avc1.42001F', 'avc1.4D0033', 'avc1.640033'];
      for (const c of candidates) {
        try {
          const sup = await VideoEncoder.isConfigSupported({
            codec: c,
            width: dim.width,
            height: dim.height,
            framerate: fps,
            bitrate: targetBitrate,
            avc: { format: 'avc' }
          });
          if (sup && sup.supported) {
            h264Codec = c;
            break;
          }
        } catch (e) {}
      }
      if (!h264Codec) useWebCodecs = false;
    }

    if (isCascadeMode) {
      startCommentCascade();
    }

    try {
      if (useWebCodecs) {
        const encodedChunks = [];
        let avcDescription = null;
        let encodeError = null;

        const encoder = new VideoEncoder({
          output: (chunk, meta) => {
            if (meta && meta.decoderConfig && meta.decoderConfig.description && !avcDescription) {
              avcDescription = new Uint8Array(meta.decoderConfig.description);
            }
            const buf = new Uint8Array(chunk.byteLength);
            chunk.copyTo(buf);
            encodedChunks.push({ data: buf, isKey: chunk.type === 'key' });
          },
          error: (err) => { encodeError = err; }
        });

        encoder.configure({
          codec: h264Codec,
          width: dim.width,
          height: dim.height,
          framerate: fps,
          bitrate: targetBitrate,
          avc: { format: 'avc' }
        });

        const estOutSec = (totalFrames / fps).toFixed(2);
        showToast(`Merender offline ${totalFrames} frame (${estOutSec}s @ ${fps}fps CFR · ${dim.width}×${dim.height})...`);
        const frameDurUs = Math.round(1000000 / fps);

        for (let i = 0; i < totalFrames; i++) {
          if (!renderState.active || encodeError) break;
          const tStep = i / fps;

          if (isSequenceMode) {
            renderSequenceAtTime(tStep, true);
            if (screenEl) void screenEl.offsetHeight;
            await waitPhoneImagesReady(screenEl);
            await new Promise((r) => setTimeout(r, 0));
          } else if (isUploadMode) {
            const u = Math.min(1, tStep / upDur);
            state.beranda.uploadProgress = upStart + u * (upEnd - upStart);
            updateUploadBarDomOnly();
            const fill = document.getElementById('igUploadFill');
            if (fill) fill.style.transition = 'none';
            await new Promise((r) => setTimeout(r, 0));
          }

          await snapshotPhoneToCanvas(workCanvas, (isVfxStudio || state.activeScreen === 'popup_vfx') ? tStep : null);
          while (encoder.encodeQueueSize > 4 && renderState.active && !encodeError) {
            await new Promise((r) => setTimeout(r, 10));
          }
          const vFrame = new VideoFrame(workCanvas, {
            timestamp: i * frameDurUs,
            duration: frameDurUs
          });
          encoder.encode(vFrame, { keyFrame: i % fps === 0 });
          vFrame.close();

          renderState.frameCount = i + 1;
          updateRenderUI();
          if (isCascadeMode) {
            await new Promise((r) => setTimeout(r, Math.round(1000 / fps)));
          }
        }

        if (isCascadeMode) stopCommentCascade();

        if (!renderState.active) {
          try { encoder.close(); } catch (e) {}
          showToast('Render dibatalkan.');
          return;
        }

        try { await encoder.flush(); } catch (e) {}
        try { encoder.close(); } catch (e) {}

        if (encodeError) {
          showToast('Encoder H.264 error, mencoba fallback...');
        } else if (encodedChunks.length > 0 && avcDescription) {
          const finalBlob = buildMp4FromH264Chunks(encodedChunks, avcDescription, dim.width, dim.height, fps, isMov);
          const screenLabel = isSequenceMode ? 'sequence' : state.activeScreen;
          window.__lastRenderedVideoMeta = {
            frames: encodedChunks.length,
            fps,
            durationSec: Number((encodedChunks.length / fps).toFixed(4)),
            targetSec: Number(targetSec.toFixed(4)),
            width: dim.width,
            height: dim.height,
            codec: h264Codec,
            bytes: finalBlob.size,
            mode: isSequenceMode ? 'sequence' : autoMode,
            postTarget: state.sequence?.postTarget || 'seminar'
          };
          window.__lastRenderedBlob = finalBlob;
          const url = URL.createObjectURL(finalBlob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `instadream-${dim.key}-${fps}fps-${screenLabel}.${ext}`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          renderState.active = false;
          renderState.totalFrames = 0;
          updateRenderUI();
          const durSec = (encodedChunks.length / fps).toFixed(2);
          showToast(`Render selesai! ${encodedChunks.length} frame · ${durSec}s @ ${fps}fps CFR (${ext.toUpperCase()}) diunduh.`);
          return;
        }
      }

      // Fallback if WebCodecs H.264 is unavailable on this device
      if (typeof MediaRecorder === 'undefined') {
        showToast('Browser ini tidak mendukung VideoEncoder atau MediaRecorder.');
        return;
      }
      const capturedBlobs = [];
      for (let i = 0; i < totalFrames; i++) {
        if (!renderState.active) break;
        const tStep = i / fps;
        if (isSequenceMode) {
          renderSequenceAtTime(tStep, true);
          if (screenEl) void screenEl.offsetHeight;
          await waitPhoneImagesReady(screenEl);
        } else if (isUploadMode) {
          const u = Math.min(1, tStep / upDur);
          state.beranda.uploadProgress = upStart + u * (upEnd - upStart);
          updateUploadBarDomOnly();
        }
        await snapshotPhoneToCanvas(workCanvas, (isVfxStudio || state.activeScreen === 'popup_vfx') ? tStep : null);
        const frameBlob = await new Promise((res) => workCanvas.toBlob((b) => res(b), 'image/webp', 0.94));
        if (frameBlob) capturedBlobs.push(frameBlob);
        renderState.frameCount = i + 1;
        updateRenderUI();
        await new Promise((r) => setTimeout(r, 0));
      }
      if (isCascadeMode) stopCommentCascade();
      if (!renderState.active || !capturedBlobs.length) {
        if (!renderState.active) showToast('Render dibatalkan.');
        return;
      }
      const outCanvas = document.createElement('canvas');
      outCanvas.width = dim.width;
      outCanvas.height = dim.height;
      const outCtx = outCanvas.getContext('2d');
      const stream = outCanvas.captureStream(fps);
      const recorder = new MediaRecorder(stream, { videoBitsPerSecond: targetBitrate });
      renderState.recorder = recorder;
      recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) renderState.chunks.push(e.data); };
      await new Promise((resolveDone) => {
        recorder.onstop = () => {
          const blob = new Blob(renderState.chunks, { type: isMov ? 'video/quicktime' : 'video/mp4' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `instadream-${dim.key}-${fps}fps-${isSequenceMode ? 'sequence' : state.activeScreen}.${ext}`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          showToast(`Render selesai! ${capturedBlobs.length} frame (${ext.toUpperCase()}) diunduh.`);
          resolveDone();
        };
        recorder.start(250);
        const frameIntervalMs = 1000 / fps;
        const startClock = performance.now();
        (async () => {
          for (let k = 0; k < capturedBlobs.length; k++) {
            const bmp = await createImageBitmap(capturedBlobs[k]);
            outCtx.clearRect(0, 0, dim.width, dim.height);
            outCtx.drawImage(bmp, 0, 0);
            bmp.close();
            const waitMs = (startClock + (k + 1) * frameIntervalMs) - performance.now();
            if (waitMs > 1) await new Promise((r) => setTimeout(r, waitMs));
          }
          if (recorder.state !== 'inactive') recorder.stop();
        })();
      });
    } finally {
      if (screenEl) screenEl.classList.remove('is-offline-render');
      renderState.active = false;
      renderState.totalFrames = 0;
      updateRenderUI();
    }
  }

  function toggleRender4K() {
    if (renderState.active) stopRender4K();
    else startRender4K();
  }

  // Initialize app
  async function init() {
    // Load IndexedDB BEFORE any switchScreen/saveState call so large photos are never overwritten
    const idbData = await idbLoad();
    if (idbData && (!state._savedAt || (idbData._savedAt && idbData._savedAt >= state._savedAt))) {
      state = mergeDeep(deepClone(DEFAULT_STATE), idbData);
    }
    // Also check external project-save.json (from repo / localhost file) if newer or no local edits yet
    let repoFileFound = false;
    try {
      const resp = await fetch('./project-save.json?t=' + Date.now());
      if (resp.ok) {
        repoFileFound = true;
        const repoData = await resp.json();
        if (repoData && (!state._savedAt || (repoData._savedAt && repoData._savedAt > state._savedAt))) {
          state = mergeDeep(deepClone(DEFAULT_STATE), repoData);
          idbSave(getCleanStateSnapshot());
        }
      }
    } catch (e) {}
    // If user already has edits/photos in browser on localhost and project-save.json doesn't exist yet, auto-create it
    if (!repoFileFound && state._savedAt && (location.hostname === '127.0.0.1' || location.hostname === 'localhost')) {
      try {
        if (!localStorage.getItem('instadream_repo_cleared')) {
          await fetch('/api/save-project-file', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(getCleanStateSnapshot())
          });
        }
      } catch (e) {}
    }
    isHydrated = true;

    bindGlobalEvents();
    document.querySelectorAll('[data-theme-pick]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-theme-pick') === state.theme);
    });
    const inpAppName = document.getElementById('inputAppName');
    if (inpAppName) inpAppName.value = state.appName || 'Instadream';
    switchScreen(state.activeScreen || 'beranda');
    applyZoom();
    updateRenderUI();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
