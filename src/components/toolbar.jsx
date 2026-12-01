import { useEffect, useRef, useState } from "react";
import { useCoverImage } from "@/hooks/useCoverImage";
import { Button } from "./ui/button";
import TextareaAutosize from "react-textarea-autosize";
import { IconPicker } from "./icon-picker";
import { ImageIcon, Smile, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEditorFont } from "@/hooks/useEditorFont";
import { fontFamilies } from "@/lib/editorFont";
import { api, useMutation } from "@/lib/api";

export const Toolbar = ({ initialData, preview, editorFont }) => {
  const inputRef = useRef(null);

  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialData.title);

  const update = useMutation(api.documents.update);
  const removeIcon = useMutation(api.documents.removeIcon);

  const coverImage = useCoverImage();

  const enableInput = () => {
    if (preview) return;
    setIsEditing(true);
    inputRef.current?.focus();
  };

  const disableInput = () => {
    setIsEditing(false);
    if (value === "") {
      setValue(initialData.title || "Untitled");
    }
  };

  useEffect(() => {
    if (!isEditing) {
      setValue(initialData.title);
    }
  }, [initialData.title]);

  useEffect(() => {
    if (value === initialData.title) return;

    const timer = setTimeout(() => {
      update({
        id: initialData.id,
        title: value || "Untitled",
      });
    }, 400);

    return () => clearTimeout(timer);
  }, [value, initialData.id, initialData.title, update]);

  const onInput = (value) => {
    setValue(value);
  };

  const onKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      update({
        id: initialData.id,
        title: value || "Untitled",
      });
      setTimeout(() => {
        inputRef.current?.blur();
      }, 400);
    }
  };

  const onIconSelect = (icon) => {
    update({
      id: initialData.id,
      icon,
    });
  };

  const onRemoveIcon = () => {
    removeIcon({
      id: initialData.id,
    });
  };

  return (
    <div className="group relative pr-4 pl-4 sm:pl-8 md:pl-12">
      {!!initialData.icon && !preview && (
        <div
          className={cn(
            "group/icon relative z-10 flex w-max items-center gap-x-2",
            !initialData.coverImage && "pt-6",
            initialData.coverImage && "-mt-8",
          )}
        >
          <IconPicker onChange={onIconSelect}>
            <p className="text-6xl transition hover:opacity-75">
              {initialData.icon}
            </p>
          </IconPicker>
          <Button
            onClick={onRemoveIcon}
            className="text-muted-foreground dark:bg-dark dark:hover:bg-dark/80 rounded-full text-xs opacity-0 transition group-hover/icon:opacity-100"
            variant="outline"
            size="icon"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
      {!!initialData.icon && preview && (
        <p
          className={cn(
            "text-6xl",
            !initialData.coverImage && "pt-6",
            initialData.coverImage && "-mt-8",
          )}
        >
          {initialData.icon}
        </p>
      )}
      <div className="flex items-center gap-x-1 py-2 transition-opacity duration-200 group-hover:opacity-100 md:opacity-0">
        {!initialData.icon && !preview && (
          <IconPicker asChild onChange={onIconSelect}>
            <Button
              className="text-muted-foreground text-xs"
              variant="outline"
              size="sm"
            >
              <Smile className="mr-2 h-4 w-4" />
              Add icon
            </Button>
          </IconPicker>
        )}
        {!initialData.coverImage && !preview && (
          <Button
            onClick={() => coverImage.onOpen(initialData.id)}
            className="text-muted-foreground text-xs"
            variant="outline"
            size="sm"
          >
            <ImageIcon className="mr-2 h-4 w-4" />
            Add Cover
          </Button>
        )}
      </div>

      <TextareaAutosize
        ref={inputRef}
        placeholder="Untitled"
        spellCheck="false"
        onBlur={disableInput}
        onFocus={() => setIsEditing(true)}
        onKeyDown={onKeyDown}
        value={value}
        disabled={preview}
        onChange={(e) => onInput(e.target.value)}
        style={{ fontFamily: fontFamilies[editorFont] }}
        className={cn(
          "w-full resize-none bg-transparent font-bold wrap-break-word outline-hidden",
          "text-[#3F3F3F] placeholder:text-gray-300 disabled:cursor-default dark:text-[#CFCFCF]",
          !isEditing && "cursor-pointer",
          initialData.smallText
            ? "text-2xl sm:text-3xl md:text-4xl"
            : "text-3xl sm:text-4xl md:text-5xl",
        )}
      />
    </div>
  );
};
export default Toolbar;
