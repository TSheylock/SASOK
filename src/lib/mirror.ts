import { EMOTION_LABELS } from "./emotions";
import type { EmotionKey, Lang, MirrorMode } from "./types";

export const MIRROR_MODES: MirrorMode[] = ["empathic", "analytical", "provocative", "protective"];

export const MIRROR_META: Record<
  MirrorMode,
  { ru: string; en: string; descRu: string; descEn: string }
> = {
  empathic: {
    ru: "Эмпатический",
    en: "Empathic",
    descRu: "Поддержка и валидация эмоций",
    descEn: "Support and validation of emotion",
  },
  analytical: {
    ru: "Аналитический",
    en: "Analytical",
    descRu: "Логический разбор эмоциональных паттернов",
    descEn: "Logical reading of emotional patterns",
  },
  provocative: {
    ru: "Провокационный",
    en: "Provocative",
    descRu: "Вызов для когнитивного роста",
    descEn: "A prompt for cognitive growth",
  },
  protective: {
    ru: "Защитный",
    en: "Protective",
    descRu: "Стабилизация и безопасность",
    descEn: "Stabilization and safety",
  },
};

const EMPATHIC_RU: Record<EmotionKey, (n: number) => string> = {
  joy: (n) => `Ваша радость ощущается на ${n}%. Это прекрасное состояние — позвольте себе его прожить полностью.`,
  trust: (n) => `Уровень доверия ${n}%. Вы в состоянии открытости — это ценный ресурс для глубоких связей.`,
  fear: (n) => `Я вижу страх на ${n}%. Это нормальная реакция. Ваша нервная система защищает вас.`,
  surprise: (n) => `Удивление ${n}% — ваш мозг активно обрабатывает новую информацию.`,
  sadness: (n) => `Печаль на ${n}%. Позвольте себе это чувство — оно помогает переоценить приоритеты.`,
  anger: (n) => `Гнев ${n}%. За ним часто стоит важная потребность. Что именно вызывает это чувство?`,
  anticipation: (n) => `Ожидание ${n}%. Вы готовы к переменам — это признак внутренней силы.`,
};

const EMPATHIC_EN: Record<EmotionKey, (n: number) => string> = {
  joy: (n) => `Joy is present at ${n}%. Let the state complete itself without rushing it.`,
  trust: (n) => `Trust is at ${n}%. Openness is a resource for deeper connection.`,
  fear: (n) => `Fear is at ${n}%. This is a protective response, not a verdict.`,
  surprise: (n) => `Surprise is at ${n}%. Your attention is integrating new information.`,
  sadness: (n) => `Sadness is at ${n}%. The feeling can help reorder what matters.`,
  anger: (n) => `Anger is at ${n}%. A need often sits underneath it. What is asking to be heard?`,
  anticipation: (n) => `Anticipation is at ${n}%. Readiness for change is a form of strength.`,
};

export function mirrorMessage(
  mode: MirrorMode,
  emotion: EmotionKey,
  intensity: number,
  lang: Lang,
): string {
  const n = intensity.toFixed(0);
  const label = EMOTION_LABELS[emotion][lang];
  if (mode === "empathic") {
    return lang === "ru" ? EMPATHIC_RU[emotion](Number(n)) : EMPATHIC_EN[emotion](Number(n));
  }
  if (mode === "analytical") {
    const high = intensity > 60;
    if (lang === "ru") {
      return `[АНАЛИТИКА] Доминантная эмоция: ${label} (${intensity.toFixed(1)}%). Паттерн указывает на активацию ${high ? "симпатической" : "парасимпатической"} нервной системы. Рекомендация: ${intensity > 70 ? "снизить нагрузку и вернуть дыхание" : "поддерживать текущий баланс"}.`;
    }
    return `[ANALYSIS] Dominant emotion: ${label} (${intensity.toFixed(1)}%). Pattern suggests ${high ? "sympathetic" : "parasympathetic"} activation. Recommendation: ${intensity > 70 ? "reduce load and restore breathing" : "keep the current balance"}.`;
  }
  if (mode === "provocative") {
    return lang === "ru"
      ? `Интересно — ${label} на ${n}%. Но это поверхностный слой. Что скрывается за этой эмоцией?`
      : `Interesting — ${label} at ${n}%. That is the surface layer. What sits underneath it?`;
  }
  if (intensity > 75) {
    return lang === "ru"
      ? `⚠ Высокий уровень: ${label} (${n}%). Протокол стабилизации: дыхание 4-7-8. Вдох 4 сек → задержка 7 сек → выдох 8 сек.`
      : `⚠ High ${label} (${n}%). Stabilization protocol: 4-7-8 breathing. Inhale 4s → hold 7s → exhale 8s.`;
  }
  return lang === "ru"
    ? `✅ Эмоциональный фон стабилен. ${label} в пределах наблюдения (${n}%).`
    : `✅ Emotional field is stable. ${label} is within monitoring range (${n}%).`;
}
