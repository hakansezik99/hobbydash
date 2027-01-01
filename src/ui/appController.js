/**
 * FINDuo — UI & Interaction Controller (Defne)
 * Strictly presentation layer: every user-supplied string is escaped via FinDuo.Core.escapeHtml (zero XSS).
 * Strict Privacy Rule: other users' cards display ONLY nickname, age, playstyle (+ online & commend count).
 */
(function (global) {
  'use strict';

  const FD = (global.FinDuo = global.FinDuo || {});

  function mountApp() {
    const doc = global.document;
    if (!doc || !doc.getElementById('screen-onboarding')) return;

    const E = FD.Core.escapeHtml;

    // Monochrome 1.7px Stroke SVG Icon Library (ZERO Windows Color Emojis!)
    const ICONS = {
      games: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="4"/></svg>',
      movies: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="2" y1="9" x2="22" y2="9"/><line x1="7" y1="4" x2="9" y2="9"/><line x1="14" y1="4" x2="16" y2="9"/></svg>',
      books: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
      study: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>',
      language: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
      sports_watch: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="12 7 15 10 14 14 10 14 9 10 12 7"/></svg>',
      music: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
      wellness_create: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
      thumb: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>',
      flag: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
      chat: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
      clock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>',
      sliders: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/></svg>',
      door: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 4h3a2 2 0 0 1 2 2v14"/><path d="M2 20h20"/><path d="M13 20V4a1 1 0 0 0-1.2-.98l-6 1.5A1 1 0 0 0 5 5.5V20"/></svg>',
      key: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.78 7.78 5.5 5.5 0 0 1 7.78-7.78zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>',
      zap: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
      send: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
      sun: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
      moon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
      volOn: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
      volOff: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
      x: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
      minus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="5" y1="12" x2="19" y2="12"/></svg>',
      chevUp: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="18 15 12 9 6 15"/></svg>',
      chevRight: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
      chevDown: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    };

    function catSvg(id) {
      return ICONS[id] || ICONS.games;
    }

    function avatarInnerHtml(user) {
      const nick = (user && user.nickname) ? String(user.nickname) : 'K';
      const safe = user && user.avatar ? FD.Core.sanitizeAvatarUrl(user.avatar) : '';
      if (safe) {
        return '<img class="avatar-img" src="' + safe + '" alt="' + E(nick) + '" />';
      }
      return E(nick.charAt(0).toUpperCase());
    }

    function setAvatarElement(el, user) {
      if (!el) return;
      const safe = user && user.avatar ? FD.Core.sanitizeAvatarUrl(user.avatar) : '';
      el.classList.toggle('has-photo', Boolean(safe));
      el.innerHTML = avatarInnerHtml(user);
    }

    function loadAvatarImageFile(file, onDone) {
      if (!file || !file.type || !/^image\/(png|jpe?g|webp|gif)$/i.test(file.type)) {
        onDone({ ok: false, error: 'Yalnızca PNG, JPG, WebP veya GIF görselleri yükleyebilirsin.' });
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        onDone({ ok: false, error: 'Görsel boyutu en fazla 5 MB olabilir.' });
        return;
      }
      const reader = new FileReader();
      reader.onerror = function () {
        onDone({ ok: false, error: 'Görsel okunamadı, lütfen başka bir dosya dene.' });
      };
      reader.onload = function () {
        const img = new Image();
        img.onerror = function () {
          onDone({ ok: false, error: 'Geçersiz görsel dosyası.' });
        };
        img.onload = function () {
          onDone({ ok: true, img: img });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    }

    function exportCroppedAvatar(img, zoom, offsetX, offsetY) {
      try {
        const size = 128;
        const canvas = doc.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const rect = FD.Core.computeAvatarCropRect(img.width, img.height, zoom, offsetX, offsetY);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, size, size);
        let dataUrl = '';
        try { dataUrl = canvas.toDataURL('image/webp', 0.82); } catch (_) {}
        if (!dataUrl || dataUrl.indexOf('data:image/webp') !== 0) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        }
        const clean = FD.Core.sanitizeAvatarUrl(dataUrl);
        if (!clean) return { ok: false, error: 'Görsel sıkıştırılamadı, daha küçük bir fotoğraf dene.' };
        return { ok: true, dataUrl: clean };
      } catch (_) {
        return { ok: false, error: 'Görsel kırpılırken bir hata oluştu.' };
      }
    }

    // Screens & Containers
    const screenOnboarding = doc.getElementById('screen-onboarding');
    const onboardingModal = doc.getElementById('onboarding-modal');
    const btnCloseAuth = doc.getElementById('btn-close-auth');
    const screenApp = doc.getElementById('screen-app');
    const screenCowork = doc.getElementById('screen-cowork');
    const toastStack = doc.getElementById('toast-stack');

    // Onboarding
    const obForm = doc.getElementById('onboarding-form');
    const obNickname = doc.getElementById('ob-nickname');
    const obAge = doc.getElementById('ob-age');
    const obGamesGrid = doc.getElementById('ob-games-grid');
    const obError = doc.getElementById('ob-error');

    // Topbar / Sidebar User Dock
    const availabilitySelect = doc.getElementById('availability-select');
    const topAvailDot = doc.getElementById('top-avail-dot');
    const sidebarAvatarChar = doc.getElementById('sidebar-avatar-char');
    const topNickname = doc.getElementById('top-nickname');
    const topMeta = doc.getElementById('top-meta');
    const inviteBadge = doc.getElementById('invite-badge');
    const btnTheme = doc.getElementById('btn-theme');

    // Workspace
    const gameRailList = doc.getElementById('game-rail-list');
    const bannerIcon = doc.getElementById('banner-icon');
    const bannerName = doc.getElementById('banner-name');
    const bannerGenre = doc.getElementById('banner-genre');
    const bannerStats = doc.getElementById('banner-stats');
    const btnSmartMatch = doc.getElementById('btn-smart-match');
    const channelSidebar = doc.getElementById('channel-sidebar');
    const mobileRailBackdrop = doc.getElementById('mobile-rail-backdrop');
    const btnMobileChannels = doc.getElementById('btn-mobile-channels');
    const btnCloseRail = doc.getElementById('btn-close-rail');
    const rightContextRail = doc.getElementById('right-context-rail');
    const mobileBottomNav = doc.getElementById('mobile-bottom-nav');
    const mobNavChannels = doc.getElementById('mob-nav-channels');
    const mobNavFeed = doc.getElementById('mob-nav-feed');
    const mobNavInvites = doc.getElementById('mob-nav-invites');
    const mobNavChats = doc.getElementById('mob-nav-chats');
    const mobNavProfile = doc.getElementById('mob-nav-profile');
    const mobInviteBadge = doc.getElementById('mob-invite-badge');
    const mobChatBadge = doc.getElementById('mob-chat-badge');
    const metaThemeColor = doc.getElementById('meta-theme-color');
    const tabChat = doc.getElementById('tab-chat');
    const tabPosts = doc.getElementById('tab-posts');
    const tabPlayers = doc.getElementById('tab-players');
    const tabChatCount = doc.getElementById('tab-chat-count');
    const tabPostsCount = doc.getElementById('tab-posts-count');
    const tabPlayersCount = doc.getElementById('tab-players-count');
    const panelSubchat = doc.getElementById('panel-subchat');
    const panelPosts = doc.getElementById('panel-posts');
    const panelPlayers = doc.getElementById('panel-players');
    const filterStrip = doc.querySelector('.filter-strip');
    const tempoSegment = doc.getElementById('tempo-segment');
    const subchatTitle = doc.getElementById('subchat-title');
    const subchatTopic = doc.getElementById('subchat-topic');
    const subchatMsgCount = doc.getElementById('subchat-msg-count');
    const subchatMessages = doc.getElementById('subchat-messages');
    const subchatForm = doc.getElementById('subchat-form');
    const subchatInput = doc.getElementById('subchat-input');
    const btnSubchatToPost = doc.getElementById('btn-subchat-to-post');

    const searchInput = doc.getElementById('search-input');
    const ageFilter = doc.getElementById('age-filter');
    const roleFilter = doc.getElementById('role-filter');
    const metaFilter = doc.getElementById('meta-filter');
    const categoryUtilityBar = doc.getElementById('category-utility-bar');
    const coworkTablesStrip = doc.getElementById('cowork-tables-strip');
    const matchedBar = doc.getElementById('matched-bar');
    const btnSound = doc.getElementById('btn-sound');
    const composerTitle = doc.getElementById('composer-title');
    const composerTrigger = doc.getElementById('composer-trigger');
    const composerBody = doc.getElementById('composer-body');
    const composerAvatar = doc.getElementById('composer-avatar');
    const composerOpenAvatar = doc.getElementById('composer-open-avatar');
    const composerPillBtn = doc.getElementById('composer-pill-btn');
    const composerTriggerText = doc.getElementById('composer-trigger-text');
    const btnToggleComposer = doc.getElementById('btn-toggle-composer');
    const btnCloseComposer = doc.getElementById('btn-close-composer');
    const postsCountPill = doc.getElementById('posts-count-pill');
    const postComposer = doc.getElementById('post-composer');
    const chatDock = doc.getElementById('chat-dock');
    const postText = doc.getElementById('post-text');
    const composerExtraFields = doc.getElementById('composer-extra-fields');
    const postSlots = doc.getElementById('post-slots');
    const postRole = doc.getElementById('post-role');
    const postMic = doc.getElementById('post-mic');
    const postsList = doc.getElementById('posts-list');
    const playersGrid = doc.getElementById('players-grid');

    // Drawer & Modal
    const invitesDrawer = doc.getElementById('invites-drawer');
    const invitesContent = doc.getElementById('invites-content');
    const modalBackdrop = doc.getElementById('modal-backdrop');
    const modalBox = doc.getElementById('modal-box');

    // Local UI state
    let obPlaystyle = 'casual';
    let obSelectedGames = ['games', 'movies', 'books'];
    let activeGameId = 'games';
    let activeSubchannelId = null;
    let expandedGameIds = { games: true };
    let openReplyPostIds = {};
    let activeTab = 'posts'; // 'chat' | 'posts' | 'players'
    let composerOpen = false;
    let filterStyle = 'all';
    let filterRole = 'all';
    let filterMetaVal = 'all';
    let filterSubMode = 'all';
    let filterMinAge = 13;
    let filterMaxAge = 99;
    let searchQuery = '';
    let activeChatInviteId = null;
    // Facebook Messenger-style Bottom-Right Chat Portal state
    let dockContactsOpen = false;
    let dockOpenChats = []; // [{ inviteId, minimized, panel: null|'sync'|'kit', subBar: null|'code'|'quick' }]
    let dockTickTimer = null;
    let activeCoworkRoomId = null;
    let coworkTickTimer = null;
    let lastCoworkPhaseKey = '';
    let lastSyncPhaseKey = '';
    let syncTickTimer = null;
    let soundMuted = false;
    let audioCtx = null;

    // Web Audio Procedural Ambient Sound (Study Focus: Off / Rain / White Noise / Library)
    let ambientMode = 'off';
    let ambientSource = null;
    let ambientGain = null;

    function stopAmbientAudio() {
      try {
        if (ambientSource) { ambientSource.stop(); ambientSource.disconnect(); }
        if (ambientGain) { ambientGain.disconnect(); }
      } catch (_) {}
      ambientSource = null;
      ambientGain = null;
    }

    function setAmbientMode(mode) {
      stopAmbientAudio();
      ambientMode = mode || 'off';
      if (ambientMode === 'off') {
        renderCategoryUtilityBar();
        return;
      }
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) {
        renderCategoryUtilityBar();
        return;
      }
      try {
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const sr = audioCtx.sampleRate;
        const buf = audioCtx.createBuffer(1, sr * 2, sr);
        const data = buf.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < data.length; i++) {
          const white = Math.random() * 2 - 1;
          if (ambientMode === 'library') {
            lastOut = (lastOut + 0.04 * white) / 1.04;
            data[i] = lastOut * 2.4;
          } else {
            data[i] = white;
          }
        }
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        src.loop = true;

        const filter = audioCtx.createBiquadFilter();
        const gain = audioCtx.createGain();
        if (ambientMode === 'rain') {
          filter.type = 'bandpass';
          filter.frequency.value = 720;
          filter.Q.value = 0.65;
          gain.gain.value = 0.045;
        } else if (ambientMode === 'library') {
          filter.type = 'lowpass';
          filter.frequency.value = 340;
          gain.gain.value = 0.06;
        } else {
          filter.type = 'lowpass';
          filter.frequency.value = 2100;
          gain.gain.value = 0.025;
        }
        src.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        src.start();
        ambientSource = src;
        ambientGain = gain;
      } catch (_) {}
      renderCategoryUtilityBar();
    }

    // Default Theme: Koyu Tema (Dark Aura) + Optional Yumuşak Aura (Light)
    const THEME_KEY = 'hobbydash_theme_v3';
    let currentTheme = 'dark';
    try {
      const savedTheme = global.localStorage.getItem(THEME_KEY);
      if (savedTheme === 'dark' || savedTheme === 'light') currentTheme = savedTheme;
    } catch (_) {}

    function syncMobileNavActive(mode) {
      if (!mobileBottomNav) return;
      const map = {
        channels: mobNavChannels,
        feed: mobNavFeed,
        invites: mobNavInvites,
        chats: mobNavChats,
        profile: mobNavProfile,
      };
      Object.keys(map).forEach(function (k) {
        if (map[k]) map[k].classList.toggle('active', k === mode);
      });
    }

    function setMobileRailOpen(open) {
      const isOpen = Boolean(open);
      if (channelSidebar) channelSidebar.classList.toggle('mobile-open', isOpen);
      if (mobileRailBackdrop) mobileRailBackdrop.classList.toggle('hidden', !isOpen);
      if (btnMobileChannels) btnMobileChannels.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      syncMobileNavActive(isOpen ? 'channels' : 'feed');
    }

    function applyTheme(theme) {
      currentTheme = theme === 'dark' ? 'dark' : 'light';
      doc.documentElement.classList.add('theme-switching');
      doc.documentElement.setAttribute('data-theme', currentTheme);
      if (metaThemeColor) {
        metaThemeColor.setAttribute('content', currentTheme === 'dark' ? '#0F172A' : '#F9FAFB');
      }
      void doc.documentElement.offsetHeight;
      if (global.requestAnimationFrame) {
        global.requestAnimationFrame(function () {
          doc.documentElement.classList.remove('theme-switching');
        });
      } else {
        doc.documentElement.classList.remove('theme-switching');
      }
      if (btnTheme) {
        btnTheme.innerHTML = currentTheme === 'dark' ? ICONS.sun : ICONS.moon;
        btnTheme.title = currentTheme === 'dark'
          ? 'Aydınlık Moda Geç (Yumuşak Aura)'
          : 'Karanlık Moda Geç (Koyu Tema)';
      }
      try { global.localStorage.setItem(THEME_KEY, currentTheme); } catch (_) {}
    }
    applyTheme(currentTheme);

    function copyTextToClipboard(text) {
      if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
        global.navigator.clipboard.writeText(text).catch(function () {});
      } else {
        const ta = doc.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        doc.body.appendChild(ta);
        ta.select();
        try { doc.execCommand('copy'); } catch (_) {}
        doc.body.removeChild(ta);
      }
      showToast('📋 Kopyalandı: ' + text, 'success');
    }

    function populateRoleSelects() {
      const roles = FD.Catalog.getGameRoles(activeGameId);
      if (roleFilter) {
        const valid = filterRole === 'all' || roles.indexOf(filterRole) !== -1;
        if (!valid) filterRole = 'all';
        roleFilter.innerHTML =
          '<option value="all">Tüm Etiketler</option>' +
          roles.map((r) => '<option value="' + E(r) + '">' + E(r) + '</option>').join('');
        roleFilter.value = filterRole;
        roleFilter.classList.toggle('hidden', activeTab !== 'posts');
      }
      if (postRole) {
        const prev = postRole.value;
        postRole.innerHTML =
          '<option value="">Fark Etmez</option>' +
          roles.map((r) => '<option value="' + E(r) + '">' + E(r) + '</option>').join('');
        postRole.value = roles.indexOf(prev) !== -1 ? prev : '';
      }

      // Secondary category-specific metadata filter (Platform / Server / Level Pair / Atmosphere / Mode / Exam Area)
      const schema = FD.Catalog.CATEGORY_META_SCHEMA && FD.Catalog.CATEGORY_META_SCHEMA[activeGameId];
      if (metaFilter) {
        if (schema && schema.filterKey && activeTab === 'posts') {
          const fld = (schema.fields || []).find((f) => f.key === schema.filterKey);
          const opts = fld && Array.isArray(fld.options) ? fld.options : [];
          const vals = opts.map((o) => (typeof o === 'string' ? o : o.value));
          if (filterMetaVal !== 'all' && vals.indexOf(filterMetaVal) === -1) filterMetaVal = 'all';
          metaFilter.innerHTML =
            '<option value="all">' + E(schema.filterLabel || 'Tümü') + '</option>' +
            opts.map(function (o) {
              const v = typeof o === 'string' ? o : o.value;
              const l = typeof o === 'string' ? o : o.label;
              return '<option value="' + E(v) + '">' + E(l) + '</option>';
            }).join('');
          metaFilter.value = filterMetaVal;
          metaFilter.classList.remove('hidden');
        } else {
          filterMetaVal = 'all';
          metaFilter.classList.add('hidden');
        }
      }

      // Category-specific extra fields inside Post Composer
      if (composerExtraFields) {
        if (schema && Array.isArray(schema.fields) && schema.fields.length) {
          composerExtraFields.classList.remove('hidden');
          composerExtraFields.innerHTML = schema.fields.map(function (f) {
            if (f.type === 'select') {
              const optsHtml = '<option value="">Seçiniz (Opsiyonel)</option>' +
                f.options.map(function (o) {
                  const v = typeof o === 'string' ? o : o.value;
                  const l = typeof o === 'string' ? o : o.label;
                  return '<option value="' + E(v) + '">' + E(l) + '</option>';
                }).join('');
              return '<label class="extra-field"><span>' + E(f.label) + ':</span><select data-meta-key="' + E(f.key) + '">' + optsHtml + '</select></label>';
            }
            return '<label class="extra-field"><span>' + E(f.label) + ':</span><input type="text" maxlength="54" data-meta-key="' + E(f.key) + '" placeholder="' + E(f.placeholder || '') + '" /></label>';
          }).join('');
        } else {
          composerExtraFields.classList.add('hidden');
          composerExtraFields.innerHTML = '';
        }
      }
    }

    function renderCategoryUtilityBar() {
      if (!categoryUtilityBar) return;
      if (activeGameId === 'books') {
        const st = FD.Service.getReadingStreak();
        categoryUtilityBar.classList.remove('hidden');
        categoryUtilityBar.innerHTML =
          '<div class="utility-group">' +
            '<span class="streak-badge">🔥 Kişisel Okuma Serin: ' + E(st.sprints) + ' Sprint • ' + E(st.pages) + ' Sayfa</span>' +
            '<span class="privacy-note">(Yalnızca sana görünür)</span>' +
          '</div>' +
          '<div class="utility-group">' +
            '<input id="streak-pages-inp" class="utility-mini-input" type="number" min="0" max="500" placeholder="Sayfa" value="25" />' +
            '<button type="button" id="btn-add-streak" class="secondary-btn">+1 Sprint Tamamla</button>' +
          '</div>';
        const btn = categoryUtilityBar.querySelector('#btn-add-streak');
        if (btn) {
          btn.addEventListener('click', function () {
            const pInp = categoryUtilityBar.querySelector('#streak-pages-inp');
            const res = FD.Service.incrementReadingStreak(pInp ? pInp.value : 20);
            if (res.ok) showToast('📚 Okuma serin güncellendi: ' + res.sprints + ' sprint!', 'success');
          });
        }
        return;
      }

      if (activeGameId === 'study') {
        const schema = FD.Catalog.CATEGORY_META_SCHEMA.study;
        const chips = ['all'].concat(schema.quickChips || []);
        const ambModes = [
          { id: 'off',     label: '🔇 Kapalı' },
          { id: 'rain',    label: '🌧️ Yağmur' },
          { id: 'white',   label: '🌊 Beyaz Gürültü' },
          { id: 'library', label: '📚 Kütüphane' },
        ];
        categoryUtilityBar.classList.remove('hidden');
        categoryUtilityBar.innerHTML =
          '<div class="utility-group">' +
            '<span class="utility-label">Alan:</span>' +
            chips.map((c) => '<button type="button" class="utility-chip' + (filterMetaVal === c ? ' active' : '') + '" data-study-chip="' + E(c) + '">' + (c === 'all' ? 'Tümü' : E(c)) + '</button>').join('') +
          '</div>' +
          '<div class="utility-group">' +
            '<span class="utility-label">🎧 Ortam Sesi:</span>' +
            ambModes.map((m) => '<button type="button" class="utility-chip' + (ambientMode === m.id ? ' active' : '') + '" data-amb-mode="' + m.id + '">' + m.label + '</button>').join('') +
          '</div>';

        const sBtns = categoryUtilityBar.querySelectorAll('[data-study-chip]');
        for (let i = 0; i < sBtns.length; i++) {
          sBtns[i].addEventListener('click', function () {
            filterMetaVal = this.getAttribute('data-study-chip');
            if (metaFilter) metaFilter.value = filterMetaVal;
            renderCategoryUtilityBar();
            const u = FD.Service.getCurrentUser();
            if (u) renderPosts(u);
          });
        }
        const aBtns = categoryUtilityBar.querySelectorAll('[data-amb-mode]');
        for (let i = 0; i < aBtns.length; i++) {
          aBtns[i].addEventListener('click', function () {
            setAmbientMode(this.getAttribute('data-amb-mode'));
          });
        }
        return;
      }

      if (activeGameId === 'wellness_create') {
        const modes = FD.Catalog.CATEGORY_META_SCHEMA.wellness_create.subModes || [];
        categoryUtilityBar.classList.remove('hidden');
        categoryUtilityBar.innerHTML =
          '<div class="utility-group">' +
            '<span class="utility-label">Alt Mod:</span>' +
            modes.map((m) => '<button type="button" class="utility-chip' + (filterSubMode === m.id ? ' active' : '') + '" data-submode="' + m.id + '">' + E(m.label) + '</button>').join('') +
          '</div>' +
          '<span class="privacy-note">💪 HIIT 40/20 sayacı &amp; Tam Ekran Çalışma Masaları aşağıda hazır</span>';
        const mBtns = categoryUtilityBar.querySelectorAll('[data-submode]');
        for (let i = 0; i < mBtns.length; i++) {
          mBtns[i].addEventListener('click', function () {
            filterSubMode = this.getAttribute('data-submode');
            renderCategoryUtilityBar();
            const u = FD.Service.getCurrentUser();
            if (u) renderPosts(u);
          });
        }
        return;
      }

      categoryUtilityBar.classList.add('hidden');
      categoryUtilityBar.innerHTML = '';
    }

    // --- Sprint 6: Open Co-Work Tables Strip (ONLY Study, Books & Wellness/Create) ---
    function renderCoworkTablesStrip() {
      if (!coworkTablesStrip) return;
      if (!FD.Core.isCoworkCategory(activeGameId)) {
        coworkTablesStrip.classList.add('hidden');
        coworkTablesStrip.innerHTML = '';
        return;
      }
      const tables = FD.Service.getCoworkTables(activeGameId);
      coworkTablesStrip.classList.remove('hidden');
      coworkTablesStrip.innerHTML =
        '<div class="cowork-strip-head">' +
          '<div>' +
            '<span class="eyebrow">🚪 AÇIK ÇALIŞMA MASALARI (TAM EKRAN CO-WORK)</span>' +
            '<div class="privacy-note">Kamera/mikrofon baskısı yok — tek tıkla masaya otur, ortak görev listesi ve senkron sayaçla çalış.</div>' +
          '</div>' +
          '<button type="button" id="btn-new-cowork-table" class="secondary-btn">➕ Yeni Masa Aç</button>' +
        '</div>' +
        '<div class="cowork-tables-grid">' +
          tables.map(function (t) {
            const preset = FD.Catalog.getSyncPreset(t.presetId);
            const isFull = t.members.length >= t.capacity;
            const mChips = t.members.map((m) => '<span class="party-member-chip">@' + E(m.nickname) + '</span>').join('');
            return (
              '<div class="cowork-table-card">' +
                '<div class="cowork-table-top">' +
                  '<strong>' + E(t.title) + '</strong>' +
                  '<span class="slot-tag">' + t.members.length + '/' + t.capacity + ' Kişi</span>' +
                '</div>' +
                '<div class="party-members-list">' +
                  '<span class="meta-pill">' + E(preset.label) + '</span>' +
                  mChips +
                '</div>' +
                '<div class="cowork-table-foot">' +
                  '<span class="privacy-note">' + (t.tasks.length ? t.tasks.length + ' aktif hedef' : 'Sessiz odak masası') + '</span>' +
                  '<button type="button" class="act-btn invite" data-enter-cowork="' + E(t.id) + '"' + (isFull ? ' disabled' : '') + '>' +
                    (isFull ? '🔒 Masa Dolu' : '🚪 Masaya Otur') +
                  '</button>' +
                '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>';

      const newBtn = coworkTablesStrip.querySelector('#btn-new-cowork-table');
      if (newBtn) newBtn.addEventListener('click', openNewCoworkTableModal);

      const joinBtns = coworkTablesStrip.querySelectorAll('[data-enter-cowork]');
      for (let i = 0; i < joinBtns.length; i++) {
        joinBtns[i].addEventListener('click', function () {
          const rid = this.getAttribute('data-enter-cowork');
          const res = FD.Service.joinCoworkTable(rid);
          if (!res.ok) showToast(res.error, 'error');
          else enterCoworkRoom(rid);
        });
      }
    }

    function openNewCoworkTableModal() {
      const g = FD.Catalog.getGame(activeGameId);
      const presets = FD.Catalog.SYNC_PRESETS.filter(function (p) {
        if (activeGameId === 'books') return p.id === 'read45' || p.id === 'pomo25';
        if (activeGameId === 'wellness_create') return p.id === 'pomo50' || p.id === 'pomo25' || p.id === 'hiit4020';
        return p.id === 'pomo50' || p.id === 'pomo25';
      });
      openModal(
        '<div class="modal-head">' +
          '<h3>➕ Yeni Çalışma Masası Aç — ' + g.icon + ' ' + E(g.name) + '</h3>' +
          '<button type="button" class="icon-btn sm" data-close-modal>✕</button>' +
        '</div>' +
        '<label class="field">' +
          '<span>Masa Adı</span>' +
          '<input id="cw-new-title" type="text" maxlength="60" placeholder="Örn: Akşam 2 Tur 50/10 Sessiz Masa" />' +
        '</label>' +
        '<div class="form-row-2">' +
          '<label class="field"><span>Kapasite</span>' +
            '<select id="cw-new-cap">' +
              '<option value="2">2 Kişi (1v1)</option>' +
              '<option value="4" selected>4 Kişi</option>' +
              '<option value="6">6 Kişi</option>' +
            '</select>' +
          '</label>' +
          '<label class="field"><span>Varsayılan Sayaç</span>' +
            '<select id="cw-new-preset">' +
              presets.map((p) => '<option value="' + E(p.id) + '">' + E(p.label) + '</option>').join('') +
            '</select>' +
          '</label>' +
        '</div>' +
        '<div class="modal-foot">' +
          '<button type="button" class="secondary-btn" data-close-modal>Vazgeç</button>' +
          '<button type="button" id="cw-new-submit" class="primary-btn sm">🚪 Masayı Aç ve Gir</button>' +
        '</div>',
        function (box) {
          box.querySelector('#cw-new-submit').addEventListener('click', function () {
            const res = FD.Service.createCoworkTable({
              categoryId: activeGameId,
              title: box.querySelector('#cw-new-title').value,
              capacity: box.querySelector('#cw-new-cap').value,
              presetId: box.querySelector('#cw-new-preset').value,
            });
            if (!res.ok) showToast(res.error, 'error');
            else {
              closeModal();
              enterCoworkRoom(res.room.id);
              showToast('🚪 Çalışma masan açıldı!', 'success');
            }
          });
        }
      );
    }

    function enterCoworkRoom(roomId) {
      closeModal();
      invitesDrawer.classList.add('hidden');
      activeCoworkRoomId = roomId;
      lastCoworkPhaseKey = '';
      if (coworkTickTimer) clearInterval(coworkTickTimer);
      coworkTickTimer = setInterval(function () {
        if (activeCoworkRoomId) updateCoworkClockOnly();
      }, 250);
      renderAll();
    }

    function exitCoworkRoom(leaveTable) {
      const rid = activeCoworkRoomId;
      activeCoworkRoomId = null;
      if (coworkTickTimer) {
        clearInterval(coworkTickTimer);
        coworkTickTimer = null;
      }
      if (rid && leaveTable) {
        const rm = FD.Service.getCoworkRoom(rid);
        if (rm && !rm.isPrivate) FD.Service.leaveCoworkTable(rid);
      }
      renderAll();
    }

    function updateCoworkClockOnly() {
      if (!screenCowork || !activeCoworkRoomId) return;
      const room = FD.Service.getCoworkRoom(activeCoworkRoomId);
      if (!room || !room.timer) return;
      const clockEl = screenCowork.querySelector('#cw-big-clock');
      const subEl = screenCowork.querySelector('#cw-clock-sub');
      const silentEl = screenCowork.querySelector('#cw-silent-badge');
      if (!clockEl || !subEl) return;

      const cs = FD.Core.computeSyncClockState(room.timer);
      const pKey = cs.phase + '_' + cs.round;
      if (lastCoworkPhaseKey && lastCoworkPhaseKey !== pKey) {
        playChime(true);
      }
      lastCoworkPhaseKey = pKey;

      let clk = '';
      let sub = '';
      let cls = 'cowork-big-clock';
      let isSilent = false;

      if (cs.phase === 'countdown') {
        cls += ' counting';
        clk = cs.countdownSec + '...';
        sub = 'Hazır ol! Masa aynı saniyede başlıyor (' + room.timer.startedByName + ')';
      } else if (cs.phase === 'silent') {
        cls += ' silent-phase';
        clk = formatClockMMSS(cs.remainingSec);
        sub = '🤫 Sessiz Okuma Fazı — süre bitince 10 dk sohbet açılır';
        isSilent = true;
      } else if (cs.phase === 'discuss') {
        clk = formatClockMMSS(cs.remainingSec);
        sub = '💬 10 dk Kitap Sohbeti Açık! Alıntı ve özet paylaşabilirsiniz.';
      } else if (cs.phase === 'focus') {
        clk = formatClockMMSS(cs.remainingSec);
        sub = '🎯 Derin Odak Fazı — süre bitince otomatik mola başlar';
        isSilent = true;
      } else if (cs.phase === 'break') {
        cls += ' break-phase';
        clk = formatClockMMSS(cs.remainingSec);
        sub = '☕ Otomatik Mola Fazı — esne, nefeslen, sohbette durum paylaş!';
      } else if (cs.phase === 'work') {
        cls += ' work-phase';
        clk = formatClockMMSS(cs.remainingSec);
        sub = '🔥 HAREKET — Tur ' + cs.round + ' (40 sn aktif)';
      } else if (cs.phase === 'rest') {
        cls += ' break-phase';
        clk = formatClockMMSS(cs.remainingSec);
        sub = '😮‍💨 DİNLENME — Tur ' + cs.round + ' (20 sn)';
      } else if (cs.phase === 'done') {
        clk = '00:00';
        sub = '✅ Seans tamamlandı! Özet alıp 2. tura geçebilirsin.';
      } else {
        clk = '▶ ' + formatClockMMSS(cs.elapsedSec);
        sub = 'Senkron seans aktif';
      }

      clockEl.className = cls;
      clockEl.textContent = clk;
      subEl.textContent = sub;
      if (silentEl) {
        silentEl.textContent = isSilent ? '🤫 Sessiz Odak Modu' : '💬 Sohbet Açık';
      }
    }

    function openCoworkSummaryModal(roomId) {
      const sum = FD.Service.getCoworkSummary(roomId);
      if (!sum) return;
      const isBooks = sum.categoryId === 'books';
      openModal(
        '<div class="modal-head">' +
          '<h3>🏁 Seans Özeti — ' + E(sum.roomTitle) + '</h3>' +
          '<button type="button" class="icon-btn sm" data-close-modal>✕</button>' +
        '</div>' +
        '<div class="summary-stats-grid">' +
          '<div class="summary-stat-box"><strong>' + sum.myDone + ' / ' + sum.myTotal + '</strong><span>Tamamladığın Hedef</span></div>' +
          '<div class="summary-stat-box"><strong>' + sum.totalDone + ' / ' + sum.totalTasks + '</strong><span>Masa Toplam Hedef (' + sum.memberCount + ' Kişi)</span></div>' +
        '</div>' +
        '<p class="privacy-note">Harika iş çıkardın! İstersen aynı masada yeni tura başlayabilir veya akışa dönebilirsin.</p>' +
        '<div class="modal-foot">' +
          (isBooks ? '<button type="button" id="cw-sum-streak" class="secondary-btn">🔥 +1 Okuma Serisine Ekle</button>' : '') +
          '<button type="button" id="cw-sum-again" class="secondary-btn">🔄 Yeni Tura Başla</button>' +
          '<button type="button" id="cw-sum-exit" class="primary-btn sm">← Odadan Çık</button>' +
        '</div>',
        function (box) {
          const sBtn = box.querySelector('#cw-sum-streak');
          if (sBtn) {
            sBtn.addEventListener('click', function () {
              const r = FD.Service.incrementReadingStreak(25);
              if (r.ok) showToast('🔥 Okuma serin: ' + r.sprints + ' sprint!', 'success');
              this.disabled = true;
            });
          }
          box.querySelector('#cw-sum-again').addEventListener('click', function () {
            const rm = FD.Service.getCoworkRoom(roomId);
            FD.Service.startCoworkTimer(roomId, rm ? rm.presetId : 'pomo50');
            closeModal();
            showToast('🔄 Yeni senkronize tur başladı!', 'success');
          });
          box.querySelector('#cw-sum-exit').addEventListener('click', function () {
            closeModal();
            exitCoworkRoom(true);
          });
        }
      );
    }

    function renderCoworkScreen(user) {
      if (!screenCowork || !activeCoworkRoomId) return;
      const room = FD.Service.getCoworkRoom(activeCoworkRoomId);
      if (!room) {
        exitCoworkRoom(false);
        return;
      }

      // Preserve scratchpad focus/value if user is actively editing notes
      const activeEl = doc.activeElement;
      const editingNotes = activeEl && activeEl.id === 'cw-notes-area';
      if (editingNotes) {
        updateCoworkClockOnly();
        return;
      }

      const g = FD.Catalog.getGame(room.categoryId);
      const myMember = room.members.find((m) => m.id === user.id);
      const myPres = myMember ? myMember.presence : 'focusing';
      const cs = room.timer ? FD.Core.computeSyncClockState(room.timer) : null;
      const stage = !cs ? 1 : (cs.phase === 'break' || cs.phase === 'discuss' || cs.phase === 'done' ? 3 : 2);
      const isSilentNow = Boolean(cs && (cs.phase === 'focus' || cs.phase === 'silent'));

      const presets = FD.Catalog.SYNC_PRESETS.filter(function (pr) {
        if (room.categoryId === 'books') return pr.id === 'read45' || pr.id === 'pomo25';
        if (room.categoryId === 'wellness_create') return pr.id === 'pomo50' || pr.id === 'pomo25' || pr.id === 'hiit4020';
        return pr.id === 'pomo50' || pr.id === 'pomo25';
      });
      const presOptions = [
        { id: 'focusing', label: '🟢 Odaklanıyor' },
        { id: 'writing',  label: '✍️ Yazıyor / Üretiyor' },
        { id: 'break',    label: '☕ Kısa Mola' },
        { id: 'question', label: '🙋 Soru Var' },
      ];
      const ambOptions = [
        { id: 'off', label: '🔇 Ses Kapalı' },
        { id: 'rain', label: '🌧️ Yağmur' },
        { id: 'white', label: '🌊 Beyaz Gürültü' },
        { id: 'library', label: '📚 Kütüphane' },
      ];

      // STRICT PRIVACY on member cards: only nickname, age, playstyle + live presence!
      const membersHtml = room.members.map(function (m) {
        const st = FD.Core.formatPlaystyle(m.playstyle);
        const pr = FD.Core.formatPresence(m.presence);
        const isMe = m.id === user.id;
        return (
          '<div class="cowork-member-pill">' +
            '<div>' +
              '<strong>' + E(m.nickname) + (isMe ? ' (Sen)' : '') + '</strong> ' +
              '<span class="age-tag">' + E(m.age) + ' yaş</span>' +
              '<div class="privacy-note">' + st.icon + ' ' + st.label + '</div>' +
            '</div>' +
            '<span class="presence-tag ' + pr.cls + '">' + pr.icon + ' ' + E(pr.label) + '</span>' +
          '</div>'
        );
      }).join('');

      const sortedTasks = room.tasks.slice().sort(function (a, b) {
        const aMe = a.userId === user.id ? 0 : 1;
        const bMe = b.userId === user.id ? 0 : 1;
        return aMe - bMe;
      });
      const tasksHtml = sortedTasks.length
        ? sortedTasks.map(function (tk) {
            const mine = tk.userId === user.id;
            return (
              '<div class="cowork-task-row' + (tk.done ? ' done' : '') + '">' +
                '<label class="cw-task-left">' +
                  (mine
                    ? '<input type="checkbox" data-cw-toggle="' + E(tk.id) + '"' + (tk.done ? ' checked' : '') + ' />'
                    : '<span>' + (tk.done ? '☑' : '☐') + '</span>') +
                  '<span class="cw-task-text"><strong>' + E(tk.nickname) + ':</strong> ' + E(tk.text) + '</span>' +
                '</label>' +
                (mine ? '<button type="button" class="icon-btn sm" data-cw-del="' + E(tk.id) + '" title="Görevi sil">✕</button>' : '') +
              '</div>'
            );
          }).join('')
        : '<div class="privacy-note">Henüz hedef eklenmedi — sayacı başlatmadan önce 1 somut hedef ekle!</div>';

      const chatHtml = room.chat.length
        ? room.chat.map(function (c) {
            const mine = c.authorId === user.id;
            return (
              '<div class="chat-bubble' + (mine ? ' mine' : '') + '">' +
                '<div class="chat-bubble-meta">' + E(c.authorName) + ' • ' + E(FD.Core.formatRelativeTime(c.createdAt)) + '</div>' +
                '<div>' + FD.Core.renderRichChatText(c.text) + '</div>' +
              '</div>'
            );
          }).join('')
        : '<div class="privacy-note" style="margin:auto;text-align:center">Sessiz çalışma odası hazır. Mola anında burada özet paylaşabilirsiniz ✨</div>';

      screenCowork.innerHTML =
        '<header class="cowork-topbar">' +
          '<div class="cowork-topbar-left">' +
            '<button type="button" id="btn-cw-back" class="secondary-btn">← Akışa Dön</button>' +
            '<span class="genre-pill">' + catSvg(g.id) + ' ' + E(g.name) + '</span>' +
            '<span class="cowork-room-title">' + E(room.title) + '</span>' +
            '<span class="slot-tag">' + room.members.length + '/' + room.capacity + ' Kişi</span>' +
          '</div>' +
          '<div class="cowork-topbar-right">' +
            '<select id="cw-amb-select" class="avail-select" aria-label="Ortam sesi">' +
              ambOptions.map((o) => '<option value="' + o.id + '"' + (ambientMode === o.id ? ' selected' : '') + '>' + o.label + '</option>').join('') +
            '</select>' +
            '<button type="button" id="btn-cw-summary" class="primary-btn sm">Seansı Bitir &amp; Özet</button>' +
            '<button type="button" id="btn-cw-theme" class="icon-btn" title="Karanlık / Aydınlık Mod" aria-label="Tema Değiştir">' + (currentTheme === 'dark' ? ICONS.sun : ICONS.moon) + '</button>' +
          '</div>' +
        '</header>' +
        '<div class="cowork-body">' +
          '<div class="cowork-timer-hero">' +
            '<div>' +
              '<div class="cowork-stage-pills">' +
                '<span class="stage-pill' + (stage === 1 ? ' active' : '') + '">1. Hedef Check-in</span>' +
                '<span class="stage-pill' + (stage === 2 ? ' active' : '') + '">2. Derin Odak</span>' +
                '<span class="stage-pill' + (stage === 3 ? ' active' : '') + '">3. Mola &amp; Çıktı</span>' +
              '</div>' +
              '<div id="cw-big-clock" class="cowork-big-clock">00:00</div>' +
              '<div id="cw-clock-sub" class="privacy-note">Aşağıdan hedefini ekle ve masadaki herkesle aynı anda sayacı başlat.</div>' +
            '</div>' +
            '<div class="utility-group">' +
              (!room.timer
                ? presets.map((pr) => '<button type="button" class="primary-btn sm" data-cw-timer="' + E(pr.id) + '">' + E(pr.label) + '</button>').join('')
                : '<button type="button" id="btn-cw-stop-timer" class="secondary-btn">⏹ Sayacı Durdur</button>') +
            '</div>' +
          '</div>' +
          '<div class="cowork-grid">' +
            '<div class="cowork-col">' +
              '<section class="cowork-card">' +
                '<div class="cowork-card-head">' +
                  '<span class="eyebrow">👥 MASADAKİLER &amp; SESSİZ VARLIK (KAMERA YOK)</span>' +
                  '<div class="utility-group">' +
                    presOptions.map((po) => '<button type="button" class="utility-chip' + (myPres === po.id ? ' active' : '') + '" data-cw-pres="' + po.id + '">' + po.label + '</button>').join('') +
                  '</div>' +
                '</div>' +
                '<div class="cowork-members-grid">' + membersHtml + '</div>' +
              '</section>' +
              '<section class="cowork-card">' +
                '<div class="cowork-card-head">' +
                  '<span class="eyebrow">✅ CANLI GÖREV TAHTASI (SHARED CHECKLIST)</span>' +
                  '<span class="privacy-note">Tik attığında masadaki herkeste canlı güncellenir</span>' +
                '</div>' +
                '<form id="cw-task-form" class="chat-form">' +
                  '<input id="cw-task-input" type="text" maxlength="120" placeholder="Bu seansta bitireceğin hedef (örn: 20 soru türev / API testi)..." autocomplete="off" />' +
                  '<button type="submit" class="primary-btn sm">+ Ekle</button>' +
                '</form>' +
                '<div class="cowork-task-list">' + tasksHtml + '</div>' +
              '</section>' +
              '<section class="cowork-card">' +
                '<div class="cowork-card-head">' +
                  '<span class="eyebrow">📝 ORTAK NOT &amp; LİNK PANOSU (SCRATCHPAD)</span>' +
                  '<button type="button" id="btn-cw-save-notes" class="secondary-btn">💾 Panoyu Senkronla</button>' +
                '</div>' +
                '<textarea id="cw-notes-area" class="cowork-notes-area" maxlength="1500" placeholder="Kod parçası, kitap alıntısı, kaynak linki veya özet notlarını buraya bırak...">' + E(room.notes) + '</textarea>' +
              '</section>' +
            '</div>' +
            '<div class="cowork-col">' +
              '<section class="cowork-card">' +
                '<div class="cowork-card-head">' +
                  '<span class="eyebrow">💬 MASA SOHBETİ</span>' +
                  '<span id="cw-silent-badge" class="meta-pill">' + (isSilentNow ? '🤫 Sessiz Odak Modu' : '💬 Sohbet Açık') + '</span>' +
                '</div>' +
                '<div id="cw-chat-list" class="cowork-chat-list">' + chatHtml + '</div>' +
                '<form id="cw-chat-form" class="chat-form">' +
                  '<input id="cw-chat-input" type="text" maxlength="260" placeholder="Mola mesajı veya kısa soru yaz..." autocomplete="off" />' +
                  '<button type="submit" class="primary-btn sm">Gönder</button>' +
                '</form>' +
              '</section>' +
            '</div>' +
          '</div>' +
        '</div>';

      if (room.timer) updateCoworkClockOnly();

      const chatBox = screenCowork.querySelector('#cw-chat-list');
      if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

      screenCowork.querySelector('#btn-cw-back').addEventListener('click', function () {
        exitCoworkRoom(true);
      });
      screenCowork.querySelector('#btn-cw-summary').addEventListener('click', function () {
        openCoworkSummaryModal(room.id);
      });
      screenCowork.querySelector('#btn-cw-theme').addEventListener('click', function () {
        applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
        renderCoworkScreen(user);
      });
      screenCowork.querySelector('#cw-amb-select').addEventListener('change', function () {
        setAmbientMode(this.value);
      });

      const tmrBtns = screenCowork.querySelectorAll('[data-cw-timer]');
      for (let i = 0; i < tmrBtns.length; i++) {
        tmrBtns[i].addEventListener('click', function () {
          lastCoworkPhaseKey = '';
          FD.Service.startCoworkTimer(room.id, this.getAttribute('data-cw-timer'));
          playChime(false);
        });
      }
      const stopTmr = screenCowork.querySelector('#btn-cw-stop-timer');
      if (stopTmr) {
        stopTmr.addEventListener('click', function () {
          FD.Service.stopCoworkTimer(room.id);
        });
      }

      const presBtns = screenCowork.querySelectorAll('[data-cw-pres]');
      for (let i = 0; i < presBtns.length; i++) {
        presBtns[i].addEventListener('click', function () {
          FD.Service.setCoworkPresence(room.id, this.getAttribute('data-cw-pres'));
        });
      }

      screenCowork.querySelector('#cw-task-form').addEventListener('submit', function (ev) {
        ev.preventDefault();
        const inp = screenCowork.querySelector('#cw-task-input');
        const res = FD.Service.addCoworkTask(room.id, inp.value);
        if (!res.ok) showToast(res.error, 'warn');
      });

      const togBoxes = screenCowork.querySelectorAll('[data-cw-toggle]');
      for (let i = 0; i < togBoxes.length; i++) {
        togBoxes[i].addEventListener('change', function () {
          FD.Service.toggleCoworkTask(room.id, this.getAttribute('data-cw-toggle'));
        });
      }
      const delBtns = screenCowork.querySelectorAll('[data-cw-del]');
      for (let i = 0; i < delBtns.length; i++) {
        delBtns[i].addEventListener('click', function () {
          FD.Service.deleteCoworkTask(room.id, this.getAttribute('data-cw-del'));
        });
      }

      const notesArea = screenCowork.querySelector('#cw-notes-area');
      const saveNotesBtn = screenCowork.querySelector('#btn-cw-save-notes');
      if (saveNotesBtn && notesArea) {
        saveNotesBtn.addEventListener('click', function () {
          FD.Service.updateCoworkNotes(room.id, notesArea.value);
          showToast('💾 Ortak not panosu senkronize edildi.', 'success');
        });
        notesArea.addEventListener('blur', function () {
          FD.Service.updateCoworkNotes(room.id, notesArea.value);
        });
      }

      screenCowork.querySelector('#cw-chat-form').addEventListener('submit', function (ev) {
        ev.preventDefault();
        const inp = screenCowork.querySelector('#cw-chat-input');
        const res = FD.Service.sendCoworkChat(room.id, inp.value);
        if (!res.ok) showToast(res.error, 'warn');
      });
    }

    function formatPostMetaBadges(gameId, meta) {
      if (!meta) return '';
      const pills = [];
      if (meta.server) pills.push('🌐 ' + meta.server);
      if (meta.rank) pills.push('🏆 ' + meta.rank);
      if (meta.platform) pills.push('📺 ' + meta.platform);
      if (meta.langMode) pills.push('💬 ' + meta.langMode);
      if (meta.bookTitle) pills.push('📖 ' + meta.bookTitle);
      if (meta.pageGoal) pills.push('📑 ' + meta.pageGoal);
      if (meta.examArea) pills.push('📘 ' + meta.examArea);
      if (meta.levelPair) pills.push('🗣️ ' + meta.levelPair);
      if (meta.practiceType) pills.push('🎙️ ' + meta.practiceType);
      if (meta.matchTime) pills.push('⏰ ' + meta.matchTime);
      if (meta.atmosphere) pills.push('🏟️ ' + meta.atmosphere);
      if (meta.albumTitle) pills.push('💿 ' + meta.albumTitle);
      if (meta.listenMode) pills.push('🎧 ' + meta.listenMode);
      if (meta.subMode === 'sport') pills.push('🧘 Evde Spor / Esneme');
      if (meta.subMode === 'create') pills.push('💻 Kod / Çizim / Üretim');
      if (meta.goalHint) pills.push('🎯 ' + meta.goalHint);
      if (!pills.length) return '';
      return '<div class="post-meta-strip">' + pills.map((t) => '<span class="meta-pill">' + E(t) + '</span>').join('') + '</div>';
    }

    function playChime(isChat) {
      if (soundMuted) return;
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      try {
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const now = audioCtx.currentTime;
        const notes = isChat ? [587.33, 880] : [523.25, 659.25, 783.99];
        for (let i = 0; i < notes.length; i++) {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(notes[i], now + i * 0.08);
          gain.gain.setValueAtTime(0.001, now + i * 0.08);
          gain.gain.linearRampToValueAtTime(0.11, now + i * 0.08 + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.22);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + i * 0.08);
          osc.stop(now + i * 0.08 + 0.24);
        }
      } catch (_) {}
    }

    function showToast(text, kind) {
      const el = doc.createElement('div');
      el.className = 'toast ' + (kind || 'info');
      el.textContent = String(text || '').replace(/^[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]+\s*/u, '');
      toastStack.appendChild(el);
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 3400);
    }

    function closeModal() {
      activeChatInviteId = null;
      if (syncTickTimer) {
        clearInterval(syncTickTimer);
        syncTickTimer = null;
      }
      modalBox.classList.remove('chat-modal');
      modalBackdrop.classList.add('hidden');
      modalBox.innerHTML = '';
    }

    function openModal(html, onBind) {
      if (syncTickTimer) {
        clearInterval(syncTickTimer);
        syncTickTimer = null;
      }
      modalBox.classList.remove('chat-modal');
      modalBox.innerHTML = html;
      modalBackdrop.classList.remove('hidden');
      const closeBtn = modalBox.querySelector('[data-close-modal]');
      if (closeBtn) closeBtn.addEventListener('click', closeModal);
      if (onBind) onBind(modalBox);
    }

    // --- Onboarding Rendering ---
    function renderOnboardingGames() {
      obGamesGrid.innerHTML = FD.Catalog.GAMES.map(function (g) {
        const sel = obSelectedGames.indexOf(g.id) !== -1 ? ' selected' : '';
        return (
          '<button type="button" class="ob-game-chip' + sel + '" data-gid="' + g.id + '">' +
            '<span class="rail-svg">' + catSvg(g.id) + '</span>' +
            '<span>' + E(g.short) + '</span>' +
          '</button>'
        );
      }).join('');

      const btns = obGamesGrid.querySelectorAll('.ob-game-chip');
      for (let i = 0; i < btns.length; i++) {
        btns[i].addEventListener('click', function () {
          const gid = this.getAttribute('data-gid');
          const idx = obSelectedGames.indexOf(gid);
          if (idx >= 0) obSelectedGames.splice(idx, 1);
          else obSelectedGames.push(gid);
          renderOnboardingGames();
        });
      }
    }

    // --- Game Rail & Hub Rendering ---
    function renderTopbar(user) {
      const st = FD.Core.formatPlaystyle(user.playstyle);
      const av = FD.Core.formatAvailability(user.availability);
      topNickname.textContent = user.nickname;
      topMeta.textContent = activeGameId === 'games'
        ? (user.age + ' yaş · ' + st.label)
        : (user.age + ' yaş · ' + av.label);
      if (sidebarAvatarChar) setAvatarElement(sidebarAvatarChar, user);
      if (availabilitySelect) availabilitySelect.value = av.id;
      if (topAvailDot) topAvailDot.className = 'online-dot ' + av.cls;

      const inv = FD.Service.getInvites();
      const pendingCount = inv.incoming.filter((i) => i.status === 'pending').length +
                           inv.outgoing.filter((i) => i.status === 'pending').length;
      inviteBadge.textContent = String(pendingCount);
      if (mobInviteBadge) {
        mobInviteBadge.textContent = String(pendingCount);
        mobInviteBadge.classList.toggle('hidden', pendingCount === 0);
      }
      if (mobChatBadge) {
        const matchedCnt = inv.matched.length;
        mobChatBadge.textContent = String(matchedCnt);
        mobChatBadge.classList.toggle('hidden', matchedCnt === 0);
      }
    }

    function renderGameRail(user) {
      gameRailList.innerHTML = FD.Catalog.GAMES.map(function (g) {
        const counts = FD.Service.getGameCounts(g.id);
        const isMyGame = user.games.indexOf(g.id) !== -1;
        const isExpanded = Boolean(expandedGameIds[g.id]);
        const isParentActive = g.id === activeGameId && !activeSubchannelId;
        const isBranchActive = g.id === activeGameId && Boolean(activeSubchannelId);
        const subs = FD.Catalog.getSubchannels ? FD.Catalog.getSubchannels(g.id) : [];

        const subHtml = isExpanded && subs.length
          ? '<div id="sublist-' + E(g.id) + '" class="subchannel-list">' + subs.map(function (s) {
              const subActive = g.id === activeGameId && activeSubchannelId === s.id ? ' active' : '';
              const msgCnt = FD.Service.getSubchannelMessageCount ? FD.Service.getSubchannelMessageCount(g.id, s.id) : 0;
              return (
                '<button type="button" class="subchannel-item' + subActive + '" data-sub-gid="' + E(g.id) + '" data-sub-id="' + E(s.id) + '">' +
                  '<span class="subchannel-left">' +
                    '<span class="subchannel-hash" aria-hidden="true">#</span>' +
                    '<span class="subchannel-name">' + E(s.name) + '</span>' +
                  '</span>' +
                  (msgCnt > 0 ? '<span class="subchannel-count">' + msgCnt + '</span>' : '') +
                '</button>'
              );
            }).join('') + '</div>'
          : '';

        return (
          '<div class="rail-group' + (isExpanded ? ' expanded' : '') + '">' +
            '<button type="button" class="rail-item' + (isParentActive ? ' active' : (isBranchActive ? ' branch-active' : '')) + '" data-gid="' + g.id + '" aria-expanded="' + (isExpanded ? 'true' : 'false') + '" aria-controls="sublist-' + E(g.id) + '">' +
              '<div class="rail-item-left">' +
                '<span class="rail-chevron" data-toggle-gid="' + g.id + '" aria-hidden="true">' + (isExpanded ? ICONS.chevDown : ICONS.chevRight) + '</span>' +
                '<span class="rail-svg" aria-hidden="true">' + catSvg(g.id) + '</span>' +
                '<span class="rail-name">' + E(g.name) + '</span>' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:6px">' +
                '<span class="rail-count">' + counts.players + '</span>' +
                (isMyGame ? '<span class="my-game-dot" title="İlgi alanın"></span>' : '') +
              '</div>' +
            '</button>' +
            subHtml +
          '</div>'
        );
      }).join('');

      const items = gameRailList.querySelectorAll('.rail-item');
      for (let i = 0; i < items.length; i++) {
        items[i].addEventListener('click', function (ev) {
          const gid = this.getAttribute('data-gid');
          const clickedChevron = ev.target && ev.target.closest && ev.target.closest('.rail-chevron');
          if (clickedChevron) {
            const wasOpen = Boolean(expandedGameIds[gid]);
            expandedGameIds = wasOpen ? {} : { [gid]: true };
            renderGameRail(user);
            return;
          }
          if (gid === activeGameId && !activeSubchannelId) {
            const wasOpen = Boolean(expandedGameIds[gid]);
            expandedGameIds = wasOpen ? {} : { [gid]: true };
            renderGameRail(user);
            return;
          }
          activeGameId = gid;
          activeSubchannelId = null;
          expandedGameIds = { [gid]: true };
          if (activeTab === 'chat') activeTab = 'posts';
          filterRole = 'all';
          filterMetaVal = 'all';
          filterSubMode = 'all';
          setMobileRailOpen(false);
          renderAll();
        });
      }

      const subItems = gameRailList.querySelectorAll('.subchannel-item');
      for (let j = 0; j < subItems.length; j++) {
        subItems[j].addEventListener('click', function () {
          const gid = this.getAttribute('data-sub-gid');
          const sid = this.getAttribute('data-sub-id');
          const sub = FD.Catalog.getSubchannel(gid, sid);
          activeGameId = gid;
          activeSubchannelId = sid;
          expandedGameIds = { [gid]: true };
          activeTab = 'chat';
          const roles = FD.Catalog.getGameRoles(gid);
          filterRole = (sub && sub.roleTag && roles.indexOf(sub.roleTag) !== -1) ? sub.roleTag : 'all';
          filterMetaVal = 'all';
          filterSubMode = 'all';
          setMobileRailOpen(false);
          renderAll();
          if (subchatInput && global.innerWidth > 960) setTimeout(function () { subchatInput.focus(); }, 30);
        });
      }
    }

    function renderSubchannelChat(user) {
      if (!panelSubchat || !activeSubchannelId) return;
      const sub = FD.Catalog.getSubchannel(activeGameId, activeSubchannelId);
      if (!sub) return;
      const msgs = FD.Service.getSubchannelMessages(activeGameId, activeSubchannelId);

      if (subchatTitle) subchatTitle.textContent = sub.name;
      if (subchatTopic) subchatTopic.textContent = sub.topic || 'Alt kanal canlı yazışma odası';
      if (subchatMsgCount) subchatMsgCount.textContent = msgs.length + ' mesaj';
      if (subchatInput) subchatInput.placeholder = '# ' + sub.name + ' kanalına mesaj yaz... (||spoiler|| kullanabilirsin)';

      if (!subchatMessages) return;
      if (!msgs.length) {
        subchatMessages.innerHTML = '<div class="empty-state">Bu alt kanalda henüz mesaj yok. İlk mesajı sen yaz ve sohbeti başlat!</div>';
        return;
      }

      subchatMessages.innerHTML = msgs.map(function (m) {
        const a = m.author;
        const st = FD.Core.formatPlaystyle(a.playstyle);
        const isMine = user && a.id === user.id;
        const pending = !isMine && FD.Service.hasPendingInviteTo(a.id, activeGameId);
        const metaTxt = activeGameId === 'games' ? (E(a.age) + ' yaş · ' + E(st.label)) : (E(a.age) + ' yaş');
        const avCls = a.avatar ? ' has-photo' : '';
        return (
          '<article class="subchat-msg' + (isMine ? ' mine' : '') + '">' +
            '<span class="card-avatar sm' + avCls + '">' + avatarInnerHtml(a) + '</span>' +
            '<div class="subchat-msg-body">' +
              '<div class="subchat-msg-head">' +
                '<div class="subchat-msg-author">' +
                  '<strong>' + E(a.nickname) + (isMine ? ' <span class="mine-tag">(Sen)</span>' : '') + '</strong>' +
                  '<span class="subchat-meta">' + metaTxt + '</span>' +
                  '<span class="subchat-time">' + E(FD.Core.formatRelativeTime(m.createdAt)) + '</span>' +
                '</div>' +
                (!isMine
                  ? '<div class="subchat-msg-actions">' +
                      '<button type="button" class="subchat-act-btn" data-sub-invite="' + E(a.id) + '"' + (pending ? ' disabled' : '') + '>' + (pending ? 'İstek Gönderildi' : 'İstek At') + '</button>' +
                      '<button type="button" class="subchat-act-btn danger" data-sub-report="' + E(a.id) + '">Şikayet</button>' +
                    '</div>'
                  : '') +
              '</div>' +
              '<div class="subchat-msg-text">' + FD.Core.renderRichChatText(m.text) + '</div>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      subchatMessages.scrollTop = subchatMessages.scrollHeight;

      const invBtns = subchatMessages.querySelectorAll('[data-sub-invite]');
      for (let i = 0; i < invBtns.length; i++) {
        invBtns[i].addEventListener('click', function () {
          openInviteModal(this.getAttribute('data-sub-invite'), activeGameId);
        });
      }
      const repBtns = subchatMessages.querySelectorAll('[data-sub-report]');
      for (let j = 0; j < repBtns.length; j++) {
        repBtns[j].addEventListener('click', function () {
          openReportModal(this.getAttribute('data-sub-report'));
        });
      }
      const spoilers = subchatMessages.querySelectorAll('.spoiler-mask');
      for (let k = 0; k < spoilers.length; k++) {
        spoilers[k].addEventListener('click', function () {
          this.classList.toggle('revealed');
        });
      }
    }

    function setComposerOpen(open, focusInput) {
      composerOpen = Boolean(open);
      if (postComposer) postComposer.classList.toggle('is-open', composerOpen);
      if (composerTrigger) composerTrigger.classList.toggle('hidden', composerOpen);
      if (composerBody) composerBody.classList.toggle('hidden', !composerOpen);
      if (composerOpen && focusInput && postText) {
        setTimeout(function () { postText.focus(); }, 20);
      }
    }

    function renderGameBanner() {
      const g = FD.Catalog.getGame(activeGameId);
      const sub = activeSubchannelId && FD.Catalog.getSubchannel ? FD.Catalog.getSubchannel(activeGameId, activeSubchannelId) : null;
      const counts = FD.Service.getGameCounts(activeGameId);
      const u = FD.Service.getCurrentUser();
      if (bannerIcon) bannerIcon.innerHTML = catSvg(g.id);
      if (sub) {
        const msgCnt = FD.Service.getSubchannelMessageCount(activeGameId, sub.id);
        bannerName.textContent = g.name + ' / ' + sub.name;
        bannerGenre.textContent = 'Alt Kanal';
        bannerStats.textContent = msgCnt + ' mesaj · ' + counts.players + ' aktif';
      } else {
        bannerName.textContent = g.name;
        bannerGenre.textContent = g.genre;
        bannerStats.textContent = counts.players + ' aktif · ' + counts.posts + ' ilan';
      }
      composerTitle.textContent = (sub ? (g.name + ' · ' + sub.name) : g.name).toUpperCase() + ' — YENİ SEANS İLANI';
      if (composerAvatar) setAvatarElement(composerAvatar, u);
      if (composerOpenAvatar) setAvatarElement(composerOpenAvatar, u);
      if (composerTriggerText) composerTriggerText.textContent = (sub ? sub.name : g.name) + ' kanalında ne arıyorsun? Bir seans ilanı oluştur...';
      if (postText && g.placeholder) postText.placeholder = g.placeholder;

      if (!sub && activeTab === 'chat') activeTab = 'posts';
      if (tabChat) {
        tabChat.classList.toggle('hidden', !sub);
        tabChat.classList.toggle('active', activeTab === 'chat');
        tabChat.setAttribute('aria-selected', activeTab === 'chat' ? 'true' : 'false');
      }
      tabPosts.classList.toggle('active', activeTab === 'posts');
      tabPosts.setAttribute('aria-selected', activeTab === 'posts' ? 'true' : 'false');
      tabPlayers.classList.toggle('active', activeTab === 'players');
      tabPlayers.setAttribute('aria-selected', activeTab === 'players' ? 'true' : 'false');
      if (tabChatCount && sub) tabChatCount.textContent = String(FD.Service.getSubchannelMessageCount(activeGameId, sub.id));
      if (tabPostsCount) tabPostsCount.textContent = String(counts.posts);
      if (tabPlayersCount) tabPlayersCount.textContent = String(counts.players);
      if (panelSubchat) panelSubchat.classList.toggle('hidden', activeTab !== 'chat' || !sub);
      panelPosts.classList.toggle('hidden', activeTab !== 'posts');
      panelPlayers.classList.toggle('hidden', activeTab !== 'players');
      if (filterStrip) filterStrip.classList.toggle('hidden', activeTab === 'chat');
      const isGamesCat = activeGameId === 'games';
      if (!isGamesCat && filterStyle !== 'all') {
        filterStyle = 'all';
        const chips = doc.querySelectorAll('.filter-chip');
        for (let ci = 0; ci < chips.length; ci++) {
          chips[ci].classList.toggle('active', chips[ci].getAttribute('data-filter') === 'all');
        }
      }
      if (tempoSegment) tempoSegment.classList.toggle('hidden', !isGamesCat);
      populateRoleSelects();
      if (sub && sub.roleTag && postRole && Array.from(postRole.options).some((o) => o.value === sub.roleTag)) {
        postRole.value = sub.roleTag;
      }
      renderCategoryUtilityBar();
      renderCoworkTablesStrip();
    }

    function renderRightContextRail(user) {
      if (!rightContextRail || !user) return;
      const g = FD.Catalog.getGame(activeGameId);
      const sub = activeSubchannelId && FD.Catalog.getSubchannel ? FD.Catalog.getSubchannel(activeGameId, activeSubchannelId) : null;
      const players = FD.Service.getActivePlayers(activeGameId);
      const counts = FD.Service.getGameCounts(activeGameId);
      const isCoworkCat = FD.Core.isCoworkCategory(activeGameId);
      const cwTables = isCoworkCat ? FD.Service.getCoworkTables(activeGameId) : [];

      const availCount = players.filter((p) => p.availability === 'available').length;

      // Strict 3-field privacy on member list: ONLY nickname, age, playstyle (+ availability dot)
      const membersHtml = players.slice(0, 7).map(function (p) {
        const st = FD.Core.formatPlaystyle(p.playstyle);
        const av = FD.Core.formatAvailability(p.availability);
        const pending = FD.Service.hasPendingInviteTo(p.id, activeGameId);
        const metaLine = activeGameId === 'games'
          ? (E(p.age) + ' yaş · ' + E(st.short || st.label))
          : (E(p.age) + ' yaş · ' + E(av.label));
        const avCls = p.avatar ? ' has-photo' : '';
        return (
          '<div class="rc-member-row">' +
            '<span class="card-avatar sm' + avCls + '">' + avatarInnerHtml(p) + '<span class="online-dot ' + av.cls + '" title="' + E(av.label) + '"></span></span>' +
            '<div class="rc-member-info">' +
              '<div class="rc-member-name">' + E(p.nickname) + '</div>' +
              '<div class="rc-member-meta">' + metaLine + '</div>' +
            '</div>' +
            '<button type="button" class="rc-invite-btn" data-rc-invite="' + E(p.id) + '"' + (pending ? ' disabled' : '') + '>' +
              (pending ? 'Gönderildi' : 'İstek') +
            '</button>' +
          '</div>'
        );
      }).join('');

      const coworkSectionHtml = isCoworkCat && cwTables.length
        ? '<div class="rc-section">' +
            '<div class="rc-section-head"><span>AÇIK ÇALIŞMA MASALARI</span><span>' + cwTables.length + '</span></div>' +
            '<div class="rc-list">' +
              cwTables.slice(0, 3).map(function (tb) {
                return (
                  '<button type="button" class="rc-table-row" data-rc-cw="' + E(tb.id) + '">' +
                    '<span class="rc-table-title">' + E(tb.title) + '</span>' +
                    '<span class="rc-table-cap">' + tb.members.length + '/' + tb.capacity + '</span>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +
          '</div>'
        : '';

      rightContextRail.innerHTML =
        '<div class="rc-summary-card">' +
          '<div class="rc-summary-title">' + catSvg(g.id) + ' <span>' + E(sub ? sub.name : g.name) + '</span></div>' +
          '<p class="rc-summary-desc">' + E(sub && sub.topic ? sub.topic : (g.genre + ' · Aynı tempoda eş bul ve senkronize başla.')) + '</p>' +
          '<div class="rc-stat-row">' +
            '<div class="rc-stat-box"><strong>' + availCount + '</strong><span>Müsait</span></div>' +
            '<div class="rc-stat-box"><strong>' + counts.players + '</strong><span>Aktif</span></div>' +
            '<div class="rc-stat-box"><strong>' + counts.posts + '</strong><span>İlan</span></div>' +
          '</div>' +
        '</div>' +
        coworkSectionHtml +
        '<div class="rc-section">' +
          '<div class="rc-section-head">' +
            '<span>KANALDAKİ ÜYELER</span>' +
            '<button type="button" class="rc-link-btn" id="btn-rc-all-players">Tümü (' + players.length + ')</button>' +
          '</div>' +
          '<div class="rc-list">' +
            (membersHtml || '<div class="privacy-note">Şu an başka aktif üye yok.</div>') +
          '</div>' +
        '</div>';

      const invBtns = rightContextRail.querySelectorAll('[data-rc-invite]');
      for (let i = 0; i < invBtns.length; i++) {
        invBtns[i].addEventListener('click', function () {
          openInviteModal(this.getAttribute('data-rc-invite'), activeGameId);
        });
      }
      const cwBtns = rightContextRail.querySelectorAll('[data-rc-cw]');
      for (let j = 0; j < cwBtns.length; j++) {
        cwBtns[j].addEventListener('click', function () {
          const rid = this.getAttribute('data-rc-cw');
          const res = FD.Service.joinCoworkTable(rid);
          if (!res.ok) showToast(res.error, 'error');
          else enterCoworkRoom(rid);
        });
      }
      const allBtn = rightContextRail.querySelector('#btn-rc-all-players');
      if (allBtn) {
        allBtn.addEventListener('click', function () {
          activeTab = 'players';
          renderGameBanner();
        });
      }
    }

    function renderMatchedBar(user) {
      if (!matchedBar) return;
      const inv = FD.Service.getInvites();
      if (!inv.matched.length) {
        matchedBar.classList.add('hidden');
        matchedBar.innerHTML = '';
        return;
      }
      matchedBar.classList.remove('hidden');
      matchedBar.innerHTML =
        '<span class="matched-bar-label">AKTİF EŞLEŞMELER</span>' +
        inv.matched.map(function (i) {
          const peer = i.fromUser.id === user.id ? i.toUser : i.fromUser;
          const g = FD.Catalog.getGame(i.gameId);
          const msgCount = FD.Service.getChatMessages(i.id).length;
          return (
            '<button type="button" class="matched-chip" data-open-chat="' + E(i.id) + '">' +
              '<span>' + E(peer.nickname) + '</span>' +
              '<span style="color:var(--ink-muted);font-weight:600">' + E(g.short) + '</span>' +
              '<span style="color:var(--purple);display:inline-flex;align-items:center;gap:4px">' + ICONS.chat + (msgCount ? ' ' + msgCount : '') + '</span>' +
            '</button>'
          );
        }).join('');

      const btns = matchedBar.querySelectorAll('[data-open-chat]');
      for (let i = 0; i < btns.length; i++) {
        btns[i].addEventListener('click', function () {
          openChatModal(this.getAttribute('data-open-chat'));
        });
      }
    }

    function renderPosts(user) {
      const schema = FD.Catalog.CATEGORY_META_SCHEMA && FD.Catalog.CATEGORY_META_SCHEMA[activeGameId];
      const posts = FD.Service.getPosts(activeGameId, {
        playstyle: activeGameId === 'games' ? filterStyle : 'all',
        role: filterRole,
        subMode: activeGameId === 'wellness_create' ? filterSubMode : 'all',
        metaKey: schema && schema.filterKey ? schema.filterKey : '',
        metaVal: filterMetaVal,
        query: searchQuery,
        minAge: filterMinAge,
        maxAge: filterMaxAge,
      });
      if (postsCountPill) {
        postsCountPill.textContent = String(posts.length);
      }
      if (posts.length === 0) {
        postsList.innerHTML = '<div class="empty-state">Bu filtrede henüz seans ilanı yok. İlk ilanı sen paylaş!</div>';
        return;
      }

      postsList.innerHTML = posts.map(function (p) {
        const a = p.author;
        const st = FD.Core.formatPlaystyle(a.playstyle);
        const av = FD.Core.formatAvailability(a.availability);
        const isMine = a.id === user.id;
        const pending = FD.Service.hasPendingInviteTo(a.id, p.gameId);
        const commended = FD.Service.hasCommended(a.id);
        const initial = (a.nickname || 'K').charAt(0).toUpperCase();

        const members = Array.isArray(p.members) && p.members.length
          ? p.members
          : [{ id: a.id, nickname: a.nickname }];
        const partySize = Math.max(members.length, p.partySize || ((p.slotsNeeded || 1) + 1));
        const isFull = members.length >= partySize;
        const inParty = members.some((m) => m.id === user.id);
        const pct = Math.min(100, Math.round((members.length / partySize) * 100));

        const membersHtml = members.map((m) => '<span class="party-member-chip">@' + E(m.nickname) + '</span>').join(' ');

        // Clean single-line typographic metadata (Odaklı / Rahat ONLY for Online Oyunlar!)
        const metaParts = [E(a.age) + ' yaş'];
        if (activeGameId === 'games') metaParts.push(E(st.label));
        if (p.role) metaParts.push('<span class="meta-accent">' + E(p.role) + '</span>');
        if (p.meta) {
          const vals = Object.keys(p.meta).map((k) => {
            if (k === 'subMode') return p.meta[k] === 'sport' ? 'Evde Spor' : 'Üretim';
            return p.meta[k];
          }).filter(Boolean);
          for (let j = 0; j < vals.length; j++) metaParts.push(E(vals[j]));
        }
        if (p.micRequired) metaParts.push('Sesli');

        let partyBtnHtml = '';
        if (!isMine) {
          if (inParty) {
            partyBtnHtml = '<button type="button" class="act-btn" data-leave-party="' + E(p.id) + '">Odadan Ayrıl</button>';
          } else if (isFull) {
            partyBtnHtml = '<button type="button" class="act-btn" disabled>Oda Dolu</button>';
          } else {
            partyBtnHtml = '<button type="button" class="act-btn party-join" data-join-party="' + E(p.id) + '">Katıl (' + members.length + '/' + partySize + ')</button>';
          }
        }

        const commentsList = p.comments || [];
        const commentsHtml = commentsList.map(function (c) {
          return (
            '<div class="comment-item">' +
              '<strong>' + E(c.authorName) + '</strong>' +
              '<span>' + E(c.text) + '</span>' +
            '</div>'
          );
        }).join('');
        const isReplyOpen = Boolean(openReplyPostIds[p.id]);
        const hasCommentsBlock = commentsList.length > 0 || isReplyOpen;

        return (
          '<article class="post-card" data-pid="' + E(p.id) + '">' +
            '<div class="post-head">' +
              '<div class="post-author-block">' +
                '<span class="card-avatar' + (a.avatar ? ' has-photo' : '') + '">' + avatarInnerHtml(a) + '<span class="online-dot ' + av.cls + '" title="' + E(av.label) + '"></span></span>' +
                '<div>' +
                  '<div class="author-name">' + E(a.nickname) + (isMine ? ' (Sen)' : '') + '</div>' +
                  '<div class="author-meta-line">' + metaParts.join(' · ') + '</div>' +
                '</div>' +
              '</div>' +
              '<div class="post-right-meta">' +
                '<span class="commend-count-inline" title="Topluluk Takdiri">' + ICONS.thumb + ' ' + E(a.commendsCount) + '</span>' +
                '<span>' + E(FD.Core.formatRelativeTime(p.createdAt)) + (p.editedAt ? ' · düzenlendi' : '') + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="post-body-box">' + E(p.text) + '</div>' +
            '<div class="party-slot-box">' +
              '<div class="party-slot-top">' +
                '<span class="party-count">Seans Odası: ' + members.length + '/' + partySize + (isFull ? ' <span class="party-full-badge">DOLU</span>' : ' Açık') + '</span>' +
                '<div class="party-members-list">' + membersHtml + '</div>' +
              '</div>' +
              '<div class="party-bar-track"><div class="party-bar-fill' + (isFull ? ' full' : '') + '" style="width:' + pct + '%"></div></div>' +
            '</div>' +
            '<div class="card-actions">' +
              (!isMine
                ? '<button type="button" class="act-btn invite" data-act="invite" data-uid="' + E(a.id) + '"' + (pending ? ' disabled' : '') + '>' +
                    (pending ? 'İstek Gönderildi' : 'Katılma Talebi Gönder') +
                  '</button>' +
                  partyBtnHtml +
                  '<button type="button" class="act-btn subtle" data-toggle-reply="' + E(p.id) + '">' +
                    ICONS.chat + ' Yanıtla' + (commentsList.length ? ' (' + commentsList.length + ')' : '') +
                  '</button>' +
                  '<button type="button" class="act-btn subtle" data-act="commend" data-uid="' + E(a.id) + '"' + (commended ? ' disabled' : '') + '>' +
                    ICONS.thumb + ' ' + (commended ? 'Takdir Edildi' : 'Takdir') +
                  '</button>' +
                  '<button type="button" class="act-btn subtle report" data-act="report" data-uid="' + E(a.id) + '" aria-label="Şikayet Et">' + ICONS.flag + '</button>'
                : '<button type="button" class="act-btn subtle" data-toggle-reply="' + E(p.id) + '">' + ICONS.chat + ' Yanıtlar' + (commentsList.length ? ' (' + commentsList.length + ')' : '') + '</button>' +
                  '<button type="button" class="act-btn" data-edit-post="' + E(p.id) + '">Düzenle</button>' +
                  '<button type="button" class="act-btn report" data-delete-post="' + E(p.id) + '">Sil</button>') +
            '</div>' +
            (hasCommentsBlock
              ? '<div class="comments-box">' +
                  (commentsHtml || '') +
                  (isReplyOpen
                    ? '<form class="comment-form" data-post-comment="' + E(p.id) + '">' +
                        '<input type="text" maxlength="180" placeholder="İlana yanıt yaz..." />' +
                        '<button type="submit" class="secondary-btn">Gönder</button>' +
                      '</form>'
                    : '') +
                '</div>'
              : '') +
          '</article>'
        );
      }).join('');

      bindUserActionButtons(postsList);

      const replyToggleBtns = postsList.querySelectorAll('[data-toggle-reply]');
      for (let rt = 0; rt < replyToggleBtns.length; rt++) {
        replyToggleBtns[rt].addEventListener('click', function () {
          const pid = this.getAttribute('data-toggle-reply');
          openReplyPostIds[pid] = !openReplyPostIds[pid];
          renderPosts(user);
          if (openReplyPostIds[pid]) {
            const inp = postsList.querySelector('[data-post-comment="' + pid + '"] input');
            if (inp) inp.focus();
          }
        });
      }

      const joinBtns = postsList.querySelectorAll('[data-join-party]');
      for (let i = 0; i < joinBtns.length; i++) {
        joinBtns[i].addEventListener('click', function () {
          const res = FD.Service.joinPartySlot(this.getAttribute('data-join-party'));
          if (!res.ok) showToast(res.error, 'error');
          else showToast('🎯 Seans odasına katıldın! Slot güncellendi.', 'success');
        });
      }
      const leaveBtns = postsList.querySelectorAll('[data-leave-party]');
      for (let i = 0; i < leaveBtns.length; i++) {
        leaveBtns[i].addEventListener('click', function () {
          const res = FD.Service.leavePartySlot(this.getAttribute('data-leave-party'));
          if (!res.ok) showToast(res.error, 'error');
          else showToast('🚪 Seans odasından ayrıldın.', 'info');
        });
      }

      const editBtns = postsList.querySelectorAll('[data-edit-post]');
      for (let i = 0; i < editBtns.length; i++) {
        editBtns[i].addEventListener('click', function () {
          openEditPostModal(this.getAttribute('data-edit-post'));
        });
      }
      const delBtns = postsList.querySelectorAll('[data-delete-post]');
      for (let i = 0; i < delBtns.length; i++) {
        delBtns[i].addEventListener('click', function () {
          const res = FD.Service.deletePost(this.getAttribute('data-delete-post'));
          if (!res.ok) showToast(res.error, 'error');
          else showToast('🗑️ İlanın silindi.', 'info');
        });
      }

      const cForms = postsList.querySelectorAll('.comment-form');
      for (let i = 0; i < cForms.length; i++) {
        cForms[i].addEventListener('submit', function (ev) {
          ev.preventDefault();
          const pid = this.getAttribute('data-post-comment');
          const inp = this.querySelector('input');
          const res = FD.Service.addComment(pid, inp.value);
          if (!res.ok) showToast(res.error, 'error');
          else inp.value = '';
        });
      }
    }

    function renderPlayers() {
      const players = FD.Service.getActivePlayers(activeGameId, {
        playstyle: activeGameId === 'games' ? filterStyle : 'all',
        query: searchQuery,
        minAge: filterMinAge,
        maxAge: filterMaxAge,
      });
      if (players.length === 0) {
        playersGrid.innerHTML = '<div class="empty-state">Bu filtreye uyan aktif kişi bulunamadı.</div>';
        return;
      }

      playersGrid.innerHTML = players.map(function (p) {
        const st = FD.Core.formatPlaystyle(p.playstyle);
        const av = FD.Core.formatAvailability(p.availability);
        const pending = FD.Service.hasPendingInviteTo(p.id, activeGameId);
        const commended = FD.Service.hasCommended(p.id);
        const initial = (p.nickname || 'O').charAt(0).toUpperCase();
        const playerMeta = activeGameId === 'games'
          ? (E(p.age) + ' yaş · ' + E(st.label) + ' · ' + E(av.label))
          : (E(p.age) + ' yaş · ' + E(av.label));

        // STRICT PRIVACY RULE: Only nickname, age (+ playstyle in games, availability & commend count)
        return (
          '<article class="player-card">' +
            '<div class="player-card-head">' +
              '<div class="player-identity">' +
                '<span class="card-avatar' + (p.avatar ? ' has-photo' : '') + '">' + avatarInnerHtml(p) + '<span class="online-dot ' + av.cls + '" title="' + E(av.label) + '"></span></span>' +
                '<div>' +
                  '<div class="author-name">' + E(p.nickname) + '</div>' +
                  '<div class="author-meta-line">' + playerMeta + '</div>' +
                '</div>' +
              '</div>' +
              '<span class="commend-count-inline" title="Topluluk Takdiri">' + ICONS.thumb + ' ' + E(p.commendsCount) + '</span>' +
            '</div>' +
            '<div class="card-actions">' +
              '<button type="button" class="act-btn invite" data-act="invite" data-uid="' + E(p.id) + '"' + (pending ? ' disabled' : '') + '>' +
                (pending ? 'İstek Bekliyor' : 'Katılma Talebi Gönder') +
              '</button>' +
              '<button type="button" class="act-btn" data-act="commend" data-uid="' + E(p.id) + '"' + (commended ? ' disabled' : '') + '>' +
                ICONS.thumb + ' ' + (commended ? 'Takdir Edildi' : 'Takdir') +
              '</button>' +
              '<button type="button" class="act-btn report" data-act="report" data-uid="' + E(p.id) + '">' + ICONS.flag + ' Şikayet</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      bindUserActionButtons(playersGrid);
    }

    function bindUserActionButtons(container) {
      const btns = container.querySelectorAll('[data-act]');
      for (let i = 0; i < btns.length; i++) {
        btns[i].addEventListener('click', function () {
          const act = this.getAttribute('data-act');
          const uid = this.getAttribute('data-uid');
          if (act === 'invite') openInviteModal(uid);
          else if (act === 'commend') openCommendModal(uid);
          else if (act === 'report') openReportModal(uid);
        });
      }
    }

    function openEditPostModal(postId) {
      const posts = FD.Service.getPosts(activeGameId);
      const p = posts.find((x) => x.id === postId);
      if (!p) return;
      const roles = FD.Catalog.getGameRoles(activeGameId);
      const roleOpts =
        '<option value="">Fark Etmez</option>' +
        roles.map((r) => '<option value="' + E(r) + '"' + (p.role === r ? ' selected' : '') + '>' + E(r) + '</option>').join('');

      openModal(
        '<div class="modal-head">' +
          '<h3>✏️ İlanını Düzenle</h3>' +
          '<button type="button" class="icon-btn sm" data-close-modal>✕</button>' +
        '</div>' +
        '<label class="field">' +
          '<span>İlan Metni</span>' +
          '<textarea id="ed-post-text" rows="3" maxlength="260">' + E(p.text) + '</textarea>' +
        '</label>' +
        '<div class="composer-options">' +
          '<label class="inline-opt"><span>Aranan:</span>' +
            '<select id="ed-post-slots">' +
              '<option value="1"' + (p.slotsNeeded === 1 ? ' selected' : '') + '>1 Eş (+1 Kişi)</option>' +
              '<option value="2"' + (p.slotsNeeded === 2 ? ' selected' : '') + '>Mini Grup (+2 Kişi)</option>' +
              '<option value="3"' + (p.slotsNeeded === 3 ? ' selected' : '') + '>Grup (+3 Kişi)</option>' +
              '<option value="4"' + (p.slotsNeeded === 4 ? ' selected' : '') + '>Kalabalık Oda (+4 Kişi)</option>' +
            '</select>' +
          '</label>' +
          '<label class="inline-opt"><span>Etiket:</span>' +
            '<select id="ed-post-role">' + roleOpts + '</select>' +
          '</label>' +
          '<label class="inline-check"><input id="ed-post-mic" type="checkbox"' + (p.micRequired ? ' checked' : '') + ' /><span>🎙️ Sesli İletişim</span></label>' +
        '</div>' +
        '<div class="modal-foot">' +
          '<button type="button" class="secondary-btn" data-close-modal>Vazgeç</button>' +
          '<button type="button" id="ed-post-save" class="primary-btn sm">Güncelle</button>' +
        '</div>',
        function (box) {
          box.querySelector('#ed-post-save').addEventListener('click', function () {
            const res = FD.Service.updatePost(postId, {
              text: box.querySelector('#ed-post-text').value,
              slotsNeeded: box.querySelector('#ed-post-slots').value,
              role: box.querySelector('#ed-post-role').value,
              micRequired: box.querySelector('#ed-post-mic').checked,
            });
            if (!res.ok) showToast(res.error, 'error');
            else {
              closeModal();
              showToast('✏️ İlanın güncellendi!', 'success');
            }
          });
        }
      );
    }

    function openSmartMatchModal() {
      const g = FD.Catalog.getGame(activeGameId);
      const matches = FD.Service.findSmartMatches(activeGameId);
      if (!matches.length) {
        openModal(
          '<div class="modal-head">' +
            '<h3>⚡ Hızlı Eş Bul — ' + g.icon + ' ' + E(g.name) + '</h3>' +
            '<button type="button" class="icon-btn sm" data-close-modal>✕</button>' +
          '</div>' +
          '<div class="empty-state">Şu an bu kategoride müsait ve bekleyen isteği olmayan yeni bir eşleşme adayı kalmadı.</div>' +
          '<div class="modal-foot"><button type="button" class="secondary-btn" data-close-modal>Kapat</button></div>'
        );
        return;
      }

      let idx = 0;

      function paintMatch() {
        const c = matches[idx];
        const p = c.player;
        const st = FD.Core.formatPlaystyle(p.playstyle);
        const av = FD.Core.formatAvailability(p.availability);
        const initial = (p.nickname || 'K').charAt(0).toUpperCase();
        const reasonsHtml = (c.reasons.length ? c.reasons : ['Aktif Profil'])
          .map((r) => '<span class="reason-pill">✓ ' + E(r) + '</span>')
          .join('');

        openModal(
          '<div class="modal-head">' +
            '<div>' +
              '<h3>⚡ Hızlı Eş Bul</h3>' +
              '<span class="privacy-note">' + g.icon + ' ' + E(g.name) + ' için en uyumlu aktivite eşi önerisi</span>' +
            '</div>' +
            '<button type="button" class="icon-btn sm" data-close-modal>✕</button>' +
          '</div>' +
          '<div class="smart-match-card">' +
            '<div class="smart-match-top">' +
              '<div class="player-identity">' +
                '<div class="avatar-circle">' + E(initial) + '</div>' +
                '<div>' +
                  '<div class="player-name-line">' +
                    '<span class="online-dot ' + av.cls + '"></span>' +
                    '<strong>' + E(p.nickname) + '</strong>' +
                    '<span class="age-tag">' + E(p.age) + ' yaş</span>' +
                  '</div>' +
                  '<div class="player-sub">' +
                    '<span class="style-badge ' + st.cls + '">' + st.icon + ' ' + st.label + '</span>' +
                    '<span class="avail-pill ' + av.cls + '">' + E(av.label) + '</span>' +
                    '<span class="commend-pill">👍 ' + E(p.commendsCount) + '</span>' +
                  '</div>' +
                '</div>' +
              '</div>' +
              '<span class="compat-pill">%' + E(c.compatPct) + ' Uyum</span>' +
            '</div>' +
            '<div class="reason-pills">' + reasonsHtml + '</div>' +
          '</div>' +
          '<div class="modal-foot" style="justify-content:space-between;align-items:center">' +
            '<span class="smart-nav-meta">Öneri ' + (idx + 1) + ' / ' + matches.length + '</span>' +
            '<div style="display:flex;gap:8px">' +
              (matches.length > 1 ? '<button type="button" id="smart-next" class="secondary-btn">Sonraki Öneri →</button>' : '') +
              '<button type="button" id="smart-invite" class="primary-btn sm">✨ Eşleşme İsteği At</button>' +
            '</div>' +
          '</div>',
          function (box) {
            const nextBtn = box.querySelector('#smart-next');
            if (nextBtn) {
              nextBtn.addEventListener('click', function () {
                idx = (idx + 1) % matches.length;
                paintMatch();
              });
            }
            box.querySelector('#smart-invite').addEventListener('click', function () {
              const res = FD.Service.sendInvite({
                toUserId: p.id,
                gameId: activeGameId,
                note: '⚡ Hızlı Eş Bul önerisi! ' + g.name + ' için birlikte senkronize başlayalım mı?',
              });
              if (!res.ok) {
                showToast(res.error, 'error');
              } else {
                closeModal();
                showToast('⚡ ' + p.nickname + ' için hızlı eşleşme isteği gönderildi!', 'success');
              }
            });
          }
        );
      }

      paintMatch();
    }

    function formatClockMMSS(totalSec) {
      const s = Math.max(0, Math.floor(totalSec));
      const m = Math.floor(s / 60);
      const r = s % 60;
      return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
    }

    function renderSyncBarInto(container, inviteId, categoryId) {
      if (!container) return;
      const session = FD.Service.getSyncSession(inviteId);
      if (!session) {
        const presets = FD.Catalog.SYNC_PRESETS.filter(function (pr) {
          if (categoryId === 'wellness_create') return pr.id === 'hiit4020' || pr.id === 'pomo25' || pr.id === 'pomo50' || pr.id === 'watch321';
          if (categoryId === 'books') return pr.id === 'read45' || pr.id === 'pomo25' || pr.id === 'watch321';
          if (categoryId === 'study') return pr.id === 'pomo25' || pr.id === 'pomo50' || pr.id === 'watch321';
          if (categoryId === 'movies' || categoryId === 'sports_watch' || categoryId === 'music') return pr.id === 'watch321' || pr.id === 'pomo25';
          return pr.id !== 'hiit4020';
        });
        container.innerHTML =
          '<div class="sync-panel-head">' +
            '<span class="sync-panel-title">⏱️ SENKRONİZE BAŞLAT (2 SEKMEDE CANLI SAYIM)</span>' +
          '</div>' +
          '<div class="sync-preset-row">' +
            presets.map(function (pr) {
              return '<button type="button" class="sync-preset-btn" data-start-sync="' + E(pr.id) + '" title="' + E(pr.desc) + '">' + E(pr.label) + '</button>';
            }).join('') +
          '</div>';

        const btns = container.querySelectorAll('[data-start-sync]');
        for (let i = 0; i < btns.length; i++) {
          btns[i].addEventListener('click', function () {
            const res = FD.Service.startSyncSession(inviteId, this.getAttribute('data-start-sync'));
            if (!res.ok) showToast(res.error, 'error');
            else {
              lastSyncPhaseKey = '';
              playChime(false);
              renderSyncBarInto(container, inviteId, categoryId);
            }
          });
        }
        return;
      }

      const cs = FD.Core.computeSyncClockState(session);
      const phaseKey = cs.phase + '_' + cs.round;
      if (lastSyncPhaseKey && lastSyncPhaseKey !== phaseKey) {
        playChime(true);
      }
      lastSyncPhaseKey = phaseKey;

      let rowCls = 'sync-live-row';
      let clockText = '';
      let subText = '';

      if (cs.phase === 'countdown') {
        rowCls += ' counting';
        clockText = cs.countdownSec + '...';
        subText = 'Hazır ol! Aynı saniyede başlıyoruz (' + session.startedByName + ')';
      } else if (cs.phase === 'silent') {
        rowCls += ' silent-phase';
        clockText = formatClockMMSS(cs.remainingSec);
        subText = '🤫 Sessiz Okuma Fazı • Süre bitince 10 dk sohbet otomatik açılır';
      } else if (cs.phase === 'discuss') {
        clockText = formatClockMMSS(cs.remainingSec);
        subText = '💬 10 dk Kitap Sohbeti Açıldı! Okuduklarınızı paylaşabilirsiniz.';
      } else if (cs.phase === 'focus') {
        clockText = formatClockMMSS(cs.remainingSec);
        subText = '🎯 Odak Fazı • Süre bitince otomatik mola başlar (' + session.startedByName + ')';
      } else if (cs.phase === 'break') {
        rowCls += ' break-phase';
        clockText = formatClockMMSS(cs.remainingSec);
        subText = '☕ Otomatik Mola Fazı! Dinlenip sohbette durum paylaşabilirsiniz.';
      } else if (cs.phase === 'work') {
        rowCls += ' work-phase';
        clockText = formatClockMMSS(cs.remainingSec);
        subText = '🔥 HAREKET — Tur ' + cs.round + ' (40 sn aktif egzersiz)';
      } else if (cs.phase === 'rest') {
        rowCls += ' break-phase';
        clockText = formatClockMMSS(cs.remainingSec);
        subText = '😮‍💨 DİNLENME — Tur ' + cs.round + ' (20 sn nefeslen)';
      } else if (cs.phase === 'done') {
        clockText = '00:00';
        subText = '✅ Seans tamamlandı! İlerleme özetinizi paylaşabilirsiniz.';
      } else {
        clockText = '▶ ' + formatClockMMSS(cs.elapsedSec);
        subText = 'Aynı saniyede izleme/dinleme aktif • ' + session.startedByName;
      }

      container.innerHTML =
        '<div class="' + rowCls + '">' +
          '<div class="sync-live-info">' +
            '<strong>' + E(session.label) + '</strong>' +
            '<span>' + E(subText) + '</span>' +
          '</div>' +
          '<div class="sync-clock-wrap">' +
            '<span class="sync-clock">' + E(clockText) + '</span>' +
            '<button type="button" class="secondary-btn" data-stop-sync>⏹ Bitir</button>' +
          '</div>' +
        '</div>';

      const stopBtn = container.querySelector('[data-stop-sync]');
      if (stopBtn) {
        stopBtn.addEventListener('click', function () {
          FD.Service.stopSyncSession(inviteId);
          renderSyncBarInto(container, inviteId, categoryId);
        });
      }
    }

    function renderChatToolkitInto(container, inviteId, categoryId, box) {
      if (!container) return;
      // CEO Scope: games (no Ready Check/post-match) & language (only level pair on posts) keep chat clean!
      if (categoryId === 'games' || categoryId === 'language') {
        container.classList.add('hidden');
        container.innerHTML = '';
        return;
      }

      const room = FD.Service.getRoomState(inviteId);
      const me = FD.Service.getCurrentUser();
      container.classList.remove('hidden');

      // 1. FILM, DİZİ & ANİME: Dakika Senkron + Spoiler Yardımcısı + 1-10 Ortak Puan Kartı
      if (categoryId === 'movies') {
        const myRating = room.ratings.find((r) => me && r.userId === me.id);
        const ratingsSummary = room.ratings.length
          ? room.ratings.map((r) => '<span class="meta-pill">⭐ ' + E(r.nickname) + ': ' + E(r.score) + '/10</span>').join('')
          : '<span class="privacy-note">Henüz puan verilmedi</span>';
        const scoreBtns = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) {
          return '<button type="button" class="rating-btn' + (myRating && myRating.score === n ? ' active' : '') + '" data-rate="' + n + '">' + n + '</button>';
        }).join('');

        container.innerHTML =
          '<div class="toolkit-row">' +
            '<span class="utility-label">🎬 Watch Party:</span>' +
            '<button type="button" class="quick-chip" data-mv-act="wait10">⏸ 10 sn Bekle</button>' +
            '<button type="button" class="quick-chip" data-mv-act="timestamp">📍 Dakikamı Paylaş</button>' +
            '<button type="button" class="quick-chip" data-mv-act="resync">▶ Yeniden 3-2-1</button>' +
            '<button type="button" class="quick-chip" data-mv-act="spoiler">🙈 ||Spoiler|| Ekle</button>' +
          '</div>' +
          '<div class="toolkit-row">' +
            '<span class="utility-label">⭐ Bölüm/Film Puanı:</span>' +
            '<div class="rating-strip">' + scoreBtns + '</div>' +
          '</div>' +
          '<div class="toolkit-row">' + ratingsSummary + '</div>';

        const actBtns = container.querySelectorAll('[data-mv-act]');
        for (let i = 0; i < actBtns.length; i++) {
          actBtns[i].addEventListener('click', function () {
            const act = this.getAttribute('data-mv-act');
            if (act === 'wait10') {
              FD.Service.sendChatMessage(inviteId, '⏸ 10 saniye bekleyelim, senkronu eşitleyelim!', { kind: 'timestamp' });
            } else if (act === 'timestamp') {
              const s = FD.Service.getSyncSession(inviteId);
              const cs = s ? FD.Core.computeSyncClockState(s) : null;
              const stamp = cs && cs.elapsedSec > 0 ? formatClockMMSS(cs.elapsedSec) : '00:00';
              FD.Service.sendChatMessage(inviteId, '📍 Şu an tam ' + stamp + ' dakikasındayım!', { kind: 'timestamp' });
            } else if (act === 'resync') {
              FD.Service.startSyncSession(inviteId, 'watch321');
              playChime(false);
            } else if (act === 'spoiler') {
              const inp = box && (box.querySelector('.dock-msg-input') || box.querySelector('#chat-input'));
              if (inp) {
                inp.value = (inp.value ? inp.value + ' ' : '') + '||spoiler buraya||';
                inp.focus();
              }
            }
          });
        }
        const rBtns = container.querySelectorAll('[data-rate]');
        for (let i = 0; i < rBtns.length; i++) {
          rBtns[i].addEventListener('click', function () {
            const score = parseInt(this.getAttribute('data-rate'), 10);
            const res = FD.Service.submitRating(inviteId, score);
            if (res.ok) {
              showToast('⭐ Puanın kaydedildi: ' + score + '/10', 'success');
              renderChatToolkitInto(container, inviteId, categoryId, box);
            }
          });
        }
        return;
      }

      // 2. KİTAP & OKUMA SPRİNTİ: Sayfa Hedefi + Alıntı Kartı + Sprint Serisi Kaydet
      if (categoryId === 'books') {
        const goalsHtml = room.goals.map(function (g) {
          const isMe = me && g.userId === me.id;
          return (
            '<div class="goal-card' + (g.done ? ' done' : '') + '">' +
              '<span>📖 <strong>' + E(g.nickname) + ':</strong> ' + E(g.text) + (g.done ? ' ✅' : '') + '</span>' +
              (isMe ? '<button type="button" class="secondary-btn" data-bk-done="' + (g.done ? '0' : '1') + '">' + (g.done ? '🔄 Devam' : '✅ Bitirdim') + '</button>' : '') +
            '</div>'
          );
        }).join('');

        container.innerHTML =
          '<div class="toolkit-row">' +
            '<input id="bk-goal-inp" class="toolkit-input" type="text" maxlength="100" placeholder="📖 Sayfa hedefi (örn: Dune s.40 → s.75)" />' +
            '<button type="button" id="bk-goal-save" class="secondary-btn">Hedefi Sabitle</button>' +
            '<button type="button" id="bk-streak-up" class="secondary-btn">🔥 +1 Sprint</button>' +
          '</div>' +
          goalsHtml +
          '<div class="toolkit-row">' +
            '<input id="bk-quote-inp" class="toolkit-input" type="text" maxlength="200" placeholder="❝ Kitaptan beğendiğin alıntı cümlesi..." />' +
            '<input id="bk-book-inp" class="toolkit-input" style="max-width:130px" type="text" maxlength="48" placeholder="Kitap adı" />' +
            '<button type="button" id="bk-quote-send" class="secondary-btn">❝ Alıntı Paylaş</button>' +
          '</div>';

        container.querySelector('#bk-goal-save').addEventListener('click', function () {
          const val = container.querySelector('#bk-goal-inp').value;
          const res = FD.Service.setSessionGoal(inviteId, val);
          if (!res.ok) showToast(res.error, 'warn');
          else renderChatToolkitInto(container, inviteId, categoryId, box);
        });
        container.querySelector('#bk-streak-up').addEventListener('click', function () {
          const res = FD.Service.incrementReadingStreak(25);
          if (res.ok) showToast('🔥 Kişisel okuma serin: ' + res.sprints + ' sprint!', 'success');
        });
        container.querySelector('#bk-quote-send').addEventListener('click', function () {
          const q = container.querySelector('#bk-quote-inp').value;
          const b = container.querySelector('#bk-book-inp').value;
          const res = FD.Service.sendChatMessage(inviteId, q, { kind: 'quote', meta: { bookTitle: b || 'Kitap Alıntısı' } });
          if (!res.ok) showToast(res.error, 'warn');
          else {
            container.querySelector('#bk-quote-inp').value = '';
          }
        });
        const doneBtn = container.querySelector('[data-bk-done]');
        if (doneBtn) {
          doneBtn.addEventListener('click', function () {
            FD.Service.toggleSessionGoal(inviteId, this.getAttribute('data-bk-done') === '1');
            renderChatToolkitInto(container, inviteId, categoryId, box);
          });
        }
        return;
      }

      // 3. DERS & ODAKLANMA: 1-Cümle Hedef Check-in / Check-out + Web Audio Ortam Sesi
      if (categoryId === 'study') {
        const goalsHtml = room.goals.map(function (g) {
          const isMe = me && g.userId === me.id;
          return (
            '<div class="goal-card' + (g.done ? ' done' : '') + '">' +
              '<span>🎯 <strong>' + E(g.nickname) + ':</strong> ' + E(g.text) + (g.done ? ' ✅ Tamamlandı' : '') + '</span>' +
              (isMe ? '<button type="button" class="secondary-btn" data-st-done="' + (g.done ? '0' : '1') + '">' + (g.done ? '🔄 Devam' : '✅ Tamamladım') + '</button>' : '') +
            '</div>'
          );
        }).join('');
        const ambModes = [
          { id: 'off', label: '🔇 Kapalı' },
          { id: 'rain', label: '🌧️ Yağmur' },
          { id: 'white', label: '🌊 Beyaz Gürültü' },
          { id: 'library', label: '📚 Kütüphane' },
        ];

        container.innerHTML =
          '<div class="toolkit-row">' +
            '<input id="st-goal-inp" class="toolkit-input" type="text" maxlength="120" placeholder="🎯 1-cümle odak hedefin (örn: 20 soru türev çözüyorum)" />' +
            '<button type="button" id="st-goal-save" class="secondary-btn">Check-in</button>' +
          '</div>' +
          goalsHtml +
          '<div class="toolkit-row">' +
            '<span class="utility-label">🎧 Ortam Sesi:</span>' +
            ambModes.map((m) => '<button type="button" class="utility-chip' + (ambientMode === m.id ? ' active' : '') + '" data-chat-amb="' + m.id + '">' + m.label + '</button>').join('') +
          '</div>';

        container.querySelector('#st-goal-save').addEventListener('click', function () {
          const val = container.querySelector('#st-goal-inp').value;
          const res = FD.Service.setSessionGoal(inviteId, val);
          if (!res.ok) showToast(res.error, 'warn');
          else renderChatToolkitInto(container, inviteId, categoryId, box);
        });
        const doneBtn = container.querySelector('[data-st-done]');
        if (doneBtn) {
          doneBtn.addEventListener('click', function () {
            FD.Service.toggleSessionGoal(inviteId, this.getAttribute('data-st-done') === '1');
            renderChatToolkitInto(container, inviteId, categoryId, box);
          });
        }
        const aBtns = container.querySelectorAll('[data-chat-amb]');
        for (let i = 0; i < aBtns.length; i++) {
          aBtns[i].addEventListener('click', function () {
            setAmbientMode(this.getAttribute('data-chat-amb'));
            renderChatToolkitInto(container, inviteId, categoryId, box);
          });
        }
        return;
      }

      // 4. CANLI MAÇ & ETKİNLİK: Devre Göstergesi + Canlı Tepkiler + Maç Önü Skor Tahmini
      if (categoryId === 'sports_watch') {
        const halves = ['Maç Önü', '1. Yarı', 'Devre Arası', '2. Yarı', 'Maç Sonu'];
        const predsHtml = room.predictions.length
          ? room.predictions.map((p) => '<span class="meta-pill">🎯 ' + E(p.nickname) + ': ' + E(p.prediction) + '</span>').join('')
          : '<span class="privacy-note">Skor tahminini kilitle!</span>';

        container.innerHTML =
          '<div class="toolkit-row">' +
            '<span class="utility-label">🏟️ Durum:</span>' +
            halves.map((h) => '<button type="button" class="utility-chip' + (room.matchHalf === h ? ' active' : '') + '" data-half="' + E(h) + '">' + E(h) + '</button>').join('') +
          '</div>' +
          '<div class="toolkit-row">' +
            '<span class="utility-label">⚡ Tepki:</span>' +
            '<button type="button" class="quick-chip" data-sp-rx="⚽ GOOOL!!">⚽ GOL!</button>' +
            '<button type="button" class="quick-chip" data-sp-rx="🟨 Hakem ne yaptı ya?!">🟨 Hakem?!</button>' +
            '<button type="button" class="quick-chip" data-sp-rx="🧤 Müthiş kurtarış!">🧤 Kurtarış!</button>' +
            '<button type="button" class="quick-chip" data-sp-rx="🏁 Pit Stop / Kritik An!">🏁 Pit Stop!</button>' +
          '</div>' +
          '<div class="toolkit-row">' +
            '<input id="sp-pred-inp" class="toolkit-input" style="max-width:155px" type="text" maxlength="20" placeholder="Skor tahmini (2 - 1)" />' +
            '<button type="button" id="sp-pred-save" class="secondary-btn">🎯 Kilitle</button>' +
            predsHtml +
          '</div>';

        const hBtns = container.querySelectorAll('[data-half]');
        for (let i = 0; i < hBtns.length; i++) {
          hBtns[i].addEventListener('click', function () {
            FD.Service.setMatchHalf(inviteId, this.getAttribute('data-half'));
            renderChatToolkitInto(container, inviteId, categoryId, box);
          });
        }
        const rxBtns = container.querySelectorAll('[data-sp-rx]');
        for (let i = 0; i < rxBtns.length; i++) {
          rxBtns[i].addEventListener('click', function () {
            FD.Service.sendChatMessage(inviteId, this.getAttribute('data-sp-rx'), { kind: 'reaction' });
          });
        }
        container.querySelector('#sp-pred-save').addEventListener('click', function () {
          const val = container.querySelector('#sp-pred-inp').value;
          const res = FD.Service.submitScorePrediction(inviteId, val);
          if (!res.ok) showToast(res.error, 'warn');
          else renderChatToolkitInto(container, inviteId, categoryId, box);
        });
        return;
      }

      // 5. MÜZİK & PODCAST: Ortak Dinleme Sırası (Mini Kuyruk) & Parça Puanlama
      if (categoryId === 'music') {
        const qHtml = room.queue.length
          ? room.queue.map(function (t) {
              const rx = t.reactions || {};
              return (
                '<div class="queue-item">' +
                  '<span>🎵 <strong>' + E(t.title) + '</strong> <span class="privacy-note">(' + E(t.addedBy) + ')</span></span>' +
                  '<div class="queue-rx-row">' +
                    '<button type="button" class="queue-rx-btn" data-qrx="🔥" data-tid="' + E(t.id) + '">🔥 ' + (rx['🔥'] || 0) + '</button>' +
                    '<button type="button" class="queue-rx-btn" data-qrx="👍" data-tid="' + E(t.id) + '">👍 ' + (rx['👍'] || 0) + '</button>' +
                    '<button type="button" class="queue-rx-btn" data-qrx="⏭️" data-tid="' + E(t.id) + '">⏭️ ' + (rx['⏭️'] || 0) + '</button>' +
                  '</div>' +
                '</div>'
              );
            }).join('')
          : '<div class="privacy-note">Ortak dinleme sırası boş — sıradaki parçayı veya bölümü ekle!</div>';

        container.innerHTML =
          '<div class="toolkit-row">' +
            '<input id="mu-track-inp" class="toolkit-input" type="text" maxlength="80" placeholder="🎵 Sıradaki şarkı / albüm veya podcast bölümü..." />' +
            '<button type="button" id="mu-track-add" class="secondary-btn">+ Sıraya Ekle</button>' +
          '</div>' +
          '<div class="queue-list">' + qHtml + '</div>';

        container.querySelector('#mu-track-add').addEventListener('click', function () {
          const inp = container.querySelector('#mu-track-inp');
          const res = FD.Service.addQueueTrack(inviteId, inp.value);
          if (!res.ok) showToast(res.error, 'warn');
          else {
            inp.value = '';
            renderChatToolkitInto(container, inviteId, categoryId, box);
          }
        });
        const rBtns = container.querySelectorAll('[data-qrx]');
        for (let i = 0; i < rBtns.length; i++) {
          rBtns[i].addEventListener('click', function () {
            FD.Service.reactQueueTrack(inviteId, this.getAttribute('data-tid'), this.getAttribute('data-qrx'));
            renderChatToolkitInto(container, inviteId, categoryId, box);
          });
        }
        return;
      }

      // 6. SPOR & YARATICI ÜRETİM: Başlangıç Hedefi -> Çıktı Özeti Kartı (+ HIIT 40/20 yukarıdaki Sync Çubuğunda!)
      if (categoryId === 'wellness_create') {
        const goalsHtml = room.goals.map(function (g) {
          const isMe = me && g.userId === me.id;
          return (
            '<div class="goal-card' + (g.done ? ' done' : '') + '">' +
              '<span>🚀 <strong>' + E(g.nickname) + ':</strong> ' + E(g.text) + (g.outcome ? ' → <em>' + E(g.outcome) + '</em>' : '') + (g.done ? ' ✅' : '') + '</span>' +
              (isMe ? '<button type="button" class="secondary-btn" data-wc-done="' + (g.done ? '0' : '1') + '">' + (g.done ? '🔄 Devam' : '✅ Bitti') + '</button>' : '') +
            '</div>'
          );
        }).join('');

        container.innerHTML =
          '<div class="toolkit-row">' +
            '<input id="wc-goal-inp" class="toolkit-input" type="text" maxlength="100" placeholder="🎯 Başlangıç hedefi (örn: 10 tur HIIT / Figma ekranı)" />' +
            '<input id="wc-out-inp" class="toolkit-input" style="max-width:160px" type="text" maxlength="100" placeholder="Çıktı özeti (opsiyonel)" />' +
            '<button type="button" id="wc-save" class="secondary-btn">Kaydet</button>' +
          '</div>' +
          goalsHtml;

        container.querySelector('#wc-save').addEventListener('click', function () {
          const gVal = container.querySelector('#wc-goal-inp').value;
          const oVal = container.querySelector('#wc-out-inp').value;
          const res = FD.Service.setSessionGoal(inviteId, gVal, oVal);
          if (!res.ok) showToast(res.error, 'warn');
          else renderChatToolkitInto(container, inviteId, categoryId, box);
        });
        const doneBtn = container.querySelector('[data-wc-done]');
        if (doneBtn) {
          doneBtn.addEventListener('click', function () {
            const oVal = container.querySelector('#wc-out-inp').value;
            FD.Service.toggleSessionGoal(inviteId, this.getAttribute('data-wc-done') === '1', oVal);
            renderChatToolkitInto(container, inviteId, categoryId, box);
          });
        }
      }
    }

    // --- Facebook Messenger-Style Bottom-Right Floating Chat Portal ---
    function ensureDockTicker() {
      if (dockTickTimer) return;
      dockTickTimer = setInterval(function () {
        if (!chatDock || !dockOpenChats.length) return;
        for (let i = 0; i < dockOpenChats.length; i++) {
          const item = dockOpenChats[i];
          const s = FD.Service.getSyncSession(item.inviteId);
          if (!s) continue;
          const winEl = chatDock.querySelector('[data-dock-win="' + item.inviteId + '"]');
          if (!winEl) continue;
          const tickEl = winEl.querySelector('[data-dock-ticker]');
          if (tickEl) paintDockTicker(tickEl, item.inviteId, s);
          const syncBox = winEl.querySelector('[data-dock-sync]');
          if (syncBox) {
            const inv = FD.Service.getInvites().all.find((x) => x.id === item.inviteId);
            if (inv) renderSyncBarInto(syncBox, item.inviteId, inv.gameId);
          }
        }
      }, 300);
    }

    function paintDockTicker(el, inviteId, session) {
      if (!el || !session) return;
      const cs = FD.Core.computeSyncClockState(session);
      let cls = 'dock-live-ticker';
      let txt = '';
      if (cs.phase === 'countdown') { cls += ' counting'; txt = session.label + ' — ' + cs.countdownSec + '...'; }
      else if (cs.phase === 'silent') { txt = '🤫 Sessiz Okuma • ' + formatClockMMSS(cs.remainingSec); }
      else if (cs.phase === 'discuss') { txt = '💬 10 dk Sohbet • ' + formatClockMMSS(cs.remainingSec); }
      else if (cs.phase === 'focus') { txt = '🎯 Odak • ' + formatClockMMSS(cs.remainingSec); }
      else if (cs.phase === 'break') { cls += ' break-phase'; txt = '☕ Mola • ' + formatClockMMSS(cs.remainingSec); }
      else if (cs.phase === 'work') { cls += ' work-phase'; txt = '🔥 HIIT Tur ' + cs.round + ' • ' + formatClockMMSS(cs.remainingSec); }
      else if (cs.phase === 'rest') { cls += ' break-phase'; txt = '😮‍💨 Dinlenme Tur ' + cs.round + ' • ' + formatClockMMSS(cs.remainingSec); }
      else if (cs.phase === 'done') { txt = '✅ Seans Tamamlandı!'; }
      else { txt = session.label + ' • ▶ ' + formatClockMMSS(cs.elapsedSec); }
      el.className = cls;
      const span = el.querySelector('span');
      if (span) span.textContent = txt;
    }

    function openChatModal(inviteId) {
      const inv = FD.Service.getInvites().all.find((i) => i.id === inviteId);
      if (!inv || inv.status !== 'accepted') return;
      let existing = dockOpenChats.find((c) => c.inviteId === inviteId);
      if (existing) {
        existing.minimized = false;
      } else {
        if (dockOpenChats.length >= 2) dockOpenChats.shift();
        dockOpenChats.push({ inviteId, minimized: false, panel: null, subBar: null });
      }
      dockContactsOpen = false;
      activeChatInviteId = inviteId;
      ensureDockTicker();
      renderChatDock();
      setTimeout(function () {
        const inp = chatDock && chatDock.querySelector('[data-dock-win="' + inviteId + '"] .dock-msg-input');
        if (inp) inp.focus();
      }, 30);
    }

    function renderDockMessagesInto(container, inviteId, peerInitial) {
      const me = FD.Service.getCurrentUser();
      const msgs = FD.Service.getChatMessages(inviteId);
      if (!msgs.length) {
        container.innerHTML = '<div class="privacy-note" style="margin:auto;text-align:center;padding:12px">Eşleşme onaylandı! Sohbete hemen başla veya üstten ⏱️ / 🧰 araçlarını aç ✨</div>';
        return;
      }
      container.innerHTML = msgs.map(function (m) {
        const mine = me && m.authorId === me.id;
        const bodyHtml = m.kind === 'quote'
          ? '<blockquote class="quote-card">“' + E(m.text) + '”' + (m.meta && m.meta.bookTitle ? '<cite>— ' + E(m.meta.bookTitle) + '</cite>' : '') + '</blockquote>'
          : '<div>' + FD.Core.renderRichChatText(m.text) + '</div>';
        const codeCard = m.lobbyCode
          ? '<div class="lobby-code-card">' +
              '<code>' + E(m.lobbyCode) + '</code>' +
              '<button type="button" class="copy-code-btn" data-copy-code="' + E(m.lobbyCode) + '">📋 Kopyala</button>' +
            '</div>'
          : '';
        return (
          '<div class="dock-msg-row' + (mine ? ' mine' : '') + '">' +
            (!mine ? '<span class="dock-msg-avatar">' + E(peerInitial) + '</span>' : '') +
            '<div class="dock-bubble">' +
              bodyHtml +
              codeCard +
              '<div class="dock-msg-time">' + E(FD.Core.formatRelativeTime(m.createdAt)) + '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      const copyBtns = container.querySelectorAll('[data-copy-code]');
      for (let i = 0; i < copyBtns.length; i++) {
        copyBtns[i].addEventListener('click', function () {
          copyTextToClipboard(this.getAttribute('data-copy-code'));
        });
      }
      const spoilers = container.querySelectorAll('[data-spoiler]');
      for (let i = 0; i < spoilers.length; i++) {
        spoilers[i].addEventListener('click', function () {
          this.classList.toggle('revealed');
        });
      }
      container.scrollTop = container.scrollHeight;
    }

    function renderChatDock() {
      if (!chatDock) return;
      const user = FD.Service.getCurrentUser();
      if (!user || activeCoworkRoomId) {
        chatDock.classList.add('hidden');
        return;
      }
      chatDock.classList.remove('hidden');

      const savedDrafts = {};
      let focusedInviteId = null;
      const activeEl = doc.activeElement;
      const existingInputs = chatDock.querySelectorAll('.dock-msg-input');
      for (let i = 0; i < existingInputs.length; i++) {
        const iid = existingInputs[i].getAttribute('data-dock-input');
        if (iid) {
          savedDrafts[iid] = existingInputs[i].value;
          if (activeEl === existingInputs[i]) focusedInviteId = iid;
        }
      }

      const invData = FD.Service.getInvites();
      const matched = invData.matched;
      dockOpenChats = dockOpenChats.filter((c) => matched.some((m) => m.id === c.inviteId));

      const windowsHtml = dockOpenChats.map(function (item) {
        const inv = matched.find((m) => m.id === item.inviteId);
        const peer = inv.fromUser.id === user.id ? inv.toUser : inv.fromUser;
        const g = FD.Catalog.getGame(inv.gameId);
        const av = FD.Core.formatAvailability(peer.availability);
        const peerInit = (peer.nickname || 'K').charAt(0).toUpperCase();
        const hasToolkit = inv.gameId !== 'games' && inv.gameId !== 'language';
        const hasCowork = FD.Core.isCoworkCategory(inv.gameId);
        const liveSess = FD.Service.getSyncSession(inv.id);

        if (item.minimized) {
          return (
            '<div class="chat-dock-win minimized" data-dock-win="' + E(inv.id) + '">' +
              '<div class="chat-dock-head" data-dock-restore="' + E(inv.id) + '">' +
                '<div class="chat-dock-peer">' +
                  '<span class="dock-avatar sm">' + E(peerInit) + '<span class="online-dot ' + av.cls + '"></span></span>' +
                  '<div class="chat-dock-peer-info">' +
                    '<strong>' + E(peer.nickname) + '</strong>' +
                    '<span>' + g.icon + ' ' + E(g.short) + '</span>' +
                  '</div>' +
                '</div>' +
                '<div class="chat-dock-controls">' +
                  '<button type="button" class="dock-ctrl-btn" data-dock-close="' + E(inv.id) + '" title="Kapat">✕</button>' +
                '</div>' +
              '</div>' +
            '</div>'
          );
        }

        return (
          '<div class="chat-dock-win" data-dock-win="' + E(inv.id) + '">' +
            '<div class="chat-dock-head">' +
              '<div class="chat-dock-peer" data-dock-min="' + E(inv.id) + '">' +
                '<span class="dock-avatar">' + E(peerInit) + '<span class="online-dot ' + av.cls + '"></span></span>' +
                '<div class="chat-dock-peer-info">' +
                  '<strong>' + E(peer.nickname) + ' (' + E(peer.age) + ')</strong>' +
                  '<span>' + g.icon + ' ' + E(g.name) + ' • ' + E(av.label) + '</span>' +
                '</div>' +
              '</div>' +
              '<div class="chat-dock-controls">' +
                '<button type="button" class="dock-ctrl-btn' + (item.panel === 'sync' ? ' active' : '') + '" data-dock-panel="sync" data-iid="' + E(inv.id) + '" title="Senkronize Başlat / Sayaç">' + ICONS.clock + '</button>' +
                (hasToolkit ? '<button type="button" class="dock-ctrl-btn' + (item.panel === 'kit' ? ' active' : '') + '" data-dock-panel="kit" data-iid="' + E(inv.id) + '" title="Aktivite Araçları">' + ICONS.sliders + '</button>' : '') +
                (hasCowork ? '<button type="button" class="dock-ctrl-btn" data-dock-cowork="' + E(inv.id) + '" title="Tam Ekran Çalışma Odasına Gir">' + ICONS.door + '</button>' : '') +
                '<button type="button" class="dock-ctrl-btn" data-dock-min="' + E(inv.id) + '" title="Küçült">' + ICONS.minus + '</button>' +
                '<button type="button" class="dock-ctrl-btn" data-dock-close="' + E(inv.id) + '" title="Kapat">' + ICONS.x + '</button>' +
              '</div>' +
            '</div>' +
            (liveSess && item.panel !== 'sync'
              ? '<div class="dock-live-ticker" data-dock-ticker="' + E(inv.id) + '"><span>⏱️ Aktif...</span><button type="button" class="secondary-btn" style="padding:2px 7px;font-size:10px" data-dock-stop="' + E(inv.id) + '">⏹</button></div>'
              : '') +
            (item.panel === 'sync' ? '<div class="dock-drawer-panel" data-dock-sync="' + E(inv.id) + '"></div>' : '') +
            (item.panel === 'kit' ? '<div class="dock-drawer-panel" data-dock-kit="' + E(inv.id) + '"></div>' : '') +
            '<div class="dock-messages" data-dock-msgs="' + E(inv.id) + '"></div>' +
            (item.subBar === 'code'
              ? '<div class="dock-sub-bar">' +
                  '<input type="text" maxlength="64" data-dock-code-inp="' + E(inv.id) + '" placeholder="🔑 ' + E(g.codePlaceholder || 'Oda Linki / Lobi Kodu') + '" />' +
                  '<button type="button" class="secondary-btn" data-dock-code-send="' + E(inv.id) + '">Paylaş</button>' +
                '</div>'
              : '') +
            (item.subBar === 'quick'
              ? '<div class="dock-sub-bar">' +
                  '<button type="button" class="quick-chip" data-dock-qmsg="Hazırım, birlikte başlayalım! ✨" data-iid="' + E(inv.id) + '">Hazırım ✨</button>' +
                  '<button type="button" class="quick-chip" data-dock-qmsg="3-2-1 Play ile aynı anda basalım 🎬" data-iid="' + E(inv.id) + '">3-2-1 Play 🎬</button>' +
                  '<button type="button" class="quick-chip" data-dock-qmsg="5 dk içinde buradayım ⏳" data-iid="' + E(inv.id) + '">5 dk ⏳</button>' +
                '</div>'
              : '') +
            '<form class="dock-foot" data-dock-form="' + E(inv.id) + '">' +
              '<button type="button" class="dock-ctrl-btn' + (item.subBar === 'code' ? ' active' : '') + '" data-dock-sub="code" data-iid="' + E(inv.id) + '" title="Lobi / Oda Kodu Paylaş">' + ICONS.key + '</button>' +
              '<button type="button" class="dock-ctrl-btn' + (item.subBar === 'quick' ? ' active' : '') + '" data-dock-sub="quick" data-iid="' + E(inv.id) + '" title="Hızlı Mesajlar">' + ICONS.zap + '</button>' +
              '<input type="text" class="dock-msg-input" data-dock-input="' + E(inv.id) + '" maxlength="260" placeholder="Mesaj yaz..." autocomplete="off" value="' + E(savedDrafts[inv.id] || '') + '" />' +
              '<button type="submit" class="dock-send-btn" title="Gönder">' + ICONS.send + '</button>' +
            '</form>' +
          '</div>'
        );
      }).join('');

      const contactsListHtml = matched.length
        ? matched.map(function (inv) {
            const peer = inv.fromUser.id === user.id ? inv.toUser : inv.fromUser;
            const g = FD.Catalog.getGame(inv.gameId);
            const av = FD.Core.formatAvailability(peer.availability);
            const msgs = FD.Service.getChatMessages(inv.id);
            const lastMsg = msgs.length ? msgs[msgs.length - 1].text : g.icon + ' ' + g.name + ' eşleşmesi — ilk mesajı yaz!';
            const pInit = (peer.nickname || 'K').charAt(0).toUpperCase();
            return (
              '<button type="button" class="dock-contact-item" data-dock-open="' + E(inv.id) + '">' +
                '<span class="dock-avatar">' + E(pInit) + '<span class="online-dot ' + av.cls + '"></span></span>' +
                '<div class="dock-contact-meta">' +
                  '<div class="dock-contact-name"><span>' + E(peer.nickname) + '</span><span style="font-size:11px;font-weight:500;color:var(--ink-muted)">' + g.icon + ' ' + E(g.short) + '</span></div>' +
                  '<div class="dock-contact-preview">' + E(lastMsg) + '</div>' +
                '</div>' +
              '</button>'
            );
          }).join('')
        : '<div class="privacy-note" style="padding:18px 14px;text-align:center">Henüz aktif sohbet eşleşmen yok.<br/>Birine <strong>Eşleşme İsteği</strong> at, kabul edilince buradan anında sohbet açılır!</div>';

      const launcherHtml =
        '<div class="dock-launcher-wrap">' +
          (dockContactsOpen
            ? '<div class="dock-contacts-pop">' +
                '<div class="dock-pop-head">' +
                  '<strong>Sohbetler (' + matched.length + ')</strong>' +
                  '<button type="button" class="dock-ctrl-btn" id="btn-dock-close-pop" title="Kapat">' + ICONS.x + '</button>' +
                '</div>' +
                '<div class="dock-contacts-list">' + contactsListHtml + '</div>' +
              '</div>'
            : '<button type="button" class="dock-launcher-btn" id="btn-dock-launcher">' +
                '<span class="dock-launcher-left"><span class="online-dot avail-open"></span>' + ICONS.chat + '<span>Sohbetler</span>' +
                  (matched.length ? '<span class="count-badge">' + matched.length + '</span>' : '') +
                '</span>' +
                ICONS.chevUp +
              '</button>') +
        '</div>';

      chatDock.innerHTML = windowsHtml + launcherHtml;

      const lBtn = chatDock.querySelector('#btn-dock-launcher');
      if (lBtn) lBtn.addEventListener('click', function () { dockContactsOpen = true; renderChatDock(); });
      const cPop = chatDock.querySelector('#btn-dock-close-pop');
      if (cPop) cPop.addEventListener('click', function () { dockContactsOpen = false; renderChatDock(); });

      const openBtns = chatDock.querySelectorAll('[data-dock-open]');
      for (let i = 0; i < openBtns.length; i++) {
        openBtns[i].addEventListener('click', function () {
          openChatModal(this.getAttribute('data-dock-open'));
        });
      }

      for (let i = 0; i < dockOpenChats.length; i++) {
        const item = dockOpenChats[i];
        const inv = matched.find((m) => m.id === item.inviteId);
        if (!inv) continue;
        const winEl = chatDock.querySelector('[data-dock-win="' + item.inviteId + '"]');
        if (!winEl || item.minimized) continue;

        const peer = inv.fromUser.id === user.id ? inv.toUser : inv.fromUser;
        const peerInit = (peer.nickname || 'K').charAt(0).toUpperCase();
        const msgBox = winEl.querySelector('[data-dock-msgs]');
        if (msgBox) renderDockMessagesInto(msgBox, inv.id, peerInit);

        const liveSess = FD.Service.getSyncSession(inv.id);
        const tickEl = winEl.querySelector('[data-dock-ticker]');
        if (tickEl && liveSess) paintDockTicker(tickEl, inv.id, liveSess);

        const syncBox = winEl.querySelector('[data-dock-sync]');
        if (syncBox) renderSyncBarInto(syncBox, inv.id, inv.gameId);

        const kitBox = winEl.querySelector('[data-dock-kit]');
        if (kitBox) renderChatToolkitInto(kitBox, inv.id, inv.gameId, winEl);

        const formEl = winEl.querySelector('[data-dock-form]');
        if (formEl) {
          formEl.addEventListener('submit', function (ev) {
            ev.preventDefault();
            const inp = winEl.querySelector('.dock-msg-input');
            const res = FD.Service.sendChatMessage(inv.id, inp.value);
            if (!res.ok) showToast(res.error, 'warn');
            else {
              inp.value = '';
              renderDockMessagesInto(msgBox, inv.id, peerInit);
            }
          });
        }
      }

      const restoreBtns = chatDock.querySelectorAll('[data-dock-restore]');
      for (let i = 0; i < restoreBtns.length; i++) {
        restoreBtns[i].addEventListener('click', function () {
          const c = dockOpenChats.find((x) => x.inviteId === this.getAttribute('data-dock-restore'));
          if (c) { c.minimized = false; renderChatDock(); }
        });
      }
      const minBtns = chatDock.querySelectorAll('[data-dock-min]');
      for (let i = 0; i < minBtns.length; i++) {
        minBtns[i].addEventListener('click', function () {
          const c = dockOpenChats.find((x) => x.inviteId === this.getAttribute('data-dock-min'));
          if (c) { c.minimized = true; renderChatDock(); }
        });
      }
      const closeBtns = chatDock.querySelectorAll('[data-dock-close]');
      for (let i = 0; i < closeBtns.length; i++) {
        closeBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const iid = this.getAttribute('data-dock-close');
          dockOpenChats = dockOpenChats.filter((x) => x.inviteId !== iid);
          renderChatDock();
        });
      }
      const panelBtns = chatDock.querySelectorAll('[data-dock-panel]');
      for (let i = 0; i < panelBtns.length; i++) {
        panelBtns[i].addEventListener('click', function () {
          const p = this.getAttribute('data-dock-panel');
          const c = dockOpenChats.find((x) => x.inviteId === this.getAttribute('data-iid'));
          if (c) { c.panel = c.panel === p ? null : p; renderChatDock(); }
        });
      }
      const subBtns = chatDock.querySelectorAll('[data-dock-sub]');
      for (let i = 0; i < subBtns.length; i++) {
        subBtns[i].addEventListener('click', function () {
          const sb = this.getAttribute('data-dock-sub');
          const c = dockOpenChats.find((x) => x.inviteId === this.getAttribute('data-iid'));
          if (c) { c.subBar = c.subBar === sb ? null : sb; renderChatDock(); }
        });
      }
      const cwBtns = chatDock.querySelectorAll('[data-dock-cowork]');
      for (let i = 0; i < cwBtns.length; i++) {
        cwBtns[i].addEventListener('click', function () {
          const res = FD.Service.openMatchCoworkRoom(this.getAttribute('data-dock-cowork'));
          if (!res.ok) showToast(res.error, 'error');
          else enterCoworkRoom(res.room.id);
        });
      }
      const stopBtns = chatDock.querySelectorAll('[data-dock-stop]');
      for (let i = 0; i < stopBtns.length; i++) {
        stopBtns[i].addEventListener('click', function () {
          FD.Service.stopSyncSession(this.getAttribute('data-dock-stop'));
          renderChatDock();
        });
      }
      const codeSendBtns = chatDock.querySelectorAll('[data-dock-code-send]');
      for (let i = 0; i < codeSendBtns.length; i++) {
        codeSendBtns[i].addEventListener('click', function () {
          const iid = this.getAttribute('data-dock-code-send');
          const inp = chatDock.querySelector('[data-dock-code-inp="' + iid + '"]');
          const code = String((inp && inp.value) || '').trim();
          if (code.length < 2) { showToast('Geçerli bir oda linki veya kod yaz.', 'warn'); return; }
          FD.Service.sendChatMessage(iid, '🔑 Oda Linki / Senkron Kodu:', { lobbyCode: code });
          const c = dockOpenChats.find((x) => x.inviteId === iid);
          if (c) c.subBar = null;
          renderChatDock();
        });
      }
      const qBtns = chatDock.querySelectorAll('[data-dock-qmsg]');
      for (let i = 0; i < qBtns.length; i++) {
        qBtns[i].addEventListener('click', function () {
          const iid = this.getAttribute('data-iid');
          FD.Service.sendChatMessage(iid, this.getAttribute('data-dock-qmsg'));
          const c = dockOpenChats.find((x) => x.inviteId === iid);
          if (c) c.subBar = null;
          renderChatDock();
        });
      }

      if (focusedInviteId) {
        const ref = chatDock.querySelector('.dock-msg-input[data-dock-input="' + focusedInviteId + '"]');
        if (ref) { ref.focus(); ref.setSelectionRange(ref.value.length, ref.value.length); }
      }
    }

    function openTrustCenterModal() {
      const commends = FD.Service.getCommendHistory();
      const reports = FD.Service.getReports();
      const hidden = FD.Service.getHiddenUsers();

      const badgeLabel = function (id) {
        const found = FD.Catalog.COMMEND_TAGS.find((t) => t.id === id);
        return found ? found.icon + ' ' + found.label : '👍 Takdir';
      };
      const reasonLabel = function (id) {
        const found = FD.Catalog.REPORT_REASONS.find((r) => r.id === id);
        return found ? found.label : id;
      };

      const cmdHtml = commends.length
        ? commends.map((c) => '<div class="trust-row"><strong>' + E(c.targetName) + '</strong><span>' + E(badgeLabel(c.badgeId)) + '</span></div>').join('')
        : '<div class="privacy-note">Henüz takdir ettiğin oyuncu yok.</div>';

      const repHtml = reports.length
        ? reports.map((r) => '<div class="trust-row"><div><strong>' + E(r.targetName) + '</strong><div class="privacy-note">' + E(reasonLabel(r.reason)) + (r.details ? ' — ' + E(r.details) : '') + '</div></div><span>' + E(FD.Core.formatRelativeTime(r.createdAt)) + '</span></div>').join('')
        : '<div class="privacy-note">Henüz şikayet kaydın yok.</div>';

      const hidHtml = hidden.length
        ? hidden.map((h) => '<div class="trust-row"><strong>' + E(h.nickname) + '</strong><button type="button" class="secondary-btn" data-unhide-id="' + E(h.id) + '">👁️ Gizlemeyi Kaldır</button></div>').join('')
        : '<div class="privacy-note">Gizlenen kullanıcı yok.</div>';

      openModal(
        '<div class="modal-head">' +
          '<h3>🛡️ Güven Merkezi</h3>' +
          '<button type="button" class="icon-btn sm" data-close-modal>✕</button>' +
        '</div>' +
        '<div><div class="inv-section-title">👍 TAKDİR ETTİKLERİN (' + commends.length + ')</div><div class="trust-list">' + cmdHtml + '</div></div>' +
        '<div><div class="inv-section-title">🚩 ŞİKAYET KAYITLARIN (' + reports.length + ')</div><div class="trust-list">' + repHtml + '</div></div>' +
        '<div><div class="inv-section-title">🙈 GİZLENEN KULLANICILAR (' + hidden.length + ')</div><div class="trust-list">' + hidHtml + '</div></div>' +
        '<div class="modal-foot"><button type="button" class="secondary-btn" data-close-modal>Kapat</button></div>',
        function (box) {
          const uBtns = box.querySelectorAll('[data-unhide-id]');
          for (let i = 0; i < uBtns.length; i++) {
            uBtns[i].addEventListener('click', function () {
              const res = FD.Service.unhideUser(this.getAttribute('data-unhide-id'));
              if (res.ok) {
                showToast('👁️ Kullanıcı tekrar akışta görünür hale getirildi.', 'success');
                openTrustCenterModal();
              }
            });
          }
        }
      );
    }

    // --- Modals: Invite, Commend, Report, Edit Profile ---
    function openInviteModal(targetUserId) {
      const g = FD.Catalog.getGame(activeGameId);
      const players = FD.Service.getActivePlayers(activeGameId);
      const target = players.find((p) => p.id === targetUserId) || { id: targetUserId, nickname: 'Kullanıcı', age: '', playstyle: 'casual' };

      openModal(
        '<div class="modal-head">' +
          '<h3>✨ Aktivite Eşleşme İsteği</h3>' +
          '<button type="button" class="icon-btn sm" data-close-modal>✕</button>' +
        '</div>' +
        '<p class="privacy-note"><strong>' + E(target.nickname) + '</strong> kişisine <strong>' + g.icon + ' ' + E(g.name) + '</strong> için birlikte senkronize başlama isteği gönder.</p>' +
        '<label class="field">' +
          '<span>Kısa Davet Notu (Opsiyonel)</span>' +
          '<input id="modal-inv-note" type="text" maxlength="140" placeholder="Örn: 21:30 gibi birlikte başlayalım mı?" />' +
        '</label>' +
        '<div class="modal-foot">' +
          '<button type="button" class="secondary-btn" data-close-modal>Vazgeç</button>' +
          '<button type="button" id="modal-inv-send" class="primary-btn sm">İsteği Gönder</button>' +
        '</div>',
        function (box) {
          box.querySelector('#modal-inv-send').addEventListener('click', function () {
            const note = box.querySelector('#modal-inv-note').value;
            const res = FD.Service.sendInvite({ toUserId: targetUserId, gameId: activeGameId, note });
            if (!res.ok) {
              showToast(res.error, 'error');
            } else {
              closeModal();
              showToast('✨ ' + target.nickname + ' için eşleşme isteği gönderildi!', 'success');
            }
          });
        }
      );
    }

    function openCommendModal(targetUserId) {
      let chosen = FD.Catalog.COMMEND_TAGS[0].id;
      const optsHtml = FD.Catalog.COMMEND_TAGS.map(function (t, i) {
        return '<button type="button" class="modal-opt-btn' + (i === 0 ? ' active' : '') + '" data-tag="' + t.id + '">' + t.icon + ' ' + E(t.label) + '</button>';
      }).join('');

      openModal(
        '<div class="modal-head">' +
          '<h3>👍 Kullanıcıyı Takdir Et</h3>' +
          '<button type="button" class="icon-btn sm" data-close-modal>✕</button>' +
        '</div>' +
        '<p class="privacy-note">Pozitif deneyimini paylaş — takdir ettiğin oyuncunun güven puanı artar.</p>' +
        '<div class="modal-options-grid">' + optsHtml + '</div>' +
        '<div class="modal-foot">' +
          '<button type="button" class="secondary-btn" data-close-modal>Vazgeç</button>' +
          '<button type="button" id="modal-cmd-send" class="primary-btn sm">Takdir Gönder</button>' +
        '</div>',
        function (box) {
          const btns = box.querySelectorAll('.modal-opt-btn');
          for (let i = 0; i < btns.length; i++) {
            btns[i].addEventListener('click', function () {
              chosen = this.getAttribute('data-tag');
              for (let j = 0; j < btns.length; j++) btns[j].classList.remove('active');
              this.classList.add('active');
            });
          }
          box.querySelector('#modal-cmd-send').addEventListener('click', function () {
            const res = FD.Service.commendUser(targetUserId, chosen);
            if (!res.ok) showToast(res.error, 'error');
            else {
              closeModal();
              showToast('👍 Oyuncu takdir edildi! Topluluk puanı arttı.', 'success');
            }
          });
        }
      );
    }

    function openReportModal(targetUserId) {
      let chosenReason = FD.Catalog.REPORT_REASONS[0].id;
      const optsHtml = FD.Catalog.REPORT_REASONS.map(function (r, i) {
        return '<button type="button" class="modal-opt-btn' + (i === 0 ? ' active' : '') + '" data-reason="' + r.id + '">' + E(r.label) + '</button>';
      }).join('');

      openModal(
        '<div class="modal-head">' +
          '<h3>🚩 Kullanıcıyı Şikayet Et</h3>' +
          '<button type="button" class="icon-btn sm" data-close-modal>✕</button>' +
        '</div>' +
        '<p class="privacy-note">Topluluğu güvenli tutmamıza yardım et. İstersen bu kullanıcıyı akışından anında gizleyebilirsin.</p>' +
        '<div class="modal-options-grid">' + optsHtml + '</div>' +
        '<label class="field">' +
          '<span>Ek Açıklama (Opsiyonel)</span>' +
          '<textarea id="modal-rep-details" rows="2" maxlength="220" placeholder="Kısaca ne yaşandığını yazabilirsin..."></textarea>' +
        '</label>' +
        '<label class="inline-check">' +
          '<input id="modal-rep-hide" type="checkbox" checked />' +
          '<span>Bu kullanıcının profilini ve ilanlarını benden gizle</span>' +
        '</label>' +
        '<div class="modal-foot">' +
          '<button type="button" class="secondary-btn" data-close-modal>Vazgeç</button>' +
          '<button type="button" id="modal-rep-send" class="danger-btn">Şikayeti Gönder</button>' +
        '</div>',
        function (box) {
          const btns = box.querySelectorAll('.modal-opt-btn');
          for (let i = 0; i < btns.length; i++) {
            btns[i].addEventListener('click', function () {
              chosenReason = this.getAttribute('data-reason');
              for (let j = 0; j < btns.length; j++) btns[j].classList.remove('active');
              this.classList.add('active');
            });
          }
          box.querySelector('#modal-rep-send').addEventListener('click', function () {
            const details = box.querySelector('#modal-rep-details').value;
            const hideUser = box.querySelector('#modal-rep-hide').checked;
            const res = FD.Service.reportUser({ targetUserId, reason: chosenReason, details, hideUser });
            if (!res.ok) showToast(res.error, 'error');
            else {
              closeModal();
              showToast(hideUser ? '🚩 Şikayet kaydedildi ve kullanıcı akışından gizlendi.' : '🚩 Şikayet güvenli biçimde kaydedildi.', 'warn');
            }
          });
        }
      );
    }

    function openEditProfileModal() {
      const u = FD.Service.getCurrentUser();
      if (!u) return;
      let editStyle = u.playstyle;
      let editGames = u.games.slice();
      let editAvatar = u.avatar || '';
      let editAvail = u.availability || 'available';

      openModal(
        '<div class="modal-head">' +
          '<h3>Profilini Düzenle</h3>' +
          '<button type="button" class="icon-btn sm" data-close-modal aria-label="Kapat">✕</button>' +
        '</div>' +
        '<div class="profile-photo-editor">' +
          '<div id="ed-avatar-preview" class="profile-avatar-preview' + (editAvatar ? ' has-photo' : '') + '">' + avatarInnerHtml(u) + '</div>' +
          '<div class="profile-photo-actions">' +
            '<div class="profile-photo-title">Profil Fotoğrafı</div>' +
            '<p class="privacy-note">PNG, JPG veya WebP yükle — yakınlaştırıp sürükleyerek hizala.</p>' +
            '<div class="profile-photo-btns">' +
              '<label class="pill-cta sm photo-upload-label">' +
                '<input id="ed-avatar-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="sr-only-input" />' +
                '<span>Fotoğraf Yükle</span>' +
              '</label>' +
              '<button type="button" id="ed-avatar-remove" class="ghost-btn sm' + (editAvatar ? '' : ' hidden') + '">Fotoğrafı Kaldır</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div id="ed-crop-stage" class="crop-stage hidden">' +
          '<div class="crop-stage-head">' +
            '<strong>Fotoğrafı Ölçekle &amp; Hizala</strong>' +
            '<span class="privacy-note">Daire içinde sürükle veya yakınlaştır</span>' +
          '</div>' +
          '<div class="crop-canvas-wrap">' +
            '<canvas id="ed-crop-canvas" class="crop-canvas" width="188" height="188"></canvas>' +
          '</div>' +
          '<div class="crop-zoom-row">' +
            '<button type="button" id="ed-zoom-out" class="svg-icon-btn" aria-label="Uzaklaştır">−</button>' +
            '<input id="ed-zoom-range" class="crop-range" type="range" min="1" max="3" step="0.05" value="1" aria-label="Ölçekleme" />' +
            '<button type="button" id="ed-zoom-in" class="svg-icon-btn" aria-label="Yakınlaştır">+</button>' +
            '<span id="ed-zoom-val" class="crop-zoom-val">100%</span>' +
          '</div>' +
          '<div class="crop-actions">' +
            '<button type="button" id="ed-crop-reset" class="ghost-btn sm">Sıfırla</button>' +
            '<button type="button" id="ed-crop-cancel" class="ghost-btn sm">İptal</button>' +
            '<button type="button" id="ed-crop-apply" class="pill-cta sm">Kırp &amp; Uygula</button>' +
          '</div>' +
        '</div>' +
        '<div class="form-row-2">' +
          '<label class="field"><span>Nickname</span><input id="ed-nick" type="text" maxlength="20" value="' + E(u.nickname) + '" /></label>' +
          '<label class="field"><span>Yaş</span><input id="ed-age" type="number" min="13" max="99" value="' + E(u.age) + '" /></label>' +
        '</div>' +
        '<label class="field">' +
          '<span>Müsaitlik Durumu</span>' +
          '<select id="ed-avail" class="clean-select">' +
            '<option value="available"' + (editAvail === 'available' ? ' selected' : '') + '>Müsait</option>' +
            '<option value="ingame"' + (editAvail === 'ingame' ? ' selected' : '') + '>Seansta</option>' +
            '<option value="busy"' + (editAvail === 'busy' ? ' selected' : '') + '>Meşgul</option>' +
          '</select>' +
        '</label>' +
        '<div id="ed-style-wrap" class="field' + (editGames.indexOf('games') === -1 ? ' hidden' : '') + '">' +
          '<span>Oyun Tarzın (Yalnızca Online Oyunlar için)</span>' +
          '<div class="style-toggle-row">' +
            '<button type="button" class="style-choice' + (editStyle === 'competitive' ? ' active' : '') + '" data-ed-style="competitive"><strong>Odaklı / Ciddi</strong></button>' +
            '<button type="button" class="style-choice' + (editStyle === 'casual' ? ' active' : '') + '" data-ed-style="casual"><strong>Rahat / Sohbetli</strong></button>' +
          '</div>' +
        '</div>' +
        '<div class="field">' +
          '<span>İlgilendiğin Kanallar</span>' +
          '<div id="ed-games" class="ob-games-grid"></div>' +
        '</div>' +
        '<div class="modal-foot">' +
          '<button type="button" class="secondary-btn" data-close-modal>Vazgeç</button>' +
          '<button type="button" id="ed-save" class="primary-btn sm">Değişiklikleri Kaydet</button>' +
        '</div>',
        function (box) {
          const previewEl = box.querySelector('#ed-avatar-preview');
          const fileInp = box.querySelector('#ed-avatar-file');
          const removeBtn = box.querySelector('#ed-avatar-remove');
          const nickInp = box.querySelector('#ed-nick');
          const cropStage = box.querySelector('#ed-crop-stage');
          const cropCanvas = box.querySelector('#ed-crop-canvas');
          const zoomRange = box.querySelector('#ed-zoom-range');
          const zoomVal = box.querySelector('#ed-zoom-val');
          const zoomOutBtn = box.querySelector('#ed-zoom-out');
          const zoomInBtn = box.querySelector('#ed-zoom-in');
          const cropResetBtn = box.querySelector('#ed-crop-reset');
          const cropCancelBtn = box.querySelector('#ed-crop-cancel');
          const cropApplyBtn = box.querySelector('#ed-crop-apply');

          let cropImg = null;
          let cropZoom = 1;
          let cropOx = 0;
          let cropOy = 0;
          let dragging = false;
          let dragStartX = 0;
          let dragStartY = 0;
          let dragBaseOx = 0;
          let dragBaseOy = 0;

          function drawCropPreview() {
            if (!cropImg || !cropCanvas) return;
            const ctx = cropCanvas.getContext('2d');
            const w = cropCanvas.width;
            const h = cropCanvas.height;
            const rect = FD.Core.computeAvatarCropRect(cropImg.width, cropImg.height, cropZoom, cropOx, cropOy);
            cropZoom = rect.zoom;
            cropOx = Math.max(-rect.maxOffsetX, Math.min(rect.maxOffsetX, cropOx));
            cropOy = Math.max(-rect.maxOffsetY, Math.min(rect.maxOffsetY, cropOy));
            ctx.clearRect(0, 0, w, h);
            ctx.save();
            ctx.beginPath();
            ctx.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(cropImg, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, w, h);
            ctx.restore();
            if (zoomRange) zoomRange.value = String(cropZoom.toFixed(2));
            if (zoomVal) zoomVal.textContent = Math.round(cropZoom * 100) + '%';
          }

          function openCropperWithImage(img) {
            cropImg = img;
            cropZoom = 1;
            cropOx = 0;
            cropOy = 0;
            if (cropStage) cropStage.classList.remove('hidden');
            drawCropPreview();
          }

          function closeCropper() {
            cropImg = null;
            if (cropStage) cropStage.classList.add('hidden');
          }

          if (cropCanvas) {
            cropCanvas.addEventListener('pointerdown', function (ev) {
              if (!cropImg) return;
              dragging = true;
              dragStartX = ev.clientX;
              dragStartY = ev.clientY;
              dragBaseOx = cropOx;
              dragBaseOy = cropOy;
              if (cropCanvas.setPointerCapture) cropCanvas.setPointerCapture(ev.pointerId);
            });
            cropCanvas.addEventListener('pointermove', function (ev) {
              if (!dragging || !cropImg) return;
              const rect = FD.Core.computeAvatarCropRect(cropImg.width, cropImg.height, cropZoom, cropOx, cropOy);
              const scale = rect.sw / cropCanvas.width;
              cropOx = dragBaseOx + (ev.clientX - dragStartX) * scale;
              cropOy = dragBaseOy + (ev.clientY - dragStartY) * scale;
              drawCropPreview();
            });
            const endDrag = function () { dragging = false; };
            cropCanvas.addEventListener('pointerup', endDrag);
            cropCanvas.addEventListener('pointercancel', endDrag);
            cropCanvas.addEventListener('wheel', function (ev) {
              if (!cropImg) return;
              ev.preventDefault();
              cropZoom = Math.max(1, Math.min(3, cropZoom + (ev.deltaY < 0 ? 0.12 : -0.12)));
              drawCropPreview();
            }, { passive: false });
          }

          if (zoomRange) {
            zoomRange.addEventListener('input', function () {
              cropZoom = parseFloat(this.value) || 1;
              drawCropPreview();
            });
          }
          if (zoomOutBtn) {
            zoomOutBtn.addEventListener('click', function () {
              cropZoom = Math.max(1, Math.round((cropZoom - 0.15) * 20) / 20);
              drawCropPreview();
            });
          }
          if (zoomInBtn) {
            zoomInBtn.addEventListener('click', function () {
              cropZoom = Math.min(3, Math.round((cropZoom + 0.15) * 20) / 20);
              drawCropPreview();
            });
          }
          if (cropResetBtn) {
            cropResetBtn.addEventListener('click', function () {
              cropZoom = 1;
              cropOx = 0;
              cropOy = 0;
              drawCropPreview();
            });
          }
          if (cropCancelBtn) {
            cropCancelBtn.addEventListener('click', closeCropper);
          }
          if (cropApplyBtn) {
            cropApplyBtn.addEventListener('click', function () {
              if (!cropImg) return;
              const exp = exportCroppedAvatar(cropImg, cropZoom, cropOx, cropOy);
              if (!exp.ok) {
                showToast(exp.error, 'error');
              } else {
                editAvatar = exp.dataUrl;
                refreshPreview();
                closeCropper();
                showToast('Fotoğraf kırpıldı. Değişiklikleri Kaydet butonuna basabilirsin.', 'info');
              }
            });
          }

          function refreshPreview() {
            setAvatarElement(previewEl, { nickname: nickInp.value || u.nickname, avatar: editAvatar });
            if (removeBtn) removeBtn.classList.toggle('hidden', !editAvatar);
          }

          nickInp.addEventListener('input', refreshPreview);

          if (fileInp) {
            fileInp.addEventListener('change', function () {
              const f = this.files && this.files[0];
              if (!f) return;
              loadAvatarImageFile(f, function (res) {
                if (!res.ok) {
                  showToast(res.error, 'error');
                } else {
                  openCropperWithImage(res.img);
                }
              });
              this.value = '';
            });
          }

          if (removeBtn) {
            removeBtn.addEventListener('click', function () {
              editAvatar = '';
              closeCropper();
              refreshPreview();
            });
          }

          // Allow programmatic/live testing of cropper stage
          box._openCropperWithImage = openCropperWithImage;

          function paintGames() {
            const stWrap = box.querySelector('#ed-style-wrap');
            if (stWrap) stWrap.classList.toggle('hidden', editGames.indexOf('games') === -1);
            const gWrap = box.querySelector('#ed-games');
            gWrap.innerHTML = FD.Catalog.GAMES.map(function (g) {
              const sel = editGames.indexOf(g.id) !== -1 ? ' selected' : '';
              return '<button type="button" class="ob-game-chip' + sel + '" data-eg="' + g.id + '"><span class="rail-svg">' + catSvg(g.id) + '</span><span>' + E(g.short) + '</span></button>';
            }).join('');
            const gBtns = gWrap.querySelectorAll('.ob-game-chip');
            for (let i = 0; i < gBtns.length; i++) {
              gBtns[i].addEventListener('click', function () {
                const gid = this.getAttribute('data-eg');
                const idx = editGames.indexOf(gid);
                if (idx >= 0) editGames.splice(idx, 1);
                else editGames.push(gid);
                paintGames();
              });
            }
          }
          paintGames();

          const stBtns = box.querySelectorAll('[data-ed-style]');
          for (let i = 0; i < stBtns.length; i++) {
            stBtns[i].addEventListener('click', function () {
              editStyle = this.getAttribute('data-ed-style');
              for (let j = 0; j < stBtns.length; j++) stBtns[j].classList.remove('active');
              this.classList.add('active');
            });
          }

          box.querySelector('#ed-save').addEventListener('click', function () {
            // If user zoomed/positioned a photo and clicked Save directly without clicking "Kırp & Uygula", apply it automatically
            if (cropImg) {
              const exp = exportCroppedAvatar(cropImg, cropZoom, cropOx, cropOy);
              if (exp.ok) {
                editAvatar = exp.dataUrl;
                closeCropper();
              }
            }
            const availSel = box.querySelector('#ed-avail');
            const res = FD.Service.updateProfile({
              nickname: nickInp.value,
              age: box.querySelector('#ed-age').value,
              playstyle: editStyle,
              games: editGames,
              availability: availSel ? availSel.value : editAvail,
              avatar: editAvatar,
            });
            if (!res.ok) showToast(res.error, 'error');
            else {
              closeModal();
              showToast('Profil bilgilerin kaydedildi!', 'success');
            }
          });
        }
      );
    }

    // --- Invites Drawer ---
    function renderInvitesDrawer() {
      const inv = FD.Service.getInvites();
      const statusLabel = { pending: 'Bekliyor', accepted: 'Kabul Edildi', declined: 'Reddedildi', cancelled: 'İptal Edildi' };

      function cardHtml(i, isIncoming) {
        const g = FD.Catalog.getGame(i.gameId);
        const peer = isIncoming ? i.fromUser : i.toUser;
        const st = FD.Core.formatPlaystyle(peer.playstyle);
        return (
          '<div class="inv-card ' + E(i.status) + '">' +
            '<div class="inv-top">' +
              '<strong style="display:inline-flex;align-items:center;gap:6px">' + catSvg(g.id) + ' ' + E(peer.nickname) + ' <span class="age-tag">' + E(peer.age) + '</span></strong>' +
              '<span class="inv-status ' + E(i.status) + '">' + E(statusLabel[i.status] || i.status) + '</span>' +
            '</div>' +
            '<div class="privacy-note">' + E(g.name) + (i.gameId === 'games' ? (' · ' + E(st.label)) : '') + '</div>' +
            '<div class="inv-note">"' + E(i.note) + '"</div>' +
            (i.status === 'accepted'
              ? '<div class="card-actions">' +
                  '<button type="button" class="act-btn invite" data-drawer-chat="' + E(i.id) + '">' + ICONS.chat + ' Sohbeti Aç</button>' +
                '</div>'
              : '') +
            (i.status === 'pending'
              ? '<div class="card-actions">' +
                  (isIncoming
                    ? '<button type="button" class="act-btn invite" data-inv-act="accepted" data-inv-id="' + E(i.id) + '">Kabul Et</button>' +
                      '<button type="button" class="act-btn report" data-inv-act="declined" data-inv-id="' + E(i.id) + '">Reddet</button>'
                    : '<button type="button" class="act-btn" data-inv-act="cancelled" data-inv-id="' + E(i.id) + '">İsteği İptal Et</button>') +
                '</div>'
              : '') +
          '</div>'
        );
      }

      const incomingHtml = inv.incoming.length
        ? inv.incoming.map((i) => cardHtml(i, true)).join('')
        : '<div class="privacy-note">Gelen istek yok.</div>';

      const outgoingHtml = inv.outgoing.length
        ? inv.outgoing.map((i) => cardHtml(i, false)).join('')
        : '<div class="privacy-note">Henüz gönderilen bir istek yok. Aktif profillerden veya ilanlardan istek atabilirsin.</div>';

      invitesContent.innerHTML =
        '<div><div class="inv-section-title">GELEN İSTEKLER (' + inv.incoming.length + ')</div>' + incomingHtml + '</div>' +
        '<div><div class="inv-section-title">GÖNDERİLEN İSTEKLER &amp; EŞLEŞMELER (' + inv.outgoing.length + ')</div>' + outgoingHtml + '</div>';

      const actBtns = invitesContent.querySelectorAll('[data-inv-act]');
      for (let i = 0; i < actBtns.length; i++) {
        actBtns[i].addEventListener('click', function () {
          const id = this.getAttribute('data-inv-id');
          const dec = this.getAttribute('data-inv-act');
          FD.Service.respondInvite(id, dec);
        });
      }
      const chatBtns = invitesContent.querySelectorAll('[data-drawer-chat]');
      for (let i = 0; i < chatBtns.length; i++) {
        chatBtns[i].addEventListener('click', function () {
          invitesDrawer.classList.add('hidden');
          openChatModal(this.getAttribute('data-drawer-chat'));
        });
      }
    }

    function renderAll() {
      const user = FD.Service.getCurrentUser();
      if (!user) {
        activeCoworkRoomId = null;
        if (screenCowork) screenCowork.classList.add('hidden');
        if (chatDock) chatDock.classList.add('hidden');
        if (mobileBottomNav) mobileBottomNav.classList.add('hidden');
        screenOnboarding.classList.remove('hidden');
        screenApp.classList.add('hidden');
        renderOnboardingGames();
        return;
      }

      screenOnboarding.classList.add('hidden');
      if (activeCoworkRoomId && screenCowork) {
        screenApp.classList.add('hidden');
        if (chatDock) chatDock.classList.add('hidden');
        if (mobileBottomNav) mobileBottomNav.classList.add('hidden');
        screenCowork.classList.remove('hidden');
        renderCoworkScreen(user);
        return;
      }

      if (screenCowork) screenCowork.classList.add('hidden');
      screenApp.classList.remove('hidden');
      if (mobileBottomNav) mobileBottomNav.classList.remove('hidden');
      renderTopbar(user);
      renderGameRail(user);
      renderGameBanner();
      renderMatchedBar(user);
      renderRightContextRail(user);
      renderSubchannelChat(user);
      renderPosts(user);
      renderPlayers();
      renderInvitesDrawer();
      renderChatDock();
    }

    // --- Event Bindings ---
    const openAuthBtns = doc.querySelectorAll('[data-open-auth]');
    for (let i = 0; i < openAuthBtns.length; i++) {
      openAuthBtns[i].addEventListener('click', function () {
        if (onboardingModal) {
          onboardingModal.classList.remove('hidden');
          renderOnboardingGames();
          if (obNickname) setTimeout(function () { obNickname.focus(); }, 30);
        }
      });
    }
    if (btnCloseAuth && onboardingModal) {
      btnCloseAuth.addEventListener('click', function () {
        onboardingModal.classList.add('hidden');
      });
      onboardingModal.addEventListener('click', function (ev) {
        if (ev.target === onboardingModal) onboardingModal.classList.add('hidden');
      });
    }

    const styleChoices = obForm.querySelectorAll('.style-choice');
    for (let i = 0; i < styleChoices.length; i++) {
      styleChoices[i].addEventListener('click', function () {
        obPlaystyle = this.getAttribute('data-style');
        for (let j = 0; j < styleChoices.length; j++) styleChoices[j].classList.remove('active');
        this.classList.add('active');
      });
    }

    const authModeBtns = onboardingModal ? onboardingModal.querySelectorAll('[data-auth-mode]') : [];
    const obEmailWrap = doc.getElementById('ob-email-wrap');
    const obEmail = doc.getElementById('ob-email');
    const obPassword = doc.getElementById('ob-password');
    const obProfileFields = doc.getElementById('ob-profile-fields');
    const obChannelsField = doc.getElementById('ob-channels-field');
    const obInfo = doc.getElementById('ob-info');
    const obSubmitBtn = doc.getElementById('ob-submit-btn');
    const cloudStatusPill = doc.getElementById('cloud-status-pill');
    let authMode = 'quick';

    function setAuthMode(mode) {
      authMode = (mode === 'signup' || mode === 'signin') ? mode : 'quick';
      for (let i = 0; i < authModeBtns.length; i++) {
        const active = authModeBtns[i].getAttribute('data-auth-mode') === authMode;
        authModeBtns[i].classList.toggle('active', active);
        authModeBtns[i].setAttribute('aria-selected', active ? 'true' : 'false');
      }
      if (obEmailWrap) obEmailWrap.classList.toggle('hidden', authMode === 'quick');
      if (obProfileFields) obProfileFields.classList.toggle('hidden', authMode === 'signin');
      if (obChannelsField) obChannelsField.classList.toggle('hidden', authMode === 'signin');
      if (obError) obError.classList.add('hidden');
      if (obInfo) obInfo.classList.add('hidden');
      if (obSubmitBtn) {
        obSubmitBtn.textContent = authMode === 'signin'
          ? 'Giriş Yap'
          : authMode === 'signup'
            ? 'Hesap Oluştur ve Başla'
            : 'Devam Et';
      }
    }

    for (let i = 0; i < authModeBtns.length; i++) {
      authModeBtns[i].addEventListener('click', function () {
        setAuthMode(this.getAttribute('data-auth-mode'));
      });
    }

    function syncCloudPill(status) {
      if (!cloudStatusPill) return;
      const st = status || (FD.Cloud && FD.Cloud.getStatus ? FD.Cloud.getStatus() : null);
      if (st && st.connected) {
        cloudStatusPill.classList.remove('hidden');
        cloudStatusPill.textContent = st.hasSession ? '● Canlı' : '● Bulut';
      } else {
        cloudStatusPill.classList.add('hidden');
      }
    }
    FD.events.on('cloudStatus', syncCloudPill);
    syncCloudPill();

    obForm.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      obError.classList.add('hidden');
      if (obInfo) obInfo.classList.add('hidden');

      const origText = obSubmitBtn ? obSubmitBtn.textContent : 'Devam Et';
      if (obSubmitBtn) {
        obSubmitBtn.disabled = true;
        obSubmitBtn.textContent = 'Bağlanıyor...';
      }

      let res;
      try {
        if (authMode === 'signup' && FD.Cloud) {
          res = await FD.Cloud.signUpEmail({
            email: obEmail ? obEmail.value : '',
            password: obPassword ? obPassword.value : '',
            nickname: obNickname.value,
            age: obAge.value,
            playstyle: obPlaystyle,
            games: obSelectedGames,
          });
        } else if (authMode === 'signin' && FD.Cloud) {
          res = await FD.Cloud.signInEmail({
            email: obEmail ? obEmail.value : '',
            password: obPassword ? obPassword.value : '',
          });
        } else if (FD.Cloud && FD.Cloud.isAvailable && FD.Cloud.isAvailable()) {
          res = await FD.Cloud.signInQuick({
            nickname: obNickname.value,
            age: obAge.value,
            playstyle: obPlaystyle,
            games: obSelectedGames,
          });
        } else {
          res = FD.Service.login({
            nickname: obNickname.value,
            age: obAge.value,
            playstyle: obPlaystyle,
            games: obSelectedGames,
          });
        }
      } finally {
        if (obSubmitBtn) {
          obSubmitBtn.disabled = false;
          obSubmitBtn.textContent = origText;
        }
      }

      if (!res || !res.ok) {
        obError.textContent = (res && res.error) || 'Giriş tamamlanamadı.';
        obError.classList.remove('hidden');
        return;
      }

      if (res.needsEmailConfirm) {
        if (obInfo) {
          obInfo.textContent = res.message;
          obInfo.classList.remove('hidden');
        }
        setAuthMode('signin');
        if (obInfo) {
          obInfo.textContent = res.message;
          obInfo.classList.remove('hidden');
        }
        return;
      }

      if (onboardingModal) onboardingModal.classList.add('hidden');
      activeGameId = (res.user && res.user.games && res.user.games[0]) || 'games';
      showToast(
        res.cloudSynced
          ? 'Hobbydash bulutuna bağlandın ' + res.user.nickname + '! Gerçek zamanlı akış hazır.'
          : 'Hobbydash\'e hoş geldin ' + res.user.nickname + '! Senkronize hobi eşini bulmaya hazırsın.',
        'success'
      );
    });

    if (tabChat) {
      tabChat.addEventListener('click', function () {
        if (!activeSubchannelId) return;
        activeTab = 'chat';
        renderGameBanner();
        const u = FD.Service.getCurrentUser();
        if (u) renderSubchannelChat(u);
      });
    }

    tabPosts.addEventListener('click', function () {
      activeTab = 'posts';
      renderGameBanner();
    });

    tabPlayers.addEventListener('click', function () {
      activeTab = 'players';
      renderGameBanner();
    });

    if (subchatForm && subchatInput) {
      subchatForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (!activeSubchannelId) return;
        const res = FD.Service.sendSubchannelMessage(activeGameId, activeSubchannelId, subchatInput.value);
        if (!res.ok) {
          showToast(res.error, 'error');
        } else {
          subchatInput.value = '';
          subchatInput.focus();
        }
      });
    }

    const subChips = doc.querySelectorAll('[data-subchip]');
    for (let sc = 0; sc < subChips.length; sc++) {
      subChips[sc].addEventListener('click', function () {
        if (!subchatInput) return;
        subchatInput.value = this.getAttribute('data-subchip') || '';
        subchatInput.focus();
      });
    }

    if (btnSubchatToPost) {
      btnSubchatToPost.addEventListener('click', function () {
        activeTab = 'posts';
        renderGameBanner();
        setComposerOpen(true, true);
      });
    }

    const filterBtns = doc.querySelectorAll('.filter-chip');
    for (let i = 0; i < filterBtns.length; i++) {
      filterBtns[i].addEventListener('click', function () {
        filterStyle = this.getAttribute('data-filter');
        for (let j = 0; j < filterBtns.length; j++) filterBtns[j].classList.remove('active');
        this.classList.add('active');
        renderAll();
      });
    }

    searchInput.addEventListener('input', function () {
      searchQuery = this.value;
      const u = FD.Service.getCurrentUser();
      if (u) {
        renderPosts(u);
        renderPlayers();
      }
    });

    if (ageFilter) {
      ageFilter.addEventListener('change', function () {
        const parts = String(this.value || '13-99').split('-');
        filterMinAge = parseInt(parts[0], 10) || 13;
        filterMaxAge = parseInt(parts[1], 10) || 99;
        const u = FD.Service.getCurrentUser();
        if (u) {
          renderPosts(u);
          renderPlayers();
        }
      });
    }

    if (roleFilter) {
      roleFilter.addEventListener('change', function () {
        filterRole = this.value || 'all';
        const u = FD.Service.getCurrentUser();
        if (u) renderPosts(u);
      });
    }

    if (metaFilter) {
      metaFilter.addEventListener('change', function () {
        filterMetaVal = this.value || 'all';
        if (activeGameId === 'study') renderCategoryUtilityBar();
        const u = FD.Service.getCurrentUser();
        if (u) renderPosts(u);
      });
    }

    if (availabilitySelect) {
      availabilitySelect.addEventListener('change', function () {
        const res = FD.Service.setAvailability(this.value);
        if (!res.ok) showToast(res.error, 'error');
        else {
          const av = FD.Core.formatAvailability(res.availability);
          showToast('Durumun güncellendi: ' + av.label, 'info');
        }
      });
    }

    if (btnSmartMatch) {
      btnSmartMatch.addEventListener('click', openSmartMatchModal);
    }

    if (btnTheme) {
      btnTheme.addEventListener('click', function () {
        applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
        showToast(currentTheme === 'dark' ? 'Karanlık mod aktif.' : 'Aydınlık mod (Yumuşak Aura) aktif.', 'info');
      });
    }

    const btnOpenTrust = doc.getElementById('btn-open-trust');
    if (btnOpenTrust) {
      btnOpenTrust.addEventListener('click', openTrustCenterModal);
    }

    if (btnSound) {
      btnSound.addEventListener('click', function () {
        soundMuted = !soundMuted;
        btnSound.innerHTML = soundMuted ? ICONS.volOff : ICONS.volOn;
      });
    }

    if (composerPillBtn) {
      composerPillBtn.addEventListener('click', function () {
        setComposerOpen(true, true);
      });
    }

    if (btnToggleComposer) {
      btnToggleComposer.addEventListener('click', function (ev) {
        ev.stopPropagation();
        setComposerOpen(true, true);
      });
    }

    const quickModeBtns = doc.querySelectorAll('.composer-mode-btn');
    for (let i = 0; i < quickModeBtns.length; i++) {
      quickModeBtns[i].addEventListener('click', function () {
        const slots = this.getAttribute('data-quick-slots');
        if (slots && postSlots) postSlots.value = slots;
        const focusTarget = this.getAttribute('data-quick-focus');
        setComposerOpen(true, focusTarget !== 'role');
        if (focusTarget === 'role' && postRole) {
          setTimeout(function () { postRole.focus(); }, 25);
        }
      });
    }

    if (btnCloseComposer) {
      btnCloseComposer.addEventListener('click', function () {
        setComposerOpen(false, false);
      });
    }

    postComposer.addEventListener('submit', function (ev) {
      ev.preventDefault();
      const meta = {};
      if (composerExtraFields) {
        const inputs = composerExtraFields.querySelectorAll('[data-meta-key]');
        for (let i = 0; i < inputs.length; i++) {
          const k = inputs[i].getAttribute('data-meta-key');
          const v = String(inputs[i].value || '').trim();
          if (k && v) meta[k] = v;
        }
      }
      const res = FD.Service.createPost({
        gameId: activeGameId,
        text: postText.value,
        slotsNeeded: postSlots.value,
        role: postRole ? postRole.value : '',
        meta,
        micRequired: postMic.checked,
      });
      if (!res.ok) {
        showToast(res.error, 'error');
      } else {
        postText.value = '';
        if (postRole) postRole.value = '';
        if (composerExtraFields) {
          const inputs = composerExtraFields.querySelectorAll('[data-meta-key]');
          for (let i = 0; i < inputs.length; i++) inputs[i].value = '';
        }
        setComposerOpen(false, false);
        showToast('📢 İlanın ' + FD.Catalog.getGame(activeGameId).name + ' altında yayınlandı!', 'success');
      }
    });

    doc.getElementById('btn-open-invites').addEventListener('click', function () {
      invitesDrawer.classList.toggle('hidden');
      renderInvitesDrawer();
    });

    doc.getElementById('btn-close-invites').addEventListener('click', function () {
      invitesDrawer.classList.add('hidden');
    });

    doc.getElementById('btn-edit-profile').addEventListener('click', openEditProfileModal);

    doc.getElementById('btn-logout').addEventListener('click', function () {
      invitesDrawer.classList.add('hidden');
      FD.Service.logout();
      showToast('Çıkış yapıldı.', 'info');
    });

    modalBackdrop.addEventListener('click', function (ev) {
      if (ev.target === modalBackdrop) closeModal();
    });

    if (btnMobileChannels) {
      btnMobileChannels.addEventListener('click', function () {
        const isOpen = channelSidebar && channelSidebar.classList.contains('mobile-open');
        setMobileRailOpen(!isOpen);
      });
    }
    if (btnCloseRail) {
      btnCloseRail.addEventListener('click', function () { setMobileRailOpen(false); });
    }
    if (mobileRailBackdrop) {
      mobileRailBackdrop.addEventListener('click', function () { setMobileRailOpen(false); });
    }

    // Mobile Bottom Navigation Bar (5 Native-Style Tabs)
    if (mobNavChannels) {
      mobNavChannels.addEventListener('click', function () {
        if (invitesDrawer) invitesDrawer.classList.add('hidden');
        dockContactsOpen = false;
        dockOpenChats = [];
        renderChatDock();
        const isOpen = channelSidebar && channelSidebar.classList.contains('mobile-open');
        setMobileRailOpen(!isOpen);
      });
    }
    if (mobNavFeed) {
      mobNavFeed.addEventListener('click', function () {
        setMobileRailOpen(false);
        if (invitesDrawer) invitesDrawer.classList.add('hidden');
        dockContactsOpen = false;
        dockOpenChats = [];
        renderChatDock();
        syncMobileNavActive('feed');
        if (global.scrollTo) global.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
    if (mobNavInvites) {
      mobNavInvites.addEventListener('click', function () {
        setMobileRailOpen(false);
        dockContactsOpen = false;
        dockOpenChats = [];
        renderChatDock();
        if (invitesDrawer) {
          const willOpen = invitesDrawer.classList.contains('hidden');
          invitesDrawer.classList.toggle('hidden');
          if (willOpen) renderInvitesDrawer();
          syncMobileNavActive(willOpen ? 'invites' : 'feed');
        }
      });
    }
    if (mobNavChats) {
      mobNavChats.addEventListener('click', function () {
        setMobileRailOpen(false);
        if (invitesDrawer) invitesDrawer.classList.add('hidden');
        const hasAnyOpen = dockContactsOpen || dockOpenChats.length > 0;
        if (hasAnyOpen) {
          dockContactsOpen = false;
          dockOpenChats = [];
          syncMobileNavActive('feed');
        } else {
          const inv = FD.Service.getInvites();
          if (inv.matched.length === 1) {
            dockContactsOpen = false;
            dockOpenChats = [{ inviteId: inv.matched[0].id, minimized: false, panel: null, subBar: null }];
          } else {
            dockContactsOpen = true;
          }
          syncMobileNavActive('chats');
        }
        renderChatDock();
      });
    }
    if (mobNavProfile) {
      mobNavProfile.addEventListener('click', function () {
        setMobileRailOpen(false);
        if (invitesDrawer) invitesDrawer.classList.add('hidden');
        syncMobileNavActive('profile');
        openEditProfileModal();
      });
    }

    doc.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape') return;
      if (modalBackdrop && !modalBackdrop.classList.contains('hidden')) {
        closeModal();
      } else if (onboardingModal && !onboardingModal.classList.contains('hidden')) {
        onboardingModal.classList.add('hidden');
      } else if (invitesDrawer && !invitesDrawer.classList.contains('hidden')) {
        invitesDrawer.classList.add('hidden');
      } else if (channelSidebar && channelSidebar.classList.contains('mobile-open')) {
        setMobileRailOpen(false);
      }
    });

    FD.events.on('stateUpdate', renderAll);
    FD.events.on('matchAccepted', function () { playChime(false); });
    FD.events.on('chatIncoming', function () { playChime(true); });
    FD.events.on('syncSessionUpdated', function (ev) {
      if (ev && ev.session) playChime(false);
      renderChatDock();
    });
    FD.events.on('roomStateUpdated', function () {
      renderChatDock();
    });
    FD.events.on('toast', function (t) {
      if (t && t.text) showToast(t.text, t.kind);
    });

    renderAll();
  }

  global.addEventListener('DOMContentLoaded', mountApp);
})(window);
