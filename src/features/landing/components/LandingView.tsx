"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ForgotPasswordModal, LoginModal, RegisterModal, useAuth } from "@/features/auth";
import { ChatbotWidget } from "@/features/chatbot";
import { MyRouteDrawer } from "@/features/route-planner";
import type { LandingPackage } from "@/features/packages/types/packages.types";
import type { LandingPlan } from "@/features/plans/types/plans.types";
import { env } from "@/shared/config/env";
import AssistantShowcaseSection from "./AssistantShowcaseSection";
import DestinationSection from "./DestinationSection";
import FaqSection from "./FaqSection";
import Footer from "./Footer";
import GastronomySection from "./GastronomySection";
import HeroSection from "./HeroSection";
import Navbar from "./Navbar";
import PricingSection from "./PricingSection";
import TripPlannerSection from "./TripPlannerSection";
import WhatsappWidget from "./WhatsappWidget";

type LandingViewProps = {
  initialPlans?: LandingPlan[];
  initialPackages?: LandingPackage[];
};

export default function LandingView({
  initialPlans,
  initialPackages,
}: LandingViewProps) {
  const router = useRouter();
  const { isAdmin } = useAuth();
  const [openRegister, setOpenRegister] = useState(false);
  const [openLogin, setOpenLogin] = useState(false);
  const [openForgot, setOpenForgot] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    const isPreview =
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("preview") === "landing";
    if (!isPreview) {
      router.replace("/admin");
    }
  }, [isAdmin, router]);

  // Permite abrir el chatbot con una consulta pre-cargada desde /destinos/[slug] o /gastronomia/[slug]
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const promptParam = params.get("prompt")?.trim();
    if (!promptParam) return;

    queueMicrotask(() => {
      setPendingPrompt(promptParam);
      setChatOpen(true);
    });

    params.delete("prompt");
    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
    window.history.replaceState({}, "", nextUrl);
  }, []);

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
      <TripPlannerSection onAskAssistant={handleAskAssistant} />
      <DestinationSection onAskAssistant={handleAskAssistant} />
      <GastronomySection onAskAssistant={handleAskAssistant} />
      <PricingSection initialPlans={initialPlans} initialPackages={initialPackages} />
      <FaqSection onAskAssistant={handleAskAssistant} />

      <ChatbotWidget
        isOpen={chatOpen}
        onOpen={() => setChatOpen(true)}
        onClose={() => setChatOpen(false)}
        pendingPrompt={pendingPrompt}
        onPromptConsumed={handlePromptConsumed}
      />

      <MyRouteDrawer
        onAskAssistant={handleAskAssistant}
        onOpenLogin={() => setOpenLogin(true)}
        onOpenRegister={() => setOpenRegister(true)}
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

      {!chatOpen && (
        <WhatsappWidget
          phoneE164={env.whatsappPhone || undefined}
          message={env.whatsappText || undefined}
          position="bottom-right"
          comingSoon
          onOpenChat={() => handleAskAssistant()}
        />
      )}
    </main>
  );
}
