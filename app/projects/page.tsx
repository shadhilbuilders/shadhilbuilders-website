import type { Metadata } from "next";
import { projects } from "@/lib/projects";
import { buildMetadata } from "@/lib/seo";
import { ProjectCard } from "@/components/project-card";

export const metadata: Metadata = buildMetadata({
  title: "Projects",
  description: "Current residential developments by Shadhil Builders & Constructions in Chennai.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <section className="px-6 pt-24 pb-16 md:pt-28 md:pb-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm uppercase tracking-[0.2em] text-brand-gold">Our Projects</p>
          <h1 className="text-4xl font-serif font-semibold text-ink md:text-5xl">Projects</h1>
          <p className="mx-auto mt-4 max-w-2xl text-ink/70">
            Premium residential developments designed for comfort, privacy, and lasting quality.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
