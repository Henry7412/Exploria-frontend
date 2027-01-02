"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import type { UiChatMessage } from "@/features/chatbot/types/chat.types";
import { useI18n } from "@/shared/i18n";
import ChatMessageBubble from "./ChatMessageBubble";
import { ChatHistorySkeleton, ChatTypingIndicator } from "./ChatSkeleton";

type ChatMessageListProps = {
  messages: UiChatMessage[];
  initializing: boolean;
  loading: boolean;
  loadingStatus?: string | null;
  speechSupported?: boolean;
  speakingMessageId?: string | null;
  open: boolean;
  onToggleSpeak?: (messageId: string, text: string) => void;
  onSelectAction: (action: string) => void;
  onTypingComplete?: (messageId: string) => void;
};

export default function ChatMessageList({
  messages,
  initializing,
  loading,
  loadingStatus,
  speechSupported = false,
  speakingMessageId = null,
  open,
  onToggleSpeak,
  onSelectAction,
  onTypingComplete,
}: ChatMessageListProps) {
  const { messages: i18n } = useI18n();
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const isNearBottomRef = useRef(true);
  const [showScrollDown, setShowScrollDown] = useState(false);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    bodyRef.current?.scrollTo({
      top: bodyRef.current.scrollHeight,
      behavior,
    });
  }, []);

  const handleScroll = useCallback(() => {
    const el = bodyRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    isNearBottomRef.current = distanceFromBottom <= 120;
    setShowScrollDown(distanceFromBottom > 120);
  }, []);

  const handleTypingProgress = useCallback(() => {
    if (!isNearBottomRef.current) return;
    bodyRef.current?.scrollTo({
      top: bodyRef.current.scrollHeight,
      behavior: "auto",
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => {
      scrollToBottom("smooth");
    });
  }, [messages.length, loading, open, scrollToBottom]);

  return (
    <div className="relative flex-1 min-h-0 flex flex-col bg-white">
      <div
        ref={bodyRef}
        onScroll={handleScroll}
        className="chat-scrollbar flex-1 overflow-y-auto bg-white"
        style={{
          padding: "28px 20px 28px 24px",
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
                  speechSupported={speechSupported}
                  isSpeaking={speakingMessageId === message.id}
                  onToggleSpeak={onToggleSpeak}
                  onSelectAction={onSelectAction}
                  onTypingProgress={handleTypingProgress}
                  onTypingComplete={onTypingComplete}
                />
              ))}
            </div>

            {loading && <ChatTypingIndicator status={loadingStatus} />}
          </>
        )}
      </div>

      <AnimatePresence>
        {showScrollDown && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.9 }}
            transition={{ duration: 0.16 }}
            onClick={() => scrollToBottom("smooth")}
            aria-label={i18n.chatbot.bubble.scrollBottom}
            title={i18n.chatbot.bubble.scrollBottom}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 h-8 w-8 rounded-full bg-white border border-black/10 shadow-[0_6px_18px_rgba(0,0,0,0.14)] flex items-center justify-center text-[#151415] hover:border-[#FE6E3C]/50 hover:text-[#FE6E3C] transition cursor-pointer"
          >
            <ArrowDown className="h-4 w-4" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
