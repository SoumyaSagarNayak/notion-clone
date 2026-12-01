import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ClerkProvider, useAuth } from "@clerk/clerk-react";

import { ThemeProvider } from "@/components/providers/theme-provider";
import { ToasterProvider } from "@/components/providers/toaster-provider";
import { ModalProvider } from "@/components/providers/modal-provider";
import { Spinner } from "@/components/spinner";
import { setClerkAuth } from "@/lib/api";

import LandingPage from "@/pages/LandingPage";
import DocumentsPage from "@/pages/DocumentsPage";
import DocumentIdPage from "@/pages/DocumentIdPage";
import PreviewPage from "@/pages/PreviewPage";

import Navbar from "@/components/landing/Navbar";
import Navigation from "@/components/main/Navigation";
import SearchCommand from "@/components/search-command";

// Auth Initializer helper to connect Clerk auth to our REST API Client
function AuthInitializer({ children }) {
  const auth = useAuth();
  useEffect(() => {
    setClerkAuth(auth);
  }, [auth]);

  return children;
}

// Layout for the Landing/Home routes
function LandingLayout({ children }) {
  return (
    <div className="dark:bg-dark h-full">
      <Navbar />
      <main className="h-full pt-24">{children}</main>
    </div>
  );
}

// Layout for the Dashboard/Editor workspace (requires auth)
function MainLayout({ children }) {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return (
      <div className="dark:bg-dark flex h-full items-center justify-center">
        <Spinner size="md" />
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/" />;
  }

  return (
    <div className="dark:bg-dark flex h-full">
      <Navigation />
      <main className="h-full flex-1 overflow-y-auto">
        <SearchCommand />
        {children}
      </main>
    </div>
  );
}

export default function App() {
  const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

  if (!publishableKey) {
    console.error("Missing Clerk Publishable Key in environment variables!");
  }

  return (
    <ClerkProvider publishableKey={publishableKey}>
      <AuthInitializer>
        <ThemeProvider>
          <ToasterProvider />
          <BrowserRouter>
            <ModalProvider />
            <Routes>
              {/* Public Landing Page */}
              <Route
                path="/"
                element={
                  <LandingLayout>
                    <LandingPage />
                  </LandingLayout>
                }
              />

              {/* Main Workspace Dashboard */}
              <Route
                path="/documents"
                element={
                  <MainLayout>
                    <DocumentsPage />
                  </MainLayout>
                }
              />
              <Route
                path="/documents/:documentId"
                element={
                  <MainLayout>
                    <DocumentIdPage />
                  </MainLayout>
                }
              />

              {/* Public Sharing Preview Page */}
              <Route path="/preview/:documentId" element={<PreviewPage />} />

              {/* Fallback Catch-all Route */}
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </BrowserRouter>
        </ThemeProvider>
      </AuthInitializer>
    </ClerkProvider>
  );
}
