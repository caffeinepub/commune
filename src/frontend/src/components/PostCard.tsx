import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Clock, Heart, Lock } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Value } from "../backend.d";
import { Variant_post_essay, useLikePost } from "../hooks/useQueries";
import { formatRelativeTime } from "../lib/time";

interface SamplePost {
  id: number;
  circleId: number;
  title?: string;
  likeCount: bigint;
  contentType: Variant_post_essay;
  body: string;
  createdAt: bigint;
  author: unknown;
  readingTimeMinutes?: number;
  imageUrl?: unknown;
  _sampleAuthorName?: string;
  _sampleAuthorInitials?: string;
  _sampleCoverImage?: string;
  _sampleCircleName?: string;
}

interface PostCardProps {
  post: Value | SamplePost;
  circleName?: string;
  authorName?: string;
  authorInitials?: string;
  coverImage?: string;
  isSample?: boolean;
  onCircleClick?: (circleId: number) => void;
}

export function PostCard({
  post,
  circleName,
  authorName,
  authorInitials,
  coverImage,
  isSample = false,
  onCircleClick,
}: PostCardProps) {
  const samplePost = post as SamplePost;
  const resolvedCircleName =
    circleName ?? samplePost._sampleCircleName ?? "Circle";
  const resolvedAuthorName =
    authorName ?? samplePost._sampleAuthorName ?? "Member";
  const resolvedAuthorInitials =
    authorInitials ?? samplePost._sampleAuthorInitials ?? "M";
  const resolvedCoverImage = coverImage ?? samplePost._sampleCoverImage;

  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(Number(post.likeCount));
  const likePost = useLikePost();

  const isEssay = post.contentType === Variant_post_essay.essay;

  const handleLike = async () => {
    if (isSample) {
      setLiked((prev) => !prev);
      setLikeCount((prev) => (liked ? prev - 1 : prev + 1));
      return;
    }
    const wasLiked = liked;
    setLiked(!wasLiked);
    setLikeCount((prev) => (wasLiked ? prev - 1 : prev + 1));
    try {
      await likePost.mutateAsync({ postId: post.id, isLiked: wasLiked });
    } catch {
      setLiked(wasLiked);
      setLikeCount((prev) => (wasLiked ? prev + 1 : prev - 1));
      toast.error("Could not update like.");
    }
  };

  if (isEssay && resolvedCoverImage) {
    return (
      <EssayCard
        post={post}
        samplePost={samplePost}
        resolvedCircleName={resolvedCircleName}
        resolvedAuthorName={resolvedAuthorName}
        resolvedAuthorInitials={resolvedAuthorInitials}
        resolvedCoverImage={resolvedCoverImage}
        liked={liked}
        likeCount={likeCount}
        onLike={handleLike}
        onCircleClick={onCircleClick}
      />
    );
  }

  if (isEssay) {
    return (
      <EssayCardNoImage
        post={post}
        samplePost={samplePost}
        resolvedCircleName={resolvedCircleName}
        resolvedAuthorName={resolvedAuthorName}
        resolvedAuthorInitials={resolvedAuthorInitials}
        liked={liked}
        likeCount={likeCount}
        onLike={handleLike}
        onCircleClick={onCircleClick}
      />
    );
  }

  return (
    <SmallPostCard
      post={post}
      samplePost={samplePost}
      resolvedCircleName={resolvedCircleName}
      resolvedAuthorName={resolvedAuthorName}
      resolvedAuthorInitials={resolvedAuthorInitials}
      liked={liked}
      likeCount={likeCount}
      onLike={handleLike}
      onCircleClick={onCircleClick}
    />
  );
}

// ─── Essay Card with cover image ─────────────────────────────

interface InternalCardProps {
  post: Value | SamplePost;
  samplePost: SamplePost;
  resolvedCircleName: string;
  resolvedAuthorName: string;
  resolvedAuthorInitials: string;
  resolvedCoverImage?: string;
  liked: boolean;
  likeCount: number;
  onLike: () => void;
  onCircleClick?: (circleId: number) => void;
}

function EssayCard({
  post,
  samplePost,
  resolvedCircleName,
  resolvedAuthorName,
  resolvedAuthorInitials,
  resolvedCoverImage,
  liked,
  likeCount,
  onLike,
  onCircleClick,
}: InternalCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      className="card-hover bg-card border border-border rounded-[var(--radius)] overflow-hidden"
    >
      {/* Cover image */}
      {resolvedCoverImage && (
        <div className="aspect-[16/7] overflow-hidden">
          <img
            src={resolvedCoverImage}
            alt={samplePost.title ?? "Essay cover"}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      )}

      <div className="p-6 md:p-7">
        {/* Circle tag + Reading time */}
        <div className="flex items-center gap-3 mb-4">
          <button
            type="button"
            onClick={() => onCircleClick?.(post.circleId)}
            className="text-xs font-sans font-medium tracking-wider uppercase text-accent hover:text-accent-foreground transition-colors"
          >
            {resolvedCircleName}
          </button>
          {(post.readingTimeMinutes ?? samplePost.readingTimeMinutes) && (
            <span className="flex items-center gap-1 text-xs font-sans text-muted-foreground">
              <Clock size={11} />
              {post.readingTimeMinutes ?? samplePost.readingTimeMinutes} min
              read
            </span>
          )}
        </div>

        {/* Title */}
        {(post.title ?? samplePost.title) && (
          <h2 className="essay-title text-xl md:text-2xl text-foreground mb-3 leading-snug">
            {post.title ?? samplePost.title}
          </h2>
        )}

        {/* Body excerpt */}
        <p className="prose-excerpt font-sans text-sm text-muted-foreground leading-relaxed mb-5">
          {post.body}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Avatar className="w-7 h-7">
              <AvatarFallback className="bg-secondary text-secondary-foreground font-sans text-xs">
                {resolvedAuthorInitials}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-xs font-sans font-medium text-foreground leading-none">
                {resolvedAuthorName}
              </p>
              <p className="text-[11px] font-sans text-muted-foreground mt-0.5">
                {formatRelativeTime(post.createdAt)}
              </p>
            </div>
          </div>

          <LikeButton liked={liked} count={likeCount} onLike={onLike} />
        </div>
      </div>
    </motion.article>
  );
}

function EssayCardNoImage({
  post,
  samplePost,
  resolvedCircleName,
  resolvedAuthorName,
  resolvedAuthorInitials,
  liked,
  likeCount,
  onLike,
  onCircleClick,
}: InternalCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      className="card-hover bg-card border border-border rounded-[var(--radius)] overflow-hidden"
    >
      {/* Gold left accent line */}
      <div
        className="h-px w-full"
        style={{
          background:
            "linear-gradient(90deg, oklch(var(--accent)), transparent 60%)",
        }}
      />
      <div className="p-6 md:p-7">
        <div className="flex items-center gap-3 mb-4">
          <button
            type="button"
            onClick={() => onCircleClick?.(post.circleId)}
            className="text-xs font-sans font-medium tracking-wider uppercase text-accent hover:text-accent-foreground transition-colors"
          >
            {resolvedCircleName}
          </button>
          {(post.readingTimeMinutes ?? samplePost.readingTimeMinutes) && (
            <span className="flex items-center gap-1 text-xs font-sans text-muted-foreground">
              <Clock size={11} />
              {post.readingTimeMinutes ?? samplePost.readingTimeMinutes} min
              read
            </span>
          )}
        </div>

        {(post.title ?? samplePost.title) && (
          <h2 className="essay-title text-xl md:text-2xl text-foreground mb-3 leading-snug">
            {post.title ?? samplePost.title}
          </h2>
        )}

        <p className="prose-excerpt font-sans text-sm text-muted-foreground leading-relaxed mb-5">
          {post.body}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Avatar className="w-7 h-7">
              <AvatarFallback className="bg-secondary text-secondary-foreground font-sans text-xs">
                {resolvedAuthorInitials}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-xs font-sans font-medium text-foreground leading-none">
                {resolvedAuthorName}
              </p>
              <p className="text-[11px] font-sans text-muted-foreground mt-0.5">
                {formatRelativeTime(post.createdAt)}
              </p>
            </div>
          </div>
          <LikeButton liked={liked} count={likeCount} onLike={onLike} />
        </div>
      </div>
    </motion.article>
  );
}

function SmallPostCard({
  post,
  resolvedCircleName,
  resolvedAuthorName,
  resolvedAuthorInitials,
  liked,
  likeCount,
  onLike,
  onCircleClick,
}: InternalCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      className="card-hover bg-card border border-border rounded-[var(--radius)] p-5 md:p-6"
    >
      {/* Circle tag */}
      <button
        type="button"
        onClick={() => onCircleClick?.(post.circleId)}
        className="text-[11px] font-sans font-medium tracking-wider uppercase text-accent hover:text-accent-foreground transition-colors mb-3 block"
      >
        {resolvedCircleName}
      </button>

      {/* Body */}
      <p className="prose-excerpt font-sans text-sm text-foreground leading-relaxed mb-4">
        {post.body}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-border">
        <div className="flex items-center gap-2">
          <Avatar className="w-6 h-6">
            <AvatarFallback className="bg-secondary text-secondary-foreground font-sans text-[10px]">
              {resolvedAuthorInitials}
            </AvatarFallback>
          </Avatar>
          <span className="text-xs font-sans font-medium text-foreground">
            {resolvedAuthorName}
          </span>
          <span className="text-[11px] font-sans text-muted-foreground">
            · {formatRelativeTime(post.createdAt)}
          </span>
        </div>
        <LikeButton liked={liked} count={likeCount} onLike={onLike} small />
      </div>
    </motion.article>
  );
}

// ─── Like Button ─────────────────────────────────────────────

interface LikeButtonProps {
  liked: boolean;
  count: number;
  onLike: () => void;
  small?: boolean;
}

function LikeButton({ liked, count, onLike, small }: LikeButtonProps) {
  return (
    <button
      type="button"
      onClick={onLike}
      className={cn(
        "flex items-center gap-1.5 transition-colors group",
        liked ? "text-rose-500" : "text-muted-foreground hover:text-rose-400",
      )}
      aria-label={liked ? "Unlike post" : "Like post"}
      aria-pressed={liked}
    >
      <motion.span
        key={liked ? "liked" : "unliked"}
        animate={liked ? { scale: [1, 1.3, 1] } : {}}
        transition={{ duration: 0.3 }}
      >
        <Heart
          size={small ? 13 : 15}
          className={cn(
            "transition-all",
            liked ? "fill-rose-500 stroke-rose-500" : "fill-none",
          )}
        />
      </motion.span>
      <span className={cn("font-sans", small ? "text-[11px]" : "text-xs")}>
        {count}
      </span>
    </button>
  );
}

// ─── Skeleton Card ────────────────────────────────────────────

export function PostCardSkeleton() {
  return (
    <div className="bg-card border border-border rounded-[var(--radius)] overflow-hidden animate-pulse">
      <div className="aspect-[16/7] bg-muted" />
      <div className="p-6 space-y-3">
        <div className="flex gap-3">
          <div className="h-3 w-20 bg-muted rounded" />
          <div className="h-3 w-16 bg-muted rounded" />
        </div>
        <div className="h-6 w-3/4 bg-muted rounded" />
        <div className="h-4 w-full bg-muted rounded" />
        <div className="h-4 w-4/5 bg-muted rounded" />
        <div className="h-4 w-2/3 bg-muted rounded" />
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-muted" />
            <div className="h-3 w-24 bg-muted rounded" />
          </div>
          <div className="h-3 w-12 bg-muted rounded" />
        </div>
      </div>
    </div>
  );
}

export function SmallPostCardSkeleton() {
  return (
    <div className="bg-card border border-border rounded-[var(--radius)] p-5 animate-pulse space-y-3">
      <div className="h-3 w-16 bg-muted rounded" />
      <div className="h-4 w-full bg-muted rounded" />
      <div className="h-4 w-5/6 bg-muted rounded" />
      <div className="h-4 w-4/6 bg-muted rounded" />
      <div className="flex items-center justify-between pt-2 border-t border-border">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-muted" />
          <div className="h-3 w-20 bg-muted rounded" />
        </div>
        <div className="h-3 w-8 bg-muted rounded" />
      </div>
    </div>
  );
}
