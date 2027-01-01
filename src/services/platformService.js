/**
 * FINDuo — Persistent Data Store, 2-Tab Live Sync, Invites, Commend & Report Service (Emre)
 * Reuses Games Division's proven BroadcastChannel + localStorage live cross-tab sync pattern.
 */
(function (global) {
  'use strict';

  const FD = (global.FinDuo = global.FinDuo || {});
  const IS_TEST = Boolean(global.__FINDUO_TEST_MODE__);
  const STORAGE_KEY = IS_TEST ? 'finduo_qa_state_v2' : 'finduo_state_v2';
  const SESSION_KEY = IS_TEST ? 'hobbydash_qa_session_v1' : 'hobbydash_session_v1';
  const CHANNEL_NAME = IS_TEST ? 'finduo_qa_channel_v2' : 'finduo_live_channel_v2';
  const SYNC_BUS_KEY = IS_TEST ? 'finduo_qa_sync_bus_v2' : 'finduo_sync_bus_v2';
  const DECLINE_COOLDOWN_MS = 24 * 60 * 60 * 1000;

  function safeSanitizeAvatar(val) {
    return (FD.Core && typeof FD.Core.sanitizeAvatarUrl === 'function')
      ? FD.Core.sanitizeAvatarUrl(val)
      : '';
  }

  const AI_CHAT_REPLIES = [
    'Selam! Hazırım, oda linkini atabilir ya da 3-2-1 senkron sayacı başlatabilirsin 👍',
    'Süper, hemen hazırlanıyorum. 1-2 dakika içinde birlikte başlayalım ✨',
    'Tamamdır, harika bir seans olsun şimdiden! 🎯',
  ];

  const clientId = 'fd_' + Math.random().toString(36).slice(2, 9);
  const seenMsgIds = new Set();
  let channel = null;
  let cloudAdapter = null;

  function createInitialState() {
    const players = FD.Catalog.SEED_PLAYERS.map((u) => FD.Core.toPublicProfile(u));
    return {
      version: 1,
      currentUser: null, // { id, nickname, age, playstyle, games, online, commendsCount }
      players,
      posts: FD.Catalog.createSeedPosts(),
      invites: [],       // { id, fromUser, toUser, gameId, note, status, createdAt }
      chats: {},         // { [inviteId]: [ { id, authorId, authorName, text, lobbyCode, kind, meta, createdAt } ] }
      syncSessions: {},  // { [inviteId]: { inviteId, presetId, label, startedById, startedByName, countdownSec, durationSec, breakSec, discussSec, workSec, restSec, startAt, status } }
      roomStates: {},    // { [inviteId]: { goals: [], ratings: [], matchHalf: 'Maç Önü', predictions: [], queue: [] } }
      coworkRooms: FD.Catalog.createSeedCoworkTables(), // Sprint 6: Open Co-Work Tables + Private 1v1 Study/Book/Create Rooms
      subchannelChats: FD.Catalog.createSeedSubchannelChats(), // Sprint 8: Sub-channel public group chat threads
      readingStreak: { sprints: 0, pages: 0, lastAt: null }, // Personal-only streak (never exposed in toPublicProfile)
      commendedIds: [],  // targetUserIds already commended by current user
      commendHistory: [],// { targetUserId, targetName, badgeId, createdAt }
      reports: [],       // { id, targetUserId, targetName, reason, details, hideUser, createdAt }
      hiddenUserIds: [], // users hidden after reporting
      declinedCooldowns: {}, // { [targetId + ':' + gameId]: expiresAtMs }
    };
  }

  function sanitizeMeta(meta) {
    const clean = {};
    if (!meta || typeof meta !== 'object') return clean;
    const keys = Object.keys(meta);
    for (let i = 0; i < keys.length && i < 8; i++) {
      const k = String(keys[i]).slice(0, 24);
      const v = String(meta[keys[i]] == null ? '' : meta[keys[i]]).trim().slice(0, 64);
      if (k && v) clean[k] = v;
    }
    return clean;
  }

  function normalizeRoomState(raw) {
    const r = raw && typeof raw === 'object' ? raw : {};
    return {
      goals: Array.isArray(r.goals) ? r.goals : [],
      ratings: Array.isArray(r.ratings) ? r.ratings : [],
      matchHalf: typeof r.matchHalf === 'string' && r.matchHalf ? r.matchHalf : 'Maç Önü',
      predictions: Array.isArray(r.predictions) ? r.predictions : [],
      queue: Array.isArray(r.queue) ? r.queue : [],
    };
  }

  function normalizeCoworkRoom(raw) {
    if (!raw || typeof raw !== 'object') return null;
    return {
      id: String(raw.id || ''),
      categoryId: String(raw.categoryId || 'study'),
      title: String(raw.title || 'Çalışma Masası').slice(0, 64),
      capacity: Math.max(2, Math.min(8, parseInt(raw.capacity, 10) || 4)),
      presetId: String(raw.presetId || 'pomo50'),
      isPrivate: Boolean(raw.isPrivate),
      inviteId: raw.inviteId ? String(raw.inviteId) : null,
      members: Array.isArray(raw.members) ? raw.members.filter(function (m) { return m && typeof m === 'object'; }).map(function (m) {
        return {
          id: String(m.id || ''),
          nickname: String(m.nickname || 'Kullanıcı'),
          age: Number(m.age) || 18,
          playstyle: m.playstyle === 'competitive' ? 'competitive' : 'casual',
          avatar: safeSanitizeAvatar(m.avatar),
          presence: (m.presence === 'writing' || m.presence === 'break' || m.presence === 'question') ? m.presence : 'focusing',
        };
      }) : [],
      tasks: Array.isArray(raw.tasks) ? raw.tasks : [],
      notes: typeof raw.notes === 'string' ? raw.notes.slice(0, 1500) : '',
      chat: Array.isArray(raw.chat) ? raw.chat : [],
      timer: raw.timer && typeof raw.timer === 'object' ? raw.timer : null,
      createdAt: Number(raw.createdAt) || Date.now(),
    };
  }

  function normalizeSubchannelMsg(m) {
    if (!m || typeof m !== 'object' || !m.id || !m.text) return null;
    const author = FD.Core.toPublicProfile(m.author || {});
    return {
      id: String(m.id),
      channelKey: String(m.channelKey || ((m.categoryId || '') + ':' + (m.subchannelId || ''))),
      categoryId: String(m.categoryId || ''),
      subchannelId: String(m.subchannelId || ''),
      author: {
        id: author.id,
        nickname: author.nickname,
        age: author.age,
        playstyle: author.playstyle,
        avatar: author.avatar,
      },
      text: String(m.text).trim().slice(0, 400),
      createdAt: Number(m.createdAt) || Date.now(),
    };
  }

  function normalizePost(p) {
    if (!p || typeof p !== 'object') return null;
    const slots = Math.max(1, Math.min(4, parseInt(p.slotsNeeded, 10) || 1));
    const author = FD.Core.toPublicProfile(p.author || {});
    if (!author) return null;
    const partySize = Number.isFinite(p.partySize) ? p.partySize : slots + 1;
    const members = Array.isArray(p.members) && p.members.length
      ? p.members.filter((m) => m && typeof m === 'object').map((m) => ({ id: String(m.id || ''), nickname: String(m.nickname || 'Üye') }))
      : [{ id: author.id, nickname: author.nickname }];
    return Object.assign({}, p, {
      slotsNeeded: slots,
      partySize,
      members: members.length ? members : [{ id: author.id, nickname: author.nickname }],
      role: typeof p.role === 'string' ? p.role : '',
      meta: sanitizeMeta(p.meta),
      author,
      comments: Array.isArray(p.comments) ? p.comments : [],
    });
  }

  function loadBackupSession() {
    try {
      const raw = global.localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object' && parsed.nickname)
        ? FD.Core.toPublicProfile(parsed)
        : null;
    } catch (_) {
      return null;
    }
  }

  function saveBackupSession(user) {
    try {
      if (user) global.localStorage.setItem(SESSION_KEY, JSON.stringify(FD.Core.toPublicProfile(user)));
      else global.localStorage.removeItem(SESSION_KEY);
    } catch (_) {}
  }

  function loadState() {
    const base = createInitialState();
    const backupUser = loadBackupSession();
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        if (backupUser) base.currentUser = backupUser;
        return base;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.players) || !Array.isArray(parsed.posts)) {
        if (backupUser) base.currentUser = backupUser;
        return base;
      }
      try {
        base.currentUser = parsed.currentUser ? FD.Core.toPublicProfile(parsed.currentUser) : backupUser;
      } catch (_) {
        base.currentUser = backupUser;
      }
      try {
        base.players = parsed.players.filter((u) => u && typeof u === 'object').map((u) => FD.Core.toPublicProfile(u)).filter(Boolean);
        if (!base.players.length) base.players = createInitialState().players;
      } catch (_) {}
      try {
        base.posts = parsed.posts.map(normalizePost).filter(Boolean);
      } catch (_) {}
      base.invites = Array.isArray(parsed.invites) ? parsed.invites : [];
      base.chats = parsed.chats && typeof parsed.chats === 'object' ? parsed.chats : {};
      base.syncSessions = parsed.syncSessions && typeof parsed.syncSessions === 'object' ? parsed.syncSessions : {};
      base.roomStates = parsed.roomStates && typeof parsed.roomStates === 'object' ? parsed.roomStates : {};
      try {
        if (Array.isArray(parsed.coworkRooms) && parsed.coworkRooms.length) {
          base.coworkRooms = parsed.coworkRooms.map(normalizeCoworkRoom).filter(Boolean);
        }
      } catch (_) {}
      try {
        if (parsed.subchannelChats && typeof parsed.subchannelChats === 'object') {
          Object.keys(parsed.subchannelChats).forEach(function (key) {
            if (Array.isArray(parsed.subchannelChats[key])) {
              base.subchannelChats[key] = parsed.subchannelChats[key].map(normalizeSubchannelMsg).filter(Boolean);
            }
          });
        }
      } catch (_) {}
      if (parsed.readingStreak && typeof parsed.readingStreak === 'object') {
        base.readingStreak = {
          sprints: Math.max(0, parseInt(parsed.readingStreak.sprints, 10) || 0),
          pages: Math.max(0, parseInt(parsed.readingStreak.pages, 10) || 0),
          lastAt: parsed.readingStreak.lastAt || null,
        };
      }
      base.commendedIds = Array.isArray(parsed.commendedIds) ? parsed.commendedIds : [];
      base.commendHistory = Array.isArray(parsed.commendHistory) ? parsed.commendHistory : [];
      base.reports = Array.isArray(parsed.reports) ? parsed.reports : [];
      base.hiddenUserIds = Array.isArray(parsed.hiddenUserIds) ? parsed.hiddenUserIds : [];
      base.declinedCooldowns = parsed.declinedCooldowns && typeof parsed.declinedCooldowns === 'object' ? parsed.declinedCooldowns : {};
      return base;
    } catch (_) {
      if (backupUser) base.currentUser = backupUser;
      return base;
    }
  }

  let state = loadState();

  function saveState() {
    saveBackupSession(state.currentUser);
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (_) {
      // QuotaExceeded fallback: clear transient sync bus and retry once
      try {
        global.localStorage.removeItem(SYNC_BUS_KEY);
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        return true;
      } catch (_2) {
        return false;
      }
    }
  }

  function emitChange(reason) {
    FD.events.emit('stateUpdate', { reason: reason || 'update' });
  }

  // --- 2-Tab Real-Time Sync (BroadcastChannel + localStorage fallback + pluggable Cloud Adapter) ---
  function initSync() {
    if (typeof global.BroadcastChannel === 'function') {
      try {
        channel = new global.BroadcastChannel(CHANNEL_NAME);
        channel.onmessage = function (ev) {
          if (ev && ev.data) handleSyncMessage(ev.data);
        };
      } catch (_) {
        channel = null;
      }
    }
    if (global.addEventListener) {
      global.addEventListener('storage', function (ev) {
        if (ev.key === SYNC_BUS_KEY && ev.newValue) {
          try {
            handleSyncMessage(JSON.parse(ev.newValue));
          } catch (_) {}
        }
      });
    }
  }

  function notifyCloud(type, payload) {
    if (cloudAdapter && typeof cloudAdapter.send === 'function') {
      try {
        cloudAdapter.send(Object.assign({ type, senderId: clientId, ts: Date.now() }, payload || {}));
      } catch (_) {}
    }
  }

  function broadcastSync(payload) {
    const msg = Object.assign({
      msgId: clientId + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      senderId: clientId,
      ts: Date.now(),
    }, payload);

    if (cloudAdapter && typeof cloudAdapter.send === 'function') {
      try { cloudAdapter.send(msg); } catch (_) {}
    }
    if (channel) {
      try { channel.postMessage(msg); } catch (_) {}
    }
    try {
      const serialized = JSON.stringify(msg);
      if (serialized.length < 65000) {
        global.localStorage.setItem(SYNC_BUS_KEY, serialized);
      }
    } catch (_) {}
  }

  function handleSyncMessage(msg) {
    if (!msg || msg.senderId === clientId) return;
    if (msg.msgId && seenMsgIds.has(msg.msgId)) return;
    if (msg.msgId) {
      seenMsgIds.add(msg.msgId);
      if (seenMsgIds.size > 200) seenMsgIds.clear();
    }

    if (msg.type === 'NEW_POST' && msg.post) {
      if (!state.posts.some((p) => p.id === msg.post.id)) {
        const cleanPost = normalizePost(msg.post);
        state.posts.unshift(cleanPost);
        saveState();
        emitChange('remotePost');
        FD.events.emit('toast', { text: cleanPost.author.nickname + ' yeni bir ilan paylaştı!', kind: 'info' });
      }
    } else if (msg.type === 'PARTY_UPDATE' && msg.postId && Array.isArray(msg.members)) {
      const targetPost = state.posts.find((p) => p.id === msg.postId);
      if (targetPost) {
        targetPost.members = msg.members.map((m) => ({ id: String(m.id), nickname: String(m.nickname) }));
        saveState();
        emitChange('remoteParty');
      }
    } else if (msg.type === 'NEW_INVITE' && msg.invite) {
      if (state.currentUser && msg.invite.toUser.id === state.currentUser.id) {
        if (!state.invites.some((i) => i.id === msg.invite.id)) {
          state.invites.unshift(msg.invite);
          saveState();
          emitChange('remoteInvite');
          FD.events.emit('toast', { text: msg.invite.fromUser.nickname + ' sana Birlikte Yapalım isteği attı!', kind: 'success' });
        }
      }
    } else if (msg.type === 'UPDATE_POST' && msg.postId && msg.patch) {
      const targetPost = state.posts.find((p) => p.id === msg.postId);
      if (targetPost) {
        if (typeof msg.patch.text === 'string') targetPost.text = msg.patch.text;
        if (Number.isFinite(msg.patch.slotsNeeded)) targetPost.slotsNeeded = msg.patch.slotsNeeded;
        if (typeof msg.patch.micRequired === 'boolean') targetPost.micRequired = msg.patch.micRequired;
        targetPost.editedAt = msg.patch.editedAt || Date.now();
        saveState();
        emitChange('remoteUpdatePost');
      }
    } else if (msg.type === 'DELETE_POST' && msg.postId) {
      const beforeLen = state.posts.length;
      state.posts = state.posts.filter((p) => p.id !== msg.postId);
      if (state.posts.length !== beforeLen) {
        saveState();
        emitChange('remoteDeletePost');
      }
    } else if (msg.type === 'NEW_CHAT_MSG' && msg.inviteId && msg.message) {
      if (!state.chats[msg.inviteId]) state.chats[msg.inviteId] = [];
      if (!state.chats[msg.inviteId].some((m) => m.id === msg.message.id)) {
        state.chats[msg.inviteId].push(msg.message);
        saveState();
        emitChange('remoteChat');
        FD.events.emit('chatIncoming', { inviteId: msg.inviteId, message: msg.message });
        FD.events.emit('toast', { text: '💬 ' + msg.message.authorName + ': ' + msg.message.text.slice(0, 60), kind: 'info' });
      }
    } else if (msg.type === 'SYNC_SESSION' && msg.inviteId) {
      if (msg.session) {
        state.syncSessions[msg.inviteId] = msg.session;
        saveState();
        emitChange('remoteSyncSession');
        FD.events.emit('syncSessionUpdated', { inviteId: msg.inviteId, session: msg.session });
        FD.events.emit('toast', { text: '⏱️ ' + msg.session.startedByName + ' senkronize seans başlattı: ' + msg.session.label, kind: 'success' });
      } else {
        delete state.syncSessions[msg.inviteId];
        saveState();
        emitChange('remoteSyncSessionStop');
        FD.events.emit('syncSessionUpdated', { inviteId: msg.inviteId, session: null });
      }
    } else if (msg.type === 'ROOM_STATE' && msg.inviteId && msg.roomState) {
      state.roomStates[msg.inviteId] = normalizeRoomState(Object.assign({}, state.roomStates[msg.inviteId], msg.roomState));
      saveState();
      emitChange('remoteRoomState');
      FD.events.emit('roomStateUpdated', { inviteId: msg.inviteId, roomState: state.roomStates[msg.inviteId] });
    } else if (msg.type === 'COWORK_UPDATE' && msg.roomId && msg.room) {
      const cleanRoom = normalizeCoworkRoom(msg.room);
      if (cleanRoom) {
        const idx = state.coworkRooms.findIndex((r) => r.id === msg.roomId);
        if (idx >= 0) state.coworkRooms[idx] = cleanRoom;
        else state.coworkRooms.unshift(cleanRoom);
        saveState();
        emitChange('remoteCowork');
        FD.events.emit('coworkUpdated', { roomId: msg.roomId, room: cleanRoom });
      }
    } else if (msg.type === 'SUBCHANNEL_MSG' && msg.categoryId && msg.subchannelId && msg.message) {
      const key = msg.categoryId + ':' + msg.subchannelId;
      const cleanMsg = normalizeSubchannelMsg(Object.assign({}, msg.message, {
        channelKey: key,
        categoryId: msg.categoryId,
        subchannelId: msg.subchannelId,
      }));
      if (cleanMsg) {
        if (!state.subchannelChats[key]) state.subchannelChats[key] = [];
        if (!state.subchannelChats[key].some((x) => x.id === cleanMsg.id)) {
          state.subchannelChats[key].push(cleanMsg);
          saveState();
          emitChange('remoteSubchannelMsg');
          FD.events.emit('subchannelMsg', { categoryId: msg.categoryId, subchannelId: msg.subchannelId, message: cleanMsg });
        }
      }
    } else if (msg.type === 'USER_ONLINE' && msg.user) {
      const pub = FD.Core.toPublicProfile(msg.user);
      const idx = state.players.findIndex((p) => p.id === pub.id);
      if (idx >= 0) state.players[idx] = pub;
      else state.players.unshift(pub);
      saveState();
      emitChange('remotePlayer');
    }
  }

  function propagateCurrentUserProfile(pub) {
    // 1. Update author snapshot & party member name on user's posts
    for (let i = 0; i < state.posts.length; i++) {
      const post = state.posts[i];
      if (post.author && post.author.id === pub.id) {
        post.author = FD.Core.toPublicProfile(pub);
      }
      if (Array.isArray(post.members)) {
        for (let m = 0; m < post.members.length; m++) {
          if (post.members[m].id === pub.id) {
            post.members[m].nickname = pub.nickname;
          }
        }
      }
    }
    // 2. Update author snapshot on user's subchannel chat messages
    if (state.subchannelChats && typeof state.subchannelChats === 'object') {
      Object.keys(state.subchannelChats).forEach(function (key) {
        const arr = state.subchannelChats[key];
        if (!Array.isArray(arr)) return;
        for (let j = 0; j < arr.length; j++) {
          if (arr[j] && arr[j].author && arr[j].author.id === pub.id) {
            arr[j].author = {
              id: pub.id,
              nickname: pub.nickname,
              age: pub.age,
              playstyle: pub.playstyle,
              avatar: pub.avatar,
            };
          }
        }
      });
    }
    // 3. Update member snapshot in active Co-Work rooms
    if (Array.isArray(state.coworkRooms)) {
      for (let r = 0; r < state.coworkRooms.length; r++) {
        const room = state.coworkRooms[r];
        if (!room || !Array.isArray(room.members)) continue;
        for (let k = 0; k < room.members.length; k++) {
          if (room.members[k].id === pub.id) {
            room.members[k].nickname = pub.nickname;
            room.members[k].age = pub.age;
            room.members[k].playstyle = pub.playstyle;
            room.members[k].avatar = pub.avatar;
          }
        }
      }
    }
  }

  // --- Profile / Onboarding ---
  function login(profileInput) {
    const check = FD.Core.validateProfile(profileInput);
    if (!check.ok) return check;

    const explicitId = (profileInput && typeof profileInput.id === 'string' && profileInput.id.trim())
      ? profileInput.id.trim()
      : '';
    const existingId = explicitId || (state.currentUser ? state.currentUser.id : 'me_' + Math.random().toString(36).slice(2, 8));
    const existingCommends = state.currentUser ? state.currentUser.commendsCount : 0;
    const existingAvail = (profileInput && (profileInput.availability === 'available' || profileInput.availability === 'ingame' || profileInput.availability === 'busy'))
      ? profileInput.availability
      : (state.currentUser ? state.currentUser.availability : 'available');
    const nextAvatar = (profileInput && typeof profileInput.avatar === 'string')
      ? safeSanitizeAvatar(profileInput.avatar)
      : (state.currentUser ? safeSanitizeAvatar(state.currentUser.avatar) : '');

    state.currentUser = FD.Core.toPublicProfile({
      id: existingId,
      nickname: check.data.nickname,
      age: check.data.age,
      playstyle: check.data.playstyle,
      games: check.data.games,
      avatar: nextAvatar,
      online: true,
      availability: existingAvail,
      commendsCount: existingCommends,
    });

    propagateCurrentUserProfile(state.currentUser);

    saveState();
    broadcastSync({ type: 'USER_ONLINE', user: state.currentUser });
    emitChange('login');
    return { ok: true, user: FD.Core.toPublicProfile(state.currentUser) };
  }

  function updateProfile(patch) {
    if (!state.currentUser) return { ok: false, error: 'Profilini düzenlemek için giriş yapmalısın.' };
    const p = patch || {};
    return login({
      nickname: p.nickname !== undefined ? p.nickname : state.currentUser.nickname,
      age: p.age !== undefined ? p.age : state.currentUser.age,
      playstyle: p.playstyle !== undefined ? p.playstyle : state.currentUser.playstyle,
      games: p.games !== undefined ? p.games : state.currentUser.games,
      availability: p.availability !== undefined ? p.availability : state.currentUser.availability,
      avatar: p.avatar !== undefined ? p.avatar : state.currentUser.avatar,
    });
  }

  function logout() {
    state.currentUser = null;
    saveBackupSession(null);
    saveState();
    notifyCloud('LOGOUT', {});
    emitChange('logout');
  }

  function getCurrentUser() {
    return state.currentUser ? FD.Core.toPublicProfile(state.currentUser) : null;
  }

  function setAvailability(status) {
    if (!state.currentUser) return { ok: false, error: 'Giriş yapmalısın.' };
    if (status !== 'available' && status !== 'ingame' && status !== 'busy') {
      return { ok: false, error: 'Geçersiz müsaitlik durumu.' };
    }
    state.currentUser.availability = status;
    saveState();
    broadcastSync({ type: 'USER_ONLINE', user: state.currentUser });
    emitChange('availability');
    return { ok: true, availability: status };
  }

  function findSmartMatches(gameId) {
    const me = state.currentUser;
    const active = getActivePlayers(gameId).filter(function (p) {
      if (p.availability === 'busy') return false;
      if (hasPendingInviteTo(p.id, gameId)) return false;
      return true;
    });
    const ranked = active.map(function (p) {
      const m = FD.Core.computeMatchScore(me, p);
      return { player: p, score: m.score, compatPct: m.compatPct, reasons: m.reasons };
    });
    ranked.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return b.player.commendsCount - a.player.commendsCount;
    });
    return ranked;
  }

  function isHidden(userId) {
    return state.hiddenUserIds.indexOf(userId) !== -1;
  }

  function findPlayerById(userId) {
    if (state.currentUser && state.currentUser.id === userId) {
      return FD.Core.toPublicProfile(state.currentUser);
    }
    const found = state.players.find((p) => p.id === userId);
    return found ? FD.Core.toPublicProfile(found) : null;
  }

  // --- Active Players by Game ---
  function getActivePlayers(gameId, filters) {
    const meId = state.currentUser ? state.currentUser.id : null;
    const list = state.players
      .filter(function (p) {
        if (meId && p.id === meId) return false;
        if (isHidden(p.id)) return false;
        return p.online && p.games.indexOf(gameId) !== -1;
      })
      .map((p) => FD.Core.toPublicProfile(p));

    return FD.Core.filterPlayers(list, filters);
  }

  // --- Posts & Comments by Game ---
  function getPosts(gameId, filters) {
    const list = state.posts.filter(function (p) {
      if (p.gameId !== gameId) return false;
      if (isHidden(p.author.id)) return false;
      return true;
    });
    return FD.Core.filterPosts(list, filters);
  }

  function createPost(opts) {
    if (!state.currentUser) return { ok: false, error: 'İlan paylaşmak için önce giriş yapmalısın.' };
    const text = String((opts && opts.text) || '').trim();
    if (text.length < 5 || text.length > 260) {
      return { ok: false, error: 'İlan metni 5 ile 260 karakter arasında olmalıdır.' };
    }
    const gameId = opts.gameId || 'games';
    const slotsNeeded = Math.max(1, Math.min(4, parseInt(opts.slotsNeeded, 10) || 1));
    const role = String(opts.role || '').trim().slice(0, 24);
    const author = FD.Core.toPublicProfile(state.currentUser);

    const post = {
      id: 'post_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
      gameId,
      text,
      slotsNeeded,
      partySize: slotsNeeded + 1,
      members: [{ id: author.id, nickname: author.nickname }],
      micRequired: Boolean(opts.micRequired),
      role,
      meta: sanitizeMeta(opts.meta),
      createdAt: Date.now(),
      author,
      comments: [],
    };

    state.posts.unshift(post);
    saveState();
    broadcastSync({ type: 'NEW_POST', post });
    emitChange('newPost');
    return { ok: true, post };
  }

  function joinPartySlot(postId) {
    if (!state.currentUser) return { ok: false, error: 'Lobiye katılmak için giriş yapmalısın.' };
    const post = state.posts.find((p) => p.id === postId);
    if (!post) return { ok: false, error: 'İlan bulunamadı.' };
    if (post.members.some((m) => m.id === state.currentUser.id)) {
      return { ok: false, error: 'Bu lobide zaten yer alıyorsun.' };
    }
    if (post.members.length >= post.partySize) {
      return { ok: false, error: 'Bu parti lobisi dolu!' };
    }
    post.members.push({ id: state.currentUser.id, nickname: state.currentUser.nickname });
    saveState();
    broadcastSync({ type: 'PARTY_UPDATE', postId: post.id, members: post.members });
    emitChange('partyJoin');
    return { ok: true, post };
  }

  function leavePartySlot(postId) {
    if (!state.currentUser) return { ok: false, error: 'Giriş yapmalısın.' };
    const post = state.posts.find((p) => p.id === postId);
    if (!post) return { ok: false, error: 'İlan bulunamadı.' };
    if (post.author.id === state.currentUser.id) {
      return { ok: false, error: 'İlan sahibi lobiden ayrılamaz; ilanı silebilirsin.' };
    }
    const idx = post.members.findIndex((m) => m.id === state.currentUser.id);
    if (idx < 0) return { ok: false, error: 'Bu lobide değilsin.' };
    post.members.splice(idx, 1);
    saveState();
    broadcastSync({ type: 'PARTY_UPDATE', postId: post.id, members: post.members });
    emitChange('partyLeave');
    return { ok: true, post };
  }

  function updatePost(postId, patch) {
    if (!state.currentUser) return { ok: false, error: 'Giriş yapmalısın.' };
    const post = state.posts.find((p) => p.id === postId);
    if (!post) return { ok: false, error: 'İlan bulunamadı.' };
    if (post.author.id !== state.currentUser.id) {
      return { ok: false, error: 'Yalnızca kendi ilanını düzenleyebilirsin.' };
    }
    const text = String((patch && patch.text) || '').trim();
    if (text.length < 5 || text.length > 260) {
      return { ok: false, error: 'İlan metni 5 ile 260 karakter arasında olmalıdır.' };
    }
    post.text = text;
    if (patch && patch.slotsNeeded != null) {
      post.slotsNeeded = Math.max(1, Math.min(4, parseInt(patch.slotsNeeded, 10) || 1));
      post.partySize = Math.max(post.members.length, post.slotsNeeded + 1);
    }
    if (patch && typeof patch.role === 'string') {
      post.role = patch.role.trim().slice(0, 24);
    }
    if (patch && typeof patch.micRequired === 'boolean') {
      post.micRequired = patch.micRequired;
    }
    post.editedAt = Date.now();
    saveState();
    broadcastSync({
      type: 'UPDATE_POST',
      postId: post.id,
      patch: { text: post.text, slotsNeeded: post.slotsNeeded, micRequired: post.micRequired, editedAt: post.editedAt },
    });
    emitChange('updatePost');
    return { ok: true, post };
  }

  function deletePost(postId) {
    if (!state.currentUser) return { ok: false, error: 'Giriş yapmalısın.' };
    const idx = state.posts.findIndex((p) => p.id === postId);
    if (idx < 0) return { ok: false, error: 'İlan bulunamadı.' };
    if (state.posts[idx].author.id !== state.currentUser.id) {
      return { ok: false, error: 'Yalnızca kendi ilanını silebilirsin.' };
    }
    state.posts.splice(idx, 1);
    saveState();
    broadcastSync({ type: 'DELETE_POST', postId });
    emitChange('deletePost');
    return { ok: true, postId };
  }

  function addComment(postId, textRaw) {
    if (!state.currentUser) return { ok: false, error: 'Yorum yapmak için giriş yapmalısın.' };
    const text = String(textRaw || '').trim();
    if (text.length < 2 || text.length > 180) {
      return { ok: false, error: 'Yorum 2 ile 180 karakter arasında olmalıdır.' };
    }
    const post = state.posts.find((p) => p.id === postId);
    if (!post) return { ok: false, error: 'İlan bulunamadı.' };

    const comment = {
      id: 'cmt_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
      authorId: state.currentUser.id,
      authorName: state.currentUser.nickname,
      authorStyle: state.currentUser.playstyle,
      text,
      createdAt: Date.now(),
    };
    post.comments.push(comment);
    saveState();
    notifyCloud('NEW_COMMENT', { postId: post.id, comment });
    emitChange('newComment');
    return { ok: true, comment };
  }

  // --- Play-Together Invites (Birlikte Oyna İsteği) ---
  function sendInvite(opts) {
    if (!state.currentUser) return { ok: false, error: 'İstek göndermek için giriş yapmalısın.' };
    const target = findPlayerById(opts.toUserId);
    if (!target) return { ok: false, error: 'Hedef oyuncu bulunamadı.' };
    if (target.id === state.currentUser.id) return { ok: false, error: 'Kendine istek gönderemezsin.' };

    const gameId = opts.gameId || 'games';
    const note = String(opts.note || '').trim().slice(0, 140);

    // Declined invite cooldown guard (prevents spam re-invites!)
    const cdKey = target.id + ':' + gameId;
    if (state.declinedCooldowns[cdKey] && state.declinedCooldowns[cdKey] > Date.now()) {
      return { ok: false, error: target.nickname + ' yakın zamanda isteğini reddetti; kısa bir süre sonra tekrar deneyebilirsin.' };
    }

    // Duplicate active invite guard
    const dup = state.invites.find(function (inv) {
      return (
        inv.fromUser.id === state.currentUser.id &&
        inv.toUser.id === target.id &&
        inv.gameId === gameId &&
        inv.status === 'pending'
      );
    });
    if (dup) {
      return { ok: false, error: target.nickname + ' için bu oyunda zaten bekleyen bir isteğin var.' };
    }

    const invite = {
      id: 'inv_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
      fromUser: FD.Core.toPublicProfile(state.currentUser),
      toUser: target,
      gameId,
      note: note || 'Birlikte senkronize seans yapalım mı?',
      status: 'pending',
      createdAt: Date.now(),
    };

    state.invites.unshift(invite);
    saveState();
    broadcastSync({ type: 'NEW_INVITE', invite });
    emitChange('sendInvite');

    // Realistic simulated response from seeded active players (unless skipped in unit tests)
    if (!opts.skipAutoReply && target.id.indexOf('p') === 0) {
      setTimeout(function () {
        const cur = state.invites.find((x) => x.id === invite.id);
        if (!cur || cur.status !== 'pending') return;
        const accepted = Math.random() < 0.78;
        cur.status = accepted ? 'accepted' : 'declined';
        if (!accepted) {
          state.declinedCooldowns[target.id + ':' + gameId] = Date.now() + DECLINE_COOLDOWN_MS;
        }
        saveState();
        emitChange('inviteAutoReply');
        if (accepted) {
          FD.events.emit('matchAccepted', { invite: cur });
        }
        FD.events.emit('toast', {
          text: accepted
            ? '🎉 ' + target.nickname + ' eşleşme isteğini KABUL ETTİ! Sohbet ve senkron sayaç açıldı.'
            : target.nickname + ' şu an başka bir seansta olduğu için isteği reddetti.',
          kind: accepted ? 'success' : 'warn',
        });
      }, 2600);
    }

    return { ok: true, invite };
  }

  function respondInvite(inviteId, decision) {
    const inv = state.invites.find((i) => i.id === inviteId);
    if (!inv) return { ok: false, error: 'İstek bulunamadı.' };
    if (decision !== 'accepted' && decision !== 'declined' && decision !== 'cancelled') {
      return { ok: false, error: 'Geçersiz istek yanıtı.' };
    }
    inv.status = decision;
    if (decision === 'declined') {
      state.declinedCooldowns[inv.toUser.id + ':' + inv.gameId] = Date.now() + DECLINE_COOLDOWN_MS;
    }
    saveState();
    notifyCloud('RESPOND_INVITE', { invite: inv });
    if (decision === 'accepted') {
      FD.events.emit('matchAccepted', { invite: inv });
    }
    emitChange('respondInvite');
    return { ok: true, invite: inv };
  }

  // --- Matched Duo Mini Chat & Live Sync Session Timer ---
  function getChatMessages(inviteId) {
    return (state.chats[inviteId] || []).slice();
  }

  function getSyncSession(inviteId) {
    return state.syncSessions[inviteId] || null;
  }

  function startSyncSession(inviteId, presetId) {
    if (!state.currentUser) return { ok: false, error: 'Seans başlatmak için giriş yapmalısın.' };
    const inv = state.invites.find((i) => i.id === inviteId);
    if (!inv) return { ok: false, error: 'Eşleşme bulunamadı.' };
    if (inv.status !== 'accepted') {
      return { ok: false, error: 'Senkronize seans yalnızca kabul edilmiş eşleşmelerde başlatılabilir.' };
    }
    const preset = FD.Catalog.getSyncPreset(presetId);
    const countdownSec = preset.countdownSec || 3;
    const now = Date.now();
    const session = {
      inviteId,
      presetId: preset.id,
      label: preset.label,
      desc: preset.desc,
      startedById: state.currentUser.id,
      startedByName: state.currentUser.nickname,
      countdownSec,
      durationSec: preset.durationSec || 0,
      breakSec: preset.breakSec || 0,
      discussSec: preset.discussSec || 0,
      workSec: preset.workSec || 0,
      restSec: preset.restSec || 0,
      startAt: now + countdownSec * 1000,
      createdAt: now,
      status: 'running',
    };
    state.syncSessions[inviteId] = session;
    saveState();
    broadcastSync({ type: 'SYNC_SESSION', inviteId, session });
    emitChange('startSyncSession');
    FD.events.emit('syncSessionUpdated', { inviteId, session });
    return { ok: true, session };
  }

  function stopSyncSession(inviteId) {
    if (!state.currentUser) return { ok: false, error: 'Giriş yapmalısın.' };
    if (!state.syncSessions[inviteId]) return { ok: false, error: 'Aktif senkronize seans yok.' };
    delete state.syncSessions[inviteId];
    saveState();
    broadcastSync({ type: 'SYNC_SESSION', inviteId, session: null });
    emitChange('stopSyncSession');
    FD.events.emit('syncSessionUpdated', { inviteId, session: null });
    return { ok: true };
  }

  function sendChatMessage(inviteId, textRaw, opts) {
    if (!state.currentUser) return { ok: false, error: 'Mesaj göndermek için giriş yapmalısın.' };
    const inv = state.invites.find((i) => i.id === inviteId);
    if (!inv) return { ok: false, error: 'Eşleşme bulunamadı.' };
    if (inv.status !== 'accepted') {
      return { ok: false, error: 'Sohbet yalnızca kabul edilen eşleşmelerde açılır.' };
    }
    const text = String(textRaw || '').trim();
    if (text.length < 1 || text.length > 260) {
      return { ok: false, error: 'Mesaj 1 ile 260 karakter arasında olmalıdır.' };
    }

    const lobbyCode = opts && opts.lobbyCode ? String(opts.lobbyCode).trim().slice(0, 64) : '';
    const kind = opts && opts.kind ? String(opts.kind).slice(0, 20) : 'text';
    const meta = sanitizeMeta(opts && opts.meta);
    const message = {
      id: 'msg_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
      authorId: state.currentUser.id,
      authorName: state.currentUser.nickname,
      text,
      lobbyCode,
      kind,
      meta,
      createdAt: Date.now(),
    };
    if (!state.chats[inviteId]) state.chats[inviteId] = [];
    state.chats[inviteId].push(message);
    saveState();
    broadcastSync({ type: 'NEW_CHAT_MSG', inviteId, message });
    emitChange('newChatMsg');

    // Simulated natural reply from seeded active player (1st message or occasional reply)
    const peer = inv.fromUser.id === state.currentUser.id ? inv.toUser : inv.fromUser;
    const skipReply = opts && opts.skipAutoReply;
    if (!skipReply && peer && peer.id.indexOf('p') === 0 && state.chats[inviteId].length <= 3) {
      setTimeout(function () {
        if (!state.chats[inviteId]) return;
        const replyText = AI_CHAT_REPLIES[state.chats[inviteId].length % AI_CHAT_REPLIES.length];
        const replyMsg = {
          id: 'msg_ai_' + Date.now().toString(36),
          authorId: peer.id,
          authorName: peer.nickname,
          text: replyText,
          createdAt: Date.now(),
        };
        state.chats[inviteId].push(replyMsg);
        saveState();
        emitChange('aiChatReply');
        FD.events.emit('chatIncoming', { inviteId, message: replyMsg });
      }, 1100);
    }

    return { ok: true, message };
  }

  // --- Sprint 5: Activity-Specific Match Room State (2-Tab Synced) & Personal Reading Streak ---
  function ensureAcceptedMatch(inviteId) {
    if (!state.currentUser) return { ok: false, error: 'Giriş yapmalısın.' };
    const inv = state.invites.find((i) => i.id === inviteId);
    if (!inv || inv.status !== 'accepted') {
      return { ok: false, error: 'Bu araç yalnızca kabul edilmiş eşleşmelerde kullanılabilir.' };
    }
    if (!state.roomStates[inviteId]) state.roomStates[inviteId] = normalizeRoomState(null);
    return { ok: true, inv, room: state.roomStates[inviteId] };
  }

  function commitRoomState(inviteId, reason) {
    const room = normalizeRoomState(state.roomStates[inviteId]);
    state.roomStates[inviteId] = room;
    saveState();
    broadcastSync({ type: 'ROOM_STATE', inviteId, roomState: room });
    emitChange(reason || 'roomState');
    FD.events.emit('roomStateUpdated', { inviteId, roomState: room });
    return room;
  }

  function getRoomState(inviteId) {
    return normalizeRoomState(state.roomStates[inviteId]);
  }

  function setSessionGoal(inviteId, textRaw, outcomeRaw) {
    const chk = ensureAcceptedMatch(inviteId);
    if (!chk.ok) return chk;
    const text = String(textRaw || '').trim().slice(0, 140);
    if (text.length < 2) return { ok: false, error: 'Kısa bir seans hedefi yazmalısın.' };
    const outcome = String(outcomeRaw || '').trim().slice(0, 140);
    const me = state.currentUser;
    const existing = chk.room.goals.find((g) => g.userId === me.id);
    if (existing) {
      existing.text = text;
      if (outcome) existing.outcome = outcome;
      existing.updatedAt = Date.now();
    } else {
      chk.room.goals.push({
        userId: me.id,
        nickname: me.nickname,
        text,
        outcome,
        done: false,
        updatedAt: Date.now(),
      });
    }
    const room = commitRoomState(inviteId, 'sessionGoal');
    return { ok: true, room };
  }

  function toggleSessionGoal(inviteId, done, outcomeRaw) {
    const chk = ensureAcceptedMatch(inviteId);
    if (!chk.ok) return chk;
    const me = state.currentUser;
    const existing = chk.room.goals.find((g) => g.userId === me.id);
    if (!existing) return { ok: false, error: 'Önce seans hedefini belirlemelisin.' };
    existing.done = Boolean(done);
    if (typeof outcomeRaw === 'string' && outcomeRaw.trim()) {
      existing.outcome = outcomeRaw.trim().slice(0, 140);
    }
    existing.updatedAt = Date.now();
    const room = commitRoomState(inviteId, 'toggleGoal');
    return { ok: true, room };
  }

  function submitRating(inviteId, scoreRaw) {
    const chk = ensureAcceptedMatch(inviteId);
    if (!chk.ok) return chk;
    const score = parseInt(scoreRaw, 10);
    if (!Number.isFinite(score) || score < 1 || score > 10) {
      return { ok: false, error: 'Puan 1 ile 10 arasında olmalıdır.' };
    }
    const me = state.currentUser;
    const existing = chk.room.ratings.find((r) => r.userId === me.id);
    if (existing) {
      existing.score = score;
      existing.updatedAt = Date.now();
    } else {
      chk.room.ratings.push({ userId: me.id, nickname: me.nickname, score, updatedAt: Date.now() });
    }
    const room = commitRoomState(inviteId, 'movieRating');
    return { ok: true, room };
  }

  function setMatchHalf(inviteId, halfRaw) {
    const chk = ensureAcceptedMatch(inviteId);
    if (!chk.ok) return chk;
    const allowed = ['Maç Önü', '1. Yarı', 'Devre Arası', '2. Yarı', 'Maç Sonu'];
    const half = allowed.indexOf(halfRaw) !== -1 ? halfRaw : '1. Yarı';
    chk.room.matchHalf = half;
    const room = commitRoomState(inviteId, 'matchHalf');
    return { ok: true, room };
  }

  function submitScorePrediction(inviteId, predRaw) {
    const chk = ensureAcceptedMatch(inviteId);
    if (!chk.ok) return chk;
    const prediction = String(predRaw || '').trim().slice(0, 24);
    if (prediction.length < 2) return { ok: false, error: 'Geçerli bir skor tahmini yaz (örn: 2 - 1).' };
    const me = state.currentUser;
    const existing = chk.room.predictions.find((p) => p.userId === me.id);
    if (existing) {
      existing.prediction = prediction;
    } else {
      chk.room.predictions.push({ userId: me.id, nickname: me.nickname, prediction, createdAt: Date.now() });
    }
    const room = commitRoomState(inviteId, 'scorePrediction');
    return { ok: true, room };
  }

  function addQueueTrack(inviteId, titleRaw) {
    const chk = ensureAcceptedMatch(inviteId);
    if (!chk.ok) return chk;
    const title = String(titleRaw || '').trim().slice(0, 80);
    if (title.length < 2) return { ok: false, error: 'Parça veya podcast bölümü adı yaz.' };
    const track = {
      id: 'trk_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
      title,
      addedBy: state.currentUser.nickname,
      reactions: { '🔥': 0, '👍': 0, '⏭️': 0 },
    };
    chk.room.queue.push(track);
    if (chk.room.queue.length > 12) chk.room.queue.shift();
    const room = commitRoomState(inviteId, 'queueAdd');
    return { ok: true, track, room };
  }

  function reactQueueTrack(inviteId, trackId, emoji) {
    const chk = ensureAcceptedMatch(inviteId);
    if (!chk.ok) return chk;
    if (emoji !== '🔥' && emoji !== '👍' && emoji !== '⏭️') {
      return { ok: false, error: 'Geçersiz tepki.' };
    }
    const tr = chk.room.queue.find((t) => t.id === trackId);
    if (!tr) return { ok: false, error: 'Parça bulunamadı.' };
    if (!tr.reactions) tr.reactions = { '🔥': 0, '👍': 0, '⏭️': 0 };
    tr.reactions[emoji] = (tr.reactions[emoji] || 0) + 1;
    const room = commitRoomState(inviteId, 'queueReact');
    return { ok: true, track: tr, room };
  }

  function getReadingStreak() {
    return Object.assign({}, state.readingStreak);
  }

  function incrementReadingStreak(pagesRead) {
    const pages = Math.max(0, Math.min(500, parseInt(pagesRead, 10) || 0));
    state.readingStreak.sprints = (state.readingStreak.sprints || 0) + 1;
    state.readingStreak.pages = (state.readingStreak.pages || 0) + pages;
    state.readingStreak.lastAt = Date.now();
    saveState();
    emitChange('readingStreak');
    return Object.assign({ ok: true }, state.readingStreak);
  }

  // --- Sprint 6: Full-Screen Co-Work Room (Model A + B — Study, Books & Wellness/Create ONLY) ---
  function commitCoworkRoom(room, reason) {
    saveState();
    broadcastSync({ type: 'COWORK_UPDATE', roomId: room.id, room });
    emitChange(reason || 'coworkUpdate');
    FD.events.emit('coworkUpdated', { roomId: room.id, room });
    return room;
  }

  function makeCoworkMember(user, presence) {
    const pub = FD.Core.toPublicProfile(user);
    return {
      id: pub.id,
      nickname: pub.nickname,
      age: pub.age,
      playstyle: pub.playstyle,
      presence: presence || 'focusing',
    };
  }

  function getCoworkTables(categoryId) {
    if (!FD.Core.isCoworkCategory(categoryId)) return [];
    return state.coworkRooms.filter((r) => r.categoryId === categoryId && !r.isPrivate);
  }

  function getCoworkRoom(roomId) {
    const r = state.coworkRooms.find((x) => x.id === roomId);
    return r || null;
  }

  function createCoworkTable(opts) {
    if (!state.currentUser) return { ok: false, error: 'Masa açmak için giriş yapmalısın.' };
    const catId = opts && opts.categoryId;
    if (!FD.Core.isCoworkCategory(catId)) {
      return { ok: false, error: 'Çalışma masaları yalnızca Ders, Kitap ve Spor/Üretim kategorilerinde açılabilir.' };
    }
    const title = String((opts && opts.title) || '').trim().slice(0, 64);
    if (title.length < 3) return { ok: false, error: 'Masa adı en az 3 karakter olmalıdır.' };
    const capacity = Math.max(2, Math.min(6, parseInt(opts.capacity, 10) || 4));
    const presetId = (opts && opts.presetId) || (catId === 'books' ? 'read45' : 'pomo50');

    const room = normalizeCoworkRoom({
      id: 'cw_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
      categoryId: catId,
      title,
      capacity,
      presetId,
      isPrivate: false,
      members: [makeCoworkMember(state.currentUser, 'focusing')],
      tasks: [],
      notes: 'Hedeflerini görev listesine ekle, sayaçla birlikte odaklanalım!',
      chat: [],
      timer: null,
      createdAt: Date.now(),
    });
    state.coworkRooms.unshift(room);
    commitCoworkRoom(room, 'coworkCreate');
    return { ok: true, room };
  }

  function joinCoworkTable(roomId) {
    if (!state.currentUser) return { ok: false, error: 'Masaya oturmak için giriş yapmalısın.' };
    const room = state.coworkRooms.find((r) => r.id === roomId);
    if (!room) return { ok: false, error: 'Çalışma masası bulunamadı.' };
    if (!FD.Core.isCoworkCategory(room.categoryId)) {
      return { ok: false, error: 'Bu kategori Çalışma Odasını desteklemiyor.' };
    }
    const already = room.members.some((m) => m.id === state.currentUser.id);
    if (!already) {
      if (room.members.length >= room.capacity) {
        return { ok: false, error: 'Bu çalışma masası şu an dolu!' };
      }
      room.members.push(makeCoworkMember(state.currentUser, 'focusing'));
      commitCoworkRoom(room, 'coworkJoin');
    }
    return { ok: true, room };
  }

  function leaveCoworkTable(roomId) {
    if (!state.currentUser) return { ok: false, error: 'Giriş yapmalısın.' };
    const room = state.coworkRooms.find((r) => r.id === roomId);
    if (!room) return { ok: false, error: 'Çalışma masası bulunamadı.' };
    const before = room.members.length;
    room.members = room.members.filter((m) => m.id !== state.currentUser.id);
    if (room.members.length !== before) {
      commitCoworkRoom(room, 'coworkLeave');
    }
    return { ok: true, room };
  }

  function openMatchCoworkRoom(inviteId) {
    if (!state.currentUser) return { ok: false, error: 'Giriş yapmalısın.' };
    const inv = state.invites.find((i) => i.id === inviteId);
    if (!inv || inv.status !== 'accepted') {
      return { ok: false, error: 'Çalışma odası yalnızca kabul edilmiş eşleşmelerde açılır.' };
    }
    if (!FD.Core.isCoworkCategory(inv.gameId)) {
      return { ok: false, error: 'Çalışma Odası yalnızca Ders, Kitap ve Spor/Üretim eşleşmelerinde açılır.' };
    }
    const roomId = 'cw_match_' + inv.id;
    let room = state.coworkRooms.find((r) => r.id === roomId);
    if (!room) {
      const peer = inv.fromUser.id === state.currentUser.id ? inv.toUser : inv.fromUser;
      const g = FD.Catalog.getGame(inv.gameId);
      room = normalizeCoworkRoom({
        id: roomId,
        categoryId: inv.gameId,
        title: peer.nickname + ' ile 1v1 ' + g.short + ' Odası',
        capacity: 2,
        presetId: g.defaultSync || 'pomo50',
        isPrivate: true,
        inviteId: inv.id,
        members: [makeCoworkMember(state.currentUser, 'focusing'), makeCoworkMember(peer, 'focusing')],
        tasks: [],
        notes: '1v1 özel çalışma odası — hedeflerimizi listeye ekleyip sayacı başlatalım.',
        chat: [],
        timer: null,
        createdAt: Date.now(),
      });
      state.coworkRooms.unshift(room);
      commitCoworkRoom(room, 'coworkMatchOpen');
    }
    return { ok: true, room };
  }

  function addCoworkTask(roomId, textRaw) {
    if (!state.currentUser) return { ok: false, error: 'Giriş yapmalısın.' };
    const room = state.coworkRooms.find((r) => r.id === roomId);
    if (!room) return { ok: false, error: 'Çalışma odası bulunamadı.' };
    const text = String(textRaw || '').trim().slice(0, 120);
    if (text.length < 2) return { ok: false, error: 'Görev en az 2 karakter olmalıdır.' };
    const myTasks = room.tasks.filter((t) => t.userId === state.currentUser.id);
    if (myTasks.length >= 6) return { ok: false, error: 'En fazla 6 seans hedefi ekleyebilirsin.' };

    const task = {
      id: 'cwt_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
      userId: state.currentUser.id,
      nickname: state.currentUser.nickname,
      text,
      done: false,
      createdAt: Date.now(),
    };
    room.tasks.push(task);
    commitCoworkRoom(room, 'coworkTaskAdd');
    return { ok: true, task, room };
  }

  function toggleCoworkTask(roomId, taskId) {
    if (!state.currentUser) return { ok: false, error: 'Giriş yapmalısın.' };
    const room = state.coworkRooms.find((r) => r.id === roomId);
    if (!room) return { ok: false, error: 'Çalışma odası bulunamadı.' };
    const task = room.tasks.find((t) => t.id === taskId);
    if (!task) return { ok: false, error: 'Görev bulunamadı.' };
    if (task.userId !== state.currentUser.id) {
      return { ok: false, error: 'Yalnızca kendi görevini işaretleyebilirsin.' };
    }
    task.done = !task.done;
    commitCoworkRoom(room, 'coworkTaskToggle');
    return { ok: true, task, room };
  }

  function deleteCoworkTask(roomId, taskId) {
    if (!state.currentUser) return { ok: false, error: 'Giriş yapmalısın.' };
    const room = state.coworkRooms.find((r) => r.id === roomId);
    if (!room) return { ok: false, error: 'Çalışma odası bulunamadı.' };
    const idx = room.tasks.findIndex((t) => t.id === taskId);
    if (idx < 0) return { ok: false, error: 'Görev bulunamadı.' };
    if (room.tasks[idx].userId !== state.currentUser.id) {
      return { ok: false, error: 'Yalnızca kendi görevini silebilirsin.' };
    }
    room.tasks.splice(idx, 1);
    commitCoworkRoom(room, 'coworkTaskDel');
    return { ok: true, room };
  }

  function setCoworkPresence(roomId, presence) {
    if (!state.currentUser) return { ok: false, error: 'Giriş yapmalısın.' };
    if (presence !== 'focusing' && presence !== 'writing' && presence !== 'break' && presence !== 'question') {
      return { ok: false, error: 'Geçersiz varlık durumu.' };
    }
    const room = state.coworkRooms.find((r) => r.id === roomId);
    if (!room) return { ok: false, error: 'Çalışma odası bulunamadı.' };
    const mem = room.members.find((m) => m.id === state.currentUser.id);
    if (!mem) return { ok: false, error: 'Önce bu masaya katılmalısın.' };
    mem.presence = presence;
    commitCoworkRoom(room, 'coworkPresence');
    return { ok: true, presence, room };
  }

  function updateCoworkNotes(roomId, notesRaw) {
    if (!state.currentUser) return { ok: false, error: 'Giriş yapmalısın.' };
    const room = state.coworkRooms.find((r) => r.id === roomId);
    if (!room) return { ok: false, error: 'Çalışma odası bulunamadı.' };
    room.notes = String(notesRaw == null ? '' : notesRaw).slice(0, 1500);
    commitCoworkRoom(room, 'coworkNotes');
    return { ok: true, notes: room.notes, room };
  }

  function sendCoworkChat(roomId, textRaw) {
    if (!state.currentUser) return { ok: false, error: 'Giriş yapmalısın.' };
    const room = state.coworkRooms.find((r) => r.id === roomId);
    if (!room) return { ok: false, error: 'Çalışma odası bulunamadı.' };
    const text = String(textRaw || '').trim().slice(0, 260);
    if (!text) return { ok: false, error: 'Boş mesaj gönderilemez.' };
    const msg = {
      id: 'cwm_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
      authorId: state.currentUser.id,
      authorName: state.currentUser.nickname,
      text,
      createdAt: Date.now(),
    };
    room.chat.push(msg);
    if (room.chat.length > 80) room.chat.shift();
    commitCoworkRoom(room, 'coworkChat');
    return { ok: true, message: msg, room };
  }

  function startCoworkTimer(roomId, presetId) {
    if (!state.currentUser) return { ok: false, error: 'Giriş yapmalısın.' };
    const room = state.coworkRooms.find((r) => r.id === roomId);
    if (!room) return { ok: false, error: 'Çalışma odası bulunamadı.' };
    const preset = FD.Catalog.getSyncPreset(presetId || room.presetId);
    const now = Date.now();
    const timer = {
      presetId: preset.id,
      label: preset.label,
      startedById: state.currentUser.id,
      startedByName: state.currentUser.nickname,
      countdownSec: 3,
      durationSec: preset.durationSec || 0,
      breakSec: preset.breakSec || 0,
      discussSec: preset.discussSec || 0,
      workSec: preset.workSec || 0,
      restSec: preset.restSec || 0,
      startAt: now + 3000,
      createdAt: now,
    };
    room.timer = timer;
    commitCoworkRoom(room, 'coworkTimerStart');
    return { ok: true, timer, room };
  }

  function stopCoworkTimer(roomId) {
    if (!state.currentUser) return { ok: false, error: 'Giriş yapmalısın.' };
    const room = state.coworkRooms.find((r) => r.id === roomId);
    if (!room) return { ok: false, error: 'Çalışma odası bulunamadı.' };
    room.timer = null;
    commitCoworkRoom(room, 'coworkTimerStop');
    return { ok: true, room };
  }

  function getCoworkSummary(roomId) {
    const room = state.coworkRooms.find((r) => r.id === roomId);
    if (!room) return null;
    const meId = state.currentUser ? state.currentUser.id : null;
    const myTasks = room.tasks.filter((t) => meId && t.userId === meId);
    const myDone = myTasks.filter((t) => t.done).length;
    const totalDone = room.tasks.filter((t) => t.done).length;
    return {
      roomId: room.id,
      roomTitle: room.title,
      categoryId: room.categoryId,
      memberCount: room.members.length,
      myDone,
      myTotal: myTasks.length,
      totalDone,
      totalTasks: room.tasks.length,
      timerLabel: room.timer ? room.timer.label : FD.Catalog.getSyncPreset(room.presetId).label,
    };
  }

  function getInvites() {
    const meId = state.currentUser ? state.currentUser.id : null;
    const outgoing = state.invites.filter((i) => meId && i.fromUser.id === meId);
    const incoming = state.invites.filter((i) => meId && i.toUser.id === meId);
    const matched = state.invites.filter((i) => i.status === 'accepted');
    return { outgoing, incoming, matched, all: state.invites.slice() };
  }

  function hasPendingInviteTo(targetUserId, gameId) {
    if (!state.currentUser) return false;
    return state.invites.some(
      (i) => i.fromUser.id === state.currentUser.id && i.toUser.id === targetUserId && i.gameId === gameId && i.status === 'pending'
    );
  }

  // --- Commend User (Kullanıcıyı Takdir Et) ---
  function commendUser(targetUserId, badgeId) {
    if (!state.currentUser) return { ok: false, error: 'Takdir etmek için giriş yapmalısın.' };
    if (targetUserId === state.currentUser.id) return { ok: false, error: 'Kendini takdir edemezsin.' };
    if (state.commendedIds.indexOf(targetUserId) !== -1) {
      return { ok: false, error: 'Bu oyuncuyu zaten takdir ettin.' };
    }
    const target = state.players.find((p) => p.id === targetUserId);
    if (!target) return { ok: false, error: 'Oyuncu bulunamadı.' };

    target.commendsCount = (target.commendsCount || 0) + 1;
    state.commendedIds.push(targetUserId);
    state.commendHistory.unshift({
      targetUserId,
      targetName: target.nickname,
      badgeId: badgeId || 'teamwork',
      createdAt: Date.now(),
    });

    // Sync updated commend count onto author snapshots in posts
    for (let i = 0; i < state.posts.length; i++) {
      if (state.posts[i].author.id === targetUserId) {
        state.posts[i].author.commendsCount = target.commendsCount;
      }
    }

    saveState();
    notifyCloud('COMMEND', { targetUserId, badgeId: badgeId || 'teamwork' });
    emitChange('commend');
    return { ok: true, targetUserId, badgeId: badgeId || 'teamwork', commendsCount: target.commendsCount };
  }

  function hasCommended(targetUserId) {
    return state.commendedIds.indexOf(targetUserId) !== -1;
  }

  // --- Report User (Kullanıcıyı Şikayet Et + İsteğe Bağlı Gizle) ---
  function reportUser(opts) {
    if (!state.currentUser) return { ok: false, error: 'Şikayet için giriş yapmalısın.' };
    const targetId = opts && opts.targetUserId;
    if (!targetId || targetId === state.currentUser.id) {
      return { ok: false, error: 'Geçersiz şikayet hedefi.' };
    }
    const target = findPlayerById(targetId);
    const reason = (opts && opts.reason) || 'toxic';
    const details = String((opts && opts.details) || '').trim().slice(0, 220);
    const hideUser = Boolean(opts && opts.hideUser);

    const report = {
      id: 'rep_' + Date.now().toString(36),
      targetUserId: targetId,
      targetName: target ? target.nickname : 'Oyuncu',
      reason,
      details,
      hideUser,
      createdAt: Date.now(),
    };

    state.reports.unshift(report);
    if (hideUser && state.hiddenUserIds.indexOf(targetId) === -1) {
      state.hiddenUserIds.push(targetId);
    }

    saveState();
    notifyCloud('REPORT', { targetUserId: targetId, reason, details, hideUser });
    emitChange('report');
    return { ok: true, report };
  }

  function getReports() {
    return state.reports.slice();
  }

  function getCommendHistory() {
    return state.commendHistory.slice();
  }

  function getHiddenUsers() {
    return state.hiddenUserIds.map(function (uid) {
      const p = state.players.find((x) => x.id === uid);
      return p ? FD.Core.toPublicProfile(p) : { id: uid, nickname: 'Gizli Oyuncu', age: 0, playstyle: 'casual', commendsCount: 0 };
    });
  }

  function unhideUser(targetUserId) {
    const idx = state.hiddenUserIds.indexOf(targetUserId);
    if (idx < 0) return { ok: false, error: 'Kullanıcı gizli listede değil.' };
    state.hiddenUserIds.splice(idx, 1);
    saveState();
    notifyCloud('UNHIDE', { targetUserId });
    emitChange('unhide');
    return { ok: true, targetUserId };
  }

  // --- Sprint 8: Sub-Channel Group Chat (Sol Menü Alt Kanallar Yazışma Bölümü) ---
  function getSubchannelMessages(categoryId, subchannelId) {
    const key = String(categoryId || '') + ':' + String(subchannelId || '');
    const list = (state.subchannelChats && state.subchannelChats[key]) || [];
    return list
      .filter((m) => m && m.author && state.hiddenUserIds.indexOf(m.author.id) === -1)
      .map(function (m) {
        return Object.assign({}, m, {
          author: {
            id: String(m.author.id || ''),
            nickname: String(m.author.nickname || 'Kullanıcı'),
            age: Number(m.author.age) || 18,
            playstyle: m.author.playstyle === 'competitive' ? 'competitive' : 'casual',
            avatar: safeSanitizeAvatar(m.author.avatar),
          },
        });
      });
  }

  function getSubchannelMessageCount(categoryId, subchannelId) {
    return getSubchannelMessages(categoryId, subchannelId).length;
  }

  function sendSubchannelMessage(categoryId, subchannelId, rawText) {
    if (!state.currentUser) return { ok: false, error: 'Mesaj göndermek için giriş yapmalısın.' };
    const sub = FD.Catalog.getSubchannel(categoryId, subchannelId);
    if (!sub) return { ok: false, error: 'Geçersiz alt kanal.' };

    const text = String(rawText || '').trim().slice(0, 400);
    if (!text) return { ok: false, error: 'Boş mesaj gönderilemez.' };

    const key = categoryId + ':' + subchannelId;
    if (!state.subchannelChats) state.subchannelChats = {};
    if (!Array.isArray(state.subchannelChats[key])) state.subchannelChats[key] = [];

    const pub = FD.Core.toPublicProfile(state.currentUser);
    const message = {
      id: 'subm_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      channelKey: key,
      categoryId,
      subchannelId,
      author: {
        id: pub.id,
        nickname: pub.nickname,
        age: pub.age,
        playstyle: pub.playstyle,
        avatar: pub.avatar,
      },
      text,
      createdAt: Date.now(),
    };

    state.subchannelChats[key].push(message);
    saveState();
    emitChange('subchannelMsg');
    broadcastSync({ type: 'SUBCHANNEL_MSG', categoryId, subchannelId, message });
    return { ok: true, message };
  }

  function getGameCounts(gameId) {
    return {
      players: getActivePlayers(gameId).length,
      posts: getPosts(gameId).length,
    };
  }

  function reloadFromStorage() {
    state = loadState();
    emitChange('reload');
  }

  function resetAll() {
    state = createInitialState();
    saveBackupSession(null);
    saveState();
    emitChange('reset');
  }

  function hydrateCloudState(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return;

    if (snapshot.currentUser) {
      state.currentUser = FD.Core.toPublicProfile(snapshot.currentUser);
      propagateCurrentUserProfile(state.currentUser);
    }

    if (Array.isArray(snapshot.players) && snapshot.players.length) {
      const byId = {};
      state.players.forEach(function (p) { if (p && p.id) byId[p.id] = p; });
      snapshot.players.forEach(function (raw) {
        const pub = FD.Core.toPublicProfile(raw);
        if (pub && pub.id) byId[pub.id] = pub;
      });
      // Keep cloud users at the top, followed by seed players
      const cloudIds = new Set(snapshot.players.map((p) => p && p.id).filter(Boolean));
      const merged = [];
      snapshot.players.forEach(function (raw) {
        const pub = FD.Core.toPublicProfile(raw);
        if (pub && pub.id && (!state.currentUser || pub.id !== state.currentUser.id)) {
          merged.push(pub);
        }
      });
      state.players.forEach(function (p) {
        if (p && p.id && !cloudIds.has(p.id) && (!state.currentUser || p.id !== state.currentUser.id)) {
          merged.push(p);
        }
      });
      state.players = merged;
    }

    if (Array.isArray(snapshot.posts)) {
      const cloudPosts = snapshot.posts.map(normalizePost).filter(Boolean);
      const cloudPostIds = new Set(cloudPosts.map((p) => p.id));
      const seedPosts = state.posts.filter((p) => p && p.id && p.id.indexOf('post_') === 0 && !cloudPostIds.has(p.id));
      state.posts = cloudPosts.concat(seedPosts).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }

    if (snapshot.subchannelChats && typeof snapshot.subchannelChats === 'object') {
      Object.keys(snapshot.subchannelChats).forEach(function (key) {
        const cloudArr = (snapshot.subchannelChats[key] || []).map(normalizeSubchannelMsg).filter(Boolean);
        const existing = Array.isArray(state.subchannelChats[key]) ? state.subchannelChats[key] : [];
        const byId = {};
        existing.forEach(function (m) { if (m && m.id && m.id.indexOf('sc_') === 0) byId[m.id] = m; });
        cloudArr.forEach(function (m) { byId[m.id] = m; });
        state.subchannelChats[key] = Object.values(byId).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      });
    }

    if (Array.isArray(snapshot.invites)) {
      const byId = {};
      state.invites.forEach(function (inv) { if (inv && inv.id) byId[inv.id] = inv; });
      snapshot.invites.forEach(function (inv) { if (inv && inv.id) byId[inv.id] = inv; });
      state.invites = Object.values(byId).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }

    if (snapshot.chats && typeof snapshot.chats === 'object') {
      Object.keys(snapshot.chats).forEach(function (iid) {
        const cloudMsgs = Array.isArray(snapshot.chats[iid]) ? snapshot.chats[iid] : [];
        const cur = Array.isArray(state.chats[iid]) ? state.chats[iid] : [];
        const byId = {};
        cur.forEach((m) => { if (m && m.id) byId[m.id] = m; });
        cloudMsgs.forEach((m) => { if (m && m.id) byId[m.id] = m; });
        state.chats[iid] = Object.values(byId).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      });
    }

    if (Array.isArray(snapshot.coworkRooms) && snapshot.coworkRooms.length) {
      const cloudRooms = snapshot.coworkRooms.map(normalizeCoworkRoom).filter(Boolean);
      const cloudRoomIds = new Set(cloudRooms.map((r) => r.id));
      const seedRooms = state.coworkRooms.filter((r) => r && r.id && r.id.indexOf('cw_') === 0 && !cloudRoomIds.has(r.id));
      state.coworkRooms = cloudRooms.concat(seedRooms);
    }

    if (Array.isArray(snapshot.hiddenUserIds)) {
      snapshot.hiddenUserIds.forEach(function (uid) {
        if (uid && state.hiddenUserIds.indexOf(uid) === -1) state.hiddenUserIds.push(uid);
      });
    }

    saveState();
    emitChange('cloudHydrate');
  }

  function registerCloudAdapter(adapter) {
    cloudAdapter = adapter;
    if (adapter && typeof adapter.onMessage === 'function') {
      adapter.onMessage(handleSyncMessage);
    }
  }

  initSync();

  FD.Service = {
    STORAGE_KEY,
    clientId,
    login,
    updateProfile,
    logout,
    getCurrentUser,
    setAvailability,
    findSmartMatches,
    getActivePlayers,
    getPosts,
    createPost,
    updatePost,
    deletePost,
    joinPartySlot,
    leavePartySlot,
    addComment,
    sendInvite,
    respondInvite,
    getInvites,
    hasPendingInviteTo,
    getChatMessages,
    sendChatMessage,
    getSyncSession,
    startSyncSession,
    stopSyncSession,
    getRoomState,
    setSessionGoal,
    toggleSessionGoal,
    submitRating,
    setMatchHalf,
    submitScorePrediction,
    addQueueTrack,
    reactQueueTrack,
    getReadingStreak,
    incrementReadingStreak,
    getCoworkTables,
    getCoworkRoom,
    createCoworkTable,
    joinCoworkTable,
    leaveCoworkTable,
    openMatchCoworkRoom,
    addCoworkTask,
    toggleCoworkTask,
    deleteCoworkTask,
    setCoworkPresence,
    updateCoworkNotes,
    sendCoworkChat,
    startCoworkTimer,
    stopCoworkTimer,
    getCoworkSummary,
    commendUser,
    hasCommended,
    getCommendHistory,
    reportUser,
    getReports,
    getHiddenUsers,
    unhideUser,
    getGameCounts,
    getSubchannelMessages,
    getSubchannelMessageCount,
    sendSubchannelMessage,
    reloadFromStorage,
    resetAll,
    hydrateCloudState,
    registerCloudAdapter,
    _handleSyncMessage: handleSyncMessage,
  };
})(window);
