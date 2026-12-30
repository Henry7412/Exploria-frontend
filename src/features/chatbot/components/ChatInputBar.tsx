"use client";

import { useEffect, useRef, type RefObject } from "react";
import {
  ArrowUp,
  ImagePlus,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useCredits } from "@/features/credits";
import { MAX_PENDING_IMAGES, type VoicePhase } from "@/features/chatbot/hooks/useChatbot";
import type { PendingChatImage } from "@/features/chatbot/types/chat.types";

const MAX_MESSAGE_LENGTH = 1000;
const MAX_TEXTAREA_HEIGHT = 128;
const BAR_WEIGHTS = [0.55, 0.9, 1.0, 0.85, 0.5];

type ChatInputBarProps = {
  value: string;
  canSend: boolean;
  loading?: boolean;
  recording?: boolean;
  audioLevel?: number;
  speechDetected?: boolean;
  voiceModeActive?: boolean;
  voicePhase?: VoicePhase;
  voiceAutoSpeak?: boolean;
  speechSupported?: boolean;
  pendingImages?: PendingChatImage[];
  inputRef?: RefObject<HTMLTextAreaElement | null>;
  onChange: (value: string) => void;
  onSend: () => void;
  onPickImage?: () => void;
  onToggleMic?: () => void;
  onSendVoiceNow?: () => void;
  onInterruptAndSpeak?: () => void;
  onToggleAutoSpeak?: () => void;
  onCancelRecording?: () => void;
  onRemoveImage?: (id: string) => void;
};

export default function ChatInputBar({
  value,
  canSend,
  loading = false,
  recording = false,
  audioLevel = 0,
  speechDetected = false,
  voiceModeActive = false,
  voicePhase = "idle",
  voiceAutoSpeak = true,
  speechSupported = true,
  pendingImages = [],
  inputRef,
  onChange,
  onSend,
  onPickImage,
  onToggleMic,
  onSendVoiceNow,
  onInterruptAndSpeak,
  onToggleAutoSpeak,
  onCancelRecording,
  onRemoveImage,
}: ChatInputBarProps) {
  const { costs, plan } = useCredits();
  const localRef = useRef<HTMLTextAreaElement | null>(null);
  const textareaRef = inputRef ?? localRef;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > MAX_TEXTAREA_HEIGHT ? "auto" : "hidden";
  }, [value, textareaRef]);

  const showCounter = value.length >= 800;
  const imageCount = pendingImages.length;
  const hasText = Boolean(value.trim());
  const estimatedCredits =
    imageCount > 0 ? imageCount * costs.IMAGE_ONLY + (hasText ? costs.CHAT_SIMPLE : 0) : 0;

  const voiceStatusLabel =
    voicePhase === "listening"
      ? speechDetected
        ? "Te escucho... haz una pausa para enviar"
        : "Escuchando... habla con naturalidad"
      : voicePhase === "transcribing"
        ? "Transcribiendo tu voz..."
        : voicePhase === "thinking"
          ? "ExplorIA está pensando..."
          : voicePhase === "speaking"
            ? "ExplorIA está hablando..."
            : "Modo voz activo";

  return (
    <div style={{ padding: "10px 16px 16px", backgroundColor: "#FFFFFF" }}>
      {voiceModeActive && (
        <div className="mb-2.5 flex items-center justify-between gap-2 rounded-2xl border border-[#FE6E3C]/25 bg-[#FE6E3C]/[0.06] px-3 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            {voicePhase === "listening" ? (
              <div
                aria-hidden="true"
                className="flex h-6 items-center gap-[3px] shrink-0 px-0.5"
              >
                {BAR_WEIGHTS.map((weight, idx) => {
                  const pct = Math.max(22, Math.min(100, Math.round((0.18 + audioLevel * weight) * 100)));
                  return (
                    <span
                      key={idx}
                      style={{ height: `${pct}%` }}
                      className="w-[3px] rounded-full bg-[#FE6E3C] transition-[height] duration-75"
                    />
                  );
                })}
              </div>
            ) : voicePhase === "speaking" ? (
              <Volume2 className="h-4 w-4 shrink-0 text-[#FE6E3C] animate-pulse" />
            ) : (
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#FE6E3C] animate-pulse" />
            )}

            <span className="text-[12px] font-medium text-[#151415] truncate">
              {voiceStatusLabel}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {voicePhase === "listening" && recording && (
              <button
                type="button"
                onClick={onSendVoiceNow}
                title="Enviar audio ahora"
                className="inline-flex items-center gap-1 rounded-full bg-[#FE6E3C] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#e85d2d] cursor-pointer"
              >
                <Send className="h-3 w-3" />
                <span>Enviar</span>
              </button>
            )}

            {voicePhase === "speaking" && (
              <button
                type="button"
                onClick={onInterruptAndSpeak}
                title="Interrumpir y hablar ahora"
                className="inline-flex items-center gap-1 rounded-full bg-[#151415] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-neutral-800 cursor-pointer"
              >
                <Mic className="h-3 w-3" />
                <span>Hablar</span>
              </button>
            )}

            {speechSupported && (
              <button
                type="button"
                onClick={onToggleAutoSpeak}
                aria-label={voiceAutoSpeak ? "Silenciar respuestas habladas" : "Activar respuestas habladas"}
                title={voiceAutoSpeak ? "Silenciar voz del asistente" : "Activar voz del asistente"}
                className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-600 transition hover:bg-black/5 hover:text-[#151415] cursor-pointer"
              >
                {voiceAutoSpeak ? (
                  <Volume2 className="h-3.5 w-3.5" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-neutral-400" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onCancelRecording}
              title="Salir del modo voz"
              className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-neutral-600 transition hover:bg-black/5 hover:text-[#151415] cursor-pointer"
            >
              Finalizar
            </button>
          </div>
        </div>
      )}

      {imageCount > 0 && (
        <div className="mb-2.5 rounded-2xl border border-neutral-200 bg-neutral-50/90 px-3 pt-1.5 pb-2.5">
          <div className="chat-scrollbar flex items-center gap-2.5 overflow-x-auto pt-2.5 pr-2 pb-1">
            {pendingImages.map((img) => (
              <div
                key={img.id}
                className="relative h-14 w-14 shrink-0 rounded-xl border border-black/10 bg-white overflow-visible"
              >
                <div className="h-full w-full overflow-hidden rounded-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.previewUrl}
                    alt={img.file.name}
                    title={img.file.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <button
                  type="button"
                  aria-label={`Quitar ${img.file.name}`}
                  title="Quitar imagen"
                  disabled={loading}
                  onClick={() => onRemoveImage?.(img.id)}
                  className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#151415] text-white shadow-sm transition hover:bg-[#FE6E3C] disabled:opacity-50 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[11px] text-neutral-500">
            <span>
              {imageCount}/{MAX_PENDING_IMAGES} {imageCount === 1 ? "imagen" : "imágenes"} ·{" "}
              <strong className="font-semibold text-neutral-700">
                {estimatedCredits} {estimatedCredits === 1 ? "crédito" : "créditos"}
              </strong>
            </span>
            <span>Enter para enviar</span>
          </div>
        </div>
      )}

      <div
        style={{
          minHeight: 48,
          borderRadius: 24,
          backgroundColor: "#F3F4F6",
          padding: "6px 8px",
          display: "flex",
          alignItems: "flex-end",
          gap: 6,
        }}
      >
        <button
          type="button"
          aria-label="Adjuntar fotos"
          title={
            plan.canUseImages
              ? "Adjuntar fotos (hasta 5)"
              : "Análisis de imágenes disponible en Plan Mensual"
          }
          onClick={onPickImage}
          disabled={loading || voiceModeActive}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed ${
            plan.canUseImages
              ? "text-neutral-600 hover:bg-black/5 hover:text-[#151415]"
              : "text-neutral-400 hover:bg-black/5 hover:text-neutral-600"
          }`}
        >
          <ImagePlus className="h-[18px] w-[18px]" />
        </button>

        <textarea
          ref={textareaRef}
          rows={1}
          maxLength={MAX_MESSAGE_LENGTH}
          className="chat-scrollbar"
          placeholder={
            voiceModeActive
              ? "Modo voz activo · habla o pulsa Finalizar..."
              : imageCount > 0
                ? "Añade un mensaje opcional o presiona Enter..."
                : plan.canUseImages
                  ? "Escribe un mensaje o pega/arrastra fotos..."
                  : "Escribe tu consulta sobre Lima..."
          }
          value={value}
          disabled={voiceModeActive}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (canSend) onSend();
            }
          }}
          style={{
            flex: 1,
            border: "none",
            outline: "none",
            background: "transparent",
            fontSize: 13,
            lineHeight: "20px",
            padding: "8px 2px",
            color: "#111",
            resize: "none",
            maxHeight: MAX_TEXTAREA_HEIGHT,
            overflowY: "hidden",
            fontFamily: "inherit",
          }}
        />

        <button
          type="button"
          aria-label={voiceModeActive ? "Finalizar modo voz" : "Iniciar modo voz conversacional"}
          title={
            voiceModeActive
              ? "Finalizar modo voz"
              : plan.canUseVoice
                ? "Modo voz conversacional"
                : "Modo de voz disponible desde el Plan Semanal"
          }
          onClick={onToggleMic}
          disabled={loading && !voiceModeActive}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed ${
            voiceModeActive
              ? "bg-[#FE6E3C] text-white shadow-[0_4px_14px_rgba(254,110,60,0.45)] hover:bg-[#e85d2d]"
              : plan.canUseVoice
                ? "text-neutral-600 hover:bg-black/5 hover:text-[#151415]"
                : "text-neutral-400 hover:bg-black/5 hover:text-neutral-600"
          }`}
        >
          {voiceModeActive ? (
            <MicOff className="h-[17px] w-[17px]" />
          ) : (
            <Mic className="h-[18px] w-[18px]" />
          )}
        </button>

        <button
          type="button"
          aria-label="Enviar mensaje"
          onClick={onSend}
          disabled={!canSend || voiceModeActive}
          style={{
            width: 36,
            height: 36,
            flexShrink: 0,
            borderRadius: 999,
            border: "none",
            backgroundColor: "#FFFFFF",
            boxShadow: "0 6px 18px rgba(0,0,0,0.16)",
            cursor: canSend && !voiceModeActive ? "pointer" : "not-allowed",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: canSend && !voiceModeActive ? 1 : 0.6,
          }}
        >
          <ArrowUp className="h-4 w-4 text-black" />
        </button>
      </div>

      {showCounter && (
        <div className="mt-1 pr-2 text-right text-[11px] text-neutral-400">
          {value.length}/{MAX_MESSAGE_LENGTH}
        </div>
      )}
    </div>
  );
}
