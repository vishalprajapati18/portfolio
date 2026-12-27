// Breakout where the bricks are the letters of the page.

const TAU = Math.PI * 2;
const POWERS = {
  wide: { note: "scaled out", glyph: (c) => { line(c, -5, 0, 5, 0); line(c, -5, 0, -2, -3); line(c, -5, 0, -2, 3); line(c, 5, 0, 2, -3); line(c, 5, 0, 2, 3); } },
  multi: { note: "consumer group", glyph: (c) => { for (const x of [-4, 0, 4]) dot(c, x, x ? 2 : -3, 1.8); } },
  laser: { note: "batch write", glyph: (c) => { for (const x of [-4, 0, 4]) line(c, x, -4, x, 4); } },
  shield: { note: "dead-letter queue", glyph: (c) => { c.beginPath(); c.moveTo(0, -5); c.lineTo(4.5, -3); c.lineTo(4, 2); c.lineTo(0, 5.5); c.lineTo(-4, 2); c.lineTo(-4.5, -3); c.closePath(); c.fill(); } },
  slow: { note: "rate limit", glyph: (c) => { line(c, -2.5, -4, -2.5, 4); line(c, 2.5, -4, 2.5, 4); } },
  flush: { note: "cache flush", glyph: (c) => { dot(c, 0, 0, 2); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; line(c, Math.cos(a) * 4, Math.sin(a) * 4, Math.cos(a) * 6, Math.sin(a) * 6); } } },
  retry: { note: "retry", gold: true, glyph: (c) => { c.beginPath(); c.moveTo(0, 5); c.bezierCurveTo(-9, -1, -4, -7, 0, -2.5); c.bezierCurveTo(4, -7, 9, -1, 0, 5); c.fill(); } },
};
const DROPS = ["wide", "multi", "laser", "shield", "slow", "flush", "multi", "laser", "retry"];

function line(c, x1, y1, x2, y2) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}
function dot(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}

function measureLetters(section) {
  const letters = [];
  const ruler = document.createElement("canvas").getContext("2d");
  const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let word = 0;
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const style = getComputedStyle(node.parentElement);
    const size = parseFloat(style.fontSize);
    const font = { weight: style.fontWeight, family: style.fontFamily };
    const strong = node.parentElement.closest("[data-strong]") ? ++word : 0;
    ruler.font = `${font.weight} ${size}px ${font.family}`;
    const m = ruler.measureText("x");
    for (let i = 0; i < node.data.length; i++) {
      if (!node.data[i].trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      if (!r.width) continue;
      const base = r.top + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
      letters.push({ ch: node.data[i], x: r.left, base, w: r.width, size, font, strong, color: style.color });
    }
  }
  return letters;
}

export function createGame({ canvas, sections, onChange, reducedMotion }) {
  const c = canvas.getContext("2d");
  let W = 0;
  let H = 0;
  let raf = 0;
  let last = 0;
  let status = "read";
  let level = 0;
  let score = 0;
  let lives = 3;
  let letters = [];
  let total = 0;
  let intro = 0;
  let clearing = 0;
  let balls = [];
  let drops = [];
  let shots = [];
  let bits = [];
  let notes = [];
  let shield = 0;
  let shotClock = 0;
  let time = 0;
  const until = { wide: 0, laser: 0, slow: 0, flush: 0 };
  const keys = new Set();
  const paddle = { x: 0, w: 96, target: 0 };
  const dust = Array.from({ length: 36 }, () => ({ x: Math.random(), y: Math.random(), s: 0.3 + Math.random() }));
  const wanderer = { x: 0.2, y: 0.75, vx: 0.05, vy: -0.06, trail: [] };

  const emit = () => onChange({ status, level: level + 1, score, lives });
  const paddleY = () => H - (W < 700 ? 74 : 40);
  const baseSpeed = () => Math.min(640, 350 + W * 0.19) + level * 18;

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const changed = Math.abs(w - W) > 1;
    W = w;
    H = h;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    paddle.x = paddle.target = Math.min(W, paddle.x || W / 2);
    if (changed && status !== "read" && letters.length) placeLetters(true);
  }

  // Letters start where they sit on the page and glide into the play area.
  function placeLetters(keepState) {
    const alive = keepState ? letters.map((l) => l.alive) : null;
    const raw = measureLetters(sections()[level]);
    const left = Math.min(...raw.map((l) => l.x));
    const right = Math.max(...raw.map((l) => l.x + l.w));
    const top = Math.min(...raw.map((l) => l.base - l.size));
    const bottom = Math.max(...raw.map((l) => l.base));
    const k = Math.min(1.5, (W - 32) / (right - left), (H * 0.52) / (bottom - top));
    const ox = (W - (right - left) * k) / 2;
    const oy = Math.max(72, H * 0.38 - ((bottom - top) * k) / 2);
    letters = raw.map((l, i) => {
      const onScreen = level === 0 && top > -50 && top < H;
      const x = ox + (l.x - left) * k;
      const base = oy + (l.base - top) * k;
      return {
        ...l,
        x, base,
        w: l.w * k,
        size: l.size * k,
        css: `${l.font.weight} ${l.size * k}px ${l.font.family}`,
        fromX: onScreen ? l.x : x + (Math.random() - 0.5) * 60,
        fromY: onScreen ? l.base : base - 120 - Math.random() * 160,
        delay: onScreen ? 0 : Math.random() * 0.35,
        alive: alive ? alive[i] : true,
      };
    });
    total = letters.length;
    intro = keepState ? 1 : 0;
  }

  function serve() {
    balls = [{ x: paddle.x, y: paddleY() - 12, vx: 0, vy: 0, stuck: true, trail: [] }];
  }

  function startLevel(n) {
    level = n;
    clearing = 0;
    drops = [];
    shots = [];
    placeLetters(false);
    serve();
    status = "ready";
    emit();
  }

  function launch() {
    if (status !== "ready" || intro < 1) return;
    status = "play";
    for (const ball of balls) {
      if (!ball.stuck) continue;
      const a = -Math.PI / 2 + (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.3);
      ball.stuck = false;
      ball.vx = Math.cos(a) * baseSpeed();
      ball.vy = Math.sin(a) * baseSpeed();
    }
    emit();
  }

  function note(text, gold) {
    notes.push({ text, gold, age: 0 });
  }

  function shatter(l, cold) {
    if (!l.alive) return;
    l.alive = false;
    score += 10;
    const n = reducedMotion ? 0 : 4;
    for (let i = 0; i < n && bits.length < 700; i++) {
      const a = Math.random() * TAU;
      const v = 20 + Math.random() * 130;
      bits.push({
        x: l.x + Math.random() * l.w, y: l.base - Math.random() * l.size * 0.7,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, a: Math.random() * TAU, spin: (Math.random() - 0.5) * 12,
        len: 2 + Math.random() * 4, life: 0.6 + Math.random() * 0.8, age: 0,
        color: l.strong ? "255,205,96" : cold ? "150,205,255" : "225,228,235",
      });
    }
    const first = l.strong && !letters.some((o) => !o.alive && o !== l && o.strong === l.strong);
    if (drops.length < 4 && (first || Math.random() < 0.035)) {
      let kind = DROPS[Math.floor(Math.random() * DROPS.length)];
      if (kind === "retry" && lives >= 5) kind = "shield";
      drops.push({ kind, x: Math.max(20, Math.min(W - 20, l.x)), y: l.base, t: Math.random() * 6 });
    }
  }

  function blast(x, y, radius, cold) {
    for (const l of letters) {
      if (l.alive && Math.hypot(l.x + l.w / 2 - x, l.base - l.size * 0.35 - y) < radius) shatter(l, cold);
    }
  }

  function apply(kind) {
    const p = POWERS[kind];
    note(p.note, p.gold);
    if (kind === "retry") lives = Math.min(5, lives + 1);
    else if (kind === "shield") shield = Math.min(6, shield + 3);
    else if (kind === "multi") {
      const extra = [];
      for (const ball of balls.slice(0, 4)) {
        if (ball.stuck) continue;
        for (const turn of [-0.4, 0.4]) {
          const cos = Math.cos(turn);
          const sin = Math.sin(turn);
          extra.push({ x: ball.x, y: ball.y, vx: ball.vx * cos - ball.vy * sin, vy: ball.vx * sin + ball.vy * cos, trail: [] });
        }
      }
      balls = balls.concat(extra).slice(0, 9);
    } else until[kind] = time + (kind === "wide" ? 14 : kind === "flush" ? 7 : 8);
    emit();
  }

  function hitLetter(ball) {
    const r = 5;
    for (const l of letters) {
      if (!l.alive) continue;
      const top = l.base - l.size * 0.74;
      const bottom = l.base + l.size * 0.06;
      const nx = Math.max(l.x, Math.min(ball.x, l.x + l.w));
      const ny = Math.max(top, Math.min(ball.y, bottom));
      const dx = ball.x - nx;
      const dy = ball.y - ny;
      if (dx * dx + dy * dy > r * r) continue;
      const px = Math.min(ball.x + r - l.x, l.x + l.w - ball.x + r);
      const py = Math.min(ball.y + r - top, bottom - ball.y + r);
      if (px < py) ball.vx = Math.abs(ball.vx) * (ball.x < l.x + l.w / 2 ? -1 : 1);
      else ball.vy = Math.abs(ball.vy) * (ball.y < (top + bottom) / 2 ? -1 : 1);
      shatter(l);
      blast(ball.x, ball.y, l.size * (until.flush > time ? 3 : 1.45));
      emit();
      return;
    }
  }

  function moveBall(ball, dt) {
    if (ball.stuck) {
      ball.x = paddle.x;
      ball.y = paddleY() - 12;
      return true;
    }
    const pace = baseSpeed() * (until.slow > time ? 0.62 : 1);
    let speed = Math.hypot(ball.vx, ball.vy) || 1;
    // Never let a ball settle into a flat, endless path.
    if (Math.abs(ball.vy) < speed * 0.24) ball.vy = (ball.vy < 0 ? -1 : 1) * speed * 0.26;
    speed = Math.hypot(ball.vx, ball.vy);
    ball.vx *= pace / speed;
    ball.vy *= pace / speed;

    const steps = Math.ceil((pace * dt) / 5);
    for (let i = 0; i < steps; i++) {
      ball.x += (ball.vx * dt) / steps;
      ball.y += (ball.vy * dt) / steps;
      if (ball.x < 6) ball.vx = Math.abs(ball.vx);
      if (ball.x > W - 6) ball.vx = -Math.abs(ball.vx);
      if (ball.y < 6) ball.vy = Math.abs(ball.vy);
      const py = paddleY();
      if (ball.vy > 0 && ball.y > py - 7 && ball.y < py + 9 && Math.abs(ball.x - paddle.x) < paddle.w / 2 + 6) {
        const a = -Math.PI / 2 + ((ball.x - paddle.x) / (paddle.w / 2)) * 1.05;
        ball.vx = Math.cos(a) * pace;
        ball.vy = Math.sin(a) * pace;
      }
      if (shield > 0 && ball.vy > 0 && ball.y > H - 14) {
        ball.vy = -Math.abs(ball.vy);
        shield--;
      }
      if (clearing === 0) hitLetter(ball);
    }
    ball.trail.push(ball.x, ball.y);
    if (ball.trail.length > 28) ball.trail.splice(0, 2);
    return ball.y < H + 20;
  }

  function update(dt) {
    time += dt;
    const goal = until.wide > time ? 1.6 : 1;
    const width = (W < 700 ? 88 : 104) * goal;
    paddle.w += (width - paddle.w) * Math.min(1, dt * 10);
    const dir = (keys.has("right") ? 1 : 0) - (keys.has("left") ? 1 : 0);
    if (dir) paddle.target = paddle.x + dir * 900 * dt;
    paddle.target = Math.max(paddle.w / 2, Math.min(W - paddle.w / 2, paddle.target));
    paddle.x += dir ? paddle.target - paddle.x : (paddle.target - paddle.x) * Math.min(1, dt * 28);

    if (intro < 1) intro = Math.min(1, intro + dt / 0.9);

    balls = balls.filter((ball) => moveBall(ball, dt));
    if (status === "play" && !balls.length && !clearing) {
      lives--;
      until.wide = until.laser = until.slow = until.flush = 0;
      status = lives > 0 ? "ready" : "over";
      if (lives > 0) serve();
      emit();
    }

    if (status === "play" && until.laser > time) {
      shotClock -= dt;
      if (shotClock <= 0) {
        shotClock = 0.3;
        for (const s of [-1, 0, 1]) shots.push({ x: paddle.x + s * paddle.w * 0.36, y: paddleY() - 8 });
      }
    }
    shots = shots.filter((s) => {
      s.y -= 820 * dt;
      const hit = letters.find((l) => l.alive && s.x > l.x - 2 && s.x < l.x + l.w + 2 && s.y < l.base && s.y > l.base - l.size);
      if (hit && !clearing) {
        shatter(hit, true);
        blast(s.x, s.y, hit.size * 0.8, true);
        emit();
        return false;
      }
      return s.y > -40;
    });

    drops = drops.filter((d) => {
      d.y += 125 * dt;
      d.t += dt;
      if (Math.abs(d.y - paddleY()) < 16 && Math.abs(d.x - paddle.x) < paddle.w / 2 + 14) {
        apply(d.kind);
        return false;
      }
      return d.y < H + 30;
    });

    if (status === "play" && !clearing) {
      const left = letters.reduce((n, l) => n + l.alive, 0);
      if (left <= total * 0.14) {
        clearing = 0.001;
        letters.forEach((l) => shatter(l));
        emit();
      }
    }
    if (clearing) {
      clearing += dt;
      if (clearing > 1.3) {
        if (level + 1 < sections().length) startLevel(level + 1);
        else {
          status = "won";
          clearing = 0;
          balls = [];
          drops = [];
          shots = [];
          emit();
        }
      }
    }
  }

  function moveBits(dt) {
    bits = bits.filter((b) => {
      b.age += dt;
      b.vy += 110 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a += b.spin * dt;
      return b.age < b.life;
    });
    notes = notes.filter((n) => (n.age += dt) < 1.6);
  }

  function comet(trail, x, y, alpha = 1) {
    const n = trail.length;
    c.lineCap = "butt";
    for (let i = 2; i < n; i += 2) {
      c.strokeStyle = `rgba(225,232,245,${(i / n) * 0.42 * alpha})`;
      c.lineWidth = (i / n) * 6;
      line(c, trail[i - 2], trail[i - 1], trail[i], trail[i + 1]);
    }
    c.lineCap = "round";
    glow(x, y, 20, `rgba(200,220,255,${0.35 * alpha})`);
    c.fillStyle = `rgba(255,255,255,${alpha})`;
    dot(c, x, y, 5);
  }
  function glow(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function draw(dt) {
    c.clearRect(0, 0, W, H);
    c.lineCap = "round";
    for (const d of dust) {
      d.y -= (d.s * dt * 8) / H;
      if (d.y < 0) d.y = 1;
      c.fillStyle = `rgba(200,210,230,${0.12 + d.s * 0.2})`;
      c.fillRect(d.x * W, d.y * H, 1.2, 1.2);
    }

    if (status === "read") {
      const w = wanderer;
      w.x += w.vx * dt;
      w.y += w.vy * dt;
      if (w.x < 0.02 || w.x > 0.98) w.vx = Math.abs(w.vx) * (w.x < 0.5 ? 1 : -1);
      if (w.y < 0.1 || w.y > 0.9) w.vy = Math.abs(w.vy) * (w.y < 0.5 ? 1 : -1);
      w.trail.push(w.x * W, w.y * H);
      if (w.trail.length > 90) w.trail.splice(0, 2);
      comet(w.trail, w.x * W, w.y * H, 0.75);
      return;
    }

    c.textBaseline = "alphabetic";
    let css = "";
    for (const l of letters) {
      if (!l.alive) continue;
      const k = Math.max(0, Math.min(1, (intro - l.delay) / (1 - 0.35)));
      const e = 1 - Math.pow(1 - k, 3);
      c.globalAlpha = l.delay ? e : 1;
      if (css !== l.css) c.font = css = l.css;
      c.fillStyle = l.color;
      c.fillText(l.ch, l.fromX + (l.x - l.fromX) * e, l.fromY + (l.base - l.fromY) * e);
    }
    c.globalAlpha = 1;

    for (const s of shots) {
      const g = c.createLinearGradient(0, s.y, 0, s.y + 30);
      g.addColorStop(0, "rgba(205,232,255,1)");
      g.addColorStop(1, "rgba(90,150,240,0)");
      c.strokeStyle = g;
      c.lineWidth = 2.5;
      line(c, s.x, s.y, s.x, s.y + 30);
    }
    for (const b of bits) {
      c.strokeStyle = `rgba(${b.color},${1 - b.age / b.life})`;
      c.lineWidth = 1.4;
      const x = Math.cos(b.a) * b.len;
      const y = Math.sin(b.a) * b.len;
      line(c, b.x - x / 2, b.y - y / 2, b.x + x / 2, b.y + y / 2);
    }
    for (const d of drops) {
      const gold = POWERS[d.kind].gold;
      const x = d.x + Math.sin(d.t * 2) * 4;
      glow(x, d.y, gold ? 40 : 26, gold ? "rgba(255,190,60,.55)" : "rgba(170,190,220,.22)");
      c.fillStyle = "#0b0c0e";
      dot(c, x, d.y, 14);
      c.strokeStyle = gold ? "#ffc94f" : "#7b818c";
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(x, d.y, 14, 0, TAU);
      c.stroke();
      c.save();
      c.translate(x, d.y);
      c.strokeStyle = c.fillStyle = gold ? "#ffd673" : "#fff";
      c.lineWidth = 1.6;
      POWERS[d.kind].glyph(c);
      c.restore();
    }

    for (const ball of balls) comet(ball.trail, ball.x, ball.y);

    if (status !== "won" && status !== "over") {
      const y = paddleY();
      if (until.laser > time) glow(paddle.x, y, 60, "rgba(110,170,255,.4)");
      c.strokeStyle = "#fff";
      c.lineWidth = 5;
      line(c, paddle.x - paddle.w / 2 + 2.5, y, paddle.x + paddle.w / 2 - 2.5, y);
      if (shield) {
        c.strokeStyle = `rgba(120,165,255,${0.35 + shield * 0.1})`;
        c.lineWidth = 2;
        line(c, 0, H - 8, W, H - 8);
      }
      c.textAlign = "center";
      notes.forEach((n, i) => {
        c.globalAlpha = Math.min(1, (1.6 - n.age) * 2);
        c.fillStyle = n.gold ? "#ffd673" : "#c6cbd4";
        c.font = "500 14px ui-monospace, Menlo, monospace";
        c.fillText(n.text, Math.max(80, Math.min(W - 80, paddle.x)), y - 26 - n.age * 14 - i * 4);
      });
      c.textAlign = "start";
      c.globalAlpha = 1;
    }
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
    last = now;
    if (status === "ready" || status === "play") update(dt);
    if (status !== "paused") {
      moveBits(dt);
      draw(dt);
    }
  }

  const api = {
    start() {
      score = 0;
      lives = 3;
      shield = 0;
      bits = [];
      notes = [];
      until.wide = until.laser = until.slow = until.flush = 0;
      paddle.x = paddle.target = W / 2;
      startLevel(0);
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(loop);
    },
    launch,
    pause() {
      if (status !== "play" && status !== "ready") return;
      api.resumeTo = status;
      status = "paused";
      emit();
    },
    resume() {
      if (status !== "paused") return;
      status = api.resumeTo;
      emit();
    },
    quit() {
      status = "read";
      letters = [];
      keys.clear();
      emit();
      if (reducedMotion) {
        cancelAnimationFrame(raf);
        draw(0);
      }
    },
    aim(x) {
      paddle.target = x;
    },
    key(name, down) {
      if (down) keys.add(name);
      else keys.delete(name);
    },
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    },
  };

  resize();
  window.addEventListener("resize", resize);
  if (reducedMotion) draw(0);
  else raf = requestAnimationFrame(loop);
  return api;
}
