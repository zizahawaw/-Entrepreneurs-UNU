import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { translations } from '../../data/translations';

const HeroSection = () => {
  const { lang } = useLanguage();
  const { content } = useContent();
  const t = translations[lang].hero;

  const defaultCards = [
    {
      id: 1,
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80',
      status: lang === 'id' ? 'Segera Hadir' : 'Coming Soon',
      statusBg: 'rgba(234, 88, 12, 0.95)',
      title: 'Entrepreneurship Talk',
      desc: 'Seminar & Business Sharing',
      link: '/event'
    },
    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=600&q=80',
      status: lang === 'id' ? 'Akan Datang' : 'Upcoming',
      statusBg: 'rgba(5, 150, 105, 0.95)',
      title: 'Business Workshop',
      desc: 'Learn & Develop Skills',
      link: '/event'
    },
    {
      id: 3,
      image: 'https://images.unsplash.com/photo-1559223607-a43c990c692c?auto=format&fit=crop&w=600&q=80',
      status: lang === 'id' ? 'Pendaftaran Segera' : 'Registration Soon',
      statusBg: 'rgba(2, 132, 199, 0.95)',
      title: 'Business Competition',
      desc: 'Show Your Best Ideas',
      link: '/event'
    },
    {
      id: 4,
      image: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=600&q=80',
      status: lang === 'id' ? 'Segera Hadir' : 'Coming Soon',
      statusBg: 'rgba(5, 150, 105, 0.95)',
      title: 'Entrepreneur Gathering',
      desc: 'Connect & Collaborate',
      link: '/event'
    }
  ];

  const liveHeroEvents = content?.heroEvents;
  const eventCards = defaultCards.map((fallback, idx) => {
    const ev = Array.isArray(liveHeroEvents) ? liveHeroEvents[idx] : null;
    if (!ev) return fallback;
    const rawDesc = ev.shortDesc || ev.desc || fallback.desc;
    const conciseDesc = rawDesc.length > 42 ? fallback.desc : rawDesc;
    return {
      id: ev.id || fallback.id,
      image: ev.showcaseImage || ev.poster || ev.image || fallback.image,
      status: ev.status || fallback.status,
      statusBg:
        ev.status === 'Coming Soon'
          ? 'rgba(234, 88, 12, 0.95)'
          : ev.status === 'Registration Soon'
          ? 'rgba(2, 132, 199, 0.95)'
          : 'rgba(5, 150, 105, 0.95)',
      title: ev.name || ev.title?.en || ev.title || fallback.title,
      desc: conciseDesc,
      link: ev.slug ? `/event/${ev.slug}` : '/event'
    };
  });

  const heroCfg = content?.homepage?.hero;
  const isDefaultHeadlineEn = !heroCfg?.headlineEn || heroCfg.headlineEn === 'Turn Your Ideas Into Real Businesses.';
  const isDefaultHeadlineId = !heroCfg?.headlineId || heroCfg.headlineId === 'Ubah Ide Kreatif Menjadi Bisnis Nyata';

  return (
    <section className="ec-hero-smartstart">
      <div className="ec-container">
        <div className="ec-hero-smartstart-grid">
          {/* ================= LEFT COLUMN ================= */}
          <div className="ec-hero-smartstart-left">
            {/* Clean Editorial Eyebrow (No AI Capsule Badge) */}
            <div className="ec-hero-clean-eyebrow">
              {heroCfg?.eyebrow || t.eyebrow}
            </div>

            {/* Main Headline */}
            <h1 className="ec-hero-smartstart-headline">
              {lang === 'id' ? (
                isDefaultHeadlineId ? (
                  <>
                    Ubah Ide Kreatif <br />
                    Menjadi <span className="ec-text-highlight">Bisnis Nyata</span>
                  </>
                ) : (
                  heroCfg.headlineId
                )
              ) : isDefaultHeadlineEn ? (
                <>
                  Turn Your Ideas <br />
                  Into <span className="ec-text-highlight">Real Businesses</span>
                </>
              ) : (
                heroCfg.headlineEn
              )}
            </h1>

            {/* Description */}
            <p className="ec-hero-smartstart-desc">
              {lang === 'id' ? heroCfg?.descriptionId || t.description : heroCfg?.descriptionEn || t.description}
            </p>

            {/* Dual Action Buttons */}
            <div className="ec-hero-smartstart-ctas">
              <Link to="/about" className="ec-btn ec-btn-primary" style={{ padding: '13px 26px', fontSize: '14.5px', borderRadius: '8px' }}>
                <span>{lang === 'id' ? 'Discover More →' : 'Discover More →'}</span>
              </Link>
              <Link to="/rekrutmen" className="ec-btn ec-btn-secondary" style={{ padding: '13px 26px', fontSize: '14.5px', borderRadius: '8px' }}>
                <span>{lang === 'id' ? 'Join Our Community' : 'Join Our Community'}</span>
              </Link>
            </div>

            {/* Clean Typographic Highlights (No AI Capsule Buttons) */}
            <div className="ec-hero-clean-highlights">
              <span>✦ {t.highlight1}</span>
              <span className="ec-hero-sep">•</span>
              <span>✦ {t.highlight2}</span>
              <span className="ec-hero-sep">•</span>
              <span>✦ {t.highlight3}</span>
            </div>
          </div>

          {/* ================= RIGHT COLUMN — 4 SQUARE EVENT CARDS ================= */}
          <div className="ec-hero-smartstart-right">
            <div className="ec-hero-square-grid">
              {/* Column 1 (Cards 1 & 3) */}
              <div className="ec-hero-cards-col ec-hero-col-1">
                {/* Event Card 1 */}
                <Link to={eventCards[0].link} className="ec-square-event-card">
                  <div className="ec-square-event-media">
                    <img src={eventCards[0].image} alt={eventCards[0].title} className="ec-square-event-img" />
                    <span className="ec-square-event-badge" style={{ background: eventCards[0].statusBg }}>
                      {eventCards[0].status}
                    </span>
                  </div>
                  <div className="ec-square-event-info">
                    <h3 className="ec-square-event-title">{eventCards[0].title}</h3>
                    <p className="ec-square-event-desc">{eventCards[0].desc}</p>
                  </div>
                </Link>

                {/* Event Card 3 */}
                <Link to={eventCards[2].link} className="ec-square-event-card">
                  <div className="ec-square-event-media">
                    <img src={eventCards[2].image} alt={eventCards[2].title} className="ec-square-event-img" />
                    <span className="ec-square-event-badge" style={{ background: eventCards[2].statusBg }}>
                      {eventCards[2].status}
                    </span>
                  </div>
                  <div className="ec-square-event-info">
                    <h3 className="ec-square-event-title">{eventCards[2].title}</h3>
                    <p className="ec-square-event-desc">{eventCards[2].desc}</p>
                  </div>
                </Link>
              </div>

              {/* Column 2 (Cards 2 & 4 - Staggered) */}
              <div className="ec-hero-cards-col ec-hero-col-2">
                {/* Event Card 2 */}
                <Link to={eventCards[1].link} className="ec-square-event-card">
                  <div className="ec-square-event-media">
                    <img src={eventCards[1].image} alt={eventCards[1].title} className="ec-square-event-img" />
                    <span className="ec-square-event-badge" style={{ background: eventCards[1].statusBg }}>
                      {eventCards[1].status}
                    </span>
                  </div>
                  <div className="ec-square-event-info">
                    <h3 className="ec-square-event-title">{eventCards[1].title}</h3>
                    <p className="ec-square-event-desc">{eventCards[1].desc}</p>
                  </div>
                </Link>

                {/* Event Card 4 */}
                <Link to={eventCards[3].link} className="ec-square-event-card">
                  <div className="ec-square-event-media">
                    <img src={eventCards[3].image} alt={eventCards[3].title} className="ec-square-event-img" />
                    <span className="ec-square-event-badge" style={{ background: eventCards[3].statusBg }}>
                      {eventCards[3].status}
                    </span>
                  </div>
                  <div className="ec-square-event-info">
                    <h3 className="ec-square-event-title">{eventCards[3].title}</h3>
                    <p className="ec-square-event-desc">{eventCards[3].desc}</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;