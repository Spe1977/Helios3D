import React, {useState} from 'react';
import {Download, X} from 'lucide-react';
import type {Dictionary} from '../data/i18n';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  dict: Dictionary;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({dict}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="flex min-h-9 items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{dict.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{dict.installIos}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          >
            <div className="w-full max-w-sm rounded-xl border border-slate-700 bg-[#0B101C] p-5 text-slate-100">
              <div className="flex items-center justify-between gap-2">
                <h3 id="ios-install-title" className="font-display text-base font-bold">
                  {dict.iosGuideTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={dict.close}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                {dict.iosGuideStep1}
              </p>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                {dict.iosGuideStep2}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-lg bg-slate-800 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-700 transition-colors"
              >
                {dict.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
