export function Fish({ x = 0, y = 0, s = 1, flip, fill = "#fdf1d8", eye = "#c93f2b" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-34 0C-22-13 6-15 24-2L37-11C35-4 35 4 37 11L24 2C6 15-22 13-34 0Z" fill={fill} />
      <circle cx="-22" cy="-2" r="2.2" fill={eye} />
      <path d="M-14-7c3 4 3 10 0 14" stroke={eye} strokeWidth="1.6" fill="none" />
    </g>
  );
}

const icons = {
  baanknet: <path d="M9 6l7 7M7 8l4-4M14 15l4-4M12 10l-8 8M13 21h8" />,
  ibbi: <path d="M12 4v16M7 20h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z" />,
  crm: <path d="M4 8h13l-4-4M20 16H7l4 4" />,
  "success-ai": <path d="M3 6h18v12H3zM3 7l9 7 9-7" />,
  bluechain: <path d="M6 4v16M12 6v14M18 3v14M4 8h4v7H4zM10 10h4v6h-4zM16 6h4v7h-4z" />,
  misterz: <path d="M4 12h16v8H4zM8 12V4h8v8M10 7.500l1.500 1.500 3-3" />,
  "discord-bot": <path d="M4 5h16v11H11l-5 4v-4H4zM9 10v1M15 10v1" />,
  "resume-to-portfolio": <path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7M14 3v5h5" />,
};
export function ProjectIcon({ id }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[id]}
    </svg>
  );
}

const petals = Array.from({ length: 12 }, (_, i) => i * 30);

export const trinkets = [
  {
    id: "coin", size: 58,
    art: (
      <svg viewBox="0 0 60 60">
        <defs><radialGradient id="gold" cx=".35" cy=".3"><stop stopColor="#ffe89a" /><stop offset=".6" stopColor="#e2ab38" /><stop offset="1" stopColor="#a97415" /></radialGradient></defs>
        <circle cx="30" cy="30" r="28" fill="url(#gold)" />
        <circle cx="30" cy="30" r="22" fill="none" stroke="#9a6a14" strokeOpacity=".6" strokeWidth="1.5" strokeDasharray="2 2.6" />
        <path d="M21 19h18M21 25.500h18M21 19h6c9 0 9 13 0 13h-5l12 11" fill="none" stroke="#8a5b0c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "button", size: 44,
    art: (
      <svg viewBox="0 0 60 60">
        <defs><radialGradient id="teal" cx=".35" cy=".3"><stop stopColor="#8fd8cb" /><stop offset=".7" stopColor="#3f9c91" /><stop offset="1" stopColor="#236d66" /></radialGradient></defs>
        <circle cx="30" cy="30" r="28" fill="url(#teal)" />
        <circle cx="30" cy="30" r="19" fill="none" stroke="#1f625b" strokeOpacity=".55" strokeWidth="3" />
        <g fill="#174e49"><circle cx="24" cy="24" r="3.4" /><circle cx="36" cy="24" r="3.4" /><circle cx="24" cy="36" r="3.4" /><circle cx="36" cy="36" r="3.4" /></g>
      </svg>
    ),
  },
  {
    id: "marigold", size: 52,
    art: (
      <svg viewBox="0 0 60 60">
        <g fill="#f0941f">{petals.map((a) => <ellipse key={a} cx="30" cy="11" rx="7" ry="10" transform={`rotate(${a} 30 30)`} />)}</g>
        <g fill="#ffb637">{petals.map((a) => <ellipse key={a} cx="30" cy="18" rx="5.500" ry="8" transform={`rotate(${a + 15} 30 30)`} />)}</g>
        <circle cx="30" cy="30" r="8" fill="#d97612" />
      </svg>
    ),
  },
  {
    id: "clip", size: 60,
    art: (
      <svg viewBox="0 0 60 60" fill="none" strokeLinecap="round">
        <path d="M18 42 40 20a7 7 0 0 0-10-10L9 31a12 12 0 0 0 17 17l20-20" stroke="#75828c" strokeWidth="4.500" />
        <path d="M18 42 40 20a7 7 0 0 0-10-10L9 31a12 12 0 0 0 17 17l20-20" stroke="#e8eef1" strokeWidth="1.800" />
      </svg>
    ),
  },
  {
    id: "star", size: 46,
    art: (
      <svg viewBox="0 0 60 60">
        <defs><linearGradient id="pinkish" x2="1" y2="1"><stop stopColor="#ffc3cf" /><stop offset="1" stopColor="#d9617e" /></linearGradient></defs>
        <path d="M30 5l7.500 16 17.500 2-13 12 3.500 17.500L30 44l-15.500 8.500L18 35 5 23l17.500-2z" fill="url(#pinkish)" stroke="#fff" strokeOpacity=".6" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    ),
  },
];
