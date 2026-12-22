import { useState, useEffect } from 'react';
import { Download, Share, PlusSquare, X } from 'lucide-react';
import BottomSheet from './BottomSheet';

const DISMISS_KEY = 'fj_pwa_install_dismissed_at';
const COOLDOWN_MS = 1000 * 60 * 60 * 24 * 5; // 5 days

function isStandaloneMode() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function isIosSafari() {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isWebkit = /WebKit/i.test(ua);
  const isOther = /CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  return isIos && isWebkit && !isOther;
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showBanner, setShowBanner] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [iosEligible, setIosEligible] = useState(false);

  useEffect(() => {
    if (isStandaloneMode()) return;

    try {
      const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || 0);
      if (dismissedAt && Date.now() - dismissedAt < COOLDOWN_MS) {
        return;
      }
    } catch {
      // Ignore storage failures
    }

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setTimeout(() => setShowBanner(true), 4500);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setShowBanner(false);
      setShowIosGuide(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    let iosTimer;
    if (isIosSafari()) {
      setIosEligible(true);
      iosTimer = setTimeout(() => setShowBanner(true), 7000);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (iosTimer) clearTimeout(iosTimer);
    };
  }, []);

  const dismiss = () => {
    setShowBanner(false);
    setShowIosGuide(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Ignore
    }
  };

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try {
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          setShowBanner(false);
        } else {
          dismiss();
        }
      } catch {
        dismiss();
      }
      setDeferredPrompt(null);
      return;
    }
    if (iosEligible) {
      setShowBanner(false);
      setShowIosGuide(true);
    }
  };

  return (
    <>
      {showBanner && (
        <div className="fj-install-bar" role="region" aria-label="Install Fruit Junction app">
          <img
            src="/icons/icon-192.png"
            alt=""
            className="fj-install-icon"
            width="42"
            height="42"
          />
          <div className="fj-install-copy">
            <strong>Install Fruit Junction</strong>
            <span>Faster morning orders right from your home screen</span>
          </div>
          <button type="button" className="fj-install-cta" onClick={handleInstall}>
            <Download size={15} />
            <span>Install</span>
          </button>
          <button
            type="button"
            className="fj-install-close"
            onClick={dismiss}
            aria-label="Dismiss install prompt"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <BottomSheet
        isOpen={showIosGuide}
        onClose={dismiss}
        title="Add to Home Screen"
        footer={
          <button type="button" className="pis-btn-primary" onClick={dismiss}>
            Got it
          </button>
        }
      >
        <p style={{ marginTop: 0, color: 'var(--ink-secondary)', fontSize: '0.95rem' }}>
          Install Fruit Junction on your iPhone for one-tap morning orders and a full-screen app experience.
        </p>
        <ol className="ios-install-steps">
          <li>
            <span className="ios-step-icon">
              <Share size={18} />
            </span>
            <span>
              Tap the <strong>Share</strong> button in Safari’s toolbar.
            </span>
          </li>
          <li>
            <span className="ios-step-icon">
              <PlusSquare size={18} />
            </span>
            <span>
              Scroll down and tap <strong>Add to Home Screen</strong>.
            </span>
          </li>
          <li>
            <span className="ios-step-icon">🍊</span>
            <span>
              Tap <strong>Add</strong> in the top-right corner to finish.
            </span>
          </li>
        </ol>
      </BottomSheet>
    </>
  );
}
