import { useUser } from "@clerk/clerk-react";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { useMutation, api } from "@/lib/api";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export const DocumentsPage = () => {
  const { user } = useUser();
  const navigate = useNavigate();
  const create = useMutation(api.documents.create);

  const onCreate = () => {
    const promise = create({ title: "Untitled" }).then((document) => {
      if (document && document.id) {
        navigate(`/documents/${document.id}`);
      }
    });

    toast.promise(promise, {
      loading: "Creating a new note....",
      success: "New note created!",
      error: "Failed to create a new note.",
    });
  };

  return (
    <div className="flex h-full flex-col items-center justify-center space-y-5 px-4 text-center">
      <img
        src="/empty.svg"
        alt="empty"
        className="size-52 sm:size-64 md:size-72 dark:hidden"
      />
      <img
        src="/empty-dark.svg"
        alt="empty"
        className="hidden size-52 sm:size-64 md:size-72 dark:block"
      />
      <div className="space-y-1.5">
        <h2 className="text-xl font-semibold tracking-tight">
          Welcome to {user?.firstName ? `${user.firstName}'s` : "your"} S-Notion
        </h2>
        <p className="text-muted-foreground text-sm">
          Capture your thoughts, organize projects, and share notes effortlessly.
        </p>
      </div>
      <Button onClick={onCreate} className="transition-all">
        <PlusCircle className="mr-2 h-4 w-4" />
        Create a note
      </Button>
      <div className="text-muted-foreground/70 hidden items-center gap-4 pt-2 text-xs md:flex">
        <span>
          <kbd className="bg-muted rounded border px-1.5 py-0.5 font-mono text-[10px]">
            Ctrl + K
          </kbd>{" "}
          Quick search
        </span>
        <span>
          <kbd className="bg-muted rounded border px-1.5 py-0.5 font-mono text-[10px]">
            Ctrl + \
          </kbd>{" "}
          Toggle sidebar
        </span>
      </div>
    </div>
  );
};
export default DocumentsPage;
