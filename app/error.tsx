"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <section className="flex min-h-[60vh] items-center justify-center px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-lg text-center">
        <p className="mb-4 font-mono text-6xl font-medium text-brand-primary dark:text-brand-secondary">Error</p>
        <h1 className="mb-4 font-serif text-3xl font-normal text-ink sm:text-4xl">
          Something went wrong
        </h1>
        <p className="mb-8 text-lg text-ink/70">
          An unexpected error occurred. Please try again or return to the home page.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button size="lg" variant="default" onClick={reset}>
            Try Again
          </Button>
          <Link href="/">
            <Button size="lg" variant="outline">
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}