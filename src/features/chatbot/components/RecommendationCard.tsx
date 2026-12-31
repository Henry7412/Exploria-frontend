"use client";

import { safeExternalUrl } from "@/features/chatbot/lib/chat.mappers";
import type { Recommendation } from "@/features/chatbot/types/chat.types";
import { useI18n } from "@/shared/i18n";

type RecommendationCardProps = {
  recommendation: Recommendation;
};

export default function RecommendationCard({ recommendation }: RecommendationCardProps) {
  const { messages } = useI18n();
  const safeHref = recommendation.link ? safeExternalUrl(recommendation.link) : null;

  return (
    <div
      style={{
        border: "1px solid rgba(0,0,0,0.12)",
        borderRadius: 16,
        padding: "10px 12px",
        background: "#fff",
        boxShadow: "0 6px 14px rgba(0,0,0,0.06)",
        maxWidth: "84%",
      }}
    >
      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>{recommendation.name}</div>
      <div style={{ fontSize: 12, opacity: 0.8, lineHeight: 1.6 }}>
        {recommendation.description}
      </div>

      {Array.isArray(recommendation.relevantData) && recommendation.relevantData.length > 0 && (
        <ul style={{ marginTop: 8, paddingLeft: 16, fontSize: 12, opacity: 0.85 }}>
          {recommendation.relevantData.slice(0, 4).map((detail, i) => (
            <li key={i}>{detail}</li>
          ))}
        </ul>
      )}

      {safeHref && (
        <a
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: "inline-block", marginTop: 8, fontSize: 12 }}
        >
          {messages.chatbot.viewMore}
        </a>
      )}
    </div>
  );
}
