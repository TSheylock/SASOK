import { useEffect, useRef, useState } from "react";
import { useSasok } from "../state/store";

export function PresenceCapture() {
  const { consent, lang, setConsent, setPresenceScore, setVoiceEnergy } = useSasok();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState("");
  const [previewReady, setPreviewReady] = useState(false);

  useEffect(() => {
    let raf = 0;
    let audioTimer = 0;
    let audioCtx: AudioContext | null = null;
    let cancelled = false;

    async function start() {
      stop();
      if (!consent.camera && !consent.microphone) {
        setPreviewReady(false);
        return;
      }
      setPreviewReady(false);
      setStatus(lang === "ru" ? "Запрашиваю доступ к устройству…" : "Requesting device access…");
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("media unavailable");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: consent.camera,
        audio: consent.microphone,
      });
      if (cancelled) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      setStatus(
        lang === "ru"
          ? "Канал присутствия активен. Кадры и звук не сохраняются."
          : "Presence channel active. Frames and audio are not stored.",
      );
      if (videoRef.current && consent.camera) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setPreviewReady(true);
      }
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 48;
      const ctx = canvas.getContext("2d");
      let prev: Uint8ClampedArray | null = null;

      if (consent.microphone) {
        audioCtx = new AudioContext();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tickAudio = () => {
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((acc, value) => acc + value, 0) / data.length / 255;
          setVoiceEnergy(avg);
        };
        audioTimer = window.setInterval(tickAudio, 200);
      }

      const tickVideo = () => {
        if (consent.camera && videoRef.current && ctx) {
          ctx.drawImage(videoRef.current, 0, 0, 64, 48);
          const frame = ctx.getImageData(0, 0, 64, 48).data;
          if (prev) {
            let diff = 0;
            for (let i = 0; i < frame.length; i += 16) {
              diff += Math.abs(frame[i] - prev[i]);
            }
            setPresenceScore(Math.min(1, diff / 1800));
          }
          prev = new Uint8ClampedArray(frame);
        }
        raf = requestAnimationFrame(tickVideo);
      };
      tickVideo();
    }

    function stop() {
      cancelAnimationFrame(raf);
      if (audioTimer) window.clearInterval(audioTimer);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (audioCtx) void audioCtx.close();
    }

    void start().catch(() => {
      setPresenceScore(0.4);
      setPreviewReady(false);
      const failedRu = [
        consent.camera ? "Камера" : null,
        consent.microphone ? "Микрофон" : null,
      ].filter(Boolean);
      const failedEn = [
        consent.camera ? "Camera" : null,
        consent.microphone ? "Microphone" : null,
      ].filter(Boolean);
      const unavailableRu =
        consent.camera && consent.microphone
          ? "недоступны"
          : consent.microphone
            ? "недоступен"
            : "недоступна";
      setStatus(
        lang === "ru"
          ? `${failedRu.join(" и ")} ${unavailableRu}. Можно продолжить текстом и ручными уровнями.`
          : `${failedEn.join(" and ")} unavailable. You can continue with text and manual levels.`,
      );
      setConsent({ camera: false, microphone: false });
    });

    return () => {
      cancelled = true;
      stop();
    };
  }, [consent.camera, consent.microphone, lang, setConsent, setPresenceScore, setVoiceEnergy]);

  if (!consent.camera && !consent.microphone && !status) return null;
  return (
    <div>
      {consent.camera && (
        <video
          ref={videoRef}
          className="video-preview"
          muted
          playsInline
          style={{ display: previewReady ? "block" : "none" }}
        />
      )}
      {status && <p className="tiny">{status}</p>}
    </div>
  );
}
