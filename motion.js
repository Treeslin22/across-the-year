function traveler(ink = "#fff7df") {
  let gait = sat(abs(v) / 45),
    run = sat((abs(v) - 90) / 65),
    fly = air > 0 || (ending > 0 && ending < 2.18),
    j = fly ? 1 : 0,
    p = pose,
    s = sin(phase) * gait,
    lift = abs(s) * (2 + run * 2),
    lean =
      -look * 0.29 +
      sobs * (0.34 + 0.05 * sin(t * 9)) +
      gait * (0.1 + run * 0.22) +
      rain * 0.19 +
      (down ? 0.52 * p : 0) -
      night * p * 0.18;
  c.save();
  c.translate(px, py);
  c.scale(face, 1);
  c.lineCap = "round";
  let hip = -19 - lift + 16 * p,
    upper = hip - 16 + p * 4,
    headX = lean * 25,
    headY = upper - 9 + lean * 5 + sobs * (3 + sin(t * 9));
  if (ending < 5.6) glow(0, upper, 32, "#ffd89a57");
  for (let k of [-1, 1]) {
    let a = mix(k * (2 + s * (10 + run * 6)), 13 + k * 4, p) + k * j * 13,
      y =
        mix(-Math.max(0, k * cos(phase)) * gait * (4 + run * 6) - 1, -1, p) -
        j * (k > 0 ? 11 : 5);
    let kneeX = a * 0.55 + 2 + p * 4 + run * 3 + j * 3,
      kneeY = (hip + y) / 2 - p * (6 + 3 * k) - j * 3;
    let swing = sin(t * 2.35 + k * 0.82);
    kneeX = mix(kneeX, 8 + 3 * k, ledge);
    kneeY = mix(kneeY, -1 + k, ledge);
    a = mix(a, 10 + 4 * k + 3 * swing, ledge);
    y = mix(y, 13 + 2 * k + 1.4 * swing, ledge);
    line(0, hip, kneeX, kneeY, ink, 3.3);
    line(kneeX, kneeY, a, y, ink, 2.8);
    line(a, y, a + 3, y, ink, 2.4);
    let raised = joy > 0 || (fly && sea > 0.35),
      handX = raised
        ? 16 * k
        : mix(-k * s * 11 + 2 + j * k * 16, k > 0 ? 14 : -8, p),
      handY = raised
        ? upper - 12
        : mix(hip - 2 - run * 6 - j * 12, k > 0 ? -12 : -1, p);
    if (!raised) {
      handX = mix(handX, k > 0 ? 5 : -10, ledge);
      handY = mix(handY, k > 0 ? -2 : -1, ledge);
    }
    handX = mix(handX, headX + 3 * k, sobs);
    handY = mix(handY, headY + 4, sobs);
    line(lean * 15, upper + 3, handX, handY, ink, 2.6);
  }
  c.fillStyle = ink;
  c.beginPath();
  c.moveTo(lean * 16 - 3, upper - 1);
  c.quadraticCurveTo(-3, upper + 9, -9 - run * 4, hip + 2);
  c.quadraticCurveTo(0, hip + 6, 7, hip + 1);
  c.lineTo(lean * 16 + 4, upper);
  c.fill();
  oval(headX + (down ? 4 * p : 0), headY + sin(t * 2) * 0.65, 6.9, 7.15, ink);
  if (sobs > 0.1) {
    c.save();
    for (let i = 0; i < 2; i++) {
      let q = mod((4.8 - crying) * 0.92 + i * 0.5, 1);
      c.globalAlpha = sobs * sin(q * PI);
      let tx = headX + 5 + i * 2 + q * 3,
        ty = headY + 4 + q * q * (19 + 9 * (1 - p));
      glow(tx, ty, 5, "#abedffbf");
      oval(tx, ty, 1.3, 2.1, "#c7f5ff");
    }
    c.restore();
  }
  if (look > 0.05) {
    c.save();
    c.globalAlpha = look;
    line(headX + 4, headY - 2, headX + 7, headY - 4, "#fffbea", 1.5);
    c.restore();
  }
  for (let k = 0; k < 2; k++) {
    let last = lean * 17,
      Y = upper;
    for (let i = 1; i < 22; i++) {
      let a = lean * 17 - i * (0.85 + gait * 0.55 + rain * 0.42 - k * 0.18),
        b =
          upper +
          sin(i * 0.29 - t * 5 + k) * i * 0.15 +
          i * (0.23 - gait * 0.28 + k * 0.2);
      line(last, Y, a, b, k && ending < 5.6 ? "#ffe8b7" : ink, 2.8 - i * 0.087);
      last = a;
      Y = b;
    }
  }
  c.restore();
}
function weather() {
  if (rain) {
    let y = land(x) + 5;
    c.save();
    c.globalAlpha = rain * 0.52;
    c.fillStyle = wash(y, 820, P[3], P[1]);
    c.beginPath();
    for (let i = 0; i < W + 5; i += 4) c.lineTo(i, land(cam + i) + 4);
    c.lineTo(W, 800);
    c.lineTo(0, 800);
    c.closePath();
    c.clip();
    c.fillRect(0, 400, W, 400);
    c.translate(0, y * 2);
    c.scale(1, -1);
    c.globalAlpha = rain * 0.32;
    traveler();
    c.restore();
    for (let i = 0; i < W * 0.8; i++) {
      let a = r(i) * W,
        b = y + r(i + 427) * 190;
      c.globalAlpha = 0.23 * rain * r(i + 41);
      line(a, b, a + 30 * r(i + 5), b, i % 3 ? ink : P[5], 1.5);
    }
    if (Math.random() < 0.48)
      ripple(cam + Math.random() * W, y + Math.random() * 160);
    for (let i = 0; i < W * rain; i++) {
      let a = mod(r(i) * W - t * 113 - cam * 0.7, W),
        b = mod(r(i + 613) * 810 + t * (480 + r(i) * 250), 810);
      c.globalAlpha = 0.12 + 0.35 * r(i + 329);
      line(a, b, a + 4, b - 21 * r(i + 1), ink, 0.68);
    }
    if (Math.random() < 0.22 * rain)
      scatter(x, py - 46 + pose * 20, 3, ink, 0.35, 0.38, 180);
  }
  for (let p of rings) {
    c.globalAlpha = p.d * 0.48;
    c.beginPath();
    c.ellipse(p.a - cam, p.b, 28 * (1.2 - p.d), 6 * (1.2 - p.d), 0, 0, tau);
    c.strokeStyle = ink;
    c.lineWidth = 0.8;
    c.stroke();
  }
  for (let i = 0; i < W * 0.29; i++) {
    let a = mod(
        r(i) * W - cam * (0.42 + r(i + 47)) - t * 19 + 10 * sin(i + t),
        W,
      ),
      b = mod(831 * r(i + 96) + t * (14 + 19 * r(i)), 820),
      h = r(i + 234);
    c.globalAlpha =
      (0.19 + 0.68 * h) * Math.max(snow, bloom, autumn, sea * 0.54);
    if (bloom + autumn > 0.25)
      oval(
        a,
        b,
        4 * h + 1,
        1.7,
        h > 0.6 ? ink : autumn > 0.35 ? "#f57f38" : "#ffb9be",
        t + i,
      );
    else oval(a, b, 0.6 + h * h * 1.6, 0.6 + h * h * 1.6, ink);
  }
  c.globalAlpha = 1;
  for (let i = floor((cam * 1.29) / 4); i < (cam * 1.29 + W) / 4; i++) {
    let a = i * 4 - cam * 1.29,
      y = 817 - 81 * noise(i / 29),
      h =
        99 *
        r(i) *
        (1 - Math.min(1, abs(a - W / 2) / W) * -0.5) *
        noise(i / 17),
      u = a - h * (0.27 * wind + 0.19 * sin(i + t));
    c.globalAlpha = (1 - smooth((x - 11400) / 1200)) * 0.6;
    c.strokeStyle = i % 3 ? P[5] : P[6];
    c.beginPath();
    c.moveTo(a, y + 70);
    c.quadraticCurveTo(a, y, u, y - h);
    c.lineWidth = 0.4 + r(i + 37);
    c.stroke();
    if (i % 4 === 0) oval(u, y - h, 1.5, 6, P[6], -0.44);
  }
  if (bloom > 0.01) {
    for (let i = floor((cam * 1.19) / 5); i < (cam * 1.19 + W) / 5; i++) {
      let a = i * 5 - cam * 1.19,
        b = 809 - noise(i / 23) * 138 - r(i) * 66,
        h = 4 + 5 * r(i + 93),
        u = a - 20 * wind - 7 * sin(t + i * 0.17);
      c.globalAlpha = bloom * (0.35 + r(i + 31) * 0.59);
      line(a, 825, u, b, P[5], 1.25);
      oval(u + 5, b + 25, 3, 12, P[4], 0.81);
      if (r(i - 23) > 0.39) {
        for (let j = 0; j < 6; j++) {
          let q = (j * PI) / 3 + t * 0.13;
          oval(
            u + cos(q) * h,
            b + sin(q) * h,
            h * 0.86,
            h * 0.45,
            i % 3 ? "#ffd3c9" : ink,
            q,
          );
        }
        oval(u, b, h * 0.59, h * 0.54, "#ffbb68");
      }
    }
  }
  c.globalAlpha = 1;
}
function fire(i) {
  let a =
      cam + W * [0.66, 0.24, 0.83, 0.46, 0.12, 0.72, 0.32, 0.89, 0.52, 0.19][i],
    b = 94 + r(i + 6) * 259;
  for (let j = 0; j < 107; j++) {
    let q = j * 2.4,
      s = (54 + 95 * r(i)) * (0.3 + 0.7 * r(j)),
      d = 1.2 + r(j + 32) * 1.3;
    fx.push({
      a,
      b,
      vx: cos(q) * s,
      vy: sin(q) * s - 19,
      d,
      max: d,
      color: j % 4 ? ["#ffd184", "#ffab97", "#ffedbb", "#badfff"][i % 4] : ink,
      g: 52,
      fire: true,
    });
  }
}
function sparks(dt) {
  c.globalCompositeOperation = "lighter";
  for (let p of fx) {
    let a = p.a - cam;
    c.globalAlpha = sat(p.d / p.max);
    if (p.fire) {
      p.vx *= exp(-dt * 1.44);
      p.vy *= exp(-dt * 1.2);
      line(a, p.b, a - p.vx * 0.176, p.b - p.vy * 0.176, p.color, 0.8);
    }
    oval(a, p.b, 1.32, 1, p.color);
    if (ending && (!p.fire || p.max > 2.1)) glow(a, p.b, 5, "#ffbd7170");
  }
  for (let i = 0; i < 6 && ending; i++) {
    let q = (ending - 0.4 - i * 0.81) / 1.36;
    if (q < 0 || q > 1) continue;
    let a = W * (1.15 - q),
      b = 26 + r(i) * 154 + q * 223;
    c.globalAlpha = sin(q * PI);
    let g = c.createLinearGradient(a, b, a + 126, b - 55);
    g.addColorStop(0, ink);
    g.addColorStop(1, "#ffc48500");
    line(a, b, a + 126, b - 55, g, 1.6);
    glow(a, b, 12, "#ffcd93");
  }
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-over";
}
function frame(dt) {
  if (ending >= 9.6) {
    blankPage(dt);
    return;
  }
  update(dt);
  sky();
  meadow();
  weather();
  responses();
  traveler();
  sparks(dt);
  if (x < 425 && !seen.has("prints")) {
    c.globalAlpha = 1 - smooth((x - 20) / 405);
    let m = W / 2;
    c.shadowBlur = 9;
    c.shadowColor = "#455783";
    label("2026.01.01", m, 202, Math.min(29, W * 0.059), 6);
    c.beginPath();
    c.moveTo(m - 63, 239);
    c.bezierCurveTo(m - 22, 222, m + 10, 220, m - 4, 235);
    c.quadraticCurveTo(m + 28, 224, m + 64, 225);
    c.strokeStyle = ink;
    c.lineWidth = 0.86;
    c.stroke();
    c.shadowBlur = 0;
    c.globalAlpha = 1;
  }
  if (ending > 5.6) {
    let q = smooth((ending - 5.6) / 4);
    c.globalAlpha = q;
    c.fillStyle = "#faf9f5";
    c.fillRect(0, 0, W, 800);
    line(0, 545, W, 545, "#b6b2ac", 0.8);
    label("2027.01.01", W / 2, 210, 24, 5, "#616771");
    c.save();
    c.translate(W * 0.5 - px, 545 - py);
    traveler("#68645f");
    c.restore();
    c.globalAlpha = 1;
  }
}
let prev = 0;
function loop(ms) {
  frame(Math.min(0.06, (ms - prev) / 1000));
  prev = ms;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
