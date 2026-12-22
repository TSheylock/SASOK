import { EMOTIONS, EMPTY_VECTOR, type EmotionKey, type EmotionVector } from "./types";
import { clamp } from "./emotions";

type LexiconEntry = { token: string; mode: "exact" | "stem" };

const LEXICON: Record<EmotionKey, LexiconEntry[]> = {
  joy: [
    { token: "рад", mode: "stem" },
    { token: "радост", mode: "stem" },
    { token: "счаст", mode: "stem" },
    { token: "улыб", mode: "stem" },
    { token: "восторг", mode: "stem" },
    { token: "весел", mode: "stem" },
    { token: "праздн", mode: "stem" },
    { token: "люблю", mode: "exact" },
    { token: "класс", mode: "exact" },
    { token: "отлично", mode: "exact" },
    { token: "joy", mode: "exact" },
    { token: "happy", mode: "stem" },
    { token: "glad", mode: "exact" },
    { token: "delight", mode: "stem" },
    { token: "smile", mode: "stem" },
    { token: "love", mode: "exact" },
    { token: "great", mode: "exact" },
    { token: "wonderful", mode: "exact" },
    { token: "excited", mode: "exact" },
  ],
  trust: [
    { token: "довер", mode: "stem" },
    { token: "спокой", mode: "stem" },
    { token: "надеж", mode: "stem" },
    { token: "безопас", mode: "stem" },
    { token: "открыт", mode: "stem" },
    { token: "верю", mode: "exact" },
    { token: "поддерж", mode: "stem" },
    { token: "рядом", mode: "exact" },
    { token: "уверен", mode: "stem" },
    { token: "trust", mode: "stem" },
    { token: "calm", mode: "exact" },
    { token: "safe", mode: "exact" },
    { token: "reliable", mode: "exact" },
    { token: "open", mode: "exact" },
    { token: "believe", mode: "stem" },
    { token: "support", mode: "stem" },
    { token: "secure", mode: "exact" },
  ],
  fear: [
    { token: "страх", mode: "stem" },
    { token: "страш", mode: "stem" },
    { token: "боюсь", mode: "exact" },
    { token: "тревог", mode: "stem" },
    { token: "тревож", mode: "stem" },
    { token: "опасн", mode: "stem" },
    { token: "паник", mode: "stem" },
    { token: "жутко", mode: "exact" },
    { token: "испуг", mode: "stem" },
    { token: "волнуюсь", mode: "exact" },
    { token: "fear", mode: "stem" },
    { token: "afraid", mode: "exact" },
    { token: "anxious", mode: "exact" },
    { token: "panic", mode: "stem" },
    { token: "scared", mode: "exact" },
    { token: "worry", mode: "stem" },
    { token: "threat", mode: "stem" },
    { token: "nervous", mode: "exact" },
  ],
  surprise: [
    { token: "удив", mode: "stem" },
    { token: "неожидан", mode: "stem" },
    { token: "внезап", mode: "stem" },
    { token: "шок", mode: "exact" },
    { token: "вау", mode: "exact" },
    { token: "ого", mode: "exact" },
    { token: "порази", mode: "stem" },
    { token: "surprise", mode: "stem" },
    { token: "amazed", mode: "exact" },
    { token: "shock", mode: "stem" },
    { token: "unexpected", mode: "exact" },
    { token: "wow", mode: "exact" },
    { token: "astonished", mode: "exact" },
  ],
  sadness: [
    { token: "печал", mode: "stem" },
    { token: "груст", mode: "stem" },
    { token: "тоск", mode: "stem" },
    { token: "одинок", mode: "stem" },
    { token: "плачу", mode: "exact" },
    { token: "горе", mode: "exact" },
    { token: "утрат", mode: "stem" },
    { token: "жаль", mode: "exact" },
    { token: "пусто", mode: "stem" },
    { token: "sad", mode: "exact" },
    { token: "grief", mode: "exact" },
    { token: "lonely", mode: "exact" },
    { token: "cry", mode: "exact" },
    { token: "loss", mode: "exact" },
    { token: "empty", mode: "exact" },
    { token: "melancholy", mode: "exact" },
    { token: "sorrow", mode: "exact" },
  ],
  anger: [
    { token: "гнев", mode: "stem" },
    { token: "злюсь", mode: "exact" },
    { token: "ярост", mode: "stem" },
    { token: "бесит", mode: "exact" },
    { token: "раздраж", mode: "stem" },
    { token: "ненавиж", mode: "stem" },
    { token: "возмущ", mode: "stem" },
    { token: "anger", mode: "stem" },
    { token: "angry", mode: "exact" },
    { token: "rage", mode: "exact" },
    { token: "furious", mode: "exact" },
    { token: "hate", mode: "exact" },
    { token: "irritated", mode: "exact" },
    { token: "mad", mode: "exact" },
  ],
  anticipation: [
    { token: "жду", mode: "exact" },
    { token: "ожида", mode: "stem" },
    { token: "скоро", mode: "exact" },
    { token: "план", mode: "stem" },
    { token: "надеюсь", mode: "exact" },
    { token: "готовлюсь", mode: "exact" },
    { token: "впереди", mode: "exact" },
    { token: "интересн", mode: "stem" },
    { token: "хочу", mode: "exact" },
    { token: "wait", mode: "stem" },
    { token: "expect", mode: "stem" },
    { token: "soon", mode: "exact" },
    { token: "plan", mode: "exact" },
    { token: "hope", mode: "exact" },
    { token: "ready", mode: "exact" },
    { token: "curious", mode: "exact" },
    { token: "looking forward", mode: "exact" },
  ],
};

const NEGATORS = new Set(["не", "нет", "без", "not", "no", "never", "don't", "dont"]);

function wordsOf(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s']/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function matches(word: string, entry: LexiconEntry): boolean {
  if (entry.mode === "exact") return word === entry.token;
  return word === entry.token || word.startsWith(entry.token);
}

function wordHits(words: string[], entry: LexiconEntry): number {
  const parts = entry.token.split(" ");
  let hits = 0;
  for (let i = 0; i < words.length; i += 1) {
    const matched =
      parts.length > 1
        ? words.slice(i, i + parts.length).join(" ") === entry.token
        : matches(words[i], entry);
    if (!matched) continue;
    const negated = i > 0 && NEGATORS.has(words[i - 1]);
    hits += negated ? -0.6 : 1;
  }
  return hits;
}

export function analyzeText(text: string): EmotionVector {
  const words = wordsOf(text);
  if (!text.trim()) return { ...EMPTY_VECTOR };

  const scores = { ...EMPTY_VECTOR };
  for (const emotion of EMOTIONS) {
    let hits = 0;
    for (const entry of LEXICON[emotion]) {
      hits += wordHits(words, entry);
    }
    scores[emotion] = clamp(14 + hits * 18);
  }

  const peak = Math.max(...EMOTIONS.map((key) => scores[key]));
  if (peak <= 16) {
    return { ...EMPTY_VECTOR };
  }
  return scores;
}
