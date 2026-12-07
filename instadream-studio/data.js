// Default State, Avatar Generators & Realistic Indonesian Parenting Content for @aninditasafitri

function makeAvatarDataUri(initials, bg1, bg2, textColor = '#FFFFFF') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" fill="url(#g)"/>
    <text x="60" y="72" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="38" font-weight="700" fill="${textColor}" text-anchor="middle" letter-spacing="-1">${initials}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// Varied authentic-looking avatars (brands, lifestyle objects, nature, editorial badges — never uncanny AI faces)
function makeVariedAvatar(variant, label = '') {
  const variants = {
    // 1. Warm lifestyle sunset / beach horizon
    sunset: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2E4359"/><stop offset="55%" stop-color="#D97E6A"/><stop offset="100%" stop-color="#F2C08D"/></linearGradient></defs>
      <rect width="120" height="120" fill="url(#s)"/>
      <circle cx="60" cy="64" r="20" fill="#FFE6B3" opacity="0.9"/>
      <path d="M0 78 Q30 72 60 78 T120 76 L120 120 L0 120 Z" fill="#1F2E3D"/>
      <path d="M0 92 Q40 87 80 93 T120 90 L120 120 L0 120 Z" fill="#16212C"/>
    </svg>`,
    // 2. Minimalist medical / pediatrician badge
    clinic: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" fill="#EFF6F6"/>
      <circle cx="60" cy="60" r="46" fill="#2A7B7E"/>
      <rect x="52" y="34" width="16" height="52" rx="4" fill="#FFFFFF"/>
      <rect x="34" y="52" width="52" height="16" rx="4" fill="#FFFFFF"/>
    </svg>`,
    // 3. Editorial magazine / community brand mark
    community: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" fill="#F4EFE6"/>
      <rect x="14" y="14" width="92" height="92" rx="18" fill="none" stroke="#4D6A57" stroke-width="4"/>
      <path d="M60 34 C44 48 44 74 60 86 C76 74 76 48 60 34 Z" fill="#4D6A57"/>
      <path d="M40 52 C48 64 56 72 60 86" fill="none" stroke="#F4EFE6" stroke-width="2.5"/>
    </svg>`,
    // 4. Coffee cup top-down aesthetic photo style
    coffee: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" fill="#D9C8B4"/>
      <circle cx="62" cy="62" r="36" fill="#F8F5F0"/>
      <circle cx="62" cy="62" r="28" fill="#5C3A21"/>
      <path d="M52 54 Q62 46 72 54 Q62 66 52 54 Z" fill="#E8D5BE" opacity="0.85"/>
      <rect x="94" y="56" width="14" height="11" rx="5" fill="#F8F5F0"/>
    </svg>`,
    // 5. Mountain silhouette & morning mist
    mountain: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#87A4B8"/><stop offset="100%" stop-color="#DCE6ED"/></linearGradient></defs>
      <rect width="120" height="120" fill="url(#m)"/>
      <circle cx="88" cy="30" r="10" fill="#FFF7D6"/>
      <polygon points="0,120 38,54 78,120" fill="#4B6678"/>
      <polygon points="44,120 84,46 120,120" fill="#324857"/>
    </svg>`,
    // 6. Floral pastel boutique sticker
    floral: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" fill="#F6E6E8"/>
      <circle cx="60" cy="40" r="14" fill="#D98A99"/>
      <circle cx="79" cy="54" r="14" fill="#E39CA9"/>
      <circle cx="72" cy="76" r="14" fill="#D98A99"/>
      <circle cx="48" cy="76" r="14" fill="#E39CA9"/>
      <circle cx="41" cy="54" r="14" fill="#D98A99"/>
      <circle cx="60" cy="60" r="11" fill="#F5C96B"/>
    </svg>`,
    // 7. Bold typography / monogram brand
    typo: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" fill="#1E242B"/>
      <circle cx="60" cy="60" r="46" fill="none" stroke="#E0B084" stroke-width="2.5"/>
      <text x="60" y="71" font-family="Georgia, serif" font-size="34" font-weight="700" fill="#E0B084" text-anchor="middle">${label || 'BK'}</text>
    </svg>`,
    // 8. Polaroid / Camera lifestyle
    camera: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" fill="#3B424C"/>
      <rect x="24" y="36" width="72" height="50" rx="10" fill="#E9ECEF"/>
      <rect x="44" y="28" width="32" height="10" rx="4" fill="#CED4DA"/>
      <circle cx="60" cy="61" r="16" fill="#212529"/>
      <circle cx="60" cy="61" r="9" fill="#495057"/>
      <circle cx="82" cy="46" r="4" fill="#E03131"/>
    </svg>`,
    // 9. Sky & clouds minimal photo
    sky: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4A8FE7"/><stop offset="100%" stop-color="#A6D1FF"/></linearGradient></defs>
      <rect width="120" height="120" fill="url(#sk)"/>
      <circle cx="38" cy="76" r="20" fill="#FFFFFF" opacity="0.92"/>
      <circle cx="60" cy="68" r="24" fill="#FFFFFF" opacity="0.95"/>
      <circle cx="84" cy="78" r="18" fill="#FFFFFF" opacity="0.92"/>
      <rect x="20" y="76" width="82" height="20" rx="10" fill="#FFFFFF" opacity="0.94"/>
    </svg>`,
    // 10. Warm terracotta book / journal
    journal: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" fill="#A85B43"/>
      <rect x="30" y="22" width="60" height="76" rx="6" fill="#F8F1E7"/>
      <rect x="30" y="22" width="10" height="76" rx="2" fill="#7D3B28"/>
      <line x1="48" y1="44" x2="78" y2="44" stroke="#C5B5A5" stroke-width="3" stroke-linecap="round"/>
      <line x1="48" y1="56" x2="74" y2="56" stroke="#C5B5A5" stroke-width="3" stroke-linecap="round"/>
      <line x1="48" y1="68" x2="68" y2="68" stroke="#C5B5A5" stroke-width="3" stroke-linecap="round"/>
    </svg>`
  };
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(variants[variant] || variants.sunset);
}

function makeAninditaAvatar() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#E8C9B5"/>
        <stop offset="55%" stop-color="#D4A383"/>
        <stop offset="100%" stop-color="#9F6F54"/>
      </linearGradient>
      <linearGradient id="hijab" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#F7EFE8"/>
        <stop offset="100%" stop-color="#DFCBB8"/>
      </linearGradient>
    </defs>
    <rect width="200" height="200" fill="url(#bg)"/>
    <circle cx="155" cy="38" r="44" fill="rgba(255,255,255,0.14)"/>
    <!-- Warm stylized portrait silhouette -->
    <path d="M35 205 C42 142 66 124 100 124 C134 124 158 142 165 205 Z" fill="#5D463B"/>
    <ellipse cx="100" cy="88" rx="44" ry="48" fill="url(#hijab)"/>
    <ellipse cx="100" cy="89" rx="28" ry="33" fill="#F0CBB1"/>
    <path d="M72 86 Q100 62 128 86" fill="none" stroke="#E7D6C5" stroke-width="6"/>
    <circle cx="90" cy="88" r="2.6" fill="#3D2B22"/>
    <circle cx="110" cy="88" r="2.6" fill="#3D2B22"/>
    <path d="M92 103 Q100 110 108 103" fill="none" stroke="#B66E5E" stroke-width="2.6" stroke-linecap="round"/>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function makeGridCardThumb(title, subtitle, palette, badgeText = '') {
  const [c1, c2, accent] = palette;
  const lines = title.split('\n');
  const tspan = lines.map((l, i) => `<tspan x="50%" dy="${i === 0 ? 0 : 26}">${l}</tspan>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="300" height="400" fill="url(#g)"/>
    <circle cx="250" cy="70" r="95" fill="${accent}" opacity="0.22"/>
    <circle cx="40" cy="340" r="110" fill="#FFFFFF" opacity="0.08"/>
    <rect x="20" y="24" width="260" height="352" rx="14" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>
    ${badgeText ? `<rect x="34" y="42" width="${Math.min(200, badgeText.length * 8.5 + 24)}" height="28" rx="14" fill="rgba(0,0,0,0.34)"/>
    <text x="${34 + Math.min(200, badgeText.length * 8.5 + 24) / 2}" y="60" font-family="-apple-system, Segoe UI, sans-serif" font-size="11" font-weight="700" fill="#FFFFFF" text-anchor="middle" letter-spacing="0.8">${badgeText}</text>` : ''}
    <text x="50%" y="185" font-family="-apple-system, Segoe UI, Roboto, sans-serif" font-size="22" font-weight="800" fill="#FFFFFF" text-anchor="middle">${tspan}</text>
    <line x1="115" y1="265" x2="185" y2="265" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
    <text x="50%" y="294" font-family="-apple-system, Segoe UI, sans-serif" font-size="13" font-weight="500" fill="rgba(255,255,255,0.88)" text-anchor="middle">${subtitle}</text>
    <text x="50%" y="356" font-family="-apple-system, Segoe UI, sans-serif" font-size="11" font-weight="600" fill="rgba(255,255,255,0.65)" text-anchor="middle">@aninditasafitri</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

const DEFAULT_ANINDITA_AVATAR = makeAninditaAvatar();

const DEFAULT_STATE = {
  activeScreen: 'beranda', // 'beranda' | 'profil' | 'reels' | 'post' | 'komentar'
  appName: 'Instadream',
  theme: 'dark', // 'dark' | 'light'
  showStatusBar: true,
  statusTime: '20:09',
  showPhoneBezel: true,
  trackingMarkers: false,
  cleanKeyOverlay: false, // Removes dark gradient scrim over greenscreen in Reels for clean VFX keying

  profile: {
    username: 'aninditasafitri',
    displayName: 'Anindita Safitri',
    verified: false,
    avatarUrl: DEFAULT_ANINDITA_AVATAR,
    isOwnProfile: true,
    showNote: true,
    noteText: 'Persiapan seminar nanti malam 🤍',
    postsCount: '96',
    followersCount: '10,4 RB',
    followingCount: '318',
    showCategory: true,
    category: 'Kreator Digital · Parenting',
    bio: 'Ibu 2 anak • Berbagi cerita tumbuh kembang & parenting realistis 🌿\n3 tahun bertumbuh jadi ibu yang cukup, bukan sempurna 🤍\n🎙️ Pembicara Seminar Parenting | Kerjasama via DM',
    showLink: true,
    linkText: 'linktr.ee/aninditasafitri',
    showProDashboard: true,
    proDashboardText: '284 RB tayangan dalam 30 hari terakhir.',
    activeTab: 'grid', // 'grid' | 'reels' | 'repost' | 'tagged'
    reelsGridGreenscreen: false,
    gridNineFullscreen: false, // 3x3 (9 posts) scaled to fill 100% viewport height when scrolled
    tile1Pinned: false,
    showHighlights: true,
    highlights: [
      { id: 'h1', label: 'Seminar', color1: '#C77D63', color2: '#8B4A38', icon: '🎙️', imageUrl: '' },
      { id: 'h2', label: 'Parenting', color1: '#6D8B74', color2: '#435B48', icon: '🌿', imageUrl: '' },
      { id: 'h3', label: 'Tantrum', color1: '#D9A05B', color2: '#9E692C', icon: '💛', imageUrl: '' },
      { id: 'h4', label: 'MPASI', color1: '#8D7B9B', color2: '#5B4A69', icon: '🥣', imageUrl: '' },
      { id: 'h5', label: 'Q&A Ibu', color1: '#6B8CAE', color2: '#3F5D7D', icon: '💬', imageUrl: '' }
    ]
  },

  beranda: {
    // Notification badge on top-right heart (+99) & DM paper-plane icon
    showNotifBadge: true,
    notifBadgeText: '+99',
    notifShape: 'circle', // 'circle' | 'pill'
    dmBadgeMode: 'pill', // 'pill' | 'dot' | 'none'
    dmBadgeText: '+99',

    // Upload progress bar settings (clean Instadream-native card + 0-100% blue bar)
    showUploadBar: true,
    uploadCardTheme: 'blend', // 'blend' | 'soft' | 'card' | 'custom'
    uploadCardCustomBg: '#121316',
    uploadDoneStyle: 'celebration', // 'celebration' | 'classic'
    uploadTitleText: 'Mengunggah Postingan',
    uploadDoneText: 'Postingan Berhasil Diunggah',
    showPercentage: true,
    uploadProgress: 38,
    uploadDurationSec: 8,
    uploadLoop: false,
    uploadMediaMode: 'greenscreen', // 'greenscreen' | 'bluescreen' | 'custom' | 'placeholder'
    uploadCustomMediaUrl: '',
    uploadCustomMediaType: 'image', // 'image' | 'video'

    // Standalone Upload UI (VFX) screen settings
    uploadVfxBg: 'greenscreen', // 'greenscreen' | 'bluescreen' | 'black'
    uploadVfxPosition: 'center', // 'top' | 'center' | 'bottom'
    uploadVfxScale: 1.08,

    // Main feed post preview below upload bar (Anindita's updating post or feed post)
    feedPostIsAnindita: true,
    feedUsername: 'aninditasafitri',
    feedAudioText: 'Audio asli · aninditasafitri',
    feedMediaMode: 'greenscreen', // 'greenscreen' | 'bluescreen' | 'custom' | 'placeholder'
    feedAspectRatio: '16/9', // '4/5' | '16/9' | '1.85/1' | '1/1'
    feedUploadingPreview: true, // Shows "Preview · Sedang diupload" and hides like/comment counts
    feedPreviewBadgeText: 'PREVIEW · SEDANG DIUPLOAD',
    feedCustomMediaUrl: '',
    feedCustomMediaType: 'image',
    feedCaption: 'Momen kecil yang sering kita lupa rekam… padahal nanti ini yang paling kita rindukan 🤍 #IbuSharenting #ParentingIndonesia',
    feedLikes: '1.284',
    feedCommentsCount: '94',
    feedTimeAgo: 'Sedang memposting...',
    feedDimWhileUploading: false,

    ownStory: {
      hasStory: false,
      mediaMode: 'custom',
      mediaUrl: '',
      mediaType: 'image',
      timeAgo: 'Baru saja',
      caption: 'Persiapan live seminar malam ini 🤍'
    },

    stories: [
      { id: 's1', username: 'bundaceria.id', avatar: makeVariedAvatar('community'), unseen: true, storyMediaMode: 'card', storyMediaUrl: '', storyMediaType: 'image', storyTime: '2j', storyText: 'Jangan lupa ikut seminar Mbak @aninditasafitri malam ini ya Bu! 🌿' },
      { id: 's2', username: 'dr.nadia.spA', avatar: makeVariedAvatar('clinic'), unseen: true, storyMediaMode: 'card', storyMediaUrl: '', storyMediaType: 'image', storyTime: '3j', storyText: 'Q&A Tumbuh Kembang Anak: Tidur cukup kunci emosi anak stabil ✨' },
      { id: 's3', username: 'parentingkita', avatar: makeVariedAvatar('typo', 'PK'), unseen: true, storyMediaMode: 'card', storyMediaUrl: '', storyMediaType: 'image', storyTime: '5j', storyText: 'Rekomendasi konten parenting paling menenangkan minggu ini 🤍' },
      { id: 's4', username: 'mommy.rara', avatar: makeVariedAvatar('coffee'), unseen: true, storyMediaMode: 'card', storyMediaUrl: '', storyMediaType: 'image', storyTime: '6j', storyText: 'Me time sebentar sebelum jemput si kecil sekolah ☕' },
      { id: 's5', username: 'keluargahangat', avatar: makeVariedAvatar('sunset'), unseen: false, storyMediaMode: 'card', storyMediaUrl: '', storyMediaType: 'image', storyTime: '8j', storyText: 'Weekend quality time tanpa gadget di rumah 🌅' },
      { id: 's6', username: 'ibu.senja', avatar: makeVariedAvatar('mountain'), unseen: true, storyMediaMode: 'card', storyMediaUrl: '', storyMediaType: 'image', storyTime: '10j', storyText: 'Belajar sabar lagi hari ini, semangat semua ibu hebat 💪' },
      { id: 's7', username: 'catatankecil.id', avatar: makeVariedAvatar('journal'), unseen: false, storyMediaMode: 'card', storyMediaUrl: '', storyMediaType: 'image', storyTime: '12j', storyText: 'Catatan harian ibu: cukup itu sudah luar biasa 🤍' }
    ]
  },

  reels: {
    mediaMode: 'greenscreen', // 'greenscreen' | 'bluescreen' | 'custom'
    customMediaUrl: '',
    customMediaType: 'video',
    showViewsPill: true,
    viewsCount: '248,6 RB',
    likesCount: '24,8 RB',
    commentsCount: '1.284',
    sharesCount: '8,4 RB',
    liked: true,
    showFollowBtn: false,
    caption: '3 kalimat ajaib saat anak mulai tantrum di tempat umum — dicoba dulu ya Bu, jangan langsung panik 🌿✨ #ParentingTips #IbuSharenting',
    audioLabel: 'Audio asli · aninditasafitri',
    showBottomNav: true
  },

  seminarPost: {
    mediaMode: 'poster', // 'poster' | 'custom' | 'greenscreen' | 'bluescreen'
    customMediaUrl: '',
    aspectRatio: '4/5', // '4/5' | '1/1' | '4/3'
    location: 'Jakarta, Indonesia · Live via ZMEET',
    likesIconText: '1.842',
    likesCount: '1.842 suka',
    liked: false,
    saved: false,
    commentsTotal: '148',
    sharesCount: '86',
    timeAgo: '2 jam yang lalu',
    caption: 'Akhirnya bisa ketemu Ibu-Ibu secara live lagi! 🤍\n\nDi Seminar Parenting kali ini aku bakal bahas tuntas soal “Mengelola Emosi Dalam Mendidik Anak” — cara tetap tenang menghadapi dinamika anak sehari-hari tanpa rasa bersalah.\n\n🗓️ Sabtu, 14 Desember 2026 · 19.30 WIB\n📍 Live via ZMEET (Kuota Terbatas)\n🔗 Daftar lewat link di bio atau scan QR ya, Bu!\n\n#SeminarParenting #ParentingIndonesia #AninditaSafitri #MengelolaEmosi',
    // Built-in editable Indonesian Webinar Poster fields (following reference layout)
    posterTag: 'Kelas Parenting · Seri Keluarga Bahagia',
    posterTitleLine1: 'Seminar Parenting:',
    posterTitleLine2: 'Mengelola Emosi',
    posterTitleLine3: 'Dalam Mendidik Anak',
    posterPlatform: 'ZMEET',
    posterDate: 'Sabtu, 14 Desember 2026',
    posterTime: 'Pukul 19.30 - 21.00 WIB',
    posterPriceLabel: 'Investasi Kelas',
    posterPriceVal: 'IDR 100.000',
    posterQuotaLabel: 'Kursi Terbatas untuk',
    posterQuotaVal: '50 Peserta',
    posterBenefit1: 'E-sertifikat',
    posterBenefit2: 'Rekaman ZMEET dan Materi .pdf',
    posterBenefit3: 'Ilmu yang bermanfaat',
    posterLink: 'bit.ly/SeminarAnindita',
    posterSpeaker: 'Anindita Safitri',
    posterSpeakerRole: 'Content Creator & Praktisi Parenting',
    posterSpeakerPhoto: '',
    posterQrUrl: '',
    posterFooter: '@aninditasafitri | www.aninditasafitri.id',
    posterTheme: 'purple', // 'purple' | 'teal' | 'terracotta' | 'navy' | 'custom'
    posterCustomBg: '#6B3FA0',
    posterCustomAccent: '#FDE047',
    posterCustomPlate: '#22B8CF',
    posterCustomText: '#FFFFFF'
  },

  comments: {
    backdropMode: 'greenscreen', // 'greenscreen' | 'poster' | 'reels' | 'dark' | 'fullscreen'
    emptyState: false,
    sheetTitle: 'Komentar',
    replyingAs: 'aninditasafitri',
    autoPlayIntervalMs: 1200,
    list: [
      {
        id: 'c1',
        username: 'dina.maharani',
        avatar: makeVariedAvatar('floral'),
        verified: false,
        text: 'MasyaAllah Mbak Anindita!! Barusan langsung daftar seminarnya, dari 2 tahun lalu selalu ikutin konten Mbak 😭🤍',
        time: '12m',
        likes: '86',
        liked: false,
        likedByCreator: true,
        pinned: true,
        replies: [
          {
            id: 'r1',
            username: 'aninditasafitri',
            isCreator: true,
            text: '@dina.maharani Makasih banyak ya Bu Dinaa 🤍 Sampai ketemu di Zoom nanti!',
            time: '8m',
            likes: '24'
          }
        ]
      },
      {
        id: 'c2',
        username: 'bundaraya_id',
        avatar: makeVariedAvatar('sky'),
        verified: false,
        text: 'Kontennya selalu menenangkan banget buat ibu baru kayak aku. Tips tantrum yang kemarin langsung berhasil ke anakku ❤️👏',
        time: '27m',
        likes: '142',
        liked: true,
        likedByCreator: true,
        pinned: false,
        replies: []
      },
      {
        id: 'c3',
        username: 'siska.puspita',
        avatar: makeVariedAvatar('coffee'),
        verified: false,
        text: 'Kak Anindita, seminarnya ada rekamannya gak ya kalau semisal anakku rewel pas jam segitu? 🥺',
        time: '41m',
        likes: '53',
        liked: false,
        likedByCreator: false,
        pinned: false,
        replies: [
          {
            id: 'r2',
            username: 'aninditasafitri',
            isCreator: true,
            text: '@siska.puspita Ada rekamannya kok Bu, bisa ditonton ulang selama 14 hari ya 🌿',
            time: '35m',
            likes: '31'
          }
        ]
      },
      {
        id: 'c4',
        username: 'mamak.kecil',
        avatar: makeVariedAvatar('camera'),
        verified: false,
        text: 'Baru nemu akun ini dari Reels yang viral kemarin, langsung scroll sampai bawah! Keren banget konsisten 3 tahun 🔥🙌',
        time: '1j',
        likes: '64',
        liked: false,
        likedByCreator: false,
        pinned: false,
        replies: []
      },
      {
        id: 'c5',
        username: 'rina.kurnia91',
        avatar: makeVariedAvatar('sunset'),
        verified: false,
        text: 'Izin nanya Mbak, apakah aman kalau sering rekam momen anak pas lagi nangis buat konten edukasi? Penasaran banget gimana batasannya 🙏',
        time: '1j',
        likes: '198',
        liked: false,
        likedByCreator: false,
        pinned: false,
        replies: []
      },
      {
        id: 'c6',
        username: 'tania_wijaya',
        avatar: makeVariedAvatar('journal'),
        verified: false,
        text: 'Udah daftar bareng suami!! Gak sabar belajar bareng Mbak Anindita 😍✨',
        time: '2j',
        likes: '41',
        liked: false,
        likedByCreator: true,
        pinned: false,
        replies: []
      }
    ]
  },

  // Pop-Up Separate Assets (VFX Motion Graphics)
  popupVfx: {
    assetType: 'notif_love', // 'notif_love' | 'notif_dm' | 'views_badge' | 'comment_card' | 'comment_cascade' | 'follower_card' | 'upload_bar'
    animStyle: 'bounce', // 'bounce' | 'slide_up' | 'zoom' | 'pulse'
    bgMode: 'greenscreen', // 'greenscreen' | 'bluescreen' | 'black' | 'transparent'
    position: 'center', // 'top' | 'center' | 'bottom'
    scale: 1.15,
    commentId: 'c1',
    cascadeIntervalMs: 850,
    cascadeTotalSec: 7.0,
    cascadeOutStyle: 'fade_left', // 'fade_left' | 'collapse_point'
    notifLikes: '1,4 RB',
    notifComments: '148',
    notifFollows: '86',
    dmSender: 'seminar.parenting.id',
    dmText: 'Mbak Anindita, izin undang jadi pembicara utama bulan depan ya 🙏',
    followerLabel: '10,4 RB Pengikut'
  },

  // VFX Studio Compositor & Motion Tracker (Match-Footage Layout, 3D Perspective, Tracking & Emerge Origin)
  vfxStudio: {
    canvasPreset: '4k_16x9', // 'match_footage' | '4k_dci_flat' | '4k_16x9' | '4k_9x16' | '1080p_16x9'
    footageWidth: 1920,
    footageHeight: 1080,
    footageDuration: 8.0,
    footageName: '',
    vfxBgMode: 'greenscreen', // 'greenscreen' | 'bluescreen' | 'black' | 'transparent'
    showFootageBg: true,
    showTrackGuides: true,
    cursorTool: 'move_layer', // 'move_layer' | 'set_origin' | 'set_track1' | 'set_track2'
    selectedLayerId: 'vl1',
    activeTrackerId: 't1',
    trackers: [
      {
        id: 't1',
        name: 'Track #1 · Gerakan HP',
        color: '#38bdf8',
        keyframes: [{ time: 0, x: 50, y: 62 }]
      },
      {
        id: 't2',
        name: 'Track #2 · Subjek / Objek',
        color: '#facc15',
        keyframes: [{ time: 0, x: 32, y: 42 }]
      }
    ],
    layers: [
      {
        id: 'vl1',
        name: 'Notif Love · Komen · Follow',
        assetType: 'notif_love',
        visible: true,
        x: 56,
        y: 34,
        scale: 1.0,
        opacity: 1.0,
        perspective: 750,
        rotX: -6,
        rotY: -12,
        rotZ: -2,
        trackerId: 't1',
        anchorTime: 0,
        startTime: 0.6,
        endTime: 6.5,
        animDuration: 0.45,
        animStyle: 'spring',
        originX: 50,
        originY: 62,
        originFollowsTrack: true,
        commentId: 'c1'
      },
      {
        id: 'vl2',
        name: 'DM Toast · Undangan Seminar',
        assetType: 'notif_dm',
        visible: true,
        x: 68,
        y: 48,
        scale: 0.92,
        opacity: 1.0,
        perspective: 800,
        rotX: 4,
        rotY: -10,
        rotZ: 1,
        trackerId: 't1',
        anchorTime: 0,
        startTime: 1.4,
        endTime: 7.2,
        animDuration: 0.45,
        animStyle: 'spring',
        originX: 50,
        originY: 62,
        originFollowsTrack: true,
        commentId: 'c1'
      }
    ]
  },

  // Automated Scene Sequence Config (10-Phase Deterministic Virtual Clock)
  sequence: {
    berandaHoldSec: 2.5,
    playUploadInSequence: false,
    uploadStartPct: 0,
    uploadEndPct: 100,
    transBerandaToProfSec: 0.6,
    profileHoldSec: 3.0,
    profileScrollSec: 2.5,
    profileGridHoldSec: 2.0,
    transOpenPostSec: 0.6,
    postTarget: 'seminar', // 'seminar' | 'reels'
    postHoldSec: 2.5,
    transOpenCommentsSec: 0.6,
    commentsScrollSec: 2.8,
    commentsTargetId: 'c4',
    commentsEndHoldSec: 3.0
  },

  // Grid archive tiles (Tile #1 = Seminar Photo; g2..g12 default to full Video/Reels, editable per tile)
  gridItems: [
    { id: 'g2', type: 'reels', views: '248 RB', pinned: false, title: '3 Kalimat Ajaib\nSaat Anak Tantrum', subtitle: 'Simpan buat nanti Bu 🌿', palette: ['#5A7D6C', '#2B4237', '#D6E8D5'], badge: 'REELS VIRAL' },
    { id: 'g3', type: 'reels', views: '184 RB', pinned: false, title: 'Rutinitas Malam\nTanpa Drama', subtitle: 'Jam 8 sudah tidur tenang', palette: ['#8A6454', '#4A3127', '#F2D0BE'], badge: 'PARENTING' },
    { id: 'g4', type: 'reels', views: '142 RB', pinned: false, title: '5 Tanda Ibu\nSedang Burnout', subtitle: 'Tonton sampai habis 🤍', palette: ['#6D6487', '#38324B', '#DFD6F5'], badge: 'EDUKASI' },
    { id: 'g5', type: 'reels', views: '312 RB', pinned: false, title: 'Kenapa Aku Mulai\nBerbagi Cerita Ibu', subtitle: 'Refleksi 3 Tahun 🤍', palette: ['#A67458', '#5E3B28', '#FCE0CE'], badge: 'SHARENTING' },
    { id: 'g6', type: 'reels', views: '129 RB', pinned: false, title: 'Cara Bilang “Tidak”\nTanpa Membentak', subtitle: 'Gentle Parenting', palette: ['#4A6E7D', '#233942', '#C5E6F2'], badge: 'TIPS IBU' },
    { id: 'g7', type: 'reels', views: '105 RB', pinned: false, title: 'Menu MPASI\nAnti GTM 7 Hari', subtitle: 'Resep simpel 15 menit', palette: ['#9B7C4B', '#574221', '#F7E2B8'], badge: 'MPASI' },
    { id: 'g8', type: 'reels', views: '96,4 RB', pinned: false, title: 'Screen Time Anak:\nBatas Aman?', subtitle: 'Pengalaman di rumah', palette: ['#7B5668', '#402733', '#F2C9DD'], badge: 'DIGITAL' },
    { id: 'g9', type: 'reels', views: '118 RB', pinned: false, title: 'Ibu yang Cukup,\nBukan Sempurna', subtitle: 'Catatan pagi ☀️', palette: ['#617A63', '#304032', '#D4E8D6'], badge: 'QUOTE' },
    { id: 'g10', type: 'reels', views: '156 RB', pinned: false, title: 'POV: Di Balik Layar\nKonten Ibu 2 Anak', subtitle: 'Realita syuting di rumah', palette: ['#8B5E4B', '#4A2C20', '#F5D5C6'], badge: 'BTS' },
    { id: 'g11', type: 'reels', views: '88,2 RB', pinned: false, title: 'Ayah Juga Butuh\nRuang Belajar', subtitle: 'Ngobrol bareng pasangan', palette: ['#4E657A', '#263442', '#C7DCF0'], badge: 'KELUARGA' },
    { id: 'g12', type: 'reels', views: '94,1 RB', pinned: false, title: 'Checklist Persiapan\nAnak Masuk PAUD', subtitle: 'Simpan video ini ✓', palette: ['#7A7551', '#403D25', '#EBE6C3'], badge: 'CHECKLIST' }
  ]
};

// Pre-generate data URIs for grid items
DEFAULT_STATE.gridItems.forEach((item) => {
  item.thumbUrl = makeGridCardThumb(item.title, item.subtitle, item.palette, item.badge);
});

// === BAKED_USER_PROJECT_START ===
(function applyBakedUserProject() {
  const baked = {"activeScreen":"beranda","appName":"Instadream","theme":"dark","showStatusBar":true,"statusTime":"20:09","showPhoneBezel":true,"trackingMarkers":false,"cleanKeyOverlay":false,"profile":{"username":"aninditasafitri","displayName":"Anindita Safitri","verified":false,"avatarUrl":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20200%22%3E%0A%20%20%20%20%3Cdefs%3E%0A%20%20%20%20%20%20%3ClinearGradient%20id%3D%22bg%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23E8C9B5%22%2F%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23D4A383%22%2F%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%239F6F54%22%2F%3E%0A%20%20%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%20%20%20%20%3ClinearGradient%20id%3D%22hijab%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%220%25%22%20y2%3D%22100%25%22%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23F7EFE8%22%2F%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23DFCBB8%22%2F%3E%0A%20%20%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%20%20%3C%2Fdefs%3E%0A%20%20%20%20%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22url(%23bg)%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%22155%22%20cy%3D%2238%22%20r%3D%2244%22%20fill%3D%22rgba(255%2C255%2C255%2C0.14)%22%2F%3E%0A%20%20%20%20%3C!--%20Warm%20stylized%20portrait%20silhouette%20--%3E%0A%20%20%20%20%3Cpath%20d%3D%22M35%20205%20C42%20142%2066%20124%20100%20124%20C134%20124%20158%20142%20165%20205%20Z%22%20fill%3D%22%235D463B%22%2F%3E%0A%20%20%20%20%3Cellipse%20cx%3D%22100%22%20cy%3D%2288%22%20rx%3D%2244%22%20ry%3D%2248%22%20fill%3D%22url(%23hijab)%22%2F%3E%0A%20%20%20%20%3Cellipse%20cx%3D%22100%22%20cy%3D%2289%22%20rx%3D%2228%22%20ry%3D%2233%22%20fill%3D%22%23F0CBB1%22%2F%3E%0A%20%20%20%20%3Cpath%20d%3D%22M72%2086%20Q100%2062%20128%2086%22%20fill%3D%22none%22%20stroke%3D%22%23E7D6C5%22%20stroke-width%3D%226%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%2290%22%20cy%3D%2288%22%20r%3D%222.6%22%20fill%3D%22%233D2B22%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%22110%22%20cy%3D%2288%22%20r%3D%222.6%22%20fill%3D%22%233D2B22%22%2F%3E%0A%20%20%20%20%3Cpath%20d%3D%22M92%20103%20Q100%20110%20108%20103%22%20fill%3D%22none%22%20stroke%3D%22%23B66E5E%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%3C%2Fsvg%3E","isOwnProfile":true,"showNote":true,"noteText":"Persiapan seminar nanti malam 🤍","postsCount":"96","followersCount":"10,4 RB","followingCount":"318","showCategory":true,"category":"Kreator Digital · Parenting","bio":"Ibu 2 anak • Berbagi cerita tumbuh kembang & parenting realistis 🌿\n3 tahun bertumbuh jadi ibu yang cukup, bukan sempurna 🤍\n🎙️ Pembicara Seminar Parenting | Kerjasama via DM","showLink":true,"linkText":"linktr.ee/aninditasafitri","showProDashboard":true,"proDashboardText":"284 RB tayangan dalam 30 hari terakhir.","activeTab":"grid","reelsGridGreenscreen":false,"gridNineFullscreen":false,"tile1Pinned":false,"showHighlights":true,"highlights":[{"id":"h1","label":"Seminar","color1":"#C77D63","color2":"#8B4A38","icon":"🎙️","imageUrl":""},{"id":"h2","label":"Parenting","color1":"#6D8B74","color2":"#435B48","icon":"🌿","imageUrl":""},{"id":"h3","label":"Tantrum","color1":"#D9A05B","color2":"#9E692C","icon":"💛","imageUrl":""},{"id":"h4","label":"MPASI","color1":"#8D7B9B","color2":"#5B4A69","icon":"🥣","imageUrl":""},{"id":"h5","label":"Q&A Ibu","color1":"#6B8CAE","color2":"#3F5D7D","icon":"💬","imageUrl":""}]},"beranda":{"showNotifBadge":true,"notifBadgeText":"+99","notifShape":"circle","dmBadgeMode":"pill","dmBadgeText":"+99","showUploadBar":true,"uploadCardTheme":"blend","uploadCardCustomBg":"#121316","uploadDoneStyle":"celebration","uploadTitleText":"Mengunggah Postingan","uploadDoneText":"Postingan Berhasil Diunggah","showPercentage":true,"uploadProgress":38,"uploadDurationSec":8,"uploadLoop":false,"uploadMediaMode":"greenscreen","uploadCustomMediaUrl":"","uploadCustomMediaType":"image","uploadVfxBg":"greenscreen","uploadVfxPosition":"center","uploadVfxScale":1.08,"feedPostIsAnindita":true,"feedUsername":"aninditasafitri","feedAudioText":"Audio asli · aninditasafitri","feedMediaMode":"greenscreen","feedAspectRatio":"16/9","feedUploadingPreview":true,"feedPreviewBadgeText":"PREVIEW · SEDANG DIUPLOAD","feedCustomMediaUrl":"","feedCustomMediaType":"image","feedCaption":"Momen kecil yang sering kita lupa rekam… padahal nanti ini yang paling kita rindukan 🤍 #IbuSharenting #ParentingIndonesia","feedLikes":"1.284","feedCommentsCount":"94","feedTimeAgo":"Sedang memposting...","feedDimWhileUploading":false,"ownStory":{"hasStory":false,"mediaMode":"custom","mediaUrl":"","mediaType":"image","timeAgo":"Baru saja","caption":"Persiapan live seminar malam ini 🤍"},"stories":[{"id":"s1","username":"bundaceria.id","avatar":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%0A%20%20%20%20%20%20%3Crect%20width%3D%22120%22%20height%3D%22120%22%20fill%3D%22%23F4EFE6%22%2F%3E%0A%20%20%20%20%20%20%3Crect%20x%3D%2214%22%20y%3D%2214%22%20width%3D%2292%22%20height%3D%2292%22%20rx%3D%2218%22%20fill%3D%22none%22%20stroke%3D%22%234D6A57%22%20stroke-width%3D%224%22%2F%3E%0A%20%20%20%20%20%20%3Cpath%20d%3D%22M60%2034%20C44%2048%2044%2074%2060%2086%20C76%2074%2076%2048%2060%2034%20Z%22%20fill%3D%22%234D6A57%22%2F%3E%0A%20%20%20%20%20%20%3Cpath%20d%3D%22M40%2052%20C48%2064%2056%2072%2060%2086%22%20fill%3D%22none%22%20stroke%3D%22%23F4EFE6%22%20stroke-width%3D%222.5%22%2F%3E%0A%20%20%20%20%3C%2Fsvg%3E","unseen":true,"storyMediaMode":"card","storyMediaUrl":"","storyMediaType":"image","storyTime":"2j","storyText":"Jangan lupa ikut seminar Mbak @aninditasafitri malam ini ya Bu! 🌿"},{"id":"s2","username":"dr.nadia.spA","avatar":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%0A%20%20%20%20%20%20%3Crect%20width%3D%22120%22%20height%3D%22120%22%20fill%3D%22%23EFF6F6%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2246%22%20fill%3D%22%232A7B7E%22%2F%3E%0A%20%20%20%20%20%20%3Crect%20x%3D%2252%22%20y%3D%2234%22%20width%3D%2216%22%20height%3D%2252%22%20rx%3D%224%22%20fill%3D%22%23FFFFFF%22%2F%3E%0A%20%20%20%20%20%20%3Crect%20x%3D%2234%22%20y%3D%2252%22%20width%3D%2252%22%20height%3D%2216%22%20rx%3D%224%22%20fill%3D%22%23FFFFFF%22%2F%3E%0A%20%20%20%20%3C%2Fsvg%3E","unseen":true,"storyMediaMode":"card","storyMediaUrl":"","storyMediaType":"image","storyTime":"3j","storyText":"Q&A Tumbuh Kembang Anak: Tidur cukup kunci emosi anak stabil ✨"},{"id":"s3","username":"parentingkita","avatar":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%0A%20%20%20%20%20%20%3Crect%20width%3D%22120%22%20height%3D%22120%22%20fill%3D%22%231E242B%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2246%22%20fill%3D%22none%22%20stroke%3D%22%23E0B084%22%20stroke-width%3D%222.5%22%2F%3E%0A%20%20%20%20%20%20%3Ctext%20x%3D%2260%22%20y%3D%2271%22%20font-family%3D%22Georgia%2C%20serif%22%20font-size%3D%2234%22%20font-weight%3D%22700%22%20fill%3D%22%23E0B084%22%20text-anchor%3D%22middle%22%3EPK%3C%2Ftext%3E%0A%20%20%20%20%3C%2Fsvg%3E","unseen":true,"storyMediaMode":"card","storyMediaUrl":"","storyMediaType":"image","storyTime":"5j","storyText":"Rekomendasi konten parenting paling menenangkan minggu ini 🤍"},{"id":"s4","username":"mommy.rara","avatar":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%0A%20%20%20%20%20%20%3Crect%20width%3D%22120%22%20height%3D%22120%22%20fill%3D%22%23D9C8B4%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2262%22%20cy%3D%2262%22%20r%3D%2236%22%20fill%3D%22%23F8F5F0%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2262%22%20cy%3D%2262%22%20r%3D%2228%22%20fill%3D%22%235C3A21%22%2F%3E%0A%20%20%20%20%20%20%3Cpath%20d%3D%22M52%2054%20Q62%2046%2072%2054%20Q62%2066%2052%2054%20Z%22%20fill%3D%22%23E8D5BE%22%20opacity%3D%220.85%22%2F%3E%0A%20%20%20%20%20%20%3Crect%20x%3D%2294%22%20y%3D%2256%22%20width%3D%2214%22%20height%3D%2211%22%20rx%3D%225%22%20fill%3D%22%23F8F5F0%22%2F%3E%0A%20%20%20%20%3C%2Fsvg%3E","unseen":true,"storyMediaMode":"card","storyMediaUrl":"","storyMediaType":"image","storyTime":"6j","storyText":"Me time sebentar sebelum jemput si kecil sekolah ☕"},{"id":"s5","username":"keluargahangat","avatar":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%0A%20%20%20%20%20%20%3Cdefs%3E%3ClinearGradient%20id%3D%22s%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%232E4359%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23D97E6A%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23F2C08D%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%0A%20%20%20%20%20%20%3Crect%20width%3D%22120%22%20height%3D%22120%22%20fill%3D%22url(%23s)%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2264%22%20r%3D%2220%22%20fill%3D%22%23FFE6B3%22%20opacity%3D%220.9%22%2F%3E%0A%20%20%20%20%20%20%3Cpath%20d%3D%22M0%2078%20Q30%2072%2060%2078%20T120%2076%20L120%20120%20L0%20120%20Z%22%20fill%3D%22%231F2E3D%22%2F%3E%0A%20%20%20%20%20%20%3Cpath%20d%3D%22M0%2092%20Q40%2087%2080%2093%20T120%2090%20L120%20120%20L0%20120%20Z%22%20fill%3D%22%2316212C%22%2F%3E%0A%20%20%20%20%3C%2Fsvg%3E","unseen":false,"storyMediaMode":"card","storyMediaUrl":"","storyMediaType":"image","storyTime":"8j","storyText":"Weekend quality time tanpa gadget di rumah 🌅"},{"id":"s6","username":"ibu.senja","avatar":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%0A%20%20%20%20%20%20%3Cdefs%3E%3ClinearGradient%20id%3D%22m%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2387A4B8%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23DCE6ED%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%0A%20%20%20%20%20%20%3Crect%20width%3D%22120%22%20height%3D%22120%22%20fill%3D%22url(%23m)%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2288%22%20cy%3D%2230%22%20r%3D%2210%22%20fill%3D%22%23FFF7D6%22%2F%3E%0A%20%20%20%20%20%20%3Cpolygon%20points%3D%220%2C120%2038%2C54%2078%2C120%22%20fill%3D%22%234B6678%22%2F%3E%0A%20%20%20%20%20%20%3Cpolygon%20points%3D%2244%2C120%2084%2C46%20120%2C120%22%20fill%3D%22%23324857%22%2F%3E%0A%20%20%20%20%3C%2Fsvg%3E","unseen":true,"storyMediaMode":"card","storyMediaUrl":"","storyMediaType":"image","storyTime":"10j","storyText":"Belajar sabar lagi hari ini, semangat semua ibu hebat 💪"},{"id":"s7","username":"catatankecil.id","avatar":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%0A%20%20%20%20%20%20%3Crect%20width%3D%22120%22%20height%3D%22120%22%20fill%3D%22%23A85B43%22%2F%3E%0A%20%20%20%20%20%20%3Crect%20x%3D%2230%22%20y%3D%2222%22%20width%3D%2260%22%20height%3D%2276%22%20rx%3D%226%22%20fill%3D%22%23F8F1E7%22%2F%3E%0A%20%20%20%20%20%20%3Crect%20x%3D%2230%22%20y%3D%2222%22%20width%3D%2210%22%20height%3D%2276%22%20rx%3D%222%22%20fill%3D%22%237D3B28%22%2F%3E%0A%20%20%20%20%20%20%3Cline%20x1%3D%2248%22%20y1%3D%2244%22%20x2%3D%2278%22%20y2%3D%2244%22%20stroke%3D%22%23C5B5A5%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%20%20%20%20%3Cline%20x1%3D%2248%22%20y1%3D%2256%22%20x2%3D%2274%22%20y2%3D%2256%22%20stroke%3D%22%23C5B5A5%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%20%20%20%20%3Cline%20x1%3D%2248%22%20y1%3D%2268%22%20x2%3D%2268%22%20y2%3D%2268%22%20stroke%3D%22%23C5B5A5%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%20%20%3C%2Fsvg%3E","unseen":false,"storyMediaMode":"card","storyMediaUrl":"","storyMediaType":"image","storyTime":"12j","storyText":"Catatan harian ibu: cukup itu sudah luar biasa 🤍"}]},"reels":{"mediaMode":"greenscreen","customMediaUrl":"","customMediaType":"video","showViewsPill":true,"viewsCount":"248,6 RB","likesCount":"24,8 RB","commentsCount":"1.284","sharesCount":"8,4 RB","liked":true,"showFollowBtn":false,"caption":"3 kalimat ajaib saat anak mulai tantrum di tempat umum — dicoba dulu ya Bu, jangan langsung panik 🌿✨ #ParentingTips #IbuSharenting","audioLabel":"Audio asli · aninditasafitri","showBottomNav":true},"seminarPost":{"mediaMode":"poster","customMediaUrl":"","aspectRatio":"4/5","location":"Jakarta, Indonesia · Live via ZMEET","likesIconText":"1.842","likesCount":"1.842 suka","liked":false,"saved":false,"commentsTotal":"148","sharesCount":"86","timeAgo":"2 jam yang lalu","caption":"Akhirnya bisa ketemu Ibu-Ibu secara live lagi! 🤍\n\nDi Seminar Parenting kali ini aku bakal bahas tuntas soal “Mengelola Emosi Dalam Mendidik Anak” — cara tetap tenang menghadapi dinamika anak sehari-hari tanpa rasa bersalah.\n\n🗓️ Sabtu, 14 Desember 2026 · 19.30 WIB\n📍 Live via ZMEET (Kuota Terbatas)\n🔗 Daftar lewat link di bio atau scan QR ya, Bu!\n\n#SeminarParenting #ParentingIndonesia #AninditaSafitri #MengelolaEmosi","posterTag":"Kelas Parenting · Seri Keluarga Bahagia","posterTitleLine1":"Seminar Parenting:","posterTitleLine2":"Mengelola Emosi","posterTitleLine3":"Dalam Mendidik Anak","posterPlatform":"ZMEET","posterDate":"Sabtu, 14 Desember 2026","posterTime":"Pukul 19.30 - 21.00 WIB","posterPriceLabel":"Investasi Kelas","posterPriceVal":"IDR 100.000","posterQuotaLabel":"Kursi Terbatas untuk","posterQuotaVal":"50 Peserta","posterBenefit1":"E-sertifikat","posterBenefit2":"Rekaman ZMEET dan Materi .pdf","posterBenefit3":"Ilmu yang bermanfaat","posterLink":"bit.ly/SeminarAnindita","posterSpeaker":"Anindita Safitri","posterSpeakerRole":"Content Creator & Praktisi Parenting","posterSpeakerPhoto":"","posterQrUrl":"","posterFooter":"@aninditasafitri | www.aninditasafitri.id","posterTheme":"purple","posterCustomBg":"#6B3FA0","posterCustomAccent":"#FDE047","posterCustomPlate":"#22B8CF","posterCustomText":"#FFFFFF"},"comments":{"backdropMode":"greenscreen","emptyState":false,"sheetTitle":"Komentar","replyingAs":"aninditasafitri","autoPlayIntervalMs":1200,"list":[{"id":"c1","username":"dina.maharani","avatar":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%0A%20%20%20%20%20%20%3Crect%20width%3D%22120%22%20height%3D%22120%22%20fill%3D%22%23F6E6E8%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2240%22%20r%3D%2214%22%20fill%3D%22%23D98A99%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2279%22%20cy%3D%2254%22%20r%3D%2214%22%20fill%3D%22%23E39CA9%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2272%22%20cy%3D%2276%22%20r%3D%2214%22%20fill%3D%22%23D98A99%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2248%22%20cy%3D%2276%22%20r%3D%2214%22%20fill%3D%22%23E39CA9%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2241%22%20cy%3D%2254%22%20r%3D%2214%22%20fill%3D%22%23D98A99%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2211%22%20fill%3D%22%23F5C96B%22%2F%3E%0A%20%20%20%20%3C%2Fsvg%3E","verified":false,"text":"MasyaAllah Mbak Anindita!! Barusan langsung daftar seminarnya, dari 2 tahun lalu selalu ikutin konten Mbak 😭🤍","time":"12m","likes":"86","liked":false,"likedByCreator":true,"pinned":true,"replies":[{"id":"r1","username":"aninditasafitri","isCreator":true,"text":"@dina.maharani Makasih banyak ya Bu Dinaa 🤍 Sampai ketemu di Zoom nanti!","time":"8m","likes":"24"}]},{"id":"c2","username":"bundaraya_id","avatar":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%0A%20%20%20%20%20%20%3Cdefs%3E%3ClinearGradient%20id%3D%22sk%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%234A8FE7%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23A6D1FF%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%0A%20%20%20%20%20%20%3Crect%20width%3D%22120%22%20height%3D%22120%22%20fill%3D%22url(%23sk)%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2238%22%20cy%3D%2276%22%20r%3D%2220%22%20fill%3D%22%23FFFFFF%22%20opacity%3D%220.92%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2268%22%20r%3D%2224%22%20fill%3D%22%23FFFFFF%22%20opacity%3D%220.95%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2284%22%20cy%3D%2278%22%20r%3D%2218%22%20fill%3D%22%23FFFFFF%22%20opacity%3D%220.92%22%2F%3E%0A%20%20%20%20%20%20%3Crect%20x%3D%2220%22%20y%3D%2276%22%20width%3D%2282%22%20height%3D%2220%22%20rx%3D%2210%22%20fill%3D%22%23FFFFFF%22%20opacity%3D%220.94%22%2F%3E%0A%20%20%20%20%3C%2Fsvg%3E","verified":false,"text":"Kontennya selalu menenangkan banget buat ibu baru kayak aku. Tips tantrum yang kemarin langsung berhasil ke anakku ❤️👏","time":"27m","likes":"142","liked":true,"likedByCreator":true,"pinned":false,"replies":[]},{"id":"c3","username":"siska.puspita","avatar":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%0A%20%20%20%20%20%20%3Crect%20width%3D%22120%22%20height%3D%22120%22%20fill%3D%22%23D9C8B4%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2262%22%20cy%3D%2262%22%20r%3D%2236%22%20fill%3D%22%23F8F5F0%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2262%22%20cy%3D%2262%22%20r%3D%2228%22%20fill%3D%22%235C3A21%22%2F%3E%0A%20%20%20%20%20%20%3Cpath%20d%3D%22M52%2054%20Q62%2046%2072%2054%20Q62%2066%2052%2054%20Z%22%20fill%3D%22%23E8D5BE%22%20opacity%3D%220.85%22%2F%3E%0A%20%20%20%20%20%20%3Crect%20x%3D%2294%22%20y%3D%2256%22%20width%3D%2214%22%20height%3D%2211%22%20rx%3D%225%22%20fill%3D%22%23F8F5F0%22%2F%3E%0A%20%20%20%20%3C%2Fsvg%3E","verified":false,"text":"Kak Anindita, seminarnya ada rekamannya gak ya kalau semisal anakku rewel pas jam segitu? 🥺","time":"41m","likes":"53","liked":false,"likedByCreator":false,"pinned":false,"replies":[{"id":"r2","username":"aninditasafitri","isCreator":true,"text":"@siska.puspita Ada rekamannya kok Bu, bisa ditonton ulang selama 14 hari ya 🌿","time":"35m","likes":"31"}]},{"id":"c4","username":"mamak.kecil","avatar":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%0A%20%20%20%20%20%20%3Crect%20width%3D%22120%22%20height%3D%22120%22%20fill%3D%22%233B424C%22%2F%3E%0A%20%20%20%20%20%20%3Crect%20x%3D%2224%22%20y%3D%2236%22%20width%3D%2272%22%20height%3D%2250%22%20rx%3D%2210%22%20fill%3D%22%23E9ECEF%22%2F%3E%0A%20%20%20%20%20%20%3Crect%20x%3D%2244%22%20y%3D%2228%22%20width%3D%2232%22%20height%3D%2210%22%20rx%3D%224%22%20fill%3D%22%23CED4DA%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2261%22%20r%3D%2216%22%20fill%3D%22%23212529%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2261%22%20r%3D%229%22%20fill%3D%22%23495057%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2282%22%20cy%3D%2246%22%20r%3D%224%22%20fill%3D%22%23E03131%22%2F%3E%0A%20%20%20%20%3C%2Fsvg%3E","verified":false,"text":"Baru nemu akun ini dari Reels yang viral kemarin, langsung scroll sampai bawah! Keren banget konsisten 3 tahun 🔥🙌","time":"1j","likes":"64","liked":false,"likedByCreator":false,"pinned":false,"replies":[]},{"id":"c5","username":"rina.kurnia91","avatar":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%0A%20%20%20%20%20%20%3Cdefs%3E%3ClinearGradient%20id%3D%22s%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%232E4359%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23D97E6A%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23F2C08D%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%0A%20%20%20%20%20%20%3Crect%20width%3D%22120%22%20height%3D%22120%22%20fill%3D%22url(%23s)%22%2F%3E%0A%20%20%20%20%20%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2264%22%20r%3D%2220%22%20fill%3D%22%23FFE6B3%22%20opacity%3D%220.9%22%2F%3E%0A%20%20%20%20%20%20%3Cpath%20d%3D%22M0%2078%20Q30%2072%2060%2078%20T120%2076%20L120%20120%20L0%20120%20Z%22%20fill%3D%22%231F2E3D%22%2F%3E%0A%20%20%20%20%20%20%3Cpath%20d%3D%22M0%2092%20Q40%2087%2080%2093%20T120%2090%20L120%20120%20L0%20120%20Z%22%20fill%3D%22%2316212C%22%2F%3E%0A%20%20%20%20%3C%2Fsvg%3E","verified":false,"text":"Izin nanya Mbak, apakah aman kalau sering rekam momen anak pas lagi nangis buat konten edukasi? Penasaran banget gimana batasannya 🙏","time":"1j","likes":"198","liked":false,"likedByCreator":false,"pinned":false,"replies":[]},{"id":"c6","username":"tania_wijaya","avatar":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%0A%20%20%20%20%20%20%3Crect%20width%3D%22120%22%20height%3D%22120%22%20fill%3D%22%23A85B43%22%2F%3E%0A%20%20%20%20%20%20%3Crect%20x%3D%2230%22%20y%3D%2222%22%20width%3D%2260%22%20height%3D%2276%22%20rx%3D%226%22%20fill%3D%22%23F8F1E7%22%2F%3E%0A%20%20%20%20%20%20%3Crect%20x%3D%2230%22%20y%3D%2222%22%20width%3D%2210%22%20height%3D%2276%22%20rx%3D%222%22%20fill%3D%22%237D3B28%22%2F%3E%0A%20%20%20%20%20%20%3Cline%20x1%3D%2248%22%20y1%3D%2244%22%20x2%3D%2278%22%20y2%3D%2244%22%20stroke%3D%22%23C5B5A5%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%20%20%20%20%3Cline%20x1%3D%2248%22%20y1%3D%2256%22%20x2%3D%2274%22%20y2%3D%2256%22%20stroke%3D%22%23C5B5A5%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%20%20%20%20%3Cline%20x1%3D%2248%22%20y1%3D%2268%22%20x2%3D%2268%22%20y2%3D%2268%22%20stroke%3D%22%23C5B5A5%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%20%20%3C%2Fsvg%3E","verified":false,"text":"Udah daftar bareng suami!! Gak sabar belajar bareng Mbak Anindita 😍✨","time":"2j","likes":"41","liked":false,"likedByCreator":true,"pinned":false,"replies":[]}]},"popupVfx":{"assetType":"notif_love","animStyle":"bounce","bgMode":"greenscreen","position":"center","scale":1.15,"commentId":"c1","cascadeIntervalMs":850,"cascadeTotalSec":7,"cascadeOutStyle":"fade_left","notifLikes":"1,4 RB","notifComments":"148","notifFollows":"86","dmSender":"seminar.parenting.id","dmText":"Mbak Anindita, izin undang jadi pembicara utama bulan depan ya 🙏","followerLabel":"10,4 RB Pengikut"},"vfxStudio":{"canvasPreset":"4k_16x9","footageWidth":1920,"footageHeight":1080,"footageDuration":8,"footageName":"","vfxBgMode":"greenscreen","showFootageBg":true,"showTrackGuides":true,"cursorTool":"move_layer","selectedLayerId":"vl1","activeTrackerId":"t1","trackers":[{"id":"t1","name":"Track #1 · Gerakan HP","color":"#38bdf8","keyframes":[{"time":0,"x":50,"y":62}]},{"id":"t2","name":"Track #2 · Subjek / Objek","color":"#facc15","keyframes":[{"time":0,"x":32,"y":42}]}],"layers":[{"id":"vl1","name":"Notif Love · Komen · Follow","assetType":"notif_love","visible":true,"x":56,"y":34,"scale":1,"opacity":1,"perspective":750,"rotX":-6,"rotY":-12,"rotZ":-2,"trackerId":"t1","anchorTime":0,"startTime":0.6,"endTime":6.5,"animDuration":0.45,"animStyle":"spring","originX":50,"originY":62,"originFollowsTrack":true,"commentId":"c1"},{"id":"vl2","name":"DM Toast · Undangan Seminar","assetType":"notif_dm","visible":true,"x":68,"y":48,"scale":0.92,"opacity":1,"perspective":800,"rotX":4,"rotY":-10,"rotZ":1,"trackerId":"t1","anchorTime":0,"startTime":1.4,"endTime":7.2,"animDuration":0.45,"animStyle":"spring","originX":50,"originY":62,"originFollowsTrack":true,"commentId":"c1"}]},"sequence":{"berandaHoldSec":2.5,"playUploadInSequence":false,"profileHoldSec":3.5,"profileScrollSec":2.8,"profileGridHoldSec":2.5,"postTarget":"seminar","postHoldSec":2.6,"commentsScrollSec":3,"commentsTargetId":"c4","commentsEndHoldSec":3.5},"gridItems":[{"id":"g2","type":"reels","views":"248 RB","pinned":false,"title":"3 Kalimat Ajaib\nSaat Anak Tantrum","subtitle":"Simpan buat nanti Bu 🌿","palette":["#5A7D6C","#2B4237","#D6E8D5"],"badge":"REELS VIRAL","thumbUrl":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20300%20400%22%3E%0A%20%20%20%20%3Cdefs%3E%0A%20%20%20%20%20%20%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%235A7D6C%22%2F%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%232B4237%22%2F%3E%0A%20%20%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%20%20%3C%2Fdefs%3E%0A%20%20%20%20%3Crect%20width%3D%22300%22%20height%3D%22400%22%20fill%3D%22url(%23g)%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%22250%22%20cy%3D%2270%22%20r%3D%2295%22%20fill%3D%22%23D6E8D5%22%20opacity%3D%220.22%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%2240%22%20cy%3D%22340%22%20r%3D%22110%22%20fill%3D%22%23FFFFFF%22%20opacity%3D%220.08%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2220%22%20y%3D%2224%22%20width%3D%22260%22%20height%3D%22352%22%20rx%3D%2214%22%20fill%3D%22none%22%20stroke%3D%22rgba(255%2C255%2C255%2C0.22)%22%20stroke-width%3D%221.5%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2234%22%20y%3D%2242%22%20width%3D%22117.5%22%20height%3D%2228%22%20rx%3D%2214%22%20fill%3D%22rgba(0%2C0%2C0%2C0.34)%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2292.75%22%20y%3D%2260%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22700%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220.8%22%3EREELS%20VIRAL%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22185%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20Roboto%2C%20sans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22800%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%220%22%3E3%20Kalimat%20Ajaib%3C%2Ftspan%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%2226%22%3ESaat%20Anak%20Tantrum%3C%2Ftspan%3E%3C%2Ftext%3E%0A%20%20%20%20%3Cline%20x1%3D%22115%22%20y1%3D%22265%22%20x2%3D%22185%22%20y2%3D%22265%22%20stroke%3D%22%23D6E8D5%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22294%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2213%22%20font-weight%3D%22500%22%20fill%3D%22rgba(255%2C255%2C255%2C0.88)%22%20text-anchor%3D%22middle%22%3ESimpan%20buat%20nanti%20Bu%20%F0%9F%8C%BF%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22356%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22600%22%20fill%3D%22rgba(255%2C255%2C255%2C0.65)%22%20text-anchor%3D%22middle%22%3E%40aninditasafitri%3C%2Ftext%3E%0A%20%20%3C%2Fsvg%3E"},{"id":"g3","type":"reels","views":"184 RB","pinned":false,"title":"Rutinitas Malam\nTanpa Drama","subtitle":"Jam 8 sudah tidur tenang","palette":["#8A6454","#4A3127","#F2D0BE"],"badge":"PARENTING","thumbUrl":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20300%20400%22%3E%0A%20%20%20%20%3Cdefs%3E%0A%20%20%20%20%20%20%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%238A6454%22%2F%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%234A3127%22%2F%3E%0A%20%20%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%20%20%3C%2Fdefs%3E%0A%20%20%20%20%3Crect%20width%3D%22300%22%20height%3D%22400%22%20fill%3D%22url(%23g)%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%22250%22%20cy%3D%2270%22%20r%3D%2295%22%20fill%3D%22%23F2D0BE%22%20opacity%3D%220.22%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%2240%22%20cy%3D%22340%22%20r%3D%22110%22%20fill%3D%22%23FFFFFF%22%20opacity%3D%220.08%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2220%22%20y%3D%2224%22%20width%3D%22260%22%20height%3D%22352%22%20rx%3D%2214%22%20fill%3D%22none%22%20stroke%3D%22rgba(255%2C255%2C255%2C0.22)%22%20stroke-width%3D%221.5%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2234%22%20y%3D%2242%22%20width%3D%22100.5%22%20height%3D%2228%22%20rx%3D%2214%22%20fill%3D%22rgba(0%2C0%2C0%2C0.34)%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2284.25%22%20y%3D%2260%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22700%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220.8%22%3EPARENTING%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22185%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20Roboto%2C%20sans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22800%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%220%22%3ERutinitas%20Malam%3C%2Ftspan%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%2226%22%3ETanpa%20Drama%3C%2Ftspan%3E%3C%2Ftext%3E%0A%20%20%20%20%3Cline%20x1%3D%22115%22%20y1%3D%22265%22%20x2%3D%22185%22%20y2%3D%22265%22%20stroke%3D%22%23F2D0BE%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22294%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2213%22%20font-weight%3D%22500%22%20fill%3D%22rgba(255%2C255%2C255%2C0.88)%22%20text-anchor%3D%22middle%22%3EJam%208%20sudah%20tidur%20tenang%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22356%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22600%22%20fill%3D%22rgba(255%2C255%2C255%2C0.65)%22%20text-anchor%3D%22middle%22%3E%40aninditasafitri%3C%2Ftext%3E%0A%20%20%3C%2Fsvg%3E"},{"id":"g4","type":"reels","views":"142 RB","pinned":false,"title":"5 Tanda Ibu\nSedang Burnout","subtitle":"Tonton sampai habis 🤍","palette":["#6D6487","#38324B","#DFD6F5"],"badge":"EDUKASI","thumbUrl":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20300%20400%22%3E%0A%20%20%20%20%3Cdefs%3E%0A%20%20%20%20%20%20%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%236D6487%22%2F%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2338324B%22%2F%3E%0A%20%20%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%20%20%3C%2Fdefs%3E%0A%20%20%20%20%3Crect%20width%3D%22300%22%20height%3D%22400%22%20fill%3D%22url(%23g)%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%22250%22%20cy%3D%2270%22%20r%3D%2295%22%20fill%3D%22%23DFD6F5%22%20opacity%3D%220.22%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%2240%22%20cy%3D%22340%22%20r%3D%22110%22%20fill%3D%22%23FFFFFF%22%20opacity%3D%220.08%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2220%22%20y%3D%2224%22%20width%3D%22260%22%20height%3D%22352%22%20rx%3D%2214%22%20fill%3D%22none%22%20stroke%3D%22rgba(255%2C255%2C255%2C0.22)%22%20stroke-width%3D%221.5%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2234%22%20y%3D%2242%22%20width%3D%2283.5%22%20height%3D%2228%22%20rx%3D%2214%22%20fill%3D%22rgba(0%2C0%2C0%2C0.34)%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2275.75%22%20y%3D%2260%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22700%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220.8%22%3EEDUKASI%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22185%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20Roboto%2C%20sans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22800%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%220%22%3E5%20Tanda%20Ibu%3C%2Ftspan%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%2226%22%3ESedang%20Burnout%3C%2Ftspan%3E%3C%2Ftext%3E%0A%20%20%20%20%3Cline%20x1%3D%22115%22%20y1%3D%22265%22%20x2%3D%22185%22%20y2%3D%22265%22%20stroke%3D%22%23DFD6F5%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22294%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2213%22%20font-weight%3D%22500%22%20fill%3D%22rgba(255%2C255%2C255%2C0.88)%22%20text-anchor%3D%22middle%22%3ETonton%20sampai%20habis%20%F0%9F%A4%8D%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22356%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22600%22%20fill%3D%22rgba(255%2C255%2C255%2C0.65)%22%20text-anchor%3D%22middle%22%3E%40aninditasafitri%3C%2Ftext%3E%0A%20%20%3C%2Fsvg%3E"},{"id":"g5","type":"reels","views":"312 RB","pinned":false,"title":"Kenapa Aku Mulai\nBerbagi Cerita Ibu","subtitle":"Refleksi 3 Tahun 🤍","palette":["#A67458","#5E3B28","#FCE0CE"],"badge":"SHARENTING","thumbUrl":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20300%20400%22%3E%0A%20%20%20%20%3Cdefs%3E%0A%20%20%20%20%20%20%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23A67458%22%2F%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%235E3B28%22%2F%3E%0A%20%20%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%20%20%3C%2Fdefs%3E%0A%20%20%20%20%3Crect%20width%3D%22300%22%20height%3D%22400%22%20fill%3D%22url(%23g)%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%22250%22%20cy%3D%2270%22%20r%3D%2295%22%20fill%3D%22%23FCE0CE%22%20opacity%3D%220.22%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%2240%22%20cy%3D%22340%22%20r%3D%22110%22%20fill%3D%22%23FFFFFF%22%20opacity%3D%220.08%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2220%22%20y%3D%2224%22%20width%3D%22260%22%20height%3D%22352%22%20rx%3D%2214%22%20fill%3D%22none%22%20stroke%3D%22rgba(255%2C255%2C255%2C0.22)%22%20stroke-width%3D%221.5%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2234%22%20y%3D%2242%22%20width%3D%22109%22%20height%3D%2228%22%20rx%3D%2214%22%20fill%3D%22rgba(0%2C0%2C0%2C0.34)%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2288.5%22%20y%3D%2260%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22700%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220.8%22%3ESHARENTING%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22185%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20Roboto%2C%20sans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22800%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%220%22%3EKenapa%20Aku%20Mulai%3C%2Ftspan%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%2226%22%3EBerbagi%20Cerita%20Ibu%3C%2Ftspan%3E%3C%2Ftext%3E%0A%20%20%20%20%3Cline%20x1%3D%22115%22%20y1%3D%22265%22%20x2%3D%22185%22%20y2%3D%22265%22%20stroke%3D%22%23FCE0CE%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22294%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2213%22%20font-weight%3D%22500%22%20fill%3D%22rgba(255%2C255%2C255%2C0.88)%22%20text-anchor%3D%22middle%22%3ERefleksi%203%20Tahun%20%F0%9F%A4%8D%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22356%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22600%22%20fill%3D%22rgba(255%2C255%2C255%2C0.65)%22%20text-anchor%3D%22middle%22%3E%40aninditasafitri%3C%2Ftext%3E%0A%20%20%3C%2Fsvg%3E"},{"id":"g6","type":"reels","views":"129 RB","pinned":false,"title":"Cara Bilang “Tidak”\nTanpa Membentak","subtitle":"Gentle Parenting","palette":["#4A6E7D","#233942","#C5E6F2"],"badge":"TIPS IBU","thumbUrl":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20300%20400%22%3E%0A%20%20%20%20%3Cdefs%3E%0A%20%20%20%20%20%20%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%234A6E7D%22%2F%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23233942%22%2F%3E%0A%20%20%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%20%20%3C%2Fdefs%3E%0A%20%20%20%20%3Crect%20width%3D%22300%22%20height%3D%22400%22%20fill%3D%22url(%23g)%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%22250%22%20cy%3D%2270%22%20r%3D%2295%22%20fill%3D%22%23C5E6F2%22%20opacity%3D%220.22%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%2240%22%20cy%3D%22340%22%20r%3D%22110%22%20fill%3D%22%23FFFFFF%22%20opacity%3D%220.08%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2220%22%20y%3D%2224%22%20width%3D%22260%22%20height%3D%22352%22%20rx%3D%2214%22%20fill%3D%22none%22%20stroke%3D%22rgba(255%2C255%2C255%2C0.22)%22%20stroke-width%3D%221.5%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2234%22%20y%3D%2242%22%20width%3D%2292%22%20height%3D%2228%22%20rx%3D%2214%22%20fill%3D%22rgba(0%2C0%2C0%2C0.34)%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2280%22%20y%3D%2260%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22700%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220.8%22%3ETIPS%20IBU%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22185%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20Roboto%2C%20sans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22800%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%220%22%3ECara%20Bilang%20%E2%80%9CTidak%E2%80%9D%3C%2Ftspan%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%2226%22%3ETanpa%20Membentak%3C%2Ftspan%3E%3C%2Ftext%3E%0A%20%20%20%20%3Cline%20x1%3D%22115%22%20y1%3D%22265%22%20x2%3D%22185%22%20y2%3D%22265%22%20stroke%3D%22%23C5E6F2%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22294%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2213%22%20font-weight%3D%22500%22%20fill%3D%22rgba(255%2C255%2C255%2C0.88)%22%20text-anchor%3D%22middle%22%3EGentle%20Parenting%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22356%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22600%22%20fill%3D%22rgba(255%2C255%2C255%2C0.65)%22%20text-anchor%3D%22middle%22%3E%40aninditasafitri%3C%2Ftext%3E%0A%20%20%3C%2Fsvg%3E"},{"id":"g7","type":"reels","views":"105 RB","pinned":false,"title":"Menu MPASI\nAnti GTM 7 Hari","subtitle":"Resep simpel 15 menit","palette":["#9B7C4B","#574221","#F7E2B8"],"badge":"MPASI","thumbUrl":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20300%20400%22%3E%0A%20%20%20%20%3Cdefs%3E%0A%20%20%20%20%20%20%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%239B7C4B%22%2F%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23574221%22%2F%3E%0A%20%20%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%20%20%3C%2Fdefs%3E%0A%20%20%20%20%3Crect%20width%3D%22300%22%20height%3D%22400%22%20fill%3D%22url(%23g)%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%22250%22%20cy%3D%2270%22%20r%3D%2295%22%20fill%3D%22%23F7E2B8%22%20opacity%3D%220.22%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%2240%22%20cy%3D%22340%22%20r%3D%22110%22%20fill%3D%22%23FFFFFF%22%20opacity%3D%220.08%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2220%22%20y%3D%2224%22%20width%3D%22260%22%20height%3D%22352%22%20rx%3D%2214%22%20fill%3D%22none%22%20stroke%3D%22rgba(255%2C255%2C255%2C0.22)%22%20stroke-width%3D%221.5%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2234%22%20y%3D%2242%22%20width%3D%2266.5%22%20height%3D%2228%22%20rx%3D%2214%22%20fill%3D%22rgba(0%2C0%2C0%2C0.34)%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2267.25%22%20y%3D%2260%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22700%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220.8%22%3EMPASI%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22185%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20Roboto%2C%20sans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22800%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%220%22%3EMenu%20MPASI%3C%2Ftspan%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%2226%22%3EAnti%20GTM%207%20Hari%3C%2Ftspan%3E%3C%2Ftext%3E%0A%20%20%20%20%3Cline%20x1%3D%22115%22%20y1%3D%22265%22%20x2%3D%22185%22%20y2%3D%22265%22%20stroke%3D%22%23F7E2B8%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22294%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2213%22%20font-weight%3D%22500%22%20fill%3D%22rgba(255%2C255%2C255%2C0.88)%22%20text-anchor%3D%22middle%22%3EResep%20simpel%2015%20menit%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22356%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22600%22%20fill%3D%22rgba(255%2C255%2C255%2C0.65)%22%20text-anchor%3D%22middle%22%3E%40aninditasafitri%3C%2Ftext%3E%0A%20%20%3C%2Fsvg%3E"},{"id":"g8","type":"reels","views":"96,4 RB","pinned":false,"title":"Screen Time Anak:\nBatas Aman?","subtitle":"Pengalaman di rumah","palette":["#7B5668","#402733","#F2C9DD"],"badge":"DIGITAL","thumbUrl":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20300%20400%22%3E%0A%20%20%20%20%3Cdefs%3E%0A%20%20%20%20%20%20%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%237B5668%22%2F%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23402733%22%2F%3E%0A%20%20%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%20%20%3C%2Fdefs%3E%0A%20%20%20%20%3Crect%20width%3D%22300%22%20height%3D%22400%22%20fill%3D%22url(%23g)%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%22250%22%20cy%3D%2270%22%20r%3D%2295%22%20fill%3D%22%23F2C9DD%22%20opacity%3D%220.22%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%2240%22%20cy%3D%22340%22%20r%3D%22110%22%20fill%3D%22%23FFFFFF%22%20opacity%3D%220.08%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2220%22%20y%3D%2224%22%20width%3D%22260%22%20height%3D%22352%22%20rx%3D%2214%22%20fill%3D%22none%22%20stroke%3D%22rgba(255%2C255%2C255%2C0.22)%22%20stroke-width%3D%221.5%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2234%22%20y%3D%2242%22%20width%3D%2283.5%22%20height%3D%2228%22%20rx%3D%2214%22%20fill%3D%22rgba(0%2C0%2C0%2C0.34)%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2275.75%22%20y%3D%2260%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22700%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220.8%22%3EDIGITAL%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22185%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20Roboto%2C%20sans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22800%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%220%22%3EScreen%20Time%20Anak%3A%3C%2Ftspan%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%2226%22%3EBatas%20Aman%3F%3C%2Ftspan%3E%3C%2Ftext%3E%0A%20%20%20%20%3Cline%20x1%3D%22115%22%20y1%3D%22265%22%20x2%3D%22185%22%20y2%3D%22265%22%20stroke%3D%22%23F2C9DD%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22294%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2213%22%20font-weight%3D%22500%22%20fill%3D%22rgba(255%2C255%2C255%2C0.88)%22%20text-anchor%3D%22middle%22%3EPengalaman%20di%20rumah%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22356%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22600%22%20fill%3D%22rgba(255%2C255%2C255%2C0.65)%22%20text-anchor%3D%22middle%22%3E%40aninditasafitri%3C%2Ftext%3E%0A%20%20%3C%2Fsvg%3E"},{"id":"g9","type":"reels","views":"118 RB","pinned":false,"title":"Ibu yang Cukup,\nBukan Sempurna","subtitle":"Catatan pagi ☀️","palette":["#617A63","#304032","#D4E8D6"],"badge":"QUOTE","thumbUrl":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20300%20400%22%3E%0A%20%20%20%20%3Cdefs%3E%0A%20%20%20%20%20%20%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23617A63%22%2F%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23304032%22%2F%3E%0A%20%20%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%20%20%3C%2Fdefs%3E%0A%20%20%20%20%3Crect%20width%3D%22300%22%20height%3D%22400%22%20fill%3D%22url(%23g)%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%22250%22%20cy%3D%2270%22%20r%3D%2295%22%20fill%3D%22%23D4E8D6%22%20opacity%3D%220.22%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%2240%22%20cy%3D%22340%22%20r%3D%22110%22%20fill%3D%22%23FFFFFF%22%20opacity%3D%220.08%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2220%22%20y%3D%2224%22%20width%3D%22260%22%20height%3D%22352%22%20rx%3D%2214%22%20fill%3D%22none%22%20stroke%3D%22rgba(255%2C255%2C255%2C0.22)%22%20stroke-width%3D%221.5%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2234%22%20y%3D%2242%22%20width%3D%2266.5%22%20height%3D%2228%22%20rx%3D%2214%22%20fill%3D%22rgba(0%2C0%2C0%2C0.34)%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2267.25%22%20y%3D%2260%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22700%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220.8%22%3EQUOTE%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22185%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20Roboto%2C%20sans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22800%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%220%22%3EIbu%20yang%20Cukup%2C%3C%2Ftspan%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%2226%22%3EBukan%20Sempurna%3C%2Ftspan%3E%3C%2Ftext%3E%0A%20%20%20%20%3Cline%20x1%3D%22115%22%20y1%3D%22265%22%20x2%3D%22185%22%20y2%3D%22265%22%20stroke%3D%22%23D4E8D6%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22294%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2213%22%20font-weight%3D%22500%22%20fill%3D%22rgba(255%2C255%2C255%2C0.88)%22%20text-anchor%3D%22middle%22%3ECatatan%20pagi%20%E2%98%80%EF%B8%8F%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22356%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22600%22%20fill%3D%22rgba(255%2C255%2C255%2C0.65)%22%20text-anchor%3D%22middle%22%3E%40aninditasafitri%3C%2Ftext%3E%0A%20%20%3C%2Fsvg%3E"},{"id":"g10","type":"reels","views":"156 RB","pinned":false,"title":"POV: Di Balik Layar\nKonten Ibu 2 Anak","subtitle":"Realita syuting di rumah","palette":["#8B5E4B","#4A2C20","#F5D5C6"],"badge":"BTS","thumbUrl":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20300%20400%22%3E%0A%20%20%20%20%3Cdefs%3E%0A%20%20%20%20%20%20%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%238B5E4B%22%2F%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%234A2C20%22%2F%3E%0A%20%20%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%20%20%3C%2Fdefs%3E%0A%20%20%20%20%3Crect%20width%3D%22300%22%20height%3D%22400%22%20fill%3D%22url(%23g)%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%22250%22%20cy%3D%2270%22%20r%3D%2295%22%20fill%3D%22%23F5D5C6%22%20opacity%3D%220.22%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%2240%22%20cy%3D%22340%22%20r%3D%22110%22%20fill%3D%22%23FFFFFF%22%20opacity%3D%220.08%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2220%22%20y%3D%2224%22%20width%3D%22260%22%20height%3D%22352%22%20rx%3D%2214%22%20fill%3D%22none%22%20stroke%3D%22rgba(255%2C255%2C255%2C0.22)%22%20stroke-width%3D%221.5%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2234%22%20y%3D%2242%22%20width%3D%2249.5%22%20height%3D%2228%22%20rx%3D%2214%22%20fill%3D%22rgba(0%2C0%2C0%2C0.34)%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2258.75%22%20y%3D%2260%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22700%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220.8%22%3EBTS%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22185%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20Roboto%2C%20sans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22800%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%220%22%3EPOV%3A%20Di%20Balik%20Layar%3C%2Ftspan%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%2226%22%3EKonten%20Ibu%202%20Anak%3C%2Ftspan%3E%3C%2Ftext%3E%0A%20%20%20%20%3Cline%20x1%3D%22115%22%20y1%3D%22265%22%20x2%3D%22185%22%20y2%3D%22265%22%20stroke%3D%22%23F5D5C6%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22294%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2213%22%20font-weight%3D%22500%22%20fill%3D%22rgba(255%2C255%2C255%2C0.88)%22%20text-anchor%3D%22middle%22%3ERealita%20syuting%20di%20rumah%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22356%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22600%22%20fill%3D%22rgba(255%2C255%2C255%2C0.65)%22%20text-anchor%3D%22middle%22%3E%40aninditasafitri%3C%2Ftext%3E%0A%20%20%3C%2Fsvg%3E"},{"id":"g11","type":"reels","views":"88,2 RB","pinned":false,"title":"Ayah Juga Butuh\nRuang Belajar","subtitle":"Ngobrol bareng pasangan","palette":["#4E657A","#263442","#C7DCF0"],"badge":"KELUARGA","thumbUrl":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20300%20400%22%3E%0A%20%20%20%20%3Cdefs%3E%0A%20%20%20%20%20%20%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%234E657A%22%2F%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23263442%22%2F%3E%0A%20%20%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%20%20%3C%2Fdefs%3E%0A%20%20%20%20%3Crect%20width%3D%22300%22%20height%3D%22400%22%20fill%3D%22url(%23g)%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%22250%22%20cy%3D%2270%22%20r%3D%2295%22%20fill%3D%22%23C7DCF0%22%20opacity%3D%220.22%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%2240%22%20cy%3D%22340%22%20r%3D%22110%22%20fill%3D%22%23FFFFFF%22%20opacity%3D%220.08%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2220%22%20y%3D%2224%22%20width%3D%22260%22%20height%3D%22352%22%20rx%3D%2214%22%20fill%3D%22none%22%20stroke%3D%22rgba(255%2C255%2C255%2C0.22)%22%20stroke-width%3D%221.5%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2234%22%20y%3D%2242%22%20width%3D%2292%22%20height%3D%2228%22%20rx%3D%2214%22%20fill%3D%22rgba(0%2C0%2C0%2C0.34)%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2280%22%20y%3D%2260%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22700%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220.8%22%3EKELUARGA%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22185%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20Roboto%2C%20sans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22800%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%220%22%3EAyah%20Juga%20Butuh%3C%2Ftspan%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%2226%22%3ERuang%20Belajar%3C%2Ftspan%3E%3C%2Ftext%3E%0A%20%20%20%20%3Cline%20x1%3D%22115%22%20y1%3D%22265%22%20x2%3D%22185%22%20y2%3D%22265%22%20stroke%3D%22%23C7DCF0%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22294%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2213%22%20font-weight%3D%22500%22%20fill%3D%22rgba(255%2C255%2C255%2C0.88)%22%20text-anchor%3D%22middle%22%3ENgobrol%20bareng%20pasangan%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22356%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22600%22%20fill%3D%22rgba(255%2C255%2C255%2C0.65)%22%20text-anchor%3D%22middle%22%3E%40aninditasafitri%3C%2Ftext%3E%0A%20%20%3C%2Fsvg%3E"},{"id":"g12","type":"reels","views":"94,1 RB","pinned":false,"title":"Checklist Persiapan\nAnak Masuk PAUD","subtitle":"Simpan video ini ✓","palette":["#7A7551","#403D25","#EBE6C3"],"badge":"CHECKLIST","thumbUrl":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20300%20400%22%3E%0A%20%20%20%20%3Cdefs%3E%0A%20%20%20%20%20%20%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%237A7551%22%2F%3E%0A%20%20%20%20%20%20%20%20%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23403D25%22%2F%3E%0A%20%20%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%20%20%3C%2Fdefs%3E%0A%20%20%20%20%3Crect%20width%3D%22300%22%20height%3D%22400%22%20fill%3D%22url(%23g)%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%22250%22%20cy%3D%2270%22%20r%3D%2295%22%20fill%3D%22%23EBE6C3%22%20opacity%3D%220.22%22%2F%3E%0A%20%20%20%20%3Ccircle%20cx%3D%2240%22%20cy%3D%22340%22%20r%3D%22110%22%20fill%3D%22%23FFFFFF%22%20opacity%3D%220.08%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2220%22%20y%3D%2224%22%20width%3D%22260%22%20height%3D%22352%22%20rx%3D%2214%22%20fill%3D%22none%22%20stroke%3D%22rgba(255%2C255%2C255%2C0.22)%22%20stroke-width%3D%221.5%22%2F%3E%0A%20%20%20%20%3Crect%20x%3D%2234%22%20y%3D%2242%22%20width%3D%22100.5%22%20height%3D%2228%22%20rx%3D%2214%22%20fill%3D%22rgba(0%2C0%2C0%2C0.34)%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2284.25%22%20y%3D%2260%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22700%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220.8%22%3ECHECKLIST%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22185%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20Roboto%2C%20sans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22800%22%20fill%3D%22%23FFFFFF%22%20text-anchor%3D%22middle%22%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%220%22%3EChecklist%20Persiapan%3C%2Ftspan%3E%3Ctspan%20x%3D%2250%25%22%20dy%3D%2226%22%3EAnak%20Masuk%20PAUD%3C%2Ftspan%3E%3C%2Ftext%3E%0A%20%20%20%20%3Cline%20x1%3D%22115%22%20y1%3D%22265%22%20x2%3D%22185%22%20y2%3D%22265%22%20stroke%3D%22%23EBE6C3%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22294%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2213%22%20font-weight%3D%22500%22%20fill%3D%22rgba(255%2C255%2C255%2C0.88)%22%20text-anchor%3D%22middle%22%3ESimpan%20video%20ini%20%E2%9C%93%3C%2Ftext%3E%0A%20%20%20%20%3Ctext%20x%3D%2250%25%22%20y%3D%22356%22%20font-family%3D%22-apple-system%2C%20Segoe%20UI%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22600%22%20fill%3D%22rgba(255%2C255%2C255%2C0.65)%22%20text-anchor%3D%22middle%22%3E%40aninditasafitri%3C%2Ftext%3E%0A%20%20%3C%2Fsvg%3E"}],"_savedAt":1796657057259};
  function mergeBaked(target, src) {
    if (!src || typeof src !== 'object') return target;
    for (const k of Object.keys(src)) {
      if (k === '_savedAt' || k === '_activeProjectId' || k === '_activeProjectName') continue;
      if (Array.isArray(src[k])) {
        target[k] = src[k];
      } else if (src[k] && typeof src[k] === 'object' && target[k] && typeof target[k] === 'object') {
        mergeBaked(target[k], src[k]);
      } else if (src[k] !== undefined) {
        target[k] = src[k];
      }
    }
    return target;
  }
  mergeBaked(DEFAULT_STATE, baked);
})();
// === BAKED_USER_PROJECT_END ===

function buildSeminarPosterHtml(poster, fallbackAvatar = '') {
  const themes = {
    purple: {
      bg: '#653D99',
      bg2: '#512D80',
      accent: '#FDE047',
      plate: '#28C0D6',
      plateText: '#FFFFFF',
      text: '#FFFFFF',
      stroke: '#3B1D63'
    },
    teal: {
      bg: '#1E5F5B',
      bg2: '#144441',
      accent: '#FDE68A',
      plate: '#F59E0B',
      plateText: '#141816',
      text: '#FFFFFF',
      stroke: '#0F3331'
    },
    terracotta: {
      bg: '#8C3F30',
      bg2: '#6B2B1F',
      accent: '#FDE68A',
      plate: '#14B8A6',
      plateText: '#FFFFFF',
      text: '#FFFFFF',
      stroke: '#4A1B12'
    },
    navy: {
      bg: '#1E3A7A',
      bg2: '#142857',
      accent: '#FACC15',
      plate: '#38BDF8',
      plateText: '#0F172A',
      text: '#FFFFFF',
      stroke: '#0D1C42'
    }
  };
  let t = themes[poster.posterTheme] || themes.purple;
  if (poster.posterTheme === 'custom') {
    t = {
      bg: poster.posterCustomBg || '#653D99',
      bg2: poster.posterCustomBg || '#512D80',
      accent: poster.posterCustomAccent || '#FDE047',
      plate: poster.posterCustomPlate || '#28C0D6',
      plateText: '#FFFFFF',
      text: poster.posterCustomText || '#FFFFFF',
      stroke: 'rgba(0,0,0,0.45)'
    };
  }

  const rawSpeakerImg = poster.posterSpeakerPhoto || fallbackAvatar || DEFAULT_ANINDITA_AVATAR;
  const speakerImg = (typeof rawSpeakerImg === 'string' && rawSpeakerImg.startsWith('data:image/svg+xml') && rawSpeakerImg.includes('ANINDITA'))
    ? DEFAULT_ANINDITA_AVATAR
    : rawSpeakerImg;
  const qrSvg = `<svg viewBox="0 0 42 42" width="100%" height="100%" shape-rendering="crispEdges">
    <rect width="42" height="42" fill="#FFFFFF"/>
    <rect x="3" y="3" width="10" height="10" fill="#111"/><rect x="5" y="5" width="6" height="6" fill="#FFF"/><rect x="7" y="7" width="2" height="2" fill="#111"/>
    <rect x="29" y="3" width="10" height="10" fill="#111"/><rect x="31" y="5" width="6" height="6" fill="#FFF"/><rect x="33" y="7" width="2" height="2" fill="#111"/>
    <rect x="3" y="29" width="10" height="10" fill="#111"/><rect x="5" y="31" width="6" height="6" fill="#FFF"/><rect x="7" y="33" width="2" height="2" fill="#111"/>
    <rect x="16" y="4" width="3" height="3" fill="#111"/><rect x="21" y="6" width="4" height="2" fill="#111"/><rect x="17" y="10" width="5" height="3" fill="#111"/>
    <rect x="4" y="16" width="4" height="3" fill="#111"/><rect x="11" y="17" width="6" height="3" fill="#111"/><rect x="20" y="15" width="4" height="5" fill="#111"/>
    <rect x="27" y="16" width="5" height="3" fill="#111"/><rect x="35" y="17" width="4" height="4" fill="#111"/><rect x="15" y="23" width="5" height="4" fill="#111"/>
    <rect x="23" y="22" width="4" height="4" fill="#111"/><rect x="30" y="24" width="5" height="4" fill="#111"/><rect x="17" y="30" width="4" height="4" fill="#111"/>
    <rect x="24" y="29" width="3" height="6" fill="#111"/><rect x="30" y="31" width="6" height="3" fill="#111"/><rect x="33" y="36" width="5" height="3" fill="#111"/>
  </svg>`;

  return `
    <div class="flyer-poster" style="background:linear-gradient(165deg, ${t.bg} 0%, ${t.bg2} 100%); color:${t.text};">
      <div class="flyer-swirl-bg"></div>
      <div class="flyer-top-logo">
        <span class="flyer-logo-dot">🌿</span>
      </div>
      <div class="flyer-subtitle">${escapeHtml(poster.posterTag || 'Kelas Parenting · Seri Keluarga Bahagia')}</div>

      <div class="flyer-headline-block">
        <div class="flyer-h1" style="color:${t.accent}; text-shadow: 0 2px 8px rgba(0,0,0,0.34), 0 1px 2px rgba(0,0,0,0.42);">${escapeHtml(poster.posterTitleLine1 || 'Seminar Parenting:')}</div>
        <div class="flyer-h2" style="color:${t.text}; text-shadow: 0 2px 10px rgba(0,0,0,0.36), 0 1px 2px rgba(0,0,0,0.45);">${escapeHtml(poster.posterTitleLine2 || 'Mengelola Emosi')}</div>
        <div class="flyer-h3" style="color:${t.accent}; text-shadow: 0 2px 8px rgba(0,0,0,0.34), 0 1px 2px rgba(0,0,0,0.42);">${escapeHtml(poster.posterTitleLine3 || 'Dalam Mendidik Anak')}</div>
      </div>

      <div class="flyer-mid-layout">
        <div class="flyer-left-col">
          <div class="flyer-zmeet-bubble">${escapeHtml(poster.posterPlatform || 'ZMEET')}</div>

          <div class="flyer-meta-row" style="color:${t.accent};">
            <span class="flyer-meta-ico">📅</span>
            <span>${escapeHtml(poster.posterDate || 'Sabtu, 14 Desember 2026')}</span>
          </div>
          <div class="flyer-meta-row" style="color:${t.accent};">
            <span class="flyer-meta-ico">🕒</span>
            <span>${escapeHtml(poster.posterTime || 'Pukul 19.30 - 21.00 WIB')}</span>
          </div>

          <div class="flyer-qr-row">
            <div class="flyer-qr-box">${poster.posterQrUrl ? `<img src="${escapeHtml(poster.posterQrUrl)}" alt="QR Code" style="width:100%;height:100%;object-fit:contain;display:block;" />` : qrSvg}</div>
            <div class="flyer-dashed-col">
              <div class="flyer-dashed-card" style="border-color:${t.accent};">
                <div class="flyer-dashed-lbl">${escapeHtml(poster.posterPriceLabel || 'Investasi Kelas')}</div>
                <div class="flyer-dashed-val">${escapeHtml(poster.posterPriceVal || 'IDR 100.000')}</div>
              </div>
              <div class="flyer-dashed-card" style="border-color:${t.accent};">
                <div class="flyer-dashed-lbl">${escapeHtml(poster.posterQuotaLabel || 'Kursi Terbatas untuk')}</div>
                <div class="flyer-dashed-val">${escapeHtml(poster.posterQuotaVal || '50 Peserta')}</div>
              </div>
            </div>
          </div>

          <div class="flyer-benefits">
            <div class="flyer-ben-title">Benefit Kelas:</div>
            <div class="flyer-ben-item">• ${escapeHtml(poster.posterBenefit1 || 'E-sertifikat')}</div>
            <div class="flyer-ben-item">• ${escapeHtml(poster.posterBenefit2 || 'Rekaman ZMEET dan Materi .pdf')}</div>
            <div class="flyer-ben-item">• ${escapeHtml(poster.posterBenefit3 || 'Ilmu yang bermanfaat')}</div>
          </div>

          <div class="flyer-shortlink">${escapeHtml(poster.posterLink || 'bit.ly/SeminarAnindita')}</div>
        </div>

        <div class="flyer-right-col">
          <div class="flyer-bersama" style="color:${t.accent};">Bersama:</div>
          <div class="flyer-speaker-photo-wrap">
            <img src="${speakerImg}" alt="${escapeHtml(poster.posterSpeaker)}" />
          </div>
          <div class="flyer-nameplate" style="background:${t.plate}; color:${t.plateText};">
            <div class="flyer-np-name">${escapeHtml(poster.posterSpeaker || 'Anindita Safitri')}</div>
            <div class="flyer-np-role">${escapeHtml(poster.posterSpeakerRole || 'Content Creator & Praktisi Parenting')}</div>
          </div>
        </div>
      </div>

      <div class="flyer-footer-bar">${escapeHtml(poster.posterFooter || '@aninditasafitri | www.aninditasafitri.id')}</div>
    </div>
  `;
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
