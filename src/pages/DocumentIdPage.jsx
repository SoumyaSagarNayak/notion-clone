import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { useTheme } from "@/components/providers/theme-provider";

import { Cover } from "@/components/cover";
import { Toolbar } from "@/components/toolbar";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import Editor from "@/components/editor";

import { api, useMutation, useQuery } from "@/lib/api";
import { TableOfContents } from "@/components/table-of-contents";
import { useEditorFont } from "@/hooks/useEditorFont";

export const DocumentIdPage = () => {
  const { documentId } = useParams();
  const [editor, setEditor] = useState(null);
  const { resolvedTheme } = useTheme();
  const saveTimerRef = useRef(null);
  const pendingContentRef = useRef(null);

  const doc = useQuery(api.documents.getById, {
    documentId: documentId,
  });

  const { editorFont, isFontLoading } = useEditorFont({ enabled: true });
  const update = useMutation(api.documents.update);
  const updateContent = useMutation(api.documents.update, { skipRefresh: true });

  useEffect(() => {
    if (!doc) return;

    const defaultFavicon = "/logo.png";

    window.document.title = `${doc.title || "Untitled"} | S-Notion`;

    const link = window.document.querySelector(
      "link[rel~='icon']",
    );
    if (link) {
      link.href = doc.icon
        ? `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text x='50%' y='50%' dominant-baseline='central' text-anchor='middle' font-size='100'>${doc.icon}</text></svg>`
        : defaultFavicon;
    }

    return () => {
      window.document.title = "S-Notion";
      if (link) link.href = defaultFavicon;
    };
  }, [doc?.title, doc?.icon, resolvedTheme, documentId]);

  useEffect(() => {
    if (!doc) return;
    if (doc.editorFont === editorFont) return;

    update({
      id: documentId,
      editorFont,
    });
  }, [doc, editorFont, documentId, update]);

  const activeFont = doc?.editorFont ?? editorFont;
  const isFullWidth = doc?.fullWidth ?? true;
  const isSmallText = doc?.smallText ?? false;
  const showToc = doc?.showToc ?? true;

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        if (pendingContentRef.current !== null) {
          api.documents
            .update({ id: documentId, content: pendingContentRef.current })
            .catch(console.error);
          pendingContentRef.current = null;
        }
      }
    };
  }, [documentId]);

  const onChange = useCallback(
    (content) => {
      pendingContentRef.current = content;
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = setTimeout(() => {
        const latest = pendingContentRef.current;
        pendingContentRef.current = null;
        saveTimerRef.current = null;
        if (latest !== null) {
          updateContent({
            id: documentId,
            content: latest,
          });
        }
      }, 500);
    },
    [documentId, updateContent],
  );

  if (doc === undefined || isFontLoading) {
    return (
      <div>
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
      <div className="flex h-full flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-muted-foreground text-base font-medium">
          Document not found or you don&apos;t have access.
        </p>
        <Button asChild variant="outline" size="sm">
          <Link to="/documents">Back to workspace</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="pb-35">
      <Cover url={doc.coverImage} />
      <div
        className={`relative mx-auto px-2 sm:px-6 md:w-[90%] md:px-0 ${
          !isFullWidth ? "max-w-200" : ""
        }`}
      >
        <Toolbar initialData={doc} editorFont={activeFont} />
        <Editor
          key={documentId}
          onChange={onChange}
          initialContent={doc.content}
          smallText={isSmallText}
          onEditorReady={setEditor}
          editorFont={activeFont}
          editable={true}
        />
        {showToc && <TableOfContents editor={editor} />}
      </div>
    </div>
  );
};
export default DocumentIdPage;
