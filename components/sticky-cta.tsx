"use client";

import Link from "next/link";
import { Phone, MessageCircle, CalendarClock } from "lucide-react";
import { site, telUrl, whatsappUrl } from "@/lib/site";

export function StickyMobileCTA() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-3 border-t border-brand-gold/30 bg-chrome/95 text-chrome-text backdrop-blur md:hidden">
      <a
        href={telUrl(site.phones[0])}
        className="flex flex-col items-center justify-center gap-1 py-3 text-[11px] font-medium hover:bg-chrome-soft"
      >
        <Phone className="h-5 w-5" /> Call
      </a>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col items-center justify-center gap-1 bg-[#25d366] py-3 text-[11px] font-medium text-white hover:opacity-90"
      >
        <MessageCircle className="h-5 w-5" /> WhatsApp
      </a>
      <Link
        href="/contact"
        className="flex flex-col items-center justify-center gap-1 bg-brand-gold py-3 text-[11px] font-semibold text-on-gold hover:bg-brand-gold-dark hover:text-chrome-text"
      >
        <CalendarClock className="h-5 w-5" /> Enquire
      </Link>
    </div>
  );
}
