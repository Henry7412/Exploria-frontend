"use client";

import { ArrowUp } from "lucide-react";

type ChatInputBarProps = {
  value: string;
  canSend: boolean;
  onChange: (value: string) => void;
  onSend: () => void;
};

export default function ChatInputBar({ value, canSend, onChange, onSend }: ChatInputBarProps) {
  return (
    <div style={{ padding: "10px 16px 16px", backgroundColor: "#FFFFFF" }}>
      <div
        style={{
          height: 48,
          borderRadius: 999,
          backgroundColor: "#F3F4F6",
          padding: "0 14px",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <input
          type="text"
          placeholder="Escribe un mensaje..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onSend();
            }
          }}
          style={{
            flex: 1,
            border: "none",
            outline: "none",
            background: "transparent",
            fontSize: 13,
            color: "#111",
          }}
        />

        <button
          type="button"
          aria-label="Enviar mensaje"
          onClick={onSend}
          disabled={!canSend}
          style={{
            width: 36,
            height: 36,
            borderRadius: 999,
            border: "none",
            backgroundColor: "#FFFFFF",
            boxShadow: "0 6px 18px rgba(0,0,0,0.16)",
            cursor: canSend ? "pointer" : "not-allowed",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: canSend ? 1 : 0.6,
          }}
        >
          <ArrowUp className="h-4 w-4 text-black" />
        </button>
      </div>
    </div>
  );
}
