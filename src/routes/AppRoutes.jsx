import { Routes, Route, Navigate } from 'react-router-dom';
import UserLayout from '../layouts/UserLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from '../components/admin/ProtectedRoute';

// Public Pages
import Home from '../pages/user/Home';
import About from '../pages/user/About';
import Program from '../pages/user/Program';
import Event from '../pages/user/Event';
import EventDetail from '../pages/user/EventDetail';
import EventRegister from '../pages/user/EventRegister';
import Recruitment from '../pages/user/Recruitment';
import ProductCatalog from '../pages/user/ProductCatalog';
import News from '../pages/user/News';
import NewsDetail from '../pages/user/NewsDetail';
import Achievement from '../pages/user/Achievement';
import Partner from '../pages/user/Partner';

// Admin Pages
import AdminLogin from '../pages/admin/Login';
import AdminDashboard from '../pages/admin/Dashboard';
import AboutAdmin from '../pages/admin/AboutAdmin';
import HomepageAdmin from '../pages/admin/HomepageAdmin';
import ProgramsAdmin from '../pages/admin/Programs';
import EventsAdmin from '../pages/admin/Events';
import EventRegistrationsAdmin from '../pages/admin/EventRegistrations';
import ProductsAdmin from '../pages/admin/Products';
import NewsAdmin from '../pages/admin/News';
import AchievementsAdmin from '../pages/admin/Achievements';
import PartnersAdmin from '../pages/admin/Partners';
import RecruitmentAdmin from '../pages/admin/RecruitmentAdmin';
import ApplicationsAdmin from '../pages/admin/Applications';
import MessagesAdmin from '../pages/admin/Messages';
import MediaLibrary from '../pages/admin/MediaLibrary';
import SettingsAdmin from '../pages/admin/Settings';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Admin Login (Publicly accessible, redirects to dashboard if logged in) */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Protected Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="about" element={<AboutAdmin />} />
        <Route path="homepage" element={<HomepageAdmin />} />
        <Route path="programs" element={<ProgramsAdmin />} />
        <Route path="events" element={<EventsAdmin />} />
        <Route path="event-registrations" element={<EventRegistrationsAdmin />} />
        <Route path="products" element={<ProductsAdmin />} />
        <Route path="news" element={<NewsAdmin />} />
        <Route path="achievements" element={<AchievementsAdmin />} />
        <Route path="partners" element={<PartnersAdmin />} />
        <Route path="recruitment" element={<RecruitmentAdmin />} />
        <Route path="applications" element={<ApplicationsAdmin />} />
        <Route path="messages" element={<MessagesAdmin />} />
        <Route path="media" element={<MediaLibrary />} />
        <Route path="settings" element={<SettingsAdmin />} />
        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Route>

      {/* Public Website Routes */}
      <Route path="/" element={<UserLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="program" element={<Program />} />
        <Route path="event" element={<Event />} />
        <Route path="event/:slug" element={<EventDetail />} />
        <Route path="event/:slug/daftar" element={<EventRegister />} />
        <Route path="rekrutmen" element={<Recruitment />} />
        <Route path="produk" element={<ProductCatalog />} />
        <Route path="berita" element={<News />} />
        <Route path="berita/:slug" element={<NewsDetail />} />
        <Route path="achievement" element={<Achievement />} />
        <Route path="mitra" element={<Partner />} />
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
