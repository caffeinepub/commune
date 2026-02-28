import { Compass } from "lucide-react";
import { motion } from "motion/react";
import { CircleCard, CircleCardSkeleton } from "../components/CircleCard";
import { sampleCircles } from "../data/sampleData";
import { usePublicCircles } from "../hooks/useQueries";

interface DiscoverViewProps {
  onViewCircle: (circleId: number) => void;
}

export function DiscoverView({ onViewCircle }: DiscoverViewProps) {
  const { data: circles, isLoading } = usePublicCircles();

  const displayCircles =
    circles && circles.length > 0 ? circles : sampleCircles;
  const isSample = !circles || circles.length === 0;

  return (
    <main className="flex-1 min-w-0 py-8 px-4 md:px-8 max-w-5xl mx-auto w-full">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-1">
          <Compass size={20} className="text-muted-foreground" />
          <h1 className="font-serif text-2xl text-foreground">
            Discover Circles
          </h1>
        </div>
        <p className="font-sans text-xs text-muted-foreground tracking-wide ml-8">
          Communities built around deep, meaningful topics
        </p>
      </motion.div>

      {/* Loading state */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {["a", "b", "c", "d", "e", "f"].map((k) => (
            <CircleCardSkeleton key={k} />
          ))}
        </div>
      )}

      {/* Circles grid */}
      {!isLoading && (
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          initial="hidden"
          animate="visible"
          variants={{
            visible: {
              transition: { staggerChildren: 0.06 },
            },
            hidden: {},
          }}
        >
          {displayCircles.map((circle) => (
            <CircleCard
              key={circle.id}
              circle={circle}
              isSample={isSample}
              onViewCircle={onViewCircle}
            />
          ))}
        </motion.div>
      )}

      {/* Sample notice */}
      {isSample && !isLoading && (
        <p className="mt-6 text-center text-xs font-sans text-muted-foreground">
          Sample circles shown. Real circles will appear once the community
          grows.
        </p>
      )}
    </main>
  );
}
