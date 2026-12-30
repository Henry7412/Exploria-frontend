"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MAX_CHUNK_LENGTH = 220;

function sanitizeTextForSpeech(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*_`~#]+/g, "")
    .replace(/^\s*[-•–—]\s+/gm, "")
    .replace(/\n{2,}/g, ". ")
    .replace(/\n/g, ", ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function splitIntoSpeechChunks(text: string): string[] {
  if (text.length <= MAX_CHUNK_LENGTH) return [text];

  const sentences = text.match(/[^.!?]+[.!?]*/g) ?? [text];
  const chunks: string[] = [];
  let current = "";

  for (const rawSentence of sentences) {
    const sentence = rawSentence.trim();
    if (!sentence) continue;

    if ((current + " " + sentence).trim().length <= MAX_CHUNK_LENGTH) {
      current = (current + " " + sentence).trim();
      continue;
    }

    if (current) {
      chunks.push(current);
      current = "";
    }

    if (sentence.length <= MAX_CHUNK_LENGTH) {
      current = sentence;
    } else {
      const words = sentence.split(/\s+/);
      let piece = "";
      for (const word of words) {
        if ((piece + " " + word).trim().length > MAX_CHUNK_LENGTH) {
          if (piece) chunks.push(piece);
          piece = word;
        } else {
          piece = (piece + " " + word).trim();
        }
      }
      if (piece) current = piece;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

function pickBestSpanishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  const spanishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("es"));
  if (!spanishVoices.length) return null;

  const scoreVoice = (voice: SpeechSynthesisVoice): number => {
    const lang = voice.lang.toLowerCase();
    const name = voice.name.toLowerCase();
    let score = 0;

    if (lang === "es-pe") score += 40;
    else if (lang === "es-419" || lang === "es-mx" || lang === "es-co") score += 32;
    else if (lang === "es-us") score += 26;
    else if (lang === "es-es") score += 20;
    else score += 10;

    if (name.includes("natural") || name.includes("online") || name.includes("neural")) {
      score += 25;
    }
    if (name.includes("google")) score += 18;
    if (name.includes("microsoft")) score += 12;
    if (voice.localService) score += 2;

    return score;
  };

  return [...spanishVoices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] ?? null;
}

export function useSpeechSynthesis() {
  const [supported] = useState<boolean>(
    () => typeof window !== "undefined" && "speechSynthesis" in window
  );
  const [speaking, setSpeaking] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);

  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const sessionIdRef = useRef(0);

  useEffect(() => {
    if (!supported) return;

    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };

    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      sessionIdRef.current += 1;
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const stop = useCallback(() => {
    sessionIdRef.current += 1;
    if (supported) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
    setSpeakingMessageId(null);
  }, [supported]);

  const speak = useCallback(
    (text: string, messageId?: string | null, onComplete?: () => void) => {
      const cleaned = sanitizeTextForSpeech(text);
      if (!supported || !cleaned) {
        onComplete?.();
        return;
      }

      sessionIdRef.current += 1;
      const currentSession = sessionIdRef.current;

      window.speechSynthesis.cancel();

      const chunks = splitIntoSpeechChunks(cleaned);
      const voices = voicesRef.current.length
        ? voicesRef.current
        : window.speechSynthesis.getVoices();
      const preferredVoice = pickBestSpanishVoice(voices);

      setSpeaking(true);
      setSpeakingMessageId(messageId ?? null);

      const speakChunk = (index: number) => {
        if (sessionIdRef.current !== currentSession) return;

        if (index >= chunks.length) {
          setSpeaking(false);
          setSpeakingMessageId(null);
          onComplete?.();
          return;
        }

        const utterance = new SpeechSynthesisUtterance(chunks[index]);
        utterance.lang = preferredVoice?.lang || "es-PE";
        if (preferredVoice) utterance.voice = preferredVoice;
        utterance.rate = 1.03;
        utterance.pitch = 1.0;

        utterance.onend = () => {
          if (sessionIdRef.current !== currentSession) return;
          speakChunk(index + 1);
        };

        utterance.onerror = () => {
          if (sessionIdRef.current !== currentSession) return;
          setSpeaking(false);
          setSpeakingMessageId(null);
          onComplete?.();
        };

        window.speechSynthesis.speak(utterance);
      };

      speakChunk(0);
    },
    [supported]
  );

  return {
    supported,
    speaking,
    speakingMessageId,
    speak,
    stop,
  };
}
