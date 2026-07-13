# S-Notion 🚀

S-Notion is a fully responsive, simplified clone of the popular productivity application Notion. This project is built using a modern **React (Vite) + Express (Node.js) + SQLite3** stack, utilizing **Clerk** for user authentication and session management.

---

## 🎨 Features

### 📝 Productivity & Organization
- **Notion-Style Editor**: Rich-text editing powered by BlockNote.
- **Hierarchical Document Navigation**: Infinite levels of children documents for nested, folders-style organization.
- **Pin Favorites**: Quickly flag and access important notes directly from the navigation panel.
- **Sidebar Layouts**: Fully responsive, collapsible navigation sidebar with smooth animations.
- **Trash Can Management**: Soft delete trash system allowing document recovery or permanent cleanups.
- **Drag and Drop Sorting**: Rearrange sidebar document hierarchies easily.

### 🖼️ User Customization
- **Light & Dark Theme**: Sleek, premium dark mode using CSS variables.
- **Document Icons**: Instantly customizable document emoji icons.
- **Document Cover Images**: Apply cover colors or external image URLs to notes.
- **Fonts & Visibility**: Toggle document settings dynamically (Font styles, Focus Mode, Table of Contents, Full Width).

### 🔒 Security & Sharing
- **Clerk Auth Integration**: Secured routes with Clerk JWT verification token middlewares.
- **Web Publishing**: Publicly publish documents to share notes on search-engine friendly public views.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite, CSS Modules, Tailwind v4, Lucide React, Zustand for reactivity updates)
- **Backend**: Node.js + Express
- **Database**: SQLite3 (for robust, self-contained local storage)
- **Auth**: Clerk (React SDK + Express Middleware)

---

## ⚙️ Environment Variables

Create a `.env` file in the root directory:

```env
# Clerk Auth Keys
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Server configuration
PORT=3001
```

---

## 🚀 Running Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Developer Mode
This executes Vite (port 3000) and Nodemon (port 3001) concurrently:
```bash
npm run dev
```

### 3. Build & Run Production Bundle
Compiles Vite static assets and runs the Express server hosting them:
```bash
npm run build
node server/server.js
```
The application will be served completely on: **`http://localhost:3001`**

---

## 📂 File Structure

```
notion-clone/
├── public/                 # Static assets (images, logos, SVGs)
├── server/                 # Express backend server
│   ├── db.js               # SQLite database setup and wrapper methods
│   └── server.js           # REST API routes and Clerk auth middlewares
├── src/                    # Vite React client source code
│   ├── components/         # Reusable page components
│   ├── hooks/              # Custom React hooks (Theme, settings, lifecycle)
│   ├── lib/                # API helpers and Zustand store configurations
│   ├── pages/              # Main route views
│   ├── App.jsx             # Main layout routing
│   └── index.css           # Global Tailwind and base CSS variables
├── index.html              # Main Vite document entry
├── vite.config.js          # Vite configs and proxy settings
└── package.json            # Configuration and concurrent scripts
```

---

## 💡 Acknowledgements

Original project inspired by [CodewithAntonio](https://www.youtube.com/@codewithantonio).
