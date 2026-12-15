"use client";

import { useCallback, useState } from "react";
import { ForgotPasswordModal, LoginModal, RegisterModal } from "@/features/auth";
import { ChatbotWidget } from "@/features/chatbot";
import { PackagesSection } from "@/features/packages";
import { PlansSection } from "@/features/plans";
import { env } from "@/shared/config/env";
import AssistantShowcaseSection from "./AssistantShowcaseSection";
import DestinationSection from "./DestinationSection";
import Footer from "./Footer";
import GastronomySection from "./GastronomySection";
import HeroSection from "./HeroSection";
import Navbar from "./Navbar";
import WhatsappWidget from "./WhatsappWidget";

export default function LandingView() {
  const [openRegister, setOpenRegister] = useState(false);
  const [openLogin, setOpenLogin] = useState(false);
  const [openForgot, setOpenForgot] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  const handleAskAssistant = useCallback((prompt?: string) => {
    if (prompt && prompt.trim()) {
      setPendingPrompt(prompt.trim());
    }
    setChatOpen(true);
  }, []);

  const handlePromptConsumed = useCallback(() => {
    setPendingPrompt(null);
  }, []);

  return (
    <main className="min-h-screen flex flex-col bg-background">
      <Navbar
        setOpenRegister={setOpenRegister}
        setOpenLogin={setOpenLogin}
        onOpenChat={() => handleAskAssistant()}
      />

      <HeroSection onAskAssistant={handleAskAssistant} />
      <AssistantShowcaseSection onAskAssistant={handleAskAssistant} />
      <DestinationSection onAskAssistant={handleAskAssistant} />
      <GastronomySection onAskAssistant={handleAskAssistant} />
      <PlansSection />
      <PackagesSection />

      <ChatbotWidget
        isOpen={chatOpen}
        onOpen={() => setChatOpen(true)}
        onClose={() => setChatOpen(false)}
        pendingPrompt={pendingPrompt}
        onPromptConsumed={handlePromptConsumed}
      />

      <Footer onOpenChat={() => handleAskAssistant()} />

      <RegisterModal
        open={openRegister}
        onClose={() => setOpenRegister(false)}
        onOpenLogin={() => {
          setOpenRegister(false);
          setOpenLogin(true);
        }}
      />

      <LoginModal
        open={openLogin}
        onClose={() => setOpenLogin(false)}
        onOpenRegister={() => {
          setOpenLogin(false);
          setOpenRegister(true);
        }}
        onOpenForgot={() => {
          setOpenLogin(false);
          setOpenForgot(true);
        }}
      />

      <ForgotPasswordModal
        open={openForgot}
        onClose={() => {
          setOpenForgot(false);
          setOpenLogin(true);
        }}
      />

      {!chatOpen && env.whatsappPhone && (
        <WhatsappWidget
          phoneE164={env.whatsappPhone}
          message={env.whatsappText || undefined}
          position="bottom-right"
        />
      )}
    </main>
  );
}
