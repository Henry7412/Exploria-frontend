"use client";

import Image from "next/image";
import { ImagePlus, Mic, Plus, SlidersHorizontal, X } from "lucide-react";

type ChatHeaderProps = {
  loading: boolean;
  recording: boolean;
  hasChatId: boolean;
  onNewChat: () => void;
  onPickImage: () => void;
  onToggleMic: () => void;
  onOpenPrefs: () => void;
  onClose: () => void;
};

export default function ChatHeader({
  loading,
  recording,
  hasChatId,
  onNewChat,
  onPickImage,
  onToggleMic,
  onOpenPrefs,
  onClose,
}: ChatHeaderProps) {
  return (
    <div className="bg-white border-b border-neutral-200/80 px-4 py-3 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="relative h-9 w-9 rounded-full bg-[#FE6E3C]/10 flex items-center justify-center shrink-0">
          <Image
            src="/assets/LogoChat/logoChat.png"
            alt="ExplorIA"
            width={34}
            height={34}
            className="object-contain"
          />
          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-bold text-[#151415] leading-tight truncate">ExplorIA</p>
          <p className="text-[11px] text-neutral-500 leading-tight truncate">
            {recording ? "Grabando audio..." : loading ? "Pensando..." : "Asistente turístico IA"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          aria-label="Nuevo chat"
          title="Nuevo chat"
          onClick={onNewChat}
          disabled={loading}
          className="h-8 w-8 rounded-lg hover:bg-black/5 flex items-center justify-center transition disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          <Plus className="h-4 w-4 text-black/70" />
        </button>

        <button
          type="button"
          aria-label="Adjuntar imagen"
          title="Adjuntar imagen"
          onClick={onPickImage}
          disabled={loading}
          className="h-8 w-8 rounded-lg hover:bg-black/5 flex items-center justify-center transition disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          <ImagePlus className="h-4 w-4 text-black/70" />
        </button>

        <button
          type="button"
          aria-label="Micrófono"
          title={recording ? "Enviar audio" : "Grabar audio"}
          onClick={onToggleMic}
          disabled={loading}
          className={`h-8 w-8 rounded-lg flex items-center justify-center transition disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed ${
            recording ? "bg-red-50 text-red-500 animate-pulse" : "hover:bg-black/5 text-black/70"
          }`}
        >
          <Mic className="h-4 w-4" />
        </button>

        <button
          type="button"
          aria-label="Preferencias"
          title="Preferencias"
          onClick={onOpenPrefs}
          disabled={loading || !hasChatId}
          className="h-8 w-8 rounded-lg hover:bg-black/5 flex items-center justify-center transition disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          <SlidersHorizontal className="h-4 w-4 text-black/70" />
        </button>

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar chatbot"
          title="Cerrar"
          className="h-8 w-8 rounded-lg hover:bg-black/5 flex items-center justify-center transition cursor-pointer ml-0.5"
        >
          <X className="h-4 w-4 text-black/70" />
        </button>
      </div>
    </div>
  );
}
