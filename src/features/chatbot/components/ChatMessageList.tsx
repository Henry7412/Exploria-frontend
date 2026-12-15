"use client";

import { useEffect, useRef } from "react";
import type { UiChatMessage } from "@/features/chatbot/types/chat.types";
import ChatMessageBubble from "./ChatMessageBubble";
import { ChatHistorySkeleton, ChatReplySkeleton } from "./ChatSkeleton";

type ChatMessageListProps = {
  messages: UiChatMessage[];
  initializing: boolean;
  loading: boolean;
  open: boolean;
  onSelectAction: (action: string) => void;
};

export default function ChatMessageList({
  messages,
  initializing,
  loading,
  open,
  onSelectAction,
}: ChatMessageListProps) {
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => {
      bodyRef.current?.scrollTo({
        top: bodyRef.current.scrollHeight,
        behavior: "smooth",
      });
    });
  }, [messages, loading, open]);

  return (
    <div
      ref={bodyRef}
      style={{
        flex: 1,
        padding: "28px 24px",
        overflowY: "auto",
        backgroundColor: "#FFFFFF",
      }}
    >
      {initializing ? (
        <ChatHistorySkeleton />
      ) : (
        <>
          <div>
            {messages.map((message) => (
              <ChatMessageBubble
                key={message.id}
                message={message}
                onSelectAction={onSelectAction}
              />
            ))}
          </div>

          {loading && <ChatReplySkeleton />}
        </>
      )}
    </div>
  );
}
