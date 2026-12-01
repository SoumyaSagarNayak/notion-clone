import { useScrollTop } from "@/hooks/useScrollTop";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { ModeToggle } from "@/components/mode-toggle";
import { useAuth, SignInButton, SignUpButton, UserButton } from "@clerk/clerk-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/spinner";
import { Link } from "react-router-dom";

export const Navbar = () => {
  const { isSignedIn, isLoaded } = useAuth();
  const isLoading = !isLoaded;
  const isAuthenticated = !!isSignedIn;
  const scrolled = useScrollTop();

  return (
    <nav
      className={cn(
        "bg-background/85 dark:bg-dark/85 fixed inset-x-0 top-0 z-50 mx-auto flex w-full items-center px-4 py-3 backdrop-blur-md transition-all duration-200 sm:px-6 md:px-10 md:py-4",
        scrolled ? "border-b border-border/60 shadow-2xs" : "border-b border-transparent",
      )}
    >
      <Logo />
      <div className="flex w-full items-center justify-end md:ml-auto">
        <div className="flex items-center gap-x-2">
          {isLoading && <Spinner />}
          {!isLoading && !isAuthenticated && (
            <>
              <SignInButton mode="modal">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button size="sm" className="hidden sm:inline-flex">
                  Get S-Notion free
                </Button>
              </SignUpButton>
            </>
          )}

          {isAuthenticated && !isLoading && (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/documents">Enter S-Notion</Link>
              </Button>
              <UserButton afterSignOutUrl="/" />
            </>
          )}
          <ModeToggle />
        </div>
      </div>
    </nav>
  );
};
export default Navbar;
