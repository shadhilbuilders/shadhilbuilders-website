import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: "Privacy policy for Shadhil Builders & Constructions.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <section className="px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-24 md:pb-32">
      <div className="mx-auto max-w-3xl space-y-4 text-sm text-ink/85 sm:space-y-6 sm:text-base">
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">Privacy Policy</h1>
        <p className="text-sm text-ink/70">Last updated: September 3, 2026</p>
        <p>
          {site.name} (&quot;we&quot;, &quot;us&quot;) respects your privacy. This policy explains how we handle
          information you share with us through this website and our enquiry forms.
        </p>
        <h2 className="font-serif text-2xl text-ink">Information we collect</h2>
        <p>
          When you submit an enquiry, we collect the details you provide: name, phone number, WhatsApp number, email,
          and your message. We use this only to respond to your enquiry and to arrange site visits or share project
          details you requested.
        </p>
        <h2 className="font-serif text-2xl text-ink">How we use it</h2>
        <p>
          We do not sell or rent your personal information. We use it to contact you about your enquiry. By submitting
          the form, you consent to being contacted by phone, WhatsApp, or email regarding the project.
        </p>
        <h2 className="font-serif text-2xl text-ink">Cookies and analytics</h2>
        <p>
          This site uses cookies and similar technologies to understand how visitors use the site and to measure the
          performance of our advertising. We use Google Analytics and the Meta (Facebook) Pixel, which may collect
          information such as pages visited, device and browser details, and approximate location. If you decline
          cookies in the site banner, we still load these tools, but the data they collect is limited to basic page
          and interaction measurement.
        </p>
        <h2 className="font-serif text-2xl text-ink">Contact</h2>
        <p>
          For privacy questions, contact us at {site.email} or call {site.phones[0]}.
        </p>
      </div>
    </section>
  );
}
