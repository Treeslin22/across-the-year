let v = 0,
  face = 1,
  phase = 0,
  air = 0,
  rest = false,
  pose = 0,
  fell = false,
  down = false,
  joy = 0,
  ending = 0,
  startX,
  stopX,
  launchGap,
  still = 0,
  used = false,
  lastAction = 0,
  marks = [],
  fx = [],
  rings = [],
  held = {},
  keys = {},
  lastStep = 0,
  bursts = 0;
function wake() {
  if (!used) {
    used = true;
    audio();
  }
  lastAction = t;
  document.body.classList.remove("quiet");
}
function sit() {
  if (air || ending) return;
  cancelMood();
  rest = !rest;
  if (rest && edge - x < 14) {
    x = edge;
    v = 0;
    face = 1;
  }
  down = false;
  wake();
}
function jump() {
  if (ending || air) return;
  wake();
  cancelMood();
  if (rest) {
    rest = down = false;
    return;
  }
  if (edge - x < 73 && face > 0) {
    ending = 0.001;
    startX = x;
    launchGap = gap;
    stopX = edge + gap + 36;
    document.body.className = "done";
    [147, 294, 440, 554, 659, 880, 1174].forEach((f, i) =>
      tone(f, 5, 0.075, i * 0.14),
    );
    return;
  }
  air = 0.001;
  tone(300, 0.3, 0.025, 0, 480);
}
function scatter(a, b, n, color, speed = 1, life = 1, g = 103) {
  for (let i = 0; i < n; i++) {
    let u = Math.random() * PI * 2,
      l = speed * (20 + Math.random() * 70),
      d = life * (0.6 + Math.random() * 0.7);
    fx.push({
      a,
      b,
      vx: cos(u) * l,
      vy: sin(u) * l - 38 * speed,
      d,
      max: d,
      color,
      g,
    });
  }
}
function ripple(a, b) {
  rings.push({ a, b, d: 1.2 });
}
function act(e) {
  let a = cam + (e.clientX * 800) / innerHeight,
    b = (e.clientY * 800) / innerHeight;
  if (ending) return;

  if (b > land(a) - 85 && rain + sea > 0.2) {
    ripple(a, b);
    tone(580, 0.3, 0.05, 0, 240);
  } else {
    scatter(a, b, 22, bloom > 0.4 ? "#ffded9" : "#fff2bd", 1, 1.6, 65);
    tone([440, 554, 660, 880][floor(r(a) * 4)], 2, 0.05);
  }
}
oncontextmenu = (e) => e.preventDefault();
onpointerdown = (e) => {
  let id = e.target.closest("button")?.id;
  if (ending) return;
  if (id === "sound") {
    if (used) muted = !muted;
    used = true;
    audio();
    wake();
    return;
  }
  wake();
  if (id === "left" || id === "right") {
    gaze = crying = 0;
    held[e.pointerId] = {
      dir: id === "left" ? -1 : 1,
      at: e.clientX,
      run: false,
    };
    if (rest) rest = down = false;
  } else if (id === "jump") jump();
  else if (id === "sit") sit();
  else if (!id) touchWorld(e);
};
onpointermove = (e) => {
  let h = held[e.pointerId];
  if (h) h.run = (e.clientX - h.at) * h.dir > 23;
};
onpointercancel = onpointerup = (e) => release(e);
onblur = () => {
  keys = {};
  held = {};
  fingers.clear();
};
onkeydown = (e) => {
  if (e.repeat) return;
  if (ending) return;
  wake();
  keys[e.code] = 1;
  if (["Space", "ArrowUp", "KeyW"].includes(e.code)) jump();
  if (["KeyS", "ArrowDown"].includes(e.code)) sit();
  if (["ArrowRight", "KeyD", "ArrowLeft", "KeyA"].includes(e.code)) {
    gaze = crying = 0;
    rest = down = false;
  }
  if (e.code === "KeyE") joy = 2;
};
onkeyup = (e) => delete keys[e.code];
function update(dt) {
  t += dt;
  expressions(dt);
  joy = Math.max(0, joy - dt);
  let h = Object.values(held).pop(),
    dir =
      h?.dir ||
      +!!(keys.ArrowRight || keys.KeyD) - !!(keys.ArrowLeft || keys.KeyA),
    run = h?.run || keys.ShiftLeft || keys.ShiftRight;
  if (!ending) {
    if (dir && !rest) {
      face = dir;
      lastAction = t;
    }
    v = mix(
      v,
      rest ? 0 : dir * (run ? 166 : 94) * (1 - 0.22 * rain),
      1 - exp(-dt * 12),
    );
    let old = x;
    x = Math.max(0, Math.min(edge, x + v * dt));
    if (old === x) v = 0;
    if (air) {
      air += dt;
      if (air >= 0.78) {
        air = 0;
        scatter(x, land(x), 10, P[6], 0.43, 0.6);
        tone(130, 0.15, 0.06, 0, 52);
      }
    }
    if (!fell && x >= 5030 && !air) {
      lastAction = t;
      fell = rest = down = true;
      v = 0;
      scatter(x, land(x), 20, P[3]);
      tone(92, 0.45, 0.1, 0, 40);
    }
    phase += (abs(v) * dt) / (run ? 11 : 8);
    still = abs(v) < 2 ? still + dt : 0;
    if (!air && abs(v) > 5 && floor(phase / PI) !== lastStep) {
      lastStep = floor(phase / PI);
      marks.push([x, land(x), t]);
      if (marks.length > 65) marks.shift();
      if (rain > 0.15) ripple(x, land(x) + 3);
      if (bloom + autumn > 0.25 || run || rain > 0.4)
        scatter(x, land(x) - 3, run ? 8 : 4, P[6], 0.6, 0.7);
      tone(rain > 0.3 ? 320 : 165, 0.095, 0.032, 0, 62);
    }
  } else {
    ending += dt;
    gap = launchGap;
    let q = sat(ending / 2.18);
    x = mix(startX, stopX, q);
    v = 0;
    if (q < 1)
      scatter(
        x,
        land(x) - 130 * 4 * q * (1 - q) - 18,
        2,
        ["#ffd790", "#ffc6cb", "#b8e4ff"][floor(t * 7) % 3],
        0.38,
        1.45,
        52,
      );
    if (ending > 0.62 + bursts * 0.51 && bursts < 10) {
      fire(bursts++);
      tone(100, 0.85, 0.115, 0.12, 32);
    }
  }
  pose = mix(pose, +rest, 1 - exp(-dt * 7));
  climate();
  let approach = smooth((x - edge + W * 0.61) / (W * 0.61 - 70));
  cam = mix(x - W * 0.403, edge + gap / 2 - W / 2, approach);
  px = x - cam;
  py = land(x) - sin((air / 0.78) * PI) * 69;
  if (ending) {
    let q = sat(ending / 2.18);
    py = mix(land(startX), land(stopX), q) - 130 * 4 * q * (1 - q);
  }
  for (let p of fx) {
    p.d -= dt;
    p.a += p.vx * dt;
    p.b += p.vy * dt;
    p.vy += p.g * dt;
  }
  fx = fx.filter((p) => p.d > 0);
  rings = rings.filter((p) => (p.d -= dt) > 0);
  if (!ending) guide(dir, run, dt);
  music();
}
