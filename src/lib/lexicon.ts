import { EMOTIONS, EMPTY_VECTOR, type EmotionKey, type EmotionVector } from "./types";
import { clamp } from "./emotions";

const LEXICON: Record<EmotionKey, string[]> = {
  joy: [
    "рад", "радост", "счаст", "улыб", "восторг", "весел", "праздн", "люблю", "класс", "отлично",
    "joy", "happy", "glad", "delight", "smile", "love", "great", "wonderful", "excited",
  ],
  trust: [
    "довер", "спокой", "надеж", "безопас", "открыт", "верю", "поддерж", "рядом", "уверен",
    "trust", "calm", "safe", "reliable", "open", "believe", "support", "secure",
  ],
  fear: [
    "страх", "страш", "боюсь", "тревог", "тревож", "опасн", "паник", "жутко", "испуг", "волнуюсь",
    "fear", "afraid", "anxious", "panic", "scared", "worry", "threat", "nervous",
  ],
  surprise: [
    "удив", "неожидан", "внезап", "шок", "вау", "ого", "порази",
    "surprise", "amazed", "shock", "unexpected", "wow", "astonished",
  ],
  sadness: [
    "печал", "груст", "тоск", "одинок", "плачу", "горе", "утрат", "жаль", "пусто",
    "sad", "grief", "lonely", "cry", "loss", "empty", "melancholy", "sorrow",
  ],
  anger: [
    "гнев", "зл", "ярост", "бесит", "раздраж", "ненавиж", "возмущ", "злюсь",
    "anger", "angry", "rage", "furious", "hate", "irritated", "mad",
  ],
  anticipation: [
    "жду", "ожида", "скоро", "план", "надеюсь", "готовлюсь", "впереди", "интересн", "хочу",
    "wait", "expect", "soon", "plan", "hope", "ready", "curious", "looking forward",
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

function wordHits(words: string[], token: string): number {
  const stem = token.trim();
  if (!stem) return 0;
  let hits = 0;
  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const matched = stem.includes(" ")
      ? words.slice(i, i + stem.split(" ").length).join(" ") === stem
      : word === stem || word.startsWith(stem);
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
    for (const token of LEXICON[emotion]) {
      hits += wordHits(words, token);
    }
    scores[emotion] = clamp(14 + hits * 18);
  }

  const peak = Math.max(...EMOTIONS.map((key) => scores[key]));
  if (peak <= 16) {
    return { ...EMPTY_VECTOR };
  }
  return scores;
}
