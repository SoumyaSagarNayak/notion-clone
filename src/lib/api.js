import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@clerk/clerk-react";
import { useDocumentStore } from "@/hooks/useDocumentStore";

let clerkAuthInstance = null;

export const setClerkAuth = (authInstance) => {
  clerkAuthInstance = authInstance;
};

const BASE_URL = import.meta.env.VITE_API_URL || "";

// Generic authenticated fetch helper
const fetchClient = async (url, options = {}) => {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (clerkAuthInstance) {
    try {
      const token = await clerkAuthInstance.getToken();
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
    } catch (e) {
      console.warn("Failed to get Clerk JWT token:", e);
    }
  }

  const res = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
  }

  return res.json();
};

// S-Notion API clients
export const api = {
  documents: {
    create: ({ title, parentDocument } = {}) =>
      fetchClient("/api/documents", {
        method: "POST",
        body: JSON.stringify({ title, parentDocument }),
      }),
    getSidebar: ({ parentDocument } = {}) =>
      fetchClient(`/api/documents/sidebar?parentDocument=${parentDocument || ""}`),
    getTrash: () => fetchClient("/api/documents/trash"),
    getFavorites: () => fetchClient("/api/documents/favorites"),
    getSearch: () => fetchClient("/api/documents/search"),
    getById: ({ documentId } = {}) => fetchClient(`/api/documents/${documentId}`),
    update: ({ id, ...rest } = {}) =>
      fetchClient(`/api/documents/${id}`, {
        method: "PATCH",
        body: JSON.stringify(rest),
      }),
    archive: ({ id } = {}) =>
      fetchClient(`/api/documents/${id}/archive`, {
        method: "POST",
      }),
    restore: ({ id } = {}) =>
      fetchClient(`/api/documents/${id}/restore`, {
        method: "POST",
      }),
    remove: ({ id } = {}) =>
      fetchClient(`/api/documents/${id}`, {
        method: "DELETE",
      }),
    removeAll: () =>
      fetchClient("/api/documents/trash/clean", {
        method: "DELETE",
      }),
    toggleFavorite: ({ id } = {}) =>
      fetchClient(`/api/documents/${id}/favorite`, {
        method: "POST",
      }),
    removeIcon: ({ id } = {}) =>
      fetchClient(`/api/documents/${id}/remove-icon`, {
        method: "POST",
      }),
    removeCoverImage: ({ id } = {}) =>
      fetchClient(`/api/documents/${id}/remove-cover`, {
        method: "POST",
      }),
    reorder: ({ id, parentDocument, newOrder } = {}) =>
      fetchClient("/api/documents/reorder", {
        method: "POST",
        body: JSON.stringify({ id, parentDocument, newOrder }),
      }),
  },
  userSettings: {
    getUserSettings: () => fetchClient("/api/user-settings"),
    updateUserSettings: (updates = {}) =>
      fetchClient("/api/user-settings", {
        method: "PATCH",
        body: JSON.stringify(updates),
      }),
  },
};

// Custom replacement hook for Convex useQuery
export function useQuery(apiFunction, args = {}) {
  const { isLoaded, isSignedIn } = useAuth();
  const [data, setData] = useState(undefined);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSidebarCounter = useDocumentStore((state) => state.refreshSidebarCounter);
  const refreshTrashCounter = useDocumentStore((state) => state.refreshTrashCounter);
  const refreshFavoritesCounter = useDocumentStore((state) => state.refreshFavoritesCounter);

  const argsStr = JSON.stringify(args);

  useEffect(() => {
    if (!isLoaded) return;
    if (args === "skip" || args === null) {
      setData(undefined);
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    setIsLoading(true);

    apiFunction(args)
      .then((res) => {
        if (isMounted) {
          setData(res);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.error("API query error:", err);
          setData(null);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [
    isLoaded,
    isSignedIn,
    apiFunction,
    argsStr,
    refreshSidebarCounter,
    refreshTrashCounter,
    refreshFavoritesCounter,
  ]);

  return data;
}

// Custom replacement hook for Convex useMutation
export function useMutation(apiFunction, { skipRefresh = false } = {}) {
  const triggerSidebarRefresh = useDocumentStore((state) => state.triggerSidebarRefresh);
  const triggerTrashRefresh = useDocumentStore((state) => state.triggerTrashRefresh);
  const triggerFavoritesRefresh = useDocumentStore((state) => state.triggerFavoritesRefresh);

  const mutate = useCallback(
    async (args = {}) => {
      const res = await apiFunction(args);
      if (!skipRefresh) {
        triggerSidebarRefresh();
        triggerTrashRefresh();
        triggerFavoritesRefresh();
      }
      return res;
    },
    [apiFunction, skipRefresh, triggerSidebarRefresh, triggerTrashRefresh, triggerFavoritesRefresh],
  );

  return mutate;
}
