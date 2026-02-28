import { PenLine } from "lucide-react";
import { motion } from "motion/react";
import {
  PostCard,
  PostCardSkeleton,
  SmallPostCardSkeleton,
} from "../components/PostCard";
import { samplePosts } from "../data/sampleData";
import { useUserFeed } from "../hooks/useQueries";

interface FeedViewProps {
  onNavigateToCircle: (circleId: number) => void;
  onCompose: () => void;
}

export function FeedView({ onNavigateToCircle, onCompose }: FeedViewProps) {
  const { data: feedPosts, isLoading } = useUserFeed();

  // Use real feed when available and non-empty, otherwise fall back to samples
  const posts = feedPosts && feedPosts.length > 0 ? feedPosts : samplePosts;
  const isSample = !feedPosts || feedPosts.length === 0;

  return (
    <main className="flex-1 min-w-0 py-8 px-4 md:px-8 max-w-3xl mx-auto w-full">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="flex items-center justify-between mb-8"
      >
        <div>
          <h1 className="font-serif text-2xl text-foreground mb-1">
            Your Feed
          </h1>
          <p className="font-sans text-xs text-muted-foreground tracking-wide">
            From circles you follow
          </p>
        </div>
        <button
          type="button"
          onClick={onCompose}
          className="hidden sm:flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-xs font-sans font-medium tracking-wider uppercase rounded-[var(--radius)] hover:bg-primary/90 transition-colors"
        >
          <PenLine size={13} />
          Write
        </button>
      </motion.div>

      {/* Loading state */}
      {isLoading && (
        <div className="space-y-6">
          <PostCardSkeleton />
          <SmallPostCardSkeleton />
          <PostCardSkeleton />
          <SmallPostCardSkeleton />
        </div>
      )}

      {/* Posts */}
      {!isLoading && (
        <div className="space-y-5">
          {posts.map((post, index) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: index * 0.07,
                duration: 0.4,
                ease: [0.25, 0.1, 0.25, 1],
              }}
            >
              <PostCard
                post={post as any}
                isSample={isSample}
                onCircleClick={onNavigateToCircle}
              />
            </motion.div>
          ))}

          {/* CTA if sample data */}
          {isSample && !isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-4 p-5 border border-dashed border-border rounded-[var(--radius)] text-center"
            >
              <p className="font-sans text-xs text-muted-foreground leading-relaxed">
                Sample content shown above. Join some circles to see real posts
                here.
              </p>
            </motion.div>
          )}
        </div>
      )}
    </main>
  );
}
