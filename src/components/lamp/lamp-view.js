import { Shantell_Sans, Young_Serif } from "next/font/google";
import ContactForm from "@/components/shared/contact-form";
import JsonLd from "@/components/shared/json-ld";
import { about, education, familiar, journey, learning, profile, projects, toolkit } from "@/data/profile";
import LampHero from "./lamp-hero";
import styles from "./lamp.module.css";

const serif = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--serif" });
const hand = Shantell_Sans({ subsets: ["latin"], variable: "--hand" });

function Project({ project, big }) {
  return (
    <article className={big ? styles.bigProject : styles.project}>
      <h3>
        {project.url ? (
          <a href={project.url} target="_blank" rel="noopener">{project.name}</a>
        ) : (
          project.name
        )}
      </h3>
      <p className={styles.meta}>{project.kind}, {project.when}</p>
      <p className={styles.lead}>{big ? project.summary : project.line}</p>
      <ul className={styles.points}>
        {project.points.map((p) => <li key={p}>{p}</li>)}
      </ul>
      <p className={styles.stack}>{project.stack.join(", ")}</p>
    </article>
  );
}

export default function LampView() {
  const [baanknet, ibbi, crm, ...rest] = projects;
  return (
    <div className={`${styles.page} ${serif.variable} ${hand.variable}`}>
      <JsonLd />
      <LampHero>
        <h1 className={styles.hello}>
          hello, i&apos;m <b>Vishal Prajapati</b>
          <span>a backend engineer in New Delhi who builds payment systems</span>
        </h1>
      </LampHero>

      <main className={styles.ground}>
        <section id="about" className={styles.section}>
          <h2>about</h2>
          <div className={styles.prose}>
            {about.map((p) => <p key={p}>{p}</p>)}
          </div>
        </section>

        <section id="work" className={styles.section}>
          <h2>work</h2>
          <Project project={baanknet} big />
        </section>

        <aside className={styles.band} aria-label="Payments record">
          <p>
            ₹3,800 crore paid out.
            <br />
            Zero lost.
          </p>
          <span>The BAANKNET wallet, which now handles more than ₹20 crore a day.</span>
        </aside>

        <div className={styles.section}>
          <div className={styles.pair}>
            <Project project={ibbi} />
            <Project project={crm} />
          </div>
          <h3 className={styles.earlier}>before that, and on the side</h3>
          <div className={styles.pair}>
            {rest.map((p) => <Project key={p.id} project={p} />)}
          </div>
        </div>

        <section id="journey" className={styles.section}>
          <h2>journey</h2>
          <ol className={styles.trail}>
            {journey.map((j) => (
              <li key={j.id}>
                <p className={styles.meta}>{j.dates}</p>
                <h3>{j.company}</h3>
                <p className={styles.lead}>{j.title}, {j.place}</p>
                <p>{j.text}</p>
                <p className={styles.stack}>{j.note}</p>
              </li>
            ))}
            <li>
              <p className={styles.meta}>{education.dates}</p>
              <h3>{education.school}</h3>
              <p className={styles.lead}>{education.degree}</p>
              <p className={styles.stack}>{education.note}</p>
            </li>
          </ol>
        </section>

        <section id="toolkit" className={styles.section}>
          <h2>toolkit</h2>
          <dl className={styles.tools}>
            {toolkit.map((t) => (
              <div key={t.group}>
                <dt>{t.group}</dt>
                <dd>{t.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.aside}>
            I&apos;ve also worked with {familiar.join(", ")}. Right now I&apos;m learning {learning.join(", ")}.
          </p>
        </section>
      </main>

      <footer id="contact" className={styles.contact}>
        <svg className={styles.horizon} viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0H1200V22C1090 34 1010 18 890 30 760 44 660 26 540 36 400 48 300 28 190 38 110 44 50 34 0 40Z" fill="#fff" />
        </svg>
        <div className={styles.contactInner}>
          <div>
            <h2>contact</h2>
            <p>Write to me about backend work, payments, or a system that keeps doing things twice.</p>
            <ul className={styles.links}>
              <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
              <li><a href={profile.linkedin} target="_blank" rel="noopener me">LinkedIn</a></li>
              <li><a href={profile.github} target="_blank" rel="noopener me">GitHub</a></li>
            </ul>
          </div>
          <ContactForm styles={styles} />
        </div>
        <div className={styles.grain} aria-hidden="true" />
      </footer>
    </div>
  );
}
