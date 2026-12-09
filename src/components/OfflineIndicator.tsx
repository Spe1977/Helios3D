import React from 'react';
import {WifiOff} from 'lucide-react';
import type {Dictionary} from '../data/i18n';
import {useOnlineStatus} from '../hooks/usePWAInstall';

interface OfflineIndicatorProps {
  dict: Dictionary;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({dict}) => {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-3 z-40 flex items-center gap-2 rounded-lg border border-amber-400/50 bg-[#0B101C]/95 px-3 py-2 text-xs font-medium text-amber-200"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
      <span>{dict.offlineBanner}</span>
    </div>
  );
};
