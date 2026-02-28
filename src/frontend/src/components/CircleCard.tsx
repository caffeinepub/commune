import { Button } from "@/components/ui/button";
import { Loader2, Lock, Users } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import type { View } from "../backend.d";
import { joinedCircleIds } from "../data/sampleData";
import { useJoinCircle } from "../hooks/useQueries";

interface CircleCardProps {
  circle: View;
  isSample?: boolean;
  onViewCircle?: (circleId: number) => void;
}

export function CircleCard({
  circle,
  isSample = false,
  onViewCircle,
}: CircleCardProps) {
  const joinCircle = useJoinCircle();
  const isJoined = joinedCircleIds.includes(circle.id);

  const handleJoin = async () => {
    if (isSample) {
      toast.success(`Joined "${circle.name}"`);
      return;
    }
    try {
      await joinCircle.mutateAsync(circle.id);
      toast.success(`Joined "${circle.name}"`);
    } catch {
      toast.error("Could not join circle.");
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
      className="card-hover bg-card border border-border rounded-[var(--radius)] p-5 flex flex-col"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="font-serif text-base font-semibold text-foreground leading-tight">
            {circle.name}
          </h3>
          {circle.isPrivate && (
            <Lock
              size={11}
              className="text-muted-foreground flex-shrink-0 mt-0.5"
            />
          )}
        </div>
      </div>

      {/* Description */}
      <p className="prose-excerpt-2 font-sans text-xs text-muted-foreground leading-relaxed mb-4 flex-1">
        {circle.description}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-sans text-muted-foreground">
          <Users size={12} />
          <span>{circle.members.length} members</span>
        </div>

        <div className="flex items-center gap-2">
          {isJoined && (
            <button
              type="button"
              onClick={() => onViewCircle?.(circle.id)}
              className="text-xs font-sans text-accent hover:underline"
            >
              View
            </button>
          )}
          <Button
            size="sm"
            variant={isJoined ? "secondary" : "default"}
            disabled={isJoined || joinCircle.isPending}
            onClick={isJoined ? undefined : handleJoin}
            className="h-7 px-3 text-xs font-sans font-medium rounded-[var(--radius)]"
          >
            {joinCircle.isPending ? (
              <Loader2 size={11} className="animate-spin" />
            ) : isJoined ? (
              "Joined"
            ) : (
              "Join"
            )}
          </Button>
        </div>
      </div>
    </motion.article>
  );
}

export function CircleCardSkeleton() {
  return (
    <div className="bg-card border border-border rounded-[var(--radius)] p-5 animate-pulse">
      <div className="h-5 w-32 bg-muted rounded mb-3" />
      <div className="h-3 w-full bg-muted rounded mb-1.5" />
      <div className="h-3 w-4/5 bg-muted rounded mb-4" />
      <div className="flex items-center justify-between">
        <div className="h-3 w-20 bg-muted rounded" />
        <div className="h-7 w-16 bg-muted rounded" />
      </div>
    </div>
  );
}
