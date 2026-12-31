import type { Pagination } from "@/shared/types/api.types";
import { ProfessionalViewEnum, VoiceToneEnum } from "@/features/chatbot/constants/chat.enums";

export type ChatRole = "user" | "model" | "system";

export type Recommendation = {
  name: string;
  type: string;
  description: string;
  relevantData?: string[];
  link?: string;
  external?: boolean;
};

export type ChatMessageImage = {
  url?: string;
  fullUrl?: string;
  key?: string;
  mimeType?: string;
  size?: number;
};

export type ChatMessageValue =
  | string
  | {
      text?: string;
      image?: ChatMessageImage;
      images?: ChatMessageImage[];
      value?: string;
      actions?: string[];
      recommendations?: Recommendation[];
    };

export type ChatMessage = {
  _id: string;
  createdAt: string;
  role: ChatRole;
  value?: ChatMessageValue;
  text?: string;
  image?: ChatMessageImage;
  images?: ChatMessageImage[];
  actions?: string[];
  recommendations?: Recommendation[];
  creditsCharged?: number;
  remainingCredits?: number;
};

export type UiChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  createdAt?: string;
  actions?: string[];
  imageUrl?: string;
  imageUrls?: string[];
  recommendations?: Recommendation[];
  animateTyping?: boolean;
};

export type PendingChatImage = {
  id: string;
  file: File;
  previewUrl: string;
};

export type ChatHistoryItem = {
  _id: string;
  title: string;
  lastMessagePreview: string;
  messageCount: number;
  lastActivityAt: string;
  createdAt: string;
};

export type ChatHistoryResponse = {
  items: ChatMessage[];
  pagination: Pagination;
};

export type RecommendationResponse = {
  _id: string;
  value: string;
  actions: string[];
  recommendations: Recommendation[];
  createdAt: string;
  creditsCharged?: number;
  remainingCredits?: number;
};

export type ChatMemorySyncDto = {
  chatId: string;
  deviceId?: string;
  user: boolean;
  funFact?: string;
  jobTitle?: string;
  favoriteFoods?: string;
  medicalConsiderations?: string;
  perspectives?: ProfessionalViewEnum[];
  voiceTones?: VoiceToneEnum[];
};

export type ChatMemorySyncResponse = {
  _id: string;
  role: ChatRole;
  value: string;
  createdAt: string;
};

export type ChatPreferencesForm = {
  jobTitle: string;
  favoriteFoods: string;
  medicalConsiderations: string;
  funFact: string;
  perspectives: ProfessionalViewEnum[];
  voiceTones: VoiceToneEnum[];
};
