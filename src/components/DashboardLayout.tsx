import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { useAuth } from "@/lib/auth";
import { Bell, Moon, Sun, User, LogOut, Activity, ArrowLeft, ArrowUpCircle } from "lucide-react";
import SoftwareUpdateModal from "@/components/SoftwareUpdateModal";
import { Button } from "@/components/ui/button";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/context/ThemeContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { motion } from "framer-motion";
import ThemeToggle from "./ThemeToggle";
import MobileBottomNav from "@/components/MobileBottomNav";
import { useScrollFlow } from "@/hooks/useScrollFlow";
import { CURRENT_APP_VERSION } from "@/services/updateService";
import { useState } from "react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const location = useLocation();
  const { isScrolled } = useScrollFlow(10);
  const [showUpdateModal, setShowUpdateModal] = useState(false);

  const handleBack = () => {
    const hasHistory =
      typeof window !== "undefined" &&
      Boolean(window.history?.state && typeof window.history.state.idx === "number" && window.history.state.idx > 0);
    if (hasHistory) {
      navigate(-1);
    } else {
      navigate("/dashboard");
    }
  };

  return (
    <SidebarProvider>
      <div className="relative w-full h-full">
        <div className="min-h-screen flex w-full bg-background selection:bg-primary/20">
          <AppSidebar />

          <div className="flex-1 flex flex-col min-w-0">
            {/* ── GLASS HEADER ──────────────────────────────────── */}
            <header
              className={`sticky top-0 z-40 flex items-center justify-between px-3 sm:px-6 transition-shadow duration-200 pt-[env(safe-area-inset-top)] ${
                isScrolled
                  ? "h-14 bg-background/95 border-b border-primary/20 shadow-md sm:backdrop-blur-md"
                  : "h-16 bg-background/95 sm:bg-background/85 border-b border-border/80 shadow-none sm:backdrop-blur-md"
              }`}
            >
              {/* Left: sidebar trigger + contextual back button */}
              <div className="flex items-center gap-2">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <SidebarTrigger
                    className="text-foreground/90 hover:text-primary transition-colors h-10 w-10 min-h-[44px] min-w-[44px]"
                  />
                </motion.div>

                {location.pathname !== "/dashboard" && location.pathname !== "/command" && (
                  <motion.div
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -6 }}
                    transition={{ duration: 0.15 }}
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleBack}
                      className="flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl text-xs font-mono font-medium tracking-wide text-muted-foreground hover:text-foreground hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-border/60 transition-colors"
                      title="Go back"
                      aria-label="Go back"
                    >
                      <ArrowLeft className="h-4 w-4 text-teal-600 dark:text-teal-400 shrink-0" />
                      <span className="hidden sm:inline">Back</span>
                    </Button>
                  </motion.div>
                )}
              </div>

              {/* Right: actions */}
              <div className="flex items-center gap-1.5 sm:gap-3">
                <LanguageSwitcher />
                <ThemeToggle />

                {/* Bell icon */}
                <motion.div whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}>
                  <Button
                    variant="ghost"
                    size="icon"
                    asChild
                    className="rounded-full w-9 h-9 min-h-[36px] min-w-[36px] text-foreground/70 hover:text-primary transition-colors bg-card border border-border"
                  >
                    <Link to="/alerts">
                      <Bell className="h-4 w-4 text-foreground/80" />
                    </Link>
                  </Button>
                </motion.div>

                {/* Interactive Profile Avatar & User Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <motion.button
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex h-9 w-9 min-h-[36px] min-w-[36px] items-center justify-center rounded-full text-sm font-bold cursor-pointer font-mono outline-none shadow-md transition-transform"
                      style={{
                        background: 'linear-gradient(135deg, #05D3B3 0%, #0D9488 100%)',
                        border: '1.5px solid rgba(255,255,255,0.4)',
                        boxShadow: '0 2px 12px rgba(13,148,136,0.35)',
                        color: '#FFFFFF',
                      }}
                      title="User Profile Menu"
                    >
                      {user?.user_metadata?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
                    </motion.button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    sideOffset={8}
                    className="w-60 p-2 rounded-2xl mermaid-glass shadow-2xl border border-white/20 z-[100] bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl"
                  >
                    <DropdownMenuLabel className="px-3 py-2">
                      <p className="text-xs font-extrabold text-foreground truncate">
                        {user?.user_metadata?.name || 'Patient Account'}
                      </p>
                      <p className="text-[10px] text-muted-foreground font-mono truncate">
                        {user?.email || 'patient@healthpulse.ai'}
                      </p>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="my-1 bg-border/60" />
                    <DropdownMenuItem
                      onClick={() => setShowUpdateModal(true)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold rounded-xl cursor-pointer hover:bg-teal-500/15 transition-colors"
                    >
                      <ArrowUpCircle className="w-4 h-4 text-teal-500" />
                      <span>Software Updates</span>
                      <span className="ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-600 dark:text-teal-400 font-bold">v{CURRENT_APP_VERSION}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => navigate('/profile')}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold rounded-xl cursor-pointer hover:bg-teal-500/15 transition-colors"
                    >
                      <User className="w-4 h-4 text-teal-500" />
                      <span>{t('nav.profile', 'My Profile')}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => navigate('/dashboard')}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold rounded-xl cursor-pointer hover:bg-teal-500/15 transition-colors"
                    >
                      <Activity className="w-4 h-4 text-teal-500" />
                      <span>{t('nav.dashboard', 'Dashboard')}</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="my-1 bg-border/60" />
                    <DropdownMenuItem
                      onClick={async () => {
                        await signOut();
                        navigate('/login', { replace: true });
                      }}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 rounded-xl cursor-pointer transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t('nav.signOut', 'Log Out')}</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </header>

            {/* ── PAGE CONTENT ──────────────────────────────────── */}
            <main className="flex-1 p-2 sm:p-4 md:p-6 lg:p-8 overflow-x-hidden min-w-0 pb-28 md:pb-8">
              <div key={location.pathname} className="w-full">
                {children}
              </div>
            </main>
          </div>
        </div>
      </div>
      <SoftwareUpdateModal isOpen={showUpdateModal} onClose={() => setShowUpdateModal(false)} />
      <MobileBottomNav />
    </SidebarProvider>
  );
}


