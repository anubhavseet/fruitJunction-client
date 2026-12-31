import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  ChevronDown,
  MapPin,
  X,
  Package,
  Calendar,
  Shield,
  LogOut,
  Phone,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { KOLKATA_ZONES } from '../utils/productMeta';
import BottomSheet from './BottomSheet';
import { toast } from 'sonner';

const ZONE_KEY = 'fj_selected_zone';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isZoneOpen, setIsZoneOpen] = useState(false);
  const [zone, setZone] = useState(() => {
    try {
      const saved = localStorage.getItem(ZONE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore storage failures
    }
    return KOLKATA_ZONES[0];
  });
  const userMenuRef = useRef(null);

  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isMobileMenuOpen]);

  const handleSelectZone = (nextZone) => {
    setZone(nextZone);
    setIsZoneOpen(false);
    try {
      localStorage.setItem(ZONE_KEY, JSON.stringify(nextZone));
    } catch {
      // Ignore
    }
    toast.success(`Delivery zone set to ${nextZone.label}, ${nextZone.pincode}`);
  };

  const handleLogout = async () => {
    try {
      await logout();
      setIsUserMenuOpen(false);
      setIsMobileMenuOpen(false);
      toast.success('Signed out');
      navigate('/');
    } catch {
      toast.error('Could not sign out. Try again.');
    }
  };

  const menuItems = [
    { name: 'Home', href: '/', isRoute: true },
    { name: 'Menu', href: '/menu', isRoute: true },
    { name: 'Plans', href: '/plans', isRoute: true },
    { name: 'Areas', href: '/delivery-areas', isRoute: true },
    { name: 'Blog', href: '/blog', isRoute: true },
    { name: 'Why Us', href: '/why-fruit-junction', isRoute: true },
  ];

  const handleNavClick = (item) => {
    setIsMobileMenuOpen(false);
    if (item.isRoute) {
      navigate(item.href);
      return;
    }
    const hash = item.href.replace('/', '');
    const el = document.querySelector(hash);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: 'smooth' });
    } else if (location.pathname !== '/') {
      navigate(item.href);
    }
  };

  return (
    <>
      <header className={`header ${isScrolled ? 'scrolled' : ''}`}>
        <div className="header-container">
          <div className="header-left-cluster">
            <div className="logo">
              <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                <img
                  src="/icons/logo-112.webp"
                  alt=""
                  className="logo-mark"
                  width="36"
                  height="36"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/icons/icon-192.png';
                  }}
                />
                <span className="logo-text">
                  Fruit <span className="logo-accent">Junction</span>
                </span>
              </Link>
            </div>

            <button
              type="button"
              className="location-pill-btn"
              onClick={() => setIsZoneOpen(true)}
              aria-label={`Change Kolkata delivery zone, currently ${zone.label} ${zone.pincode}`}
            >
              <MapPin size={15} className="location-pin-icon" />
              <span className="location-pill-text">
                {zone.label}, {zone.pincode}
              </span>
              <ChevronDown size={14} className="location-chevron" />
            </button>
          </div>

          <nav className="desktop-nav" aria-label="Main navigation">
            <ul>
              {menuItems.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    aria-current={location.pathname === item.href ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item);
                    }}
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="header-search-btn"
              onClick={() => navigate('/menu', { state: { focusSearch: true } })}
              aria-label="Search menu"
            >
              <Search size={19} />
            </button>

            <button
              type="button"
              className="cart-btn desktop-cart-btn"
              onClick={() => navigate('/cart')}
              aria-label={`Shopping cart with ${cartCount} items`}
            >
              <ShoppingBag size={19} />
              {cartCount > 0 && (
                <span className="cart-count">{cartCount > 99 ? '99+' : cartCount}</span>
              )}
            </button>

            {isAuthenticated ? (
              <div className="user-menu-container" ref={userMenuRef}>
                <button
                  type="button"
                  className="user-profile-btn"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  aria-label="Account menu"
                  aria-expanded={isUserMenuOpen}
                >
                  <div className="user-avatar">
                    {user?.name ? user.name[0].toUpperCase() : 'U'}
                  </div>
                  <span className="user-name-label">{user?.name?.split(' ')[0]}</span>
                  <ChevronDown
                    size={15}
                    className={`dropdown-arrow ${isUserMenuOpen ? 'open' : ''}`}
                  />
                </button>

                {isUserMenuOpen && (
                  <div className="user-dropdown-menu">
                    <div className="dropdown-user-info">
                      <p className="dropdown-user-name">{user?.name}</p>
                      <p className="dropdown-user-email">{user?.email}</p>
                      <span className="user-role-badge">{user?.role}</span>
                    </div>
                    <div className="dropdown-divider" />
                    <Link
                      to="/dashboard"
                      className="dropdown-item"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <Package size={16} /> My orders & profile
                    </Link>
                    <Link
                      to="/dashboard?tab=subscriptions"
                      className="dropdown-item"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <Calendar size={16} /> My subscriptions
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="dropdown-item admin-item"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <Shield size={16} /> Admin dashboard
                      </Link>
                    )}
                    <div className="dropdown-divider" />
                    <button
                      type="button"
                      className="dropdown-item logout-item"
                      onClick={handleLogout}
                    >
                      <LogOut size={16} /> Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="auth-header-buttons">
                <Link to="/login" className="btn-header-login">
                  Sign in
                </Link>
                <Link to="/register" className="btn-header-register">
                  Join free
                </Link>
              </div>
            )}

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileMenuOpen}
            >
              <span className={isMobileMenuOpen ? 'open' : ''} />
              <span className={isMobileMenuOpen ? 'open' : ''} />
              <span className={isMobileMenuOpen ? 'open' : ''} />
            </button>
          </div>
        </div>

        {/* Mobile Drawer Backdrop + Panel */}
        {isMobileMenuOpen && (
          <div
            className="mobile-nav-backdrop"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}
        <nav
          className={`mobile-nav ${isMobileMenuOpen ? 'open' : ''}`}
          aria-label="Mobile drawer navigation"
        >
          <div className="mobile-nav-head">
            <span className="mobile-nav-brand">
              Fruit <span style={{ color: 'var(--citrus-orange)' }}>Junction</span>
            </span>
            <button
              type="button"
              className="fj-sheet-close"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-label="Close navigation"
            >
              <X size={20} />
            </button>
          </div>

          <ul>
            {menuItems.map((item) => (
              <li key={item.name}>
                <a
                  href={item.href}
                  aria-current={location.pathname === item.href ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item);
                  }}
                >
                  {item.name}
                </a>
              </li>
            ))}
            <li className="mobile-divider" />
            {isAuthenticated ? (
              <>
                <li>
                  <Link to="/dashboard" onClick={() => setIsMobileMenuOpen(false)}>
                    <Package size={18} /> My dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard?tab=subscriptions" onClick={() => setIsMobileMenuOpen(false)}>
                    <Calendar size={18} /> My subscriptions
                  </Link>
                </li>
                {isAdmin && (
                  <li>
                    <Link
                      to="/admin"
                      onClick={() => setIsMobileMenuOpen(false)}
                      style={{ color: 'var(--citrus-orange)' }}
                    >
                      <Shield size={18} /> Admin panel
                    </Link>
                  </li>
                )}
                <li>
                  <button type="button" className="mobile-logout-btn" onClick={handleLogout}>
                    <LogOut size={18} /> Sign out
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link
                    to="/register"
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{ color: 'var(--citrus-orange)' }}
                  >
                    Create account
                  </Link>
                </li>
              </>
            )}
          </ul>

          <div className="mobile-nav-footer">
            <span>Delivering fresh across Kolkata</span>
            <a href="tel:+917890437011" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Phone size={15} /> +91 7890437011
            </a>
          </div>
        </nav>
      </header>

      <BottomSheet
        isOpen={isZoneOpen}
        onClose={() => setIsZoneOpen(false)}
        title="Select Kolkata delivery zone"
        maxWidth={420}
      >
        <p style={{ margin: '0 0 0.85rem', color: 'var(--ink-secondary)', fontSize: '0.9rem' }}>
          Morning drop slots run 6:00–9:00 AM Mon–Sat across these Kolkata zones.
        </p>
        <div className="zone-picker-list">
          {KOLKATA_ZONES.map((z) => {
            const active = z.pincode === zone.pincode;
            return (
              <button
                key={z.pincode}
                type="button"
                className={`zone-picker-item ${active ? 'active' : ''}`}
                onClick={() => handleSelectZone(z)}
              >
                <div className="zone-picker-left">
                  <MapPin size={17} />
                  <span>
                    <strong>{z.label}</strong>
                    <span className="zone-pin">{z.pincode}</span>
                  </span>
                </div>
                {active && <Check size={18} />}
              </button>
            );
          })}
        </div>
      </BottomSheet>
    </>
  );
};

export default Header;
