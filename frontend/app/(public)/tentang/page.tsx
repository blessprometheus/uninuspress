import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import { getSiteContent } from "@/lib/siteContent.server";

export const metadata: Metadata = {
  title: "Tentang",
  description:
    "Mengenal UNINUS Press, unit penerbitan Universitas Islam Nusantara yang melayani penerbitan buku secara transparan dan terpercaya.",
};

export default async function TentangPage() {
  const c = await getSiteContent();
  const paragraphs = c["about.paragraphs"];
  const pillars = c["about.pillars"];
  const team = c["about.team"].map((m) => ({
    ...m,
    initial: m.name
      .replace(/^(prof|dr|drs|ir|h|hj)\.?\s+/gi, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join(""),
  }));
  return (
    <>
      <PageHero
        title="Tentang Kami"
        subtitle="Mengenal UNINUS Press sebagai unit penerbitan Universitas Islam Nusantara."
      />

      <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <SectionHeading
          title="UNINUS Press"
          subtitle="Menerbitkan karya ilmu pengetahuan untuk kemaslahatan umat."
        />
        <div className="mt-10 space-y-6 text-lg leading-relaxed text-gray-700">
          {paragraphs.map((t, i) => (
            <p key={i}>{t}</p>
          ))}
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {pillars.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-ink/10 bg-white p-8 shadow-sm"
            >
              <h3 className="font-display inline-block border-b-2 border-uninus-yellow pb-1 text-xl font-semibold text-ink">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-gray-600">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-uninus-soft py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            title="Tim Redaksi"
            subtitle="Para profesional yang mendampingi setiap naskah hingga terbit."
          />
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => (
              <div
                key={member.name + member.role}
                className="rounded-2xl border border-ink/10 bg-white p-6 text-center shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-uninus font-display text-2xl font-semibold text-white">
                  {member.initial}
                </div>
                <h3 className="mt-4 text-sm font-bold leading-snug text-ink">
                  {member.name}
                </h3>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-uninus">
                  {member.role}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}