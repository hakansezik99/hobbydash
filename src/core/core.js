/**
 * FINDuo — Core Validation, Strict Privacy Projection, XSS Escape & Event Bus (Kerem)
 */
(function (global) {
  'use strict';

  const FD = (global.FinDuo = global.FinDuo || {});
  global.Hobbydash = FD;

  // Event Bus for Emre (services) & Defne (UI)
  const listeners = {};
  FD.events = {
    on(evt, fn) {
      if (!listeners[evt]) listeners[evt] = [];
      listeners[evt].push(fn);
      return function off() {
        const arr = listeners[evt];
        if (!arr) return;
        const idx = arr.indexOf(fn);
        if (idx >= 0) arr.splice(idx, 1);
      };
    },
    emit(evt, payload) {
      const arr = listeners[evt];
      if (!arr) return;
      for (let i = 0; i < arr.length; i++) {
        arr[i](payload);
      }
    },
  };

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Escapes ALL HTML first (zero XSS), then converts ||spoiler|| into click-to-reveal spans.
   */
  function renderRichChatText(value) {
    const safe = escapeHtml(value);
    return safe.replace(/\|\|([^|\n]{1,220})\|\|/g, function (_, inner) {
      return '<span class="spoiler-mask" data-spoiler title="Spoilerı görmek için tıkla">' + inner + '</span>';
    });
  }

  /**
   * Pure deterministic clock state for synchronized timers:
   * - watch321: 3-2-1 countdown -> elapsed watch clock
   * - read45: 45m silent sprint -> automatic 10m book discussion phase -> done
   * - pomo25 / pomo50: focus phase -> automatic 5m/10m break phase -> done
   * - hiit4020: repeating 40s work / 20s rest rounds
   */
  function computeSyncClockState(session, nowMs) {
    if (!session) return null;
    const now = Number.isFinite(nowMs) ? nowMs : Date.now();
    const diffMs = session.startAt - now;
    if (diffMs > 0) {
      return {
        phase: 'countdown',
        countdownSec: Math.ceil(diffMs / 1000),
        remainingSec: 0,
        elapsedSec: 0,
        round: 0,
      };
    }

    const elapsedSec = Math.max(0, Math.floor((now - session.startAt) / 1000));
    if (session.presetId === 'hiit4020') {
      const workSec = session.workSec || 40;
      const restSec = session.restSec || 20;
      const cycle = workSec + restSec;
      const round = Math.floor(elapsedSec / cycle) + 1;
      const inCycle = elapsedSec % cycle;
      if (inCycle < workSec) {
        return { phase: 'work', round, remainingSec: workSec - inCycle, elapsedSec };
      }
      return { phase: 'rest', round, remainingSec: cycle - inCycle, elapsedSec };
    }

    if (session.presetId === 'read45') {
      const dur = session.durationSec || 2700;
      const discuss = session.discussSec || 600;
      if (elapsedSec < dur) {
        return { phase: 'silent', round: 1, remainingSec: dur - elapsedSec, elapsedSec };
      }
      if (elapsedSec < dur + discuss) {
        return { phase: 'discuss', round: 1, remainingSec: dur + discuss - elapsedSec, elapsedSec };
      }
      return { phase: 'done', round: 1, remainingSec: 0, elapsedSec };
    }

    if (session.breakSec > 0 || session.presetId === 'pomo25' || session.presetId === 'pomo50') {
      const dur = session.durationSec || (session.presetId === 'pomo50' ? 3000 : 1500);
      const brk = session.breakSec || (session.presetId === 'pomo50' ? 600 : 300);
      if (elapsedSec < dur) {
        return { phase: 'focus', round: 1, remainingSec: dur - elapsedSec, elapsedSec };
      }
      if (elapsedSec < dur + brk) {
        return { phase: 'break', round: 1, remainingSec: dur + brk - elapsedSec, elapsedSec };
      }
      return { phase: 'done', round: 1, remainingSec: 0, elapsedSec };
    }

    return { phase: 'elapsed', round: 1, remainingSec: 0, elapsedSec };
  }

  function formatPlaystyle(style) {
    if (style === 'competitive') {
      return { id: 'competitive', label: 'Odaklı / Ciddi', icon: '🎯', cls: 'style-comp' };
    }
    return { id: 'casual', label: 'Rahat / Sohbetli', icon: '☕', cls: 'style-casual' };
  }

  const COWORK_CATEGORIES = ['study', 'books', 'wellness_create'];

  function isCoworkCategory(catId) {
    return COWORK_CATEGORIES.indexOf(catId) !== -1;
  }

  function formatPresence(code) {
    if (code === 'writing')  return { id: 'writing',  label: 'Yazıyor / Üretiyor', icon: '✍️', cls: 'pres-write' };
    if (code === 'break')    return { id: 'break',    label: 'Kısa Mola',          icon: '☕', cls: 'pres-break' };
    if (code === 'question') return { id: 'question', label: 'Soru Var',           icon: '🙋', cls: 'pres-q' };
    return { id: 'focusing', label: 'Odaklanıyor', icon: '🟢', cls: 'pres-focus' };
  }

  function formatAvailability(avail) {
    if (avail === 'ingame') return { id: 'ingame', label: 'Seansta', cls: 'avail-ingame' };
    if (avail === 'busy') return { id: 'busy', label: 'Meşgul', cls: 'avail-busy' };
    return { id: 'available', label: 'Müsait', cls: 'avail-open' };
  }

  function formatRelativeTime(ts) {
    const diffSec = Math.max(0, Math.floor((Date.now() - (ts || Date.now())) / 1000));
    if (diffSec < 45) return 'Az önce';
    const min = Math.floor(diffSec / 60);
    if (min < 60) return min + ' dk önce';
    const hr = Math.floor(min / 60);
    if (hr < 24) return hr + ' sa önce';
    return Math.floor(hr / 24) + ' gün önce';
  }

  function validateProfile(input) {
    const raw = input || {};
    const nickname = String(raw.nickname || '').trim();
    if (nickname.length < 2 || nickname.length > 20) {
      return { ok: false, error: 'Nickname 2 ile 20 karakter arasında olmalıdır.' };
    }

    const age = parseInt(raw.age, 10);
    if (!Number.isFinite(age) || age < 13 || age > 99) {
      return { ok: false, error: 'Yaş 13 ile 99 arasında geçerli bir sayı olmalıdır.' };
    }

    const playstyle = raw.playstyle === 'competitive' || raw.playstyle === 'casual' ? raw.playstyle : null;
    if (!playstyle) {
      return { ok: false, error: 'Lütfen Odaklı / Ciddi veya Rahat / Sohbetli temposunu seç.' };
    }

    const games = Array.isArray(raw.games)
      ? Array.from(new Set(raw.games.filter((g) => typeof g === 'string' && g.trim())))
      : [];
    if (games.length === 0) {
      return { ok: false, error: 'En az 1 aktivite kategorisi seçmelisin.' };
    }

    return {
      ok: true,
      data: {
        nickname,
        age,
        playstyle,
        games,
      },
    };
  }

  /**
   * Safe Avatar Validator (XSS & storage protection):
   * Accepts ONLY:
   *  1) base64 raster images (png/jpeg/webp/gif) up to 140KB, OR
   *  2) Hobbydash Supabase Storage public avatar HTTPS URLs.
   * Rejects SVG (script injection risk), javascript:, and arbitrary external URLs.
   */
  const SUPABASE_AVATAR_URL_RE = /^https:\/\/yneblpnkolbzvgirzimx\.supabase\.co\/storage\/v1\/object\/public\/avatars\/[A-Za-z0-9/_-]+\.(png|jpe?g|webp|gif)(\?t=\d{1,16})?$/i;

  function sanitizeAvatarUrl(raw) {
    if (typeof raw !== 'string') return '';
    const s = raw.trim();
    if (!s || s.length > 140000) return '';
    if (SUPABASE_AVATAR_URL_RE.test(s)) return s;
    if (!/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(s)) return '';
    return s;
  }

  /**
   * Computes a clamped square source crop rectangle for interactive avatar zoom (1x..3x) & pan.
   */
  function computeAvatarCropRect(imgW, imgH, zoom, offsetX, offsetY) {
    const w = Math.max(1, Number(imgW) || 1);
    const h = Math.max(1, Number(imgH) || 1);
    const z = Math.max(1, Math.min(3, Number(zoom) || 1));
    const side = Math.min(w, h) / z;
    const maxOx = Math.max(0, (w - side) / 2);
    const maxOy = Math.max(0, (h - side) / 2);
    const ox = Math.max(-maxOx, Math.min(maxOx, Number(offsetX) || 0));
    const oy = Math.max(-maxOy, Math.min(maxOy, Number(offsetY) || 0));
    const sx = Math.max(0, Math.min(w - side, (w - side) / 2 - ox));
    const sy = Math.max(0, Math.min(h - side, (h - side) / 2 - oy));
    return { sx, sy, sw: side, sh: side, maxOffsetX: maxOx, maxOffsetY: maxOy, zoom: z };
  }

  /**
   * Strict Privacy Projection (PRD 3.1):
   * Other users ONLY see nickname, age, playstyle (+ avatar, platform online status & commend count).
   * Strips any private/extra fields defensively.
   */
  function toPublicProfile(user) {
    if (!user) return null;
    const avail = (user.availability === 'ingame' || user.availability === 'busy') ? user.availability : 'available';
    return {
      id: String(user.id || ''),
      nickname: String(user.nickname || 'Oyuncu'),
      age: Number(user.age) || 18,
      playstyle: user.playstyle === 'competitive' ? 'competitive' : 'casual',
      games: Array.isArray(user.games) ? user.games.slice() : [],
      avatar: sanitizeAvatarUrl(user.avatar),
      online: user.online !== false,
      availability: avail,
      commendsCount: Math.max(0, Number(user.commendsCount) || 0),
    };
  }

  function computeMatchScore(me, candidate) {
    let score = 35;
    const reasons = [];
    if (me && candidate.playstyle === me.playstyle) {
      score += 42;
      reasons.push('Aynı Tempo');
    } else {
      score += 10;
    }

    const ageDiff = me ? Math.abs((me.age || 22) - (candidate.age || 22)) : 4;
    const agePts = Math.max(0, 22 - ageDiff * 2);
    score += agePts;
    if (ageDiff <= 3) reasons.push('Yakın Yaş');

    if (candidate.availability === 'available') {
      score += 14;
      reasons.push('Şu An Müsait');
    } else if (candidate.availability === 'ingame') {
      score -= 8;
    }

    const trustPts = Math.min(12, Math.floor((candidate.commendsCount || 0) / 2));
    score += trustPts;
    if ((candidate.commendsCount || 0) >= 12) reasons.push('Yüksek Takdir');

    const compatPct = Math.max(52, Math.min(99, Math.round((score / 125) * 100)));
    return { score, compatPct, reasons };
  }

  function filterPlayers(players, opts) {
    const f = opts || {};
    const q = String(f.query || '').trim().toLowerCase();
    const style = f.playstyle || 'all';
    const minAge = Number.isFinite(f.minAge) ? f.minAge : 13;
    const maxAge = Number.isFinite(f.maxAge) ? f.maxAge : 99;

    return players.filter(function (p) {
      if (style !== 'all' && p.playstyle !== style) return false;
      if (p.age < minAge || p.age > maxAge) return false;
      if (q && p.nickname.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  }

  function filterPosts(posts, opts) {
    const f = opts || {};
    const q = String(f.query || '').trim().toLowerCase();
    const style = f.playstyle || 'all';
    const role = f.role || 'all';
    const subMode = f.subMode || 'all';
    const metaKey = f.metaKey || '';
    const metaVal = f.metaVal || 'all';
    const minAge = Number.isFinite(f.minAge) ? f.minAge : 13;
    const maxAge = Number.isFinite(f.maxAge) ? f.maxAge : 99;

    return posts.filter(function (post) {
      if (style !== 'all' && post.author.playstyle !== style) return false;
      if (role !== 'all' && post.role !== role) return false;
      if (subMode !== 'all' && (!post.meta || post.meta.subMode !== subMode)) return false;
      if (metaKey && metaVal !== 'all' && (!post.meta || post.meta[metaKey] !== metaVal)) return false;
      if (post.author.age < minAge || post.author.age > maxAge) return false;
      if (q) {
        const metaStr = post.meta ? Object.keys(post.meta).map((k) => post.meta[k]).join(' ') : '';
        const hay = (post.text + ' ' + post.author.nickname + ' ' + (post.role || '') + ' ' + metaStr).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  FD.Core = {
    COWORK_CATEGORIES,
    isCoworkCategory,
    formatPresence,
    escapeHtml,
    renderRichChatText,
    computeSyncClockState,
    formatPlaystyle,
    formatAvailability,
    formatRelativeTime,
    validateProfile,
    sanitizeAvatarUrl,
    computeAvatarCropRect,
    toPublicProfile,
    computeMatchScore,
    filterPlayers,
    filterPosts,
  };
})(window);
