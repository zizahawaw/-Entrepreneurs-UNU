import {
  eventsData,
  programsData,
  productsData,
  newsData,
  achievementsData,
  partnersData
} from '../data/ecData';

const store = {
  about: {
    status: 'published',
    tagline: 'Turn Your Ideas Into Real Businesses.',
    introduction:
      'Entrepreneurs Club (EC) adalah organisasi kemahasiswaan berbasis minat dan bakat kewirausahaan di Universitas Nahdlatul Ulama Yogyakarta.',
    organizationProfile:
      'Kami hadir sebagai inkubator ide kreatif, ruang bertukar wawasan, dan jembatan kolaborasi bagi mahasiswa yang ingin membangun dan menguji model bisnis nyata.',
    history:
      'Entrepreneurs Club UNU Yogyakarta didirikan sebagai wadah belajar, berjejaring, dan inkubasi wirausaha mahasiswa.',
    vision:
      'Menjadi komunitas kewirausahaan mahasiswa unggul, berdaya saing, berintegritas, dan inovatif.',
    mission: [
      'Menumbuhkan pola pikir dan minat berwirausaha di kalangan mahasiswa UNU Yogyakarta.',
      'Menyelenggarakan pelatihan, workshop, dan mentoring bisnis secara aplikatif.',
      'Mengembangkan unit usaha mahasiswa yang berkelanjutan.'
    ],
    values: [
      { title: 'Integrity', desc: 'Menjunjung tinggi kejujuran dan etika bisnis.' },
      { title: 'Innovation', desc: 'Melahirkan ide kreatif dan solusi bisnis relevan.' }
    ],
    journey: [
      { year: '2024', title: 'Inisiasi Komunitas', desc: 'Memulai etalase konsinyasi mahasiswa.' },
      { year: '2026', title: 'Ekosistem Terintegrasi', desc: '6 pilar program unggulan & mitra F&B.' }
    ],
    documentation: [
      { id: 'doc-1', title: 'Podcast BAZNAS DIY', image: '/images/podcast.jpg' }
    ]
  },
  homepage: {
    hero: {
      eyebrow: 'STUDENT ENTREPRENEURSHIP COMMUNITY',
      headlineId: 'Ubah Ide Kreatif Menjadi Bisnis Nyata',
      headlineEn: 'Turn Your Ideas Into Real Businesses.',
      descriptionId: 'Memberdayakan mahasiswa untuk mengeksplorasi kewirausahaan dan membangun bisnis bermakna.',
      descriptionEn: 'Empowering students to explore entrepreneurship, develop creative ideas, and build meaningful businesses.'
    },
    heroShowcase: [
      { eventId: 'evt-1', order: 1, customImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80' },
      { eventId: 'evt-2', order: 2, customImage: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=600&q=80' },
      { eventId: 'evt-3', order: 3, customImage: 'https://images.unsplash.com/photo-1559223607-a43c990c692c?auto=format&fit=crop&w=600&q=80' },
      { eventId: 'evt-4', order: 4, customImage: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=600&q=80' }
    ],
    stats: [
      { id: 'stat-1', labelId: 'Anggota Aktif', labelEn: 'Active Members', value: '40+' },
      { id: 'stat-2', labelId: 'Program Unggulan', labelEn: 'Core Programs', value: '6' },
      { id: 'stat-3', labelId: 'Kegiatan & Workshop', labelEn: 'Events & Workshops', value: '15+' },
      { id: 'stat-4', labelId: 'Mitra Kolaboratif', labelEn: 'Partner Collaborations', value: '10+' }
    ],
    sections: [
      { key: 'hero', name: '1. Hero Content & Showcase', enabled: true, heading: 'Turn Your Ideas Into Real Businesses.', description: 'Hero split layout.' },
      { key: 'eventUpdate', name: '2. Event Update', enabled: true, heading: 'Upcoming & Featured Events', description: 'Agenda kegiatan terdekat.' },
      { key: 'recruitmentBanner', name: '3. Recruitment Banner', enabled: true, heading: 'Open Recruitment Batch 2026', description: 'Banner ajakan bergabung.' },
      { key: 'statistics', name: '4. EC Statistics', enabled: true, heading: 'Statistik Dampak EC', description: 'Ringkasan angka EC.' }
    ]
  },
  programs: programsData.map((p, i) => ({
    id: p.id || `prog-${i + 1}`,
    slug: p.id || `prog-${i + 1}`,
    name: p.name,
    category: p.category,
    shortDesc: p.shortDesc?.id || '',
    fullDesc: p.fullDesc?.id || '',
    image: p.image,
    status: 'active',
    order: i + 1,
    displayOnHomepage: true
  })),
  events: eventsData.map((e, i) => ({
    id: e.id || `evt-${i + 1}`,
    slug: e.slug,
    name: e.title?.id || e.title,
    category: e.category || 'Seminar',
    shortDesc: e.summary?.id || '',
    fullDesc: e.description?.id || '',
    poster: e.image,
    date: '2026-04-15',
    startTime: '09:00',
    endTime: '12:00',
    location: e.location || 'UNU Yogyakarta',
    registrationStatus: e.openRegistration ? 'open' : 'soon',
    status: e.status || 'Upcoming',
    displayOnHomepage: true,
    quota: 100
  })),
  eventRegistrations: [
    {
      id: 'reg-1',
      eventId: 'evt-1',
      eventName: 'Entrepreneurship Talk',
      ticketCode: 'EC-EVT-2041',
      name: 'Ahmad Fauzi',
      email: 'ahmad.fauzi@student.unu-jogja.ac.id',
      whatsapp: '081234567890',
      institution: 'UNU Yogyakarta - Informatika',
      status: 'Confirmed',
      createdAt: '2026-03-10T09:15:00Z'
    }
  ],
  products: productsData.map((p, i) => ({
    id: p.id || `prd-${i + 1}`,
    slug: p.id || `prd-${i + 1}`,
    name: p.name?.id || p.name,
    category: p.category || 'Merchandise',
    description: p.desc?.id || '',
    image: p.image,
    price: Number(String(p.price || '0').replace(/\D/g, '')) || 45000,
    stock: 25,
    availability: p.status === 'Pre-Order' ? 'Pre-Order' : 'Ready Stock',
    whatsappLink: p.waLink || '',
    marketplaceLink: '',
    featured: i < 3
  })),
  news: newsData.map((n, i) => ({
    id: n.id || `news-${i + 1}`,
    slug: n.slug,
    title: n.title?.id || n.title,
    category: n.category || 'Berita',
    thumbnail: n.thumbnail,
    shortDesc: n.summary?.id || '',
    content: n.content?.id || '',
    author: n.author || 'Tim Media EC',
    publishedAt: '2026-02-10',
    status: 'Published',
    featured: true
  })),
  achievements: achievementsData.map((a, i) => ({
    id: a.id || `ach-${i + 1}`,
    title: a.title?.id || a.title,
    category: a.category || 'Achievements',
    description: a.desc?.id || '',
    year: a.year || '2025',
    image: a.image,
    documentation: 'Dokumentasi EC UNU Yogyakarta',
    featured: i < 2
  })),
  partners: partnersData.map((p, i) => ({
    id: p.id || `prt-${i + 1}`,
    name: p.name,
    logo: '',
    logoText: p.logoText,
    category: p.type || 'Mitra',
    description: p.desc || '',
    websiteUrl: '',
    collaborationDetails: p.typeEn || '',
    displayStatus: 'published'
  })),
  recruitment: {
    periode: 'Batch 2026',
    isOpen: true,
    startDate: '2026-03-01',
    endDate: '2026-04-30',
    applicantsCount: 2,
    requirements: [
      'Mahasiswa aktif Universitas Nahdlatul Ulama Yogyakarta.',
      'Memiliki minat dan komitmen di bidang kewirausahaan.'
    ],
    divisions: [
      { id: 'div-1', name: 'Business Development & Enterprises', desc: 'Mengelola konsinyasi dan unit bisnis.', quota: 12 },
      { id: 'div-2', name: 'Creative, Media & Production', desc: 'Mengelola konten media dan podcast.', quota: 10 }
    ]
  },
  applications: [
    {
      id: 'app-1',
      ticketCode: 'EC-REC-4821',
      name: 'Muhammad Rizky Pratama',
      email: 'rizky.pratama@student.unu-jogja.ac.id',
      whatsapp: '081987654321',
      studyProgram: 'S1 Manajemen',
      division: 'Business Development & Enterprises',
      motivation: 'Ingin belajar mengelola unit usaha ritel mahasiswa.',
      status: 'Under Review',
      adminNotes: '',
      createdAt: '2026-03-11T10:30:00Z'
    }
  ],
  partnerships: [
    {
      id: 'msg-1',
      name: 'Budi Hartono',
      company: 'PT Sinar Sosro Regional Yogyakarta',
      email: 'budi.hartono@sinarsosro.id',
      whatsapp: '081223344556',
      partnershipType: 'Konsinyasi / Distribusi Produk',
      message: 'Tertarik menjajaki program pasokan minuman untuk event kampus.',
      status: 'New',
      createdAt: '2026-03-14T11:00:00Z'
    }
  ],
  media: [
    { id: 'med-1', name: 'Official EC Logo', filename: 'logo-ec.png', url: '/logo-ec.png', mimeType: 'image/png', size: 48200 },
    { id: 'med-2', name: 'Podcast BAZNAS DIY', filename: 'podcast.jpg', url: '/images/podcast.jpg', mimeType: 'image/jpeg', size: 185400 },
    { id: 'med-3', name: 'UNU Student Leader', filename: 'unu-leader.jpg', url: '/images/unu-leader.jpg', mimeType: 'image/jpeg', size: 162100 }
  ],
  settings: {
    organizationName: 'Entrepreneurs Club UNU Yogyakarta',
    websiteName: 'Entrepreneurs Club — UNU Yogyakarta',
    logo: '/logo-ec.png',
    favicon: '/logo-ec.png',
    contactEmail: 'entrepreneurs.club@unu-jogja.ac.id',
    whatsapp: '+62 838-2469-5561',
    instagram: 'https://www.instagram.com/unupreneurs.club/',
    youtube: 'https://www.youtube.com/@EntrepreneursClubUNUJogja',
    tiktok: 'https://www.tiktok.com/@unupreneurs.club',
    websiteDescription: 'Komunitas kewirausahaan resmi mahasiswa Universitas Nahdlatul Ulama Yogyakarta.',
    defaultLanguage: 'id',
    seoTitle: 'Entrepreneurs Club — Universitas Nahdlatul Ulama Yogyakarta',
    metaDescription: 'Turn Your Ideas Into Real Businesses.'
  },
  activities: [
    { id: 'act-1', type: 'info', text: 'Mode Preview Lokal aktif (data dummy sementara di browser)', createdAt: new Date().toISOString() }
  ]
};

const STORAGE_KEY = 'ec_preview_store_v1';

const loadPersistedStore = (defaults) => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return { ...defaults, ...parsed };
  } catch {
    return defaults;
  }
};

export const mockAdminStore = loadPersistedStore(store);

export const saveMockStore = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockAdminStore));
  } catch {
    // ignore storage quota errors
  }
};
