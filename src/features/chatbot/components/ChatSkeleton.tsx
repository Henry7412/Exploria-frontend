"use client";

import { motion } from "framer-motion";
import { useI18n } from "@/shared/i18n";
import Skeleton from "@/shared/ui/Skeleton";

export function ChatHistorySkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="max-w-[80%] rounded-[22px] bg-[#F3F4F6] p-4 space-y-2">
          <Skeleton className="h-3 w-52" />
          <Skeleton className="h-3 w-40" />
        </div>
        <div className="flex flex-wrap gap-2 pl-1 pt-1">
          <Skeleton className="h-7 w-32 rounded-full" />
          <Skeleton className="h-7 w-40 rounded-full" />
          <Skeleton className="h-7 w-28 rounded-full" />
        </div>
      </div>

      <div className="flex justify-end">
        <div className="rounded-[22px] bg-[#ECEDEF] px-4 py-3">
          <Skeleton className="h-3 w-36" />
        </div>
      </div>

      <div className="max-w-[82%] rounded-[22px] bg-[#F3F4F6] p-4 space-y-2">
        <Skeleton className="h-3 w-60" />
        <Skeleton className="h-3 w-48" />
        <Skeleton className="h-3 w-32" />
      </div>
    </div>
  );
}

type ChatTypingIndicatorProps = {
  status?: string | null;
};

export function ChatTypingIndicator({ status }: ChatTypingIndicatorProps) {
  const { messages } = useI18n();
  const label = status || messages.chatbot.header.statusTyping;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      aria-label={label}
      className="flex justify-start mt-1 mb-4"
    >
      <div className="inline-flex items-center gap-2.5 rounded-[22px] bg-[#F3F4F6] px-4 py-3">
        <span className="inline-flex items-center gap-1" aria-hidden="true">
          {[0, 1, 2].map((dot) => (
            <motion.span
              key={dot}
              className="h-1.5 w-1.5 rounded-full bg-[#FE6E3C]"
              animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
              transition={{
                duration: 0.9,
                repeat: Infinity,
                ease: "easeInOut",
                delay: dot * 0.16,
              }}
            />
          ))}
        </span>
        <span className="text-[12.5px] font-medium text-neutral-500">{label}</span>
      </div>
    </motion.div>
  );
}

export { ChatTypingIndicator as ChatReplySkeleton };
