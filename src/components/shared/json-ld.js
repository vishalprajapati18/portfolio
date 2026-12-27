import { education, profile, projects, toolkit } from "@/data/profile";
import { siteUrl } from "@/lib/site";

export default function JsonLd() {
  const personId = `${siteUrl}/#person`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${siteUrl}/#page`,
        url: `${siteUrl}/`,
        name: `${profile.name}, ${profile.headline}`,
        description: profile.description,
        inLanguage: "en",
        isPartOf: { "@id": `${siteUrl}/#website` },
        mainEntity: { "@id": personId },
      },
      { "@type": "WebSite", "@id": `${siteUrl}/#website`, url: `${siteUrl}/`, name: profile.name, publisher: { "@id": personId } },
      {
        "@type": "Person",
        "@id": personId,
        name: profile.name,
        url: `${siteUrl}/`,
        jobTitle: profile.role,
        description: profile.description,
        email: `mailto:${profile.email}`,
        address: { "@type": "PostalAddress", addressLocality: "New Delhi", addressCountry: "IN" },
        worksFor: { "@type": "Organization", ...profile.company },
        alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
        knowsLanguage: ["en", "hi"],
        knowsAbout: toolkit.flatMap((t) => t.items),
        sameAs: [profile.linkedin, profile.github],
      },
      {
        "@type": "ItemList",
        name: `Projects by ${profile.name}`,
        itemListElement: projects.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: { "@type": "CreativeWork", name: p.name, description: p.summary, ...(p.url && { url: p.url }), contributor: { "@id": personId } },
        })),
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
