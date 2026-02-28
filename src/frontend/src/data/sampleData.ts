import type { Value, View } from "../backend.d";
import { Variant_post_essay } from "../hooks/useQueries";

// ─── Sample Circles ───────────────────────────────────────────

export const sampleCircles: View[] = [
  {
    id: 1001,
    name: "Slow Philosophy",
    description:
      "Long-form reflections on how we live, what we value, and the examined life. A space for deliberate thought over reactive discourse.",
    members: [],
    owner: {} as any,
    createdAt: BigInt(Date.now() * 1_000_000),
    isPrivate: false,
  },
  {
    id: 1002,
    name: "Craft & Making",
    description:
      "For those who build with their hands and minds. Woodworking, ceramics, cooking, code — the joy of making things well.",
    members: [],
    owner: {} as any,
    createdAt: BigInt(Date.now() * 1_000_000),
    isPrivate: false,
  },
  {
    id: 1003,
    name: "Architecture & Space",
    description:
      "How built environments shape human experience. From brutalist icons to intimate interiors and everything in between.",
    members: [],
    owner: {} as any,
    createdAt: BigInt(Date.now() * 1_000_000),
    isPrivate: false,
  },
  {
    id: 1004,
    name: "Quiet Finance",
    description:
      "Thoughtful discussions about money, wealth-building, and financial independence. No noise, no hype — just signal.",
    members: [],
    owner: {} as any,
    createdAt: BigInt(Date.now() * 1_000_000),
    isPrivate: true,
  },
  {
    id: 1005,
    name: "Literary Notes",
    description:
      "A circle for serious readers. Essays on books, authors, and the art of reading deeply in a distracted world.",
    members: [],
    owner: {} as any,
    createdAt: BigInt(Date.now() * 1_000_000),
    isPrivate: false,
  },
  {
    id: 1006,
    name: "The Art of Travel",
    description:
      "Slow travel, meaningful destinations, and the philosophy of going somewhere with intention rather than efficiency.",
    members: [],
    owner: {} as any,
    createdAt: BigInt(Date.now() * 1_000_000),
    isPrivate: false,
  },
];

// ─── Sample Posts ─────────────────────────────────────────────

export const samplePosts: (Value & {
  _sampleAuthorName: string;
  _sampleAuthorInitials: string;
  _sampleCoverImage?: string;
  _sampleCircleName: string;
})[] = [
  {
    id: 9001,
    circleId: 1001,
    title: "The Tyranny of Productivity and the Radical Act of Stillness",
    likeCount: BigInt(142),
    contentType: Variant_post_essay.essay,
    body: `We live in an age that has mistaken busyness for worth. Every moment unscheduled feels like a moral failing — a gap in the ledger of our lives that must be filled with output, achievement, optimization. We have built entire industries around the premise that our fundamental problem is idleness, and that the cure is perpetual motion.

But what if the premise is wrong? What if the most profound things about being human require exactly the kind of slow, purposeless time we are now so desperate to eliminate? Aristotle called it scholē — that quality of deliberate rest that preceded all genuine philosophical thought. Not vacation, not recovery, but a particular kind of open attention that is simply incompatible with a full schedule.

I want to argue for a more radical position: that stillness is not a luxury for those who have earned the right to stop, but a prerequisite for the kind of thinking that makes stopping worthwhile in the first place.`,
    createdAt: BigInt((Date.now() - 1000 * 60 * 60 * 5) * 1_000_000),
    author: {} as any,
    readingTimeMinutes: 12,
    imageUrl: undefined,
    _sampleAuthorName: "Margaux Delacroix",
    _sampleAuthorInitials: "MD",
    _sampleCoverImage: "/assets/generated/essay-cover-1.dim_1200x800.jpg",
    _sampleCircleName: "Slow Philosophy",
  },
  {
    id: 9002,
    circleId: 1003,
    title: "Brutalism as Empathy: What Concrete Can Teach Us About Care",
    likeCount: BigInt(89),
    contentType: Variant_post_essay.essay,
    body: `The common critique of brutalist architecture is that it is cold, that it fails the human beings who must inhabit it. This critique is not entirely wrong, but it misses something essential about the movement's original aspirations — and about what our discomfort with it reveals about ourselves.

Brutalism emerged from a profound idealism. The architects who poured their vision into exposed concrete — Smithson, Le Corbusier, Lasdun — were not indifferent to human experience. They were, in many cases, deeply committed to it. They believed that honest material, stripped of ornamental pretense, would create a more truthful relationship between building and inhabitant.`,
    createdAt: BigInt((Date.now() - 1000 * 60 * 60 * 12) * 1_000_000),
    author: {} as any,
    readingTimeMinutes: 8,
    imageUrl: undefined,
    _sampleAuthorName: "Sebastiano Ricci",
    _sampleAuthorInitials: "SR",
    _sampleCoverImage: "/assets/generated/essay-cover-2.dim_1200x800.jpg",
    _sampleCircleName: "Architecture & Space",
  },
  {
    id: 9003,
    circleId: 1001,
    title: "On the practice of keeping a handwritten journal",
    likeCount: BigInt(56),
    contentType: Variant_post_essay.post,
    body: "Three years in, and I've filled eleven notebooks. What I didn't expect was how the act of writing by hand would change not just what I noticed, but what I thought. There's a friction to the pen that slows you down in ways that are, unexpectedly, clarifying. You can't type faster than you think. With a pen, thinking catches up.",
    createdAt: BigInt((Date.now() - 1000 * 60 * 60 * 2) * 1_000_000),
    author: {} as any,
    readingTimeMinutes: undefined,
    imageUrl: undefined,
    _sampleAuthorName: "Priya Nair",
    _sampleAuthorInitials: "PN",
    _sampleCoverImage: undefined,
    _sampleCircleName: "Slow Philosophy",
  },
  {
    id: 9004,
    circleId: 1002,
    title: "Notes from a month of learning to throw pottery",
    likeCount: BigInt(73),
    contentType: Variant_post_essay.post,
    body: "The clay does not care about your intentions. This is the first lesson of the wheel. You can want a beautiful bowl with tremendous sincerity, and the clay will still collapse if your hands aren't centered. There is no negotiating with physics. I find this — surprisingly — comforting.",
    createdAt: BigInt((Date.now() - 1000 * 60 * 60 * 28) * 1_000_000),
    author: {} as any,
    readingTimeMinutes: undefined,
    imageUrl: undefined,
    _sampleAuthorName: "Otto Kirchner",
    _sampleAuthorInitials: "OK",
    _sampleCoverImage: undefined,
    _sampleCircleName: "Craft & Making",
  },
  {
    id: 9005,
    circleId: 1005,
    title: "Why I Re-Read: The Case for Returning to Difficult Books",
    likeCount: BigInt(118),
    contentType: Variant_post_essay.essay,
    body: `There is a peculiar shame that attaches to re-reading in our culture of consumption. To re-read is to forgo novelty — and novelty is what we have decided to value. But the books that have mattered most to me are the ones I have returned to at different ages and found, somehow, to be different books.

Proust at twenty-two is a book about memory and time. Proust at thirty-five is a book about grief and the impossibility of possessing what you love. The text has not changed. I have. This is not a minor distinction — it is the whole argument for re-reading. Some books are not companions for a moment but for a life.`,
    createdAt: BigInt((Date.now() - 1000 * 60 * 60 * 48) * 1_000_000),
    author: {} as any,
    readingTimeMinutes: 7,
    imageUrl: undefined,
    _sampleAuthorName: "Celeste Vance",
    _sampleAuthorInitials: "CV",
    _sampleCoverImage: "/assets/generated/essay-cover-3.dim_1200x800.jpg",
    _sampleCircleName: "Literary Notes",
  },
  {
    id: 9006,
    circleId: 1006,
    title: "Two weeks in Oaxaca with no itinerary",
    likeCount: BigInt(41),
    contentType: Variant_post_essay.post,
    body: "I arrived with a single booking: the first night's hotel. Everything else I left to each morning's conversation with myself. What I discovered is that the best days had no agenda beyond a direction — toward the market, toward the hills, toward wherever the smell of smoke and copal led me.",
    createdAt: BigInt((Date.now() - 1000 * 60 * 60 * 72) * 1_000_000),
    author: {} as any,
    readingTimeMinutes: undefined,
    imageUrl: undefined,
    _sampleAuthorName: "Amara Osei",
    _sampleAuthorInitials: "AO",
    _sampleCoverImage: undefined,
    _sampleCircleName: "The Art of Travel",
  },
];

// User's joined circles (simulated)
export const joinedCircleIds = [1001, 1002, 1005];
