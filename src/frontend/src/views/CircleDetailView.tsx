import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, Lock, PenLine, Users } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  PostCard,
  PostCardSkeleton,
  SmallPostCardSkeleton,
} from "../components/PostCard";
import {
  joinedCircleIds,
  sampleCircles,
  samplePosts,
} from "../data/sampleData";
import {
  useCircle,
  useCirclePosts,
  useJoinCircle,
  useLeaveCircle,
} from "../hooks/useQueries";

interface CircleDetailViewProps {
  circleId: number;
  onBack: () => void;
  onCompose: () => void;
}

export function CircleDetailView({
  circleId,
  onBack,
  onCompose,
}: CircleDetailViewProps) {
  const { data: circle, isLoading: loadingCircle } = useCircle(circleId);
  const { data: posts, isLoading: loadingPosts } = useCirclePosts(circleId);
  const joinCircle = useJoinCircle();
  const leaveCircle = useLeaveCircle();

  // Fallback to sample data
  const sampleCircle =
    sampleCircles.find((c) => c.id === circleId) ?? sampleCircles[0];
  const sampleCirclePosts = samplePosts.filter((p) => p.circleId === circleId);

  const displayCircle = circle ?? sampleCircle;
  const displayPosts = posts && posts.length > 0 ? posts : sampleCirclePosts;
  const isSample = !posts;
  const isJoined = joinedCircleIds.includes(circleId);

  const handleJoin = async () => {
    try {
      await joinCircle.mutateAsync(circleId);
      toast.success(`Joined "${displayCircle.name}"`);
    } catch {
      toast.error("Could not join circle.");
    }
  };

  const handleLeave = async () => {
    try {
      await leaveCircle.mutateAsync(circleId);
      toast.success(`Left "${displayCircle.name}"`);
    } catch {
      toast.error("Could not leave circle.");
    }
  };

  return (
    <main className="flex-1 min-w-0 py-8 px-4 md:px-8 max-w-3xl mx-auto w-full">
      {/* Back */}
      <motion.button
        type="button"
        onClick={onBack}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center gap-1.5 text-xs font-sans text-muted-foreground hover:text-foreground transition-colors mb-6 group"
        aria-label="Go back"
      >
        <ArrowLeft
          size={13}
          className="group-hover:-translate-x-0.5 transition-transform"
        />
        Back
      </motion.button>

      {/* Circle header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mb-8 pb-6 border-b border-border"
      >
        {loadingCircle ? (
          <div className="animate-pulse space-y-2">
            <div className="h-7 w-48 bg-muted rounded" />
            <div className="h-4 w-80 bg-muted rounded" />
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <h1 className="font-serif text-2xl md:text-3xl text-foreground">
                    {displayCircle.name}
                  </h1>
                  {displayCircle.isPrivate && (
                    <Lock
                      size={14}
                      className="text-muted-foreground mt-1 flex-shrink-0"
                    />
                  )}
                </div>
                <p className="font-sans text-sm text-muted-foreground leading-relaxed mb-3">
                  {displayCircle.description}
                </p>
                <div className="flex items-center gap-1.5 text-xs font-sans text-muted-foreground">
                  <Users size={12} />
                  <span>{displayCircle.members.length} members</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 flex-shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onCompose}
                  className="h-8 px-3 text-xs font-sans font-medium border-border hover:border-foreground hover:bg-transparent rounded-[var(--radius)]"
                >
                  <PenLine size={12} className="mr-1.5" />
                  Write
                </Button>

                {isJoined ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={handleLeave}
                    disabled={leaveCircle.isPending}
                    className="h-8 px-3 text-xs font-sans font-medium rounded-[var(--radius)]"
                  >
                    {leaveCircle.isPending ? (
                      <Loader2 size={11} className="animate-spin" />
                    ) : (
                      "Leave"
                    )}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={handleJoin}
                    disabled={joinCircle.isPending}
                    className="h-8 px-3 text-xs font-sans font-medium bg-primary text-primary-foreground hover:bg-primary/90 rounded-[var(--radius)]"
                  >
                    {joinCircle.isPending ? (
                      <Loader2 size={11} className="animate-spin" />
                    ) : (
                      "Join"
                    )}
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </motion.div>

      {/* Posts */}
      {loadingPosts ? (
        <div className="space-y-5">
          <PostCardSkeleton />
          <SmallPostCardSkeleton />
          <SmallPostCardSkeleton />
        </div>
      ) : displayPosts.length === 0 ? (
        <div className="text-center py-16">
          <div
            className="w-12 h-px mx-auto mb-6"
            style={{ background: "oklch(var(--accent))" }}
          />
          <p className="font-serif text-lg text-foreground mb-2">Nothing yet</p>
          <p className="font-sans text-xs text-muted-foreground mb-6">
            Be the first to write something in this circle.
          </p>
          <Button
            onClick={onCompose}
            size="sm"
            className="h-9 px-5 text-xs font-sans font-medium tracking-wider uppercase bg-primary text-primary-foreground hover:bg-primary/90 rounded-[var(--radius)]"
          >
            <PenLine size={12} className="mr-1.5" />
            Write something
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          {displayPosts.map((post, index) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06, duration: 0.35 }}
            >
              <PostCard
                post={post as any}
                circleName={displayCircle.name}
                isSample={isSample}
              />
            </motion.div>
          ))}
        </div>
      )}
    </main>
  );
}
