import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="flex min-h-[60vh] items-center justify-center px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-lg text-center">
        <p className="mb-4 font-mono text-6xl font-medium text-brand-primary dark:text-brand-secondary">404</p>
        <h1 className="mb-4 font-serif text-3xl font-normal text-ink sm:text-4xl">
          Page Not Found
        </h1>
        <p className="mb-8 text-lg text-ink/70">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link href="/">
          <Button size="lg" variant="default">
            Back to Home
          </Button>
        </Link>
      </div>
    </section>
  );
}