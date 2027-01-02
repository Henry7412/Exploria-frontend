"use client";

import Image from "next/image";
import { type DragEvent, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, Sparkles } from "lucide-react";
import { MAX_PENDING_IMAGES, useChatbot } from "@/features/chatbot/hooks/useChatbot";
import { useI18n } from "@/shared/i18n";
import ChatHeader from "./ChatHeader";
import ChatHistoryDrawer from "./ChatHistoryDrawer";
import ChatInputBar from "./ChatInputBar";
import ChatMessageList from "./ChatMessageList";
import ChatPreferencesModal from "./ChatPreferencesModal";

type ChatbotWidgetProps = {
  isOpen?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
  pendingPrompt?: string | null;
  onPromptConsumed?: () => void;
};

function normalizeImageFile(file: File, index: number): File {
  if (file.name && file.name.trim()) return file;
  const ext = file.type.split("/")[1]?.replace("jpeg", "jpg") || "png";
  return new File([file], `pasted-image-${index + 1}.${ext}`, {
    type: file.type || "image/png",
  });
}

function hasDraggedFiles(e: DragEvent): boolean {
  return Array.from(e.dataTransfer?.types ?? []).includes("Files");
}

export default function ChatbotWidget({
  isOpen,
  onOpen,
  onClose,
  pendingPrompt,
  onPromptConsumed,
}: ChatbotWidgetProps) {
  const { messages, format } = useI18n();
  const t = messages.chatbot;

  const controlled = typeof isOpen === "boolean";
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlled ? isOpen : internalOpen;

  const setOpen = (next: boolean) => {
    if (controlled) {
      if (next) onOpen?.();
      else onClose?.();
    } else {
      setInternalOpen(next);
    }
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textInputRef = useRef<HTMLTextAreaElement | null>(null);
  const chatPanelRef = useRef<HTMLDivElement | null>(null);
  const dragCounterRef = useRef(0);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);

  const chat = useChatbot(open, pendingPrompt, onPromptConsumed);
  const { handleSelectImages } = chat;

  const attachFiles = useCallback(
    (rawFiles: File[]) => {
      if (rawFiles.length === 0) return;
      const normalized = rawFiles.map((f, idx) => normalizeImageFile(f, idx));
      if (handleSelectImages(normalized)) {
        requestAnimationFrame(() => textInputRef.current?.focus());
      }
    },
    [handleSelectImages]
  );

  const handlePickImage = () => {
    if (chat.validateImagePick()) {
      fileInputRef.current?.click();
    }
  };

  useEffect(() => {
    if (!open) return;

    const onWindowPaste = (e: ClipboardEvent) => {
      const active = document.activeElement;
      const isEditingOutsideChat =
        active &&
        (active.tagName === "INPUT" ||
          active.tagName === "TEXTAREA" ||
          (active as HTMLElement).isContentEditable) &&
        (!chatPanelRef.current || !chatPanelRef.current.contains(active));

      if (isEditingOutsideChat) return;

      const clipboard = e.clipboardData;
      if (!clipboard) return;

      const pastedImages: File[] = [];

      if (clipboard.items) {
        for (const item of Array.from(clipboard.items)) {
          if (item.kind === "file" && item.type.startsWith("image/")) {
            const file = item.getAsFile();
            if (file) pastedImages.push(file);
          }
        }
      }

      if (pastedImages.length === 0 && clipboard.files) {
        for (const file of Array.from(clipboard.files)) {
          if (file.type.startsWith("image/")) {
            pastedImages.push(file);
          }
        }
      }

      if (pastedImages.length === 0) return;

      e.preventDefault();
      attachFiles(pastedImages);
    };

    window.addEventListener("paste", onWindowPaste);
    return () => window.removeEventListener("paste", onWindowPaste);
  }, [open, attachFiles]);

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    if (!hasDraggedFiles(e)) return;
    e.preventDefault();
    dragCounterRef.current += 1;
    setIsDraggingFiles(true);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (!hasDraggedFiles(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (!hasDraggedFiles(e)) return;
    e.preventDefault();
    dragCounterRef.current -= 1;
    if (dragCounterRef.current <= 0) {
      dragCounterRef.current = 0;
      setIsDraggingFiles(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    dragCounterRef.current = 0;
    setIsDraggingFiles(false);

    const droppedFiles: File[] = [];
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      droppedFiles.push(...Array.from(e.dataTransfer.files));
    } else if (e.dataTransfer.items) {
      for (const item of Array.from(e.dataTransfer.items)) {
        if (item.kind === "file") {
          const f = item.getAsFile();
          if (f) droppedFiles.push(f);
        }
      }
    }

    if (droppedFiles.length > 0) {
      attachFiles(droppedFiles);
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        style={{ display: "none" }}
        onChange={(e) => {
          const files = e.target.files ? Array.from(e.target.files) : [];
          e.currentTarget.value = "";
          if (files.length === 0) return;
          attachFiles(files);
        }}
      />

      <AnimatePresence>
        {!open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 12 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-4 right-3 sm:bottom-6 sm:right-6 z-[80] flex items-center gap-3"
          >
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="hidden sm:flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[13px] font-semibold text-[#151415] shadow-[0_10px_30px_rgba(0,0,0,0.14)] border border-black/5 hover:border-[#FE6E3C]/40 hover:-translate-y-0.5 transition cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-[#FE6E3C]" />
              <span>{t.fabLabel}</span>
            </button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setOpen(true)}
              aria-label={t.fabAria}
              className="relative bg-[#FE6E3C] w-[52px] h-[52px] sm:w-[58px] sm:h-[58px] rounded-full flex items-center justify-center shadow-[0_12px_32px_rgba(254,110,60,0.45)] cursor-pointer border-0 outline-none"
            >
              <span className="absolute inset-0 rounded-full bg-[#FE6E3C] animate-ping opacity-25 pointer-events-none" />
              <Image
                src="/assets/LogoChat/logoChat.png"
                alt="ExplorIA"
                width={52}
                height={52}
                className="relative object-contain"
                priority
              />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={chatPanelRef}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="
              fixed z-[80] flex flex-col overflow-hidden bg-white
              border border-black/10
              shadow-[0_24px_70px_rgba(0,0,0,0.18)]
              inset-x-2 top-[84px] bottom-2 w-auto h-auto rounded-[20px]
              sm:inset-auto sm:w-[450px] sm:h-[680px] sm:max-h-[calc(100dvh-100px)] sm:bottom-[24px] sm:right-6 sm:rounded-[24px]
              lg:w-[480px] lg:h-[720px]
              max-w-[540px]
            "
          >
            <ChatHeader
              loading={chat.loading}
              loadingStatus={chat.loadingStatus}
              recording={chat.recording}
              voicePhase={chat.voicePhase}
              hasChatId={Boolean(chat.chatId)}
              onNewChat={() => void chat.handleNewChat()}
              onOpenHistory={chat.handleOpenHistory}
              onOpenPrefs={() => {
                chat.setHistoryOpen(false);
                chat.setPrefsOpen(true);
              }}
              onClose={() => setOpen(false)}
            />

            <ChatMessageList
              messages={chat.messages}
              initializing={chat.initializing}
              loading={chat.loading}
              loadingStatus={chat.loadingStatus}
              speechSupported={chat.speechSupported}
              speakingMessageId={chat.speakingMessageId}
              open={open}
              onToggleSpeak={chat.handleToggleSpeakMessage}
              onSelectAction={(action) => void chat.sendAction(action)}
              onTypingComplete={chat.markMessageTyped}
            />

            <ChatInputBar
              value={chat.input}
              canSend={chat.canSendText}
              loading={chat.loading}
              recording={chat.recording}
              audioLevel={chat.audioLevel}
              speechDetected={chat.speechDetected}
              voiceModeActive={chat.voiceModeActive}
              voicePhase={chat.voicePhase}
              voiceAutoSpeak={chat.voiceAutoSpeak}
              speechSupported={chat.speechSupported}
              pendingImages={chat.pendingImages}
              inputRef={textInputRef}
              onChange={chat.setInput}
              onSend={() => void chat.sendText()}
              onPickImage={handlePickImage}
              onToggleMic={() => void chat.handleMic()}
              onSendVoiceNow={() => void chat.handleSendVoiceNow()}
              onInterruptAndSpeak={() => void chat.handleInterruptAndSpeak()}
              onToggleAutoSpeak={chat.handleToggleAutoSpeak}
              onCancelRecording={chat.handleCancelRecording}
              onRemoveImage={chat.removePendingImage}
            />

            <ChatHistoryDrawer
              open={chat.historyOpen}
              isAuthenticated={chat.isAuthenticated}
              loading={chat.historyLoading}
              error={chat.historyError}
              items={chat.historyItems}
              activeChatId={chat.chatId}
              deletingChatId={chat.deletingChatId}
              onSelectChat={(id) => void chat.handleSelectChat(id)}
              onNewChat={() => void chat.handleNewChat()}
              onDeleteChat={(id) => void chat.handleDeleteChat(id)}
              onSignIn={chat.handleHistorySignIn}
              onClose={() => chat.setHistoryOpen(false)}
            />

            <ChatPreferencesModal
              open={chat.prefsOpen}
              saving={chat.savingPrefs}
              canSave={Boolean(chat.chatId)}
              isAuthenticated={chat.isAuthenticated}
              prefsUserMode={chat.prefsUserMode}
              prefs={chat.prefs}
              onChangeUserMode={chat.setPrefsUserMode}
              onChangePrefs={chat.setPrefs}
              onSave={() => void chat.handleSavePreferences()}
              onSignIn={() => {
                chat.setPrefsOpen(false);
                chat.handleHistorySignIn();
              }}
              onClose={() => chat.setPrefsOpen(false)}
            />

            <AnimatePresence>
              {isDraggingFiles && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className="pointer-events-none absolute inset-3 z-50 flex flex-col items-center justify-center rounded-[20px] border-2 border-dashed border-[#FE6E3C] bg-white/92 backdrop-blur-xs text-center px-6"
                >
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FE6E3C]/10 text-[#FE6E3C]">
                    <ImagePlus className="h-6 w-6" />
                  </div>
                  <p className="text-[14px] font-bold text-[#151415]">
                    {format(t.dropTitle, { max: MAX_PENDING_IMAGES })}
                  </p>
                  <p className="mt-1 text-[12px] text-neutral-500">{t.dropSubtitle}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
