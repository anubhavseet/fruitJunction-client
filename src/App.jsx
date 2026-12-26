import { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { BackgroundProvider } from './context/BackgroundContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import MobileBottomNav from './components/MobileBottomNav';
import FloatingCartPill from './components/FloatingCartPill';
import OfflineBanner from './components/OfflineBanner';
import InstallPrompt from './components/InstallPrompt';
import ReloadPrompt from './components/ReloadPrompt';
import SEO from './components/SEO';
import HomePage from './pages/HomePage';
import { CATEGORY_PAGES, LOCALITY_PAGES } from './data/seoPages';
import { trackPageView } from './utils/analytics';
import './App.css';

// Lazy-load secondary & heavy routes to shrink the initial landing-page bundle
const MenuPage = lazy(() => import('./pages/MenuPage'));
const PlansPage = lazy(() => import('./pages/PlansPage'));
const ProductDetailsPage = lazy(() => import('./pages/ProductDetailsPage'));
const DeliveryAreasPage = lazy(() => import('./pages/DeliveryAreasPage'));
const CategoryLandingPage = lazy(() => import('./pages/CategoryLandingPage'));
const LocalityLandingPage = lazy(() => import('./pages/LocalityLandingPage'));
const WhyFruitJunctionPage = lazy(() => import('./pages/WhyFruitJunctionPage'));
const BlogIndexPage = lazy(() => import('./pages/BlogIndexPage'));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const RefundPolicyPage = lazy(() => import('./pages/RefundPolicyPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const OrderConfirmationPage = lazy(() => import('./pages/OrderConfirmationPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const SubscriptionCheckoutPage = lazy(() => import('./pages/SubscriptionCheckoutPage'));

function NoIndexWrapper({ title, path, children }) {
  return (
    <>
      <SEO title={title} path={path} noindex />
      {children}
    </>
  );
}

function RouteFallback() {
  return (
    <div
      style={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--ink-secondary)',
        fontWeight: 600,
      }}
      role="status"
      aria-live="polite"
    >
      Loading...
    </div>
  );
}

function ScrollManager() {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    trackPageView(`${pathname}${search}`);
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 60);
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, search, hash]);

  return null;
}

function App() {
  useEffect(() => {
    // Smooth scroll for same-page anchor links
    const handleAnchorClick = (e) => {
      const anchor = e.target.closest?.('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (href && href.startsWith('#') && href.length > 1) {
        const element = document.querySelector(href);
        if (element) {
          e.preventDefault();
          const headerOffset = 72;
          const top = element.getBoundingClientRect().top + window.scrollY - headerOffset;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    };

    document.addEventListener('click', handleAnchorClick);
    return () => document.removeEventListener('click', handleAnchorClick);
  }, []);

  return (
    <BackgroundProvider>
      <div className="App">
        <ScrollManager />
        <OfflineBanner />
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/plans" element={<PlansPage />} />
            <Route path="/product/:idOrSlug" element={<ProductDetailsPage />} />
            <Route path="/delivery-areas" element={<DeliveryAreasPage />} />
            <Route path="/why-fruit-junction" element={<WhyFruitJunctionPage />} />
            <Route path="/blog" element={<BlogIndexPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            {CATEGORY_PAGES.map((page) => (
              <Route
                key={page.slug}
                path={page.path}
                element={<CategoryLandingPage page={page} />}
              />
            ))}
            {LOCALITY_PAGES.map((locality) => (
              <Route
                key={locality.slug}
                path={locality.path}
                element={<LocalityLandingPage locality={locality} />}
              />
            ))}
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/refund-policy" element={<RefundPolicyPage />} />
            <Route path="/subscribe/:slug" element={<SubscriptionCheckoutPage />} />
            <Route
              path="/login"
              element={<NoIndexWrapper title="Login | Fruit Junction" path="/login"><LoginPage /></NoIndexWrapper>}
            />
            <Route
              path="/register"
              element={<NoIndexWrapper title="Create Account | Fruit Junction" path="/register"><RegisterPage /></NoIndexWrapper>}
            />
            <Route
              path="/cart"
              element={<NoIndexWrapper title="Your Cart | Fruit Junction" path="/cart"><CartPage /></NoIndexWrapper>}
            />
            <Route
              path="/checkout"
              element={<NoIndexWrapper title="Checkout | Fruit Junction" path="/checkout"><CheckoutPage /></NoIndexWrapper>}
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <NoIndexWrapper title="My Account | Fruit Junction" path="/dashboard">
                    <DashboardPage />
                  </NoIndexWrapper>
                </ProtectedRoute>
              }
            />
            <Route
              path="/order-confirmation/:id"
              element={
                <NoIndexWrapper title="Order Confirmation | Fruit Junction" path="/order-confirmation">
                  <OrderConfirmationPage />
                </NoIndexWrapper>
              }
            />
            <Route
              path="/admin/*"
              element={
                <AdminRoute>
                  <NoIndexWrapper title="Admin | Fruit Junction" path="/admin">
                    <AdminDashboardPage />
                  </NoIndexWrapper>
                </AdminRoute>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
        <FloatingCartPill />
        <MobileBottomNav />
        <InstallPrompt />
        <ReloadPrompt />
      </div>
    </BackgroundProvider>
  );
}

export default App;
