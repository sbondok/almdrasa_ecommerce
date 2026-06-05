import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiHome, FiShoppingBag, FiUsers, FiDollarSign, FiTruck, FiPhone, FiShield } from 'react-icons/fi';
import { RiTwitterLine, RiInstagramLine, RiLinkedinLine } from 'react-icons/ri';
import '../styles/pages.css';

const About: React.FC = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;

  const stats = [
    { id: 1, count: '10.5k', label: t('activeSellers'), icon: <FiHome /> },
    { id: 2, count: '33k', label: t('monthlyProductSale'), icon: <FiDollarSign />, highlight: true },
    { id: 3, count: '45.5k', label: t('activeCustomers'), icon: <FiUsers /> },
    { id: 4, count: '25k', label: t('annualGrossSale'), icon: <FiShoppingBag /> }
  ];

  const team = [
    {
      name: 'Tom Cruise',
      role: 'Founder & Chairman',
      role_ar: 'المؤسس ورئيس مجلس الإدارة',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80'
    },
    {
      name: 'Emma Watson',
      role: 'Managing Director',
      role_ar: 'المدير التنفيذي',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80'
    },
    {
      name: 'Will Smith',
      role: 'Product Designer',
      role_ar: 'مصمم المنتجات',
      image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80'
    }
  ];

  return (
    <div className="about-page container section-padding animate-fade">
      {/* Breadcrumbs */}
      <div className="breadcrumbs">
        <Link to="/">{t('home')}</Link>
        <span>/</span>
        <span className="current">{t('about')}</span>
      </div>

      {/* Hero section */}
      <section className="about-hero grid" style={{ marginBlockEnd: '80px' }}>
        <div className="about-hero-content flex-column" style={{ justifyContent: 'center', textAlign: 'start' }}>
          <h1 className="about-hero-title" style={{ fontSize: '54px', fontWeight: 600, marginBlockEnd: '28px' }}>
            {t('ourStory')}
          </h1>
          <p className="about-hero-text" style={{ fontSize: '16px', lineHeight: 1.8, marginBlockEnd: '20px', color: 'rgba(0,0,0,0.8)' }}>
            {t('ourStoryText1')}
          </p>
          <p className="about-hero-text" style={{ fontSize: '16px', lineHeight: 1.8, color: 'rgba(0,0,0,0.8)' }}>
            {t('ourStoryText2')}
          </p>
        </div>
        <div className="about-hero-image-box">
          <img 
            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80" 
            alt="Shopping story" 
            className="about-hero-img" 
            style={{ borderRadius: 'var(--border-radius-sm)', width: '100%', maxHeight: '500px', objectFit: 'cover' }}
          />
        </div>
      </section>

      {/* Stats Section */}
      <section className="about-stats-grid grid" style={{ marginBlockEnd: '80px' }}>
        {stats.map(stat => (
          <div 
            key={stat.id} 
            className={`stat-card flex-column flex-center ${stat.highlight ? 'highlight' : ''}`}
            style={{ 
              padding: '40px 24px', 
              border: '1px solid var(--medium-gray)', 
              borderRadius: 'var(--border-radius-sm)',
              transition: 'var(--transition-fast)',
              backgroundColor: stat.highlight ? 'var(--primary-red)' : 'var(--white)',
              color: stat.highlight ? 'var(--white)' : 'var(--black)'
            }}
          >
            <div className="stat-icon-wrapper flex-center" style={{
              width: '80px', height: '80px', borderRadius: '50%', 
              backgroundColor: stat.highlight ? 'rgba(255,255,255,0.2)' : 'var(--black)',
              color: 'var(--white)',
              fontSize: '32px', marginBottom: '24px'
            }}>
              {stat.icon}
            </div>
            <strong style={{ fontSize: '32px', fontWeight: 700, marginBlockEnd: '8px' }}>{stat.count}</strong>
            <span style={{ fontSize: '16px', textAlign: 'center' }}>{stat.label}</span>
          </div>
        ))}
      </section>

      {/* Team Section */}
      <section className="about-team-section" style={{ marginBlockEnd: '80px' }}>
        <div className="team-grid grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '32px' }}>
          {team.map((member, idx) => (
            <div key={idx} className="team-card flex-column" style={{ textAlign: 'start' }}>
              <div className="team-image-box" style={{ background: 'var(--light-gray)', borderRadius: 'var(--border-radius-sm)', padding: '20px 20px 0 20px', aspectRatio: '3/4', display: 'flex', alignItems: 'flex-end', overflow: 'hidden', marginBlockEnd: '24px' }}>
                <img src={member.image} alt={member.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
              </div>
              <h3 style={{ fontSize: '32px', fontWeight: 500, marginBlockEnd: '4px' }}>{member.name}</h3>
              <p style={{ color: 'var(--gray-text)', fontSize: '16px', marginBlockEnd: '12px' }}>
                {currentLang === 'ar' ? member.role_ar : member.role}
              </p>
              <div className="team-socials flex" style={{ gap: '16px', fontSize: '20px' }}>
                <a href="#twitter" aria-label="Twitter"><RiTwitterLine /></a>
                <a href="#instagram" aria-label="Instagram"><RiInstagramLine /></a>
                <a href="#linkedin" aria-label="LinkedIn"><RiLinkedinLine /></a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Reusable services widget */}
      <section className="services-section">
        <div className="services-grid grid">
          <div className="service-card flex-column flex-center">
            <div className="service-icon-ring flex-center">
              <div className="service-icon-inner flex-center">
                <FiTruck className="service-icon" />
              </div>
            </div>
            <h3 className="service-title">{t('freeDelivery')}</h3>
            <p className="service-desc">{t('freeDeliverySub')}</p>
          </div>
          
          <div className="service-card flex-column flex-center">
            <div className="service-icon-ring flex-center">
              <div className="service-icon-inner flex-center">
                <FiPhone className="service-icon" />
              </div>
            </div>
            <h3 className="service-title">{t('customerService')}</h3>
            <p className="service-desc">{t('customerServiceSub')}</p>
          </div>
          
          <div className="service-card flex-column flex-center">
            <div className="service-icon-ring flex-center">
              <div className="service-icon-inner flex-center">
                <FiShield className="service-icon" />
              </div>
            </div>
            <h3 className="service-title">{t('moneyBack')}</h3>
            <p className="service-desc">{t('moneyBackSub')}</p>
          </div>
        </div>
      </section>

    </div>
  );
};

export default About;
