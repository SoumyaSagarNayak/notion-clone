import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Item } from "./Item";
import { DocumentList } from "./DocumentList";
import { FileIcon, Star } from "lucide-react";
import { toast } from "sonner";
import { api, useMutation, useQuery } from "@/lib/api";

export const FavoritesList = ({ navDrawer }) => {
  const params = useParams();
  const navigate = useNavigate();
  const documents = useQuery(api.documents.getFavorites);
  const toggleFavorite = useMutation(api.documents.toggleFavorite);
  const [expanded, setExpanded] = useState({});

  const onToggleFavorite = (id) => {
    const promise = toggleFavorite({ id });
    toast.promise(promise, {
      loading: "Updating favorites...",
      success: "Favorites updated!",
      error: "Failed to update favorites.",
    });
  };

  const onExpand = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (documents === undefined) {
    return (
      <>
        <Item.Skeleton level={0} />
        <Item.Skeleton level={0} />
      </>
    );
  }

  if (documents.length === 0) return null;

  return (
    <div className="w-full">
      <p className="text-muted-foreground/60 flex items-center px-3 py-1 text-xs font-medium">
        <Star className="mr-1 size-3 shrink-0 fill-yellow-400 text-yellow-400" />
        Favorites
      </p>
      {documents.map((document) => (
        <div key={document.id}>
          <Item
            id={document.id}
            onClick={() => navigate(`/documents/${document.id}`)}
            label={document.title}
            icon={FileIcon}
            documentIcon={document.icon}
            active={params.documentId === document.id}
            level={0}
            expanded={expanded[document.id]}
            onExpand={() => onExpand(document.id)}
            isFavorite={document.isFavorite}
            onFavorite={() => onToggleFavorite(document.id)}
            createdAt={document.createdAt}
            updatedAt={document.updatedAt}
            showDragHandle={false}
            navDrawer={navDrawer}
          />
          {expanded[document.id] && (
            <DocumentList
              parentDocumentId={document.id}
              level={1}
              navDrawer={navDrawer}
            />
          )}
        </div>
      ))}
    </div>
  );
};
export default FavoritesList;
