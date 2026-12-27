"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { profile } from "@/data/profile";
import { createGame } from "./engine";
import styles from "./game.module.css";

const BEST_KEY = "portfolio-game-best";
const read = { status: "read", level: 1, score: 0, lives: 3 };

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

export default function GameStage({ levels, children }) {
  const [state, setState] = useState(read);
  const [best, setBest] = useState(0);
  const [touch, setTouch] = useState(false);
  const canvas = useRef(null);
  const text = useRef(null);
  const game = useRef(null);
  const playButton = useRef(null);
  const playing = state.status !== "read";

  useEffect(() => {
    game.current = createGame({
      canvas: canvas.current,
      sections: () => [...text.current.querySelectorAll("[data-level]")],
      reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
      onChange(next) {
        setState(next);
        if (next.status !== "won" && next.status !== "over") return;
        const top = Math.max(readBest(), next.score);
        setBest(top);
        try {
          localStorage.setItem(BEST_KEY, String(top));
        } catch {}
      },
    });
    return () => {
      game.current.destroy();
      delete document.documentElement.dataset.playing;
    };
  }, []);

  const start = useCallback(() => {
    setTouch(matchMedia("(pointer: coarse)").matches);
    // Level one lifts off from where the reader sees it.
    window.scrollTo({ top: 0, behavior: "instant" });
    document.documentElement.dataset.playing = "true";
    document.fonts.ready.then(() => game.current.start());
  }, []);

  const quit = useCallback(() => {
    game.current.quit();
    delete document.documentElement.dataset.playing;
    playButton.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!playing) return;
    const g = game.current;
    const direction = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right" };
    const down = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (direction[e.key]) {
        g.key(direction[e.key], true);
        e.preventDefault();
      } else if (e.key === " " && !e.target.closest?.("button, a")) {
        g.launch();
        e.preventDefault();
      } else if (e.key === "Escape") quit();
      else if (e.key === "p" && !e.repeat) {
        g.pause();
        if (state.status === "paused") g.resume();
      }
    };
    const up = (e) => direction[e.key] && g.key(direction[e.key], false);
    const blur = () => g.pause();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [playing, quit, state.status]);

  return (
    <>
      <canvas
        ref={canvas}
        className={styles.canvas}
        aria-hidden="true"
        onPointerDown={(e) => game.current.aim(e.clientX)}
        onPointerMove={(e) => game.current.aim(e.clientX)}
        onPointerUp={() => game.current.launch()}
      />
      <div ref={text} className={styles.text}>{children}</div>

      {!playing && (
        <button ref={playButton} type="button" className={styles.play} onClick={start}>
          <span>Play this page</span>
          <i aria-hidden="true" />
        </button>
      )}

      {playing && (
        <div className={styles.hud}>
          <p>
            <span aria-label={`Score ${state.score}`}>{state.score}</span>
            <span aria-label={`Level ${state.level} of ${levels}`}>{state.level}/{levels}</span>
            <span className={styles.hearts} aria-label={`${state.lives} lives`}>
              {Array.from({ length: state.lives }, (_, i) => (
                <svg key={i} viewBox="0 0 14 13" aria-hidden="true"><path d="M7 12C-3 5 2-2 7 3c5-5 10 2 0 9Z" /></svg>
              ))}
            </span>
          </p>
          <div>
            {(state.status === "play" || state.status === "ready") && (
              <button type="button" onClick={() => game.current.pause()}>Pause</button>
            )}
            <button type="button" onClick={quit}>Quit</button>
          </div>
        </div>
      )}

      {state.status === "ready" && (
        <p className={styles.hint}>
          {touch ? "Drag to move, lift your finger to launch" : "Click or press space to launch"}
        </p>
      )}

      {["paused", "over", "won"].includes(state.status) && (
        <div className={styles.panel} role="dialog" aria-label="Game">
          {state.status === "paused" && (
            <>
              <h2>Paused</h2>
              <button type="button" autoFocus onClick={() => game.current.resume()}>Keep playing</button>
            </>
          )}
          {state.status === "over" && (
            <>
              <h2>Out of retries</h2>
              <p>You scored {state.score}. Your best is {best}.</p>
              <button type="button" autoFocus onClick={start}>Try again</button>
            </>
          )}
          {state.status === "won" && (
            <>
              <h2>You cleared my whole career</h2>
              <p>You scored {state.score}. Your best is {best}. There&apos;s nothing left to read, so you may as well write to me.</p>
              <a href={`mailto:${profile.email}`}>Email Vishal</a>
              <button type="button" onClick={start}>Play again</button>
            </>
          )}
          <button type="button" className={styles.quiet} onClick={quit}>Back to reading</button>
        </div>
      )}
      {!playing && (
        <footer className={styles.footer}>
          <Link href="/">Read the full version</Link>
        </footer>
      )}
    </>
  );
}
