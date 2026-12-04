import axios from 'axios';
import {
  eventsData,
  programsData,
  productsData,
  newsData,
  achievementsData,
  partnersData,
  heroEventCards
} from '../data/ecData';
import { mockAdminStore } from './mockAdminStore';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json'
  }
});

let inMemoryToken = null;
export const setSessionToken = (token) => {
  inMemoryToken = token || null;
  if (token) {
    sessionStorage.setItem('ec_admin_token', token);
  } else {
    sessionStorage.removeItem('ec_admin_token');
    sessionStorage.removeItem('ec_admin_user');
  }
};

export const getSessionToken = () => {
  return inMemoryToken || sessionStorage.getItem('ec_admin_token') || null;
};

export const isDemoMode = () => sessionStorage.getItem('ec_admin_demo') === '1';
export const setDemoMode = (enabled) => {
  if (enabled) {
    sessionStorage.setItem('ec_admin_demo', '1');
  } else {
    sessionStorage.removeItem('ec_admin_demo');
  }
};

apiClient.interceptors.request.use((config) => {
  const token = getSessionToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const safeRequest = async (requestFn, fallbackData) => {
  try {
    const res = await requestFn();
    if (res && res.data && res.data.data !== undefined) {
      return res.data;
    }
    return { data: res.data };
  } catch {
    return {
      data: fallbackData,
      isFallback: true,
      meta: { total: Array.isArray(fallbackData) ? fallbackData.length : 1 }
    };
  }
};

const normalizeEvent = (e) => ({
  id: e.id,
  slug: e.slug,
  name: e.judul || e.name || '',
  category: e.kategori || e.category || 'Seminar',
  shortDesc: e.ringkasan || e.shortDesc || '',
  fullDesc: e.deskripsi || e.fullDesc || '',
  poster: e.foto_cover || e.poster || '',
  date: e.tanggal_mulai ? String(e.tanggal_mulai).slice(0, 10) : e.date || '',
  startTime: e.tanggal_mulai ? String(e.tanggal_mulai).slice(11, 16) : e.startTime || '09:00',
  endTime: e.tanggal_selesai ? String(e.tanggal_selesai).slice(11, 16) : e.endTime || '12:00',
  location: e.lokasi || e.location || '',
  registrationStatus: e.pendaftaran_dibuka ? 'open' : 'closed',
  status: e.status_event || e.status || 'Upcoming',
  displayOnHomepage: e.status_aktif !== false,
  quota: e.kuota ?? e.quota ?? 100
});

const normalizeProgram = (p) => ({
  id: p.id,
  slug: p.slug,
  name: p.nama || p.name || '',
  category: p.kategori || p.category || '',
  shortDesc: p.deskripsi_singkat || p.shortDesc || '',
  fullDesc: p.deskripsi_lengkap || p.fullDesc || '',
  image: p.foto_cover || p.image || '',
  status: p.status_aktif === false ? 'inactive' : p.status || 'active',
  order: p.urutan ?? p.order ?? 1,
  displayOnHomepage: p.status_aktif !== false
});

const normalizeProduct = (p) => ({
  id: p.id,
  slug: p.slug,
  name: p.nama || p.name || '',
  category: p.kategori || p.category || 'Merchandise',
  description: p.deskripsi || p.description || '',
  image: p.foto_cover || p.image || '',
  price: Number(p.harga ?? p.price ?? 0),
  stock: p.stok ?? p.stock ?? 0,
  availability: p.status_stok === 'habis' ? 'Out of Stock' : p.availability || 'Ready Stock',
  whatsappLink: p.link_wa || p.whatsappLink || '',
  marketplaceLink: p.link_shopee || p.marketplaceLink || '',
  featured: Boolean(p.unggulan ?? p.featured)
});

const normalizeNews = (n) => ({
  id: n.id,
  slug: n.slug,
  title: n.judul || n.title || '',
  category: n.kategori || n.category || 'Berita',
  thumbnail: n.gambar_sampul || n.thumbnail || '',
  shortDesc: n.ringkasan || n.shortDesc || '',
  content: n.isi || n.content || '',
  author: n.penulis || n.author || 'Tim Media EC',
  publishedAt: n.published_at ? String(n.published_at).slice(0, 10) : n.publishedAt || '',
  status: n.status ? n.status.charAt(0).toUpperCase() + n.status.slice(1) : 'Draft',
  featured: Boolean(n.unggulan ?? n.featured)
});

const normalizeAchievement = (a) => ({
  id: a.id,
  title: a.judul || a.title || '',
  category: a.tipe === 'karya' ? 'Works & Creations' : a.tipe === 'prestasi' ? 'Achievements' : a.category || 'Achievements',
  description: a.deskripsi || a.description || '',
  year: String(a.tahun || a.year || new Date().getFullYear()),
  image: a.gambar || a.image || '',
  documentation: a.nama_anggota || a.documentation || '',
  featured: Boolean(a.unggulan ?? a.featured)
});

const normalizePartner = (p) => ({
  id: p.id,
  name: p.nama_mitra || p.name || '',
  logo: p.logo_url || p.logo || '',
  logoText: p.logoText || (p.nama_mitra || p.name || '').slice(0, 8).toUpperCase(),
  category: p.tier || p.category || 'Mitra',
  description: p.deskripsi || p.description || '',
  websiteUrl: p.website_url || p.websiteUrl || '',
  collaborationDetails: p.kolaborasi || p.collaborationDetails || '',
  displayStatus: p.status_tampil === false ? 'hidden' : p.displayStatus || 'published'
});

export const api = {
  getHome: () =>
    safeRequest(async () => {
      const res = await apiClient.get('/home');
      const d = res.data?.data;
      if (!d) return res;
      return {
        data: {
          data: {
            about: d.about,
            stats: Array.isArray(d.statistik)
              ? d.statistik.map((s) => ({ labelId: s.label, labelEn: s.label, value: String(s.nilai_angka ?? s.nilai ?? '') }))
              : d.stats,
            heroEvents: Array.isArray(d.event_aktif) ? d.event_aktif.map(normalizeEvent) : d.heroEvents,
            events: Array.isArray(d.event_aktif) ? d.event_aktif.map(normalizeEvent) : d.events,
            programs: Array.isArray(d.program) ? d.program.map(normalizeProgram) : d.programs,
            products: Array.isArray(d.produk_unggulan) ? d.produk_unggulan.map(normalizeProduct) : d.products,
            news: Array.isArray(d.berita_terbaru) ? d.berita_terbaru.map(normalizeNews) : d.news,
            partners: Array.isArray(d.mitra) ? d.mitra.map(normalizePartner) : d.partners
          }
        }
      };
    }, {
      about: { tagline: 'Turn Your Ideas Into Real Businesses.' },
      stats: [
        { labelId: 'Anggota Aktif', labelEn: 'Active Members', value: '40+' },
        { labelId: 'Program Unggulan', labelEn: 'Core Programs', value: '6' },
        { labelId: 'Kegiatan & Workshop', labelEn: 'Events & Workshops', value: '15+' },
        { labelId: 'Mitra Kolaboratif', labelEn: 'Partner Collaborations', value: '10+' }
      ],
      heroEvents: heroEventCards,
      events: eventsData,
      programs: programsData,
      products: productsData,
      news: newsData,
      achievements: achievementsData,
      partners: partnersData
    }),

  getHomepage: () => safeRequest(() => apiClient.get('/home'), null),
  getAbout: () => safeRequest(() => apiClient.get('/about'), null),
  getPrograms: (params) => safeRequest(() => apiClient.get('/programs', { params }), programsData),
  getProgramBySlug: (slug) =>
    safeRequest(
      () => apiClient.get(`/programs/${slug}`),
      programsData.find((p) => p.id === slug || p.name.toLowerCase().includes(slug.toLowerCase())) || programsData[0]
    ),
  getEvents: (params) => safeRequest(() => apiClient.get('/events', { params }), eventsData),
  getEventBySlug: (slug) =>
    safeRequest(
      () => apiClient.get(`/events/${slug}`),
      eventsData.find((e) => e.slug === slug) || eventsData[0]
    ),
  registerEvent: async (eventId, data) => {
    const res = await apiClient.post(`/events/${eventId}/register`, {
      nama_lengkap: data.fullName || data.name || data.nama,
      email: data.email,
      whatsapp: data.phone || data.whatsapp,
      instansi: data.institution || data.institusi || 'UNU Yogyakarta',
      website: ''
    });
    return res.data;
  },
  getProducts: (params) => safeRequest(() => apiClient.get('/products', { params }), productsData),
  clickProduct: async (id, jenis = 'whatsapp') => {
    try {
      await apiClient.post(`/products/${id}/click`, { tipe: jenis });
    } catch {
      // ignore offline tracking
    }
  },
  getNews: (params) => safeRequest(() => apiClient.get('/news', { params }), newsData),
  getNewsBySlug: (slug) =>
    safeRequest(
      () => apiClient.get(`/news/${slug}`),
      newsData.find((n) => n.slug === slug) || newsData[0]
    ),
  getAchievements: (params) => safeRequest(() => apiClient.get('/achievements', { params }), achievementsData),
  getPartners: () => safeRequest(() => apiClient.get('/partners'), partnersData),
  submitPartnership: async (data) => {
    const res = await apiClient.post('/partnerships', {
      nama_instansi: data.company,
      nama_pic: data.name,
      email_pic: data.email,
      whatsapp_pic: data.phone,
      jenis_kerja_sama: data.partnershipType,
      pesan: data.message,
      website: ''
    });
    return res.data;
  },
  getRecruitment: () =>
    safeRequest(() => apiClient.get('/recruitment'), {
      periode: 'Batch 2026',
      isOpen: true,
      startDate: '2026-03-01',
      endDate: '2026-04-30'
    }),
  applyRecruitment: async (data) => {
    const res = await apiClient.post('/recruitment/apply', {
      nama_lengkap: data.name,
      email: data.email,
      whatsapp: data.phone,
      prodi: data.studyProgram || '-',
      divisi_pilihan: data.division,
      motivasi: data.motivation,
      website: ''
    });
    return res.data;
  },
  checkRecruitmentStatus: (kodeTiket) =>
    apiClient.get('/recruitment/status', { params: { kode_tiket: kodeTiket } }).then((r) => r.data),
  getSettings: () => safeRequest(() => apiClient.get('/admin/settings'), null)
};

export const adminApi = {
  // Auth (integrated with be-ec POST /api/admin/login)
  login: async (username, password) => {
    setDemoMode(false);
    const res = await apiClient.post('/admin/login', { username, password });
    const payload = res.data?.data;
    if (payload?.access_token) {
      setSessionToken(payload.access_token);
      const userObj = {
        id: 'admin-ec',
        name: username,
        email: username,
        role: 'admin',
        avatar: '/logo-ec.png'
      };
      sessionStorage.setItem('ec_admin_user', JSON.stringify(userObj));
      return { token: payload.access_token, user: userObj };
    }
    throw new Error('Token tidak ditemukan pada respons server.');
  },
  logout: async () => {
    setDemoMode(false);
    setSessionToken(null);
  },
  me: async () => {
    if (isDemoMode()) {
      return {
        id: 'demo-admin',
        name: 'Admin Preview (Demo)',
        email: 'preview-lokal@ec-unuyogya.local',
        role: 'preview',
        avatar: '/logo-ec.png'
      };
    }
    // Verify bearer token against protected be-ec dashboard endpoint
    await apiClient.get('/admin/dashboard');
    try {
      const saved = JSON.parse(sessionStorage.getItem('ec_admin_user') || 'null');
      if (saved) return saved;
    } catch {
      // fallback
    }
    return { id: 'admin-ec', name: 'Admin EC', email: 'admin', role: 'admin', avatar: '/logo-ec.png' };
  },
  updateProfile: async (payload) => {
    const updated = { id: 'admin-ec', role: 'admin', ...payload };
    sessionStorage.setItem('ec_admin_user', JSON.stringify(updated));
    return updated;
  },
  changePassword: async () => ({ success: true, message: 'Perubahan password dikelola via konfigurasi ADMIN_PASSWORD pada server backend.' }),

  // Dashboard
  getDashboard: async () => {
    if (isDemoMode()) {
      return {
        counts: {
          events: mockAdminStore.events.length,
          programs: mockAdminStore.programs.length,
          products: mockAdminStore.products.length,
          news: mockAdminStore.news.length,
          applications: mockAdminStore.applications.length,
          partnerships: mockAdminStore.partnerships.length,
          eventRegistrations: mockAdminStore.eventRegistrations.length,
          newMessages: mockAdminStore.partnerships.filter((p) => p.status === 'New').length,
          pendingApplications: mockAdminStore.applications.filter((a) => a.status === 'Pending').length
        },
        activities: mockAdminStore.activities,
        recentApplications: mockAdminStore.applications.slice(0, 5),
        recentRegistrations: mockAdminStore.eventRegistrations.slice(0, 5),
        recentPartnerships: mockAdminStore.partnerships.slice(0, 5)
      };
    }
    const res = await apiClient.get('/admin/dashboard');
    const d = res.data?.data || {};
    return {
      counts: {
        events: d.jumlah_event ?? 0,
        programs: 6,
        products: d.jumlah_produk ?? 0,
        news: d.jumlah_berita ?? 0,
        applications: d.pelamar_baru ?? 0,
        partnerships: d.pengajuan_kerja_sama_baru ?? 0,
        eventRegistrations: d.jumlah_pendaftar_event ?? 0,
        newMessages: d.pengajuan_kerja_sama_baru ?? 0,
        pendingApplications: d.pelamar_baru ?? 0
      },
      activities: d.pengingat_berita?.perlu_pengingat
        ? [{ id: 'remind-1', text: 'Pengingat: Belum ada berita baru diterbitkan dalam 14 hari terakhir.', createdAt: new Date().toISOString() }]
        : [],
      recentApplications: [],
      recentRegistrations: [],
      recentPartnerships: []
    };
  },

  // About
  getAbout: async () => (isDemoMode() ? mockAdminStore.about : (await apiClient.get('/about')).data.data),
  saveAbout: async (payload) => {
    if (isDemoMode()) {
      mockAdminStore.about = { ...mockAdminStore.about, ...payload };
      return mockAdminStore.about;
    }
    return (await apiClient.put('/admin/settings', payload)).data.data;
  },

  // Homepage
  getHomepage: async () => (isDemoMode() ? mockAdminStore.homepage : mockAdminStore.homepage),
  saveHomepage: async (payload) => {
    mockAdminStore.homepage = { ...mockAdminStore.homepage, ...payload };
    return mockAdminStore.homepage;
  },

  // Programs
  getPrograms: async () => {
    if (isDemoMode()) return [...mockAdminStore.programs];
    const res = await apiClient.get('/admin/programs');
    return (res.data?.data || []).map(normalizeProgram);
  },
  createProgram: async (payload) => {
    if (isDemoMode()) {
      const item = { id: `prog-${Date.now()}`, ...payload };
      mockAdminStore.programs.push(item);
      return item;
    }
    const res = await apiClient.post('/admin/programs', {
      nama: payload.name,
      slug: payload.slug || undefined,
      kategori: payload.category,
      deskripsi_singkat: payload.shortDesc,
      deskripsi_lengkap: payload.fullDesc,
      foto_cover: payload.image || undefined,
      status_aktif: payload.status === 'active'
    });
    return normalizeProgram(res.data.data);
  },
  updateProgram: async (id, payload) => {
    if (isDemoMode()) {
      mockAdminStore.programs = mockAdminStore.programs.map((p) => (p.id === id ? { ...p, ...payload, id } : p));
      return mockAdminStore.programs.find((p) => p.id === id);
    }
    const res = await apiClient.patch(`/admin/programs/${id}`, {
      nama: payload.name,
      kategori: payload.category,
      deskripsi_singkat: payload.shortDesc,
      deskripsi_lengkap: payload.fullDesc,
      foto_cover: payload.image || undefined,
      status_aktif: payload.status === 'active'
    });
    return normalizeProgram(res.data.data);
  },
  deleteProgram: async (id) => {
    if (isDemoMode()) {
      mockAdminStore.programs = mockAdminStore.programs.filter((p) => p.id !== id);
      return { success: true };
    }
    return (await apiClient.delete(`/admin/programs/${id}`)).data;
  },

  // Events
  getEvents: async () => {
    if (isDemoMode()) return [...mockAdminStore.events];
    const res = await apiClient.get('/admin/events');
    return (res.data?.data || []).map(normalizeEvent);
  },
  createEvent: async (payload) => {
    if (isDemoMode()) {
      const item = { id: `evt-${Date.now()}`, ...payload };
      mockAdminStore.events.unshift(item);
      return item;
    }
    const startIso = `${payload.date || new Date().toISOString().slice(0, 10)}T${payload.startTime || '09:00'}:00.000Z`;
    const endIso = `${payload.date || new Date().toISOString().slice(0, 10)}T${payload.endTime || '12:00'}:00.000Z`;
    const res = await apiClient.post('/admin/events', {
      judul: payload.name,
      kategori: payload.category,
      ringkasan: payload.shortDesc,
      deskripsi: payload.fullDesc,
      foto_cover: payload.poster || undefined,
      tanggal_mulai: startIso,
      tanggal_selesai: endIso,
      batas_daftar: startIso,
      lokasi: payload.location,
      kuota: Number(payload.quota) || 100,
      pendaftaran_dibuka: payload.registrationStatus === 'open',
      status_aktif: payload.displayOnHomepage !== false
    });
    return normalizeEvent(res.data.data);
  },
  updateEvent: async (id, payload) => {
    if (isDemoMode()) {
      mockAdminStore.events = mockAdminStore.events.map((e) => (e.id === id ? { ...e, ...payload, id } : e));
      return mockAdminStore.events.find((e) => e.id === id);
    }
    const res = await apiClient.patch(`/admin/events/${id}`, {
      judul: payload.name,
      kategori: payload.category,
      ringkasan: payload.shortDesc,
      deskripsi: payload.fullDesc,
      foto_cover: payload.poster || undefined,
      lokasi: payload.location,
      kuota: Number(payload.quota) || 100,
      pendaftaran_dibuka: payload.registrationStatus === 'open',
      status_aktif: payload.displayOnHomepage !== false
    });
    return normalizeEvent(res.data.data);
  },
  deleteEvent: async (id) => {
    if (isDemoMode()) {
      mockAdminStore.events = mockAdminStore.events.filter((e) => e.id !== id);
      return { success: true };
    }
    return (await apiClient.delete(`/admin/events/${id}`)).data;
  },

  // Event Registrations
  getEventRegistrations: async () => {
    if (isDemoMode()) return [...mockAdminStore.eventRegistrations];
    const evts = await adminApi.getEvents();
    const allRegs = [];
    for (const ev of evts.slice(0, 10)) {
      try {
        const res = await apiClient.get(`/admin/events/${ev.id}/registrations`);
        for (const r of res.data?.data || []) {
          allRegs.push({
            id: r.id,
            eventId: ev.id,
            eventName: ev.name,
            ticketCode: r.kode_tiket || r.id,
            name: r.nama_lengkap,
            email: r.email,
            whatsapp: r.whatsapp,
            institution: r.instansi,
            status: r.status_kehadiran || 'Pending',
            createdAt: r.created_at
          });
        }
      } catch {
        // skip
      }
    }
    return allRegs;
  },
  updateEventRegistration: async (id, payload) => {
    mockAdminStore.eventRegistrations = mockAdminStore.eventRegistrations.map((r) => (r.id === id ? { ...r, ...payload, id } : r));
    return mockAdminStore.eventRegistrations.find((r) => r.id === id);
  },
  deleteEventRegistration: async (id) => {
    mockAdminStore.eventRegistrations = mockAdminStore.eventRegistrations.filter((r) => r.id !== id);
    return { success: true };
  },

  // Products
  getProducts: async () => {
    if (isDemoMode()) return [...mockAdminStore.products];
    const res = await apiClient.get('/admin/products');
    return (res.data?.data || []).map(normalizeProduct);
  },
  createProduct: async (payload) => {
    if (isDemoMode()) {
      const item = { id: `prd-${Date.now()}`, ...payload };
      mockAdminStore.products.unshift(item);
      return item;
    }
    const res = await apiClient.post('/admin/products', {
      nama: payload.name,
      kategori: payload.category,
      deskripsi: payload.description,
      foto_cover: payload.image || undefined,
      harga: Number(payload.price) || 0,
      status_stok: payload.availability === 'Out of Stock' ? 'habis' : 'tersedia',
      link_wa: payload.whatsappLink || undefined,
      link_shopee: payload.marketplaceLink || undefined,
      unggulan: Boolean(payload.featured),
      status_tampil: true
    });
    return normalizeProduct(res.data.data);
  },
  updateProduct: async (id, payload) => {
    if (isDemoMode()) {
      mockAdminStore.products = mockAdminStore.products.map((p) => (p.id === id ? { ...p, ...payload, id } : p));
      return mockAdminStore.products.find((p) => p.id === id);
    }
    const res = await apiClient.patch(`/admin/products/${id}`, {
      nama: payload.name,
      kategori: payload.category,
      deskripsi: payload.description,
      foto_cover: payload.image || undefined,
      harga: Number(payload.price) || 0,
      status_stok: payload.availability === 'Out of Stock' ? 'habis' : 'tersedia',
      link_wa: payload.whatsappLink || undefined,
      link_shopee: payload.marketplaceLink || undefined,
      unggulan: Boolean(payload.featured)
    });
    return normalizeProduct(res.data.data);
  },
  deleteProduct: async (id) => {
    if (isDemoMode()) {
      mockAdminStore.products = mockAdminStore.products.filter((p) => p.id !== id);
      return { success: true };
    }
    return (await apiClient.delete(`/admin/products/${id}`)).data;
  },

  // News
  getNews: async () => {
    if (isDemoMode()) return [...mockAdminStore.news];
    const res = await apiClient.get('/admin/news');
    return (res.data?.data || []).map(normalizeNews);
  },
  createNews: async (payload) => {
    if (isDemoMode()) {
      const item = { id: `news-${Date.now()}`, ...payload };
      mockAdminStore.news.unshift(item);
      return item;
    }
    const res = await apiClient.post('/admin/news', {
      judul: payload.title,
      kategori: payload.category,
      gambar_sampul: payload.thumbnail || undefined,
      ringkasan: payload.shortDesc,
      isi: payload.content,
      status: String(payload.status || 'draft').toLowerCase()
    });
    return normalizeNews(res.data.data);
  },
  updateNews: async (id, payload) => {
    if (isDemoMode()) {
      mockAdminStore.news = mockAdminStore.news.map((n) => (n.id === id ? { ...n, ...payload, id } : n));
      return mockAdminStore.news.find((n) => n.id === id);
    }
    const res = await apiClient.patch(`/admin/news/${id}`, {
      judul: payload.title,
      kategori: payload.category,
      gambar_sampul: payload.thumbnail || undefined,
      ringkasan: payload.shortDesc,
      isi: payload.content,
      status: String(payload.status || 'draft').toLowerCase()
    });
    return normalizeNews(res.data.data);
  },
  deleteNews: async (id) => {
    if (isDemoMode()) {
      mockAdminStore.news = mockAdminStore.news.filter((n) => n.id !== id);
      return { success: true };
    }
    return (await apiClient.delete(`/admin/news/${id}`)).data;
  },

  // Achievements
  getAchievements: async () => {
    if (isDemoMode()) return [...mockAdminStore.achievements];
    const res = await apiClient.get('/admin/achievements');
    return (res.data?.data || []).map(normalizeAchievement);
  },
  createAchievement: async (payload) => {
    if (isDemoMode()) {
      const item = { id: `ach-${Date.now()}`, ...payload };
      mockAdminStore.achievements.unshift(item);
      return item;
    }
    const res = await apiClient.post('/admin/achievements', {
      judul: payload.title,
      tipe: payload.category === 'Works & Creations' ? 'karya' : 'prestasi',
      deskripsi: payload.description,
      tahun: Number(payload.year) || new Date().getFullYear(),
      gambar: payload.image || undefined,
      nama_anggota: payload.documentation
    });
    return normalizeAchievement(res.data.data);
  },
  updateAchievement: async (id, payload) => {
    if (isDemoMode()) {
      mockAdminStore.achievements = mockAdminStore.achievements.map((a) => (a.id === id ? { ...a, ...payload, id } : a));
      return mockAdminStore.achievements.find((a) => a.id === id);
    }
    const res = await apiClient.patch(`/admin/achievements/${id}`, {
      judul: payload.title,
      tipe: payload.category === 'Works & Creations' ? 'karya' : 'prestasi',
      deskripsi: payload.description,
      tahun: Number(payload.year) || new Date().getFullYear(),
      gambar: payload.image || undefined,
      nama_anggota: payload.documentation
    });
    return normalizeAchievement(res.data.data);
  },
  deleteAchievement: async (id) => {
    if (isDemoMode()) {
      mockAdminStore.achievements = mockAdminStore.achievements.filter((a) => a.id !== id);
      return { success: true };
    }
    return (await apiClient.delete(`/admin/achievements/${id}`)).data;
  },

  // Partners
  getPartners: async () => {
    if (isDemoMode()) return [...mockAdminStore.partners];
    const res = await apiClient.get('/admin/partners');
    return (res.data?.data || []).map(normalizePartner);
  },
  createPartner: async (payload) => {
    if (isDemoMode()) {
      const item = { id: `prt-${Date.now()}`, ...payload };
      mockAdminStore.partners.unshift(item);
      return item;
    }
    const res = await apiClient.post('/admin/partners', {
      nama_mitra: payload.name,
      logo_url: payload.logo || undefined,
      tier: payload.category,
      deskripsi: payload.description,
      website_url: payload.websiteUrl || undefined,
      status_tampil: payload.displayStatus !== 'hidden'
    });
    return normalizePartner(res.data.data);
  },
  updatePartner: async (id, payload) => {
    if (isDemoMode()) {
      mockAdminStore.partners = mockAdminStore.partners.map((p) => (p.id === id ? { ...p, ...payload, id } : p));
      return mockAdminStore.partners.find((p) => p.id === id);
    }
    const res = await apiClient.patch(`/admin/partners/${id}`, {
      nama_mitra: payload.name,
      logo_url: payload.logo || undefined,
      tier: payload.category,
      deskripsi: payload.description,
      website_url: payload.websiteUrl || undefined,
      status_tampil: payload.displayStatus !== 'hidden'
    });
    return normalizePartner(res.data.data);
  },
  deletePartner: async (id) => {
    if (isDemoMode()) {
      mockAdminStore.partners = mockAdminStore.partners.filter((p) => p.id !== id);
      return { success: true };
    }
    return (await apiClient.delete(`/admin/partners/${id}`)).data;
  },

  // Recruitment & Applications
  getRecruitment: async () => {
    if (isDemoMode()) return mockAdminStore.recruitment;
    const res = await apiClient.get('/admin/recruitments');
    const latest = (res.data?.data || [])[0];
    if (!latest) return mockAdminStore.recruitment;
    return {
      id: latest.id,
      periode: latest.judul,
      isOpen: latest.status === 'dibuka',
      startDate: latest.tanggal_buka ? String(latest.tanggal_buka).slice(0, 10) : '',
      endDate: latest.tanggal_tutup ? String(latest.tanggal_tutup).slice(0, 10) : '',
      requirements: mockAdminStore.recruitment.requirements,
      divisions: mockAdminStore.recruitment.divisions
    };
  },
  saveRecruitment: async (payload) => {
    if (isDemoMode() || !payload.id) {
      mockAdminStore.recruitment = { ...mockAdminStore.recruitment, ...payload };
      return mockAdminStore.recruitment;
    }
    return (
      await apiClient.patch(`/admin/recruitments/${payload.id}`, {
        judul: payload.periode,
        status: payload.isOpen ? 'dibuka' : 'ditutup',
        tanggal_buka: payload.startDate ? `${payload.startDate}T00:00:00.000Z` : undefined,
        tanggal_tutup: payload.endDate ? `${payload.endDate}T23:59:59.000Z` : undefined
      })
    ).data.data;
  },
  getApplications: async () => {
    if (isDemoMode()) return [...mockAdminStore.applications];
    const res = await apiClient.get('/admin/applications');
    return (res.data?.data || []).map((a) => ({
      id: a.id,
      ticketCode: a.kode_tiket,
      name: a.nama_lengkap,
      email: a.email,
      whatsapp: a.whatsapp,
      studyProgram: a.prodi,
      division: a.divisi_pilihan,
      motivation: a.motivasi,
      status: a.status_seleksi,
      adminNotes: a.catatan_admin || '',
      createdAt: a.created_at
    }));
  },
  updateApplication: async (id, payload) => {
    if (isDemoMode()) {
      mockAdminStore.applications = mockAdminStore.applications.map((a) => (a.id === id ? { ...a, ...payload, id } : a));
      return mockAdminStore.applications.find((a) => a.id === id);
    }
    return (
      await apiClient.patch('/admin/applications', {
        ids: [id],
        status_seleksi: payload.status,
        catatan_admin: payload.adminNotes
      })
    ).data.data;
  },
  deleteApplication: async (id) => {
    mockAdminStore.applications = mockAdminStore.applications.filter((a) => a.id !== id);
    return { success: true };
  },

  // Partnerships / Messages
  getPartnerships: async () => {
    if (isDemoMode()) return [...mockAdminStore.partnerships];
    const res = await apiClient.get('/admin/partnerships');
    return (res.data?.data || []).map((p) => ({
      id: p.id,
      name: p.nama_pic,
      company: p.nama_instansi,
      email: p.email_pic,
      whatsapp: p.whatsapp_pic,
      partnershipType: p.jenis_kerja_sama,
      message: p.pesan,
      status: p.status,
      createdAt: p.created_at
    }));
  },
  updatePartnership: async (id, payload) => {
    if (isDemoMode()) {
      mockAdminStore.partnerships = mockAdminStore.partnerships.map((p) => (p.id === id ? { ...p, ...payload, id } : p));
      return mockAdminStore.partnerships.find((p) => p.id === id);
    }
    return (
      await apiClient.patch('/admin/partnerships', {
        ids: [id],
        status: payload.status
      })
    ).data.data;
  },
  deletePartnership: async (id) => {
    mockAdminStore.partnerships = mockAdminStore.partnerships.filter((p) => p.id !== id);
    return { success: true };
  },

  // Media Library & Upload (be-ec POST /api/admin/upload multipart)
  getMedia: async () => [...mockAdminStore.media],
  uploadMedia: async (payload) => {
    if (isDemoMode()) {
      const item = { id: `med-${Date.now()}`, name: payload.name, filename: payload.filename, url: payload.dataBase64, mimeType: payload.mimeType, size: 12000 };
      mockAdminStore.media.unshift(item);
      return item;
    }
    if (payload.file) {
      const fd = new FormData();
      fd.append('file', payload.file);
      fd.append('folder', payload.folder || 'lainnya');
      const res = await apiClient.post('/admin/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const uploaded = res.data.data;
      const item = { id: `med-${Date.now()}`, name: payload.name || payload.filename, filename: payload.filename, url: uploaded.url, mimeType: payload.mimeType, size: payload.file.size };
      mockAdminStore.media.unshift(item);
      return item;
    }
    return { id: `med-${Date.now()}`, url: payload.dataBase64 };
  },
  renameMedia: async (id, name) => {
    mockAdminStore.media = mockAdminStore.media.map((m) => (m.id === id ? { ...m, name } : m));
    return mockAdminStore.media.find((m) => m.id === id);
  },
  deleteMedia: async (id) => {
    mockAdminStore.media = mockAdminStore.media.filter((m) => m.id !== id);
    return { success: true };
  },

  // Settings
  getSettings: async () => (isDemoMode() ? mockAdminStore.settings : (await apiClient.get('/admin/settings')).data.data),
  saveSettings: async (payload) => {
    if (isDemoMode()) {
      mockAdminStore.settings = { ...mockAdminStore.settings, ...payload };
      return mockAdminStore.settings;
    }
    return (await apiClient.put('/admin/settings', payload)).data.data;
  }
};

export default api;
