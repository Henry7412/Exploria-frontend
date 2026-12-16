"use client";

import type { RefObject } from "react";
import { ArrowUp, X } from "lucide-react";
import type { PendingChatImage } from "@/features/chatbot/types/chat.types";

type ChatInputBarProps = {
  value: string;
  canSend: boolean;
  loading?: boolean;
  pendingImage?: PendingChatImage | null;
  inputRef?: RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
  onSend: () => void;
  onRemoveImage?: () => void;
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ChatInputBar({
  value,
  canSend,
  loading = false,
  pendingImage,
  inputRef,
  onChange,
  onSend,
  onRemoveImage,
}: ChatInputBarProps) {
  return (
    <div style={{ padding: "10px 16px 16px", backgroundColor: "#FFFFFF" }}>
      {pendingImage && (
        <div className="mb-2 flex items-center justify-between gap-2 rounded-2xl border border-neutral-200 bg-neutral-50 px-2.5 py-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-black/10 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={pendingImage.previewUrl}
                alt="Vista previa de imagen adjunta"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-medium text-neutral-800">
                {pendingImage.file.name}
              </p>
              <p className="text-[11px] text-neutral-500">
                {formatBytes(pendingImage.file.size)} · Presiona Enter o enviar
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Quitar imagen adjunta"
            title="Quitar imagen"
            disabled={loading}
            onClick={onRemoveImage}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-neutral-500 transition hover:bg-black/10 hover:text-neutral-800 disabled:opacity-50 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div
        style={{
          height: 48,
          borderRadius: 999,
          backgroundColor: "#F3F4F6",
          padding: "0 14px",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <input
          ref={inputRef}
          type="text"
          placeholder={
            pendingImage
              ? "Añade un mensaje opcional o presiona Enter..."
              : "Escribe un mensaje..."
          }
          value={value}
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
            color: "#111",
          }}
        />

        <button
          type="button"
          aria-label="Enviar mensaje"
          onClick={onSend}
          disabled={!canSend}
          style={{
            width: 36,
            height: 36,
            borderRadius: 999,
            border: "none",
            backgroundColor: "#FFFFFF",
            boxShadow: "0 6px 18px rgba(0,0,0,0.16)",
            cursor: canSend ? "pointer" : "not-allowed",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: canSend ? 1 : 0.6,
          }}
        >
          <ArrowUp className="h-4 w-4 text-black" />
        </button>
      </div>
    </div>
  );
}
