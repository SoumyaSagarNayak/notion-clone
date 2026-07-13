import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";
import { clerkMiddleware, requireAuth } from "@clerk/express";
import { initDb, dbRun, dbGet, dbAll } from "./db.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Allow CORS from Vite frontend (localhost or Vercel production)
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const isLocalhost = origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:");
      const isVercel = origin.endsWith(".vercel.app");
      if (isLocalhost || isVercel) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);

app.use(express.json());

// Initialize Clerk Middleware
app.use(clerkMiddleware());

// Polyfill req.auth to support both function call req.auth() and legacy property req.auth.userId
app.use((req, res, next) => {
  if (req.auth && typeof req.auth === "function") {
    try {
      const authObj = req.auth();
      Object.assign(req.auth, authObj);
    } catch (e) {
      // req.auth() might throw if auth details are missing or malformed
    }
  }
  next();
});

// Formatter to convert SQLite numeric booleans (0/1) back to JS booleans (false/true)
function formatDoc(doc) {
  if (!doc) return null;
  return {
    ...doc,
    isArchived: !!doc.isArchived,
    isPublished: !!doc.isPublished,
    isFavorite: !!doc.isFavorite,
    fullWidth: !!doc.fullWidth,
    smallText: !!doc.smallText,
    showToc: !!doc.showToc,
  };
}

// -------------------------------------------------------------
// USER SETTINGS ROUTES
// -------------------------------------------------------------

app.get("/api/user-settings", requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  try {
    let settings = await dbGet(`SELECT * FROM user_settings WHERE userId = ?`, [userId]);
    if (!settings) {
      // Create default settings row
      await dbRun(`INSERT INTO user_settings (userId, editorFont, focusMode) VALUES (?, 'font-sans', 0)`, [userId]);
      settings = { userId, editorFont: "font-sans", focusMode: 0 };
    }
    settings.focusMode = !!settings.focusMode;
    res.json(settings);
  } catch (error) {
    console.error("Error fetching user settings:", error);
    res.status(500).json({ error: "Failed to get user settings" });
  }
});

app.patch("/api/user-settings", requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  const { editorFont, focusMode } = req.body;
  try {
    const existing = await dbGet(`SELECT * FROM user_settings WHERE userId = ?`, [userId]);
    if (existing) {
      if (editorFont !== undefined) {
        await dbRun(`UPDATE user_settings SET editorFont = ? WHERE userId = ?`, [editorFont, userId]);
      }
      if (focusMode !== undefined) {
        await dbRun(`UPDATE user_settings SET focusMode = ? WHERE userId = ?`, [focusMode ? 1 : 0, userId]);
      }
    } else {
      await dbRun(
        `INSERT INTO user_settings (userId, editorFont, focusMode) VALUES (?, ?, ?)`,
        [userId, editorFont || "font-sans", focusMode ? 1 : 0],
      );
    }
    const settings = await dbGet(`SELECT * FROM user_settings WHERE userId = ?`, [userId]);
    settings.focusMode = !!settings.focusMode;
    res.json(settings);
  } catch (error) {
    console.error("Error updating user settings:", error);
    res.status(500).json({ error: "Failed to update user settings" });
  }
});

// -------------------------------------------------------------
// DOCUMENT ROUTES
// -------------------------------------------------------------

// CREATE document
app.post("/api/documents", requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  const { title, parentDocument } = req.body;
  const id = crypto.randomUUID();
  const createdAt = Date.now();
  const updatedAt = Date.now();

  try {
    await dbRun(
      `INSERT INTO documents (id, title, userId, parentDocument, isArchived, isPublished, createdAt, updatedAt, fullWidth, showToc, isFavorite) VALUES (?, ?, ?, ?, 0, 0, ?, ?, 1, 1, 0)`,
      [id, title || "Untitled", userId, parentDocument || null, createdAt, updatedAt],
    );

    const doc = await dbGet(`SELECT * FROM documents WHERE id = ?`, [id]);
    res.status(201).json(formatDoc(doc));
  } catch (error) {
    console.error("Error creating document:", error);
    res.status(500).json({ error: "Failed to create document" });
  }
});

// GET sidebar documents
app.get("/api/documents/sidebar", requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  const parentDocument = req.query.parentDocument || null;

  try {
    let docs;
    if (parentDocument === null || parentDocument === "undefined" || parentDocument === "") {
      docs = await dbAll(
        `SELECT * FROM documents WHERE userId = ? AND parentDocument IS NULL AND isArchived = 0`,
        [userId],
      );
    } else {
      docs = await dbAll(
        `SELECT * FROM documents WHERE userId = ? AND parentDocument = ? AND isArchived = 0`,
        [userId, parentDocument],
      );
    }

    // Sort matching Convex's ordering
    docs.sort((a, b) => {
      if (a.order === null && b.order === null) {
        return b.createdAt - a.createdAt; // Newer first if order not set
      }
      if (a.order === null) return -1;
      if (b.order === null) return 1;
      return a.order - b.order;
    });

    res.json(docs.map(formatDoc));
  } catch (error) {
    console.error("Error fetching sidebar documents:", error);
    res.status(500).json({ error: "Failed to fetch documents" });
  }
});

// GET trash (archived) documents
app.get("/api/documents/trash", requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  try {
    const docs = await dbAll(
      `SELECT * FROM documents WHERE userId = ? AND isArchived = 1 ORDER BY createdAt DESC`,
      [userId],
    );
    res.json(docs.map(formatDoc));
  } catch (error) {
    console.error("Error fetching trash documents:", error);
    res.status(500).json({ error: "Failed to fetch trash" });
  }
});

// GET favorite documents
app.get("/api/documents/favorites", requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  try {
    const docs = await dbAll(
      `SELECT * FROM documents WHERE userId = ? AND isFavorite = 1 AND isArchived = 0 ORDER BY createdAt DESC`,
      [userId],
    );
    res.json(docs.map(formatDoc));
  } catch (error) {
    console.error("Error fetching favorite documents:", error);
    res.status(500).json({ error: "Failed to fetch favorites" });
  }
});

// GET search documents
app.get("/api/documents/search", requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  try {
    const docs = await dbAll(
      `SELECT * FROM documents WHERE userId = ? AND isArchived = 0 ORDER BY createdAt DESC`,
      [userId],
    );
    res.json(docs.map(formatDoc));
  } catch (error) {
    console.error("Error fetching search documents:", error);
    res.status(500).json({ error: "Failed to search documents" });
  }
});

// GET document by ID (supports public view if published)
app.get("/api/documents/:documentId", async (req, res) => {
  const { documentId } = req.params;
  const userId = req.auth?.userId;

  try {
    const doc = await dbGet(`SELECT * FROM documents WHERE id = ?`, [documentId]);
    if (!doc) {
      return res.status(404).json({ error: "Document not found" });
    }

    // Public view condition
    if (doc.isPublished && !doc.isArchived) {
      return res.json(formatDoc(doc));
    }

    // Auth required otherwise
    if (!userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    if (doc.userId !== userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    res.json(formatDoc(doc));
  } catch (error) {
    console.error("Error fetching document by ID:", error);
    res.status(500).json({ error: "Failed to get document" });
  }
});

// UPDATE document fields
app.patch("/api/documents/:documentId", requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  const { documentId } = req.params;
  const fields = req.body;

  try {
    const doc = await dbGet(`SELECT * FROM documents WHERE id = ?`, [documentId]);
    if (!doc) {
      return res.status(404).json({ error: "Document not found" });
    }
    if (doc.userId !== userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    // Construct dynamic query
    const setClauses = [];
    const params = [];
    const allowedFields = [
      "title",
      "content",
      "coverImage",
      "icon",
      "isPublished",
      "editorFont",
      "fullWidth",
      "smallText",
      "showToc",
      "isArchived",
      "parentDocument",
    ];

    for (const key of allowedFields) {
      if (fields[key] !== undefined) {
        setClauses.push(`"${key}" = ?`);
        let val = fields[key];
        // Handle boolean conversion to numeric for sqlite
        if (typeof val === "boolean") {
          val = val ? 1 : 0;
        }
        params.push(val);
      }
    }

    if (setClauses.length > 0) {
      setClauses.push(`"updatedAt" = ?`);
      params.push(Date.now());
      params.push(documentId);

      await dbRun(`UPDATE documents SET ${setClauses.join(", ")} WHERE id = ?`, params);
    }

    const updated = await dbGet(`SELECT * FROM documents WHERE id = ?`, [documentId]);
    res.json(formatDoc(updated));
  } catch (error) {
    console.error("Error updating document:", error);
    res.status(500).json({ error: "Failed to update document" });
  }
});

// Helper for recursive archiving
async function recursiveArchive(docId, userId) {
  const children = await dbAll(`SELECT id FROM documents WHERE userId = ? AND parentDocument = ?`, [userId, docId]);
  for (const child of children) {
    await dbRun(`UPDATE documents SET isArchived = 1 WHERE id = ?`, [child.id]);
    await recursiveArchive(child.id, userId);
  }
}

// POST ARCHIVE document
app.post("/api/documents/:documentId/archive", requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  const { documentId } = req.params;

  try {
    const doc = await dbGet(`SELECT * FROM documents WHERE id = ?`, [documentId]);
    if (!doc) {
      return res.status(404).json({ error: "Document not found" });
    }
    if (doc.userId !== userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    await dbRun(`UPDATE documents SET isArchived = 1 WHERE id = ?`, [documentId]);
    await recursiveArchive(documentId, userId);

    res.json({ success: true });
  } catch (error) {
    console.error("Error archiving document:", error);
    res.status(500).json({ error: "Failed to archive document" });
  }
});

// Helper for recursive restoring
async function recursiveRestore(docId, userId) {
  const children = await dbAll(`SELECT id FROM documents WHERE userId = ? AND parentDocument = ?`, [userId, docId]);
  for (const child of children) {
    await dbRun(`UPDATE documents SET isArchived = 0 WHERE id = ?`, [child.id]);
    await recursiveRestore(child.id, userId);
  }
}

// POST RESTORE document
app.post("/api/documents/:documentId/restore", requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  const { documentId } = req.params;

  try {
    const doc = await dbGet(`SELECT * FROM documents WHERE id = ?`, [documentId]);
    if (!doc) {
      return res.status(404).json({ error: "Document not found" });
    }
    if (doc.userId !== userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    let parentDocument = doc.parentDocument;
    if (parentDocument) {
      const parent = await dbGet(`SELECT isArchived FROM documents WHERE id = ?`, [parentDocument]);
      if (parent && parent.isArchived) {
        parentDocument = null; // Clear parent if it is archived
      }
    }

    await dbRun(`UPDATE documents SET isArchived = 0, parentDocument = ? WHERE id = ?`, [parentDocument, documentId]);
    await recursiveRestore(documentId, userId);

    res.json({ success: true });
  } catch (error) {
    console.error("Error restoring document:", error);
    res.status(500).json({ error: "Failed to restore document" });
  }
});

// DELETE document permanently
app.delete("/api/documents/:documentId", requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  const { documentId } = req.params;

  try {
    const doc = await dbGet(`SELECT * FROM documents WHERE id = ?`, [documentId]);
    if (!doc) {
      return res.status(404).json({ error: "Document not found" });
    }
    if (doc.userId !== userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    await dbRun(`DELETE FROM documents WHERE id = ? AND userId = ?`, [documentId, userId]);
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting document:", error);
    res.status(500).json({ error: "Failed to delete document" });
  }
});

// DELETE all archived trash
app.delete("/api/documents/trash/clean", requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  try {
    await dbRun(`DELETE FROM documents WHERE userId = ? AND isArchived = 1`, [userId]);
    res.json({ success: true });
  } catch (error) {
    console.error("Error cleaning trash:", error);
    res.status(500).json({ error: "Failed to clean trash" });
  }
});

// POST toggle favorite status
app.post("/api/documents/:documentId/favorite", requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  const { documentId } = req.params;

  try {
    const doc = await dbGet(`SELECT * FROM documents WHERE id = ?`, [documentId]);
    if (!doc) {
      return res.status(404).json({ error: "Document not found" });
    }
    if (doc.userId !== userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    const newFav = doc.isFavorite ? 0 : 1;
    await dbRun(`UPDATE documents SET isFavorite = ? WHERE id = ?`, [newFav, documentId]);

    const updated = await dbGet(`SELECT * FROM documents WHERE id = ?`, [documentId]);
    res.json(formatDoc(updated));
  } catch (error) {
    console.error("Error toggling favorite:", error);
    res.status(500).json({ error: "Failed to toggle favorite" });
  }
});

// POST remove icon
app.post("/api/documents/:documentId/remove-icon", requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  const { documentId } = req.params;

  try {
    const doc = await dbGet(`SELECT * FROM documents WHERE id = ?`, [documentId]);
    if (!doc) {
      return res.status(404).json({ error: "Document not found" });
    }
    if (doc.userId !== userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    await dbRun(`UPDATE documents SET icon = NULL, updatedAt = ? WHERE id = ?`, [Date.now(), documentId]);

    const updated = await dbGet(`SELECT * FROM documents WHERE id = ?`, [documentId]);
    res.json(formatDoc(updated));
  } catch (error) {
    console.error("Error removing icon:", error);
    res.status(500).json({ error: "Failed to remove icon" });
  }
});

// POST remove cover image
app.post("/api/documents/:documentId/remove-cover", requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  const { documentId } = req.params;

  try {
    const doc = await dbGet(`SELECT * FROM documents WHERE id = ?`, [documentId]);
    if (!doc) {
      return res.status(404).json({ error: "Document not found" });
    }
    if (doc.userId !== userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    await dbRun(`UPDATE documents SET coverImage = NULL, updatedAt = ? WHERE id = ?`, [Date.now(), documentId]);

    const updated = await dbGet(`SELECT * FROM documents WHERE id = ?`, [documentId]);
    res.json(formatDoc(updated));
  } catch (error) {
    console.error("Error removing cover:", error);
    res.status(500).json({ error: "Failed to remove cover image" });
  }
});

// POST reorder documents
app.post("/api/documents/reorder", requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  const { id, parentDocument, newOrder } = req.body;

  try {
    let siblings;
    if (parentDocument === null || parentDocument === undefined || parentDocument === "") {
      siblings = await dbAll(
        `SELECT * FROM documents WHERE userId = ? AND parentDocument IS NULL AND isArchived = 0`,
        [userId],
      );
    } else {
      siblings = await dbAll(
        `SELECT * FROM documents WHERE userId = ? AND parentDocument = ? AND isArchived = 0`,
        [userId, parentDocument],
      );
    }

    siblings.sort((a, b) => (a.order || 0) - (b.order || 0));

    const itemIndex = siblings.findIndex((sibling) => sibling.id === id);
    if (itemIndex !== -1) {
      const [movedItem] = siblings.splice(itemIndex, 1);
      siblings.splice(newOrder, 0, movedItem);

      // Re-assign order numbers in bulk
      for (let i = 0; i < siblings.length; i++) {
        await dbRun(`UPDATE documents SET "order" = ? WHERE id = ?`, [i, siblings[i].id]);
      }
    }

    res.json({ success: true });
  } catch (error) {
    console.error("Error reordering documents:", error);
    res.status(500).json({ error: "Failed to reorder documents" });
  }
});

// Serve static files in production
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, "../dist")));

// Fallback all other client-side routing to index.html
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api")) {
    return next();
  }
  res.sendFile(path.join(__dirname, "../dist/index.html"));
});

// START SERVER
initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}); // Nodemon trigger comment 8
