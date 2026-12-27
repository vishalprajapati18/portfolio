"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { baseHatch, coil, mouthHatch, shadeHatch } from "./drawing";
import styles from "./lamp.module.css";

const links = [
  { id: "about", numeral: "i" },
  { id: "work", numeral: "ii" },
  { id: "journey", numeral: "iii" },
  { id: "toolkit", numeral: "iv" },
  { id: "contact", numeral: "v" },
];

// Joints in the drawing's own coordinates.
const VIEW = { w: 620, h: 760 };
const P = { x: 262, y: 150 };
const E = { x: 428, y: 352 };
const B = { x: 300, y: 556 };

const hatches = {
  shade: shadeHatch(),
  mouth: mouthHatch(),
  base: baseHatch(292, 590, 124, 44),
  upper: coil(P.x + 34, P.y + 72, E.x - 12, E.y + 8, 11, 9),
  lower: coil(E.x - 4, E.y + 44, B.x + 36, B.y - 20, 10, 9),
};

function Rod({ a, b }) {
  return (
    <>
      <path d={`M${a.x} ${a.y}L${b.x} ${b.y}`} stroke="#fff" strokeWidth="21" />
      <path d={`M${a.x} ${a.y}L${b.x} ${b.y}`} stroke="var(--cobalt)" strokeWidth="3" strokeDasharray="70 7 120 5" />
    </>
  );
}

function Joint({ at }) {
  return (
    <g transform={`translate(${at.x} ${at.y})`}>
      <circle r="21" fill="#fff" />
      <circle r="12" fill="var(--cobalt)" />
      <circle r="5.5" fill="#fff" />
    </g>
  );
}

export default function LampHero({ children }) {
  const [lit, setLit] = useState("work");
  const [on, setOn] = useState(true);
  const [angle, setAngle] = useState(-4);
  const svg = useRef(null);
  const nav = useRef(null);
  const touched = useRef(false);

  const aim = useCallback((id) => {
    const target = nav.current?.querySelector(`[data-id="${id}"]`);
    if (!target || !svg.current) return;
    const box = svg.current.getBoundingClientRect();
    const scale = box.width / VIEW.w;
    const t = target.getBoundingClientRect();
    const dx = t.left + t.width / 2 - (box.left + P.x * scale);
    const dy = t.top + t.height / 2 - (box.top + P.y * scale);
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI - 180;
    if (deg < -180) deg += 360;
    setAngle(Math.round(deg * 10) / 10);
  }, []);

  useEffect(() => {
    const update = () => aim(lit);
    update();
    document.fonts?.ready.then(update);
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [aim, lit]);

  // Without a cursor to follow, the lamp looks over the list by itself until
  // someone touches it.
  useEffect(() => {
    if (!matchMedia("(hover: none) and (prefers-reduced-motion: no-preference)").matches) return;
    const timer = setInterval(() => {
      if (touched.current || document.hidden || window.scrollY > window.innerHeight) return;
      setLit((id) => links[(links.findIndex((l) => l.id === id) + 1) % links.length].id);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  const point = (id) => {
    touched.current = true;
    setLit(id);
  };
  const toggle = () => setOn((v) => !v);

  return (
    <header className={styles.hero} data-on={on}>
      <span className={styles.moon} aria-hidden="true" />
      <svg className={styles.stars} aria-hidden="true">
        <g fill="#fff">
          <circle cx="47%" cy="13%" r="3" />
          <circle cx="92%" cy="29%" r="3" />
          <circle cx="58%" cy="46%" r="2" />
          <circle cx="5%" cy="38%" r="2.5" />
          <circle cx="34%" cy="93%" r="2" />
        </g>
        <svg x="66%" y="5%" overflow="visible">
          <path d="M0-14v28M-14 0h28" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </svg>

      <svg ref={svg} className={styles.lamp} viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} role="group" aria-label="Desk lamp">
        <defs>
          <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <linearGradient id="beam" x1="1" x2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0.26" />
            <stop offset="0.35" stopColor="#fff" stopOpacity="0.15" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        <g className={styles.head} style={{ transform: `translate(${P.x}px, ${P.y}px) rotate(${angle}deg)` }}>
          <g className={styles.beam} fill="url(#beam)">
            <path d="M-172-92-1900-330V330L-172 92Z" />
            <path d="M-172-86-1900-250V250L-172 86Z" opacity="0.7" />
            <path d="M-172-80-1900-170V170L-172 80Z" opacity="0.6" />
          </g>
        </g>

        <g filter="url(#rough)">
          <path
            fill="#fff"
            d="M-420 790C-250 742-120 700-10 660 90 624 180 604 300 604 470 604 640 650 860 672 1200 706 1700 700 2600 690V790Z"
          />
          <g fill="none" stroke="var(--cobalt)" strokeWidth="5" strokeLinecap="round">
            <path d="M60 716C120 690 160 676 214 666M126 744C190 714 236 702 300 694M452 678C520 682 580 692 636 706M420 728C500 722 590 730 700 748" />
          </g>
          <ellipse cx="300" cy="646" rx="142" ry="22" fill="var(--cobalt)" opacity="0.2" />
          <path fill="#fff" stroke="var(--cobalt)" strokeWidth="4" d="M168 590V630C168 664 416 664 416 630V590Z" />
          <path d={hatches.base} stroke="var(--cobalt)" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <ellipse cx="292" cy="590" rx="124" ry="27" fill="#fff" stroke="var(--cobalt)" strokeWidth="4" />
          <path d="M186 594C196 580 220 574 246 572" stroke="var(--cobalt)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M272 548h56v40c0 10-56 10-56 0Z" fill="#fff" stroke="var(--cobalt)" strokeWidth="4" />
          <g fill="none" strokeLinecap="round">
            <path d={hatches.lower} stroke="#fff" strokeWidth="4.5" />
            <Rod a={E} b={B} />
            <path d={hatches.upper} stroke="#fff" strokeWidth="4.5" />
            <Rod a={P} b={E} />
          </g>
          <Joint at={E} />
        </g>

        <g className={styles.head} style={{ transform: `translate(${P.x}px, ${P.y}px) rotate(${angle}deg)` }}>
          <g
            className={styles.shade}
            role="switch"
            aria-checked={on}
            aria-label="Lamp light"
            tabIndex={0}
            onClick={toggle}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggle();
              }
            }}
          >
            <g filter="url(#rough)">
              <path d="M8-13h-40v26H8Z" fill="#fff" />
              <path
                fill="#fff"
                d="M-24-24C-58-74-120-94-172-92A36 92 0 0 0-172 92C-120 94-58 74-24 24-18 10-18-10-24-24Z"
              />
              <path d={hatches.shade} stroke="var(--cobalt)" strokeWidth="1.9" fill="none" strokeLinecap="round" />
              <path d="M-118-66C-98-64-82-56-70-44" stroke="var(--cobalt)" strokeWidth="4" fill="none" strokeLinecap="round" />
              <ellipse cx="-172" rx="36" ry="90" fill="var(--cobalt)" stroke="#fff" strokeWidth="6" />
              <path d={hatches.mouth} stroke="#fff" strokeWidth="1.5" opacity="0.6" fill="none" strokeLinecap="round" />
              <ellipse className={styles.bulb} cx="-176" cy="0" rx="27" ry="34" />
              <path d="M-190-12c3-8 8-12 14-13" stroke="var(--cobalt)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            </g>
          </g>
          <circle r="21" fill="#fff" />
          <circle r="12" fill="var(--cobalt)" />
          <circle r="5.5" fill="#fff" />
        </g>
      </svg>

      <div className={styles.intro}>
        {children}
        <nav ref={nav} aria-label="Sections">
          <ul className={styles.menu}>
            {links.map((l) => (
              <li key={l.id} data-lit={lit === l.id}>
                <span className={styles.numeral} aria-hidden="true">{l.numeral}</span>
                <a
                  href={`#${l.id}`}
                  data-id={l.id}
                  onPointerEnter={(e) => e.pointerType === "mouse" && point(l.id)}
                  onPointerDown={() => point(l.id)}
                  onFocus={() => point(l.id)}
                >
                  <span className={styles.blob} aria-hidden="true" />
                  <span className={styles.word}>{l.id}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className={styles.grain} aria-hidden="true" />
    </header>
  );
}
