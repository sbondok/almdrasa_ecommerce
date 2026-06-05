import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { RiSendPlane2Line, RiFacebookLine, RiTwitterLine, RiInstagramLine, RiLinkedinLine } from 'react-icons/ri';
import toast from 'react-hot-toast';
import '../styles/components.css';

const Footer: React.FC = () => {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    toast.success('Subscribed successfully! Thank you.');
    setEmail('');
  };

  return (
    <footer className="footer animate-fade">
      <div className="container footer-container">
        {/* Exclusive column */}
        <div className="footer-col">
          <Link to="/" className="footer-logo">
            {t('appName')}
          </Link>
          <h3 className="footer-subheading">{t('subscribe')}</h3>
          <p className="footer-text">{t('getPromo')}</p>
          <form onSubmit={handleSubscribe} className="footer-subscribe-form">
            <input
              type="email"
              placeholder={t('emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="footer-subscribe-input"
            />
            <button type="submit" className="footer-subscribe-btn" aria-label="Subscribe email">
              <RiSendPlane2Line />
            </button>
          </form>
        </div>

        {/* Support column */}
        <div className="footer-col">
          <h3 className="footer-heading">{t('support')}</h3>
          <p className="footer-text">111 Dhahran Street, Al Khobar, Saudi Arabia</p>
          <p className="footer-text">exclusive@gmail.com</p>
          <p className="footer-text">+966-555-019-283</p>
        </div>

        {/* Account column */}
        <div className="footer-col">
          <h3 className="footer-heading">{t('account')}</h3>
          <ul className="footer-links-list">
            <li><Link to="/account">{t('myAccount')}</Link></li>
            <li><Link to="/login">{t('loginBtn')}</Link></li>
            <li><Link to="/cart">{t('cart')}</Link></li>
            <li><Link to="/wishlist">{t('wishlist')}</Link></li>
          </ul>
        </div>

        {/* Quick Link column */}
        <div className="footer-col">
          <h3 className="footer-heading">{t('quickLink')}</h3>
          <ul className="footer-links-list">
            <li><a href="#privacy">{t('quickLink')} - Privacy Policy</a></li>
            <li><a href="#terms">Terms Of Use</a></li>
            <li><a href="#faq">FAQ</a></li>
            <li><Link to="/contact">{t('contact')}</Link></li>
          </ul>
        </div>

        {/* Download App column */}
        <div className="footer-col">
          <h3 className="footer-heading">{t('downloadApp')}</h3>
          <p className="footer-text-muted">{t('savePromo')}</p>
          <div className="download-app-grid">
            <div className="qr-code-box">
              {/* Custom QR code box layout */}
              <div className="qr-code-placeholder">
                <div className="qr-scanner-line"></div>
                <span>QR Code</span>
              </div>
            </div>
            <div className="app-store-badges">
              <a href="#googleplay" className="app-store-badge">
                <span className="store-sub">GET IT ON</span>
                <span className="store-main">Google Play</span>
              </a>
              <a href="#appstore" className="app-store-badge">
                <span className="store-sub">Download on the</span>
                <span className="store-main">App Store</span>
              </a>
            </div>
          </div>
          <div className="social-icons">
            <a href="#facebook" aria-label="Facebook"><RiFacebookLine /></a>
            <a href="#twitter" aria-label="Twitter"><RiTwitterLine /></a>
            <a href="#instagram" aria-label="Instagram"><RiInstagramLine /></a>
            <a href="#linkedin" aria-label="LinkedIn"><RiLinkedinLine /></a>
          </div>
        </div>
      </div>
      <div className="footer-copyright">
        <div className="container">
          <p>&copy; Copyright Exclusive 2026. All right reserved</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
