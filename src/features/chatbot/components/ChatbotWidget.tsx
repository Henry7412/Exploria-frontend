"use client";

import Image from "next/image";
import { type ClipboardEvent, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useChatbot } from "@/features/chatbot/hooks/useChatbot";
import ChatHeader from "./ChatHeader";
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

export default function ChatbotWidget({
  isOpen,
  onOpen,
  onClose,
  pendingPrompt,
  onPromptConsumed,
}: ChatbotWidgetProps) {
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
  const textInputRef = useRef<HTMLInputElement | null>(null);
  const chat = useChatbot(open, pendingPrompt, onPromptConsumed);

  const handlePickImage = () => {
    if (chat.validateImagePick()) {
      fileInputRef.current?.click();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLDivElement>) => {
    const clipboard = e.clipboardData;
    if (!clipboard) return;

    let pastedImage: File | null = null;

    if (clipboard.items) {
      for (const item of Array.from(clipboard.items)) {
        if (item.kind === "file" && item.type.startsWith("image/")) {
          pastedImage = item.getAsFile();
          if (pastedImage) break;
        }
      }
    }

    if (!pastedImage && clipboard.files) {
      for (const file of Array.from(clipboard.files)) {
        if (file.type.startsWith("image/")) {
          pastedImage = file;
          break;
        }
      }
    }

    if (!pastedImage) return;

    e.preventDefault();

    const ext = pastedImage.type.split("/")[1]?.replace("jpeg", "jpg") || "png";
    const normalizedFile =
      pastedImage.name && pastedImage.name.trim()
        ? pastedImage
        : new File([pastedImage], `imagen-pegada.${ext}`, {
            type: pastedImage.type || "image/png",
          });

    if (chat.handleSelectImage(normalizedFile)) {
      requestAnimationFrame(() => textInputRef.current?.focus());
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        style={{ display: "none" }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          e.currentTarget.value = "";
          if (chat.handleSelectImage(file)) {
            requestAnimationFrame(() => textInputRef.current?.focus());
          }
        }}
      />

      <AnimatePresence>
        {!open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 12 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-6 right-4 sm:right-6 z-[9999] flex items-center gap-3"
          >
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="hidden sm:flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[13px] font-semibold text-[#151415] shadow-[0_10px_30px_rgba(0,0,0,0.14)] border border-black/5 hover:border-[#FE6E3C]/40 hover:-translate-y-0.5 transition cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-[#FE6E3C]" />
              <span>Pregúntale a ExplorIA</span>
            </button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setOpen(true)}
              aria-label="Abrir chatbot"
              className="relative bg-[#FE6E3C] w-[58px] h-[58px] rounded-full flex items-center justify-center shadow-[0_12px_32px_rgba(254,110,60,0.45)] cursor-pointer border-0 outline-none"
            >
              <span className="absolute inset-0 rounded-full bg-[#FE6E3C] animate-ping opacity-25 pointer-events-none" />
              <Image
                src="/assets/LogoChat/logoChat.png"
                alt="Chatbot"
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
            onPaste={handlePaste}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="
              fixed z-[9999] flex flex-col overflow-hidden bg-white
              border border-black/10
              shadow-[0_24px_70px_rgba(0,0,0,0.18)]
              w-[calc(100vw-32px)] h-[calc(100vh-110px)]
              bottom-[88px] right-4
              sm:w-[450px] sm:h-[680px] sm:bottom-[24px] sm:right-6
              lg:w-[480px] lg:h-[720px]
              max-w-[540px]
              rounded-[24px]
            "
          >
            <ChatHeader
              loading={chat.loading}
              recording={chat.recording}
              hasChatId={Boolean(chat.chatId)}
              onNewChat={() => void chat.handleNewChat()}
              onPickImage={handlePickImage}
              onToggleMic={() => void chat.handleMic()}
              onOpenPrefs={() => chat.setPrefsOpen(true)}
              onClose={() => setOpen(false)}
            />

            <ChatMessageList
              messages={chat.messages}
              initializing={chat.initializing}
              loading={chat.loading}
              open={open}
              onSelectAction={(action) => void chat.sendAction(action)}
            />

            <ChatInputBar
              value={chat.input}
              canSend={chat.canSendText}
              loading={chat.loading}
              pendingImage={chat.pendingImage}
              inputRef={textInputRef}
              onChange={chat.setInput}
              onSend={() => void chat.sendText()}
              onRemoveImage={chat.clearPendingImage}
            />
          </motion.div>
        )}
      </AnimatePresence>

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
        onClose={() => chat.setPrefsOpen(false)}
      />
    </>
  );
}
