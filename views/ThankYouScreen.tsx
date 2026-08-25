'use client';

import { useEffect } from 'react';
import MerckLogo from '@/components/MerckLogo';

interface ThanksScreenProps {
  onRestart: () => void;
  autoResetSeconds?: number;
}

export default function ThanksScreen({
  onRestart,
  autoResetSeconds = 12,
}: ThanksScreenProps) {
  useEffect(() => {
    if (!autoResetSeconds || autoResetSeconds <= 0) {
      return;
    }

    const timer = setTimeout(() => {
      onRestart();
    }, autoResetSeconds * 1000);

    return () => clearTimeout(timer);
  }, [onRestart, autoResetSeconds]);

  return (
    <div className="h-full flex flex-col items-center justify-center bg-merck-teal">
      <MerckLogo />

      <h1 className="mt-44 text-white text-7xl text-center">
        Thank You!
      </h1>

      <div className="mt-10">
        <button
          type="button"
          onClick={onRestart}
          className="px-14 py-5 bg-white rounded-2xl text-merck-teal text-3xl active:scale-95 transition-all"
        >
          Restart the Experience
        </button>
      </div>

      <p className="absolute bottom-12 text-white/70 text-xs text-center">
        Copyright © 2026 Merck &amp; Co., Inc., Rahway, NJ, USA, and its affiliates. All rights reserved.
      </p>
    </div>
  );
}