"use client";

import Link from "next/link";
import { Phone, MessageCircle, CalendarClock } from "lucide-react";
import { whatsappUrl } from "@/lib/site";
import { CallPhoneDialog } from "@/components/call-phone-dialog";

export function StickyMobileCTA() {
  return (
    // A fixed bar of plain divs sat outside every landmark, which axe flags as
    // a `region` violation. It is a complementary landmark: quick contact.
    <aside
      aria-label="Quick contact"
      className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-3 border-t border-brand-primary/30 bg-chrome/95 text-chrome-text backdrop-blur md:hidden dark:border-t-brand-secondary/30"
    >
      <CallPhoneDialog
        label="Call"
        variant="outline"
        icon={<Phone className="h-5 w-5" />}
        className="h-auto min-h-11 w-full flex-col items-center justify-center gap-1 rounded-none border-0 bg-transparent py-3 text-[11px] font-medium text-chrome-text hover:bg-chrome-soft"
        ariaLabel="Call - choose a number"
      />
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-11 flex-col items-center justify-center gap-1 bg-[#25d366] py-3 text-[11px] font-medium text-on-brand-secondary hover:opacity-90"
      >
        <MessageCircle className="h-5 w-5" /> WhatsApp
      </a>
      <Link
        href="/contact"
        className="flex min-h-11 flex-col items-center justify-center gap-1 bg-brand-primary py-3 text-[11px] font-semibold text-on-brand hover:bg-brand-secondary-dark hover:text-on-brand-secondary dark:bg-brand-secondary dark:text-on-brand-secondary dark:hover:bg-brand-secondary-dark"
      >
        <CalendarClock className="h-5 w-5" /> Enquire
      </Link>
    </aside>
  );
}
