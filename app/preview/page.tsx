'use client';

import { useEffect, useState } from 'react';

const TARGET_WIDTH = 1024;
const TARGET_HEIGHT = 1366;
const PADDING = 48;

export default function PreviewPage() {
  const [scale, setScale] = useState<number>(1);
  const [isMounted, setIsMounted] = useState<boolean>(false);

  useEffect(() => {
    setIsMounted(true);

    const updateScale = () => {
      const availableWidth = window.innerWidth - PADDING * 2;
      const availableHeight = window.innerHeight - PADDING * 2;

      const scaleX = availableWidth / TARGET_WIDTH;
      const scaleY = availableHeight / TARGET_HEIGHT;

      const fittedScale = Math.min(scaleX, scaleY, 1);

      setScale(fittedScale);
    };

    updateScale();

    window.addEventListener('resize', updateScale);

    return () => window.removeEventListener('resize', updateScale);
  }, []);

  if (!isMounted) {
    return <div className="w-screen h-dvh bg-neutral-950" />;
  }

  return (
    <div className="w-screen h-dvh p-4 bg-neutral-950 flex flex-col items-center justify-center overflow-hidden select-none">
      <div
        style={{
          width: `${TARGET_WIDTH * scale}px`,
          height: `${TARGET_HEIGHT * scale}px`,
        }}
        className="relative flex items-center justify-center transition-all duration-150"
      >
        <div
          style={{
            width: `${TARGET_WIDTH}px`,
            height: `${TARGET_HEIGHT}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
          className="bg-white absolute top-0 left-0 rounded-[28px] overflow-hidden"
        >
          <iframe
            src="/"
            title="Merck Kiosk Experience Preview"
            className="w-full h-full border-0"
            allow="fullscreen"
          />
        </div>
      </div>
    </div>
  );
}