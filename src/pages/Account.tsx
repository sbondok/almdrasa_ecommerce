import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabase';
import toast from 'react-hot-toast';
import '../styles/pages.css';

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  color: string;
  size: string;
  products: {
    name: string;
    name_ar: string;
    image_url: string;
  };
}

interface Order {
  id: string;
  status: string;
  total_amount: number;
  payment_method: string;
  address: string;
  city: string;
  created_at: string;
  order_items: OrderItem[];
}

const Account: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user, profile, updateProfile, loading: authLoading } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const currentTab = searchParams.get('tab') || 'profile';
  const currentLang = i18n.language;

  // Profile Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updating, setUpdating] = useState(false);

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // User reviews state
  const [userReviews, setUserReviews] = useState<any[]>([]);

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  // Sync profile details
  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setEmail(profile.email || '');
      setPhone(profile.phone || '');
      setAddress(profile.address || '');
    }
  }, [profile]);

  // Load orders when Tab is 'orders' or 'cancellations'
  useEffect(() => {
    const fetchUserOrders = async () => {
      if (!user) return;
      setLoadingOrders(true);
      try {
        const { data, error } = await supabase
          .from('orders')
          .select(`
            id, status, total_amount, payment_method, address, city, created_at,
            order_items (
              id, quantity, price, color, size,
              products ( name, name_ar, image_url )
            )
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setOrders((data as any) || []);
      } catch (err: any) {
        console.error('Error fetching user orders:', err.message);
      } finally {
        setLoadingOrders(false);
      }
    };

    const fetchUserReviews = async () => {
      if (!user) return;
      try {
        const { data, error } = await supabase
          .from('reviews')
          .select(`
            id, rating, comment, created_at,
            products ( id, name, name_ar )
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setUserReviews(data || []);
      } catch (err: any) {
        console.error('Error fetching user reviews:', err.message);
      }
    };

    if (user) {
      if (currentTab === 'orders' || currentTab === 'cancellations') {
        fetchUserOrders();
      }
      if (currentTab === 'reviews') {
        fetchUserReviews();
      }
    }
  }, [user, currentTab]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    try {
      // 1. Update text metadata
      await updateProfile({
        full_name: fullName,
        phone,
        address
      });

      // 2. Update password if filled
      if (newPassword) {
        if (newPassword !== confirmPassword) {
          toast.error('New passwords do not match');
          setUpdating(false);
          return;
        }
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) throw error;
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        toast.success('Password updated successfully');
      }

      toast.success('Profile updated successfully');
    } catch (err: any) {
      console.error('Profile update error:', err.message);
      toast.error('Failed to update profile');
    } finally {
      setUpdating(false);
    }
  };

  const handleCancel = () => {
    if (profile) {
      setFullName(profile.full_name || '');
      setEmail(profile.email || '');
      setPhone(profile.phone || '');
      setAddress(profile.address || '');
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const changeTab = (tabName: string) => {
    setSearchParams({ tab: tabName });
  };

  // Filter orders
  const activeOrders = orders.filter(o => o.status !== 'cancelled');
  const cancelledOrders = orders.filter(o => o.status === 'cancelled');

  return (
    <div className="account-page container section-padding animate-fade">
      {/* Top row with greeting */}
      <div className="account-header-row flex-between" style={{ marginBottom: '40px' }}>
        <div className="breadcrumbs" style={{ margin: 0 }}>
          <Link to="/">{t('home')}</Link>
          <span>/</span>
          <span className="current">{t('myAccount')}</span>
        </div>
        <div className="welcome-greeting" style={{ fontSize: '15px', fontWeight: 500 }}>
          {currentLang === 'ar' ? 'مرحباً، ' : 'Welcome! '}
          <span style={{ color: 'var(--primary-red)' }}>{profile?.full_name || user?.email}</span>
        </div>
      </div>

      <div className="account-layout grid">
        {/* Sidebar submenus */}
        <div className="account-sidebar flex-column">
          <div className="sidebar-group">
            <h3 className="sidebar-group-title">{currentLang === 'ar' ? 'إدارة حسابي' : 'Manage My Account'}</h3>
            <ul className="sidebar-links">
              <li>
                <button 
                  onClick={() => changeTab('profile')} 
                  className={`tab-link ${currentTab === 'profile' ? 'active' : ''}`}
                >
                  {currentLang === 'ar' ? 'الملف الشخصي' : 'My Profile'}
                </button>
              </li>
              <li>
                <button 
                  onClick={() => changeTab('address')} 
                  className={`tab-link ${currentTab === 'address' ? 'active' : ''}`}
                >
                  Address Book
                </button>
              </li>
            </ul>
          </div>

          <div className="sidebar-group">
            <h3 className="sidebar-group-title">{t('myOrders')}</h3>
            <ul className="sidebar-links">
              <li>
                <button 
                  onClick={() => changeTab('orders')} 
                  className={`tab-link ${currentTab === 'orders' ? 'active' : ''}`}
                >
                  {t('myOrders')}
                </button>
              </li>
              <li>
                <button 
                  onClick={() => changeTab('cancellations')} 
                  className={`tab-link ${currentTab === 'cancellations' ? 'active' : ''}`}
                >
                  {t('myCancellations')}
                </button>
              </li>
            </ul>
          </div>

          <div className="sidebar-group">
            <h3 className="sidebar-group-title">{currentLang === 'ar' ? 'تقييماتي' : 'My Reviews'}</h3>
            <ul className="sidebar-links">
              <li>
                <button 
                  onClick={() => changeTab('reviews')} 
                  className={`tab-link ${currentTab === 'reviews' ? 'active' : ''}`}
                >
                  {t('myReviews')}
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Tab content panel */}
        <div className="account-content-panel">
          
          {/* PROFILE TAB */}
          {currentTab === 'profile' && (
            <div className="profile-tab flex-column">
              <h2 className="tab-title">{t('editProfile')}</h2>
              <form onSubmit={handleUpdateProfile} className="profile-form">
                <div className="form-fields-grid grid">
                  <div className="form-group">
                    <label className="form-label">{t('fullName')}</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('emailAddress')}</label>
                    <input
                      type="email"
                      value={email}
                      disabled
                      className="input-field"
                      style={{ opacity: 0.6, cursor: 'not-allowed' }}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{currentLang === 'ar' ? 'رقم الهاتف' : 'Phone Number'}</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{currentLang === 'ar' ? 'العنوان' : 'Address'}</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="password-change-fields flex-column" style={{ marginTop: '24px', gap: '16px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 500 }}>Password Changes</h3>
                  <div className="form-group">
                    <input
                      type="password"
                      placeholder={t('currentPassword')}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div className="form-group">
                    <input
                      type="password"
                      placeholder={t('newPassword')}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div className="form-group">
                    <input
                      type="password"
                      placeholder={t('confirmPassword')}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="profile-form-buttons flex" style={{ justifyContent: 'flex-end', gap: '24px', marginTop: '32px' }}>
                  <button type="button" onClick={handleCancel} className="btn btn-secondary" style={{ padding: '12px 32px' }}>
                    {t('cancel')}
                  </button>
                  <button type="submit" disabled={updating} className="btn btn-primary" style={{ padding: '12px 48px' }}>
                    {updating ? 'Saving...' : t('saveChanges')}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ORDERS TAB */}
          {currentTab === 'orders' && (
            <div className="orders-tab flex-column">
              <h2 className="tab-title">{t('myOrders')}</h2>
              {loadingOrders ? (
                <div className="flex-center" style={{ minHeight: '200px' }}><div className="spinner"></div></div>
              ) : activeOrders.length === 0 ? (
                <p style={{ color: 'var(--gray-text)', fontStyle: 'italic', textAlign: 'start' }}>No orders placed yet.</p>
              ) : (
                <div className="orders-list flex-column" style={{ gap: '24px' }}>
                  {activeOrders.map(order => (
                    <div key={order.id} className="order-card flex-column" style={{ border: '1px solid var(--medium-gray)', borderRadius: 'var(--border-radius-md)', padding: '24px', textAlign: 'start' }}>
                      <div className="order-card-header flex-between" style={{ paddingBottom: '16px', borderBottom: '1px solid var(--medium-gray)', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                        <div>
                          <p style={{ fontSize: '13px', color: 'var(--gray-text)' }}>Order ID</p>
                          <strong style={{ fontSize: '14px', wordBreak: 'break-all' }}>{order.id}</strong>
                        </div>
                        <div>
                          <p style={{ fontSize: '13px', color: 'var(--gray-text)' }}>Date Placed</p>
                          <strong style={{ fontSize: '14px' }}>{new Date(order.created_at).toLocaleDateString()}</strong>
                        </div>
                        <div>
                          <p style={{ fontSize: '13px', color: 'var(--gray-text)' }}>Status</p>
                          <span className={`order-status-badge ${order.status}`} style={{
                            padding: '4px 12px', borderRadius: '50px', fontSize: '12px', fontWeight: 600, textTransform: 'capitalize',
                            backgroundColor: order.status === 'pending' ? 'rgba(255,173,51,0.15)' : 'rgba(0,255,102,0.15)',
                            color: order.status === 'pending' ? 'var(--warning-yellow)' : 'var(--accent-green)'
                          }}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                      
                      <div className="order-items-list flex-column" style={{ gap: '16px' }}>
                        {order.order_items && order.order_items.map((item, idx) => {
                          const pName = currentLang === 'ar' ? item.products?.name_ar : item.products?.name;
                          return (
                            <div key={idx} className="order-item-row flex-between">
                              <div className="flex" style={{ gap: '12px', alignItems: 'center' }}>
                                <img src={item.products?.image_url} alt={pName} style={{ width: '48px', height: '48px', objectFit: 'contain', background: 'var(--light-gray)', borderRadius: '4px' }} />
                                <div className="flex-column" style={{ gap: '2px' }}>
                                  <span style={{ fontWeight: 500, fontSize: '14px' }}>{pName}</span>
                                  <span style={{ fontSize: '12px', color: 'var(--gray-text)' }}>
                                    Qty: {item.quantity} {item.color && `| Color: ${item.color}`} {item.size && `| Size: ${item.size}`}
                                  </span>
                                </div>
                              </div>
                              <strong style={{ fontSize: '14px' }}>${(item.price * item.quantity).toFixed(2)}</strong>
                            </div>
                          );
                        })}
                      </div>

                      <div className="order-card-footer flex-between" style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--medium-gray)' }}>
                        <span style={{ color: 'var(--gray-text)', fontSize: '14px' }}>Payment Method: <strong style={{ color: 'var(--black)', textTransform: 'uppercase' }}>{order.payment_method}</strong></span>
                        <span style={{ fontSize: '16px', fontWeight: 600 }}>Total: <strong style={{ color: 'var(--primary-red)' }}>${order.total_amount.toFixed(2)}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* CANCELLATIONS TAB */}
          {currentTab === 'cancellations' && (
            <div className="cancellations-tab flex-column">
              <h2 className="tab-title">{t('myCancellations')}</h2>
              {loadingOrders ? (
                <div className="flex-center" style={{ minHeight: '200px' }}><div className="spinner"></div></div>
              ) : cancelledOrders.length === 0 ? (
                <p style={{ color: 'var(--gray-text)', fontStyle: 'italic', textAlign: 'start' }}>No cancelled orders found.</p>
              ) : (
                <div className="orders-list flex-column" style={{ gap: '24px' }}>
                  {cancelledOrders.map(order => (
                    <div key={order.id} className="order-card flex-column" style={{ border: '1px solid var(--medium-gray)', borderRadius: 'var(--border-radius-md)', padding: '24px', opacity: 0.8, textAlign: 'start' }}>
                      <div className="order-card-header flex-between" style={{ paddingBottom: '16px', borderBottom: '1px solid var(--medium-gray)', marginBottom: '16px' }}>
                        <div>
                          <p style={{ fontSize: '12px', color: 'var(--gray-text)' }}>Order ID</p>
                          <strong>{order.id}</strong>
                        </div>
                        <span style={{ padding: '4px 12px', borderRadius: '50px', fontSize: '12px', fontWeight: 600, backgroundColor: 'rgba(219,68,68,0.1)', color: 'var(--primary-red)' }}>
                          Cancelled
                        </span>
                      </div>
                      <div className="order-card-footer flex-between">
                        <span style={{ color: 'var(--gray-text)' }}>Cancelled on: {new Date(order.created_at).toLocaleDateString()}</span>
                        <strong>Total Refund: ${order.total_amount.toFixed(2)}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* REVIEWS TAB */}
          {currentTab === 'reviews' && (
            <div className="reviews-tab flex-column">
              <h2 className="tab-title">{t('myReviews')}</h2>
              {userReviews.length === 0 ? (
                <p style={{ color: 'var(--gray-text)', fontStyle: 'italic', textAlign: 'start' }}>You haven't written any reviews yet.</p>
              ) : (
                <div className="user-reviews-list flex-column" style={{ gap: '20px' }}>
                  {userReviews.map(rev => {
                    const pName = currentLang === 'ar' ? rev.products?.name_ar : rev.products?.name;
                    return (
                      <div key={rev.id} className="user-review-card flex-column" style={{ border: '1px solid var(--medium-gray)', borderRadius: 'var(--border-radius-md)', padding: '20px', textAlign: 'start' }}>
                        <div className="flex-between" style={{ marginBottom: '8px' }}>
                          <h4 style={{ fontSize: '15px', fontWeight: 600 }}>
                            <Link to={`/product/${rev.products?.id}`} style={{ color: 'var(--primary-red)' }}>{pName}</Link>
                          </h4>
                          <span style={{ fontSize: '12px', color: 'var(--gray-text)' }}>{new Date(rev.created_at).toLocaleDateString()}</span>
                        </div>
                        <div style={{ marginBottom: '8px', fontSize: '12px', color: '#FFAD33' }}>
                          {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                        </div>
                        <p style={{ fontSize: '14px', color: 'rgba(0,0,0,0.8)' }}>{rev.comment}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ADDRESS BOOK (MOCK) */}
          {currentTab === 'address' && (
            <div className="address-tab flex-column" style={{ textAlign: 'start' }}>
              <h2 className="tab-title">Address Book</h2>
              <div className="address-grid grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginTop: '20px' }}>
                <div className="address-card flex-column" style={{ padding: '24px', border: '1px solid var(--medium-gray)', borderRadius: 'var(--border-radius-sm)' }}>
                  <h4 style={{ fontWeight: 600, marginBottom: '12px' }}>Default Billing Address</h4>
                  <p style={{ fontSize: '14px', color: 'rgba(0,0,0,0.8)', lineHeight: 1.6 }}>
                    {profile?.full_name || 'No Name Set'}<br />
                    {profile?.address || 'No Address Set'}<br />
                    {profile?.phone || 'No Phone Set'}<br />
                    {profile?.email}
                  </p>
                </div>
                <div className="address-card flex-column" style={{ padding: '24px', border: '1px solid var(--medium-gray)', borderRadius: 'var(--border-radius-sm)' }}>
                  <h4 style={{ fontWeight: 600, marginBottom: '12px' }}>Default Shipping Address</h4>
                  <p style={{ fontSize: '14px', color: 'rgba(0,0,0,0.8)', lineHeight: 1.6 }}>
                    {profile?.full_name || 'No Name Set'}<br />
                    {profile?.address || 'No Address Set'}<br />
                    {profile?.phone || 'No Phone Set'}<br />
                    {profile?.email}
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Account;
