import { cn } from "@/lib/utils";
import { Compass, Lock, Plus, Users } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { View } from "../backend.d";
import { joinedCircleIds, sampleCircles } from "../data/sampleData";

interface SidebarProps {
  circles: View[];
  activeView: string;
  activeCircleId: number | null;
  onNavigate: (view: string, circleId?: number) => void;
  onCreateCircle: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({
  circles,
  activeView,
  activeCircleId,
  onNavigate,
  onCreateCircle,
  isOpen,
  onClose,
}: SidebarProps) {
  // Use real circles if available, fallback to sample filtered to joined
  const displayCircles =
    circles.length > 0
      ? circles.filter(
          (c) =>
            joinedCircleIds.includes(c.id) ||
            circles.some((x) => x.id === c.id),
        )
      : sampleCircles.filter((c) => joinedCircleIds.includes(c.id));

  const sidebarContent = (
    <nav className="flex flex-col h-full" aria-label="Main navigation">
      {/* Discover link */}
      <div className="px-4 pt-4 pb-2">
        <button
          type="button"
          onClick={() => {
            onNavigate("discover");
            onClose();
          }}
          className={cn(
            "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[var(--radius)] text-sm font-sans font-medium transition-colors",
            activeView === "discover"
              ? "bg-primary/8 text-foreground"
              : "text-muted-foreground hover:text-foreground hover:bg-secondary",
          )}
        >
          <Compass size={15} />
          Discover Circles
        </button>
      </div>

      {/* Divider */}
      <div className="mx-4 my-1 border-t border-border" />

      {/* Circles section */}
      <div className="px-4 py-2 flex-1 overflow-y-auto">
        <p className="text-[10px] font-sans font-medium tracking-widest uppercase text-muted-foreground mb-3 px-3">
          Your Circles
        </p>
        <ul className="space-y-0.5">
          {displayCircles.length === 0 ? (
            <li className="px-3 py-4 text-xs text-muted-foreground font-sans text-center">
              Join circles to see them here.
            </li>
          ) : (
            displayCircles.map((circle) => (
              <li key={circle.id}>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate("circle", circle.id);
                    onClose();
                  }}
                  className={cn(
                    "w-full flex items-start gap-2.5 px-3 py-2 rounded-[var(--radius)] text-sm transition-colors group",
                    activeView === "circle" && activeCircleId === circle.id
                      ? "bg-primary/8 text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary",
                  )}
                >
                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium truncate font-sans text-sm">
                        {circle.name}
                      </span>
                      {circle.isPrivate && (
                        <Lock
                          size={10}
                          className="flex-shrink-0 text-muted-foreground opacity-60"
                        />
                      )}
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Users size={10} className="opacity-50" />
                      <span className="text-[11px] font-sans text-muted-foreground opacity-70">
                        {circle.members.length} members
                      </span>
                    </div>
                  </div>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>

      {/* Create Circle CTA */}
      <div className="p-4 border-t border-border">
        <button
          type="button"
          onClick={() => {
            onCreateCircle();
            onClose();
          }}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-[var(--radius)] text-sm font-sans font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors border border-dashed border-border"
        >
          <Plus size={14} />
          Create a Circle
        </button>
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-sidebar border-r border-sidebar-border h-[calc(100vh-4rem)] sticky top-16 overflow-hidden flex-shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-foreground/20 md:hidden"
              onClick={onClose}
              aria-hidden="true"
            />
            {/* Sidebar drawer */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed left-0 top-16 bottom-0 z-50 w-72 bg-sidebar border-r border-sidebar-border md:hidden overflow-hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
