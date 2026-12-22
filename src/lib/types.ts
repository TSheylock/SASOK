export const EMOTIONS = [
  "joy",
  "trust",
  "fear",
  "surprise",
  "sadness",
  "anger",
  "anticipation",
] as const;

export type EmotionKey = (typeof EMOTIONS)[number];
export type EmotionVector = Record<EmotionKey, number>;
export type MirrorMode = "empathic" | "analytical" | "provocative" | "protective";
export type Lang = "ru" | "en";

export type CaptureChannels = {
  text: boolean;
  sliders: boolean;
  camera: boolean;
  microphone: boolean;
};

export type Snapshot = {
  id: string;
  timestamp: number;
  sourceText: string;
  emotions: EmotionVector;
  dominant: EmotionKey;
  intensity: number;
  coherence: number;
  authenticity: number;
  entropy: number;
  resonance: number;
  channels: CaptureChannels;
  vectorId: string;
};

export type ChainBlock = {
  index: number;
  timestamp: number;
  prevHash: string;
  hash: string;
  nonce: number;
  sessionId: string;
  snapshotHash: string;
  resonance: number;
  qEmotionalId: string;
  signature: string;
};

export type WalletState = {
  address: string;
  publicKeyJwk: JsonWebKey;
  privateKeyJwk: JsonWebKey;
  createdAt: number;
};

export type ConsentState = {
  analysis: boolean;
  camera: boolean;
  microphone: boolean;
  updatedAt: number;
};

export const EMPTY_VECTOR: EmotionVector = {
  joy: 12,
  trust: 12,
  fear: 12,
  surprise: 12,
  sadness: 12,
  anger: 12,
  anticipation: 12,
};
