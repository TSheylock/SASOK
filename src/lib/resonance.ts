import { shannonEntropy, intensityOf, vectorDistance } from "./emotions";
import type { EmotionVector } from "./types";

export type ResonanceInputs = {
  emotions: EmotionVector;
  previous?: EmotionVector;
  textVector?: EmotionVector;
  presenceScore?: number;
};

export type ResonanceResult = {
  coherence: number;
  intensity: number;
  authenticity: number;
  entropy: number;
  entropyNorm: number;
  resonance: number;
};

function toUnit(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function computeResonance(input: ResonanceInputs): ResonanceResult {
  const intensity = intensityOf(input.emotions) / 100;
  const entropy = shannonEntropy(input.emotions);
  const maxEntropy = Math.log2(7);
  const entropyNorm = toUnit(entropy / maxEntropy);

  const temporal = input.previous ? 1 - vectorDistance(input.emotions, input.previous) : 0.62;
  const textual = input.textVector ? 1 - vectorDistance(input.emotions, input.textVector) : 0.7;
  const coherence = toUnit(0.55 * temporal + 0.45 * textual);

  const presence = input.presenceScore ?? 0.55;
  const authenticity = toUnit(0.5 * textual + 0.3 * presence + 0.2 * (1 - Math.abs(intensity - 0.7)));

  const resonance =
    (0.35 * coherence + 0.35 * intensity + 0.2 * authenticity) * (1 - 0.1 * entropyNorm);

  return {
    coherence,
    intensity,
    authenticity,
    entropy,
    entropyNorm,
    resonance: toUnit(resonance),
  };
}
