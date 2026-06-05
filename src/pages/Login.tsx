import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import '../styles/pages.css';

const Login: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, signIn, loading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      navigate('/');
    }
  }, [user, loading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setSubmitting(true);
    try {
      await signIn(email, password);
      toast.success('Logged in successfully!');
      navigate('/');
    } catch (err: any) {
      console.error(err.message);
      toast.error(err.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page animate-fade">
      <div className="auth-grid grid">
        {/* Left Side: Illustration Image */}
        <div className="auth-image-box">
          <img 
            src="https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80" 
            alt="Shopping login illustration" 
            className="auth-img" 
          />
        </div>

        {/* Right Side: Login Form */}
        <div className="auth-form-box flex-center">
          <div className="auth-form-container flex-column">
            <h1 className="auth-title">{t('loginBtn')}</h1>
            <p className="auth-subtitle">{t('enterDetails')}</p>

            <form onSubmit={handleSubmit} className="auth-form flex-column" style={{ gap: '24px' }}>
              <div className="form-group">
                <input
                  type="email"
                  placeholder={t('emailAddress')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="input-field auth-input"
                />
              </div>

              <div className="form-group" style={{ marginBottom: '8px' }}>
                <input
                  type="password"
                  placeholder={t('currentPassword')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="input-field auth-input"
                />
              </div>

              <div className="auth-action-row flex-between" style={{ flexWrap: 'wrap', gap: '16px' }}>
                <button 
                  type="submit" 
                  disabled={submitting}
                  className="btn btn-primary auth-submit-btn"
                  style={{ padding: '16px 48px' }}
                >
                  {submitting ? 'Logging In...' : t('loginBtn')}
                </button>
                <Link to="/forgot-password" style={{ color: 'var(--primary-red)', fontWeight: 500, fontSize: '15px' }}>
                  {t('forgotPassword')}
                </Link>
              </div>
            </form>

            <div className="auth-footer-prompt" style={{ marginTop: '32px', textAlign: 'start' }}>
              <span style={{ color: 'var(--gray-text)' }}>{t('noAccount')} </span>
              <Link to="/signup" style={{ fontWeight: 600, textDecoration: 'underline' }}>{t('signUpBtn')}</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
