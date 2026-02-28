import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useCreateCircle } from "../hooks/useQueries";

interface CreateCircleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateCircleModal({
  open,
  onOpenChange,
}: CreateCircleModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const createCircle = useCreateCircle();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await createCircle.mutateAsync({
        name: name.trim(),
        description: description.trim(),
        isPrivate,
      });
      toast.success(`"${name}" created.`);
      setName("");
      setDescription("");
      setIsPrivate(false);
      onOpenChange(false);
    } catch {
      toast.error("Could not create circle. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-full font-sans rounded-[var(--radius)] border-border bg-card">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl text-foreground">
            Create a Circle
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-sans font-medium tracking-wider uppercase text-muted-foreground">
              Name
            </Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Slow Philosophy"
              maxLength={60}
              required
              className="h-10 bg-background border-border font-sans text-sm rounded-[var(--radius)] focus-visible:ring-accent/40"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-sans font-medium tracking-wider uppercase text-muted-foreground">
              Description
            </Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What will members discuss here?"
              rows={3}
              maxLength={280}
              className="bg-background border-border font-sans text-sm resize-none rounded-[var(--radius)] focus-visible:ring-accent/40"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 bg-secondary rounded-[var(--radius)] border border-border">
            <div>
              <p className="font-sans text-sm font-medium text-foreground">
                Private Circle
              </p>
              <p className="font-sans text-xs text-muted-foreground mt-0.5">
                Only invited members can join
              </p>
            </div>
            <Switch
              checked={isPrivate}
              onCheckedChange={setIsPrivate}
              className="data-[state=checked]:bg-primary"
            />
          </div>

          <Button
            type="submit"
            disabled={!name.trim() || createCircle.isPending}
            className="w-full h-10 font-sans text-sm font-medium tracking-wider uppercase bg-primary text-primary-foreground hover:bg-primary/90 rounded-[var(--radius)]"
          >
            {createCircle.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            Create Circle
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
