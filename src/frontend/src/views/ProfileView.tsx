import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { BellOff, Check, Loader2, Pencil, X } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { UserProfile } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useSaveProfile, useToggleQuietMode } from "../hooks/useQueries";

interface ProfileViewProps {
  profile: UserProfile | null;
}

export function ProfileView({ profile }: ProfileViewProps) {
  const { identity } = useInternetIdentity();
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(profile?.displayName ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");

  const saveProfile = useSaveProfile();
  const toggleQuietMode = useToggleQuietMode();

  const initials =
    (profile?.displayName ?? displayName)
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  const handleSave = async () => {
    try {
      await saveProfile.mutateAsync({ displayName, bio });
      setIsEditing(false);
      toast.success("Profile updated.");
    } catch {
      toast.error("Could not save profile.");
    }
  };

  const handleCancel = () => {
    setDisplayName(profile?.displayName ?? "");
    setBio(profile?.bio ?? "");
    setIsEditing(false);
  };

  const handleToggleQuiet = async () => {
    try {
      const newState = await toggleQuietMode.mutateAsync();
      toast.success(newState ? "Quiet Mode enabled." : "Quiet Mode disabled.");
    } catch {
      toast.error("Could not update Quiet Mode.");
    }
  };

  return (
    <main className="flex-1 min-w-0 py-8 px-4 md:px-8 max-w-2xl mx-auto w-full">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <h1 className="font-serif text-2xl text-foreground mb-8">Profile</h1>

        {/* Profile card */}
        <div className="bg-card border border-border rounded-[var(--radius)] overflow-hidden mb-6">
          {/* Gold accent */}
          <div
            className="h-px"
            style={{
              background:
                "linear-gradient(90deg, oklch(var(--accent)), transparent 60%)",
            }}
          />

          <div className="p-6 md:p-8">
            <div className="flex items-start gap-5 mb-6">
              {/* Avatar */}
              <Avatar className="w-16 h-16 ring-1 ring-border flex-shrink-0">
                <AvatarFallback className="bg-secondary text-secondary-foreground font-sans text-xl font-medium">
                  {initials}
                </AvatarFallback>
              </Avatar>

              {/* Name & bio in view mode */}
              {!isEditing && (
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <h2 className="font-serif text-xl text-foreground truncate">
                      {profile?.displayName ?? "Anonymous"}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-[var(--radius)] border border-border text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-all"
                      aria-label="Edit profile"
                    >
                      <Pencil size={12} />
                    </button>
                  </div>
                  {profile?.bio ? (
                    <p className="font-sans text-sm text-muted-foreground mt-1.5 leading-relaxed">
                      {profile.bio}
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="font-sans text-xs text-muted-foreground italic mt-1.5 hover:text-foreground transition-colors"
                    >
                      Add a bio…
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Edit form */}
            {isEditing && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <Label className="text-xs font-sans font-medium tracking-wider uppercase text-muted-foreground">
                    Display Name
                  </Label>
                  <Input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    maxLength={60}
                    className="h-10 bg-background border-border font-sans text-sm rounded-[var(--radius)] focus-visible:ring-accent/40"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-sans font-medium tracking-wider uppercase text-muted-foreground">
                    Bio
                  </Label>
                  <Textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={3}
                    maxLength={280}
                    className="bg-background border-border font-sans text-sm resize-none rounded-[var(--radius)] focus-visible:ring-accent/40"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={handleSave}
                    disabled={!displayName.trim() || saveProfile.isPending}
                    size="sm"
                    className="h-8 px-4 text-xs font-sans font-medium bg-primary text-primary-foreground hover:bg-primary/90 rounded-[var(--radius)]"
                  >
                    {saveProfile.isPending ? (
                      <Loader2 size={11} className="animate-spin mr-1" />
                    ) : (
                      <Check size={12} className="mr-1" />
                    )}
                    Save
                  </Button>
                  <Button
                    onClick={handleCancel}
                    size="sm"
                    variant="ghost"
                    className="h-8 px-3 text-xs font-sans font-medium rounded-[var(--radius)]"
                  >
                    <X size={12} className="mr-1" />
                    Cancel
                  </Button>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Quiet Mode card */}
        <div className="bg-card border border-border rounded-[var(--radius)] p-5 md:p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-start gap-3">
              <BellOff
                size={18}
                className="text-muted-foreground mt-0.5 flex-shrink-0"
              />
              <div>
                <h3 className="font-sans text-sm font-medium text-foreground mb-0.5">
                  Quiet Mode
                </h3>
                <p className="font-sans text-xs text-muted-foreground leading-relaxed">
                  Pause all notifications. Your feed remains, but nothing
                  interrupts you.
                </p>
              </div>
            </div>
            <Switch
              checked={profile?.quietMode ?? false}
              onCheckedChange={handleToggleQuiet}
              disabled={toggleQuietMode.isPending}
              className="ml-4 data-[state=checked]:bg-primary flex-shrink-0"
            />
          </div>
        </div>

        {/* Principal */}
        {identity && (
          <div className="bg-card border border-border rounded-[var(--radius)] p-5 md:p-6">
            <h3 className="font-sans text-xs font-medium tracking-wider uppercase text-muted-foreground mb-2">
              Identity
            </h3>
            <p className="font-sans text-xs text-muted-foreground font-mono break-all leading-relaxed">
              {identity.getPrincipal().toString()}
            </p>
          </div>
        )}
      </motion.div>
    </main>
  );
}
