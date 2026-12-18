// Gestures start on the traveler. Vertical swipes commit once, on release.
let crying = 0,
  gaze = 0,
  look = 0,
  sobs = 0,
  ledge = 0,
  tapTimer = 0;
const fingers = new Map(),
  trees = [],
  shakes = new Map(),
  leaves = [],
  comets = [];
function cancelMood() {
  clearTimeout(tapTimer);
  tapTimer = 0;
  crying = gaze = joy = 0;
}
function touchWorld(e) {
  if (ending) return;
  const a = cam + (e.clientX * 800) / innerHeight,
    b = (e.clientY * 800) / innerHeight;
  if (abs(a - x) < 34 && abs(b - py + 18) < 47) {
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    cv.setPointerCapture?.(e.pointerId);
    return;
  }
  for (const tree of trees) {
    if (tree.points.some(([u, y, w]) => abs(u - a) < w && abs(y - b) < w)) {
      shake(tree);
      return;
    }
  }
  if (night > 0.55 && b < 460) {
    meteor(a, b);
    return;
  }
  act(e);
}
function release(e) {
  delete held[e.pointerId];
  const start = fingers.get(e.pointerId);
  fingers.delete(e.pointerId);
  if (!start || ending || e.type === "pointercancel") return;
  const dy = e.clientY - start[1],
    dx = e.clientX - start[0];
  if (abs(dy) > 23 && abs(dy) > abs(dx)) {
    if (air) return;
    cancelMood();
    if (dy > 0) {
      if (!rest) sit();
    } else {
      gaze = 5;
      if (night > 0.55) meteor(x + W * 0.18, 140);
    }
  } else if (Math.hypot(dx, dy) < 18) {
    if (tapTimer) {
      cancelMood();
      crying = 4.8;
    } else {
      tapTimer = setTimeout(() => {
        tapTimer = 0;
        if (ending) return;
        crying = gaze = 0;
        joy = 1.7;
        scatter(x, py - 40 + pose * 15, 16, P[6]);
        tone(660, 2, 0.06);
      }, 310);
    }
  }
}
function shake(tree) {
  const u = tree.u;
  if (t - (shakes.get(u) ?? -10) < 0.3) return;
  shakes.set(u, t);
  if (!tree.tips.length) {
    tone(155, 0.24, 0.025, 0, 96);
    return;
  }
  for (let i = 0; i < Math.round(38 * tree.density); i++) {
    const [a, b] = tree.tips[floor(Math.random() * tree.tips.length)];
    leaves.push({ a, b, t0: t, s: Math.random(), color: tree.palette[i % 2] });
  }
  if (leaves.length > 240) leaves.splice(0, leaves.length - 240);
  for (let i = 0; i < 5; i++)
    tone(392 * 2 ** ([0, 7, 12, 16, 19][i] / 12), 1.4, 0.024, 0.093 * i);
}
function meteor(a, b) {
  comets.push({ a, b, t0: t });
  tone(988, 2.6, 0.035);
  tone(659, 3, 0.025, 0.22);
}
function expressions(dt) {
  gaze = Math.max(0, gaze - dt);
  crying = Math.max(0, crying - dt);
  look = mix(look, +(gaze > 0), 1 - exp(-dt * 5));
  sobs = mix(sobs, +(crying > 0), 1 - exp(-dt * 7));
  ledge = mix(ledge, +(rest && edge - x < 14), 1 - exp(-dt * 7));
}
function responses() {
  c.save();
  for (let i = leaves.length - 1; i >= 0; i--) {
    let p = leaves[i],
      d = t - p.t0,
      a = p.a - 30 * d + 21 * sin(d * 3 + p.s * 6),
      b = p.b + (24 + 45 * p.s) * d + 7 * d * d;
    if (b > land(a) || d > 5) {
      leaves.splice(i, 1);
      continue;
    }
    c.globalAlpha = sat((land(a) - b) / 23) * sat(5 - d);
    oval(
      a - cam,
      b,
      2 + 3 * p.s,
      1.1 + abs(sin(t * 4 + i)),
      p.color,
      i + d * 2,
    );
  }
  for (let i = comets.length - 1; i >= 0; i--) {
    let p = comets[i],
      d = (t - p.t0) / 1.7;
    if (d >= 1) {
      comets.splice(i, 1);
      continue;
    }
    let a = p.a - cam - d * W * 0.43,
      b = p.b + d * 147;
    c.globalAlpha = sin(d * PI);
    for (let j = 0; j < 30; j++) {
      c.globalAlpha = sin(d * PI) * (1 - j / 30);
      line(
        a + W * j * 0.007,
        b - j * 2.4,
        a + W * (j + 1) * 0.007,
        b - (j + 1) * 2.4,
        ink,
        1.3,
      );
    }
    c.globalAlpha = sin(d * PI);
    glow(a, b, 16, "#ffce83");
    oval(a, b, 2, 2, ink);
  }
  c.restore();
}
// One track for poems and instructions. Reading time is independent of movement.
const seen = new Set(),
  panel = $("#caption"),
  hint = $("#hint");
let current = null,
  availableAt = 0,
  walkingTime = 0,
  runDistance = 0;
function showLine(id, title, control = "", duration = 4.4, bottom = false) {
  if (current || seen.has(id) || t < availableAt) return;
  const el = bottom ? hint : panel;
  if (bottom) hint.textContent = title;
  else {
    panel.firstElementChild.textContent = title;
    panel.lastElementChild.textContent = control;
    panel.className =
      (night > 0.38 || rain > 0.32 ? "light" : "") +
      (night > 0.38 ? " high" : "");
  }
  seen.add(id);
  current = { id, el, until: t + duration };
  el.style.opacity = 1;
}
function guide(dir, run, dt) {
  document.body.classList.toggle("quiet", used && t - lastAction > 3.8);
  if (abs(v) > 5) walkingTime += dt;
  if (run && v > 105 && seen.has("run")) runDistance += v * dt;
  if (current) {
    if (t >= current.until) {
      current.el.style.opacity = 0;
      availableAt = t + (current.id === "prints" ? 2.6 : 1.85);
      current = null;
    }
    return;
  }
  if (t < availableAt) return;
  const touch =
    Object.keys(held).length > 0 || (!dir && navigator.maxTouchPoints > 0);
  if (x < 115) showLine("start", "按住方向，慢慢走", "", 3.4, true);
  if (down) {
    showLine("rise", "轻触坐姿键起身", "", 4.2, true);
    return;
  }
  if (x > edge - 73) {
    if (!rest) showLine("cross", "面向对岸，轻触跳跃", "", 4.2, true);
    return;
  }
  if (x >= 480 && x < 1250 && walkingTime >= 4.8)
    showLine("prints", "雪地上，多了一行小小的脚印。", "", 5.7);
  if (seen.has("prints") && x >= 1210 && x < 2400)
    showLine(
      "run",
      "风起了，要不要跑一段？",
      touch ? "按住方向键，向外滑动" : "按住 Shift 和方向键",
    );
  // Count only distance run after the invitation, never time spent standing.
  if (x >= 2830 && x < 11800 && runDistance >= 1400 && run && dir > 0)
    showLine(
      "pace",
      "偶尔，也想走慢一点。",
      touch ? "手指滑回原来的方向键" : "松开 Shift，慢慢走",
    );
  if (x > 2030 && x < 2250 && !shakes.has(720 * 3 + 115 * r(3)))
    showLine("branches", "借一点风，下一场花雨。", "轻点树枝");
  if (x > 2290 && x < 2510 && !run)
    showLine("flowers", "风一来，花就有了去处。");
  if (x > 3540 && x < 3890 && !crying)
    showLine("tears", "有些雨，只落在脸上。", "轻点两下小人");
  if (x > 4120 && x < 4490) showLine("rain", "雨把远山，轻轻擦淡了。");
  if (x > 6160 && x < 6600 && !joy)
    showLine("cheer", "想把笑声，送到海的那一边。", "轻点一下小人");
  if (x > 6850 && x < 7250) showLine("sea", "海浪跑过来，又跑回去。");
  if (x > 8130 && x < 8570 && !gaze)
    showLine("sky", "抬头吧，星星也在赶路。", "按住小人，向上滑动");
  if (x > 8800 && x < 9000) showLine("star", "有一颗星，走得和我一样慢。");
  const underTree = trees.some(
    (tree) => tree.density > 0.35 && tree.u - x >= -45 && tree.u - x < 130,
  );
  if (
    x > 1380 &&
    x < 11000 &&
    underTree &&
    !rest &&
    !run &&
    !rain &&
    !(x > 2000 && x < 2500)
  )
    showLine("shade", "这棵树下，刚好够坐一个人。", "按住小人，向下滑动");
  if (x > 10200 && x < 10650) showLine("leaf", "那片叶子，在空中多绕了一圈。");
  if (x > 11050 && x < 11500 && dir >= 0)
    showLine("turn", "再看一眼，刚才那片秋天。", "按住左方向键，往回走");
  if (x > 11900 && x < 12300) showLine("hills", "回头看，山也成了远山。");
}
