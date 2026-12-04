import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { translations } from '../../data/translations';

const HeroSection = () => {
  const { lang } = useLanguage();
  const { content } = useContent();
  const t = translations[lang].hero;

  const liveHeroEvents = Array.isArray(content?.heroEvents) ? content.heroEvents : [];
  const eventCards = liveHeroEvents.slice(0, 4).map((ev, idx) => {
    const rawDesc = ev.shortDesc || ev.fullDesc || '';
    const conciseDesc = rawDesc.length > 42 ? `${rawDesc.slice(0, 39)}...` : rawDesc;
    return {
      id: ev.id || idx + 1,
      image: ev.poster || '',
      status: ev.registrationStatus === 'open' ? (lang === 'id' ? 'Pendaftaran Dibuka' : 'Registration Open') : (ev.status || ''),
      statusBg:
        ev.registrationStatus === 'open'
          ? 'rgba(5, 150, 105, 0.95)'
          : 'rgba(234, 88, 12, 0.95)',
      title: ev.name || '',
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

          {/* ================= RIGHT COLUMN — EVENT CARDS ================= */}
          <div className="ec-hero-smartstart-right">
            {eventCards.length > 0 ? (
              <div className="ec-hero-square-grid">
                <div className="ec-hero-cards-col ec-hero-col-1">
                  {[eventCards[0], eventCards[2]].filter(Boolean).map((card) => (
                    <Link key={card.id} to={card.link} className="ec-square-event-card">
                      <div className="ec-square-event-media">
                        {card.image && <img src={card.image} alt={card.title} className="ec-square-event-img" />}
                        <span className="ec-square-event-badge" style={{ background: card.statusBg }}>
                          {card.status}
                        </span>
                      </div>
                      <div className="ec-square-event-info">
                        <h3 className="ec-square-event-title">{card.title}</h3>
                        <p className="ec-square-event-desc">{card.desc}</p>
                      </div>
                    </Link>
                  ))}
                </div>
                <div className="ec-hero-cards-col ec-hero-col-2">
                  {[eventCards[1], eventCards[3]].filter(Boolean).map((card) => (
                    <Link key={card.id} to={card.link} className="ec-square-event-card">
                      <div className="ec-square-event-media">
                        {card.image && <img src={card.image} alt={card.title} className="ec-square-event-img" />}
                        <span className="ec-square-event-badge" style={{ background: card.statusBg }}>
                          {card.status}
                        </span>
                      </div>
                      <div className="ec-square-event-info">
                        <h3 className="ec-square-event-title">{card.title}</h3>
                        <p className="ec-square-event-desc">{card.desc}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <div className="ec-card" style={{ padding: 32, textAlign: 'center', color: 'var(--ec-muted)' }}>
                {lang === 'id' ? 'Belum ada agenda event aktif saat ini.' : 'No active events at the moment.'}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;