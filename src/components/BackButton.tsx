import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export function BackButton() {
  const navigate = useNavigate();
  const location = useLocation();

  // Standalone pages where the Back button should appear in the top-left corner.
  // Authenticated pages (DashboardLayout) handle back navigation directly inside their sticky header bar.
  const standalonePages = ["/login", "/signup", "/admin-login", "/onboarding"];

  if (!standalonePages.includes(location.pathname)) {
    return null;
  }

  const handleBack = () => {
    navigate("/");
  };

  return (
    <div className="fixed top-[calc(env(safe-area-inset-top)+0.65rem)] left-3 sm:top-6 sm:left-6 z-50 print:hidden pointer-events-auto">
      <button
        type="button"
        onClick={handleBack}
        className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 hover:text-foreground hover:bg-slate-100 dark:hover:bg-slate-800 transition-transform active:scale-95"
        title="Return to Home"
        aria-label="Return to Home"
      >
        <ArrowLeft className="h-4 w-4 text-teal-600 dark:text-teal-400 shrink-0" />
        <span className="tracking-wider uppercase sm:hidden">Home</span>
        <span className="tracking-wider uppercase hidden sm:inline">Back to Home</span>
      </button>
    </div>
  );
}
