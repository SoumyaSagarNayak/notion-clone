import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { SignUpButton } from "@clerk/clerk-react";
import { useAuth } from "@clerk/clerk-react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export const Heading = () => {
  const { isSignedIn, isLoaded } = useAuth();
  const isLoading = !isLoaded;
  const isAuthenticated = !!isSignedIn;

  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="text-3xl font-bold tracking-tight sm:text-5xl md:text-6xl">
        Your Ideas, Documents, &amp; Plans.{" "}
        <span className="block sm:inline">
          Welcome to <span className="underline decoration-primary/40 underline-offset-4">S-Notion</span>
        </span>
      </h1>
      <h2 className="text-muted-foreground mx-auto max-w-xl text-base font-normal sm:text-xl">
        S-Notion is the connected workspace where better, faster work happens.
      </h2>
      {isLoading && (
        <div className="flex w-full items-center justify-center pt-2">
          <Spinner size="md" />
        </div>
      )}
      {isAuthenticated && !isLoading && (
        <Button asChild size="lg" className="group transition-all">
          <Link to="/documents">
            Enter S-Notion
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </Button>
      )}
      {!isAuthenticated && !isLoading && (
        <SignUpButton mode="modal">
          <Button size="lg" className="group transition-all">
            Get S-Notion free
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
        </SignUpButton>
      )}
    </div>
  );
};
export default Heading;
