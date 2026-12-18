const $ = (s) => document.querySelector(s),
  cv = $("canvas"),
  c = cv.getContext("2d", { alpha: false }),
  { sin, cos, PI, abs, floor, exp, pow } = Math;
let W,
  D,
  edge = 13200,
  gap,
  cam,
  px,
  py,
  t = 0,
  x = 0,
  wind = 0;
const sat = (v) => Math.min(1, Math.max(0, v)),
  mix = (a, b, f) => a + (b - a) * f,
  smooth = (v) => ((v = sat(v)), v * v * (3 - 2 * v)),
  r = (i) => {
    let v = sin(i * 127.1 + 311.7) * 43758.5453;
    return v - floor(v);
  },
  noise = (i) => mix(r(floor(i)), r(floor(i) + 1), smooth(i - floor(i))),
  fractal = (u) =>
    noise(u) +
    0.46 * noise(u * 2.23) +
    0.21 * noise(u * 5) +
    0.11 * noise(u * 12) +
    0.05 * noise(u * 30);
function resize() {
  W = (800 * innerWidth) / innerHeight;
  D = Math.min(
    1.85,
    (innerHeight * devicePixelRatio) / 800,
    Math.sqrt(2400000 / (800 * W)),
  );
  delete cv.dataset.w;
  cv.width = W * D;
  cv.height = 800 * D;
  c.setTransform(D, 0, 0, D, 0, 0);
  gap = Math.min(265, W * 0.32);
}
onresize = resize;
resize();
const path = (u) =>
  584 +
  18 * sin(u / 240 + 1.2) +
  9 * sin(u / 92) +
  4 * (fractal(u / 35) - 1) +
  105 * exp(-(((u - 5240) / 430) ** 2)) -
  51 * exp(-(((u - 4670) / 330) ** 2)) -
  53 * smooth((u - 11700) / 1300);
const land = (u) =>
  mix(path(u), 535 - 9 * sin((u - edge) / 195), smooth((u - edge + 450) / 410));
const stops = [
  [0, "738ab6 afbdd6 ffd8bb 8d99ba 536589 304367 fff0d7"],
  [1660, "729fae c2d9ce ffe5c5 7aa5a3 557973 254951 fff0cd"],
  [2820, "939fc5 f6ced0 ffeacb a38ba5 786680 413a5c ffc5b4"],
  [3900, "374a67 839db7 ebd5bf 71879f 405874 23344f f8dbaf"],
  [5180, "192535 354354 8c9093 424e5a 273342 131d2c e1b78f"],
  [6360, "5e9ec4 b3dfe1 fff0c8 75aeaf 54887c 225066 fff8ce"],
  [7650, "7394c1 edb6ae ffd49a aa8192 865775 432f50 ffd196"],
  [8760, "101b40 374877 8c8baf 42466a 222e50 101830 fadde0"],
  [10100, "915779 fda97b ffd8a0 bb7470 854557 45293f ffc272"],
  [11220, "514e83 b18099 f9bd9e 685681 423761 262340 f9b595"],
  [12600, "090e29 24294e 636084 303453 252842 10142b ffd594"],
  [15000, "10152e 272944 565470 303453 252842 10142b ffd594"],
].map(([a, s]) => [
  a,
  s.split(" ").map((h) => h.match(/../g).map((n) => parseInt(n, 16))),
]);
let P, rain, snow, sea, night, bloom, autumn;
const band = (u, a, b, k = 500) =>
  smooth((u - a + k) / k) * smooth((b + k - u) / k);
function climate() {
  let i = 1;
  while (stops[i][0] < x) i++;
  let [a, A] = stops[i - 1],
    [b, B] = stops[i];
  P = A.map(
    (l, j) =>
      "rgb(" +
      l
        .map((v, k) => Math.round(mix(v, B[j][k], smooth((x - a) / (b - a)))))
        .join(",") +
      ")",
  );
  rain = band(x, 3900, 5270, 720);
  snow = band(x, -500, 300, 850);
  sea = band(x, 6410, 7400, 680);
  night = band(x, 8540, 8920, 960) + smooth((x - 11000) / 1400);
  bloom = band(x, 1550, 2950, 740);
  autumn = band(x, 9900, 10900, 830);
  wind = 0.42 + 0.22 * sin(t * 1.6) + rain * 1.4;
}
climate();
function surface(w, h) {
  let el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  return el;
}
function texture(size, grain) {
  let el = surface(size, size),
    g = el.getContext("2d"),
    im = g.createImageData(size, size);
  for (let y = 0; y < size; y++)
    for (let i = 0; i < size; i++) {
      let j = (y * size + i) * 4,
        v = grain ? Math.random() * 255 : 255;
      im.data.set(
        [
          v,
          v,
          v,
          grain
            ? 255
            : Math.max(
                0,
                (fractal(i / 90 + noise(y / 53) * 0.8 + y / 170) +
                  noise(y / 12 + i / 100) * 0.23 +
                  Math.random() * 0.19 -
                  1) *
                  200,
              ),
        ],
        j,
      );
    }
  g.putImageData(im, 0, 0);
  return el;
}
$("#grain").style.backgroundImage =
  "url(" + texture(220, true).toDataURL() + ")";
const cloud = texture(512, false);
