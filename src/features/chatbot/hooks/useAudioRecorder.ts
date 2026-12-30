"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type AudioRecordResult = {
  blob: Blob;
  hadSpeech: boolean;
};

export type StartRecordingOptions = {
  autoStopOnSilence?: boolean;
  silenceMs?: number;
  maxDurationMs?: number;
  onAutoStop?: (result: AudioRecordResult) => void;
};

const SPEECH_RMS_THRESHOLD = 0.022;
const SILENCE_RMS_THRESHOLD = 0.015;
const MIN_SPEECH_MS = 220;
const DEFAULT_SILENCE_MS = 1500;
const DEFAULT_MAX_DURATION_MS = 45_000;

export function useAudioRecorder() {
  const [recording, setRecording] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [speechDetected, setSpeechDetected] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const maxTimerRef = useRef<number | null>(null);

  const speechDetectedRef = useRef(false);
  const cancelledRef = useRef(false);
  const stoppingRef = useRef(false);
  const onAutoStopRef = useRef<((result: AudioRecordResult) => void) | null>(null);
  const manualResolveRef = useRef<((result: AudioRecordResult | null) => void) | null>(null);

  const cleanupAudioResources = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (maxTimerRef.current !== null) {
      window.clearTimeout(maxTimerRef.current);
      maxTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    mediaRecorderRef.current = null;
    setAudioLevel(0);
    setSpeechDetected(false);
    setRecording(false);
  }, []);

  const triggerStop = useCallback(() => {
    const mr = mediaRecorderRef.current;
    if (!mr || stoppingRef.current) return;
    stoppingRef.current = true;
    if (mr.state !== "inactive") {
      try {
        mr.stop();
      } catch {
        cleanupAudioResources();
      }
    }
  }, [cleanupAudioResources]);

  const start = useCallback(
    async (options?: StartRecordingOptions) => {
      if (mediaRecorderRef.current) return;

      cancelledRef.current = false;
      stoppingRef.current = false;
      speechDetectedRef.current = false;
      onAutoStopRef.current = options?.onAutoStop ?? null;
      manualResolveRef.current = null;

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : MediaRecorder.isTypeSupported("audio/ogg;codecs=opus")
            ? "audio/ogg;codecs=opus"
            : "";

      const mr = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = mr;
      chunksRef.current = [];

      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        const wasCancelled = cancelledRef.current;
        const hadSpeech = speechDetectedRef.current;
        const blob = new Blob(chunksRef.current, {
          type: mr.mimeType || "audio/webm",
        });
        chunksRef.current = [];

        const manualResolve = manualResolveRef.current;
        const autoStopCb = onAutoStopRef.current;
        manualResolveRef.current = null;
        onAutoStopRef.current = null;

        cleanupAudioResources();

        if (wasCancelled) {
          manualResolve?.(null);
          return;
        }

        const result: AudioRecordResult = { blob, hadSpeech };
        if (manualResolve) {
          manualResolve(result);
        } else if (autoStopCb) {
          autoStopCb(result);
        }
      };

      mr.start(200);
      setRecording(true);
      setSpeechDetected(false);

      // Web Audio API analyser para nivel de voz en vivo y detección de silencio (VAD)
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

      if (AudioContextCtor) {
        try {
          const ctx = new AudioContextCtor();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 1024;
          analyser.smoothingTimeConstant = 0.25;
          source.connect(analyser);

          const data = new Float32Array(analyser.fftSize);
          const autoStopOnSilence = Boolean(options?.autoStopOnSilence);
          const silenceMs = options?.silenceMs ?? DEFAULT_SILENCE_MS;

          let accumulatedSpeechMs = 0;
          let silenceStartedAt: number | null = null;
          let lastFrameAt = performance.now();
          let lastUiUpdateAt = 0;

          const tick = (now: number) => {
            if (!mediaRecorderRef.current || stoppingRef.current || cancelledRef.current) {
              return;
            }

            const dt = Math.min(100, Math.max(0, now - lastFrameAt));
            lastFrameAt = now;

            analyser.getFloatTimeDomainData(data);
            let sumSquares = 0;
            for (let i = 0; i < data.length; i += 1) {
              sumSquares += data[i] * data[i];
            }
            const rms = Math.sqrt(sumSquares / data.length);
            const normalizedLevel = Math.min(1, rms * 9.5);

            if (now - lastUiUpdateAt >= 65) {
              lastUiUpdateAt = now;
              setAudioLevel(normalizedLevel);
            }

            if (rms >= SPEECH_RMS_THRESHOLD) {
              accumulatedSpeechMs += dt;
              silenceStartedAt = null;
              if (!speechDetectedRef.current && accumulatedSpeechMs >= MIN_SPEECH_MS) {
                speechDetectedRef.current = true;
                setSpeechDetected(true);
              }
            } else if (speechDetectedRef.current && rms < SILENCE_RMS_THRESHOLD) {
              if (silenceStartedAt === null) {
                silenceStartedAt = now;
              } else if (autoStopOnSilence && now - silenceStartedAt >= silenceMs) {
                triggerStop();
                return;
              }
            }

            rafRef.current = window.requestAnimationFrame(tick);
          };

          rafRef.current = window.requestAnimationFrame(tick);
        } catch {
          // Si AudioContext falla, el usuario aún puede enviar manualmente
        }
      }

      const maxDurationMs = options?.maxDurationMs ?? DEFAULT_MAX_DURATION_MS;
      maxTimerRef.current = window.setTimeout(() => {
        triggerStop();
      }, maxDurationMs);
    },
    [cleanupAudioResources, triggerStop]
  );

  const stop = useCallback(async (): Promise<AudioRecordResult | null> => {
    const mr = mediaRecorderRef.current;
    if (!mr) return null;

    return new Promise((resolve) => {
      manualResolveRef.current = resolve;
      triggerStop();
    });
  }, [triggerStop]);

  const cancel = useCallback(() => {
    cancelledRef.current = true;
    onAutoStopRef.current = null;
    const mr = mediaRecorderRef.current;
    if (mr && mr.state !== "inactive") {
      try {
        mr.stop();
        return;
      } catch {
        // continúa a limpieza directa
      }
    }
    cleanupAudioResources();
  }, [cleanupAudioResources]);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      cleanupAudioResources();
    };
  }, [cleanupAudioResources]);

  return {
    recording,
    audioLevel,
    speechDetected,
    start,
    stop,
    cancel,
  };
}
