import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw, X } from 'lucide-react';

export default function ReloadPrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(swUrl, registration) {
      if (registration) {
        // Check for app updates hourly while open
        setInterval(() => {
          registration.update();
        }, 60 * 60 * 1000);
      }
    },
    onRegisterError(err) {
      console.warn('SW registration skipped:', err);
    },
  });

  if (!needRefresh) return null;

  return (
    <div className="fj-update-toast" role="alert">
      <div className="fj-update-copy">
        <strong>Fresh update ready</strong>
        <span>Reload for the latest menu and fixes.</span>
      </div>
      <button
        type="button"
        className="fj-update-btn"
        onClick={() => updateServiceWorker(true)}
      >
        <RefreshCw size={15} />
        <span>Reload</span>
      </button>
      <button
        type="button"
        className="fj-install-close"
        onClick={() => setNeedRefresh(false)}
        aria-label="Close update notice"
      >
        <X size={16} />
      </button>
    </div>
  );
}
