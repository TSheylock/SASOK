import type { Lang } from "./types";

const STRINGS = {
  ru: {
    brand: "SASOK",
    brandAccent: "EthicsChain",
    tagline: "СИСТЕМА АДАПТИВНОГО СЕНСОРНОГО ОТКЛИКА",
    navHome: "Дашборд",
    navDocs: "Документация",
    navPayroll: "Payroll",
    navGdpr: "GDPR",
    navAbout: "О проекте",
    navKarabakh: "Карабах",
    live: "LIVE",
    paused: "PAUSED",
    snaps: "snaps",
    online: "ETHICSCHAIN: ONLINE",
    copy: "Копировать адрес",
    copied: "Скопировано",
    topology: "Квантовая Топология",
    manifold: "ψ-MANIFOLD",
    vector: "Вектор",
    entropy: "Энтропия",
    coherence: "Когерентность",
    projection: "Топология T² → ℝ² (ψ-проекция)",
    levels: "Уровни эмоций",
    mirror: "Система Зеркала",
    timeline: "Временная линия эмоций",
    passport: "qEmotional SBT Passport",
    synced: "SYNCED",
    chain: "EthicsChain",
    blocks: "блок",
    privacy: "FHE PRIVACY LAYER",
    memory: "Когнитивная память",
    captureTitle: "Добровольный снимок",
    captureHint:
      "Опишите состояние своими словами или выставьте уровни эмоций. Кадры и голос обрабатываются в памяти и не сохраняются.",
    placeholder: "Например: сегодня спокойно и радостно, жду встречу…",
    analyze: "Анализировать",
    snapshot: "Записать Proof-of-Emotion",
    sliders: "Ручные уровни",
    camera: "Камера: присутствие",
    mic: "Микрофон: энергия голоса",
    consentNeeded: "Сначала подтвердите согласие на анализ.",
    localOnly: "Локальный прототип · данные остаются в этом браузере",
    mining: "Запись блока…",
    emptyTimeline: "Снимков ещё нет. Запишите первый Proof-of-Emotion.",
    pattern: "ПАТТЕРН",
    bits: "бит",
    demoCrypto: "Прототип: ECDSA P-256 + SHA-256. TFHE/Zama — целевая архитектура.",
    footer: "SASOK v1.0 • ETHICSCHAIN • PROOF OF EMOTION • ψ-TOPOLOGY • EVORIN LLC",
    lang: "EN",
  },
  en: {
    brand: "SASOK",
    brandAccent: "EthicsChain",
    tagline: "ADAPTIVE SENSORY RESPONSE SYSTEM",
    navHome: "Dashboard",
    navDocs: "Docs",
    navPayroll: "Payroll",
    navGdpr: "GDPR",
    navAbout: "About",
    navKarabakh: "Karabakh",
    live: "LIVE",
    paused: "PAUSED",
    snaps: "snaps",
    online: "ETHICSCHAIN: ONLINE",
    copy: "Copy address",
    copied: "Copied",
    topology: "Quantum Topology",
    manifold: "ψ-MANIFOLD",
    vector: "Vector",
    entropy: "Entropy",
    coherence: "Coherence",
    projection: "Topology T² → ℝ² (ψ-projection)",
    levels: "Emotion levels",
    mirror: "Mirror System",
    timeline: "Emotion timeline",
    passport: "qEmotional SBT Passport",
    synced: "SYNCED",
    chain: "EthicsChain",
    blocks: "blocks",
    privacy: "FHE PRIVACY LAYER",
    memory: "Cognitive memory",
    captureTitle: "Voluntary snapshot",
    captureHint:
      "Describe your state in words or set emotion levels. Frames and audio are processed in memory and are not stored.",
    placeholder: "For example: calm and glad today, looking forward to a meeting…",
    analyze: "Analyze",
    snapshot: "Record Proof-of-Emotion",
    sliders: "Manual levels",
    camera: "Camera: presence",
    mic: "Microphone: voice energy",
    consentNeeded: "Confirm analysis consent first.",
    localOnly: "Local prototype · data stays in this browser",
    mining: "Writing block…",
    emptyTimeline: "No snapshots yet. Record the first Proof-of-Emotion.",
    pattern: "PATTERN",
    bits: "bit",
    demoCrypto: "Prototype: ECDSA P-256 + SHA-256. TFHE/Zama is the target architecture.",
    footer: "SASOK v1.0 • ETHICSCHAIN • PROOF OF EMOTION • ψ-TOPOLOGY • EVORIN LLC",
    lang: "RU",
  },
} as const;

export type Strings = (typeof STRINGS)[Lang];

export function t(lang: Lang): Strings {
  return STRINGS[lang];
}

export function ruPlural(count: number, one: string, few: string, many: string): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export function snapsLabel(lang: Lang, count: number): string {
  if (lang === "en") return `${count} ${count === 1 ? "snap" : "snaps"}`;
  return `${count} ${ruPlural(count, "снимок", "снимка", "снимков")}`;
}

export function blocksLabel(lang: Lang, count: number): string {
  if (lang === "en") return `${count} ${count === 1 ? "block" : "blocks"}`;
  return `${count} ${ruPlural(count, "блок", "блока", "блоков")}`;
}
