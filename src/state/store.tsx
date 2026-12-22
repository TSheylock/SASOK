import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createGenesis, mineBlock, verifyChain } from "../lib/chain";
import { analyzeText } from "../lib/lexicon";
import { dominantEmotion, mixVectors, normalizeVector } from "../lib/emotions";
import { computeResonance } from "../lib/resonance";
import { sha256Short } from "../lib/crypto";
import { clearSasokStorage, loadJson, saveJson } from "../lib/storage";
import { createWallet, signPayload } from "../lib/wallet";
import {
  EMPTY_VECTOR,
  type CaptureChannels,
  type ChainBlock,
  type ConsentState,
  type EmotionVector,
  type Lang,
  type MirrorMode,
  type Snapshot,
  type WalletState,
} from "../lib/types";

type SasokState = {
  ready: boolean;
  lang: Lang;
  live: boolean;
  mining: boolean;
  wallet: WalletState | null;
  chain: ChainBlock[];
  chainValid: boolean;
  snapshots: Snapshot[];
  emotions: EmotionVector;
  text: string;
  useSliders: boolean;
  consent: ConsentState;
  mirrorMode: MirrorMode;
  presenceScore: number;
  voiceEnergy: number;
  setLang: (lang: Lang) => void;
  setLive: (live: boolean) => void;
  setText: (text: string) => void;
  setUseSliders: (value: boolean) => void;
  setEmotion: (key: keyof EmotionVector, value: number) => void;
  setMirrorMode: (mode: MirrorMode) => void;
  setConsent: (patch: Partial<ConsentState>) => void;
  setPresenceScore: (value: number) => void;
  setVoiceEnergy: (value: number) => void;
  analyze: () => void;
  recordSnapshot: () => Promise<void>;
  resetAll: () => Promise<void>;
};

const SasokContext = createContext<SasokState | null>(null);

const DEFAULT_CONSENT: ConsentState = {
  analysis: false,
  camera: false,
  microphone: false,
  updatedAt: 0,
};

export function SasokProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [lang, setLangState] = useState<Lang>("ru");
  const [live, setLive] = useState(true);
  const [mining, setMining] = useState(false);
  const [wallet, setWallet] = useState<WalletState | null>(null);
  const [chain, setChain] = useState<ChainBlock[]>([]);
  const [chainValid, setChainValid] = useState(true);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [emotions, setEmotions] = useState<EmotionVector>({ ...EMPTY_VECTOR });
  const [text, setText] = useState("");
  const [useSliders, setUseSliders] = useState(false);
  const [consent, setConsentState] = useState<ConsentState>(DEFAULT_CONSENT);
  const [mirrorMode, setMirrorMode] = useState<MirrorMode>("empathic");
  const [presenceScore, setPresenceScore] = useState(0.55);
  const [voiceEnergy, setVoiceEnergy] = useState(0.4);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const storedLang = loadJson<Lang>("lang", "ru");
      const storedConsent = loadJson<ConsentState>("consent", DEFAULT_CONSENT);
      const storedSnapshots = loadJson<Snapshot[]>("snapshots", []);
      const storedChain = loadJson<ChainBlock[]>("chain", []);
      let storedWallet = loadJson<WalletState | null>("wallet", null);
      if (!storedWallet) {
        storedWallet = await createWallet();
        saveJson("wallet", storedWallet);
      }
      let nextChain = storedChain;
      if (nextChain.length === 0) {
        nextChain = [await createGenesis(storedWallet.address)];
        saveJson("chain", nextChain);
      }
      const valid = await verifyChain(nextChain);
      if (cancelled) return;
      setLangState(storedLang);
      setConsentState(storedConsent);
      setSnapshots(storedSnapshots);
      setWallet(storedWallet);
      setChain(nextChain);
      setChainValid(valid);
      if (storedSnapshots[0]) setEmotions(storedSnapshots[0].emotions);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const persistLang = useCallback((next: Lang) => {
    setLangState(next);
    saveJson("lang", next);
  }, []);

  const analyze = useCallback(() => {
    const textVector = analyzeText(text);
    setEmotions((current) => (useSliders ? mixVectors(textVector, current, 0.65) : textVector));
  }, [text, useSliders]);

  useEffect(() => {
    if (!live || !text.trim() || useSliders) return;
    const handle = window.setTimeout(() => {
      setEmotions(analyzeText(text));
    }, 280);
    return () => window.clearTimeout(handle);
  }, [live, text, useSliders]);

  const recordSnapshot = useCallback(async () => {
    if (!wallet || !consent.analysis) return;
    setMining(true);
    try {
      const textVector = analyzeText(text);
      const vector = normalizeVector(useSliders ? mixVectors(textVector, emotions, 0.65) : emotions);
      const previous = snapshots[0]?.emotions;
      const presence = consent.camera || consent.microphone
        ? Math.min(1, 0.35 + presenceScore * 0.4 + voiceEnergy * 0.25)
        : 0.58;
      const scored = computeResonance({
        emotions: vector,
        previous,
        textVector: text.trim() ? textVector : undefined,
        presenceScore: presence,
      });
      const dominant = dominantEmotion(vector);
      const timestamp = Date.now();
      const id = `ses-${timestamp.toString(36)}`;
      const vectorId = `EVec-${(await sha256Short(`${id}:${wallet.address}`, 8))}`;
      const snapshot: Snapshot = {
        id,
        timestamp,
        sourceText: text.trim(),
        emotions: vector,
        dominant,
        intensity: scored.intensity,
        coherence: scored.coherence,
        authenticity: scored.authenticity,
        entropy: scored.entropy,
        resonance: scored.resonance,
        channels: {
          text: Boolean(text.trim()),
          sliders: useSliders,
          camera: consent.camera,
          microphone: consent.microphone,
        } satisfies CaptureChannels,
        vectorId,
      };
      const signature = await signPayload(wallet, JSON.stringify(snapshot));
      const qEmotionalId = `qEID-${dominant.toUpperCase()}-${(await sha256Short(signature, 12))}-${chain.length}-${wallet.address.slice(2, 6)}`;
      const prev = chain[chain.length - 1];
      const block = await mineBlock(prev, snapshot, signature, qEmotionalId);
      const nextSnapshots = [snapshot, ...snapshots].slice(0, 48);
      const nextChain = [...chain, block];
      setSnapshots(nextSnapshots);
      setChain(nextChain);
      setEmotions(vector);
      setChainValid(await verifyChain(nextChain));
      saveJson("snapshots", nextSnapshots);
      saveJson("chain", nextChain);
    } finally {
      setMining(false);
    }
  }, [
    wallet,
    consent,
    text,
    useSliders,
    emotions,
    snapshots,
    presenceScore,
    voiceEnergy,
    chain,
  ]);

  const resetAll = useCallback(async () => {
    clearSasokStorage();
    const nextWallet = await createWallet();
    const genesis = await createGenesis(nextWallet.address);
    saveJson("wallet", nextWallet);
    saveJson("chain", [genesis]);
    saveJson("snapshots", []);
    saveJson("consent", DEFAULT_CONSENT);
    setWallet(nextWallet);
    setChain([genesis]);
    setSnapshots([]);
    setConsentState(DEFAULT_CONSENT);
    setEmotions({ ...EMPTY_VECTOR });
    setText("");
    setChainValid(true);
  }, []);

  const value = useMemo<SasokState>(
    () => ({
      ready,
      lang,
      live,
      mining,
      wallet,
      chain,
      chainValid,
      snapshots,
      emotions,
      text,
      useSliders,
      consent,
      mirrorMode,
      presenceScore,
      voiceEnergy,
      setLang: persistLang,
      setLive,
      setText,
      setUseSliders,
      setEmotion: (key, value) =>
        setEmotions((current) => ({ ...current, [key]: Math.min(100, Math.max(0, value)) })),
      setMirrorMode,
      setConsent: (patch) => {
        setConsentState((current) => {
          const next = { ...current, ...patch, updatedAt: Date.now() };
          saveJson("consent", next);
          return next;
        });
      },
      setPresenceScore,
      setVoiceEnergy,
      analyze,
      recordSnapshot,
      resetAll,
    }),
    [
      ready,
      lang,
      live,
      mining,
      wallet,
      chain,
      chainValid,
      snapshots,
      emotions,
      text,
      useSliders,
      consent,
      mirrorMode,
      presenceScore,
      voiceEnergy,
      persistLang,
      analyze,
      recordSnapshot,
      resetAll,
    ],
  );

  return <SasokContext.Provider value={value}>{children}</SasokContext.Provider>;
}

export function useSasok(): SasokState {
  const ctx = useContext(SasokContext);
  if (!ctx) throw new Error("useSasok must be used within SasokProvider");
  return ctx;
}
