"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Coins,
  CreditCard,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/features/auth";
import BrandLogo from "@/shared/ui/BrandLogo";

const NAV_ITEMS = [
  { href: "/admin", label: "Métricas", icon: BarChart3, match: ["/admin", "/admin/metrics"] },
  { href: "/admin/users", label: "Usuarios", icon: Users, match: ["/admin/users"] },
  { href: "/admin/credits", label: "Órdenes de créditos", icon: Coins, match: ["/admin/credits"] },
  {
    href: "/admin/subscriptions",
    label: "Suscripciones",
    icon: CreditCard,
    match: ["/admin/subscriptions"],
  },
  { href: "/admin/packages", label: "Paquetes", icon: Package, match: ["/admin/packages"] },
  { href: "/admin/rag", label: "Base RAG", icon: BookOpen, match: ["/admin/rag"] },
] as const;

function getInitials(names?: string, lastNames?: string): string {
  const first = (names ?? "").trim().split(/\s+/)[0]?.[0] ?? "";
  const second = (lastNames ?? "").trim().split(/\s+/)[0]?.[0] ?? "";
  return `${first}${second}`.toUpperCase() || "AD";
}

function BrandPinMark() {
  return (
    <svg
      viewBox="0 0 31 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-7 w-7 shrink-0"
    >
      <path
        d="M2.66669 13.5C2.66669 10.4555 3.73913 7.9724 5.88402 6.05063C8.02891 4.12885 10.512 3.16752 13.3334 3.16663C16.1547 3.16574 18.6382 4.15463 20.784 6.13329C22.9298 8.11196 24.0018 10.7675 24 14.1L25.8667 12.2333C26.1111 11.9888 26.4222 11.8666 26.8 11.8666C27.1778 11.8666 27.4889 11.9888 27.7334 12.2333C27.9778 12.4777 28.1 12.7888 28.1 13.1666C28.1 13.5444 27.9778 13.8555 27.7334 14.1L23.6 18.2333C23.3334 18.5 23.0222 18.6333 22.6667 18.6333C22.3111 18.6333 22 18.5 21.7334 18.2333L17.6 14.1C17.3556 13.8555 17.2334 13.5444 17.2334 13.1666C17.2334 12.7888 17.3556 12.4777 17.6 12.2333C17.8445 11.9888 18.1556 11.8666 18.5334 11.8666C18.9111 11.8666 19.2222 11.9888 19.4667 12.2333L21.3334 14.1C21.3334 11.6777 20.5614 9.69463 19.0174 8.15063C17.4734 6.60663 15.5787 5.83418 13.3334 5.83329C11.088 5.8324 9.1938 6.57685 7.65069 8.06663C6.10758 9.5564 5.33513 11.3786 5.33335 13.5333C5.33335 15.3777 5.98891 17.3444 7.30002 19.4333C8.61113 21.5222 10.6222 23.8111 13.3334 26.3C13.7778 25.9 14.1889 25.5111 14.5667 25.1333L15.7 24C15.5889 23.7555 15.5 23.5111 15.4334 23.2666C15.3667 23.0222 15.3334 22.7666 15.3334 22.5C15.3334 21.5666 15.6556 20.7777 16.3 20.1333C16.9445 19.4888 17.7334 19.1666 18.6667 19.1666C19.6 19.1666 20.3889 19.4888 21.0334 20.1333C21.6778 20.7777 22 21.5666 22 22.5C22 23.4333 21.6778 24.2222 21.0334 24.8666C20.3889 25.5111 19.6 25.8333 18.6667 25.8333C18.4889 25.8333 18.3276 25.8222 18.1827 25.8C18.0378 25.7777 17.888 25.7444 17.7334 25.7C17.3334 26.1222 16.9165 26.5391 16.4827 26.9506C16.0489 27.3622 15.5991 27.7897 15.1334 28.2333C14.8889 28.4777 14.6058 28.6555 14.284 28.7666C13.9622 28.8777 13.6454 28.9333 13.3334 28.9333C13.0214 28.9333 12.7049 28.8777 12.384 28.7666C12.0631 28.6555 11.7796 28.4777 11.5334 28.2333C8.48891 25.4555 6.25024 22.8724 4.81735 20.484C3.38446 18.0955 2.66758 15.7675 2.66669 13.5Z"
        fill="#FE6E3C"
      />
    </svg>
  );
}

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const activeItem =
    NAV_ITEMS.find((item) => item.match.some((m) => pathname === m)) ?? NAV_ITEMS[0];

  const handleLogout = () => {
    setSidebarOpen(false);
    logout();
    router.replace("/");
  };

  const renderSidebar = (isCompact: boolean, isMobileDrawer: boolean) => (
    <div className="flex h-full flex-col">
      <div
        className={`flex items-center h-[64px] border-b border-neutral-200/80 ${
          isCompact ? "justify-center px-2" : "justify-between px-4"
        }`}
      >
        <Link
          href="/admin"
          className="flex items-center gap-2 min-w-0"
          title="ExplorIA Admin"
          onClick={() => setSidebarOpen(false)}
        >
          {isCompact ? (
            <BrandPinMark />
          ) : (
            <>
              <BrandLogo size="sm" />
              <span className="rounded-full bg-[#151415] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Admin
              </span>
            </>
          )}
        </Link>

        {isMobileDrawer && (
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Cerrar menú"
            className="h-8 w-8 rounded-lg hover:bg-neutral-100 flex items-center justify-center text-neutral-600 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className={`flex-1 overflow-y-auto py-4 space-y-1 ${isCompact ? "px-2" : "px-3"}`}>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.match.some((m) => pathname === m);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={isCompact ? item.label : undefined}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center rounded-xl text-[13.5px] font-semibold transition ${
                isCompact ? "justify-center h-10 w-full px-0" : "gap-3 px-3.5 py-2.5"
              } ${
                isActive
                  ? "bg-[#FE6E3C]/12 text-[#FE6E3C]"
                  : "text-neutral-600 hover:bg-neutral-100 hover:text-[#151415]"
              }`}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {!isCompact && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div
        className={`border-t border-neutral-200/80 pb-6 pt-3 space-y-1.5 ${
          isCompact ? "px-2" : "px-3"
        }`}
      >
        <Link
          href="/?preview=landing"
          title={isCompact ? "Ver sitio público" : undefined}
          className={`flex items-center rounded-xl text-[13px] font-medium text-neutral-600 hover:bg-neutral-100 hover:text-[#151415] transition ${
            isCompact ? "justify-center h-10 w-full px-0" : "gap-2.5 px-3.5 py-2"
          }`}
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          {!isCompact && <span className="truncate">Ver sitio público</span>}
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          title={isCompact ? "Cerrar sesión" : undefined}
          className={`w-full flex items-center rounded-xl text-[13px] font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer ${
            isCompact ? "justify-center h-10 px-0" : "gap-2.5 px-3.5 py-2"
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!isCompact && <span className="truncate">Cerrar sesión</span>}
        </button>
      </div>
    </div>
  );

  const initials = getInitials(user?.names, user?.lastNames);
  const fullName = `${user?.names ?? ""} ${user?.lastNames ?? ""}`.trim() || "Administrador";

  return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#151415] flex">
      {/* Sidebar desktop plegable */}
      <aside
        className={`hidden lg:flex lg:shrink-0 lg:flex-col bg-white border-r border-neutral-200/80 sticky top-0 h-screen transition-[width] duration-200 ease-out ${
          collapsed ? "lg:w-[74px]" : "lg:w-[252px]"
        }`}
      >
        {renderSidebar(collapsed, false)}
      </aside>

      {/* Sidebar móvil */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-[120] lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/35 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] bg-white h-full shadow-2xl">
            {renderSidebar(false, true)}
          </aside>
        </div>
      )}

      {/* Contenido principal a ancho completo */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-[64px] bg-white/90 backdrop-blur-md border-b border-neutral-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir navegación"
              className="lg:hidden h-9 w-9 rounded-xl border border-neutral-200 hover:bg-neutral-100 flex items-center justify-center text-[#151415] cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? "Expandir menú lateral" : "Contraer menú lateral"}
              title={collapsed ? "Expandir menú lateral" : "Contraer menú lateral"}
              className="hidden lg:flex h-9 w-9 rounded-xl border border-neutral-200/90 bg-white hover:bg-neutral-100 items-center justify-center text-neutral-600 hover:text-[#151415] transition cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            <h1 className="text-[17px] sm:text-[19px] font-extrabold text-[#151415] truncate">
              {activeItem.label}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:block text-right">
              <p className="text-[13px] font-semibold text-[#151415] leading-tight">{fullName}</p>
              {user?.username && (
                <p className="text-[11px] text-neutral-500 leading-tight">@{user.username}</p>
              )}
            </div>
            <span className="h-9 w-9 rounded-full bg-[#151415] text-white text-[12px] font-bold flex items-center justify-center shrink-0">
              {initials}
            </span>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-8 py-6 sm:py-7">
          {children}
        </main>
      </div>
    </div>
  );
}
