/**
 * FINDuo — 8 Synchronized Activity Categories, Category Meta Schemas, Sync Presets & Community Seed Data (Emre)
 */
(function (global) {
  'use strict';

  const FD = (global.FinDuo = global.FinDuo || {});

  const ACTIVITIES = [
    {
      id: 'games',
      name: 'Online Oyunlar',
      short: 'Oyun',
      icon: '🎮',
      accent: '#2558c4',
      genre: 'Duo & Takım',
      roles: ['Valorant', 'LoL', 'CS2', 'Fortnite', 'Apex', 'Rocket League', 'PUBG / Warzone', 'Minecraft', 'Diğer'],
      placeholder: 'Örn: Akşam dereceli Valorant girecek sakin duo arıyorum, mikrofon açık...',
      codePlaceholder: 'Oyun İçi ID / Lobi Kodu (örn: TR1#9482)',
      defaultSync: 'watch321',
    },
    {
      id: 'movies',
      name: 'Film, Dizi & Anime',
      short: 'Film/Dizi',
      icon: '🎬',
      accent: '#b45309',
      genre: 'Watch Party',
      roles: ['Bilim Kurgu', 'Gerilim & Korku', 'Aksiyon', 'Komedi', 'Dram', 'Anime', 'Fantastik', 'Belgesel', 'Altyazılı', 'Dublaj'],
      placeholder: 'Örn: 21:30 Interstellar veya yeni anime bölümü senkronize izleyecek eş arıyorum...',
      codePlaceholder: 'Watch Party Linki / Oda Kodu (örn: TP-7421)',
      defaultSync: 'watch321',
    },
    {
      id: 'books',
      name: 'Kitap & Okuma Sprinti',
      short: 'Kitap',
      icon: '📚',
      accent: '#065f46',
      genre: 'Reading Buddy',
      roles: ['45 dk Sessiz Sprint', 'Bölüm Tartışmalı', 'Aynı Kitap', 'Serbest Okuma', 'Roman / Kurgu', 'Kişisel Gelişim'],
      placeholder: 'Örn: 45 dk sessiz okuma sprinti + sonunda 10 dk okuduklarımız üzerine sohbet...',
      codePlaceholder: 'Kitap / Bölüm Notu veya Oda Kodu',
      defaultSync: 'read45',
    },
    {
      id: 'study',
      name: 'Ders & Odaklanma',
      short: 'Odak',
      icon: '⏱️',
      accent: '#4338ca',
      genre: 'Body-Doubling',
      roles: ['YKS', 'KPSS', 'ALES', 'YÖKDİL / YDS', 'DGS / TUS', 'Üniversite / Tez', 'Pomodoro 50/10', 'Pomodoro 25/5', 'Sessiz Odak'],
      placeholder: 'Örn: 3 tur 50/10 Pomodoro yapacağız, sadece başlangıçta hedef yazıyoruz...',
      codePlaceholder: 'Çalışma Odası / Hedef Kodu',
      defaultSync: 'pomo50',
    },
    {
      id: 'language',
      name: 'Yabancı Dil Pratiği',
      short: 'Dil',
      icon: '🗣️',
      accent: '#0f766e',
      genre: 'Konuşma Eşi',
      roles: ['İngilizce', 'Almanca', 'Fransızca', 'İtalyanca', 'İspanyolca', 'Rusça', 'Japonca', 'Korece', 'Arapça', 'Diğer'],
      placeholder: 'Örn: Günde 30 dk yargılamadan İngilizce konuşma pratiği yapacak partner arıyorum...',
      codePlaceholder: 'Sesli Oda Linki / Konu Kodu',
      defaultSync: 'pomo25',
    },
    {
      id: 'sports_watch',
      name: 'Canlı Maç & Etkinlik',
      short: 'Canlı Maç',
      icon: '⚽',
      accent: '#b91c1c',
      genre: 'Watch-Along',
      roles: ['Süper Lig', 'Şampiyonlar Ligi', 'Premier League', 'La Liga', 'Serie A', 'Ligue 1', 'MLS', 'Saudi Pro League', 'NBA', 'EuroLeague', 'Formula 1', 'Tenis', 'Voleybol', 'UFC / Boks', 'E-Spor', 'Diğer Maçlar'],
      placeholder: 'Örn: Bu akşamki Şampiyonlar Ligi maçını veya F1 yarışını birlikte yorumlayalım...',
      codePlaceholder: 'Maç Yayın Senkron / Sohbet Kodu',
      defaultSync: 'watch321',
    },
    {
      id: 'music',
      name: 'Müzik & Podcast',
      short: 'Müzik',
      icon: '🎧',
      accent: '#6d28d9',
      genre: 'Listening Party',
      roles: ['Lo-Fi & Çalışma', 'Rock / Metal', 'Türkçe Rap / Hip-Hop', 'Indie / Alternatif', 'Pop / R&B', 'Elektronik / Techno', 'Caz / Klasik', 'Podcast Yorumu', 'Albüm Dinleme'],
      placeholder: 'Örn: Spotify Jam ile yeni albüm dinleyip şarkıları puanlayacak eş arıyorum...',
      codePlaceholder: 'Spotify Jam / Çalma Listesi Linki',
      defaultSync: 'watch321',
    },
    {
      id: 'wellness_create',
      name: 'Spor & Yaratıcı Üretim',
      short: 'Spor/Üretim',
      icon: '🧘',
      accent: '#047857',
      genre: 'Evde Spor / Kod & Çizim',
      roles: ['Evde Fitness / Yoga', 'Esneme 20 dk', 'Pair Programming', 'Çizim / Tasarım', 'Müzik Prodüksiyon', 'Yazı / Senaryo'],
      placeholder: 'Örn: 25 dk evde yoga/esneme seansı veya birlikte JS projesi kodlayacak eş...',
      codePlaceholder: 'Video / Repo / Figma Oda Linki',
      defaultSync: 'hiit4020',
    },
  ];

  // Category-specific post metadata & filter schema (Sprint 5 — CEO approved exact scope)
  const CATEGORY_META_SCHEMA = {
    games: {
      filterKey: 'server',
      filterLabel: '🌐 Tüm Sunucular',
      fields: [
        { key: 'server', label: 'Sunucu', type: 'select', options: ['TR', 'EUW', 'EUNE', 'Global'] },
        { key: 'rank',   label: 'Lig / Mod', type: 'select', options: ['Demir–Bronz', 'Gümüş–Altın', 'Platin–Elmas', 'Yüksek Elo', 'Derecesiz'] },
      ],
    },
    movies: {
      filterKey: 'platform',
      filterLabel: '📺 Tüm Platformlar',
      fields: [
        { key: 'platform', label: 'Platform', type: 'select', options: ['Netflix', 'Prime Video', 'Disney+', 'YouTube', 'Anime / Diğer'] },
        { key: 'langMode', label: 'Dil', type: 'select', options: ['Altyazılı', 'Dublaj', 'Orijinal'] },
      ],
    },
    books: {
      filterKey: null,
      fields: [
        { key: 'bookTitle', label: 'Kitap Adı', type: 'text', placeholder: 'Örn: Dune / Suç ve Ceza' },
        { key: 'pageGoal',  label: 'Sayfa Hedefi', type: 'text', placeholder: 'Örn: s.40 → s.75' },
      ],
    },
    study: {
      filterKey: 'examArea',
      filterLabel: '📘 Tüm Alanlar',
      quickChips: ['YKS', 'KPSS', 'YDS / ALES', 'Üniversite', 'Yazılım / Tez'],
      fields: [
        { key: 'examArea', label: 'Sınav / Alan', type: 'select', options: ['YKS', 'KPSS', 'YDS / ALES', 'Üniversite', 'Yazılım / Tez'] },
      ],
    },
    language: {
      filterKey: 'levelPair',
      filterLabel: '🗣️ Tüm Seviye Çiftleri',
      fields: [
        { key: 'levelPair',    label: 'Dil + Seviye', type: 'select', options: ['İngilizce A2–B1', 'İngilizce B2–C1', 'Almanca A1–A2', 'Almanca B1+', 'İspanyolca A1–B1', 'Japonca / Korece'] },
        { key: 'practiceType', label: 'Pratik', type: 'select', options: ['Sesli', 'Yazılı', 'Karma'] },
      ],
    },
    sports_watch: {
      filterKey: 'atmosphere',
      filterLabel: '🏟️ Tüm Atmosferler',
      fields: [
        { key: 'matchTime',  label: 'Başlama Saati', type: 'text', placeholder: 'Örn: 22:00' },
        { key: 'atmosphere', label: 'Atmosfer', type: 'select', options: ['Tarafsız İzleyici', 'Taktik Analiz', 'Küfürsüz / Sakin'] },
      ],
    },
    music: {
      filterKey: 'listenMode',
      filterLabel: '🎧 Tüm Dinleme Modları',
      fields: [
        { key: 'albumTitle', label: 'Albüm / Podcast', type: 'text', placeholder: 'Örn: Random Access Memories' },
        { key: 'listenMode', label: 'Mod', type: 'select', options: ['Baştan Sona Albüm', 'Karşılıklı Keşif', 'Arka Plan Lo-Fi', 'Podcast Yorumu'] },
      ],
    },
    wellness_create: {
      filterKey: null,
      subModes: [
        { id: 'all',    label: 'Tümü' },
        { id: 'sport',  label: '🧘 Evde Spor / Esneme' },
        { id: 'create', label: '💻 Kod / Çizim / Üretim' },
      ],
      fields: [
        { key: 'subMode', label: 'Alt Mod', type: 'select', options: [
          { value: 'sport',  label: '🧘 Evde Spor / Esneme' },
          { value: 'create', label: '💻 Kod / Çizim / Üretim' },
        ] },
        { key: 'goalHint', label: 'Seans Hedefi', type: 'text', placeholder: 'Örn: 20 dk yoga / Landing wireframe' },
      ],
    },
  };

  const SYNC_PRESETS = [
    { id: 'watch321', label: '🎬 3-2-1 Play',     countdownSec: 3, durationSec: 0,    desc: 'Film, dizi veya maçı aynı saniyede başlat' },
    { id: 'read45',   label: '📚 Okuma 45 dk',    countdownSec: 3, durationSec: 2700, discussSec: 600, desc: '45 dk sessiz okuma sprinti + 10 dk otomatik sohbet' },
    { id: 'pomo25',   label: '⏱️ Pomodoro 25/5',  countdownSec: 3, durationSec: 1500, breakSec: 300,   desc: '25 dk odak + 5 dk otomatik mola döngüsü' },
    { id: 'pomo50',   label: '🔥 Odak 50/10',     countdownSec: 3, durationSec: 3000, breakSec: 600,   desc: '50 dk derin çalışma + 10 dk otomatik mola' },
    { id: 'hiit4020', label: '💪 HIIT 40/20',     countdownSec: 3, durationSec: 0,    workSec: 40, restSec: 20, desc: '40 sn hareket / 20 sn dinlenme otomatik zil sesli interval' },
  ];

  const COMMEND_TAGS = [
    { id: 'teamwork', label: 'Harika Aktivite Eşi', icon: '🤝' },
    { id: 'positive', label: 'Sakin & Pozitif',     icon: '😎' },
    { id: 'comms',    label: 'İyi İletişim',        icon: '🎙️' },
    { id: 'carry',    label: 'Dakik & Güvenilir',   icon: '⏱️' },
  ];

  const REPORT_REASONS = [
    { id: 'toxic',         label: 'Saygısız Davranış / Hakaret' },
    { id: 'trolling',      label: 'Seansı Sabote Etme / Spoiler' },
    { id: 'spam',          label: 'Spam / Sahte İlan' },
    { id: 'inappropriate', label: 'Uygunsuz İçerik' },
  ];

  const SEED_PLAYERS = [
    { id: 'p01', nickname: 'KuzeyViper',   age: 22, playstyle: 'competitive', online: true, availability: 'available', commendsCount: 14, games: ['games', 'sports_watch', 'study'] },
    { id: 'p02', nickname: 'LinaChill',    age: 20, playstyle: 'casual',      online: true, availability: 'available', commendsCount: 19, games: ['games', 'movies', 'music', 'books'] },
    { id: 'p03', nickname: 'RüzgarCine',   age: 26, playstyle: 'casual',      online: true, availability: 'available', commendsCount: 17, games: ['movies', 'books', 'music', 'sports_watch'] },
    { id: 'p04', nickname: 'EmirFocus',    age: 23, playstyle: 'competitive', online: true, availability: 'available', commendsCount: 21, games: ['study', 'games', 'wellness_create', 'language'] },
    { id: 'p05', nickname: 'SudeReads',    age: 24, playstyle: 'casual',      online: true, availability: 'available', commendsCount: 22, games: ['books', 'movies', 'language', 'music'] },
    { id: 'p06', nickname: 'TahaTempo',    age: 21, playstyle: 'competitive', online: true, availability: 'ingame',    commendsCount: 11, games: ['sports_watch', 'games', 'study', 'wellness_create'] },
    { id: 'p07', nickname: 'GecePusulası', age: 28, playstyle: 'casual',      online: true, availability: 'available', commendsCount: 15, games: ['movies', 'books', 'music', 'wellness_create'] },
    { id: 'p08', nickname: 'MerveSup',     age: 24, playstyle: 'competitive', online: true, availability: 'available', commendsCount: 25, games: ['games', 'study', 'language', 'books'] },
    { id: 'p09', nickname: 'AlpSpeak',     age: 19, playstyle: 'casual',      online: true, availability: 'available', commendsCount: 9,  games: ['language', 'movies', 'music', 'games'] },
    { id: 'p10', nickname: 'CemMatchday',  age: 29, playstyle: 'competitive', online: true, availability: 'available', commendsCount: 18, games: ['sports_watch', 'games', 'movies', 'wellness_create'] },
    { id: 'p11', nickname: 'ZeynepFlow',   age: 25, playstyle: 'casual',      online: true, availability: 'ingame',    commendsCount: 16, games: ['wellness_create', 'books', 'music', 'language'] },
    { id: 'p12', nickname: 'BerkayCode',   age: 27, playstyle: 'competitive', online: true, availability: 'available', commendsCount: 13, games: ['wellness_create', 'study', 'sports_watch', 'language'] },
  ];

  function createSeedPosts() {
    const now = Date.now();
    const min = 60 * 1000;
    function authorOf(pid) {
      const u = SEED_PLAYERS.find((x) => x.id === pid);
      return FD.Core.toPublicProfile(u);
    }
    function makePost(id, gameId, slotsNeeded, micRequired, minsAgo, role, pid, text, meta, comments) {
      const a = authorOf(pid);
      return {
        id,
        gameId,
        slotsNeeded,
        partySize: slotsNeeded + 1,
        members: [{ id: a.id, nickname: a.nickname }],
        micRequired,
        role: role || '',
        meta: meta || {},
        createdAt: now - minsAgo * min,
        text,
        author: a,
        comments: comments || [],
      };
    }

    return [
      makePost('post_01', 'games', 1, true, 4, 'Valorant', 'p01',
        'Akşam seri dereceli Valorant girecek sakin ve iletişimli duo arıyorum. Tilt olmadan oynuyoruz.',
        { server: 'TR', rank: 'Platin–Elmas' },
        [{ id: 'c01', authorId: 'p08', authorName: 'MerveSup', text: 'Main smoke/support oynuyorum, istek yolladım!', createdAt: now - 2 * min }]
      ),
      makePost('post_02', 'games', 2, true, 16, 'LoL', 'p02',
        'ARAM & Normal oyunlarda kafa dağıtmalık chill ekip topluyoruz, +2 kişi lazım.',
        { server: 'EUW', rank: 'Derecesiz' }
      ),
      makePost('post_03', 'movies', 1, false, 5, 'Spoiler Yok', 'p03',
        '21:30 gibi Dune Part Two senkronize izleyecek eş arıyorum — 3-2-1 Play ile aynı saniyede başlarız.',
        { platform: 'Netflix', langMode: 'Altyazılı' },
        [{ id: 'c02', authorId: 'p05', authorName: 'SudeReads', text: 'Altyazılı izliyorsan ben hazırım!', createdAt: now - 3 * min }]
      ),
      makePost('post_04', 'movies', 3, false, 18, 'Anime', 'p02',
        'Haftalık yeni anime bölümlerini birlikte izleyip yazılı tepki paylaşacak küçük bir Watch Party kuruyoruz.',
        { platform: 'Anime / Diğer', langMode: 'Altyazılı' }
      ),
      makePost('post_05', 'books', 1, false, 7, '45 dk Sessiz Sprint', 'p05',
        '45 dakikalık senkronize sessiz kitap okuma sprinti + sonunda 10 dk ne okuduğumuz üzerine sohbet.',
        { bookTitle: 'Dune', pageGoal: 's.120 → s.165' }
      ),
      makePost('post_06', 'books', 2, false, 22, 'Bölüm Tartışmalı', 'p07',
        'Bilim kurgu / klasik roman okuyanlarla her akşam 2 bölüm bitirip tartışma grubu yapıyoruz.',
        { bookTitle: '1984 / Serbest Seçim', pageGoal: '2 Bölüm' }
      ),
      makePost('post_07', 'study', 2, false, 6, 'Pomodoro 50/10', 'p04',
        '3 tur 50/10 Pomodoro odaklı çalışma seansı. Başlangıçta hedefimizi yazıp sessizce bitiriyoruz.',
        { examArea: 'Yazılım / Tez' }
      ),
      makePost('post_08', 'study', 1, false, 19, 'YKS / KPSS', 'p08',
        'Deneme çözümü ve konu tekrarı için disiplinli 25/5 Pomodoro arkadaşı arıyorum.',
        { examArea: 'YKS' }
      ),
      makePost('post_09', 'language', 1, true, 9, 'İngilizce B2-C1', 'p08',
        'Akşam 30 dk yargılamadan İngilizce günlük konuşma & mülakat pratiği yapacak partner arıyorum.',
        { levelPair: 'İngilizce B2–C1', practiceType: 'Sesli' }
      ),
      makePost('post_10', 'sports_watch', 2, true, 8, 'Şampiyonlar Ligi', 'p10',
        'Bu akşamki Şampiyonlar Ligi maçını canlı senkronize izleyip anlık yorumlayacak +2 futbolsever arıyoruz.',
        { matchTime: '22:00', atmosphere: 'Taktik Analiz' }
      ),
      makePost('post_11', 'music', 2, false, 14, 'Spotify Jam', 'p07',
        'Gece çalışırken veya dinlenirken Spotify Jam ile indie / lo-fi albüm keşfi yapacak rahat eşler.',
        { albumTitle: 'Random Access Memories', listenMode: 'Baştan Sona Albüm' }
      ),
      makePost('post_12', 'wellness_create', 1, false, 11, 'Pair Programming', 'p12',
        '50 dk senkronize yan proje kodlama / tasarım seansı — başta hedef koyup sonunda ekran özeti paylaşıyoruz.',
        { subMode: 'create', goalHint: 'API & UI refactor' }
      ),
      makePost('post_13', 'wellness_create', 1, false, 24, 'Evde Fitness / Yoga', 'p11',
        'Sabah 20 dk YouTube esneme & HIIT seansını aynı saniyede açıp birlikte bitirecek eş arıyorum.',
        { subMode: 'sport', goalHint: 'HIIT 40/20 x 10 Tur' }
      ),
    ];
  }

  function createSeedCoworkTables() {
    const now = Date.now();
    function memberOf(pid, presence) {
      const u = SEED_PLAYERS.find((x) => x.id === pid);
      const pub = FD.Core.toPublicProfile(u);
      return {
        id: pub.id,
        nickname: pub.nickname,
        age: pub.age,
        playstyle: pub.playstyle,
        presence: presence || 'focusing',
      };
    }

    return [
      {
        id: 'cw_study_1',
        categoryId: 'study',
        title: 'YKS / KPSS Sessiz Odak Masası',
        capacity: 6,
        presetId: 'pomo50',
        isPrivate: false,
        members: [memberOf('p04', 'focusing'), memberOf('p08', 'writing')],
        tasks: [
          { id: 'tk_s1', userId: 'p04', nickname: 'EmirFocus', text: 'Türev & integral 30 soru çözümü', done: false, createdAt: now - 600000 },
          { id: 'tk_s2', userId: 'p04', nickname: 'EmirFocus', text: 'Yanlış soru defteri tekrarı', done: true, createdAt: now - 500000 },
          { id: 'tk_s3', userId: 'p08', nickname: 'MerveSup', text: 'Paragraf denemesi (40 soru)', done: false, createdAt: now - 400000 },
        ],
        notes: 'Masa kuralı: 50 dk tam sessiz odak, 10 dk mola sohbeti. Başlarken hedefini sağdaki listeye ekle!',
        chat: [
          { id: 'cwc_1', authorId: 'p04', authorName: 'EmirFocus', text: 'Hoş geldin! 50/10 turuna başlıyoruz, herkese verimli çalışmalar.', createdAt: now - 300000 },
        ],
        timer: null,
        createdAt: now - 1200000,
      },
      {
        id: 'cw_study_2',
        categoryId: 'study',
        title: 'Üniversite & Tez Pomodoro Masası',
        capacity: 4,
        presetId: 'pomo25',
        isPrivate: false,
        members: [memberOf('p12', 'writing'), memberOf('p01', 'focusing')],
        tasks: [
          { id: 'tk_s4', userId: 'p12', nickname: 'BerkayCode', text: 'Literatür taraması 4 makale özeti', done: false, createdAt: now - 450000 },
        ],
        notes: '25/5 hızlı Pomodoro turları. Mola anında kısa ilerleme özeti paylaşıyoruz.',
        chat: [],
        timer: null,
        createdAt: now - 900000,
      },
      {
        id: 'cw_books_1',
        categoryId: 'books',
        title: '45 dk Sessiz Okuma Masası',
        capacity: 4,
        presetId: 'read45',
        isPrivate: false,
        members: [memberOf('p05', 'focusing'), memberOf('p07', 'focusing')],
        tasks: [
          { id: 'tk_b1', userId: 'p05', nickname: 'SudeReads', text: 'Dune s.120 → s.165', done: false, createdAt: now - 500000 },
          { id: 'tk_b2', userId: 'p07', nickname: 'GecePusulası', text: '1984 2 bölüm bitir', done: false, createdAt: now - 420000 },
        ],
        notes: '45 dk telefonlar kenarda sessiz okuma — bitişte 10 dk en beğendiğimiz cümleyi paylaşıyoruz.',
        chat: [
          { id: 'cwc_2', authorId: 'p05', authorName: 'SudeReads', text: 'Kahveler hazırsa 45 dk sprinte geçelim 📚', createdAt: now - 240000 },
        ],
        timer: null,
        createdAt: now - 1000000,
      },
      {
        id: 'cw_wc_1',
        categoryId: 'wellness_create',
        title: 'Kod, Tasarım & Yan Proje Masası',
        capacity: 6,
        presetId: 'pomo50',
        isPrivate: false,
        members: [memberOf('p12', 'writing'), memberOf('p04', 'focusing')],
        tasks: [
          { id: 'tk_w1', userId: 'p12', nickname: 'BerkayCode', text: 'REST API doğrulama testleri', done: true, createdAt: now - 700000 },
          { id: 'tk_w2', userId: 'p12', nickname: 'BerkayCode', text: 'Landing bileşeni responsive ayarı', done: false, createdAt: now - 350000 },
        ],
        notes: 'Repo / Figma / CodePen linklerini ve seans sonu çıktını buraya bırakabilirsin.',
        chat: [],
        timer: null,
        createdAt: now - 800000,
      },
      {
        id: 'cw_wc_2',
        categoryId: 'wellness_create',
        title: '20 dk Evde HIIT & Esneme Masası',
        capacity: 4,
        presetId: 'hiit4020',
        isPrivate: false,
        members: [memberOf('p11', 'focusing')],
        tasks: [
          { id: 'tk_w3', userId: 'p11', nickname: 'ZeynepFlow', text: '10 tur HIIT 40/20 + 5 dk soğuma', done: false, createdAt: now - 300000 },
        ],
        notes: '40 sn hareket / 20 sn dinlenme senkron sayacıyla birlikte bitiriyoruz!',
        chat: [],
        timer: null,
        createdAt: now - 650000,
      },
    ];
  }

  // Sprint 8: Zenginleştirilmiş Alt Kanallar (Subtasks — Sol Menü Akordeon & Kanal Sohbeti)
  const SUBCHANNELS = {
    games: [
      { id: 'lol',            name: 'League of Legends', roleTag: 'LoL',            topic: 'TR / EUW Dereceli, ARAM, Clash ve Flex sohbet & duo arama' },
      { id: 'valorant',       name: 'Valorant',          roleTag: 'Valorant',       topic: 'Dereceli, Premier ve sakin duo/ekip yazışma odası' },
      { id: 'cs2',            name: 'CS2',               roleTag: 'CS2',            topic: 'Premier, Faceit ve Rekabetçi takım arkadaşı sohbeti' },
      { id: 'fortnite',       name: 'Fortnite',          roleTag: 'Fortnite',       topic: 'Zero Build, Battle Royale ve Squad yazışma kanalı' },
      { id: 'apex',           name: 'Apex Legends',      roleTag: 'Apex',           topic: 'Ranked & Trios hızlı ekip kurma sohbeti' },
      { id: 'rocket_league',  name: 'Rocket League',     roleTag: 'Rocket League',  topic: '2v2, 3v3 ve turnuva arkadaşı sohbet odası' },
      { id: 'pubg_warzone',   name: 'PUBG / Warzone',    roleTag: 'PUBG / Warzone', topic: 'Duo ve Squad drop arkadaşı sohbeti' },
      { id: 'minecraft',      name: 'Minecraft',         roleTag: 'Minecraft',      topic: 'Survival, SMP sunucu ve modlu ekip sohbeti' },
      { id: 'games_other',    name: 'Diğer Oyunlar',     roleTag: 'Diğer',          topic: 'Co-op, MMORPG, FIFA/EA FC, Lethal Company ve diğer tüm oyunlar' },
    ],
    movies: [
      { id: 'scifi',          name: 'Bilim Kurgu',       roleTag: 'Bilim Kurgu',    topic: 'Uzay, distopya, cyberpunk ve zaman yolculuğu izleme sohbeti' },
      { id: 'thriller',       name: 'Gerilim & Korku',   roleTag: 'Gerilim & Korku', topic: 'Psikolojik gerilim, gizem ve korku gecesi (||spoiler|| destekli)' },
      { id: 'action',         name: 'Aksiyon & Macera',  roleTag: 'Aksiyon',        topic: 'Yüksek tempolu aksiyon filmleri ve macera serileri' },
      { id: 'comedy',         name: 'Komedi',            roleTag: 'Komedi',         topic: 'Sitcom, stand-up ve kafa dağıtmalık komedi gecesi' },
      { id: 'drama',          name: 'Dram & Romantik',   roleTag: 'Dram',           topic: 'Festival filmleri, güçlü senaryolar ve sakin izleme sohbeti' },
      { id: 'anime',          name: 'Anime',             roleTag: 'Anime',          topic: 'Sezonluk bölümler, klasik seriler ve Watch Party odası' },
      { id: 'fantasy',        name: 'Fantastik',         roleTag: 'Fantastik',      topic: 'Orta Dünya, büyü ve epik fantastik seriler' },
      { id: 'documentary',    name: 'Belgesel',          roleTag: 'Belgesel',       topic: 'Doğa, bilim, tarih ve gerçek suç belgeselleri' },
      { id: 'movies_other',   name: 'Diğer Film & Dizi', roleTag: '',               topic: 'Mini diziler, kısa filmler ve serbest Watch Party sohbeti' },
    ],
    books: [
      { id: 'silent_sprint',  name: 'Sessiz Okuma Sprinti', roleTag: '45 dk Sessiz Sprint', topic: 'Aynı anda 45 dk okuma + sonunda kısa cümle paylaşımı' },
      { id: 'novel_fiction',  name: 'Roman & Kurgu',        roleTag: 'Roman / Kurgu',       topic: 'Çağdaş ve klasik roman okurları sohbet odası' },
      { id: 'scifi_fantasy',  name: 'Bilim Kurgu & Fantastik', roleTag: 'Aynı Kitap',       topic: 'Dune, Sanderson, Tolkien ve spekülatif kurgu okuma grubu' },
      { id: 'classics',       name: 'Dünya Klasikleri',     roleTag: 'Bölüm Tartışmalı',    topic: 'Rus, Fransız ve Türk klasikleri bölüm tartışması' },
      { id: 'self_growth',    name: 'Kişisel Gelişim & Psikoloji', roleTag: 'Kişisel Gelişim', topic: 'Alışkanlıklar, psikoloji ve verimlilik kitapları' },
      { id: 'history_philo',  name: 'Tarih & Felsefe',      roleTag: 'Serbest Okuma',       topic: 'Tarih, sosyoloji ve felsefe okuma sohbeti' },
      { id: 'manga_comics',   name: 'Manga & Çizgi Roman',  roleTag: 'Serbest Okuma',       topic: 'Manga ciltleri ve grafik roman okuma sohbeti' },
      { id: 'books_other',    name: 'Diğer Kitaplar',       roleTag: '',                    topic: 'Şiir, deneme ve diğer tüm türler için serbest sohbet' },
    ],
    study: [
      { id: 'yks',            name: 'YKS (TYT / AYT)',      roleTag: 'YKS',            topic: 'TYT/AYT deneme, konu tekrarı ve Pomodoro çalışma sohbeti' },
      { id: 'kpss',           name: 'KPSS',                 roleTag: 'KPSS',           topic: 'GY-GK, Eğitim Bilimleri ve Alan sınavı çalışma odası' },
      { id: 'ales',           name: 'ALES',                 roleTag: 'ALES',           topic: 'Sayısal & sözel mantık hızlı soru çözümü ve odak' },
      { id: 'yokdil_yds',     name: 'YÖKDİL / YDS',         roleTag: 'YÖKDİL / YDS',   topic: 'Akademik okuma, kelime ve paragraf çalışma sohbeti' },
      { id: 'dgs_tus',        name: 'DGS / TUS / DUS',      roleTag: 'DGS / TUS',      topic: 'Uzun soluklu branş sınavları için disiplinli odak kanalı' },
      { id: 'university',     name: 'Üniversite & Tez',     roleTag: 'Üniversite / Tez', topic: 'Vize, final, proje ve yüksek lisans tez yazımı' },
      { id: 'coding_study',   name: 'Yazılım & Teknoloji',  roleTag: 'Sessiz Odak',    topic: 'Algoritma, bootcamp ve sertifika çalışma sohbeti' },
      { id: 'pomodoro',       name: 'Genel Pomodoro',       roleTag: 'Pomodoro 50/10', topic: '50/10 ve 25/5 birlikte sessiz odaklanma kanalı' },
      { id: 'study_other',    name: 'Diğer Sınav & Ders',   roleTag: '',               topic: 'IELTS, TOEFL, ehliyet, MSÜ ve diğer tüm çalışma hedefleri' },
    ],
    language: [
      { id: 'english',        name: 'İngilizce',     roleTag: 'İngilizce',  topic: 'A2–C1 günlük konuşma, mülakat ve yazışma pratiği' },
      { id: 'german',         name: 'Almanca',       roleTag: 'Almanca',    topic: 'Goethe / Telc hazırlık ve günlük Almanca sohbet' },
      { id: 'french',         name: 'Fransızca',     roleTag: 'Fransızca',  topic: 'DELF hazırlık ve keyifli Fransızca pratik odası' },
      { id: 'italian',        name: 'İtalyanca',     roleTag: 'İtalyanca',  topic: 'Günlük İtalyanca diyalog, kültür ve pratik sohbeti' },
      { id: 'spanish',        name: 'İspanyolca',    roleTag: 'İspanyolca', topic: 'DELE ve konuşma odaklı İspanyolca pratiği' },
      { id: 'russian',        name: 'Rusça',         roleTag: 'Rusça',      topic: 'Alfabe, günlük konuşma ve okuma pratiği' },
      { id: 'japanese',       name: 'Japonca',       roleTag: 'Japonca',    topic: 'JLPT N5–N2, kanji ve konuşma pratiği sohbeti' },
      { id: 'korean',         name: 'Korece',        roleTag: 'Korece',     topic: 'TOPIK hazırlık ve günlük Korece sohbet kanalı' },
      { id: 'arabic',         name: 'Arapça',        roleTag: 'Arapça',     topic: 'Modern Arapça okuma ve konuşma pratiği' },
      { id: 'lang_other',     name: 'Diğer Diller',  roleTag: 'Diğer',      topic: 'Felemenkçe, Portekizce, Çince ve diğer tüm diller' },
    ],
    sports_watch: [
      { id: 'super_lig',        name: 'Süper Lig',                   roleTag: 'Süper Lig',         topic: 'Haftanın maçları, canlı skor ve sakin tribün sohbeti' },
      { id: 'ucl_europe',       name: 'Şampiyonlar Ligi & Avrupa',   roleTag: 'Şampiyonlar Ligi',  topic: 'UCL, Avrupa Ligi ve Konferans Ligi canlı maç odası' },
      { id: 'premier_league',   name: 'Premier League',              roleTag: 'Premier League',    topic: 'İngiltere Premier League maçları ve canlı yorum sohbeti' },
      { id: 'la_liga',          name: 'La Liga',                     roleTag: 'La Liga',           topic: 'İspanya La Liga, El Clásico ve hafta sonu maç odası' },
      { id: 'serie_a',          name: 'Serie A',                     roleTag: 'Serie A',           topic: 'İtalya Serie A taktik analizi ve canlı maç sohbeti' },
      { id: 'ligue_1',          name: 'Ligue 1',                     roleTag: 'Ligue 1',           topic: 'Fransa Ligue 1 canlı maç izleme ve yorum kanalı' },
      { id: 'mls',              name: 'MLS',                         roleTag: 'MLS',               topic: 'Major League Soccer gece maçları ve canlı sohbet' },
      { id: 'saudi_pro_league', name: 'Saudi Pro League',            roleTag: 'Saudi Pro League',  topic: 'Suudi Arabistan Pro Ligi maçları ve anlık sohbet' },
      { id: 'nba',              name: 'NBA',                         roleTag: 'NBA',               topic: 'NBA normal sezon, Playoff ve gece basketbol sohbeti' },
      { id: 'euroleague',       name: 'EuroLeague',                  roleTag: 'EuroLeague',        topic: 'EuroLeague temsilcilerimiz, Final Four ve taktik sohbeti' },
      { id: 'f1_motorsport',    name: 'Formula 1 & Motor Sporları',  roleTag: 'Formula 1',         topic: 'Sıralama turları, yarış stratejisi ve MotoGP sohbeti' },
      { id: 'tennis',           name: 'Tenis (Grand Slam)',          roleTag: 'Tenis',             topic: 'ATP, WTA ve Grand Slam turnuvaları canlı takip' },
      { id: 'volleyball',       name: 'Voleybol',                    roleTag: 'Voleybol',          topic: 'Sultanlar Ligi, Efeler Ligi ve milli maç heyecanı' },
      { id: 'ufc_boxing',       name: 'UFC & Boks',                  roleTag: 'UFC / Boks',        topic: 'Ana kart geceleri ve dövüş sporları sohbet odası' },
      { id: 'esports',          name: 'E-Spor',                      roleTag: 'E-Spor',            topic: 'LoL Worlds, LEC, VCT ve CS2 Major canlı turnuva izleme' },
      { id: 'sports_other',     name: 'Diğer Maçlar',                roleTag: 'Diğer Maçlar',      topic: 'Bundesliga, milli maçlar, atletizm ve diğer canlı sporlar' },
    ],
    music: [
      { id: 'lofi_chill',     name: 'Lo-Fi & Chill',               roleTag: 'Lo-Fi & Çalışma',      topic: 'Odaklanma beatleri, synthwave ve sakin dinleme odası' },
      { id: 'rock_metal',     name: 'Rock & Metal',                roleTag: 'Rock / Metal',         topic: 'Klasik rock, alternatif, metal albüm keşif sohbeti' },
      { id: 'rap_hiphop',     name: 'Türkçe Rap & Hip-Hop',        roleTag: 'Türkçe Rap / Hip-Hop', topic: 'Yeni çıkan albümler, beat analizi ve playlist paylaşımı' },
      { id: 'indie_alt',      name: 'Indie & Alternatif',          roleTag: 'Indie / Alternatif',   topic: 'Bağımsız gruplar, dream pop ve yeni keşifler' },
      { id: 'pop_rb',         name: 'Pop & R&B',                   roleTag: 'Pop / R&B',            topic: 'Global pop, R&B ve soul albüm dinleme partisi' },
      { id: 'electronic',     name: 'Elektronik & Techno',         roleTag: 'Elektronik / Techno',  topic: 'House, melodic techno ve canlı DJ set önerileri' },
      { id: 'jazz_classical', name: 'Caz & Klasik',                roleTag: 'Caz / Klasik',         topic: 'Akşam caz plakları, piyano ve orkestra dinletisi' },
      { id: 'turkish_folk',   name: 'Anadolu Rock & Nostalji',     roleTag: 'Albüm Dinleme',        topic: 'Anadolu rock, 90lar/2000ler ve Türkçe klasikler' },
      { id: 'podcast',        name: 'Podcast & Sohbet',            roleTag: 'Podcast Yorumu',       topic: 'Bilim, kültür, komedi ve teknoloji podcast yorumları' },
      { id: 'music_other',    name: 'Diğer Müzik Türleri',         roleTag: '',                     topic: 'Soundtrack, akustik ve diğer tüm müzik türleri' },
    ],
    wellness_create: [
      { id: 'home_fitness',   name: 'Evde Fitness & HIIT',     roleTag: 'Evde Fitness / Yoga', topic: '20-30 dk evde antrenman ve HIIT 40/20 motivasyon' },
      { id: 'yoga_stretch',   name: 'Yoga & Esneme',           roleTag: 'Esneme 20 dk',        topic: 'Sabah/akşam mobilite, nefes ve esneme sohbeti' },
      { id: 'running_walk',   name: 'Koşu & Adım Takibi',      roleTag: '',                    topic: 'Günlük yürüyüş, 5K/10K koşu ve hedef paylaşımı' },
      { id: 'pair_prog',      name: 'Pair Programming',        roleTag: 'Pair Programming',    topic: 'Web, mobil, oyun geliştirme ve yan proje sohbeti' },
      { id: 'design_art',     name: 'Çizim & Tasarım',         roleTag: 'Çizim / Tasarım',     topic: 'Figma, illüstrasyon, 3D modelleme ve sanat sohbeti' },
      { id: 'music_prod',     name: 'Müzik Prodüksiyon',       roleTag: 'Müzik Prodüksiyon',   topic: 'FL Studio, Ableton, miksaj ve ortak beat yapımı' },
      { id: 'writing',        name: 'Yazarlık & Senaryo',      roleTag: 'Yazı / Senaryo',      topic: 'Öykü, senaryo, blog ve günlük kelime hedefi' },
      { id: 'create_other',   name: 'Diğer Spor & Üretim',     roleTag: '',                    topic: 'El işi, fotoğrafçılık ve diğer tüm üretimler' },
    ],
  };

  function getSubchannels(categoryId) {
    return Array.isArray(SUBCHANNELS[categoryId]) ? SUBCHANNELS[categoryId].slice() : [];
  }

  function getSubchannel(categoryId, subId) {
    const list = SUBCHANNELS[categoryId];
    if (!Array.isArray(list)) return null;
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === subId) return list[i];
    }
    return null;
  }

  function createSeedSubchannelChats() {
    const now = Date.now();
    const byId = {};
    SEED_PLAYERS.forEach((p) => { byId[p.id] = p; });
    const msg = (id, cat, sub, pid, text, minsAgo) => {
      const u = byId[pid] || SEED_PLAYERS[0];
      return {
        id,
        channelKey: cat + ':' + sub,
        categoryId: cat,
        subchannelId: sub,
        author: { id: u.id, nickname: u.nickname, age: u.age, playstyle: u.playstyle },
        text,
        createdAt: now - minsAgo * 60000,
      };
    };

    return {
      'games:lol': [
        msg('sc_lol_1', 'games', 'lol', 'p02', 'Akşam 21:00 gibi TR sunucusunda sakin ARAM veya Flex girecek +2 kişi arıyoruz.', 34),
        msg('sc_lol_2', 'games', 'lol', 'p03', 'Destek / Orman oynuyorum, dereceli Altın-Platin arası duo arayan yazabilir!', 18),
      ],
      'games:valorant': [
        msg('sc_val_1', 'games', 'valorant', 'p01', 'İstanbul sunucusunda tilt olmadan dereceli kasacak smoke/sentinel duo arıyorum.', 26),
        msg('sc_val_2', 'games', 'valorant', 'p03', 'Ben sentinel mainim, 20:30 gibi hazırım.', 11),
      ],
      'games:games_other': [
        msg('sc_goth_1', 'games', 'games_other', 'p02', 'Bu hafta sonu Lethal Company veya Stardew Valley co-op girmek isteyen var mı?', 45),
      ],
      'movies:scifi': [
        msg('sc_scifi_1', 'movies', 'scifi', 'p04', 'Dune Part Two veya Arrival senkronize izleme gecesi yapalım diyenler buradaysa ses versin!', 40),
      ],
      'movies:anime': [
        msg('sc_ani_1', 'movies', 'anime', 'p06', 'Frieren yeni izlemeye başlayan varsa birlikte bölüm bölüm gidebiliriz, ||spoiler vermeden|| konuşuruz.', 22),
      ],
      'study:yks': [
        msg('sc_yks_1', 'study', 'yks', 'p08', 'Sabah 09:00 TYT matematik denemesi + 50/10 Pomodoro yapacaklar katılabilir.', 55),
      ],
      'study:ales': [
        msg('sc_ales_1', 'study', 'ales', 'p07', 'ALES sayısal mantık sorularını süreli çözüp sonra yöntem paylaşacak 1-2 kişi arıyorum.', 30),
      ],
      'study:yokdil_yds': [
        msg('sc_yok_1', 'study', 'yokdil_yds', 'p09', 'YÖKDİL Fen/Sosyal için günde 3 paragraf + kelime tekrarı yapacak çalışma arkadaşı arıyorum.', 19),
      ],
      'language:english': [
        msg('sc_en_1', 'language', 'english', 'p09', 'Hi everyone! B1-B2 seviyesinde yargılamadan 20 dk günlük konuşma pratiği yapmak isteyen var mı?', 28),
      ],
      'language:french': [
        msg('sc_fr_1', 'language', 'french', 'p05', 'Bonjour! Fransızca A2 seviyesindeyim, basit günlük diyalog yazışması yapmak isteyen yazsın.', 41),
      ],
      'sports_watch:super_lig': [
        msg('sc_sl_1', 'sports_watch', 'super_lig', 'p10', 'Bu akşamki derbiyi küfürsüz, taktik konuşarak birlikte takip edecek ekip toplanıyor.', 35),
      ],
      'sports_watch:premier_league': [
        msg('sc_pl_1', 'sports_watch', 'premier_league', 'p10', 'Hafta sonu Premier League maçlarını birlikte yorumlayacak sakin futbolseverler burada mı?', 27),
      ],
      'sports_watch:nba': [
        msg('sc_nba_1', 'sports_watch', 'nba', 'p06', 'Gece 03:00 NBA maçına uyanık kalacak basketbol tayfa varsa birlikte takip edelim!', 44),
      ],
      'sports_watch:euroleague': [
        msg('sc_el_1', 'sports_watch', 'euroleague', 'p10', 'Bu akşamki EuroLeague maçını çeyrek çeyrek analiz ederek izleyecek eş arıyorum.', 21),
      ],
      'sports_watch:f1_motorsport': [
        msg('sc_f1_1', 'sports_watch', 'f1_motorsport', 'p10', 'Pazar yarışında pit stratejilerini canlı yorumlayacak F1 tayfa burada mı?', 62),
      ],
      'sports_watch:esports': [
        msg('sc_esp_1', 'sports_watch', 'esports', 'p01', 'Akşamki VCT & LEC serisini birlikte izleyip draft yorumlayacak ekip toplanıyor!', 16),
      ],
      'music:lofi_chill': [
        msg('sc_lofi_1', 'music', 'lofi_chill', 'p06', 'Gece kodlama ve okuma için sakin Lo-Fi / Nujabes tarzı ortak Spotify Jam kurdum.', 24),
      ],
      'music:rock_metal': [
        msg('sc_rock_1', 'music', 'rock_metal', 'p12', 'Pink Floyd veya Tool albümlerini baştan sona dinleyip yorumlayacak var mı?', 48),
      ],
      'wellness_create:pair_prog': [
        msg('sc_pp_1', 'wellness_create', 'pair_prog', 'p12', 'Akşam 1 saat yan proje geliştirme + sonunda 5 dk ekran/ilerleme paylaşımı yapacağız.', 15),
      ],
    };
  }

  function getGame(activityId) {
    for (let i = 0; i < ACTIVITIES.length; i++) {
      if (ACTIVITIES[i].id === activityId) return ACTIVITIES[i];
    }
    return ACTIVITIES[0];
  }

  function getGameRoles(activityId) {
    const a = getGame(activityId);
    return a && Array.isArray(a.roles) ? a.roles.slice() : [];
  }

  function getSyncPreset(presetId) {
    for (let i = 0; i < SYNC_PRESETS.length; i++) {
      if (SYNC_PRESETS[i].id === presetId) return SYNC_PRESETS[i];
    }
    return SYNC_PRESETS[0];
  }

  FD.Catalog = {
    ACTIVITIES,
    GAMES: ACTIVITIES,
    SUBCHANNELS,
    CATEGORY_META_SCHEMA,
    SYNC_PRESETS,
    COMMEND_TAGS,
    REPORT_REASONS,
    SEED_PLAYERS,
    createSeedPosts,
    createSeedCoworkTables,
    createSeedSubchannelChats,
    getActivity: getGame,
    getActivityTags: getGameRoles,
    getGame,
    getGameRoles,
    getSubchannels,
    getSubchannel,
    getSyncPreset,
  };
})(window);
