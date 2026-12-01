import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCoverImage } from "@/hooks/useCoverImage";
import { api, useMutation } from "@/lib/api";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const COVER_COLORS = [
  "#f87171",
  "#fb923c",
  "#fbbf24",
  "#a3e635",
  "#34d399",
  "#22d3ee",
  "#60a5fa",
  "#a78bfa",
  "#f472b6",
  "#94a3b8",
  "#1e293b",
  "#ffffff",
  "linear-gradient(135deg, #f87171, #fb923c)",
  "linear-gradient(135deg, #fbbf24, #a3e635)",
  "linear-gradient(135deg, #34d399, #22d3ee)",
  "linear-gradient(135deg, #60a5fa, #a78bfa)",
  "linear-gradient(135deg, #f472b6, #fb923c)",
  "linear-gradient(135deg, #a78bfa, #60a5fa)",
  "linear-gradient(135deg, #1e293b, #475569)",
  "linear-gradient(135deg, #f87171, #a78bfa)",
];

export const CoverImageModal = () => {
  const location = useLocation();
  const [urlInput, setUrlInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const update = useMutation(api.documents.update);
  const coverImage = useCoverImage();

  const documentId =
    coverImage.documentId ||
    location.pathname.match(/^\/documents\/([^/]+)/)?.[1];

  const onClose = () => {
    setUrlInput("");
    setIsSubmitting(false);
    coverImage.onClose();
  };

  const onSubmitLink = async (e) => {
    e.preventDefault();
    if (!urlInput.trim() || !documentId) return;

    setIsSubmitting(true);
    try {
      await update({
        id: documentId,
        coverImage: urlInput.trim(),
      });
      onClose();
    } catch (err) {
      toast.error("Failed to update cover image");
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSelectColor = async (color) => {
    if (!documentId) return;
    setIsSubmitting(true);
    try {
      await update({
        id: documentId,
        coverImage: color,
      });
      onClose();
    } catch (err) {
      toast.error("Failed to set cover color");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={coverImage.isOpen} onOpenChange={coverImage.onClose}>
      <DialogTitle>
        <span className="sr-only">Change Cover Image</span>
      </DialogTitle>
      <DialogContent className="dark:bg-dark">
        <DialogHeader>
          <h2 className="text-center text-lg font-semibold">Cover Image</h2>
        </DialogHeader>
        <DialogDescription className="sr-only">
          Link an external image URL or choose a color/gradient for your document.
        </DialogDescription>
        <Tabs defaultValue="link">
          <TabsList className="w-full">
            <TabsTrigger value="link" className="flex-1">
              Link
            </TabsTrigger>
            <TabsTrigger value="colors" className="flex-1">
              Colors & Gradients
            </TabsTrigger>
          </TabsList>
          <TabsContent value="link">
            <form onSubmit={onSubmitLink} className="space-y-4 py-4">
              <div className="flex flex-col space-y-1.5">
                <Input
                  placeholder="Paste an image URL (e.g. from Unsplash)..."
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
              <div className="flex justify-end">
                <Button type="submit" size="sm" disabled={isSubmitting || !urlInput.trim()}>
                  {isSubmitting ? "Saving..." : "Submit"}
                </Button>
              </div>
            </form>
          </TabsContent>
          <TabsContent value="colors">
            <div className="grid grid-cols-4 gap-2 p-2 sm:grid-cols-5">
              {COVER_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Select cover ${color}`}
                  onClick={() => onSelectColor(color)}
                  disabled={isSubmitting}
                  className={cn(
                    "border-border h-14 w-full rounded-md border transition-transform hover:scale-105 hover:shadow-md",
                    coverImage.url === color &&
                      "ring-primary ring-2 ring-offset-2",
                  )}
                  style={{ background: color }}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
export default CoverImageModal;
