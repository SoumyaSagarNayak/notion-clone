import { useEffect, useRef } from "react";
import { fontFamilies } from "@/lib/editorFont";
import { useCoverImage } from "@/hooks/useCoverImage";
import { useWordCount } from "@/hooks/useWordCount";
import {
  BlockNoteSchema,
  createCodeBlockSpec,
} from "@blocknote/core";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import { useTheme } from "@/components/providers/theme-provider";
import { codeBlockOptions } from "@blocknote/code-block";
import "@blocknote/core/style.css";
import "@blocknote/mantine/style.css";

const schema = BlockNoteSchema.create().extend({
  blockSpecs: {
    codeBlock: createCodeBlockSpec({
      ...codeBlockOptions,
      defaultLanguage: "typescript",
      supportedLanguages: {
        typescript: { name: "TypeScript", aliases: ["ts"] },
        javascript: { name: "JavaScript", aliases: ["js"] },
        python: { name: "Python", aliases: ["py"] },
        cpp: { name: "C++", aliases: ["cpp", "c++"] },
        java: { name: "Java" },
        rust: { name: "Rust", aliases: ["rs"] },
        go: { name: "Go" },
        sql: { name: "SQL" },
        html: { name: "HTML" },
        css: { name: "CSS" },
      },
    }),
  },
});

const MEDIA_BLOCK_TYPES = new Set(["image", "video", "audio", "file"]);

const getMediaUrls = (editor) => {
  const urls = new Set();
  editor.forEachBlock((block) => {
    if (MEDIA_BLOCK_TYPES.has(block.type)) {
      const url = block.props?.url;
      if (url && typeof url === "string" && url.trim() !== "") {
        urls.add(url);
      }
    }
    return true;
  });
  return urls;
};

export const Editor = ({
  onChange,
  initialContent,
  editable = true,
  editorFont,
  smallText = false,
  onEditorReady,
}) => {
  const { resolvedTheme } = useTheme();
  const coverImage = useCoverImage();
  const wordCount = useWordCount();
  const wrapperRef = useRef(null);
  const trackedUrlsRef = useRef(new Set());

  // Converts local files to base64 data URLs to store them inline inside the SQLite database
  const handleUpload = async (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const getWords = () => {
    let count = 0;
    editor.forEachBlock((block) => {
      if (
        block.type === "paragraph" ||
        block.type === "heading" ||
        block.type === "quote" ||
        block.type === "bulletListItem" ||
        block.type === "checkListItem" ||
        block.type === "numberedListItem" ||
        block.type === "toggleListItem"
      ) {
        const words = block.content
          .filter((c) => c.type === "text")
          .map((c) => c.text)
          .join(" ")
          .trim()
          .split(/\s+/)
          .filter((word) => /[a-zA-Z0-9]/.test(word));

        count += words.length;
      }

      if (block.type === "table") {
        block.content.rows.forEach((row) => {
          row.cells.forEach((cell) => {
            const words = cell.content
              .filter((c) => c.type === "text")
              .map((c) => c.text)
              .join(" ")
              .trim()
              .split(/\s+/)
              .filter((word) => /[a-zA-Z0-9]/.test(word));

            count += words.length;
          });
        });
      }

      return true;
    });
    wordCount.setWordCount(count);
  };

  const editor = useCreateBlockNote({
    initialContent: initialContent
      ? JSON.parse(initialContent)
      : undefined,
    uploadFile: handleUpload,
    schema,
    tables: {
      splitCells: true,
      cellBackgroundColor: true,
      cellTextColor: true,
      headers: true,
    },
  });

  useEffect(() => {
    if (editor) {
      trackedUrlsRef.current = getMediaUrls(editor);
      getWords();
    }
    if (editor && onEditorReady) {
      onEditorReady(editor);
    }
  }, [editor]);

  const handleEditorChange = () => {
    const currentUrls = getMediaUrls(editor);
    trackedUrlsRef.current = currentUrls;
    getWords();
    onChange(JSON.stringify(editor.document, null, 2));
  };

  const handleCapture = (e) => {
    if (coverImage.isOpen) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleMouseDown = (e) => {
    if (!editable || coverImage.isOpen) return;

    const blockEl = e.target.closest("[data-node-type='blockContainer']");
    if (!blockEl) return;

    const blockId = blockEl.getAttribute("data-id");
    if (!blockId) return;

    const currentBlock = editor.getBlock(blockId);
    if (!currentBlock) return;
    const prevBlock = editor.getPrevBlock(blockId);
    if (!prevBlock) return;

    if (!MEDIA_BLOCK_TYPES.has(prevBlock?.type)) return;

    e.stopPropagation();

    const view = editor._tiptapEditor.view;
    const pos = view.posAtCoords({ left: e.clientX, top: e.clientY });

    if (pos) {
      view.dispatch(
        view.state.tr.setSelection(
          view.state.selection.constructor.near(
            view.state.doc.resolve(pos.pos),
          ),
        ),
      );
    }
    editor.focus();
  };

  return (
    <div
      ref={wrapperRef}
      className="relative flex-1 shrink-0 px-0 pb-10"
      style={
        {
          "--editor-font": fontFamilies[editorFont],
          "--editor-font-size": smallText ? "15px" : "16px",
        }
      }
      onDropCapture={handleCapture}
      onDragOverCapture={handleCapture}
      onMouseDown={handleMouseDown}
    >
      <BlockNoteView
        editable={editable && !coverImage.isOpen}
        editor={editor}
        theme={resolvedTheme === "dark" ? "dark" : "light"}
        onChange={handleEditorChange}
        className="wrap-break-word"
      />
    </div>
  );
};

export default Editor;
