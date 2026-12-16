"use client";

import { ACTION_LABELS } from "@/features/chatbot/constants/chat.actions";
import { splitParagraphs } from "@/features/chatbot/lib/chat.mappers";
import type { UiChatMessage } from "@/features/chatbot/types/chat.types";
import RecommendationCard from "./RecommendationCard";

type ChatMessageBubbleProps = {
  message: UiChatMessage;
  onSelectAction: (action: string) => void;
};

export default function ChatMessageBubble({ message, onSelectAction }: ChatMessageBubbleProps) {
  const isUser = message.role === "user";
  const isSystem = message.role === "system";
  const isModel = message.role === "model";

  const parts = splitParagraphs(message.text);
  const actionsToRender = message.actions ?? [];

  if (isUser) {
    const hasText = Boolean(message.text.trim());
    return (
      <div style={{ marginBottom: 26 }}>
        <div style={{ display: "flex", justifyContent: "flex-end", flexDirection: "column" }}>
          {hasText && (
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <div
                style={{
                  maxWidth: "62%",
                  padding: "10px 16px",
                  borderRadius: 999,
                  background: "#ECEDEF",
                  color: "#111",
                  fontSize: 13,
                  lineHeight: 1.6,
                  boxShadow: "0 8px 20px rgba(0,0,0,0.06)",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}
              >
                {message.text}
              </div>
            </div>
          )}

          {message.imageUrl && (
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
                  src={message.imageUrl}
                  alt="Imagen enviada"
                  style={{ width: "100%", height: "auto", display: "block" }}
                />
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
            {parts.map((p, idx) => (
              <p key={idx} style={{ marginBottom: idx === parts.length - 1 ? 0 : 12 }}>
                {p}
              </p>
            ))}
          </div>
        </div>

        {isModel &&
          Array.isArray(message.recommendations) &&
          message.recommendations.length > 0 && (
            <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
              {message.recommendations.slice(0, 6).map((rec, idx) => (
                <RecommendationCard key={`${message.id}_rec_${idx}`} recommendation={rec} />
              ))}
            </div>
          )}

        {isModel && actionsToRender.length > 0 && (
          <div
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
                {ACTION_LABELS[action] ?? action}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
