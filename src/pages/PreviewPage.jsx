import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Globe } from "lucide-react";
import { Cover } from "@/components/cover";
import { Toolbar } from "@/components/toolbar";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";
import { Logo } from "@/components/landing/Logo";
import Editor from "@/components/editor";
import { api, useQuery } from "@/lib/api";

export const PreviewPage = () => {
  const { documentId } = useParams();

  const doc = useQuery(api.documents.getById, {
    documentId: documentId,
  });

  useEffect(() => {
    if (!doc) return;
    const defaultFavicon = "/logo.png";
    window.document.title = `${doc.title || "Untitled"} | S-Notion`;
    const link = window.document.querySelector("link[rel~='icon']");
    if (link) {
      link.href = doc.icon
        ? `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text x='50%' y='50%' dominant-baseline='central' text-anchor='middle' font-size='100'>${doc.icon}</text></svg>`
        : defaultFavicon;
    }
    return () => {
      window.document.title = "S-Notion";
      if (link) link.href = defaultFavicon;
    };
  }, [doc?.title, doc?.icon, documentId]);

  if (doc === undefined) {
    return (
      <div className="dark:bg-dark min-h-full">
        <Cover.Skeleton />
        <div className="mx-auto mt-10 px-4 md:max-w-3xl lg:max-w-4xl">
          <div className="space-y-4 pt-4 md:pl-8">
            <Skeleton className="h-14 w-1/2" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-4 w-3/5" />
          </div>
        </div>
      </div>
    );
  }

  if (doc === null) {
    return (
      <div className="dark:bg-dark flex h-full flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-muted-foreground text-base font-medium">
          This note is private or no longer exists.
        </p>
        <Button asChild variant="outline" size="sm">
          <Link to="/">Go to S-Notion</Link>
        </Button>
      </div>
    );
  }

  const isFullWidth = doc.fullWidth ?? false;
  const isSmallText = doc.smallText ?? false;

  return (
    <div className="dark:bg-dark min-h-full pb-40">
      <header className="bg-background/85 dark:bg-dark/85 border-border/40 sticky top-0 z-40 flex items-center justify-between border-b px-4 py-2.5 backdrop-blur-md sm:px-6">
        <Link to="/" className="transition-opacity hover:opacity-80">
          <Logo />
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-muted-foreground hidden items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs sm:inline-flex">
            <Globe className="h-3 w-3 text-sky-500" />
            Published
          </span>
          <ModeToggle />
        </div>
      </header>
      <Cover preview url={doc.coverImage} />
      <div
        className={`mx-auto px-2 sm:px-6 md:px-0 ${
          isFullWidth ? "md:w-[90%]" : "md:max-w-3xl lg:max-w-4xl"
        }`}
      >
        <Toolbar
          preview
          initialData={doc}
          editorFont={doc.editorFont ?? "default"}
        />
        <Editor
          key={documentId}
          editable={false}
          initialContent={doc.content}
          smallText={isSmallText}
          editorFont={doc.editorFont ?? "default"}
        />
      </div>
    </div>
  );
};
export default PreviewPage;
