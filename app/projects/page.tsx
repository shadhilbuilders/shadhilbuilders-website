import type { Metadata } from "next";
import { projects } from "@/lib/projects";
import { buildMetadata } from "@/lib/seo";
import { ProjectCard } from "@/components/project-card";

export const metadata: Metadata = buildMetadata({
  title: "Villa Projects in Tambaram, Chennai",
  description:
    "Current residential villa projects by Shadhil Builders & Constructions in Mudichur and Tambaram, Chennai. 3 to 5 BHK gated communities, CMDA and RERA approved.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <section className="px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-24 md:pt-36 md:pb-32">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm uppercase tracking-[0.2em] text-brand-primary dark:text-brand-secondary">Our Projects</p>
          <h1 className="text-4xl font-serif font-semibold text-ink md:text-5xl">
            Villa projects in Tambaram, Chennai
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-ink/70">
            Premium residential developments designed for comfort, privacy, and lasting quality.
          </p>
        </div>
        {/* The cards below carry h3 titles. Without this h2 the outline jumps
            h1 to h3, which is both a Lighthouse heading-order failure and a
            worse experience for anyone navigating by headings. */}
        <h2 className="sr-only">All developments</h2>
        <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
