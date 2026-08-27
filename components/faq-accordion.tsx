"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function FaqAccordion({ items }: { items: { question: string; answer: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.question} className="rounded-lg border border-brand-primary/20 bg-raised dark:border-chrome-text/15">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-ink hover:bg-surface/50"
            >
              {item.question}
              <ChevronDown
                className={cn("h-4 w-4 shrink-0 text-brand-primary dark:text-brand-secondary transition-transform", isOpen && "rotate-180")}
              />
            </button>
            {isOpen && (
              <div className="border-t border-brand-primary/10 px-5 py-4 text-sm leading-relaxed text-ink/80 dark:border-t-chrome-text/10">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
