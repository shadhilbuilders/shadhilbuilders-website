import Link from "next/link";
import Image from "next/image";
import { MapPin, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { Project } from "@/lib/projects";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-[0_0_30px_rgba(200,164,92,0.15)]">
      <div className="relative h-56 overflow-hidden bg-surface">
        {project.heroImage && (
          <Image
            src={project.heroImage}
            alt={`${project.name} - ${project.location}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        {project.status && (
          <span className="absolute left-3 top-3 z-10 rounded-sm bg-brand-primary px-2 py-0.5 text-xs font-semibold text-on-brand dark:bg-brand-secondary dark:text-on-brand-secondary">
            {project.status}
          </span>
        )}
      </div>
      <CardContent className="space-y-3">
        <h3 className="font-serif text-xl text-ink">{project.name}</h3>
        <p className="flex items-center gap-1.5 text-sm text-ink/70">
          <MapPin className="h-4 w-4 text-brand-primary dark:text-brand-secondary" /> {project.location}
        </p>
        <div className="flex flex-wrap gap-2 text-xs">
          {project.stats.slice(0, 3).map((s) => (
            <span key={s.label} className="rounded-sm bg-surface px-2 py-1 text-ink/70">
              {s.label}: <strong>{s.value}</strong>
            </span>
          ))}
        </div>
        {/* Light surface: #62b132 on white is 2.67:1, so the light-mode hover
            uses brand-secondary-dark (3.89:1). Dark mode keeps the bright green:
            it reads fine on #111827. */}
        <Link
          href={`/projects/${project.slug}`}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-brand-primary hover:text-brand-secondary-dark dark:text-chrome-text dark:hover:text-brand-secondary"
        >
          View Project <ArrowRight className="h-4 w-4" />
        </Link>
      </CardContent>
    </Card>
  );
}