const tau = PI * 2,
  ink = "#fff7df",
  mod = (n, m) => ((n % m) + m) % m;
function oval(a, b, w, h, col, angle = 0) {
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(a, b, w, h, angle, 0, tau);
  c.fill();
}
function line(a, b, u, y, col, w = 1) {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(a, b);
  c.lineTo(u, y);
  c.stroke();
}
function wash(y, h, ...colors) {
  let g = c.createLinearGradient(0, y, 0, h);
  colors.forEach((p, i) => g.addColorStop(i / (colors.length - 1), p));
  return g;
}
function glow(a, b, size, col) {
  let g = c.createRadialGradient(a, b, 0, a, b, size);
  g.addColorStop(0, col);
  g.addColorStop(1, "#ffdcab00");
  c.fillStyle = g;
  c.fillRect(a - size, b - size, size * 2, size * 2);
}
function label(str, a, b, size, space, color = ink) {
  c.font = size + 'px Georgia,"Times New Roman",serif';
  c.textAlign = "center";
  c.fillStyle = color;
  let width = c.measureText(str).width + (str.length - 1) * space,
    u = a - width / 2;
  for (let ch of str) {
    let d = c.measureText(ch).width;
    c.fillText(ch, u + d / 2, b);
    u += d + space;
  }
}
function sky() {
  c.fillStyle = wash(0, 800, P[0], P[1], P[2], P[5]);
  c.fillRect(0, 0, W, 800);
  let a = W * 0.29 - sin(x / 620) * W * 0.16,
    b = 406 - 66 * (1 - snow) - night * 152 + 42 * sin(x / 360);
  c.globalAlpha = (1 - rain) * (1 - smooth((x - 11200) / 1350));
  glow(a, b, 202, "#ffdbafcf");
  glow(a, b, 68, "#ffefceca");
  oval(a, b, 37 - 17 * night, 37 - 17 * night, "#fff3d9");
  c.globalAlpha = 0.19 + rain * 0.18;
  c.drawImage(
    cloud,
    -110 + 78 * sin(cam * 0.0006 + t * 0.022),
    -23,
    W + 220,
    860,
  );
  c.globalAlpha = 1;
  for (let i = 0; i < W * (0.12 + night * 1.25); i++) {
    let u = mod(r(i + 53) * W - cam * 0.063, W),
      y = r(i + 887) * 503,
      z = r(i + 310);
    c.globalAlpha =
      (0.42 + 0.3 * sin(t * 1.6 + i) + 0.24 * sat(still / 5)) * (1 - rain);
    oval(u, y, 0.32 + z ** 6 * 1.5, 0.32 + z ** 6 * 1.5, ink);
    if (z > 0.966) {
      glow(u, y, 10, "#ffcc827a");
      line(u - 3, y, u + 3, y, ink, 0.48);
      line(u, y - 4, u, y + 4, ink, 0.48);
    }
  }
  c.globalAlpha = 1;
  for (let j = 0; j < 4; j++) {
    let f = 0.1 + j * 0.109;
    c.globalAlpha =
      (0.41 + j * 0.155) *
      (1 - 0.89 * sea) *
      (1 - 0.85 * smooth((x - 11700) / 1200));
    c.beginPath();
    c.moveTo(0, 800);
    for (let i = 0; i <= W + 3; i += 2) {
      let u = i + cam * f,
        y =
          453 +
          42 * j +
          (fractal(u / (285 - j * 30) + 16 * j) - 1) * 95 +
          25 * sin(u / 165 + 2 * j) +
          r(floor(u)) * 1.8;
      c.lineTo(i, y);
    }
    c.lineTo(W, 800);
    c.fillStyle = wash(378, 675, j < 2 ? P[3] : P[4], j < 2 ? P[1] : P[3]);
    c.fill();
  }
  c.globalAlpha = (1 - night) * (1 - rain) * 0.74;
  for (let i = 0; i < 5; i++) {
    let u = mod(W * 0.68 + i * 15 + t * 5 - cam * 0.22, W + 125),
      y = 313 - 7 * i + 16 * sin(i * 1.5 + t * 0.4),
      z = 4 * sin(t * 3 + i);
    c.beginPath();
    c.moveTo(u - 6, y - z);
    c.quadraticCurveTo(u - 3, y - 2, u, y + 1);
    c.quadraticCurveTo(u + 3, y - 2, u + 6, y - z);
    c.strokeStyle = P[4];
    c.lineWidth = 1;
    c.stroke();
  }
  c.globalAlpha = 1;
  if (sea) {
    c.globalAlpha = sea;
    c.fillStyle = wash(456, 650, "#93c1c6", "#528499", P[5]);
    c.fillRect(0, 456, W, 300);
    for (let i = 0; i < W * 2; i++) {
      let u = r(i) * W,
        y = 456 + 150 * r(i + 641) ** 2;
      c.globalAlpha =
        sea *
        (0.35 + 0.3 * sin(i + 3 * t)) *
        (0.35 + 0.65 * exp(-(((u - a) / 60) ** 2)));
      line(u, y, u + 5 + 14 * r(i + 74), y, ink, 1.4);
    }
    c.globalAlpha = 1;
  }
}
function tree(a, b, len, index) {
  // Canopy and debris share a single source of truth, even at season boundaries.
  const spring = band(index, 1000, 4300, 500),
    fall = band(index, 9350, 10900, 520);
  const density = spring + fall;
  const kind = density === 0 ? "bare" : fall > 0 ? "leaf" : "petal";
  const palette = kind === "leaf" ? ["#ef944e", "#ffd085"] : ["#ffbdc3", ink];
  const treeInfo = { u: index, points: [], tips: [], density, kind, palette };
  trees.push(treeInfo);
  const age = t - (shakes.get(index) ?? -10),
    swing = age < 2 ? 0.12 * exp(-age * 2.2) * sin(age * 17) : 0;
  function branch(u, y, h, ang, j, n) {
    let X = u + sin(ang) * h,
      Y = y - cos(ang) * h;
    if (!j && density) treeInfo.tips.push([X + cam, Y]);
    for (let d = 0; d <= h; d += 15)
      treeInfo.points.push([
        u + cam + sin(ang) * d,
        y - cos(ang) * d,
        j < 2 ? 29 : 21,
      ]);
    line(u, y, X, Y, P[5], 0.29 + h * 0.059);
    line(u - 1, y, X - 1, Y, "#ffe5c980", h * 0.012);
    if (j > 0) {
      for (let k = 0; k < 2; k++)
        branch(
          X,
          Y,
          h * (0.59 + r(n + k) * 0.24),
          ang +
            (k ? 1 : -1) * (0.12 + 0.58 * r(n + 41 + k)) +
            0.05 * wind * sin(t + n),
          j - 1,
          n * 3 + k,
        );
    } else if (density) {
      for (let k = 0; k < Math.ceil(density * 24); k++) {
        let R = density * 23 + 2;
        c.globalAlpha = 0.26 + 0.55 * r(n + k);
        oval(
          X + R * (r(n + k + 54) - 0.5) * 2,
          Y + R * (r(n - k - 43) - 0.5),
          1.2 + density * r(n + k) * 5,
          0.9 + density * 2,
          palette[k % 3 ? 0 : 1],
          k,
        );
      }
      c.globalAlpha = 1;
    }
  }
  branch(a, b, len, -0.11 + swing, 6, index + 47);
}
function meadow() {
  trees.length = 0;
  let A = edge - cam,
    B = A + gap;
  for (let i = floor((cam - 250) / 720); i * 720 < cam + W + 260; i++) {
    let u = i === 0 ? Math.min(400, W * 0.46) : 720 * i + 115 * r(i);
    if (
      u - cam > -220 &&
      u - cam < W + 220 &&
      u < 11900 &&
      !(u > 4500 && u < 5400) &&
      !(u > 5500 && u < 8170)
    )
      tree(u - cam, land(u) + 4, 52 + 30 * r(i + 6), u);
  }
  for (let side = 0; side < 2; side++) {
    let a = side ? Math.max(0, B) : 0,
      b = side ? W : Math.min(W, A);
    if (b <= a) continue;
    c.beginPath();
    c.moveTo(a, land(a + cam));
    for (let i = a; i < b; i += 2)
      c.lineTo(i, land(i + cam) + r(floor(i + cam)) * 2);
    c.lineTo(b, land(b + cam));
    if (side) c.lineTo(W, 860);
    for (let k = 0; k <= 352; k += 4) {
      let i = side ? 352 - k : k,
        z = i * 0.19 + (noise(i / 45) * 10 + r(i) * 3) * sat(i / 33);
      c.lineTo(
        side ? Math.max(0, B + z) : Math.min(W, A - z),
        land((side ? a : b) + cam) + i,
      );
    }
    if (!side) c.lineTo(0, 880);
    c.closePath();
    c.fillStyle = wash(510, 800, P[4], P[5]);
    c.fill();
    c.save();
    c.clip();
    for (let j = 0; j < 4; j++) {
      c.beginPath();
      c.moveTo(0, 850);
      for (let i = 0; i < W + 4; i += 3) {
        let u = i + cam * (1.08 + j * 0.08);
        c.lineTo(
          i,
          666 +
            j * 41 +
            sin(u / 112 + j) * 36 +
            fractal(u / 110) * 23 +
            r(floor(u)) * 4,
        );
      }
      c.lineTo(W, 850);
      c.globalAlpha = 0.13 + snow * 0.14;
      c.fillStyle = j % 2 ? P[5] : P[1];
      c.fill();
    }
    c.globalAlpha = 0.14;
    c.drawImage(cloud, 0, 440, W, 400);
    c.restore();
    if (A < W) {
      let e = side ? B : A;
      glow(e, land(e + cam), 65, "#ffb97363");
      label(
        side ? "2027.01.01" : "2026.12.31",
        e + (side ? 1 : -1) * Math.min(W * 0.17, 89),
        585,
        Math.min(16, W * 0.036),
        1,
      );
    }
    for (let i = floor(a + cam); i < b + cam; i++) {
      let u = i - cam,
        y = land(i),
        z = r(i),
        f = noise(i / 44),
        bend =
          wind * (0.25 + 0.13 * sin(t * 2 + i / 42)) +
          Math.sign(i - x) * sat(1 - abs(i - x) / 27);
      c.globalAlpha = 0.35 + 0.6 * z;
      line(u, y + z * 3, u + 6, y - z * 2, ink, 0.5 + snow * 4 + z);
      if (z < 0.52 && r(i + 29) > 0.47 - bloom * 0.39) {
        let h = (4 + z * 47) * f * (1 + bloom + autumn * 0.45),
          X = u - bend * h,
          Y = y - h;
        line(u, y + 1, X, Y, z < 0.26 ? P[5] : P[6], 0.35 + z);
        if (z > 0.39) oval(X, Y, 1, 3, P[6], -0.6);
        if (
          (bloom + sea + autumn) * f > 0.36 &&
          r(i + 27) < 0.29 + bloom * 0.23
        ) {
          let R = 1.2 + 3 * r(i + 17);
          for (let j = 0; j < 5; j++)
            oval(
              X + cos(j * 1.257) * R,
              Y + sin(j * 1.257) * R,
              R * 0.86,
              R * 0.52,
              i % 3 ? ink : P[6],
              j * 1.257,
            );
          oval(X, Y, 1.4, 1.4, "#edaa58");
        }
      }
    }
    c.globalAlpha = 1;
  }
  for (let [a, b, s] of marks) {
    c.globalAlpha = sat(1 - (t - s) / 30);
    oval(a - cam, b + 4, 3.4, 1.2, P[5]);
  }
  c.globalAlpha = 1;
}
