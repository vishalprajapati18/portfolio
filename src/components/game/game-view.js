import { Hanken_Grotesk } from "next/font/google";
import JsonLd from "@/components/shared/json-ld";
import GameStage from "./game-stage";
import { levels } from "./levels";
import styles from "./game.module.css";

const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--sans" });

function Bright({ part }) {
  if (!part.href) return <strong data-strong>{part.text}</strong>;
  const outside = part.href.startsWith("http");
  return (
    <a data-strong href={part.href} {...(outside && { target: "_blank", rel: "noopener" })}>
      {part.text}
    </a>
  );
}

export default function GameView() {
  return (
    <main className={`${styles.page} ${sans.variable}`}>
      <JsonLd />
      <GameStage levels={levels.length}>
        {levels.map((l, i) => {
          const Heading = i ? "h2" : "h1";
          return (
            <section key={l.id} className={styles.level}>
              <div data-level={i}>
                <Heading>{l.title}</Heading>
                <p>{l.text.map((part, n) => (typeof part === "string" ? part : <Bright key={n} part={part} />))}</p>
              </div>
            </section>
          );
        })}
      </GameStage>
    </main>
  );
}
