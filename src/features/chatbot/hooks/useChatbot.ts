"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/features/auth";
import { useCredits } from "@/features/credits";
import { getLocalizedPlanName, useI18n } from "@/shared/i18n";
import { getErrorMessage } from "@/shared/lib/errors";
import { getOrCreateDeviceId } from "@/shared/lib/storage";
import {
  chatMemorySync,
  deleteUserChat,
  getChatMessages,
  getOrCreateChat,
  listUserChats,
  newChat,
  requestRecommendation,
  sendAudioMessage,
  sendChatMessage,
  sendChatMessageMultipart,
} from "@/features/chatbot/api/chat.api";
import { DEFAULT_CHAT_ACTIONS } from "@/features/chatbot/constants/chat.actions";
import { ProfessionalViewEnum, VoiceToneEnum } from "@/features/chatbot/constants/chat.enums";
import { safeUuid, toUiMsg } from "@/features/chatbot/lib/chat.mappers";
import type {
  ChatHistoryItem,
  ChatPreferencesForm,
  PendingChatImage,
  UiChatMessage,
} from "@/features/chatbot/types/chat.types";
import { type AudioRecordResult, useAudioRecorder } from "./useAudioRecorder";
import { useSpeechSynthesis } from "./useSpeechSynthesis";

export type VoicePhase = "idle" | "listening" | "transcribing" | "thinking" | "speaking";

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_PENDING_IMAGES = 5;
const GUEST_CHAT_SESSION_KEY = "exploria:guestChatActive";

const INITIAL_PREFS: ChatPreferencesForm = {
  jobTitle: "",
  favoriteFoods: "",
  medicalConsiderations: "",
  funFact: "",
  perspectives: [],
  voiceTones: [],
};

function readGuestSessionActive(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(GUEST_CHAT_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function writeGuestSessionActive(active: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (active) {
      window.sessionStorage.setItem(GUEST_CHAT_SESSION_KEY, "1");
    } else {
      window.sessionStorage.removeItem(GUEST_CHAT_SESSION_KEY);
    }
  } catch {
    // Ignore storage errors.
  }
}

export function useChatbot(
  open: boolean,
  pendingPrompt?: string | null,
  onPromptConsumed?: () => void
) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const { applyRemainingCredits, refreshCredits, plan } = useCredits();
  const { locale, messages: i18n, format } = useI18n();
  const tMsg = i18n.chatbot.messages;
  const localizedPlanName = getLocalizedPlanName(plan.planName, i18n, plan.planLabel);

  const authSessionKey = isAuthenticated
    ? `user:${user?.username || `${user?.names ?? ""}:${user?.lastNames ?? ""}` || "auth"}`
    : "guest";

  const i18nRef = useRef(i18n);
  useEffect(() => {
    i18nRef.current = i18n;
  }, [i18n]);

  const deviceId = useMemo(() => getOrCreateDeviceId(), []);
  const { recording, audioLevel, speechDetected, start, stop, cancel } = useAudioRecorder();
  const {
    supported: speechSupported,
    speaking,
    speakingMessageId,
    speak,
    stop: stopSpeech,
  } = useSpeechSynthesis(locale);

  const welcomeMessage = useMemo<UiChatMessage>(
    () => ({
      id: "welcome",
      role: "model",
      text: i18n.chatbot.welcome.greeting,
      actions: DEFAULT_CHAT_ACTIONS,
    }),
    [i18n.chatbot.welcome.greeting]
  );

  const [chatId, setChatId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [pendingImages, setPendingImages] = useState<PendingChatImage[]>([]);
  const [initializing, setInitializing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState<string | null>(null);
  const [messages, setMessages] = useState<UiChatMessage[]>(() => [welcomeMessage]);

  const [voiceModeActive, setVoiceModeActive] = useState(false);
  const [voicePhase, setVoicePhase] = useState<VoicePhase>("idle");
  const [voiceAutoSpeak, setVoiceAutoSpeak] = useState(true);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historyItems, setHistoryItems] = useState<ChatHistoryItem[]>([]);
  const [deletingChatId, setDeletingChatId] = useState<string | null>(null);

  const chatIdRef = useRef<string | null>(null);
  const voiceModeActiveRef = useRef(false);
  const voiceAutoSpeakRef = useRef(true);
  const voiceSessionRef = useRef(0);
  const pendingImagesRef = useRef<PendingChatImage[]>([]);
  const sentPreviewUrlsRef = useRef<string[]>([]);
  const startListeningRef = useRef<((sessionId: number) => Promise<void>) | null>(null);
  const lastAuthKeyRef = useRef<string>(authSessionKey);

  useEffect(() => {
    chatIdRef.current = chatId;
  }, [chatId]);

  useEffect(() => {
    voiceModeActiveRef.current = voiceModeActive;
  }, [voiceModeActive]);

  useEffect(() => {
    voiceAutoSpeakRef.current = voiceAutoSpeak;
  }, [voiceAutoSpeak]);

  useEffect(() => {
    pendingImagesRef.current = pendingImages;
  }, [pendingImages]);

  useEffect(() => {
    const sentUrls = sentPreviewUrlsRef.current;
    return () => {
      pendingImagesRef.current.forEach((img) => URL.revokeObjectURL(img.previewUrl));
      sentUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const [prefsOpen, setPrefsOpen] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsUserMode, setPrefsUserMode] = useState(false);
  const [prefs, setPrefs] = useState<ChatPreferencesForm>(INITIAL_PREFS);

  const appendSystemMessage = useCallback((text: string) => {
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (last?.role === "system" && last.text === text) return prev;
      return [...prev, { id: safeUuid(), role: "system", text }];
    });
  }, []);

  const stopVoiceMode = useCallback(() => {
    voiceSessionRef.current += 1;
    voiceModeActiveRef.current = false;
    setVoiceModeActive(false);
    setVoicePhase("idle");
    cancel();
    stopSpeech();
  }, [cancel, stopSpeech]);

  const clearPendingImages = useCallback(() => {
    setPendingImages((prev) => {
      prev.forEach((img) => URL.revokeObjectURL(img.previewUrl));
      return [];
    });
  }, []);

  useEffect(() => {
    if (!open) {
      stopVoiceMode();
    }
  }, [open, stopVoiceMode]);

  // Al cerrar sesión o cambiar de usuario con el chat cerrado, limpia la marca de sesión invitada
  useEffect(() => {
    if (lastAuthKeyRef.current !== authSessionKey) {
      lastAuthKeyRef.current = authSessionKey;
      if (!isAuthenticated) {
        writeGuestSessionActive(false);
      }
      if (!open) {
        queueMicrotask(() => {
          stopVoiceMode();
          clearPendingImages();
          setChatId(null);
          setInput("");
          setPrefsOpen(false);
          setPrefsUserMode(false);
          setPrefs(INITIAL_PREFS);
          setHistoryOpen(false);
          setHistoryItems([]);
          setHistoryError(null);
          setDeletingChatId(null);
          setMessages([
            {
              id: "welcome",
              role: "model",
              text: i18nRef.current.chatbot.welcome.greeting,
              actions: DEFAULT_CHAT_ACTIONS,
            },
          ]);
        });
      }
    }
  }, [authSessionKey, isAuthenticated, open, stopVoiceMode, clearPendingImages]);

  useEffect(() => {
    if (!open) return;
    let active = true;

    (async () => {
      try {
        stopVoiceMode();
        clearPendingImages();
        setPrefsOpen(false);
        setHistoryOpen(false);
        setHistoryItems([]);
        setInitializing(true);
        setLoading(true);

        // Si es invitado en una pestaña nueva (o acaba de cerrar sesión), inicia conversación limpia.
        const shouldForceNewGuest = !isAuthenticated && !readGuestSessionActive();
        const chat = await getOrCreateChat(
          deviceId,
          shouldForceNewGuest ? { forceNew: true } : undefined
        );
        if (!active) return;

        if (!isAuthenticated) {
          writeGuestSessionActive(true);
        }

        setChatId(chat._id);
        setPrefsUserMode(Boolean(chat.user));
        setPrefs({
          jobTitle: chat.jobTitle ?? "",
          favoriteFoods: chat.favoriteFoods ?? "",
          medicalConsiderations: chat.medicalConsiderations ?? "",
          funFact: chat.funFact ?? "",
          perspectives: Array.isArray(chat.perspectives)
            ? (chat.perspectives as ProfessionalViewEnum[])
            : [],
          voiceTones: Array.isArray(chat.voiceTones)
            ? (chat.voiceTones as VoiceToneEnum[])
            : [],
        });

        const history = await getChatMessages(chat._id, 1, 50, deviceId);
        if (!active) return;

        const currentI18n = i18nRef.current;
        const mapped = history.items.map((item) => toUiMsg(item, currentI18n));
        setMessages(
          mapped.length
            ? mapped
            : [
                {
                  id: "welcome",
                  role: "model",
                  text: currentI18n.chatbot.welcome.greeting,
                  actions: DEFAULT_CHAT_ACTIONS,
                },
              ]
        );
      } catch (e: unknown) {
        if (active) {
          appendSystemMessage(getErrorMessage(e, i18nRef.current.chatbot.messages.initError));
        }
      } finally {
        if (active) {
          setInitializing(false);
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [
    open,
    deviceId,
    isAuthenticated,
    authSessionKey,
    stopVoiceMode,
    clearPendingImages,
    appendSystemMessage,
  ]);

  const markMessageTyped = useCallback((id: string) => {
    setMessages((prev) =>
      prev.map((msg) => (msg.id === id && msg.animateTyping ? { ...msg, animateTyping: false } : msg))
    );
  }, []);

  const syncCreditsFromResponse = useCallback(
    (resp?: { remainingCredits?: number; creditsCharged?: number }) => {
      if (!isAuthenticated) return;
      if (typeof resp?.remainingCredits === "number") {
        applyRemainingCredits(resp.remainingCredits, resp.creditsCharged);
      } else {
        void refreshCredits();
      }
    },
    [isAuthenticated, applyRemainingCredits, refreshCredits]
  );

  const sendPrompt = useCallback(
    async (rawText: string) => {
      const value = rawText.trim();
      if (!value || loading || !chatId) return;

      setMessages((prev) => [...prev, { id: safeUuid(), role: "user", text: value }]);

      try {
        setLoading(true);
        setLoadingStatus(tMsg.typing);
        const resp = await sendChatMessage(chatId, deviceId, value);
        const uiMsg = toUiMsg(resp, i18nRef.current);
        setMessages((prev) => [
          ...prev,
          uiMsg.role === "model" ? { ...uiMsg, animateTyping: true } : uiMsg,
        ]);
        syncCreditsFromResponse(resp);
      } catch (e: unknown) {
        appendSystemMessage(getErrorMessage(e, tMsg.sendError));
      } finally {
        setLoading(false);
        setLoadingStatus(null);
      }
    },
    [chatId, deviceId, loading, tMsg.typing, tMsg.sendError, appendSystemMessage, syncCreditsFromResponse]
  );

  const removePendingImage = useCallback((id: string) => {
    setPendingImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((img) => img.id !== id);
    });
  }, []);

  const sendText = useCallback(async () => {
    const value = input.trim();
    const imagesToSend = pendingImages;
    if ((!value && imagesToSend.length === 0) || loading || !chatId) return;

    if (imagesToSend.length > 0) {
      if (!isAuthenticated) {
        appendSystemMessage(tMsg.loginForImages);
        return;
      }

      setInput("");
      setPendingImages([]);
      const previewUrls = imagesToSend.map((img) => img.previewUrl);
      sentPreviewUrlsRef.current.push(...previewUrls);

      const fallbackText =
        imagesToSend.length > 1
          ? format(i18n.chatbot.imagesSent, { count: imagesToSend.length })
          : i18n.chatbot.imageSent;

      setMessages((prev) => [
        ...prev,
        {
          id: safeUuid(),
          role: "user",
          text: value || fallbackText,
          imageUrl: previewUrls[0],
          imageUrls: previewUrls,
        },
      ]);

      try {
        setLoading(true);
        setLoadingStatus(
          imagesToSend.length > 1 ? tMsg.analyzingImages : tMsg.analyzingImage
        );
        const resp = await sendChatMessageMultipart(
          chatId,
          deviceId,
          value || undefined,
          imagesToSend.map((img) => img.file)
        );
        const uiMsg = toUiMsg(resp, i18nRef.current);
        setMessages((prev) => [
          ...prev,
          uiMsg.role === "model" ? { ...uiMsg, animateTyping: true } : uiMsg,
        ]);
        syncCreditsFromResponse(resp);
      } catch (e: unknown) {
        appendSystemMessage(getErrorMessage(e, tMsg.sendImageError));
      } finally {
        setLoading(false);
        setLoadingStatus(null);
      }
      return;
    }

    setInput("");
    await sendPrompt(value);
  }, [
    chatId,
    deviceId,
    input,
    isAuthenticated,
    loading,
    pendingImages,
    sendPrompt,
    appendSystemMessage,
    syncCreditsFromResponse,
    tMsg,
    i18n.chatbot.imageSent,
    i18n.chatbot.imagesSent,
    format,
  ]);

  useEffect(() => {
    if (!open || !chatId || initializing || loading) return;
    if (!pendingPrompt || !pendingPrompt.trim()) return;

    const nextPrompt = pendingPrompt.trim();
    onPromptConsumed?.();
    void sendPrompt(nextPrompt);
  }, [open, chatId, initializing, loading, pendingPrompt, onPromptConsumed, sendPrompt]);

  const sendAction = useCallback(
    async (action: string) => {
      if (action === "UPDATE_PREFERENCES") {
        setPrefsOpen(true);
        return;
      }

      if (action === "SIGN_IN") {
        router.push("/auth/login");
        return;
      }

      if (action === "VIEW_PLANS") {
        const el = document.querySelector("#planes");
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        } else {
          router.push("/#planes");
        }
        return;
      }

      if (!chatId || loading) return;

      const actionLabels = i18n.chatbot.actions as Record<string, string>;
      const human = actionLabels[action] ?? action;
      setMessages((prev) => [...prev, { id: safeUuid(), role: "user", text: human }]);

      try {
        setLoading(true);
        setLoadingStatus(tMsg.searchingRecs);
        const resp = await requestRecommendation(chatId, deviceId, action);
        const uiMsg = toUiMsg(resp, i18nRef.current);
        setMessages((prev) => [
          ...prev,
          uiMsg.role === "model" ? { ...uiMsg, animateTyping: true } : uiMsg,
        ]);
        syncCreditsFromResponse(resp);
      } catch (e: unknown) {
        appendSystemMessage(getErrorMessage(e, tMsg.recError));
      } finally {
        setLoading(false);
        setLoadingStatus(null);
      }
    },
    [
      chatId,
      deviceId,
      loading,
      i18n.chatbot.actions,
      tMsg.searchingRecs,
      tMsg.recError,
      appendSystemMessage,
      router,
      syncCreditsFromResponse,
    ]
  );

  const handleNewChat = useCallback(async () => {
    if (loading) return;
    stopVoiceMode();
    setHistoryOpen(false);

    try {
      setLoading(true);
      const newChatId = await newChat(deviceId);
      setChatId(newChatId);
      setInput("");
      clearPendingImages();
      sentPreviewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      sentPreviewUrlsRef.current.length = 0;
      setMessages([welcomeMessage]);
    } catch (e: unknown) {
      appendSystemMessage(getErrorMessage(e, tMsg.newChatError));
    } finally {
      setLoading(false);
    }
  }, [deviceId, loading, stopVoiceMode, clearPendingImages, welcomeMessage, tMsg.newChatError, appendSystemMessage]);

  const loadChatHistory = useCallback(async () => {
    if (!isAuthenticated) {
      setHistoryItems([]);
      setHistoryError(null);
      return;
    }

    try {
      setHistoryLoading(true);
      setHistoryError(null);
      const items = await listUserChats();
      setHistoryItems(items);
    } catch (e: unknown) {
      setHistoryError(getErrorMessage(e, i18nRef.current.chatbot.history.loadError));
    } finally {
      setHistoryLoading(false);
    }
  }, [isAuthenticated]);

  const handleOpenHistory = useCallback(() => {
    setPrefsOpen(false);
    setHistoryOpen(true);
    if (isAuthenticated) {
      void loadChatHistory();
    }
  }, [isAuthenticated, loadChatHistory]);

  const handleSelectChat = useCallback(
    async (targetChatId: string) => {
      if (targetChatId === chatId) {
        setHistoryOpen(false);
        return;
      }

      stopVoiceMode();
      clearPendingImages();
      setHistoryOpen(false);

      try {
        setInitializing(true);
        setLoading(true);
        const history = await getChatMessages(targetChatId, 1, 50, deviceId);
        const currentI18n = i18nRef.current;
        const mapped = history.items.map((item) => toUiMsg(item, currentI18n));
        setChatId(targetChatId);
        setInput("");
        setMessages(
          mapped.length
            ? mapped
            : [
                {
                  id: "welcome",
                  role: "model",
                  text: currentI18n.chatbot.welcome.greeting,
                  actions: DEFAULT_CHAT_ACTIONS,
                },
              ]
        );
      } catch (e: unknown) {
        appendSystemMessage(getErrorMessage(e, i18nRef.current.chatbot.history.selectError));
      } finally {
        setInitializing(false);
        setLoading(false);
      }
    },
    [chatId, deviceId, stopVoiceMode, clearPendingImages, appendSystemMessage]
  );

  const handleDeleteChat = useCallback(
    async (targetChatId: string) => {
      if (deletingChatId) return;

      try {
        setDeletingChatId(targetChatId);
        setHistoryError(null);
        await deleteUserChat(targetChatId);
        setHistoryItems((prev) => prev.filter((item) => item._id !== targetChatId));

        if (targetChatId === chatId) {
          const newChatId = await newChat(deviceId);
          setChatId(newChatId);
          setInput("");
          clearPendingImages();
          setMessages([welcomeMessage]);
        }
      } catch (e: unknown) {
        setHistoryError(getErrorMessage(e, i18nRef.current.chatbot.history.deleteError));
      } finally {
        setDeletingChatId(null);
      }
    },
    [deletingChatId, chatId, deviceId, clearPendingImages, welcomeMessage]
  );

  const handleHistorySignIn = useCallback(() => {
    setHistoryOpen(false);
    router.push("/auth/login");
  }, [router]);

  const appendPlanUpgradeNotice = useCallback((text: string) => {
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (last?.text === text) return prev;
      return [...prev, { id: safeUuid(), role: "model", text, actions: ["VIEW_PLANS"] }];
    });
  }, []);

  const validateImagePick = useCallback((): boolean => {
    if (loading) return false;

    if (!isAuthenticated) {
      appendSystemMessage(tMsg.loginForImagesPick);
      return false;
    }

    if (!plan.canUseImages) {
      appendPlanUpgradeNotice(format(tMsg.upgradeImages, { plan: localizedPlanName }));
      return false;
    }

    if (!chatId) {
      appendSystemMessage(tMsg.chatNotStarted);
      return false;
    }

    return true;
  }, [
    chatId,
    isAuthenticated,
    loading,
    plan.canUseImages,
    localizedPlanName,
    tMsg,
    format,
    appendSystemMessage,
    appendPlanUpgradeNotice,
  ]);

  const handleSelectImages = useCallback(
    (incomingFiles: File[]): boolean => {
      if (!chatId || loading || incomingFiles.length === 0) return false;

      if (!isAuthenticated) {
        appendSystemMessage(tMsg.loginForImages);
        return false;
      }

      if (!plan.canUseImages) {
        appendPlanUpgradeNotice(format(tMsg.upgradeImagesShort, { plan: localizedPlanName }));
        return false;
      }

      const currentCount = pendingImagesRef.current.length;
      const availableSlots = MAX_PENDING_IMAGES - currentCount;

      if (availableSlots <= 0) {
        appendSystemMessage(format(tMsg.maxImages, { max: MAX_PENDING_IMAGES }));
        return false;
      }

      const validFiles: File[] = [];
      let hadInvalidType = false;
      let hadOversized = false;

      for (const file of incomingFiles) {
        if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type.toLowerCase())) {
          hadInvalidType = true;
          continue;
        }
        if (file.size > MAX_IMAGE_BYTES) {
          hadOversized = true;
          continue;
        }
        validFiles.push(file);
      }

      if (hadInvalidType) {
        appendSystemMessage(tMsg.invalidFormat);
      }
      if (hadOversized) {
        appendSystemMessage(tMsg.imageTooLarge);
      }

      if (validFiles.length === 0) return false;

      const accepted = validFiles.slice(0, availableSlots);
      if (validFiles.length > availableSlots) {
        appendSystemMessage(format(tMsg.maxImagesLimit, { max: MAX_PENDING_IMAGES }));
      }

      const nextEntries: PendingChatImage[] = accepted.map((file) => ({
        id: safeUuid(),
        file,
        previewUrl: URL.createObjectURL(file),
      }));

      setPendingImages((prev) => [...prev, ...nextEntries]);
      return true;
    },
    [
      chatId,
      isAuthenticated,
      loading,
      plan.canUseImages,
      localizedPlanName,
      tMsg,
      format,
      appendSystemMessage,
      appendPlanUpgradeNotice,
    ]
  );

  const processRecordedAudio = useCallback(
    async (result: AudioRecordResult, sessionId: number, forceSend = false) => {
      if (sessionId !== voiceSessionRef.current) return;

      const currentChatId = chatIdRef.current;
      if (!currentChatId) {
        stopVoiceMode();
        return;
      }

      const currentMsgs = i18nRef.current.chatbot.messages;

      if (!result.blob || result.blob.size === 0 || (!result.hadSpeech && !forceSend)) {
        appendSystemMessage(currentMsgs.noVoiceDetected);
        stopVoiceMode();
        return;
      }

      try {
        setLoading(true);
        setVoicePhase("transcribing");
        setLoadingStatus(currentMsgs.transcribingVoice);

        const ext = result.blob.type.includes("ogg") ? "ogg" : "webm";
        const file = new File([result.blob], `audio_${Date.now()}.${ext}`, {
          type: result.blob.type || "audio/webm",
        });

        const audioResp = await sendAudioMessage(file);
        syncCreditsFromResponse(audioResp);

        if (sessionId !== voiceSessionRef.current) return;

        const text = (audioResp.transcript || "").trim();
        if (!text) {
          appendSystemMessage(currentMsgs.noClearVoice);
          setLoading(false);
          setLoadingStatus(null);
          if (voiceModeActiveRef.current && sessionId === voiceSessionRef.current) {
            await startListeningRef.current?.(sessionId);
          }
          return;
        }

        setMessages((prev) => [...prev, { id: safeUuid(), role: "user", text }]);
        setVoicePhase("thinking");
        setLoadingStatus(currentMsgs.thinking);

        const resp = await sendChatMessage(currentChatId, deviceId, text);
        const uiMsg = toUiMsg(resp, i18nRef.current);
        setMessages((prev) => [
          ...prev,
          uiMsg.role === "model" ? { ...uiMsg, animateTyping: true } : uiMsg,
        ]);
        syncCreditsFromResponse(resp);

        setLoading(false);
        setLoadingStatus(null);

        if (!voiceModeActiveRef.current || sessionId !== voiceSessionRef.current) {
          setVoicePhase("idle");
          return;
        }

        if (voiceAutoSpeakRef.current && speechSupported && uiMsg.text.trim()) {
          setVoicePhase("speaking");
          speak(uiMsg.text, uiMsg.id, () => {
            if (voiceModeActiveRef.current && sessionId === voiceSessionRef.current) {
              void startListeningRef.current?.(sessionId);
            } else {
              setVoicePhase("idle");
            }
          });
        } else {
          await startListeningRef.current?.(sessionId);
        }
      } catch (e: unknown) {
        setLoading(false);
        setLoadingStatus(null);
        appendSystemMessage(getErrorMessage(e, i18nRef.current.chatbot.messages.audioError));
        stopVoiceMode();
      }
    },
    [
      deviceId,
      speechSupported,
      speak,
      appendSystemMessage,
      syncCreditsFromResponse,
      stopVoiceMode,
    ]
  );

  const startListening = useCallback(
    async (sessionId: number) => {
      if (!voiceModeActiveRef.current || sessionId !== voiceSessionRef.current) return;

      try {
        setVoicePhase("listening");
        await start({
          autoStopOnSilence: true,
          silenceMs: 1500,
          maxDurationMs: 45_000,
          onAutoStop: (result) => {
            void processRecordedAudio(result, sessionId, false);
          },
        });
      } catch {
        appendSystemMessage(i18nRef.current.chatbot.messages.micPermissionError);
        stopVoiceMode();
      }
    },
    [start, processRecordedAudio, appendSystemMessage, stopVoiceMode]
  );

  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  const handleMic = useCallback(async () => {
    if (voiceModeActiveRef.current) {
      stopVoiceMode();
      return;
    }

    if (loading) return;

    if (!isAuthenticated) {
      appendSystemMessage(tMsg.loginForVoice);
      return;
    }

    if (!plan.canUseVoice) {
      appendPlanUpgradeNotice(format(tMsg.upgradeVoice, { plan: localizedPlanName }));
      return;
    }

    if (!chatId) {
      appendSystemMessage(tMsg.chatNotStarted);
      return;
    }

    stopSpeech();
    voiceSessionRef.current += 1;
    const sessionId = voiceSessionRef.current;
    voiceModeActiveRef.current = true;
    setVoiceModeActive(true);
    await startListening(sessionId);
  }, [
    chatId,
    isAuthenticated,
    loading,
    plan.canUseVoice,
    localizedPlanName,
    tMsg,
    format,
    stopVoiceMode,
    stopSpeech,
    startListening,
    appendSystemMessage,
    appendPlanUpgradeNotice,
  ]);

  const handleSendVoiceNow = useCallback(async () => {
    if (!voiceModeActiveRef.current || !recording) return;
    const sessionId = voiceSessionRef.current;
    const result = await stop();
    if (result) {
      await processRecordedAudio(result, sessionId, true);
    }
  }, [recording, stop, processRecordedAudio]);

  const handleInterruptAndSpeak = useCallback(async () => {
    if (!voiceModeActiveRef.current) return;
    stopSpeech();
    voiceSessionRef.current += 1;
    const sessionId = voiceSessionRef.current;
    await startListening(sessionId);
  }, [stopSpeech, startListening]);

  const handleToggleAutoSpeak = useCallback(() => {
    setVoiceAutoSpeak((prev) => {
      const next = !prev;
      voiceAutoSpeakRef.current = next;
      if (!next && speaking) {
        stopSpeech();
        if (voiceModeActiveRef.current) {
          voiceSessionRef.current += 1;
          void startListeningRef.current?.(voiceSessionRef.current);
        }
      }
      return next;
    });
  }, [speaking, stopSpeech]);

  const handleToggleSpeakMessage = useCallback(
    (messageId: string, text: string) => {
      if (!speechSupported) return;
      if (speakingMessageId === messageId) {
        stopSpeech();
        return;
      }

      if (voiceModeActiveRef.current) {
        stopVoiceMode();
      }
      speak(text, messageId);
    },
    [speechSupported, speakingMessageId, stopSpeech, stopVoiceMode, speak]
  );

  const handleCancelRecording = useCallback(() => {
    stopVoiceMode();
  }, [stopVoiceMode]);

  const handleSavePreferences = useCallback(async () => {
    if (!isAuthenticated || !chatId || savingPrefs) return;

    try {
      setSavingPrefs(true);
      const saveInProfile = isAuthenticated && prefsUserMode;

      await chatMemorySync({
        chatId,
        deviceId,
        user: saveInProfile,
        funFact: prefs.funFact.trim(),
        jobTitle: prefs.jobTitle.trim(),
        favoriteFoods: prefs.favoriteFoods.trim(),
        medicalConsiderations: prefs.medicalConsiderations.trim(),
        perspectives: prefs.perspectives,
        voiceTones: prefs.voiceTones,
      });

      setPrefsOpen(false);
      appendSystemMessage(tMsg.prefsSaved);
    } catch (e: unknown) {
      appendSystemMessage(getErrorMessage(e, tMsg.prefsError));
    } finally {
      setSavingPrefs(false);
    }
  }, [
    chatId,
    deviceId,
    isAuthenticated,
    prefs,
    prefsUserMode,
    savingPrefs,
    tMsg.prefsSaved,
    tMsg.prefsError,
    appendSystemMessage,
  ]);

  const renderedMessages = useMemo(
    () =>
      messages.map((msg) =>
        msg.id === "welcome" ? { ...msg, text: i18n.chatbot.welcome.greeting } : msg
      ),
    [messages, i18n.chatbot.welcome.greeting]
  );

  const canSendText =
    (Boolean(input.trim()) || pendingImages.length > 0) &&
    !loading &&
    !voiceModeActive &&
    Boolean(chatId);

  return {
    chatId,
    input,
    setInput,
    pendingImages,
    initializing,
    loading,
    loadingStatus,
    messages: renderedMessages,
    recording,
    audioLevel,
    speechDetected,
    voiceModeActive,
    voicePhase,
    voiceAutoSpeak,
    speechSupported,
    speaking,
    speakingMessageId,
    canSendText,
    isAuthenticated,
    prefsOpen,
    setPrefsOpen,
    savingPrefs,
    prefsUserMode,
    setPrefsUserMode,
    prefs,
    setPrefs,
    historyOpen,
    setHistoryOpen,
    historyLoading,
    historyError,
    historyItems,
    deletingChatId,
    sendText,
    sendAction,
    handleNewChat,
    handleOpenHistory,
    handleSelectChat,
    handleDeleteChat,
    handleHistorySignIn,
    validateImagePick,
    handleSelectImages,
    removePendingImage,
    clearPendingImages,
    handleMic,
    handleSendVoiceNow,
    handleInterruptAndSpeak,
    handleToggleAutoSpeak,
    handleToggleSpeakMessage,
    handleCancelRecording,
    handleSavePreferences,
    markMessageTyped,
  };
}
