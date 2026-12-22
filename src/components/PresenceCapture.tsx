import { useEffect, useRef, useState } from "react";
import { useSasok } from "../state/store";

async function openChannel(kind: "camera" | "microphone"): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("media unavailable");
  }
  return navigator.mediaDevices.getUserMedia({
    video: kind === "camera",
    audio: kind === "microphone",
  });
}

export function PresenceCapture() {
  const { consent, lang, setConsent, setPresenceScore, setVoiceEnergy } = useSasok();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const statusKindRef = useRef<"idle" | "active" | "error">("idle");
  const [status, setStatus] = useState("");
  const [previewReady, setPreviewReady] = useState(false);

  useEffect(() => {
    let raf = 0;
    let audioTimer = 0;
    let audioCtx: AudioContext | null = null;
    let cancelled = false;

    async function start() {
      stop();
      if (!consent.analysis || (!consent.camera && !consent.microphone)) {
        setPreviewReady(false);
        statusKindRef.current = "idle";
        setStatus("");
        return;
      }
      setPreviewReady(false);
      setStatus(lang === "ru" ? "Запрашиваю доступ к устройству…" : "Requesting device access…");

      const opened = new MediaStream();
      const failed: Array<"camera" | "microphone"> = [];

      if (consent.camera) {
        try {
          const cameraStream = await openChannel("camera");
          if (cancelled) {
            cameraStream.getTracks().forEach((track) => track.stop());
            return;
          }
          cameraStream.getTracks().forEach((track) => opened.addTrack(track));
        } catch {
          failed.push("camera");
        }
      }

      if (consent.microphone) {
        try {
          const micStream = await openChannel("microphone");
          if (cancelled) {
            micStream.getTracks().forEach((track) => track.stop());
            opened.getTracks().forEach((track) => track.stop());
            return;
          }
          micStream.getTracks().forEach((track) => opened.addTrack(track));
        } catch {
          failed.push("microphone");
        }
      }

      if (cancelled) {
        opened.getTracks().forEach((track) => track.stop());
        return;
      }

      if (failed.length > 0) {
        setConsent({
          camera: failed.includes("camera") ? false : consent.camera,
          microphone: failed.includes("microphone") ? false : consent.microphone,
        });
        const failedRu = failed.map((item, index) => {
          const label = item === "camera" ? "Камера" : "Микрофон";
          return index === 0 ? label : label.toLowerCase();
        });
        const failedEn = failed.map((item) => (item === "camera" ? "Camera" : "Microphone"));
        const unavailableRu =
          failed.length > 1 ? "недоступны" : failed[0] === "microphone" ? "недоступен" : "недоступна";
        statusKindRef.current = "error";
        setStatus(
          lang === "ru"
            ? `${failedRu.join(" и ")} ${unavailableRu}. Можно продолжить текстом и ручными уровнями.`
            : `${failedEn.join(" and ")} unavailable. You can continue with text and manual levels.`,
        );
      }

      if (opened.getTracks().length === 0) {
        opened.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = opened;
      if (failed.length === 0) {
        statusKindRef.current = "active";
        setStatus(
          lang === "ru"
            ? "Канал присутствия активен. Кадры и звук обрабатываются только в памяти и не сохраняются."
            : "Presence channel active. Frames and audio are processed in memory only and are not stored.",
        );
      }

      if (videoRef.current && consent.camera && opened.getVideoTracks().length > 0) {
        videoRef.current.srcObject = opened;
        await videoRef.current.play();
        if (cancelled) return;
        setPreviewReady(true);
      }

      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 48;
      const ctx = canvas.getContext("2d");
      let prev: Uint8ClampedArray | null = null;

      if (opened.getAudioTracks().length > 0) {
        audioCtx = new AudioContext();
        const source = audioCtx.createMediaStreamSource(opened);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        audioTimer = window.setInterval(() => {
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((acc, value) => acc + value, 0) / data.length / 255;
          setVoiceEnergy(avg);
        }, 200);
      }

      const tickVideo = () => {
        if (videoRef.current && ctx && opened.getVideoTracks().length > 0) {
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
      if (cancelled) return;
      setPresenceScore(0.55);
      setPreviewReady(false);
      statusKindRef.current = "error";
      setStatus(
        lang === "ru"
          ? "Канал присутствия недоступен. Можно продолжить текстом и ручными уровнями."
          : "Presence channel unavailable. You can continue with text and manual levels.",
      );
    });

    return () => {
      cancelled = true;
      stop();
    };
  }, [
    consent.analysis,
    consent.camera,
    consent.microphone,
    lang,
    setConsent,
    setPresenceScore,
    setVoiceEnergy,
  ]);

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
