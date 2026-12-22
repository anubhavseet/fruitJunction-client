import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { BackgroundProvider } from './context/BackgroundContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import MobileBottomNav from './components/MobileBottomNav';
import FloatingCartPill from './components/FloatingCartPill';
import OfflineBanner from './components/OfflineBanner';
import InstallPrompt from './components/InstallPrompt';
import ReloadPrompt from './components/ReloadPrompt';
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import PlansPage from './pages/PlansPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import DashboardPage from './pages/DashboardPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import SubscriptionCheckoutPage from './pages/SubscriptionCheckoutPage';
import './App.css';

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 60);
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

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
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/plans" element={<PlansPage />} />
          <Route path="/product/:id" element={<ProductDetailsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/dashboard" element={
            <ProtectedRoute><DashboardPage /></ProtectedRoute>
          } />
          <Route path="/order-confirmation/:id" element={<OrderConfirmationPage />} />
          <Route path="/subscribe/:slug" element={<SubscriptionCheckoutPage />} />
          <Route path="/admin/*" element={
            <AdminRoute><AdminDashboardPage /></AdminRoute>
          } />
        </Routes>
        <FloatingCartPill />
        <MobileBottomNav />
        <InstallPrompt />
        <ReloadPrompt />
      </div>
    </BackgroundProvider>
  );
}

export default App;
