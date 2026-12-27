"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { profile } from "@/data/profile";
import { Fish, ProjectIcon, trinkets } from "./art";
import { useDrag } from "./use-drag";
import styles from "./tin.module.css";

const RIGHT = 438;
const OPEN = 0.56;
const label = ["pink", "aqua", "cream", "lilac", "mint"];

// The lid is a flat sheet folded back on itself. "fold" is where it bends, and
// the flap is the peeled part, mirrored to the left of the fold.
function lidShape(p) {
  const fold = RIGHT - p * 416;
  const width = RIGHT - fold;
  const left = fold - width;
  const r = Math.min(40, width);
  return {
    fold,
    width,
    tab: 2 * fold - 446,
    flap: `M${fold} 18H${left + r}Q${left} 18 ${left} ${18 + r}V${276 - r}Q${left} 276 ${left + r} 276H${fold}Z`,
  };
}

function Ticket({ project, index, spilled, onOpen }) {
  const { handlers, moved } = useDrag();
  return (
    <li
      className={styles.ticketSlot}
      data-slot={index}
      data-spilled={spilled}
      style={{ "--i": index }}
      {...handlers}
    >
      <button
        type="button"
        className={styles.ticket}
        data-tint={label[index % label.length]}
        tabIndex={spilled ? 0 : -1}
        aria-haspopup="dialog"
        onClick={() => !moved.current && onOpen(project.id)}
      >
        <span className={styles.stub}>
          <span className={styles.badge}><ProjectIcon id={project.id} /></span>
          No. {project.no}
        </span>
        <span className={styles.ticketName}>{project.name.replace("ToP", "To\u200bP")}</span>
        <span className={styles.ticketKind}>{project.kind}</span>
      </button>
    </li>
  );
}

function Trinket({ item }) {
  const { handlers } = useDrag();
  return (
    <span className={styles.trinket} data-trinket={item.id} style={{ width: item.size }} {...handlers}>
      {item.art}
    </span>
  );
}

function Details({ project, index, register }) {
  return (
    <dialog
      ref={(el) => register(project.id, el)}
      className={styles.details}
      data-tint={label[index % label.length]}
      aria-labelledby={`title-${project.id}`}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <div className={styles.detailsInner}>
        <div className={styles.detailsTop}>
          <span className={styles.badge}><ProjectIcon id={project.id} /></span>
          <span>No. {project.no}</span>
          <form method="dialog">
            <button className={styles.close} aria-label="Close">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" /></svg>
            </button>
          </form>
        </div>
        <h2 id={`title-${project.id}`}>{project.name}</h2>
        <p className={styles.mono}>{project.kind}, {project.when}</p>
        <p className={styles.summary}>{project.summary}</p>
        <ul>{project.points.map((p) => <li key={p}>{p}</li>)}</ul>
        <p className={styles.mono}>{project.stack.join(", ")}</p>
        {project.url && (
          <a className={styles.visit} href={project.url} target="_blank" rel="noopener">
            {project.url.includes("github.com") ? "See the source" : `Visit ${project.name}`}
          </a>
        )}
      </div>
    </dialog>
  );
}

export default function TinBoard({ projects }) {
  const [spilled, setSpilled] = useState(false);
  const [face, setFace] = useState(5);
  const [rolling, setRolling] = useState(false);
  const board = useRef(null);
  const tin = useRef(null);
  const lidArt = useRef(null);
  const progress = useRef(0);
  const frame = useRef(0);
  const pull = useRef(null);
  const dialogs = useRef({});

  const paint = useCallback((p) => {
    progress.current = p;
    const s = lidShape(p);
    if (!lidArt.current) return;
    const el = {};
    lidArt.current.querySelectorAll("[data-part]").forEach((n) => (el[n.dataset.part] = n));
    el.clip.setAttribute("width", s.fold);
    el.flap.setAttribute("d", s.flap);
    el.flapShade.setAttribute("d", s.flap);
    el.flapGroup.style.opacity = s.width > 3 ? 1 : 0;
    el.emboss.setAttribute("transform", `translate(${s.fold - s.width * 0.5} 147)`);
    el.emboss.style.opacity = Math.max(0, Math.min(1, (s.width - 110) / 60));
    el.shadow.setAttribute("x", s.fold);
    el.tab.setAttribute("transform", `translate(${s.tab} 147)${p > 0.03 ? " scale(-1 1)" : ""}`);
  }, []);

  const animate = useCallback((to) => {
    cancelAnimationFrame(frame.current);
    setSpilled(to > 0.3);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return paint(to);
    const from = progress.current;
    const start = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - start) / 850);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      paint(from + (to - from) * e);
      if (k < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [paint]);

  // Work out how far each ticket has to travel to sit inside the tin.
  useEffect(() => {
    const measure = () => {
      const t = tin.current;
      board.current.style.setProperty("--tin-top", `${t.offsetTop}px`);
      board.current.style.setProperty("--tin-left", `${t.offsetLeft}px`);
      const cx = t.offsetLeft + t.offsetWidth * 0.52;
      const cy = t.offsetTop + t.offsetHeight * 0.44;
      board.current.querySelectorAll("[data-slot]").forEach((el) => {
        const list = el.offsetParent === board.current ? { offsetLeft: 0, offsetTop: 0 } : el.offsetParent;
        el.style.setProperty("--tx", `${cx - list.offsetLeft - el.offsetLeft - el.offsetWidth / 2}px`);
        el.style.setProperty("--ty", `${cy - list.offsetTop - el.offsetTop - el.offsetHeight / 2}px`);
      });
    };
    measure();
    window.addEventListener("resize", measure);
    const timer = setTimeout(() => {
      board.current?.setAttribute("data-ready", "true");
      animate(OPEN);
    }, 650);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame.current);
      window.removeEventListener("resize", measure);
    };
  }, [animate]);

  const toggle = () => animate(progress.current > OPEN / 2 ? 0 : OPEN);

  const lid = {
    onPointerDown(e) {
      cancelAnimationFrame(frame.current);
      e.currentTarget.setPointerCapture(e.pointerId);
      pull.current = { x: e.clientX, p: progress.current, moved: false, scale: 460 / tin.current.offsetWidth };
    },
    onPointerMove(e) {
      const d = pull.current;
      if (!d) return;
      const dx = e.clientX - d.x;
      if (Math.abs(dx) > 5) d.moved = true;
      if (d.moved) paint(Math.max(0, Math.min(OPEN + 0.04, d.p - (dx * d.scale) / 832)));
    },
    onPointerUp() {
      const d = pull.current;
      pull.current = null;
      if (!d) return;
      if (!d.moved) return toggle();
      animate(progress.current > (d.p > OPEN / 2 ? OPEN * 0.75 : OPEN * 0.25) ? OPEN : 0);
    },
    onPointerCancel() {
      pull.current = null;
      animate(OPEN);
    },
  };

  const open = (id) => dialogs.current[id]?.showModal();

  const surprise = () => {
    if (rolling) return;
    const pick = Math.floor(Math.random() * projects.length);
    setRolling(true);
    if (!spilled) animate(OPEN);
    setTimeout(() => setFace((pick % 6) + 1), 300);
    setTimeout(() => {
      setRolling(false);
      open(projects[pick].id);
    }, 750);
  };

  const start = lidShape(0);
  const pips = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }[face];

  return (
    <section className={styles.board} ref={board} aria-label="Projects">
      <h1 className={styles.nameTag}>
        <span className={styles.pin} aria-hidden="true" />
        {profile.name}
        <span className={styles.nameRole}>Backend engineer in New Delhi. I build payment systems.</span>
      </h1>

      <button type="button" className={styles.dice} onClick={surprise} data-rolling={rolling}>
        <span className={styles.die} aria-hidden="true">
          {pips.map((n) => (
            <i key={n} style={{ gridArea: `${Math.ceil(n / 3)} / ${((n - 1) % 3) + 1}` }} />
          ))}
        </span>
        Surprise me
      </button>

      <div className={styles.tin} ref={tin}>
        <svg viewBox="0 0 460 320" className={styles.tinBase} aria-hidden="true">
          <defs>
            <linearGradient id="steel" x2="1" y2="1">
              <stop stopColor="#f4f7f8" /><stop offset=".3" stopColor="#b9c3c9" /><stop offset=".55" stopColor="#eef2f4" /><stop offset="1" stopColor="#8d99a1" />
            </linearGradient>
            <linearGradient id="side" x2="1">
              <stop stopColor="#7d8a93" /><stop offset=".2" stopColor="#dfe5e8" /><stop offset=".5" stopColor="#9aa6ae" /><stop offset=".8" stopColor="#e4e9ec" /><stop offset="1" stopColor="#77848d" />
            </linearGradient>
            <pattern id="gingham" width="22" height="22" patternUnits="userSpaceOnUse">
              <rect width="22" height="22" fill="#fdf1d8" /><path d="M0 0h11v22H0zM0 0h22v11H0z" fill="#ecbf62" fillOpacity=".5" />
            </pattern>
          </defs>
          <rect x="6" y="28" width="448" height="284" rx="62" fill="url(#side)" />
          <rect x="6" y="4" width="448" height="286" rx="60" fill="url(#steel)" />
          <rect x="18" y="14" width="424" height="266" rx="48" fill="#6f7d86" />
          <rect x="22" y="22" width="416" height="256" rx="42" fill="url(#gingham)" />
          <path d="M22 70V64a42 42 0 0 1 42-42H396a42 42 0 0 1 42 42v14C430 48 410 40 390 40H70C48 40 30 48 22 70Z" fill="#3c2a10" opacity=".22" />
          <g transform="translate(330 232)"><circle r="15" fill="#c93f2b" /><circle r="9" fill="none" stroke="#8d2516" strokeWidth="2" /></g>
          <g transform="translate(382 214)"><circle r="12" fill="#58aaa0" /><circle r="6" fill="none" stroke="#246d65" strokeWidth="2" /></g>
          <g transform="translate(282 246)"><circle r="8" fill="#fff" /><circle r="3" cx="-2" cy="-2" fill="#dfe8ec" /></g>
        </svg>
      </div>

      <ol className={styles.tickets}>
        {projects.map((p, i) => <Ticket key={p.id} project={p} index={i} spilled={spilled} onOpen={open} />)}
      </ol>

      <div className={`${styles.tin} ${styles.tinLid}`}>
        <svg ref={lidArt} viewBox="0 0 460 320" aria-hidden="true">
          <defs>
            <clipPath id="lidClip"><rect data-part="clip" x="0" y="0" width={start.fold} height="320" /></clipPath>
            <clipPath id="innerClip"><rect x="22" y="18" width="416" height="258" rx="42" /></clipPath>
            <linearGradient id="flapSteel" x2="1">
              <stop stopColor="#e9eef0" /><stop offset=".45" stopColor="#ccd4d9" /><stop offset=".85" stopColor="#f8fafb" /><stop offset="1" stopColor="#96a2aa" />
            </linearGradient>
            <linearGradient id="foldShadow" x2="1"><stop stopOpacity=".35" /><stop offset="1" stopOpacity="0" /></linearGradient>
          </defs>
          <g clipPath="url(#lidClip)">
            <g clipPath="url(#innerClip)">
              <rect x="22" y="18" width="416" height="258" fill="url(#gingham)" />
              <rect x="22" y="18" width="416" height="164" fill="#cf4430" />
              <g opacity=".16">
                {[0, 1, 2, 3].flatMap((row) =>
                  [0, 1, 2, 3, 4].map((col) => (
                    <Fish key={`${row}-${col}`} x={50 + col * 92 + (row % 2) * 40} y={42 + row * 40} s={0.85} flip={row % 2} fill="#7d1c0e" eye="#7d1c0e" />
                  ))
                )}
              </g>
              <rect x="22" y="182" width="416" height="9" fill="#22344a" />
              <g className={styles.tinText}>
                <g fill="#22344a" transform="translate(3 4)"><text x="48" y="88" fontSize="56">TINNED</text><text x="49" y="136" fontSize="41">PROJECTS</text></g>
                <g fill="#fdf1d8"><text x="48" y="88" fontSize="56">TINNED</text><text x="49" y="136" fontSize="41">PROJECTS</text></g>
              </g>
              <Fish x={352} y={58} s={1.02} /><Fish x={362} y={88} s={1.02} flip /><Fish x={352} y={118} s={1.02} />
              <text x="50" y="165" className={styles.tinSmall}>Packed by Vishal, New Delhi</text>
              <rect x="22" y="18" width="416" height="258" rx="42" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="5" />
            </g>
          </g>
          <g clipPath="url(#innerClip)">
            <rect data-part="shadow" x={start.fold} y="18" width="34" height="258" fill="url(#foldShadow)" />
          </g>
          <g data-part="flapGroup" style={{ opacity: 0 }}>
            <path data-part="flapShade" d={start.flap} fill="#223" opacity=".18" transform="translate(-3 7)" />
            <path data-part="flap" d={start.flap} fill="url(#flapSteel)" stroke="#fff" strokeOpacity=".7" strokeWidth="2" />
            <g data-part="emboss" fill="none" style={{ opacity: 0 }}>
              <circle r="42" stroke="#fff" strokeWidth="3" /><circle r="39" stroke="#8f9ba3" strokeWidth="2" />
              <circle r="26" stroke="#fff" strokeWidth="2.500" /><circle r="24" stroke="#9fabb2" strokeWidth="1.500" />
            </g>
          </g>
          <g data-part="tab" transform={`translate(${start.tab} 147)`}>
            <rect x="-52" y="-15" width="62" height="36" rx="18" fill="#1b2a33" opacity=".22" />
            <rect x="-50" y="-18" width="60" height="36" rx="18" fill="none" stroke="#7b8890" strokeWidth="11" />
            <rect x="-50" y="-18" width="60" height="36" rx="18" fill="none" stroke="#e6ecef" strokeWidth="7" />
            <circle cx="6" r="7" fill="#aab5bc" stroke="#6f7c85" strokeWidth="1.500" />
          </g>
        </svg>
        <button type="button" className={styles.lidButton} onClick={(e) => e.detail === 0 && toggle()} {...lid}>
          <span className="sr-only">{spilled ? "Close the tin" : "Open the tin"}</span>
        </button>
      </div>

      <div className={styles.trinkets} aria-hidden="true">
        {trinkets.map((t) => <Trinket key={t.id} item={t} />)}
      </div>

      <ul className={styles.tags}>
        <li><a href={profile.linkedin} target="_blank" rel="noopener me">LinkedIn</a></li>
        <li><a href={profile.github} target="_blank" rel="noopener me">GitHub</a></li>
        <li><a href={`mailto:${profile.email}`}>Email</a></li>
      </ul>

      {projects.map((p, i) => (
        <Details key={p.id} project={p} index={i} register={(id, el) => { dialogs.current[id] = el; }} />
      ))}
    </section>
  );
}
