"use client";

import { X } from "lucide-react";
import LoginForm from "./LoginForm";

type Props = {
  open: boolean;
  onClose: () => void;
  onOpenRegister: () => void;
  onOpenForgot: () => void;
};

export default function LoginModal({ open, onClose, onOpenRegister, onOpenForgot }: Props) {
  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/90 z-[150]" onClick={onClose} />

      <div
        className="
          fixed z-[155]
          top-1/2 left-1/2
          -translate-x-1/2 -translate-y-1/2
          w-[calc(100vw-24px)] max-w-[500px]
          max-h-[90dvh] overflow-y-auto
          bg-[#F8F8F8]
          rounded-[24px] sm:rounded-[28px]
          shadow-[0_30px_120px_rgba(0,0,0,0.45)]
        "
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Cerrar"
          className="
            absolute top-[16px] right-[16px]
            w-8 h-8 flex items-center justify-center
            rounded-full bg-transparent hover:bg-black/10 border-none cursor-pointer
          "
        >
          <X className="w-[20px] h-[20px] text-[#FE6E3C]" />
        </button>

        <div className="px-6 py-9 sm:px-11 sm:py-11">
          <LoginForm
            onOpenRegister={onOpenRegister}
            onClose={onClose}
            onOpenForgot={onOpenForgot}
          />
        </div>
      </div>
    </>
  );
}
