'use client';

import { INITIAL_WORD_WEIGHTS } from '@/lib/words';
import { AutoSizingMetrics, PlacedRect, PlacedWord, WordDef } from '@/types/wordcloud';
import { useEffect, useRef } from 'react';

const HARD_REFRESH_MS = 6 * 60 * 60 * 1000; // 6 hours

const SPEECH_MASK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-221.46 0 1328.76 817.7"><path d="M442.92,0C198.29,0,0,167.8,0,374.78c0,91.18,38.58,174.65,102.55,239.63,1.29,3.21,34.11,87.68-63.08,173.82-3.44,3.22-5.39,7.73-5.39,12.44,0,9.41,7.63,17.04,17.04,17.04,1.23,0,2.46-.13,3.66-.4,97.98-5.8,181.8-54.43,232.97-91.9,48.36,15.34,100.49,24.16,155.18,24.16,244.63,0,442.92-167.8,442.92-374.78S687.55,0,442.92,0Z"/></svg>`;

const BRAND_COLORS = ['#231f20', '#007a73', '#005f59', '#3d393a', '#009b92'];
const FILLER_WORDS = ['Merck'];

const GRID_CELL = 120;
const VERTICAL_PROBABILITY = 0.25;
const REUSABLE_SET = new Set<PlacedRect>();
const MASK_OFFSETS = [
  [0, 0], [1, 0], [0, 1], [1, 1],
  [0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5],
];

const cellKey = (cx: number, cy: number): number => ((cx + 1000) << 16) | (cy + 1000);

function getViewBoxSize(svgString: string): { w: number; h: number } {
  const match = svgString.match(/viewBox="[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)"/);

  return match ? { w: parseFloat(match[1]), h: parseFloat(match[2]) } : { w: 1, h: 1 };
}

function easeOutBack(x: number): number {
  const c1 = 0.75;
  const c3 = c1 + 1;

  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export default function WordCloudDisplay() {
  const wordCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wordCanvas = wordCanvasRef.current;
    if (!wordCanvas) {
      return;
    }

    const wordCtx = wordCanvas.getContext('2d');
    if (!wordCtx) {
      return;
    }

    const maskCanvas = document.createElement('canvas');

    maskCanvas.width = 3840;
    maskCanvas.height = 2160;

    const maskCtx = maskCanvas.getContext('2d', { willReadFrequently: true });
    if (!maskCtx) {
      return;
    }

    let maskImageData: ImageData | null = null;
    let validMaskPixels: { x: number; y: number }[] = [];
    let placedWords: PlacedWord[] = [];
    let currentGenId = 0;
    let animationFrameId: number | null = null;
    let isDisposed = false;
    let lastWeightsHash = '';

    const spatialGrid = new Map<number, PlacedRect[]>();

    function resetSpatialGrid(): void {
      spatialGrid.clear();
    }

    function addToGrid(rect: PlacedRect): void {
      const x0 = Math.floor(rect.x / GRID_CELL);
      const y0 = Math.floor(rect.y / GRID_CELL);
      const x1 = Math.floor((rect.x + rect.w) / GRID_CELL);
      const y1 = Math.floor((rect.y + rect.h) / GRID_CELL);

      for (let cx = x0; cx <= x1; cx++) {
        for (let cy = y0; cy <= y1; cy++) {
          const key = cellKey(cx, cy);
          let bucket = spatialGrid.get(key);

          if (!bucket) {
            bucket = [];
            spatialGrid.set(key, bucket);
          }

          bucket.push(rect);
        }
      }
    }

    function checkOverlap(rect: PlacedRect, padding = 6): boolean {
      const px = rect.x - padding;
      const py = rect.y - padding;
      const pw = rect.w + padding * 2;
      const ph = rect.h + padding * 2;

      const x0 = Math.floor(px / GRID_CELL);
      const y0 = Math.floor(py / GRID_CELL);
      const x1 = Math.floor((px + pw) / GRID_CELL);
      const y1 = Math.floor((py + ph) / GRID_CELL);

      REUSABLE_SET.clear();

      for (let cx = x0; cx <= x1; cx++) {
        for (let cy = y0; cy <= y1; cy++) {
          const bucket = spatialGrid.get(cellKey(cx, cy));
          if (!bucket) {
            continue;
          }

          for (let i = 0; i < bucket.length; i++) {
            const p = bucket[i];

            if (REUSABLE_SET.has(p)) {
              continue;
            }

            REUSABLE_SET.add(p);

            if (!(px + pw < p.x || p.x + p.w < px || py + ph < p.y || p.y + p.h < py)) {
              return true;
            }
          }
        }
      }

      return false;
    }

    function isInsideMask(rect: PlacedRect, maskData: ImageData, width: number, height: number): boolean {
      const rx = rect.x;
      const ry = rect.y;
      const rw = rect.w;
      const rh = rect.h;

      if (rx < 0 || rx + rw >= width || ry < 0 || ry + rh >= height) {
        return false;
      }

      const centerX = (rx + rw * 0.5) | 0;
      const centerY = (ry + rh * 0.5) | 0;

      if (maskData.data[(centerY * width + centerX) * 4 + 3] < 50) {
        return false;
      }

      for (let i = 0; i < MASK_OFFSETS.length; i++) {
        const off = MASK_OFFSETS[i];
        const px = (rx + rw * off[0]) | 0;
        const py = (ry + rh * off[1]) | 0;

        if (maskData.data[(py * width + px) * 4 + 3] < 50) {
          return false;
        }
      }

      return true;
    }

    function attemptPlacement(wordDef: WordDef, animationDelay = 0, isFiller = false): boolean {
      const minAllowedSize = isFiller ? 24 : Math.max(30, wordDef.size * 0.6);
      const sizeStep = isFiller ? 4.5 : 6;
      const vertical = wordDef.vertical || false;
      let currentSize = wordDef.size;

      while (currentSize >= minAllowedSize) {
        wordCtx!.font = `${wordDef.weight} ${currentSize}px Arial`;

        const metrics = wordCtx!.measureText(wordDef.text);
        const textWidth = metrics.width;
        const fontAscent = metrics.actualBoundingBoxAscent || currentSize * 0.8;
        const fontDescent = metrics.actualBoundingBoxDescent || currentSize * 0.25;
        const textHeight = fontAscent + fontDescent;

        const footprintW = vertical ? textHeight : textWidth;
        const footprintH = vertical ? textWidth : textHeight;

        let attempts = 0;
        let radius = 0;
        let angle = Math.random() * Math.PI * 2;

        const startPoint = validMaskPixels[(Math.random() * validMaskPixels.length) | 0];
        const angleStep = 0.4;
        const radiusStep = Math.max(0.8, currentSize * 0.05);

        while (attempts < 400) {
          const testX = startPoint.x + radius * Math.cos(angle);
          const testY = startPoint.y + radius * Math.sin(angle);
          const rect: PlacedRect = {
            x: testX - footprintW * 0.5,
            y: testY - footprintH * 0.5,
            w: footprintW,
            h: footprintH,
          };

          if (maskImageData && isInsideMask(rect, maskImageData, maskCanvas.width, maskCanvas.height)) {
            if (!checkOverlap(rect)) {
              const placed: PlacedWord = {
                ...wordDef,
                ...rect,
                size: currentSize,
                ascent: fontAscent,
                textWidth,
                textHeight,
                vertical,
                birth: Date.now() + animationDelay,
              };

              placedWords.push(placed);
              addToGrid(placed);
              return true;
            }
          }

          angle += angleStep;
          radius += radiusStep;
          attempts++;
        }

        currentSize -= sizeStep;
      }

      return false;
    }

    function renderLoop(): void {
      if (isDisposed) {
        return;
      }

      wordCtx!.clearRect(0, 0, wordCanvas!.width, wordCanvas!.height);
      wordCtx!.textBaseline = 'alphabetic';

      const now = Date.now();
      let stillAnimating = false;

      for (let i = 0; i < placedWords.length; i++) {
        const word = placedWords[i];

        if (now < word.birth) {
          stillAnimating = true;
          continue;
        }

        let progress = (now - word.birth) / 550;

        if (progress < 1) {
          stillAnimating = true;
        }

        if (progress > 1) {
          progress = 1;
        }

        const scale = easeOutBack(progress);
        const cx = word.x + word.w * 0.5;
        const cy = word.y + word.h * 0.5;

        wordCtx!.save();
        wordCtx!.globalAlpha = progress;
        wordCtx!.font = `${word.weight} ${word.size}px Arial`;
        wordCtx!.fillStyle = word.color;

        wordCtx!.translate(cx, cy);

        if (word.vertical) {
          wordCtx!.rotate(-Math.PI / 2);
        }

        wordCtx!.scale(scale, scale);

        const drawX = -word.textWidth * 0.5;
        const drawY = -word.textHeight * 0.5 + word.ascent;

        wordCtx!.fillText(word.text, drawX, drawY);
        wordCtx!.restore();
      }

      if (stillAnimating) {
        animationFrameId = requestAnimationFrame(renderLoop);
      } else {
        animationFrameId = null;
      }
    }

    function ensureRenderLoop(): void {
      if (!animationFrameId && !isDisposed) {
        animationFrameId = requestAnimationFrame(renderLoop);
      }
    }

    function yieldToFrame(): Promise<void> {
      return new Promise((resolve) => requestAnimationFrame(() => resolve()));
    }

    function computeAutoSizing(weights: Record<string, number>): AutoSizingMetrics {
      const vals = Object.values(weights);
      const minW = vals.length > 0 ? Math.min(...vals) : 1;
      const maxW = vals.length > 0 ? Math.max(...vals) : 1;

      return { minW, maxW, baseFontSize: 66, maxFontSize: 132 };
    }

    function sizeForWeight(weight: number, auto: AutoSizingMetrics): number {
      if (auto.maxW === auto.minW) {
        return auto.baseFontSize;
      }

      const norm = (weight - auto.minW) / (auto.maxW - auto.minW);

      return auto.baseFontSize + norm * (auto.maxFontSize - auto.baseFontSize);
    }

    function calculateInstances(weightVal: number, minW: number, maxW: number): number {
      if (maxW === minW) {
        return 16;
      }

      const norm = (weightVal - minW) / (maxW - minW);

      return Math.round(12 + norm * 14);
    }

    async function generateWordCloud(weights = INITIAL_WORD_WEIGHTS): Promise<void> {
      if (!maskImageData || validMaskPixels.length === 0 || isDisposed) {
        return;
      }

      const genId = ++currentGenId;

      placedWords = [];

      resetSpatialGrid();

      wordCtx!.clearRect(0, 0, wordCanvas!.width, wordCanvas!.height);

      await yieldToFrame();

      if (genId !== currentGenId || isDisposed) {
        return;
      }

      const uniqueWords = Object.keys(weights);
      if (uniqueWords.length === 0) {
        return;
      }

      const auto: AutoSizingMetrics = computeAutoSizing(weights);
      const sortedWordKeys = uniqueWords.sort((a, b) => weights[b] - weights[a]);
      const wordDefs = sortedWordKeys.map((word) => {
        const w = weights[word];

        return {
          text: word,
          size: sizeForWeight(w, auto),
          weight: w > auto.minW ? 'bold' : 'normal',
          targetInstances: calculateInstances(w, auto.minW, auto.maxW),
        };
      });

      const maxInstances = Math.max(...wordDefs.map((d) => d.targetInstances));
      const tierQueue: WordDef[] = [];

      for (let round = 0; round < maxInstances; round++) {
        for (const d of wordDefs) {
          if (round < d.targetInstances) {
            tierQueue.push({
              text: d.text,
              size: d.size,
              color: BRAND_COLORS[(Math.random() * BRAND_COLORS.length) | 0],
              weight: d.weight,
              vertical: Math.random() < VERTICAL_PROBABILITY,
            });
          }
        }
      }

      let staggerTime = 0;

      for (let i = 0; i < tierQueue.length; i++) {
        if (genId !== currentGenId || isDisposed) return;

        if (attemptPlacement(tierQueue[i], staggerTime, false)) {
          staggerTime += 10;
          ensureRenderLoop();
        }

        if (i % 15 === 14) {
          await yieldToFrame();
        }
      }

      let consecutiveFailures = 0;

      for (let f = 0; f < 300; f++) {
        if (genId !== currentGenId || isDisposed) {
          return;
        }

        if (consecutiveFailures >= 40) {
          break;
        }

        const fillerDef: WordDef = {
          text: FILLER_WORDS[(Math.random() * FILLER_WORDS.length) | 0],
          size: auto.baseFontSize,
          color: BRAND_COLORS[(Math.random() * BRAND_COLORS.length) | 0],
          weight: 'normal',
          vertical: Math.random() < VERTICAL_PROBABILITY,
        };

        if (attemptPlacement(fillerDef, staggerTime, true)) {
          staggerTime += 5;
          consecutiveFailures = 0;
          ensureRenderLoop();
        } else {
          consecutiveFailures++;
        }

        if (f % 20 === 19) {
          await yieldToFrame();
        }
      }
    }

    let isFetching = false;
    async function fetchLatestWeights(): Promise<void> {
      if (isDisposed || isFetching) {
        return;
      }

      isFetching = true;

      try {
        const res = await fetch('/api/submissions', { cache: 'no-store' });

        if (!res.ok) {
          if (!lastWeightsHash) {
            generateWordCloud(INITIAL_WORD_WEIGHTS);
          }

          return;
        }

        const data: { weights: Record<string, number> } = await res.json();
        const activeWeights = { ...INITIAL_WORD_WEIGHTS, ...data.weights };
        const hash = JSON.stringify(activeWeights);

        if (hash !== lastWeightsHash) {
          lastWeightsHash = hash;
          generateWordCloud(activeWeights);
        }
      } catch (err) {
        console.error('[SYNC ERROR]', err);

        if (!lastWeightsHash) generateWordCloud(INITIAL_WORD_WEIGHTS);
      } finally {
        isFetching = false;
      }
    }

    function scheduleHardReload(): void {
      if (isDisposed) {
        return;
      }

      if (isFetching) {
        setTimeout(scheduleHardReload, 250);
        return;
      }

      window.location.reload();
    }

    const blob = new Blob([SPEECH_MASK_SVG], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();

    img.onload = () => {
      if (isDisposed) {
        return;
      }

      maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);

      const paddingX = 240;
      const paddingY = 240;
      const availW = maskCanvas.width - paddingX * 2;
      const availH = maskCanvas.height - paddingY * 2;

      const { w: nativeW, h: nativeH } = getViewBoxSize(SPEECH_MASK_SVG);
      const scale = Math.min(availW / nativeW, availH / nativeH);
      const drawWidth = nativeW * scale;
      const drawHeight = nativeH * scale;
      const offsetX = (maskCanvas.width - drawWidth) / 2;
      const offsetY = (maskCanvas.height - drawHeight) / 2;

      maskCtx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
      maskImageData = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
      validMaskPixels = [];

      const data = maskImageData.data;
      for (let y = 0; y < maskCanvas.height; y += 12) {
        for (let x = 0; x < maskCanvas.width; x += 12) {
          if (data[(y * maskCanvas.width + x) * 4 + 3] > 100) {
            validMaskPixels.push({ x, y });
          }
        }
      }

      fetchLatestWeights();
      URL.revokeObjectURL(url);
    };

    img.src = url;

    const syncInterval = setInterval(fetchLatestWeights, 3000);
    const hardRefreshTimeout = setTimeout(scheduleHardReload, HARD_REFRESH_MS);

    return () => {
      isDisposed = true;
      clearInterval(syncInterval);
      clearTimeout(hardRefreshTimeout);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <main className="w-screen h-screen flex items-center justify-center bg-slate-900 overflow-hidden select-none p-6 md:p-12">
      <div className="relative w-full h-full max-w-[95vw] max-h-[90vh] flex items-center justify-center">
        <div
          className="relative w-full h-full shadow-2xl rounded-3xl overflow-hidden flex items-center justify-center"
          style={{
            aspectRatio: '16 / 9',
            backgroundImage: 'url(/merck-canvas-texture.webp)',
            backgroundRepeat: 'repeat',
            backgroundSize: '627px 627px',
          }}
        >
          <canvas
            ref={wordCanvasRef}
            width={3840}
            height={2160}
            className="w-full h-full object-contain"
          />
        </div>
      </div>
    </main>
  );
}