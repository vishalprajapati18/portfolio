import { about, education, journey, profile, projects, toolkit } from "@/data/profile";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const body = [
    `# ${profile.name}`,
    `> ${profile.description}`,
    `- Website: ${siteUrl}\n- Email: ${profile.email}\n- LinkedIn: ${profile.linkedin}\n- GitHub: ${profile.github}`,
    `## About\n\n${about.join("\n\n")}`,
    `## Projects\n\n${projects
      .map((p) => `### ${p.name}${p.url ? ` (${p.url})` : ""}\n\n${p.summary}\n\n${p.points.map((x) => `- ${x}`).join("\n")}\n\nStack: ${p.stack.join(", ")}`)
      .join("\n\n")}`,
    `## Experience\n\n${journey.map((j) => `- ${j.title}, ${j.company}, ${j.place} (${j.dates}). ${j.text}`).join("\n")}`,
    `## Skills\n\n${toolkit.map((t) => `- ${t.group}: ${t.items.join(", ")}`).join("\n")}`,
    `## Education\n\n${education.degree}, ${education.school}, ${education.dates}`,
  ].join("\n\n");
  return new Response(`${body}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
