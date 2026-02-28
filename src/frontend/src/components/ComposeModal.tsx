import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ImagePlus, Loader2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import { sampleCircles } from "../data/sampleData";
import { Variant_post_essay, useCreatePost } from "../hooks/useQueries";
import { usePublicCircles } from "../hooks/useQueries";
import { estimateReadingTime } from "../lib/time";

interface ComposeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultCircleId?: number;
}

export function ComposeModal({
  open,
  onOpenChange,
  defaultCircleId,
}: ComposeModalProps) {
  const { data: circles } = usePublicCircles();
  const createPost = useCreatePost();

  const displayCircles =
    circles && circles.length > 0 ? circles : sampleCircles;

  // Post state
  const [postCircleId, setPostCircleId] = useState<string>(
    defaultCircleId?.toString() ?? "",
  );
  const [postBody, setPostBody] = useState("");

  // Essay state
  const [essayCircleId, setEssayCircleId] = useState<string>(
    defaultCircleId?.toString() ?? "",
  );
  const [essayTitle, setEssayTitle] = useState("");
  const [essayBody, setEssayBody] = useState("");
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [coverImagePreview, setCoverImagePreview] = useState<string | null>(
    null,
  );

  const essayReadingTime = essayBody ? estimateReadingTime(essayBody) : null;

  const handleCoverImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverImageFile(file);
    const url = URL.createObjectURL(file);
    setCoverImagePreview(url);
  };

  const removeCoverImage = () => {
    setCoverImageFile(null);
    if (coverImagePreview) URL.revokeObjectURL(coverImagePreview);
    setCoverImagePreview(null);
  };

  const handleSubmitPost = async () => {
    if (!postBody.trim() || !postCircleId) return;
    const circleId = Number(postCircleId);

    // Sample mode — just show success
    if (displayCircles === sampleCircles) {
      toast.success("Post published.");
      setPostBody("");
      onOpenChange(false);
      return;
    }

    try {
      await createPost.mutateAsync({
        circleId,
        contentType: Variant_post_essay.post,
        title: null,
        body: postBody.trim(),
        imageUrl: null,
        readingTimeMinutes: null,
      });
      toast.success("Post published.");
      setPostBody("");
      onOpenChange(false);
    } catch {
      toast.error("Could not publish. Please try again.");
    }
  };

  const handleSubmitEssay = async () => {
    if (!essayBody.trim() || !essayCircleId || !essayTitle.trim()) return;
    const circleId = Number(essayCircleId);

    // Sample mode
    if (displayCircles === sampleCircles) {
      toast.success("Essay published.");
      setEssayTitle("");
      setEssayBody("");
      removeCoverImage();
      onOpenChange(false);
      return;
    }

    try {
      let imageBlob: ExternalBlob | null = null;
      if (coverImageFile) {
        const bytes = new Uint8Array(await coverImageFile.arrayBuffer());
        imageBlob = ExternalBlob.fromBytes(bytes);
      }

      await createPost.mutateAsync({
        circleId,
        contentType: Variant_post_essay.essay,
        title: essayTitle.trim(),
        body: essayBody.trim(),
        imageUrl: imageBlob,
        readingTimeMinutes: essayReadingTime,
      });
      toast.success("Essay published.");
      setEssayTitle("");
      setEssayBody("");
      removeCoverImage();
      onOpenChange(false);
    } catch {
      toast.error("Could not publish. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-full font-sans rounded-[var(--radius)] border-border bg-card p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="font-serif text-xl text-foreground">
            Write something
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="post" className="mt-4">
          <div className="px-6">
            <TabsList className="bg-secondary border border-border rounded-[var(--radius)] h-9 p-0.5 gap-0.5">
              <TabsTrigger
                value="post"
                className="font-sans text-xs font-medium px-4 h-8 rounded-[calc(var(--radius)-1px)] data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs"
              >
                Post
              </TabsTrigger>
              <TabsTrigger
                value="essay"
                className="font-sans text-xs font-medium px-4 h-8 rounded-[calc(var(--radius)-1px)] data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs"
              >
                Essay
              </TabsTrigger>
            </TabsList>
          </div>

          {/* ── Post tab ── */}
          <TabsContent value="post" className="px-6 pb-6 pt-4 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-sans font-medium tracking-wider uppercase text-muted-foreground">
                Circle
              </Label>
              <Select value={postCircleId} onValueChange={setPostCircleId}>
                <SelectTrigger className="h-10 bg-background border-border rounded-[var(--radius)] font-sans text-sm">
                  <SelectValue placeholder="Select a circle…" />
                </SelectTrigger>
                <SelectContent className="font-sans rounded-[var(--radius)] border-border">
                  {displayCircles.map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-sans font-medium tracking-wider uppercase text-muted-foreground">
                Your thought
              </Label>
              <Textarea
                value={postBody}
                onChange={(e) => setPostBody(e.target.value)}
                placeholder="What's on your mind?"
                rows={5}
                maxLength={2000}
                className="bg-background border-border font-sans text-sm resize-none rounded-[var(--radius)] focus-visible:ring-accent/40"
              />
              <p className="text-right text-xs text-muted-foreground">
                {postBody.length} / 2000
              </p>
            </div>

            <Button
              onClick={handleSubmitPost}
              disabled={
                !postBody.trim() || !postCircleId || createPost.isPending
              }
              className="w-full h-10 font-sans text-sm font-medium tracking-wider uppercase bg-primary text-primary-foreground hover:bg-primary/90 rounded-[var(--radius)]"
            >
              {createPost.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Publish Post
            </Button>
          </TabsContent>

          {/* ── Essay tab ── */}
          <TabsContent value="essay" className="px-6 pb-6 pt-4 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-sans font-medium tracking-wider uppercase text-muted-foreground">
                Circle
              </Label>
              <Select value={essayCircleId} onValueChange={setEssayCircleId}>
                <SelectTrigger className="h-10 bg-background border-border rounded-[var(--radius)] font-sans text-sm">
                  <SelectValue placeholder="Select a circle…" />
                </SelectTrigger>
                <SelectContent className="font-sans rounded-[var(--radius)] border-border">
                  {displayCircles.map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-sans font-medium tracking-wider uppercase text-muted-foreground">
                Title
              </Label>
              <Input
                value={essayTitle}
                onChange={(e) => setEssayTitle(e.target.value)}
                placeholder="A compelling title for your essay"
                maxLength={120}
                className="h-10 bg-background border-border font-serif text-base rounded-[var(--radius)] focus-visible:ring-accent/40"
              />
            </div>

            {/* Cover image upload */}
            <div className="space-y-1.5">
              <Label className="text-xs font-sans font-medium tracking-wider uppercase text-muted-foreground">
                Cover Image{" "}
                <span className="normal-case tracking-normal font-normal ml-1">
                  (optional)
                </span>
              </Label>
              {coverImagePreview ? (
                <div className="relative aspect-[16/6] rounded-[var(--radius)] overflow-hidden border border-border">
                  <img
                    src={coverImagePreview}
                    alt="Cover preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={removeCoverImage}
                    className="absolute top-2 right-2 w-7 h-7 bg-foreground/80 text-background rounded-full flex items-center justify-center hover:bg-foreground transition-colors"
                    aria-label="Remove cover image"
                  >
                    <X size={13} />
                  </button>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2 aspect-[16/4] border border-dashed border-border rounded-[var(--radius)] cursor-pointer hover:border-accent/50 hover:bg-secondary/30 transition-all">
                  <ImagePlus size={16} className="text-muted-foreground" />
                  <span className="text-xs font-sans text-muted-foreground">
                    Upload cover image
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleCoverImageChange}
                  />
                </label>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-sans font-medium tracking-wider uppercase text-muted-foreground">
                  Body
                </Label>
                {essayReadingTime && (
                  <span className="text-xs font-sans text-muted-foreground">
                    ~{essayReadingTime} min read
                  </span>
                )}
              </div>
              <Textarea
                value={essayBody}
                onChange={(e) => setEssayBody(e.target.value)}
                placeholder="Begin writing your essay…"
                rows={10}
                className="bg-background border-border font-sans text-sm resize-none rounded-[var(--radius)] leading-relaxed focus-visible:ring-accent/40"
              />
            </div>

            <Button
              onClick={handleSubmitEssay}
              disabled={
                !essayBody.trim() ||
                !essayCircleId ||
                !essayTitle.trim() ||
                createPost.isPending
              }
              className="w-full h-10 font-sans text-sm font-medium tracking-wider uppercase bg-primary text-primary-foreground hover:bg-primary/90 rounded-[var(--radius)]"
            >
              {createPost.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Publish Essay
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
