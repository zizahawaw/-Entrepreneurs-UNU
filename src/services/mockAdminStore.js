const store = {
  about: {
    status: 'published',
    tagline: '',
    introduction: '',
    organizationProfile: '',
    history: '',
    vision: '',
    mission: [],
    values: [],
    journey: [],
    documentation: []
  },
  homepage: {
    hero: {
      eyebrow: 'ENTREPRENEURS CLUB • UNU YOGYAKARTA',
      headlineId: 'Ubah Ide Kreatif Menjadi Bisnis Nyata',
      headlineEn: 'Turn Your Ideas Into Real Businesses.',
      descriptionId:
        'Wadah kolaborasi, inkubasi bisnis, dan pengembangan jiwa kewirausahaan bagi mahasiswa Universitas Nahdlatul Ulama Yogyakarta.',
      descriptionEn:
        'A hub for collaboration, venture incubation, and entrepreneurial empowerment for Universitas Nahdlatul Ulama Yogyakarta students.',
      ctaPrimaryLabel: 'Join EC',
      ctaSecondaryLabel: 'Explore Programs'
    },
    aboutSection: {
      titleId: 'Membangun Ekosistem Wirausaha Mahasiswa',
      titleEn: 'Building a Thriving Student Entrepreneur Ecosystem',
      descriptionId:
        'Entrepreneurs Club UNU Yogyakarta menghadirkan ruang belajar aplikatif melalui unit bisnis nyata dan jejaring mitra profesional.',
      descriptionEn:
        'Entrepreneurs Club UNU Yogyakarta delivers hands-on learning through real student ventures and professional partnerships.'
    },
    stats: [],
    featuredEventIds: [],
    featuredProgramIds: [],
    featuredProductIds: [],
    featuredNewsIds: [],
    podcast: {
      title: 'EC Entrepreneurship Podcast',
      subtitle: 'Inspirasi Bisnis Mahasiswa bersama Praktisi & BAZNAS DIY',
      embedUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk',
      active: true
    }
  },
  programs: [],
  events: [],
  eventRegistrations: [],
  products: [],
  news: [],
  achievements: [],
  partners: [],
  recruitment: {
    periode: '',
    isOpen: false,
    startDate: '',
    endDate: '',
    requirements: [],
    divisions: []
  },
  applications: [],
  partnerships: [],
  media: [],
  settings: {
    organizationName: 'Entrepreneurs Club UNU Yogyakarta',
    websiteName: 'Entrepreneurs Club • UNU Yogyakarta',
    websiteDescription: '',
    contactEmail: '',
    whatsapp: '',
    instagram: '',
    youtube: '',
    tiktok: '',
    defaultLanguage: 'id',
    logo: '/logo-ec.png',
    favicon: '/logo-ec.png',
    seoTitle: 'Entrepreneurs Club UNU Yogyakarta',
    metaDescription: ''
  },
  activities: []
};

export const mockAdminStore = store;
export default store;
