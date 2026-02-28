import { Toaster } from "@/components/ui/sonner";
import { PenLine } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useCallerProfile } from "./hooks/useQueries";
import { usePublicCircles } from "./hooks/useQueries";

import { ComposeModal } from "./components/ComposeModal";
import { CreateCircleModal } from "./components/CreateCircleModal";
import { LoginScreen } from "./components/LoginScreen";
import { Navbar } from "./components/Navbar";
import { OnboardingFlow } from "./components/OnboardingFlow";
import { Sidebar } from "./components/Sidebar";

import { CircleDetailView } from "./views/CircleDetailView";
import { DiscoverView } from "./views/DiscoverView";
import { FeedView } from "./views/FeedView";
import { ProfileView } from "./views/ProfileView";

type View =
  | { name: "feed" }
  | { name: "discover" }
  | { name: "circle"; circleId: number }
  | { name: "profile" };

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: profile, isLoading: profileLoading } = useCallerProfile();
  const { data: circles } = usePublicCircles();

  const [currentView, setCurrentView] = useState<View>({ name: "feed" });
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [createCircleOpen, setCreateCircleOpen] = useState(false);
  const [composeDefaultCircle, setComposeDefaultCircle] = useState<
    number | undefined
  >(undefined);

  // Loading state
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-1.5">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-accent"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{
                  duration: 1.2,
                  delay: i * 0.2,
                  repeat: Number.POSITIVE_INFINITY,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Not authenticated — show login
  if (!identity) {
    return (
      <>
        <LoginScreen />
        <Toaster />
      </>
    );
  }

  // Authenticated but no profile — onboarding
  if (!profileLoading && profile === null) {
    return (
      <>
        <OnboardingFlow />
        <Toaster />
      </>
    );
  }

  const handleNavigate = (viewName: string, circleId?: number) => {
    if (viewName === "circle" && circleId !== undefined) {
      setCurrentView({ name: "circle", circleId });
    } else if (viewName === "feed") {
      setCurrentView({ name: "feed" });
    } else if (viewName === "discover") {
      setCurrentView({ name: "discover" });
    } else if (viewName === "profile") {
      setCurrentView({ name: "profile" });
    }
  };

  const handleCompose = (circleId?: number) => {
    setComposeDefaultCircle(circleId);
    setComposeOpen(true);
  };

  const activeViewName = currentView.name;
  const activeCircleId =
    currentView.name === "circle" ? currentView.circleId : null;

  return (
    <div className="min-h-screen bg-background grain-overlay">
      {/* Navbar */}
      <Navbar
        profile={profile ?? null}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNavigate={handleNavigate}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((p) => !p)}
      />

      {/* Below navbar */}
      <div className="flex pt-16 min-h-screen">
        {/* Sidebar */}
        <Sidebar
          circles={circles ?? []}
          activeView={activeViewName}
          activeCircleId={activeCircleId}
          onNavigate={handleNavigate}
          onCreateCircle={() => setCreateCircleOpen(true)}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={
              currentView.name === "circle"
                ? `circle-${currentView.circleId}`
                : currentView.name
            }
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="flex-1 min-w-0"
          >
            {currentView.name === "feed" && (
              <FeedView
                onNavigateToCircle={(id) => handleNavigate("circle", id)}
                onCompose={() => handleCompose()}
              />
            )}
            {currentView.name === "discover" && (
              <DiscoverView
                onViewCircle={(id) => handleNavigate("circle", id)}
              />
            )}
            {currentView.name === "circle" && (
              <CircleDetailView
                circleId={currentView.circleId}
                onBack={() => setCurrentView({ name: "feed" })}
                onCompose={() => handleCompose(currentView.circleId)}
              />
            )}
            {currentView.name === "profile" && (
              <ProfileView profile={profile ?? null} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Mobile FAB */}
      <motion.button
        type="button"
        onClick={() => handleCompose()}
        className="fixed bottom-6 right-6 md:hidden z-40 w-13 h-13 flex items-center justify-center bg-primary text-primary-foreground rounded-full shadow-lg hover:bg-primary/90 transition-colors"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Compose new post or essay"
        style={{ width: "3.25rem", height: "3.25rem" }}
      >
        <PenLine size={18} />
      </motion.button>

      {/* Modals */}
      <ComposeModal
        open={composeOpen}
        onOpenChange={setComposeOpen}
        defaultCircleId={composeDefaultCircle}
      />
      <CreateCircleModal
        open={createCircleOpen}
        onOpenChange={setCreateCircleOpen}
      />

      {/* Footer — visible on mobile at bottom of content */}
      <footer className="py-6 px-8 border-t border-border text-center">
        <p className="font-sans text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>

      <Toaster />
    </div>
  );
}
