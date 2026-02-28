import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bell, BellOff, Menu, Search, X } from "lucide-react";
import { toast } from "sonner";
import type { UserProfile } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useToggleQuietMode } from "../hooks/useQueries";

interface NavbarProps {
  profile: UserProfile | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNavigate: (view: string) => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export function Navbar({
  profile,
  searchQuery,
  onSearchChange,
  onNavigate,
  sidebarOpen,
  onToggleSidebar,
}: NavbarProps) {
  const { clear } = useInternetIdentity();
  const toggleQuietMode = useToggleQuietMode();

  const initials = profile?.displayName
    ? profile.displayName
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  const handleToggleQuiet = async () => {
    try {
      const newState = await toggleQuietMode.mutateAsync();
      toast.success(newState ? "Quiet Mode enabled." : "Quiet Mode disabled.");
    } catch {
      toast.error("Could not update Quiet Mode.");
    }
  };

  return (
    <header className="navbar-glass fixed top-0 left-0 right-0 z-50 h-16">
      <div className="h-full max-w-screen-2xl mx-auto px-4 md:px-6 flex items-center gap-4">
        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className="md:hidden flex items-center justify-center w-8 h-8 text-muted-foreground hover:text-foreground transition-colors"
          aria-label={sidebarOpen ? "Close menu" : "Open menu"}
        >
          {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>

        {/* Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate("feed")}
          className="wordmark text-lg text-foreground tracking-widest hover:text-foreground/80 transition-colors flex-shrink-0"
          aria-label="Go to feed"
        >
          Commune
        </button>

        {/* Center search */}
        <div className="flex-1 max-w-xs mx-auto hidden sm:block">
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <input
              type="search"
              placeholder="Search circles, essays…"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full h-9 pl-9 pr-4 bg-secondary/60 border border-border rounded-[var(--radius)] font-sans text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-accent/40 focus:bg-card transition-all"
            />
          </div>
        </div>

        {/* Right side */}
        <div className="ml-auto flex items-center gap-3">
          {/* Quiet mode badge */}
          {profile?.quietMode && (
            <span className="quiet-badge hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full bg-muted border border-border text-xs font-sans text-muted-foreground">
              <BellOff size={11} />
              Quiet
            </span>
          )}

          {/* Notifications bell */}
          <button
            type="button"
            className="relative flex items-center justify-center w-9 h-9 rounded-[var(--radius)] hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
            aria-label="Notifications"
            disabled={profile?.quietMode}
            title={profile?.quietMode ? "Quiet Mode is on" : "Notifications"}
          >
            {profile?.quietMode ? (
              <BellOff size={16} className="opacity-40" />
            ) : (
              <Bell size={16} />
            )}
          </button>

          {/* User dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full"
                aria-label="User menu"
              >
                <Avatar className="w-8 h-8 cursor-pointer ring-1 ring-border hover:ring-accent/50 transition-all">
                  <AvatarFallback className="bg-secondary text-secondary-foreground font-sans text-xs font-medium">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-52 font-sans text-sm border-border bg-card rounded-[var(--radius)] shadow-md"
            >
              {profile && (
                <div className="px-3 py-2.5 border-b border-border">
                  <p className="font-medium text-foreground truncate">
                    {profile.displayName}
                  </p>
                </div>
              )}
              <DropdownMenuItem
                onClick={() => onNavigate("profile")}
                className="cursor-pointer"
              >
                My Profile
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleToggleQuiet}
                className="cursor-pointer flex items-center justify-between"
              >
                <span>Quiet Mode</span>
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-full ${
                    profile?.quietMode
                      ? "bg-accent/20 text-accent-foreground"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {profile?.quietMode ? "On" : "Off"}
                </span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={clear}
                className="cursor-pointer text-destructive focus:text-destructive"
              >
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
