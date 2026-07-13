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
    <div className="flex h-full flex-col items-center justify-center space-y-4">
      <img
        src="/empty.svg"
        alt="empty"
        className="size-75 dark:hidden"
      />
      <img
        src="/empty-dark.svg"
        alt="empty"
        className="hidden size-75 dark:block"
      />
      <h2 className="text-lg font-medium">
        Welcome to {user?.firstName}'s S-Notion
      </h2>
      <Button onClick={onCreate}>
        <PlusCircle className="mr-2 h-4 w-4" />
        Create a note
      </Button>
    </div>
  );
};
export default DocumentsPage;
