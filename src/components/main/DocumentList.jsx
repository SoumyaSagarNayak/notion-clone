import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import {
  restrictToVerticalAxis,
  restrictToParentElement,
} from "@dnd-kit/modifiers";
import { CSS } from "@dnd-kit/utilities";

import { api, useMutation, useQuery } from "@/lib/api";
import { Item } from "./Item";
import { FileIcon } from "lucide-react";
import { toast } from "sonner";

const SortableItem = ({
  document,
  level,
  onExpand,
  expanded,
  onRedirect,
  activeId,
  onFavorite,
  navDrawer,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: document.id });

  const style = {
    transform: CSS.Transform.toString(
      transform ? { ...transform, scaleY: 1, scaleX: 1 } : null,
    ),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 100 : undefined,
    cursor: isDragging ? "grabbing" : "pointer",
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Item
        id={document.id}
        onClick={() => onRedirect(document.id)}
        label={document.title}
        icon={FileIcon}
        documentIcon={document.icon}
        active={activeId === document.id}
        level={level}
        onExpand={() => onExpand(document.id)}
        expanded={expanded}
        isFavorite={document.isFavorite}
        onFavorite={() => onFavorite?.(document.id)}
        createdAt={document.createdAt}
        updatedAt={document.updatedAt}
        navDrawer={navDrawer}
      />
      {expanded && (
        <DocumentList
          parentDocumentId={document.id}
          level={level + 1}
          navDrawer={navDrawer}
        />
      )}
    </div>
  );
};

export const DocumentList = ({
  parentDocumentId,
  level = 0,
  navDrawer,
}) => {
  const params = useParams();
  const navigate = useNavigate();

  const reorder = useMutation(api.documents.reorder);
  const toggleFavorite = useMutation(api.documents.toggleFavorite);

  const [expanded, setExpanded] = useState({});
  const [isDragging, setIsDragging] = useState(false);
  const [orderedDocuments, setOrderedDocuments] = useState([]);

  const documents = useQuery(api.documents.getSidebar, {
    parentDocument: parentDocumentId,
  });

  useEffect(() => {
    if (isDragging) {
      return;
    }
    if (documents) {
      setOrderedDocuments(documents);
    }
  }, [documents, isDragging]);

  const onExpand = (documentId) => {
    setExpanded((prevExpanded) => ({
      ...prevExpanded,
      [documentId]: !prevExpanded[documentId],
    }));
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event) => {
    setIsDragging(false);

    const { active, over } = event;

    if (!over) return;

    if (active.id !== over.id) {
      const oldIndex = orderedDocuments.findIndex(
        (doc) => doc.id === active.id,
      );
      const newIndex = orderedDocuments.findIndex((doc) => doc.id === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        setOrderedDocuments((prev) => arrayMove(prev, oldIndex, newIndex));
        reorder({
          id: active.id,
          parentDocument: parentDocumentId,
          newOrder: newIndex,
        });
      }
    }
  };

  const onToggleFavorite = (id) => {
    const promise = toggleFavorite({ id });
    toast.promise(promise, {
      loading: "Updating favorites...",
      success: "Favorites updated!",
      error: "Failed to update favorites.",
    });
  };

  const onRedirect = (documentId) => {
    navigate(`/documents/${documentId}`);
  };

  if (documents === undefined) {
    return (
      <>
        <Item.Skeleton level={level} />
        {level === 0 && (
          <>
            <Item.Skeleton level={level} />
            <Item.Skeleton level={level} />
          </>
        )}
      </>
    );
  }

  return (
    <div className="w-full">
      {orderedDocuments.length === 0 && level !== 0 && (
        <p
          style={{ paddingLeft: level ? `${level * 12 + 25}px` : undefined }}
          className="text-muted-foreground/80 py-1 text-sm font-medium"
        >
          No pages inside
        </p>
      )}

      <DndContext
        sensors={sensors}
        onDragStart={() => {
          setIsDragging(true);
          document.body.classList.add("cursor-grabbing");
        }}
        onDragEnd={(event) => {
          document.body.classList.remove("cursor-grabbing");
          handleDragEnd(event);
        }}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        collisionDetection={closestCorners}
      >
        <SortableContext
          items={orderedDocuments.map((doc) => doc.id)}
          strategy={verticalListSortingStrategy}
        >
          {orderedDocuments.map((document) => (
            <SortableItem
              key={document.id}
              document={document}
              level={level}
              onExpand={onExpand}
              expanded={expanded[document.id]}
              onRedirect={onRedirect}
              activeId={params.documentId}
              isFavorite={document.isFavorite}
              onFavorite={onToggleFavorite}
              navDrawer={navDrawer}
            />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
};
export default DocumentList;
