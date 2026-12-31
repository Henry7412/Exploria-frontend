"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Square, Volume2 } from "lucide-react";
import { splitParagraphs } from "@/features/chatbot/lib/chat.mappers";
import type { UiChatMessage } from "@/features/chatbot/types/chat.types";
import { useI18n } from "@/shared/i18n";
import RecommendationCard from "./RecommendationCard";

type ChatMessageBubbleProps = {
  message: UiChatMessage;
  speechSupported?: boolean;
  isSpeaking?: boolean;
  onToggleSpeak?: (messageId: string, text: string) => void;
  onSelectAction: (action: string) => void;
  onTypingProgress?: () => void;
  onTypingComplete?: (messageId: string) => void;
};

export default function ChatMessageBubble({
  message,
  speechSupported = false,
  isSpeaking = false,
  onToggleSpeak,
  onSelectAction,
  onTypingProgress,
  onTypingComplete,
}: ChatMessageBubbleProps) {
  const { messages, format } = useI18n();
  const t = messages.chatbot.bubble;
  const actionLabels = messages.chatbot.actions as Record<string, string>;

  const isUser = message.role === "user";
  const isSystem = message.role === "system";
  const isModel = message.role === "model";

  const shouldAnimate = isModel && Boolean(message.animateTyping) && message.text.length > 0;
  const [visibleChars, setVisibleChars] = useState<number>(() =>
    shouldAnimate ? 0 : message.text.length
  );

  const progressRef = useRef(onTypingProgress);
  const completeRef = useRef(onTypingComplete);

  useEffect(() => {
    progressRef.current = onTypingProgress;
    completeRef.current = onTypingComplete;
  }, [onTypingProgress, onTypingComplete]);

  useEffect(() => {
    if (!shouldAnimate) return;

    const fullLength = message.text.length;
    const step = Math.max(2, Math.ceil(fullLength / 135));
    let current = 0;

    const timer = window.setInterval(() => {
      current = Math.min(fullLength, current + step);
      setVisibleChars(current);
      progressRef.current?.();

      if (current >= fullLength) {
        window.clearInterval(timer);
        completeRef.current?.(message.id);
      }
    }, 16);

    return () => window.clearInterval(timer);
  }, [shouldAnimate, message.id, message.text]);

  const isTyping = shouldAnimate && visibleChars < message.text.length;
  const displayedText = isTyping ? message.text.slice(0, visibleChars) : message.text;
  const parts = splitParagraphs(displayedText);
  const actionsToRender = message.actions ?? [];

  if (isUser) {
    const hasText = Boolean(message.text.trim());
    const images =
      message.imageUrls && message.imageUrls.length > 0
        ? message.imageUrls
        : message.imageUrl
          ? [message.imageUrl]
          : [];

    return (
      <div style={{ marginBottom: 26 }}>
        <div style={{ display: "flex", justifyContent: "flex-end", flexDirection: "column" }}>
          {hasText && (
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <div
                style={{
                  maxWidth: "80%",
                  padding: "12px 16px",
                  borderRadius: 22,
                  background: "#ECEDEF",
                  color: "#111",
                  fontSize: 13,
                  lineHeight: 1.65,
                  boxShadow: "0 6px 18px rgba(0,0,0,0.05)",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}
              >
                {message.text}
              </div>
            </div>
          )}

          {images.length === 1 && (
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginTop: hasText ? 10 : 0,
              }}
            >
              <div
                style={{
                  maxWidth: "62%",
                  borderRadius: 16,
                  overflow: "hidden",
                  boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={images[0]}
                  alt={t.imageAlt}
                  style={{ width: "100%", height: "auto", display: "block" }}
                />
              </div>
            </div>
          )}

          {images.length > 1 && (
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginTop: hasText ? 10 : 0,
              }}
            >
              <div className="grid grid-cols-2 gap-1.5" style={{ maxWidth: "72%" }}>
                {images.map((url, idx) => (
                  <div
                    key={`${message.id}_img_${idx}`}
                    className="overflow-hidden rounded-xl border border-black/5 bg-neutral-100 shadow-[0_6px_16px_rgba(0,0,0,0.07)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={format(t.imageAltIndexed, { index: idx + 1 })}
                      className="h-28 w-full object-cover block"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ marginBottom: 26 }}>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "flex-start" }}>
          <div
            style={{
              maxWidth: "84%",
              padding: isSystem ? "10px 14px" : "14px 18px",
              borderRadius: isSystem ? 16 : 22,
              background: isSystem ? "rgba(0,0,0,0.05)" : "#F3F4F6",
              color: isSystem ? "rgba(0,0,0,0.6)" : "rgba(0,0,0,0.8)",
              fontStyle: isSystem ? "italic" : "normal",
              fontSize: 13,
              lineHeight: 1.8,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {parts.length > 0 ? (
              parts.map((p, idx) => (
                <p key={idx} style={{ marginBottom: idx === parts.length - 1 ? 0 : 12 }}>
                  {p}
                  {isTyping && idx === parts.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="ml-0.5 inline-block h-[14px] w-[2px] align-middle bg-[#FE6E3C] animate-pulse"
                    />
                  )}
                </p>
              ))
            ) : isTyping ? (
              <span
                aria-hidden="true"
                className="inline-block h-[14px] w-[2px] align-middle bg-[#FE6E3C] animate-pulse"
              />
            ) : null}
          </div>
        </div>

        {isModel && speechSupported && message.text.trim().length > 0 && !isTyping && (
          <div className="mt-1.5 pl-1 flex items-center">
            <button
              type="button"
              onClick={() => onToggleSpeak?.(message.id, message.text)}
              aria-label={isSpeaking ? t.stopReading : t.listenReply}
              title={isSpeaking ? t.stopReading : t.listenReply}
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                isSpeaking
                  ? "bg-[#FE6E3C]/12 text-[#FE6E3C]"
                  : "text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
              }`}
            >
              {isSpeaking ? (
                <>
                  <Square className="h-2.5 w-2.5 fill-current" />
                  <span>{t.stop}</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>{t.listen}</span>
                </>
              )}
            </button>
          </div>
        )}

        {!isTyping &&
          isModel &&
          Array.isArray(message.recommendations) &&
          message.recommendations.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              style={{ marginTop: 12, display: "grid", gap: 10 }}
            >
              {message.recommendations.slice(0, 6).map((rec, idx) => (
                <RecommendationCard key={`${message.id}_rec_${idx}`} recommendation={rec} />
              ))}
            </motion.div>
          )}

        {!isTyping && isModel && actionsToRender.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              marginTop: 14,
              paddingLeft: 6,
            }}
          >
            {actionsToRender.slice(0, 8).map((action) => (
              <button
                key={action}
                type="button"
                onClick={() => onSelectAction(action)}
                style={{
                  padding: "8px 14px",
                  borderRadius: 999,
                  background: "#fff",
                  border: "1px solid rgba(0,0,0,0.2)",
                  fontSize: 11,
                  color: "rgba(0,0,0,0.7)",
                  boxShadow: "0 6px 14px rgba(0,0,0,0.06)",
                  cursor: "pointer",
                }}
              >
                {actionLabels[action] ?? action}
              </button>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
