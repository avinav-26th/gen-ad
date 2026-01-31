// lib/types.ts
export interface TransformState {
  translate: [number, number];
  rotate: number;
  scale: [number, number];
}

export interface HistoryStep {
  transform: TransformState;
  filter: string;
}

export interface AdData {
  headline: string;
  backgroundPrompt: string;
  caption: string;
  hashtags: string[];
}