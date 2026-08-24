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
    <section className="px-6 pt-24 pb-16">
      <div className="mx-auto max-w-3xl space-y-6 text-ink/85">
        <h1 className="font-serif text-4xl text-ink">Privacy Policy</h1>
        <p className="text-sm text-ink/60">Last updated: August 24, 2026</p>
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
        <h2 className="font-serif text-2xl text-ink">Contact</h2>
        <p>
          For privacy questions, contact us at {site.email} or call {site.phones[0]}.
        </p>
      </div>
    </section>
  );
}
