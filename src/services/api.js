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

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  withCredentials: true,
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
  }
};

export const getSessionToken = () => {
  return inMemoryToken || sessionStorage.getItem('ec_admin_token') || null;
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

export const api = {
  getHome: () =>
    safeRequest(() => apiClient.get('/home'), {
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

  getHomepage: () => safeRequest(() => apiClient.get('/homepage'), null),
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
    const res = await apiClient.post(`/events/${eventId}/register`, data);
    return res.data;
  },
  getProducts: (params) => safeRequest(() => apiClient.get('/products', { params }), productsData),
  clickProduct: async (id, jenis = 'whatsapp') => {
    try {
      await apiClient.post(`/products/${id}/click`, { jenis });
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
    const res = await apiClient.post('/partnerships', data);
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
    const res = await apiClient.post('/recruitment/apply', data);
    return res.data;
  },
  checkRecruitmentStatus: (kodeTiket) =>
    apiClient.get('/recruitment/status', { params: { kode_tiket: kodeTiket } }).then((r) => r.data),
  getSettings: () => safeRequest(() => apiClient.get('/settings'), null)
};

export const adminApi = {
  // Auth
  login: async (email, password, remember = false) => {
    const res = await apiClient.post('/auth/login', { email, password, remember });
    if (res.data?.data?.token) {
      setSessionToken(res.data.data.token);
    }
    return res.data.data;
  },
  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      setSessionToken(null);
    }
  },
  me: async () => {
    const res = await apiClient.get('/auth/me');
    return res.data.data.user;
  },
  updateProfile: async (payload) => {
    const res = await apiClient.put('/auth/profile', payload);
    return res.data.data.user;
  },
  changePassword: async (payload) => {
    const res = await apiClient.put('/auth/password', payload);
    return res.data.data;
  },

  // Dashboard
  getDashboard: async () => (await apiClient.get('/admin/dashboard')).data.data,

  // About
  getAbout: async () => (await apiClient.get('/about')).data.data,
  saveAbout: async (payload) => (await apiClient.put('/admin/about', payload)).data.data,

  // Homepage
  getHomepage: async () => (await apiClient.get('/homepage')).data.data,
  saveHomepage: async (payload) => (await apiClient.put('/admin/homepage', payload)).data.data,

  // Programs
  getPrograms: async () => (await apiClient.get('/programs')).data.data,
  createProgram: async (payload) => (await apiClient.post('/admin/programs', payload)).data.data,
  updateProgram: async (id, payload) => (await apiClient.put(`/admin/programs/${id}`, payload)).data.data,
  deleteProgram: async (id) => (await apiClient.delete(`/admin/programs/${id}`)).data.data,

  // Events
  getEvents: async () => (await apiClient.get('/events')).data.data,
  createEvent: async (payload) => (await apiClient.post('/admin/events', payload)).data.data,
  updateEvent: async (id, payload) => (await apiClient.put(`/admin/events/${id}`, payload)).data.data,
  deleteEvent: async (id) => (await apiClient.delete(`/admin/events/${id}`)).data.data,

  // Event Registrations
  getEventRegistrations: async () => (await apiClient.get('/admin/event-registrations')).data.data,
  updateEventRegistration: async (id, payload) =>
    (await apiClient.put(`/admin/event-registrations/${id}`, payload)).data.data,
  deleteEventRegistration: async (id) => (await apiClient.delete(`/admin/event-registrations/${id}`)).data.data,

  // Products
  getProducts: async () => (await apiClient.get('/products')).data.data,
  createProduct: async (payload) => (await apiClient.post('/admin/products', payload)).data.data,
  updateProduct: async (id, payload) => (await apiClient.put(`/admin/products/${id}`, payload)).data.data,
  deleteProduct: async (id) => (await apiClient.delete(`/admin/products/${id}`)).data.data,

  // News
  getNews: async () => (await apiClient.get('/news')).data.data,
  createNews: async (payload) => (await apiClient.post('/admin/news', payload)).data.data,
  updateNews: async (id, payload) => (await apiClient.put(`/admin/news/${id}`, payload)).data.data,
  deleteNews: async (id) => (await apiClient.delete(`/admin/news/${id}`)).data.data,

  // Achievements
  getAchievements: async () => (await apiClient.get('/achievements')).data.data,
  createAchievement: async (payload) => (await apiClient.post('/admin/achievements', payload)).data.data,
  updateAchievement: async (id, payload) => (await apiClient.put(`/admin/achievements/${id}`, payload)).data.data,
  deleteAchievement: async (id) => (await apiClient.delete(`/admin/achievements/${id}`)).data.data,

  // Partners
  getPartners: async () => (await apiClient.get('/partners')).data.data,
  createPartner: async (payload) => (await apiClient.post('/admin/partners', payload)).data.data,
  updatePartner: async (id, payload) => (await apiClient.put(`/admin/partners/${id}`, payload)).data.data,
  deletePartner: async (id) => (await apiClient.delete(`/admin/partners/${id}`)).data.data,

  // Recruitment & Applications
  getRecruitment: async () => (await apiClient.get('/recruitment')).data.data,
  saveRecruitment: async (payload) => (await apiClient.put('/admin/recruitment', payload)).data.data,
  getApplications: async () => (await apiClient.get('/admin/applications')).data.data,
  updateApplication: async (id, payload) => (await apiClient.put(`/admin/applications/${id}`, payload)).data.data,
  deleteApplication: async (id) => (await apiClient.delete(`/admin/applications/${id}`)).data.data,

  // Partnerships / Messages
  getPartnerships: async () => (await apiClient.get('/admin/partnerships')).data.data,
  updatePartnership: async (id, payload) => (await apiClient.put(`/admin/partnerships/${id}`, payload)).data.data,
  deletePartnership: async (id) => (await apiClient.delete(`/admin/partnerships/${id}`)).data.data,

  // Media Library
  getMedia: async () => (await apiClient.get('/admin/media')).data.data,
  uploadMedia: async (payload) => (await apiClient.post('/admin/media', payload)).data.data,
  renameMedia: async (id, name) => (await apiClient.put(`/admin/media/${id}`, { name })).data.data,
  deleteMedia: async (id) => (await apiClient.delete(`/admin/media/${id}`)).data.data,

  // Settings
  getSettings: async () => (await apiClient.get('/settings')).data.data,
  saveSettings: async (payload) => (await apiClient.put('/admin/settings', payload)).data.data
};

export default api;
