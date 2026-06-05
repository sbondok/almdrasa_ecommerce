import React from 'react';
import { useTranslation } from 'react-i18next';
import { RiArrowDownSLine } from 'react-icons/ri';
import '../styles/components.css';

const Header: React.FC = () => {
  const { i18n } = useTranslation();

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    i18n.changeLanguage(e.target.value);
  };

  return (
    <div className="top-header">
      <div className="container top-header-container">
        <div className="announcement">
          <span>
            {i18n.language === 'ar' 
              ? 'خصم الصيف لجميع ملابس السباحة وتوصيل سريع مجاني - خصم 50%! ' 
              : 'Summer Sale For All Swim Suits And Free Express Delivery - OFF 50%! '}
          </span>
          <a href="#shop" className="shop-now-link">
            {i18n.language === 'ar' ? 'اشترِ الآن' : 'ShopNow'}
          </a>
        </div>
        <div className="language-selector-wrapper">
          <select 
            value={i18n.language} 
            onChange={handleLanguageChange} 
            className="language-select"
          >
            <option value="en">English</option>
            <option value="ar">العربية</option>
          </select>
          <RiArrowDownSLine className="arrow-down-icon" />
        </div>
      </div>
    </div>
  );
};

export default Header;
