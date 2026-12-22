import { WifiOff } from 'lucide-react';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

export default function OfflineBanner() {
  const isOnline = useNetworkStatus();
  if (isOnline) return null;

  return (
    <div className="fj-offline-banner" role="status" aria-live="polite">
      <WifiOff size={15} />
      <span>You’re offline. Browse cached items — reconnect to place orders.</span>
    </div>
  );
}
