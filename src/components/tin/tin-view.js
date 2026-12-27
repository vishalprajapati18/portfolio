import { DM_Mono, Hanken_Grotesk, Titan_One } from "next/font/google";
import ContactForm from "@/components/shared/contact-form";
import JsonLd from "@/components/shared/json-ld";
import { about, education, familiar, figures, journey, learning, profile, projects, toolkit } from "@/data/profile";
import { Fish } from "./art";
import TinBoard from "./tin-board";
import Water from "./water";
import styles from "./tin.module.css";

const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--sans" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--mono" });
const chunky = Titan_One({ subsets: ["latin"], weight: "400", variable: "--chunky" });

export default function TinView() {
  return (
    <div className={`${styles.page} ${sans.variable} ${mono.variable} ${chunky.variable}`}>
      <JsonLd />
      <noscript>
        <style>{`[data-slot]{transform:none!important;opacity:1!important}`}</style>
      </noscript>
      <Water />
      <main>
        <TinBoard projects={projects} />

        <div className={styles.table}>
          <section className={styles.postcard} aria-labelledby="about">
            <div className={styles.message}>
              <h2 id="about">Hello from New Delhi</h2>
              {about.map((p) => <p key={p}>{p}</p>)}
              <p className={styles.signed}>{profile.firstName}</p>
            </div>
            <div className={styles.address} aria-hidden="true">
              <svg className={styles.stamp} viewBox="0 0 100 120">
                <rect x="3" y="3" width="94" height="114" fill="#fffdf6" stroke="#fffdf6" strokeWidth="6" strokeDasharray="0 9.600" strokeLinecap="round" />
                <rect x="11" y="11" width="78" height="98" fill="#4f9d9a" />
                <path d="M11 82c13-8 26 8 39 0s26 8 39 0v27H11Z" fill="#2b6f78" />
                <Fish x={50} y={54} s={0.92} fill="#fdf1d8" eye="#2b6f78" />
                <text x="18" y="30" fill="#fdf1d8" fontSize="13" fontWeight="700">5 yrs</text>
              </svg>
              <svg className={styles.postmark} viewBox="0 0 150 80" fill="none" stroke="#2b3a4a" strokeWidth="2">
                <circle cx="40" cy="40" r="34" /><circle cx="40" cy="40" r="22" />
                <path d="M78 22c12-7 22 7 34 0s22 7 34 0M80 40c12-7 20 7 32 0s22 7 34 0M78 58c12-7 22 7 34 0s22 7 34 0" />
              </svg>
              <span>Whoever is reading</span>
              <span>The Internet</span>
              <span />
            </div>
          </section>

          <section className={styles.receipt} aria-labelledby="experience">
            <h2 id="experience">Where I&apos;ve worked</h2>
            <ol>
              {journey.map((j) => (
                <li key={j.id}>
                  <h3>{j.company}</h3>
                  <p>{j.title}</p>
                  <p>{j.dates}</p>
                  <p className={styles.receiptText}>{j.text}</p>
                  <p>{j.note}</p>
                </li>
              ))}
              <li>
                <h3>{education.school}</h3>
                <p>{education.degree}</p>
                <p>{education.dates}</p>
                <p>{education.note}</p>
              </li>
            </ol>
            <p className={styles.total}><span>Total</span><span>5 years</span></p>
          </section>

          <section className={styles.facts} aria-labelledby="facts">
            <h2 id="facts">Payment Facts</h2>
            <p className={styles.serving}>1 engineer per tin, measured on BAANKNET</p>
            <dl>
              {figures.map((f) => (
                <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
              ))}
            </dl>
            <h3>Ingredients</h3>
            <p>{toolkit.flatMap((t) => t.items).join(", ")}.</p>
            <p><b>Contains traces of:</b> {familiar.join(", ")}.</p>
            <p><b>Still marinating:</b> {learning.join(", ")}.</p>
          </section>

          <section className={styles.note} aria-labelledby="contact">
            <span className={styles.pin} aria-hidden="true" />
            <h2 id="contact">Write back</h2>
            <p>Or email <a href={`mailto:${profile.email}`}>{profile.email}</a>.</p>
            <ContactForm styles={styles} />
          </section>
        </div>
      </main>
    </div>
  );
}
