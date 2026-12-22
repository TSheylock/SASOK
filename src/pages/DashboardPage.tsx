import { useMemo, useState } from "react";
import { PresenceCapture } from "../components/PresenceCapture";
import { RadarChart } from "../components/RadarChart";
import { TopologyCanvas } from "../components/TopologyCanvas";
import { shortAddress } from "../lib/crypto";
import { EMOTION_EMOJI, EMOTION_LABELS, dominantEmotion, intensityOf, shannonEntropy } from "../lib/emotions";
import { blocksLabel, t } from "../lib/i18n";
import { MIRROR_META, MIRROR_MODES, mirrorMessage } from "../lib/mirror";
import { computeResonance } from "../lib/resonance";
import { EMOTIONS } from "../lib/types";
import { useSasok } from "../state/store";

const BAR_COLOR: Record<string, string> = {
  joy: "var(--joy)",
  trust: "var(--trust)",
  fear: "var(--fear)",
  surprise: "var(--surprise)",
  sadness: "var(--sadness)",
  anger: "var(--anger)",
  anticipation: "var(--anticipation)",
};

export function DashboardPage() {
  const sasok = useSasok();
  const copy = t(sasok.lang);
  const [copied, setCopied] = useState(false);
  const [consentTried, setConsentTried] = useState(false);
  const dominant = dominantEmotion(sasok.emotions);
  const latest = sasok.snapshots[0];
  const liveScore = useMemo(
    () =>
      computeResonance({
        emotions: sasok.emotions,
        previous: sasok.snapshots[0]?.emotions,
        presenceScore: sasok.presenceScore,
      }),
    [sasok.emotions, sasok.snapshots, sasok.presenceScore],
  );
  const entropy = latest?.entropy ?? shannonEntropy(sasok.emotions);
  const coherence = Math.round((latest?.coherence ?? liveScore.coherence) * 100);
  const intensity = intensityOf(sasok.emotions);
  const address = sasok.wallet?.address ?? "0x";
  const [copyFailed, setCopyFailed] = useState(false);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setCopyFailed(false);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  }

  return (
    <div className="stack">
      <section className="panel">
        <div className="row">
          <div className="address-block">
            <div className="tiny">{copy.online}</div>
            <div className="mono">{shortAddress(address)} · ECDSA P-256</div>
            <label className="tiny" htmlFor="wallet-address">
              {sasok.lang === "ru" ? "Полный адрес" : "Full address"}
            </label>
            <input id="wallet-address" type="text" readOnly value={address} />
          </div>
          <button className="btn" type="button" onClick={() => void copyAddress()}>
            {copied ? copy.copied : copy.copy}
          </button>
        </div>
        {copyFailed && (
          <p className="warn">
            {sasok.lang === "ru"
              ? "Буфер обмена недоступен. Скопируйте полный адрес из поля выше."
              : "Clipboard is unavailable. Copy the full address from the field above."}
          </p>
        )}
      </section>

      <section className="panel">
        <h2>{copy.captureTitle}</h2>
        <p className="muted">{copy.captureHint}</p>
        <textarea
          value={sasok.text}
          onChange={(event) => sasok.setText(event.target.value)}
          placeholder={copy.placeholder}
        />
        <label className="consent-box">
          <input
            type="checkbox"
            checked={sasok.consent.analysis}
            onChange={(event) => sasok.setConsent({ analysis: event.target.checked })}
          />
          <span>
            {sasok.lang === "ru"
              ? "Согласен на локальный анализ добровольно переданного сигнала."
              : "I consent to local analysis of a voluntarily supplied signal."}
          </span>
        </label>
        <div className="actions">
          <button className="btn" type="button" onClick={() => sasok.setUseSliders(!sasok.useSliders)}>
            {copy.sliders}: {sasok.useSliders ? "ON" : "OFF"}
          </button>
          <button
            className={`btn ${sasok.consent.camera ? "primary" : ""}`}
            type="button"
            onClick={() => {
              if (!sasok.consent.analysis) {
                setConsentTried(true);
                return;
              }
              sasok.setConsent({ camera: !sasok.consent.camera });
            }}
          >
            {copy.camera}
          </button>
          <button
            className={`btn ${sasok.consent.microphone ? "primary" : ""}`}
            type="button"
            onClick={() => {
              if (!sasok.consent.analysis) {
                setConsentTried(true);
                return;
              }
              sasok.setConsent({ microphone: !sasok.consent.microphone });
            }}
          >
            {copy.mic}
          </button>
          <button
            className="btn"
            type="button"
            onClick={() => {
              if (!sasok.consent.analysis) {
                setConsentTried(true);
                return;
              }
              sasok.analyze();
            }}
          >
            {copy.analyze}
          </button>
          <button
            className="btn primary"
            type="button"
            disabled={sasok.mining}
            onClick={() => {
              if (!sasok.consent.analysis) {
                setConsentTried(true);
                return;
              }
              void sasok.recordSnapshot();
            }}
          >
            {sasok.mining ? copy.mining : copy.snapshot}
          </button>
        </div>
        {consentTried && !sasok.consent.analysis && <p className="warn">{copy.consentNeeded}</p>}
        {sasok.useSliders && (
          <div className="sliders">
            {EMOTIONS.map((key) => (
              <label className="slider-row" key={key}>
                <span>{EMOTION_LABELS[key][sasok.lang]}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(sasok.emotions[key])}
                  onChange={(event) => sasok.setEmotion(key, Number(event.target.value))}
                />
                <span className="mono">{Math.round(sasok.emotions[key])}%</span>
              </label>
            ))}
          </div>
        )}
        <PresenceCapture />
        <p className="tiny">{copy.localOnly}</p>
      </section>

      <div className="grid">
        <div className="stack">
          <section className="panel">
            <div className="row">
              <h2>{copy.topology}</h2>
              <span className="tiny">{copy.manifold}</span>
            </div>
            <TopologyCanvas emotions={sasok.emotions} />
            <div className="metrics">
              <div className="metric">
                <span className="tiny">{copy.vector}</span>
                <b className="mono">{latest?.vectorId ?? "EVec-idle"}</b>
              </div>
              <div className="metric">
                <span className="tiny">{copy.entropy}</span>
                <b>
                  {entropy.toFixed(3)} {copy.bits}
                </b>
              </div>
              <div className="metric">
                <span className="tiny">{copy.coherence}</span>
                <b>{coherence}%</b>
              </div>
            </div>
            <p className="tiny">{copy.projection}</p>
          </section>

          <section className="panel">
            <h2>{copy.levels}</h2>
            <RadarChart emotions={sasok.emotions} lang={sasok.lang} />
            <div className="emotion-list">
              {EMOTIONS.map((key) => (
                <div className="emotion-item" key={key}>
                  <span>
                    {EMOTION_EMOJI[key]} {EMOTION_LABELS[key][sasok.lang]}
                  </span>
                  <div className="bar">
                    <span style={{ width: `${sasok.emotions[key]}%`, background: BAR_COLOR[key] }} />
                  </div>
                  <span className="mono">{sasok.emotions[key].toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="row">
              <h2>{copy.mirror}</h2>
              <span className="tiny">{sasok.live ? "LIVE" : "PAUSED"}</span>
            </div>
            <div className="modes">
              {MIRROR_MODES.map((mode) => (
                <button
                  key={mode}
                  className={`mode ${sasok.mirrorMode === mode ? "on" : ""}`}
                  type="button"
                  onClick={() => sasok.setMirrorMode(mode)}
                >
                  {sasok.lang === "ru" ? MIRROR_META[mode].ru : MIRROR_META[mode].en}
                </button>
              ))}
            </div>
            <p className="muted">
              {sasok.lang === "ru" ? MIRROR_META[sasok.mirrorMode].descRu : MIRROR_META[sasok.mirrorMode].descEn}
            </p>
            <p className="mirror-copy">{mirrorMessage(sasok.mirrorMode, dominant, intensity, sasok.lang)}</p>
            <p className="tiny">
              MODE: {sasok.mirrorMode.toUpperCase()} • DOM: {dominant.toUpperCase()} • {intensity.toFixed(1)}%
            </p>
          </section>
        </div>

        <div className="stack">
          <section className="panel">
            <div className="row">
              <h2>{copy.passport}</h2>
              <span className="ok tiny">{copy.synced}</span>
            </div>
            <div className="passport-layer">
              <div className="tiny">L1 • IDENTITY</div>
              <div className="kv"><span>Owner</span><span className="mono">{shortAddress(address)}</span></div>
              <div className="kv"><span>Protocol</span><span>ECDSA P-256</span></div>
            </div>
            <div className="passport-layer">
              <div className="tiny">L2 • EMOTION CORE</div>
              <div className="kv"><span>Dominant</span><span>{dominant}</span></div>
              <div className="kv"><span>Intensity</span><span>{intensity.toFixed(0)}%</span></div>
            </div>
            <div className="passport-layer">
              <div className="tiny">L3 • ETHICSCHAIN</div>
              <div className="kv"><span>qEmotional ID</span><span className="mono">{latest ? sasok.chain.at(-1)?.qEmotionalId : "—"}</span></div>
              <div className="kv"><span>Block</span><span>#{sasok.chain.at(-1)?.index ?? 0}</span></div>
              <div className="kv"><span>Hash</span><span className="mono">{sasok.chain.at(-1)?.hash.slice(0, 14)}…</span></div>
            </div>
            <div className="passport-layer">
              <div className="tiny">L4 • ψ-TOPOLOGY</div>
              <div className="kv"><span>Entropy H(ψ)</span><span>{entropy.toFixed(3)} bit</span></div>
              <div className="kv"><span>Coherence C(ψ)</span><span>{coherence}%</span></div>
              <div className="kv"><span>Resonance</span><span>{((latest?.resonance ?? liveScore.resonance) * 100).toFixed(1)}%</span></div>
            </div>
            <div className="passport-layer">
              <div className="tiny">L5 • ARTIFACT STORAGE</div>
              <div className="kv"><span>Blocks</span><span>{Math.max(0, sasok.chain.length - 1)}</span></div>
              <div className="kv"><span>Status</span><span className={sasok.chainValid ? "ok" : "warn"}>{sasok.chainValid ? "✓ local ledger" : "tamper detected"}</span></div>
            </div>
          </section>

          <section className="panel">
            <div className="row">
              <h2>{copy.chain}</h2>
              <span className="tiny">{blocksLabel(sasok.lang, Math.max(0, sasok.chain.length - 1))}</span>
            </div>
            {sasok.chain
              .slice()
              .reverse()
              .slice(0, 6)
              .map((block) => (
                <div className="chain-item" key={block.hash}>
                  <div>
                    <div className="tiny">PROOF OF EMOTION {block.sessionId}</div>
                    <div className="mono">#{block.index} {block.hash.slice(0, 12)}…</div>
                  </div>
                  <div className="tiny">{new Date(block.timestamp).toLocaleTimeString()}</div>
                </div>
              ))}
          </section>

          <section className="panel">
            <h2>{copy.privacy}</h2>
            <div className="kv"><span>Encryption</span><span>local storage unencrypted · TFHE target</span></div>
            <div className="kv"><span>Protocol</span><span>ECDSA P-256 / SHA-256</span></div>
            <div className="kv"><span>Raw biometrics</span><span className="ok">processed in memory, not stored</span></div>
            <div className="kv"><span>Key Mgmt</span><span>browser WebCrypto</span></div>
            <p className="tiny">{copy.demoCrypto}</p>
          </section>

          <section className="panel">
            <h2>{copy.memory}</h2>
            {sasok.snapshots.length === 0 && <p className="muted">{copy.emptyTimeline}</p>}
            {sasok.snapshots.slice(0, 6).map((snap) => (
              <div className="memory-item" key={snap.id}>
                <span>
                  {EMOTION_EMOJI[snap.dominant]} {snap.dominant} {(snap.intensity * 100).toFixed(0)}%
                </span>
                <span className="tiny">{new Date(snap.timestamp).toLocaleTimeString()}</span>
              </div>
            ))}
            {sasok.snapshots[0] && (
              <p className="tiny">
                {copy.pattern}: {EMOTION_EMOJI[sasok.snapshots[0].dominant]} {sasok.snapshots[0].dominant} ×
                {sasok.snapshots.filter((item) => item.dominant === sasok.snapshots[0].dominant).length}
              </p>
            )}
          </section>
        </div>
      </div>

      <section className="panel">
        <h2>{copy.timeline}</h2>
        {sasok.snapshots.length === 0 ? (
          <p className="muted">{copy.emptyTimeline}</p>
        ) : (
          <div className="timeline">
            {sasok.snapshots.map((snap) => (
              <div className="tick" key={snap.id}>
                <div>{EMOTION_EMOJI[snap.dominant]} {EMOTION_LABELS[snap.dominant][sasok.lang]}</div>
                <div className="mono">{(snap.resonance * 100).toFixed(0)}% RS</div>
                <div className="tiny">{new Date(snap.timestamp).toLocaleTimeString()}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
