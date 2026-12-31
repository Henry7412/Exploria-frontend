"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Clock,
  Loader2,
  LogIn,
  MessageSquare,
  Plus,
  Trash2,
} from "lucide-react";
import type { ChatHistoryItem } from "@/features/chatbot/types/chat.types";
import { useI18n } from "@/shared/i18n";

type ChatHistoryDrawerProps = {
  open: boolean;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  items: ChatHistoryItem[];
  activeChatId: string | null;
  deletingChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onNewChat: () => void;
  onDeleteChat: (chatId: string) => void;
  onSignIn: () => void;
  onClose: () => void;
};

function formatRelativeDate(
  iso: string,
  bcp47: string,
  todayLabel: string,
  yesterdayLabel: string
): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diffDays = Math.round((startOfToday - startOfTarget) / (24 * 60 * 60 * 1000));

  const timeStr = new Intl.DateTimeFormat(bcp47, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

  if (diffDays === 0) return `${todayLabel} · ${timeStr}`;
  if (diffDays === 1) return `${yesterdayLabel} · ${timeStr}`;

  return new Intl.DateTimeFormat(bcp47, {
    day: "numeric",
    month: "short",
  }).format(date);
}

export default function ChatHistoryDrawer({
  open,
  isAuthenticated,
  loading,
  error,
  items,
  activeChatId,
  deletingChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onSignIn,
  onClose,
}: ChatHistoryDrawerProps) {
  const { messages, bcp47, format } = useI18n();
  const t = messages.chatbot.history;
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleClose = () => {
    setConfirmDeleteId(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="absolute inset-0 z-40 flex flex-col bg-white"
        >
          <div className="flex items-center justify-between gap-2 border-b border-neutral-200/80 px-4 py-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={handleClose}
                aria-label={t.backAria}
                title={t.backAria}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg hover:bg-black/5 transition cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4 text-[#151415]" />
              </button>
              <div className="min-w-0">
                <p className="text-[13.5px] font-bold text-[#151415] leading-tight truncate">
                  {t.title}
                </p>
                <p className="text-[11px] text-neutral-500 leading-tight truncate">
                  {t.subtitle}
                </p>
              </div>
            </div>

            {isAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  setConfirmDeleteId(null);
                  onNewChat();
                }}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-[#FE6E3C] px-3 text-[11.5px] font-semibold text-white shadow-[0_4px_12px_rgba(254,110,60,0.3)] transition hover:opacity-95 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.newConversation}</span>
              </button>
            )}
          </div>

          <div className="chat-scrollbar flex-1 overflow-y-auto px-4 py-4">
            {!isAuthenticated ? (
              <div className="flex h-full flex-col items-center justify-center text-center px-4">
                <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FE6E3C]/10 text-[#FE6E3C]">
                  <MessageSquare className="h-6 w-6" />
                </div>
                <p className="text-[15px] font-bold text-[#151415]">{t.guestTitle}</p>
                <p className="mt-1.5 max-w-[280px] text-[12.5px] text-neutral-500 leading-relaxed">
                  {t.guestSubtitle}
                </p>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-[#FE6E3C] px-5 text-[13px] font-semibold text-white shadow-[0_8px_20px_rgba(254,110,60,0.3)] transition hover:opacity-95 cursor-pointer"
                >
                  <LogIn className="h-4 w-4" />
                  <span>{t.signInBtn}</span>
                </button>
              </div>
            ) : loading ? (
              <div className="flex h-full flex-col items-center justify-center gap-2.5 text-neutral-500">
                <Loader2 className="h-5 w-5 animate-spin text-[#FE6E3C]" />
                <p className="text-[12.5px] font-medium">{t.loading}</p>
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[12.5px] text-red-700">
                {error}
              </div>
            ) : items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center px-4">
                <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-500">
                  <MessageSquare className="h-6 w-6" />
                </div>
                <p className="text-[14.5px] font-bold text-[#151415]">{t.emptyTitle}</p>
                <p className="mt-1.5 max-w-[270px] text-[12.5px] text-neutral-500 leading-relaxed">
                  {t.emptySubtitle}
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="mt-5 h-9 rounded-full bg-[#151415] px-5 text-[12.5px] font-semibold text-white transition hover:bg-[#FE6E3C] cursor-pointer"
                >
                  {t.startChatting}
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {items.map((item) => {
                  const isActive = item._id === activeChatId;
                  const isConfirming = confirmDeleteId === item._id;
                  const isDeleting = deletingChatId === item._id;
                  const displayTitle = item.title.trim() || t.untitled;
                  const dateLabel = formatRelativeDate(
                    item.lastActivityAt || item.createdAt,
                    bcp47,
                    t.today,
                    t.yesterday
                  );

                  return (
                    <div
                      key={item._id}
                      className={`group rounded-2xl border transition ${
                        isActive
                          ? "border-[#FE6E3C]/60 bg-[#FE6E3C]/[0.04] shadow-[0_6px_20px_rgba(254,110,60,0.08)]"
                          : "border-neutral-200/90 bg-white hover:border-neutral-300 hover:bg-neutral-50/70"
                      }`}
                    >
                      <div className="flex items-start gap-2.5 p-3">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            onSelectChat(item._id);
                          }}
                          className="min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <p className="text-[13px] font-bold text-[#151415] truncate">
                              {displayTitle}
                            </p>
                            {isActive && (
                              <span className="shrink-0 rounded-full bg-[#FE6E3C]/15 px-2 py-0.5 text-[10px] font-bold text-[#FE6E3C]">
                                {t.currentBadge}
                              </span>
                            )}
                          </div>

                          {item.lastMessagePreview && (
                            <p className="mt-1 text-[12px] text-neutral-600 line-clamp-2 leading-relaxed">
                              {item.lastMessagePreview}
                            </p>
                          )}

                          <div className="mt-2 flex items-center gap-2.5 text-[11px] text-neutral-400">
                            {dateLabel && (
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3 shrink-0" />
                                <span>{dateLabel}</span>
                              </span>
                            )}
                            <span>·</span>
                            <span>{format(t.messagesCount, { count: item.messageCount })}</span>
                          </div>
                        </button>

                        <div className="shrink-0 pt-0.5">
                          {isConfirming ? (
                            <div className="flex items-center gap-1 rounded-xl border border-red-200 bg-red-50/90 px-2 py-1">
                              <span className="text-[11px] font-semibold text-red-700 mr-0.5">
                                {t.confirmDelete}
                              </span>
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => {
                                  setConfirmDeleteId(null);
                                  onDeleteChat(item._id);
                                }}
                                className="rounded-lg bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                              >
                                {isDeleting ? "..." : t.confirmYes}
                              </button>
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-lg px-1.5 py-0.5 text-[11px] font-medium text-neutral-600 hover:bg-black/5 cursor-pointer"
                              >
                                {t.confirmNo}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              aria-label={t.deleteAria}
                              title={t.deleteTitle}
                              disabled={isDeleting}
                              onClick={() => setConfirmDeleteId(item._id)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-neutral-400 opacity-75 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100 cursor-pointer"
                            >
                              {isDeleting ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
