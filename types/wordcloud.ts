// types/wordcloud.ts

export interface PlacedRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WordDef {
  text: string;
  size: number;
  color: string;
  weight: 'normal' | 'bold' | string;
  vertical: boolean;
  targetInstances?: number;
}

export interface PlacedWord extends PlacedRect, WordDef {
  ascent: number;
  textWidth: number;
  textHeight: number;
  birth: number;
}

export interface AutoSizingMetrics {
  minW: number;
  maxW: number;
  baseFontSize: number;
  maxFontSize: number;
}