import { describe, expect, it } from "vitest";
import { analyzeText } from "./lexicon";
import { dominantEmotion } from "./emotions";
import { computeResonance } from "./resonance";
import { EMPTY_VECTOR } from "./types";

describe("analyzeText", () => {
  it("detects joy in Russian and English", () => {
    expect(dominantEmotion(analyzeText("Сегодня я очень рад и счастлив"))).toBe("joy");
    expect(dominantEmotion(analyzeText("I am happy and grateful"))).toBe("joy");
  });

  it("detects fear", () => {
    expect(dominantEmotion(analyzeText("Мне страшно и тревожно"))).toBe("fear");
  });

  it("does not treat unrelated prefixes as emotion words", () => {
    expect(dominantEmotion(analyzeText("I made a plan"))).not.toBe("anger");
    expect(analyzeText("hopeless").anticipation).toBe(12);
    expect(dominantEmotion(analyzeText("I am mad"))).toBe("anger");
  });
});

describe("computeResonance", () => {
  it("follows the published RS formula bounds", () => {
    const emotions = { ...EMPTY_VECTOR, joy: 96, trust: 40 };
    const result = computeResonance({ emotions, presenceScore: 0.8 });
    const expected =
      (0.35 * result.coherence + 0.35 * result.intensity + 0.2 * result.authenticity) *
      (1 - 0.1 * result.entropyNorm);
    expect(result.resonance).toBeCloseTo(expected, 8);
    expect(result.resonance).toBeGreaterThan(0);
    expect(result.resonance).toBeLessThanOrEqual(1);
  });
});
