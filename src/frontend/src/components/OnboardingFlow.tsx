import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useSaveProfile } from "../hooks/useQueries";

export function OnboardingFlow() {
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const saveProfile = useSaveProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    try {
      await saveProfile.mutateAsync({
        displayName: displayName.trim(),
        bio: bio.trim(),
      });
      toast.success("Welcome to Commune.");
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
        className="w-full max-w-md"
      >
        {/* Header */}
        <div className="mb-10">
          <span className="wordmark text-2xl text-foreground tracking-widest block mb-6">
            Commune
          </span>
          <h1 className="font-serif text-3xl text-foreground mb-3 leading-tight">
            A few words about you
          </h1>
          <p className="font-sans text-sm text-muted-foreground leading-relaxed">
            Your profile is how others in your circles will know you. Keep it
            considered.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label
              htmlFor="displayName"
              className="text-xs font-sans font-medium tracking-wider uppercase text-muted-foreground"
            >
              Display Name
            </Label>
            <Input
              id="displayName"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="How should we address you?"
              maxLength={60}
              required
              className="h-11 bg-card border-border font-sans text-sm rounded-[var(--radius)] focus-visible:ring-accent/50"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="bio"
              className="text-xs font-sans font-medium tracking-wider uppercase text-muted-foreground"
            >
              Bio{" "}
              <span className="normal-case tracking-normal font-normal ml-1">
                (optional)
              </span>
            </Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="A sentence or two about what you think about…"
              rows={3}
              maxLength={280}
              className="bg-card border-border font-sans text-sm resize-none rounded-[var(--radius)] focus-visible:ring-accent/50"
            />
            <p className="text-right text-xs text-muted-foreground font-sans">
              {bio.length} / 280
            </p>
          </div>

          <Button
            type="submit"
            disabled={!displayName.trim() || saveProfile.isPending}
            className="w-full h-12 text-sm font-sans font-medium tracking-wider uppercase bg-primary text-primary-foreground hover:bg-primary/90 rounded-[var(--radius)]"
          >
            {saveProfile.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating profile…
              </>
            ) : (
              "Enter Commune"
            )}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
