import { EMOTIONS, EMPTY_VECTOR, type EmotionKey, type EmotionVector } from "./types";

export const EMOTION_LABELS: Record<EmotionKey, { ru: string; en: string }> = {
  joy: { ru: "Радость", en: "Joy" },
  trust: { ru: "Доверие", en: "Trust" },
  fear: { ru: "Страх", en: "Fear" },
  surprise: { ru: "Удивление", en: "Surprise" },
  sadness: { ru: "Печаль", en: "Sadness" },
  anger: { ru: "Гнев", en: "Anger" },
  anticipation: { ru: "Ожидание", en: "Anticipation" },
};

export const EMOTION_EMOJI: Record<EmotionKey, string> = {
  joy: "😊",
  trust: "🤝",
  fear: "😨",
  surprise: "😲",
  sadness: "😢",
  anger: "😠",
  anticipation: "✨",
};

export function clamp(value: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizeVector(input: Partial<EmotionVector>): EmotionVector {
  const next = { ...EMPTY_VECTOR };
  for (const key of EMOTIONS) {
    if (typeof input[key] === "number") {
      next[key] = clamp(input[key]!);
    }
  }
  return next;
}

export function dominantEmotion(vector: EmotionVector): EmotionKey {
  return EMOTIONS.reduce((best, key) => (vector[key] > vector[best] ? key : best), EMOTIONS[0]);
}

export function mixVectors(a: EmotionVector, b: EmotionVector, weightB: number): EmotionVector {
  const w = Math.min(1, Math.max(0, weightB));
  const next = { ...EMPTY_VECTOR };
  for (const key of EMOTIONS) {
    next[key] = clamp(a[key] * (1 - w) + b[key] * w);
  }
  return next;
}

export function vectorDistance(a: EmotionVector, b: EmotionVector): number {
  const sum = EMOTIONS.reduce((acc, key) => acc + (a[key] - b[key]) ** 2, 0);
  return Math.sqrt(sum) / Math.sqrt(EMOTIONS.length * 100 ** 2);
}

export function shannonEntropy(vector: EmotionVector): number {
  const values = EMOTIONS.map((key) => Math.max(vector[key], 0.0001));
  const total = values.reduce((acc, value) => acc + value, 0);
  return values.reduce((acc, value) => {
    const p = value / total;
    return acc - p * Math.log2(p);
  }, 0);
}

export function intensityOf(vector: EmotionVector): number {
  return clamp(Math.max(...EMOTIONS.map((key) => vector[key])));
}
