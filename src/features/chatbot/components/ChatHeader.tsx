"use client";

import Image from "next/image";
import { History, Plus, SlidersHorizontal, X, Zap } from "lucide-react";
import { useCredits } from "@/features/credits";
import type { VoicePhase } from "@/features/chatbot/hooks/useChatbot";
import { getLocalizedPlanName, useI18n } from "@/shared/i18n";

type ChatHeaderProps = {
  loading: boolean;
  loadingStatus?: string | null;
  recording: boolean;
  voicePhase?: VoicePhase;
  hasChatId: boolean;
  onNewChat: () => void;
  onOpenHistory: () => void;
  onOpenPrefs: () => void;
  onClose: () => void;
};

export default function ChatHeader({
  loading,
  loadingStatus,
  recording,
  voicePhase = "idle",
  hasChatId,
  onNewChat,
  onOpenHistory,
  onOpenPrefs,
  onClose,
}: ChatHeaderProps) {
  const { availableCredits, pendingCredits, costs, plan, lastDelta } = useCredits();
  const { messages, format } = useI18n();
  const t = messages.chatbot.header;
  const localizedPlan = getLocalizedPlanName(plan.planName, messages, plan.planLabel);

  const creditTone =
    availableCredits === 0
      ? "bg-red-50 text-red-600 border-red-200"
      : availableCredits !== null && availableCredits <= 5
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-neutral-100 text-[#151415] border-neutral-200";

  const creditIconTone =
    availableCredits === 0
      ? "text-red-500"
      : availableCredits !== null && availableCredits <= 5
        ? "text-amber-600"
        : "text-amber-500";

  const creditTooltip =
    format(t.tooltipPlan, { plan: localizedPlan }) +
    "\n" +
    format(t.tooltipCredits, { available: availableCredits ?? 0 }) +
    (pendingCredits > 0 ? format(t.tooltipPending, { pending: pendingCredits }) : "") +
    "\n" +
    format(t.tooltipRates, {
      text: costs.CHAT_SIMPLE,
      image: costs.IMAGE_ONLY,
      textImage: costs.IMAGE_WITH_TEXT,
      audio: costs.AUDIO,
      rec: costs.PERSONALIZED_RECOMMENDATIONS,
    });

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
          <div className="flex items-center gap-1.5">
            <p className="text-[13px] font-bold text-[#151415] leading-tight truncate">ExplorIA</p>
            {availableCredits !== null && (
              <span
                title={creditTooltip}
                className={`inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold leading-none ${creditTone}`}
              >
                <Zap className={`h-3 w-3 shrink-0 ${creditIconTone}`} />
                <span>{availableCredits}</span>
                {lastDelta !== null && (
                  <span className="ml-0.5 text-[10px] font-bold opacity-90">{lastDelta}</span>
                )}
              </span>
            )}
          </div>
          <p className="text-[11px] text-neutral-500 leading-tight truncate">
            {voicePhase === "listening" || recording
              ? t.statusListening
              : voicePhase === "speaking"
                ? t.statusSpeaking
                : loading
                  ? loadingStatus || t.statusTyping
                  : availableCredits !== null
                    ? format(t.statusPlanAssistant, { plan: localizedPlan })
                    : t.statusAssistant}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          aria-label={t.history}
          title={t.history}
          onClick={onOpenHistory}
          disabled={loading}
          className="h-8 w-8 rounded-lg hover:bg-black/5 flex items-center justify-center transition disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          <History className="h-4 w-4 text-black/70" />
        </button>

        <button
          type="button"
          aria-label={t.newChat}
          title={t.newChat}
          onClick={onNewChat}
          disabled={loading}
          className="h-8 w-8 rounded-lg hover:bg-black/5 flex items-center justify-center transition disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          <Plus className="h-4 w-4 text-black/70" />
        </button>

        <button
          type="button"
          aria-label={t.preferences}
          title={t.preferences}
          onClick={onOpenPrefs}
          disabled={loading || !hasChatId}
          className="h-8 w-8 rounded-lg hover:bg-black/5 flex items-center justify-center transition disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          <SlidersHorizontal className="h-4 w-4 text-black/70" />
        </button>

        <button
          type="button"
          onClick={onClose}
          aria-label={t.closeAria}
          title={t.close}
          className="h-8 w-8 rounded-lg hover:bg-black/5 flex items-center justify-center transition cursor-pointer ml-0.5"
        >
          <X className="h-4 w-4 text-black/70" />
        </button>
      </div>
    </div>
  );
}
