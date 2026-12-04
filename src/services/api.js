import axios from 'axios';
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

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    if (status === 401 && url.includes('/admin/') && !url.includes('/admin/login')) {
      setSessionToken(null);
      setDemoMode(false);
    }
    return Promise.reject(error);
  }
);

export const extractErrorMessage = (err, fallback = 'Terjadi kesalahan pada server.') => {
  const apiErr = err?.response?.data?.error;
  if (apiErr) {
    if (Array.isArray(apiErr.details) && apiErr.details.length > 0) {
      const first = apiErr.details[0];
      return `${apiErr.message} (${first.field ? `${first.field}: ` : ''}${first.message})`;
    }
    if (apiErr.message) return apiErr.message;
  }
  return err?.message || fallback;
};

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

const normalizePhone = (val) => {
  if (!val) return null;
  const raw = String(val).trim();
  const waMatch = raw.match(/wa\.me\/(\+?\d+)/i);
  const digits = (waMatch ? waMatch[1] : raw).replace(/[^\d+]/g, '');
  if (!digits) return null;
  if (digits.startsWith('62')) return `0${digits.slice(2)}`;
  if (digits.startsWith('+62')) return digits;
  if (digits.startsWith('08')) return digits;
  return digits;
};

const cleanOptionalUrl = (val) => {
  if (!val) return null;
  const trimmed = String(val).trim();
  if (!trimmed) return null;
  return trimmed;
};

const normalizeEvent = (e) => {
  const startStr = e.tanggal_mulai ? String(e.tanggal_mulai) : '';
  const endStr = e.tanggal_selesai ? String(e.tanggal_selesai) : '';
  return {
    id: e.id,
    slug: e.slug,
    name: e.judul || e.name || '',
    category: e.kategori || e.category || 'Seminar',
    shortDesc: e.ringkasan || (e.deskripsi ? String(e.deskripsi).slice(0, 160) : '') || e.shortDesc || '',
    fullDesc: e.deskripsi || e.fullDesc || '',
    poster: e.foto_cover || e.poster || '',
    date: startStr ? startStr.slice(0, 10) : e.date || '',
    startTime: startStr && startStr.length >= 16 ? startStr.slice(11, 16) : e.startTime || '09:00',
    endTime: endStr && endStr.length >= 16 ? endStr.slice(11, 16) : e.endTime || '12:00',
    location: e.lokasi || e.location || 'Kampus Terpadu UNU Yogyakarta',
    registrationStatus: e.pendaftaran_dibuka ? 'open' : 'closed',
    status: e.status_event || e.status || (e.pendaftaran_dibuka ? 'Upcoming' : 'Completed'),
    displayOnHomepage: e.status_aktif !== false,
    quota: e.kuota ?? e.quota ?? 100,
    remainingQuota: e.sisa_kuota ?? e.kuota ?? 100,
    deadline: e.batas_daftar ? String(e.batas_daftar) : ''
  };
};

const normalizeProgram = (p) => ({
  id: p.id,
  slug: p.slug,
  name: p.nama || p.name || '',
  category: p.kategori || p.category || '',
  shortDesc: p.deskripsi_singkat || (p.deskripsi ? String(p.deskripsi).slice(0, 160) : '') || p.shortDesc || '',
  fullDesc: p.deskripsi || p.deskripsi_lengkap || p.fullDesc || '',
  image: p.foto_cover || p.image || '',
  gallery: Array.isArray(p.galeri) ? p.galeri : [],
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
  gallery: Array.isArray(p.galeri) ? p.galeri : [],
  price: Number(p.harga ?? p.price ?? 0),
  stock: p.stok ?? p.stock ?? (p.status_stok === 'habis' ? 0 : 10),
  availability: p.status_stok === 'habis' ? 'Out of Stock' : p.availability || 'Ready Stock',
  whatsappLink: p.link_whatsapp || p.no_whatsapp || p.link_wa || p.whatsappLink || '',
  marketplaceLink: p.link_shopee || p.marketplaceLink || '',
  featured: Boolean(p.unggulan ?? p.featured)
});

const normalizeNews = (n) => ({
  id: n.id,
  slug: n.slug,
  title: n.judul || n.title || '',
  category: n.kategori || n.category || 'Berita',
  thumbnail: n.gambar_sampul || n.thumbnail || '',
  shortDesc: n.ringkasan || (n.konten ? String(n.konten).replace(/<[^>]+>/g, '').slice(0, 160) : '') || n.shortDesc || '',
  content: n.konten || n.isi || n.content || '',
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
  externalLink: a.link_eksternal || a.externalLink || '',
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

const APP_STATUS_TO_BE = {
  Pending: 'terkirim',
  'Under Review': 'seleksi_berkas',
  Interview: 'wawancara',
  Accepted: 'diterima',
  Rejected: 'tidak_lolos'
};

const APP_STATUS_FROM_BE = {
  terkirim: 'Pending',
  seleksi_berkas: 'Under Review',
  wawancara: 'Under Review',
  diterima: 'Accepted',
  tidak_lolos: 'Rejected'
};

const PARTNER_STATUS_TO_BE = {
  New: 'baru',
  Read: 'dihubungi',
  'In Progress': 'dihubungi',
  Completed: 'selesai'
};

const PARTNER_STATUS_FROM_BE = {
  baru: 'New',
  dihubungi: 'In Progress',
  selesai: 'Completed'
};

export const api = {
  getHome: () =>
    safeRequest(async () => {
      const res = await apiClient.get('/home');
      const d = res.data?.data;
      if (!d) return res;
      let hpConfig;
      try {
        hpConfig = JSON.parse(localStorage.getItem('ec_homepage_config') || 'null');
      } catch {
        hpConfig = null;
      }
      const normalizedEvents = Array.isArray(d.event_aktif) ? d.event_aktif.map(normalizeEvent) : [];
      let heroEvents = normalizedEvents;
      if (Array.isArray(hpConfig?.heroShowcase) && hpConfig.heroShowcase.length > 0) {
        const mapped = hpConfig.heroShowcase
          .map((slot) => {
            const ev = normalizedEvents.find((item) => item.id === slot.eventId);
            if (!ev) return null;
            return { ...ev, poster: slot.customImage || ev.poster };
          })
          .filter(Boolean);
        if (mapped.length > 0) heroEvents = mapped;
      }
      return {
        data: {
          data: {
            about: d.about,
            homepage: hpConfig,
            stats: Array.isArray(d.statistik)
              ? d.statistik.map((s) => ({ labelId: s.label, labelEn: s.label, value: `${s.prefix || ''}${s.nilai_angka ?? s.nilai ?? ''}${s.suffix || ''}` }))
              : d.stats,
            heroEvents,
            events: normalizedEvents,
            recruitment: d.rekrutmen_aktif || null,
            programs: Array.isArray(d.program) ? d.program.map(normalizeProgram) : d.programs,
            products: Array.isArray(d.produk_unggulan) ? d.produk_unggulan.map(normalizeProduct) : d.products,
            news: Array.isArray(d.berita_terbaru) ? d.berita_terbaru.map(normalizeNews) : d.news,
            social: Array.isArray(d.sosmed) ? d.sosmed : [],
            partners: Array.isArray(d.mitra) ? d.mitra.map(normalizePartner) : d.partners
          }
        }
      };
    }, {
      about: null,
      stats: [],
      heroEvents: [],
      events: [],
      programs: [],
      products: [],
      news: [],
      achievements: [],
      partners: []
    }),

  getHomepage: () => safeRequest(() => apiClient.get('/home'), null),
  getAbout: () => safeRequest(() => apiClient.get('/about'), null),
  getPrograms: (params) =>
    safeRequest(async () => {
      const res = await apiClient.get('/programs', { params });
      return { data: { ...res.data, data: (res.data?.data || []).map(normalizeProgram) } };
    }, []),
  getProgramBySlug: (slug) =>
    safeRequest(async () => {
      const res = await apiClient.get(`/programs/${slug}`);
      return { data: { data: normalizeProgram(res.data.data) } };
    }, null),
  getEvents: (params) =>
    safeRequest(async () => {
      const res = await apiClient.get('/events', { params });
      return { data: { ...res.data, data: (res.data?.data || []).map(normalizeEvent) } };
    }, []),
  getEventBySlug: (slug) =>
    safeRequest(async () => {
      const res = await apiClient.get(`/events/${slug}`);
      return { data: { data: normalizeEvent(res.data.data) } };
    }, null),
  registerEvent: async (eventId, data) => {
    const res = await apiClient.post(`/events/${eventId}/register`, {
      nama: data.fullName || data.name || data.nama,
      institusi: data.institution || data.institusi || data.studyProgram || 'UNU Yogyakarta',
      email: data.email,
      no_whatsapp: normalizePhone(data.phone || data.whatsapp || data.no_whatsapp),
      website: ''
    });
    return res.data;
  },
  getProducts: (params) =>
    safeRequest(async () => {
      const res = await apiClient.get('/products', { params });
      return { data: { ...res.data, data: (res.data?.data || []).map(normalizeProduct) } };
    }, []),
  getProductBySlug: (slug) =>
    safeRequest(async () => {
      const res = await apiClient.get(`/products/${slug}`);
      return { data: { data: normalizeProduct(res.data.data) } };
    }, null),
  clickProduct: async (id, jenis = 'whatsapp') => {
    try {
      await apiClient.post(`/products/${id}/click`, { channel: jenis === 'shopee' ? 'shopee' : 'whatsapp' });
    } catch {
      // ignore offline tracking
    }
  },
  getNews: (params) =>
    safeRequest(async () => {
      const res = await apiClient.get('/news', { params });
      return { data: { ...res.data, data: (res.data?.data || []).map(normalizeNews) } };
    }, []),
  getNewsBySlug: (slug) =>
    safeRequest(async () => {
      const res = await apiClient.get(`/news/${slug}`);
      return { data: { data: normalizeNews(res.data.data) } };
    }, null),
  getAchievements: (params) =>
    safeRequest(async () => {
      const res = await apiClient.get('/achievements', { params });
      return { data: { ...res.data, data: (res.data?.data || []).map(normalizeAchievement) } };
    }, []),
  getPartners: () =>
    safeRequest(async () => {
      const res = await apiClient.get('/partners');
      return { data: { ...res.data, data: (res.data?.data || []).map(normalizePartner) } };
    }, []),
  submitPartnership: async (data) => {
    const res = await apiClient.post('/partnerships', {
      nama: data.name,
      institusi: data.company,
      email: data.email,
      no_whatsapp: normalizePhone(data.phone),
      jenis_kerjasama: data.partnershipType,
      pesan: data.message || 'Pengajuan kerja sama melalui portal mitra.',
      website: ''
    });
    return res.data;
  },
  getRecruitment: () =>
    safeRequest(() => apiClient.get('/recruitment'), {
      id: null,
      judul: 'Open Recruitment Batch 2026',
      status: 'dibuka',
      tanggal_buka: '2026-03-01',
      tanggal_tutup: '2026-04-30',
      posisi: []
    }),
  applyRecruitment: async (data) => {
    const res = await apiClient.post('/recruitment/apply', {
      periode_id: data.periode_id,
      nama_lengkap: data.name,
      institusi: data.institution || 'UNU Yogyakarta',
      jurusan_prodi: data.studyProgram || data.faculty || '-',
      angkatan_semester: data.batch || '2025',
      email: data.email,
      no_whatsapp: normalizePhone(data.phone),
      posisi_pilihan_1_id: data.position1Id,
      posisi_pilihan_2_id: data.position2Id || null,
      alasan_bergabung: data.motivation || '-',
      link_cv_portofolio: cleanOptionalUrl(data.cvLink),
      setuju_privasi: true,
      website: ''
    });
    return res.data;
  },
  checkRecruitmentStatus: (code, email) =>
    apiClient.post('/recruitment/status', { code, email }).then((r) => r.data),
  getSettings: () => safeRequest(() => apiClient.get('/about'), null)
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
  changePassword: async () => ({
    success: true,
    message: 'Perubahan password dikelola via konfigurasi ADMIN_PASSWORD pada server backend.'
  }),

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
    const [dashRes, progRes, appsRes, partRes] = await Promise.all([
      apiClient.get('/admin/dashboard'),
      apiClient.get('/admin/programs').catch(() => ({ data: { meta: { total: 0 } } })),
      apiClient.get('/admin/applications', { params: { limit: 5 } }).catch(() => ({ data: { data: [] } })),
      apiClient.get('/admin/partnerships', { params: { limit: 5 } }).catch(() => ({ data: { data: [] } }))
    ]);
    const d = dashRes.data?.data || {};
    return {
      counts: {
        events: d.jumlah_event ?? 0,
        programs: progRes.data?.meta?.total ?? progRes.data?.data?.length ?? 0,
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
      recentApplications: (appsRes.data?.data || []).map((a) => ({
        id: a.id,
        name: a.nama_lengkap,
        division: a.posisi_pilihan_1?.nama_posisi || '-',
        status: APP_STATUS_FROM_BE[a.status_seleksi] || 'Pending'
      })),
      recentRegistrations: [],
      recentPartnerships: (partRes.data?.data || []).map((p) => ({
        id: p.id,
        name: p.nama,
        company: p.institusi,
        status: PARTNER_STATUS_FROM_BE[p.status] || 'New'
      }))
    };
  },

  // About
  getAbout: async () => {
    if (isDemoMode()) return mockAdminStore.about;
    const res = await apiClient.get('/admin/settings');
    const d = res.data?.data || {};
    return {
      tagline: d.tagline || '',
      introduction: d.deskripsi_singkat || '',
      vision: d.visi || '',
      wa_katalog_default: d.wa_katalog_default || '',
      mission: Array.isArray(d.misi) ? d.misi.map((m) => m.teks_misi) : [],
      journey: Array.isArray(d.journey)
        ? d.journey.map((j) => ({
            id: j.id,
            tahun: j.tahun || '',
            judul: j.judul || '',
            deskripsi: j.deskripsi || ''
          }))
        : [],
      output: Array.isArray(d.output)
        ? d.output.map((o) => ({
            id: o.id,
            tahun: o.tahun ?? new Date().getFullYear(),
            judul: o.judul || '',
            deskripsi: o.deskripsi || '',
            gambar_url: o.gambar_url || ''
          }))
        : []
    };
  },
  saveAbout: async (payload) => {
    if (isDemoMode()) {
      mockAdminStore.about = { ...mockAdminStore.about, ...payload };
      return mockAdminStore.about;
    }
    const missionList = Array.isArray(payload.mission) ? payload.mission.filter((m) => String(m).trim()) : [];
    const journeyList = Array.isArray(payload.journey)
      ? payload.journey.filter((j) => String(j.judul || '').trim() && String(j.deskripsi || '').trim())
      : [];
    const outputList = Array.isArray(payload.output)
      ? payload.output.filter((o) => String(o.judul || '').trim() && String(o.deskripsi || '').trim())
      : [];
    const res = await apiClient.put('/admin/settings', {
      tagline: payload.tagline,
      visi: payload.vision || payload.visi,
      deskripsi_singkat: payload.introduction || payload.deskripsi_singkat,
      wa_katalog_default: normalizePhone(payload.wa_katalog_default) ?? null,
      misi: missionList.map((text, idx) => ({
        teks_misi: text,
        gambar_url: null,
        urutan: idx + 1
      })),
      journey: journeyList.map((j, idx) => ({
        ...(j.id ? { id: j.id } : {}),
        tahun: String(j.tahun || new Date().getFullYear()),
        judul: j.judul,
        deskripsi: j.deskripsi,
        urutan: idx + 1
      })),
      output: outputList.map((o, idx) => ({
        ...(o.id ? { id: o.id } : {}),
        judul: o.judul,
        deskripsi: o.deskripsi,
        gambar_url: cleanOptionalUrl(o.gambar_url),
        tahun: Number(o.tahun) || new Date().getFullYear(),
        urutan: idx + 1
      }))
    });
    const d = res.data?.data || {};
    return {
      tagline: d.tagline || '',
      introduction: d.deskripsi_singkat || '',
      vision: d.visi || '',
      wa_katalog_default: d.wa_katalog_default || '',
      mission: Array.isArray(d.misi) ? d.misi.map((m) => m.teks_misi) : [],
      journey: Array.isArray(d.journey)
        ? d.journey.map((j) => ({
            id: j.id,
            tahun: j.tahun || '',
            judul: j.judul || '',
            deskripsi: j.deskripsi || ''
          }))
        : [],
      output: Array.isArray(d.output)
        ? d.output.map((o) => ({
            id: o.id,
            tahun: o.tahun ?? new Date().getFullYear(),
            judul: o.judul || '',
            deskripsi: o.deskripsi || '',
            gambar_url: o.gambar_url || ''
          }))
        : []
    };
  },

  // Homepage
  getHomepage: async () => {
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem('ec_homepage_config') || 'null');
    } catch {
      saved = null;
    }
    const base = { ...mockAdminStore.homepage, ...(saved || {}) };
    if (isDemoMode()) return base;

    const [eventsRes, statsRes] = await Promise.all([
      apiClient.get('/admin/events', { params: { limit: 100 } }).catch(() => ({ data: { data: [] } })),
      apiClient.get('/admin/stats', { params: { limit: 100 } }).catch(() => ({ data: { data: [] } }))
    ]);
    const dbEvents = (eventsRes.data?.data || []).map(normalizeEvent);
    const dbStats = (statsRes.data?.data || []).map((s) => ({
      id: s.id,
      labelId: s.label,
      labelEn: s.label,
      value: `${s.prefix || ''}${s.nilai_angka ?? ''}${s.suffix || ''}`,
      _raw: s
    }));

    let heroShowcase = Array.isArray(base.heroShowcase) ? base.heroShowcase.filter((slot) => dbEvents.some((e) => e.id === slot.eventId)) : [];
    if (heroShowcase.length === 0 && dbEvents.length > 0) {
      heroShowcase = dbEvents
        .filter((e) => e.displayOnHomepage)
        .slice(0, 4)
        .map((e, i) => ({ eventId: e.id, order: i + 1, customImage: e.poster || '' }));
    }

    return {
      ...base,
      heroShowcase,
      stats: dbStats.length > 0 ? dbStats : base.stats
    };
  },
  saveHomepage: async (payload) => {
    const next = { ...mockAdminStore.homepage, ...payload };
    mockAdminStore.homepage = next;
    try {
      localStorage.setItem('ec_homepage_config', JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    if (!isDemoMode()) {
      if (Array.isArray(next.heroShowcase)) {
        for (const slot of next.heroShowcase) {
          if (slot.eventId && slot.customImage) {
            await apiClient.patch(`/admin/events/${slot.eventId}`, { foto_cover: slot.customImage }).catch(() => {});
          }
        }
      }
      if (Array.isArray(next.stats)) {
        for (const st of next.stats) {
          if (st.id) {
            const numMatch = String(st.value || '').match(/[\d.]+/);
            const nilai = numMatch ? Number(numMatch[0]) : 0;
            const suffix = String(st.value || '').replace(/^[\d.\s]+/, '') || null;
            await apiClient.patch(`/admin/stats/${st.id}`, {
              label: st.labelId || st.labelEn || 'Statistik',
              nilai_angka: nilai,
              suffix
            }).catch(() => {});
          }
        }
      }
    }
    return next;
  },

  // Programs
  getPrograms: async () => {
    if (isDemoMode()) return [...mockAdminStore.programs];
    const res = await apiClient.get('/admin/programs', { params: { limit: 100 } });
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
      deskripsi: payload.fullDesc || payload.shortDesc || payload.name,
      foto_cover: cleanOptionalUrl(payload.image),
      galeri: [],
      status_aktif: payload.status !== 'inactive'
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
      deskripsi: payload.fullDesc || payload.shortDesc || payload.name,
      foto_cover: cleanOptionalUrl(payload.image),
      status_aktif: payload.status !== 'inactive'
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
    const res = await apiClient.get('/admin/events', { params: { limit: 100 } });
    return (res.data?.data || []).map(normalizeEvent);
  },
  createEvent: async (payload) => {
    if (isDemoMode()) {
      const item = { id: `evt-${Date.now()}`, ...payload };
      mockAdminStore.events.unshift(item);
      return item;
    }
    const dateStr = payload.date || new Date().toISOString().slice(0, 10);
    const startIso = new Date(`${dateStr}T${payload.startTime || '09:00'}:00.000Z`).toISOString();
    let endIso = new Date(`${dateStr}T${payload.endTime || '12:00'}:00.000Z`).toISOString();
    if (endIso <= startIso) {
      endIso = new Date(new Date(startIso).getTime() + 3 * 3600 * 1000).toISOString();
    }
    const res = await apiClient.post('/admin/events', {
      judul: payload.name,
      slug: payload.slug || undefined,
      deskripsi: payload.fullDesc || payload.shortDesc || payload.name,
      foto_cover: cleanOptionalUrl(payload.poster),
      tanggal_mulai: startIso,
      tanggal_selesai: endIso,
      batas_daftar: startIso,
      kuota: Number(payload.quota) || 100,
      status_aktif: payload.displayOnHomepage !== false
    });
    return normalizeEvent(res.data.data);
  },
  updateEvent: async (id, payload) => {
    if (isDemoMode()) {
      mockAdminStore.events = mockAdminStore.events.map((e) => (e.id === id ? { ...e, ...payload, id } : e));
      return mockAdminStore.events.find((e) => e.id === id);
    }
    const body = {
      judul: payload.name,
      deskripsi: payload.fullDesc || payload.shortDesc || payload.name,
      foto_cover: cleanOptionalUrl(payload.poster),
      kuota: Number(payload.quota) || 100,
      status_aktif: payload.displayOnHomepage !== false
    };
    if (payload.date) {
      const startIso = new Date(`${payload.date}T${payload.startTime || '09:00'}:00.000Z`).toISOString();
      let endIso = new Date(`${payload.date}T${payload.endTime || '12:00'}:00.000Z`).toISOString();
      if (endIso <= startIso) {
        endIso = new Date(new Date(startIso).getTime() + 3 * 3600 * 1000).toISOString();
      }
      body.tanggal_mulai = startIso;
      body.tanggal_selesai = endIso;
      body.batas_daftar = startIso;
    }
    const res = await apiClient.patch(`/admin/events/${id}`, body);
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
        const res = await apiClient.get(`/admin/events/${ev.id}/registrations`, { params: { limit: 100 } });
        for (const r of res.data?.data || []) {
          allRegs.push({
            id: r.id,
            eventId: ev.id,
            eventName: ev.name,
            ticketCode: r.id.slice(0, 8).toUpperCase(),
            name: r.nama,
            email: r.email,
            whatsapp: r.no_whatsapp,
            institution: r.institusi,
            status: 'Confirmed',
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
    const res = await apiClient.get('/admin/products', { params: { limit: 100 } });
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
      slug: payload.slug || undefined,
      kategori: payload.category,
      deskripsi: payload.description || payload.name,
      foto_cover: cleanOptionalUrl(payload.image),
      galeri: [],
      harga: Number(payload.price) || 0,
      status_stok: payload.availability === 'Out of Stock' ? 'habis' : 'tersedia',
      no_whatsapp: normalizePhone(payload.whatsappLink),
      link_shopee: cleanOptionalUrl(payload.marketplaceLink),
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
      deskripsi: payload.description || payload.name,
      foto_cover: cleanOptionalUrl(payload.image),
      harga: Number(payload.price) || 0,
      status_stok: payload.availability === 'Out of Stock' ? 'habis' : 'tersedia',
      no_whatsapp: normalizePhone(payload.whatsappLink),
      link_shopee: cleanOptionalUrl(payload.marketplaceLink),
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
    const res = await apiClient.get('/admin/news', { params: { limit: 100 } });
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
      slug: payload.slug || undefined,
      kategori: payload.category,
      gambar_sampul: cleanOptionalUrl(payload.thumbnail),
      konten: payload.content || payload.shortDesc || payload.title,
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
      gambar_sampul: cleanOptionalUrl(payload.thumbnail),
      konten: payload.content || payload.shortDesc || payload.title,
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
    const res = await apiClient.get('/admin/achievements', { params: { limit: 100 } });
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
      deskripsi: payload.description || payload.title,
      tahun: Number(payload.year) || new Date().getFullYear(),
      gambar: cleanOptionalUrl(payload.image),
      link_eksternal: cleanOptionalUrl(payload.externalLink),
      nama_anggota: payload.documentation || 'Tim EC UNU Yogyakarta'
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
      deskripsi: payload.description || payload.title,
      tahun: Number(payload.year) || new Date().getFullYear(),
      gambar: cleanOptionalUrl(payload.image),
      link_eksternal: cleanOptionalUrl(payload.externalLink),
      nama_anggota: payload.documentation || 'Tim EC UNU Yogyakarta'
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
    const res = await apiClient.get('/admin/partners', { params: { limit: 100 } });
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
      logo_url: cleanOptionalUrl(payload.logo) || 'https://placehold.co/200x80?text=Partner',
      tier: payload.category || null,
      website_url: cleanOptionalUrl(payload.websiteUrl),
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
      logo_url: cleanOptionalUrl(payload.logo) || 'https://placehold.co/200x80?text=Partner',
      tier: payload.category || null,
      website_url: cleanOptionalUrl(payload.websiteUrl),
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
    if (!latest) return { ...mockAdminStore.recruitment, id: null };
    return {
      id: latest.id,
      periode: latest.judul,
      description: latest.deskripsi,
      isOpen: latest.status === 'dibuka',
      startDate: latest.tanggal_buka ? String(latest.tanggal_buka).slice(0, 10) : '',
      endDate: latest.tanggal_tutup ? String(latest.tanggal_tutup).slice(0, 10) : '',
      requirements: Array.isArray(latest.syarat_umum) ? latest.syarat_umum : mockAdminStore.recruitment.requirements,
      divisions: Array.isArray(latest.posisi) && latest.posisi.length
        ? latest.posisi.map((p) => p.nama_posisi)
        : mockAdminStore.recruitment.divisions,
      _rawPosisi: latest.posisi || [],
      applicantsCount: latest.jumlah_pelamar ?? 0
    };
  },
  saveRecruitment: async (payload) => {
    if (isDemoMode()) {
      mockAdminStore.recruitment = { ...mockAdminStore.recruitment, ...payload };
      return mockAdminStore.recruitment;
    }
    const startIso = `${payload.startDate || new Date().toISOString().slice(0, 10)}T00:00:00.000Z`;
    const endIso = `${payload.endDate || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)}T23:59:59.000Z`;
    if (!payload.id) {
      const posisi = (payload.divisions || ['Business Development']).map((name) => ({
        nama_posisi: name,
        deskripsi_tugas: `Bergabung dan berkontribusi di divisi ${name}.`,
        syarat_khusus: 'Mahasiswa aktif UNU Yogyakarta.',
        status_buka: true
      }));
      const res = await apiClient.post('/admin/recruitments', {
        judul: payload.periode || 'Open Recruitment',
        deskripsi: payload.description || 'Open Recruitment Anggota Baru Entrepreneurs Club UNU Yogyakarta.',
        tanggal_buka: startIso,
        tanggal_tutup: endIso,
        status: payload.isOpen ? 'dibuka' : 'ditutup',
        syarat_umum: (payload.requirements || ['Mahasiswa aktif UNU Yogyakarta']).filter(Boolean),
        tahapan_seleksi: [{ nama: 'Seleksi Berkas & Wawancara' }],
        kontak_panitia: {},
        posisi
      });
      return { ...payload, id: res.data.data.id };
    }
    const res = await apiClient.patch(`/admin/recruitments/${payload.id}`, {
      judul: payload.periode,
      status: payload.isOpen ? 'dibuka' : 'ditutup',
      tanggal_buka: startIso,
      tanggal_tutup: endIso,
      syarat_umum: (payload.requirements || []).filter(Boolean)
    });
    return { ...payload, id: res.data.data.id };
  },
  getApplications: async () => {
    if (isDemoMode()) return [...mockAdminStore.applications];
    const res = await apiClient.get('/admin/applications', { params: { limit: 100 } });
    return (res.data?.data || []).map((a) => ({
      id: a.id,
      ticketCode: a.kode_pendaftaran,
      name: a.nama_lengkap,
      email: a.email,
      whatsapp: a.no_whatsapp,
      studyProgram: a.jurusan_prodi,
      division: a.posisi_pilihan_1?.nama_posisi || '-',
      motivation: a.alasan_bergabung,
      status: APP_STATUS_FROM_BE[a.status_seleksi] || 'Pending',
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
        status_seleksi: APP_STATUS_TO_BE[payload.status] || 'terkirim',
        catatan_admin: payload.adminNotes ?? null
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
    const res = await apiClient.get('/admin/partnerships', { params: { limit: 100 } });
    return (res.data?.data || []).map((p) => ({
      id: p.id,
      name: p.nama,
      company: p.institusi,
      email: p.email,
      whatsapp: p.no_whatsapp,
      partnershipType: p.jenis_kerjasama,
      message: p.pesan,
      status: PARTNER_STATUS_FROM_BE[p.status] || 'New',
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
        status: PARTNER_STATUS_TO_BE[payload.status] || 'baru'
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
    throw new Error('File gambar tidak ditemukan.');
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
  getSettings: async () => {
    if (isDemoMode()) return mockAdminStore.settings;
    const res = await apiClient.get('/admin/settings');
    const d = res.data?.data || {};
    return {
      ...mockAdminStore.settings,
      whatsapp: d.wa_katalog_default || mockAdminStore.settings.whatsapp,
      websiteDescription: d.deskripsi_singkat || mockAdminStore.settings.websiteDescription
    };
  },
  saveSettings: async (payload) => {
    mockAdminStore.settings = { ...mockAdminStore.settings, ...payload };
    if (isDemoMode()) {
      return mockAdminStore.settings;
    }
    const current = (await apiClient.get('/admin/settings')).data?.data || {};
    await apiClient.put('/admin/settings', {
      tagline: current.tagline,
      visi: current.visi,
      deskripsi_singkat: payload.websiteDescription || current.deskripsi_singkat,
      wa_katalog_default: normalizePhone(payload.whatsapp) ?? current.wa_katalog_default ?? null,
      misi: (current.misi || []).map((m, idx) => ({
        id: m.id,
        teks_misi: m.teks_misi,
        gambar_url: m.gambar_url || null,
        urutan: m.urutan ?? idx + 1
      })),
      output: (current.output || []).map((o, idx) => ({
        id: o.id,
        judul: o.judul,
        deskripsi: o.deskripsi,
        gambar_url: o.gambar_url || null,
        tahun: o.tahun,
        urutan: o.urutan ?? idx + 1
      }))
    });
    return mockAdminStore.settings;
  }
};

export default api;
