/**
 * Hobbydash — Supabase Cloud Adapter (Auth, Postgres, Realtime & Storage) (Emre)
 * Connects Hobbydash to the live Supabase project in eu-central-1 (Frankfurt).
 * Uses ONLY the safe publishable key (never service_role).
 * Gracefully stays inactive in offline/unit-test mode (__FINDUO_TEST_MODE__).
 */
(function (global) {
  'use strict';

  const FD = (global.FinDuo = global.FinDuo || {});
  const SUPABASE_URL = 'https://yneblpnkolbzvgirzimx.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_6-ilgUp4lvq9ntpuoumUCA_2QCcLzUv';
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  let client = null;
  let realtimeChannel = null;
  let broadcastChannel = null;
  let onRemoteSync = null;
  let hydrateTimer = null;
  let isConnected = false;
  let authUser = null;

  function isUuid(v) {
    return typeof v === 'string' && UUID_RE.test(v.trim());
  }

  function isAvailable() {
    return Boolean(!global.__FINDUO_TEST_MODE__ && global.supabase && typeof global.supabase.createClient === 'function');
  }

  function getStatus() {
    return {
      configured: Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY),
      available: isAvailable(),
      connected: isConnected,
      hasSession: Boolean(authUser),
      isAnonymous: Boolean(authUser && authUser.is_anonymous),
      email: (authUser && authUser.email) || '',
      userId: (authUser && authUser.id) || '',
    };
  }

  function emitCloudStatus() {
    if (FD.events) FD.events.emit('cloudStatus', getStatus());
  }

  function dataUrlToBlob(dataUrl) {
    const parts = String(dataUrl).split(',');
    const mimeMatch = (parts[0] || '').match(/data:([^;]+);base64/i);
    const mime = mimeMatch ? mimeMatch[1] : 'image/webp';
    const bin = global.atob(parts[1] || '');
    const len = bin.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
    return { blob: new Blob([bytes], { type: mime }), mime };
  }

  async function uploadAvatarIfNeeded(userId, avatar) {
    if (!client || !isUuid(userId)) return avatar || '';
    if (!avatar || avatar.indexOf('data:image/') !== 0) return avatar || '';
    try {
      const parsed = dataUrlToBlob(avatar);
      const ext = parsed.mime.indexOf('png') !== -1 ? 'png'
        : parsed.mime.indexOf('jpeg') !== -1 || parsed.mime.indexOf('jpg') !== -1 ? 'jpg'
        : parsed.mime.indexOf('gif') !== -1 ? 'gif' : 'webp';
      const path = userId + '/avatar.' + ext;
      const up = await client.storage.from('avatars').upload(path, parsed.blob, {
        upsert: true,
        contentType: parsed.mime,
        cacheControl: '3600',
      });
      if (up.error) return avatar;
      const pub = client.storage.from('avatars').getPublicUrl(path);
      if (pub && pub.data && pub.data.publicUrl) {
        return pub.data.publicUrl + '?t=' + Date.now();
      }
      return avatar;
    } catch (_) {
      return avatar;
    }
  }

  function rowToProfile(row) {
    if (!row) return null;
    return FD.Core.toPublicProfile({
      id: row.id,
      nickname: row.nickname,
      age: row.age,
      playstyle: row.playstyle,
      games: Array.isArray(row.games) ? row.games : ['games'],
      avatar: row.avatar_url || '',
      online: row.is_online !== false,
      availability: row.availability || 'available',
      commendsCount: row.commends_count || 0,
    });
  }

  async function upsertProfile(user) {
    if (!client || !authUser || !isUuid(authUser.id) || !user) return null;
    const avatarUrl = await uploadAvatarIfNeeded(authUser.id, user.avatar || '');
    const payload = {
      id: authUser.id,
      nickname: String(user.nickname || 'Kullanıcı').trim().slice(0, 24),
      age: Math.max(13, Math.min(99, parseInt(user.age, 10) || 18)),
      playstyle: user.playstyle === 'competitive' ? 'competitive' : 'casual',
      games: Array.isArray(user.games) && user.games.length ? user.games : ['games'],
      availability: (user.availability === 'ingame' || user.availability === 'busy') ? user.availability : 'available',
      avatar_url: avatarUrl,
      is_online: true,
      last_seen_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const res = await client.from('profiles').upsert(payload, { onConflict: 'id' }).select().single();
    if (!res.error && res.data) {
      return rowToProfile(res.data);
    }
    return null;
  }

  async function hydrateAll() {
    if (!client) return;
    try {
      const uid = authUser && isUuid(authUser.id) ? authUser.id : null;
      const [profRes, postRes, memRes, cmtRes, subRes, cwRes] = await Promise.all([
        client.from('profiles').select('*').order('last_seen_at', { ascending: false }).limit(80),
        client.from('posts').select('*').order('created_at', { ascending: false }).limit(60),
        client.from('post_members').select('*').limit(250),
        client.from('post_comments').select('*').order('created_at', { ascending: true }).limit(250),
        client.from('subchannel_messages').select('*').order('created_at', { ascending: true }).limit(300),
        client.from('cowork_rooms').select('*').order('created_at', { ascending: false }).limit(30),
      ]);

      const profilesMap = {};
      const players = [];
      (profRes.data || []).forEach(function (r) {
        const p = rowToProfile(r);
        if (p) {
          profilesMap[p.id] = p;
          players.push(p);
        }
      });

      const membersByPost = {};
      (memRes.data || []).forEach(function (m) {
        if (!membersByPost[m.post_id]) membersByPost[m.post_id] = [];
        const prof = profilesMap[m.user_id];
        membersByPost[m.post_id].push({ id: m.user_id, nickname: prof ? prof.nickname : 'Üye' });
      });

      const commentsByPost = {};
      (cmtRes.data || []).forEach(function (c) {
        if (!commentsByPost[c.post_id]) commentsByPost[c.post_id] = [];
        const prof = profilesMap[c.author_id];
        commentsByPost[c.post_id].push({
          id: c.id,
          authorId: c.author_id,
          authorName: prof ? prof.nickname : 'Üye',
          authorStyle: prof ? prof.playstyle : 'casual',
          text: c.text,
          createdAt: Date.parse(c.created_at) || Date.now(),
        });
      });

      const posts = (postRes.data || []).map(function (r) {
        const author = profilesMap[r.author_id] || { id: r.author_id, nickname: 'Üye', age: 20, playstyle: 'casual', avatar: '', games: [r.game_id], online: true, availability: 'available', commendsCount: 0 };
        const mems = membersByPost[r.id] && membersByPost[r.id].length ? membersByPost[r.id] : [{ id: author.id, nickname: author.nickname }];
        return {
          id: r.id,
          gameId: r.game_id,
          text: r.text,
          slotsNeeded: r.slots_needed || 1,
          partySize: r.party_size || (r.slots_needed || 1) + 1,
          members: mems,
          role: r.role || '',
          meta: r.meta || {},
          micRequired: Boolean(r.mic_required),
          createdAt: Date.parse(r.created_at) || Date.now(),
          editedAt: r.edited_at ? Date.parse(r.edited_at) : undefined,
          author,
          comments: commentsByPost[r.id] || [],
        };
      });

      const subchannelChats = {};
      (subRes.data || []).forEach(function (m) {
        const key = m.channel_key || (m.category_id + ':' + m.subchannel_id);
        if (!subchannelChats[key]) subchannelChats[key] = [];
        const author = profilesMap[m.author_id] || { id: m.author_id, nickname: 'Üye', age: 20, playstyle: 'casual', avatar: '' };
        subchannelChats[key].push({
          id: m.id,
          channelKey: key,
          categoryId: m.category_id,
          subchannelId: m.subchannel_id,
          author: { id: author.id, nickname: author.nickname, age: author.age, playstyle: author.playstyle, avatar: author.avatar || '' },
          text: m.text,
          createdAt: Date.parse(m.created_at) || Date.now(),
        });
      });

      const coworkRooms = (cwRes.data || []).map(function (r) {
        return {
          id: r.id,
          categoryId: r.category_id,
          title: r.title,
          capacity: r.capacity || 4,
          presetId: r.preset_id || 'pomo50',
          isPrivate: Boolean(r.is_private),
          inviteId: r.invite_id || null,
          members: Array.isArray(r.members) ? r.members : [],
          tasks: Array.isArray(r.tasks) ? r.tasks : [],
          notes: r.notes || '',
          chat: Array.isArray(r.chat) ? r.chat : [],
          timer: r.timer || null,
          createdAt: Date.parse(r.created_at) || Date.now(),
        };
      });

      let invites = [];
      const chats = {};
      const hiddenUserIds = [];

      if (uid) {
        const [invRes, chatRes, repRes] = await Promise.all([
          client.from('invites').select('*').order('created_at', { ascending: false }).limit(60),
          client.from('chat_messages').select('*').order('created_at', { ascending: true }).limit(300),
          client.from('reports').select('target_user_id, hide_user').eq('reporter_id', uid),
        ]);
        invites = (invRes.data || []).map(function (i) {
          const fromUser = profilesMap[i.from_user_id] || { id: i.from_user_id, nickname: 'Üye', age: 20, playstyle: 'casual', games: [i.game_id], avatar: '' };
          const toUser = profilesMap[i.to_user_id] || { id: i.to_user_id, nickname: 'Üye', age: 20, playstyle: 'casual', games: [i.game_id], avatar: '' };
          return {
            id: i.id,
            fromUser,
            toUser,
            gameId: i.game_id,
            note: i.note || '',
            status: i.status || 'pending',
            createdAt: Date.parse(i.created_at) || Date.now(),
          };
        });
        (chatRes.data || []).forEach(function (c) {
          if (!chats[c.invite_id]) chats[c.invite_id] = [];
          const prof = profilesMap[c.author_id];
          chats[c.invite_id].push({
            id: c.id,
            authorId: c.author_id,
            authorName: prof ? prof.nickname : 'Üye',
            text: c.text,
            lobbyCode: c.lobby_code || '',
            kind: c.kind || 'text',
            meta: c.meta || {},
            createdAt: Date.parse(c.created_at) || Date.now(),
          });
        });
        (repRes.data || []).forEach(function (r) {
          if (r.hide_user && r.target_user_id) hiddenUserIds.push(r.target_user_id);
        });
      }

      isConnected = true;
      emitCloudStatus();

      FD.Service.hydrateCloudState({
        currentUser: uid && profilesMap[uid] ? profilesMap[uid] : undefined,
        players,
        posts,
        subchannelChats,
        invites,
        chats,
        coworkRooms,
        hiddenUserIds,
      });
    } catch (_) {}
  }

  function scheduleHydrate() {
    if (hydrateTimer) clearTimeout(hydrateTimer);
    hydrateTimer = setTimeout(function () {
      hydrateTimer = null;
      hydrateAll();
    }, 260);
  }

  function startRealtime() {
    if (!client) return;
    if (realtimeChannel) {
      try { client.removeChannel(realtimeChannel); } catch (_) {}
    }
    realtimeChannel = client
      .channel('hobbydash-db-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, scheduleHydrate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, scheduleHydrate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'post_members' }, scheduleHydrate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'post_comments' }, scheduleHydrate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'subchannel_messages' }, scheduleHydrate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'invites' }, scheduleHydrate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_messages' }, scheduleHydrate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cowork_rooms' }, scheduleHydrate)
      .subscribe();

    if (broadcastChannel) {
      try { client.removeChannel(broadcastChannel); } catch (_) {}
    }
    broadcastChannel = client
      .channel('hobbydash-ephemeral-v1', { config: { broadcast: { self: false } } })
      .on('broadcast', { event: 'sync' }, function (ev) {
        if (ev && ev.payload && typeof onRemoteSync === 'function') {
          onRemoteSync(ev.payload);
        }
      })
      .subscribe();
  }

  // Write-through handler called whenever local FD.Service performs a mutation
  async function handleLocalAction(msg) {
    if (!client || !msg || !msg.type) return;

    // Broadcast ephemeral timers & room states directly across devices
    if ((msg.type === 'SYNC_SESSION' || msg.type === 'ROOM_STATE') && broadcastChannel) {
      try { broadcastChannel.send({ type: 'broadcast', event: 'sync', payload: msg }); } catch (_) {}
      return;
    }

    if (msg.type === 'LOGOUT') {
      try {
        await client.auth.signOut();
        authUser = null;
        emitCloudStatus();
      } catch (_) {}
      return;
    }

    const uid = authUser && isUuid(authUser.id) ? authUser.id : null;
    if (!uid) return;

    try {
      if (msg.type === 'USER_ONLINE' && msg.user) {
        const updated = await upsertProfile(msg.user);
        if (updated && updated.avatar && updated.avatar !== msg.user.avatar) {
          FD.Service.hydrateCloudState({ currentUser: updated });
        }
      } else if (msg.type === 'NEW_POST' && msg.post) {
        const p = msg.post;
        await client.from('posts').insert({
          id: p.id,
          author_id: uid,
          game_id: p.gameId,
          text: p.text,
          slots_needed: p.slotsNeeded || 1,
          party_size: p.partySize || 2,
          role: p.role || '',
          meta: p.meta || {},
          mic_required: Boolean(p.micRequired),
        });
        await client.from('post_members').upsert({ post_id: p.id, user_id: uid }, { onConflict: 'post_id,user_id' });
      } else if (msg.type === 'UPDATE_POST' && msg.postId && msg.patch) {
        await client.from('posts').update({
          text: msg.patch.text,
          slots_needed: msg.patch.slotsNeeded,
          mic_required: msg.patch.micRequired,
          edited_at: new Date().toISOString(),
        }).eq('id', msg.postId).eq('author_id', uid);
      } else if (msg.type === 'DELETE_POST' && msg.postId) {
        await client.from('posts').delete().eq('id', msg.postId).eq('author_id', uid);
      } else if (msg.type === 'PARTY_UPDATE' && msg.postId && Array.isArray(msg.members)) {
        const isIn = msg.members.some((m) => m.id === uid);
        if (isIn) {
          await client.from('post_members').upsert({ post_id: msg.postId, user_id: uid }, { onConflict: 'post_id,user_id' });
        } else {
          await client.from('post_members').delete().eq('post_id', msg.postId).eq('user_id', uid);
        }
      } else if (msg.type === 'NEW_COMMENT' && msg.postId && msg.comment) {
        if (msg.postId.indexOf('post_') !== 0) {
          await client.from('post_comments').insert({
            id: msg.comment.id,
            post_id: msg.postId,
            author_id: uid,
            text: msg.comment.text,
          });
        }
      } else if (msg.type === 'SUBCHANNEL_MSG' && msg.message) {
        const m = msg.message;
        await client.from('subchannel_messages').insert({
          id: m.id,
          category_id: msg.categoryId,
          subchannel_id: msg.subchannelId,
          channel_key: m.channelKey || (msg.categoryId + ':' + msg.subchannelId),
          author_id: uid,
          text: m.text,
        });
      } else if (msg.type === 'NEW_INVITE' && msg.invite) {
        const inv = msg.invite;
        if (isUuid(inv.toUser && inv.toUser.id)) {
          await client.from('invites').insert({
            id: inv.id,
            from_user_id: uid,
            to_user_id: inv.toUser.id,
            game_id: inv.gameId,
            note: inv.note || '',
            status: inv.status || 'pending',
          });
        }
      } else if (msg.type === 'RESPOND_INVITE' && msg.invite) {
        if (isUuid(msg.invite.fromUser && msg.invite.fromUser.id) && isUuid(msg.invite.toUser && msg.invite.toUser.id)) {
          await client.from('invites').update({
            status: msg.invite.status,
            updated_at: new Date().toISOString(),
          }).eq('id', msg.invite.id);
        }
      } else if (msg.type === 'NEW_CHAT_MSG' && msg.inviteId && msg.message) {
        const m = msg.message;
        await client.from('chat_messages').insert({
          id: m.id,
          invite_id: msg.inviteId,
          author_id: uid,
          text: m.text,
          lobby_code: m.lobbyCode || '',
          kind: m.kind || 'text',
          meta: m.meta || {},
        });
      } else if (msg.type === 'COMMEND' && isUuid(msg.targetUserId)) {
        await client.from('commends').insert({
          from_user_id: uid,
          target_user_id: msg.targetUserId,
          badge_id: msg.badgeId || 'teamwork',
        });
      } else if (msg.type === 'REPORT' && isUuid(msg.targetUserId)) {
        await client.from('reports').insert({
          reporter_id: uid,
          target_user_id: msg.targetUserId,
          reason: msg.reason || 'toxic',
          details: msg.details || '',
          hide_user: Boolean(msg.hideUser),
        });
      } else if (msg.type === 'UNHIDE' && isUuid(msg.targetUserId)) {
        await client.from('reports').update({ hide_user: false }).eq('reporter_id', uid).eq('target_user_id', msg.targetUserId);
      } else if (msg.type === 'COWORK_UPDATE' && msg.room) {
        const r = msg.room;
        if (r.id && r.id.indexOf('cw_') !== 0) {
          await client.from('cowork_rooms').upsert({
            id: r.id,
            category_id: r.categoryId,
            title: r.title,
            capacity: r.capacity || 4,
            preset_id: r.presetId || 'pomo50',
            is_private: Boolean(r.isPrivate),
            invite_id: r.inviteId || null,
            created_by: uid,
            members: r.members || [],
            tasks: r.tasks || [],
            notes: r.notes || '',
            chat: r.chat || [],
            timer: r.timer || null,
            updated_at: new Date().toISOString(),
          }, { onConflict: 'id' });
        }
      }
    } catch (_) {}
  }

  // --- Auth Flows (Quick Anonymous + Email/Password Sign-Up & Sign-In) ---
  async function signInQuick(profileInput) {
    const check = FD.Core.validateProfile(profileInput);
    if (!check.ok) return check;

    if (!client) {
      return FD.Service.login(profileInput);
    }

    try {
      let currentSession = null;
      const sessRes = await client.auth.getSession();
      if (sessRes && sessRes.data && sessRes.data.session && sessRes.data.session.user) {
        currentSession = sessRes.data.session;
      } else {
        const anonRes = await client.auth.signInAnonymously();
        if (anonRes.error) {
          // Graceful fallback if Anonymous Sign-Ins not yet toggled on in Dashboard
          const localRes = FD.Service.login(profileInput);
          return Object.assign({}, localRes, {
            cloudFallback: true,
            cloudHint: 'Hızlı giriş yerel olarak açıldı (Supabase panelinde Anonymous Sign-Ins açılınca buluta otomatik senkronlanır).',
          });
        }
        currentSession = anonRes.data.session;
      }

      if (currentSession && currentSession.user) {
        authUser = currentSession.user;
        emitCloudStatus();
        const savedProf = await upsertProfile(Object.assign({}, check.data, { availability: 'available', avatar: '' }));
        const loginRes = FD.Service.login(Object.assign({}, check.data, {
          id: authUser.id,
          avatar: savedProf ? savedProf.avatar : '',
        }));
        startRealtime();
        hydrateAll();
        return Object.assign({}, loginRes, { cloudSynced: true });
      }
    } catch (_) {}

    return FD.Service.login(profileInput);
  }

  async function signUpEmail(opts) {
    const email = String((opts && opts.email) || '').trim().toLowerCase();
    const password = String((opts && opts.password) || '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: 'Geçerli bir e-posta adresi girmelisin.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Şifre en az 6 karakter olmalıdır.' };
    }
    const check = FD.Core.validateProfile(opts);
    if (!check.ok) return check;
    if (!client) {
      return { ok: false, error: 'Bulut bağlantısı şu an çevrimdışı; internet bağlantını kontrol et.' };
    }

    try {
      const res = await client.auth.signUp({ email, password });
      if (res.error) {
        const msg = /already registered/i.test(res.error.message)
          ? 'Bu e-posta zaten kayıtlı. Giriş Yap sekmesini kullanabilirsin.'
          : ('Kayıt hatası: ' + res.error.message);
        return { ok: false, error: msg };
      }
      if (res.data && res.data.session && res.data.user) {
        authUser = res.data.user;
        emitCloudStatus();
        const savedProf = await upsertProfile(Object.assign({}, check.data, { availability: 'available', avatar: '' }));
        const loginRes = FD.Service.login(Object.assign({}, check.data, {
          id: authUser.id,
          avatar: savedProf ? savedProf.avatar : '',
        }));
        startRealtime();
        hydrateAll();
        return Object.assign({}, loginRes, { cloudSynced: true });
      }
      return {
        ok: true,
        needsEmailConfirm: true,
        message: 'Kayıt oluşturuldu! E-posta kutundaki doğrulama bağlantısına tıkladıktan sonra Giriş Yapabilirsin.',
      };
    } catch (err) {
      return { ok: false, error: 'Kayıt sırasında bağlantı hatası oluştu.' };
    }
  }

  async function signInEmail(opts) {
    const email = String((opts && opts.email) || '').trim().toLowerCase();
    const password = String((opts && opts.password) || '');
    if (!email || !password) {
      return { ok: false, error: 'E-posta ve şifre alanlarını doldurmalısın.' };
    }
    if (!client) {
      return { ok: false, error: 'Bulut bağlantısı şu an çevrimdışı; internet bağlantını kontrol et.' };
    }

    try {
      const res = await client.auth.signInWithPassword({ email, password });
      if (res.error) {
        return { ok: false, error: 'E-posta veya şifre hatalı (veya e-posta henüz doğrulanmadı).' };
      }
      if (res.data && res.data.user) {
        authUser = res.data.user;
        emitCloudStatus();
        const profRes = await client.from('profiles').select('*').eq('id', authUser.id).maybeSingle();
        let prof = profRes.data ? rowToProfile(profRes.data) : null;
        if (!prof) {
          const fallbackNick = email.split('@')[0].replace(/[^A-Za-z0-9_]/g, '').slice(0, 16) || 'HobbyUye';
          prof = await upsertProfile({ nickname: fallbackNick, age: 22, playstyle: 'casual', games: ['games'], availability: 'available', avatar: '' });
        }
        const loginRes = FD.Service.login({
          id: authUser.id,
          nickname: prof ? prof.nickname : 'HobbyUye',
          age: prof ? prof.age : 22,
          playstyle: prof ? prof.playstyle : 'casual',
          games: (prof && prof.games && prof.games.length) ? prof.games : ['games'],
          availability: prof ? prof.availability : 'available',
          avatar: prof ? prof.avatar : '',
        });
        startRealtime();
        hydrateAll();
        return Object.assign({}, loginRes, { cloudSynced: true });
      }
    } catch (_) {
      return { ok: false, error: 'Giriş sırasında bağlantı hatası oluştu.' };
    }
    return { ok: false, error: 'Giriş tamamlanamadı.' };
  }

  async function initCloud() {
    if (!isAvailable()) {
      emitCloudStatus();
      return;
    }
    try {
      client = global.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      });

      FD.Service.registerCloudAdapter({
        send: handleLocalAction,
        onMessage: function (cb) { onRemoteSync = cb; },
      });

      const sessRes = await client.auth.getSession();
      if (sessRes && sessRes.data && sessRes.data.session && sessRes.data.session.user) {
        authUser = sessRes.data.session.user;
        emitCloudStatus();
        const profRes = await client.from('profiles').select('*').eq('id', authUser.id).maybeSingle();
        if (profRes && profRes.data) {
          const prof = rowToProfile(profRes.data);
          if (prof) {
            FD.Service.hydrateCloudState({ currentUser: prof });
          }
        }
      }

      startRealtime();
      await hydrateAll();
    } catch (_) {
      emitCloudStatus();
    }
  }

  FD.Cloud = {
    SUPABASE_URL,
    isAvailable,
    getStatus,
    signInQuick,
    signUpEmail,
    signInEmail,
    hydrateAll,
    initCloud,
  };

  if (!global.__FINDUO_TEST_MODE__) {
    if (global.document && global.document.readyState === 'loading') {
      global.addEventListener('DOMContentLoaded', initCloud);
    } else {
      setTimeout(initCloud, 0);
    }
  }
})(window);
