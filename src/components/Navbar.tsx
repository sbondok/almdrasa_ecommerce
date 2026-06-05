import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { FiSearch, FiHeart, FiShoppingCart, FiUser, FiShoppingBag, FiLogOut, FiStar, FiX } from 'react-icons/fi';
import '../styles/components.css';

const Navbar: React.FC = () => {
  const { t } = useTranslation();
  const { user, signOut } = useAuth();
  const { cart, wishlist, searchQuery, setSearchQuery } = useStore();
  const location = useLocation();
  const navigate = navigateFn();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [searchInput, setSearchInput] = useState(searchQuery);

  function navigateFn() {
    try {
      return useNavigate();
    } catch (e) {
      return (path: string) => { window.location.href = path; };
    }
  }

  // Count items
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlist.length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchInput);
    navigate('/');
  };

  const handleLogout = async () => {
    try {
      await signOut();
      setDropdownOpen(false);
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <nav className="navbar glass">
      <div className="container navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          {t('appName')}
        </Link>

        {/* Navigation Links */}
        <ul className="nav-links">
          <li>
            <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
              {t('home')}
            </Link>
          </li>
          <li>
            <Link to="/contact" className={location.pathname === '/contact' ? 'active' : ''}>
              {t('contact')}
            </Link>
          </li>
          <li>
            <Link to="/about" className={location.pathname === '/about' ? 'active' : ''}>
              {t('about')}
            </Link>
          </li>
          {!user && (
            <li>
              <Link to="/signup" className={location.pathname === '/signup' ? 'active' : ''}>
                {t('signUp')}
              </Link>
            </li>
          )}
        </ul>

        {/* Actions (Search, Wishlist, Cart, Profile) */}
        <div className="nav-actions">
          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="search-form">
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-btn">
              <FiSearch />
            </button>
          </form>

          {/* Wishlist Link */}
          <Link to="/wishlist" className="action-icon-btn" aria-label="Wishlist">
            <FiHeart />
            {wishlistCount > 0 && <span className="badge-count">{wishlistCount}</span>}
          </Link>

          {/* Cart Link */}
          <Link to="/cart" className="action-icon-btn" aria-label="Cart">
            <FiShoppingCart />
            {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
          </Link>

          {/* Profile Dropdown */}
          {user ? (
            <div className="profile-dropdown-wrapper" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className={`action-icon-btn profile-btn ${dropdownOpen ? 'active' : ''}`}
                aria-label="User profile menu"
              >
                <FiUser />
              </button>
              {dropdownOpen && (
                <div className="profile-dropdown">
                  <Link
                    to="/account"
                    className="dropdown-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <FiUser className="dropdown-icon" />
                    <span>{t('myAccount')}</span>
                  </Link>
                  <Link
                    to="/account?tab=orders"
                    className="dropdown-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <FiShoppingBag className="dropdown-icon" />
                    <span>{t('myOrders')}</span>
                  </Link>
                  <Link
                    to="/account?tab=cancellations"
                    className="dropdown-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <FiX className="dropdown-icon" />
                    <span>{t('myCancellations')}</span>
                  </Link>
                  <Link
                    to="/account?tab=reviews"
                    className="dropdown-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <FiStar className="dropdown-icon" />
                    <span>{t('myReviews')}</span>
                  </Link>
                  <button onClick={handleLogout} className="dropdown-item logout-btn">
                    <FiLogOut className="dropdown-icon" />
                    <span>{t('logout')}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="action-icon-btn profile-btn-guest" aria-label="Login">
              <FiUser />
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
