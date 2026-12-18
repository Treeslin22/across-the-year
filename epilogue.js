// After the player's leap, a single closing shot runs to completion.
function blankPage(dt) {
  t += dt;
  ending += dt;
  const age = ending - 9.6;
  const progress = smooth((age - 3.7) / 0.88);
  const landed = age - 4.58;
  face = 1;
  phase = progress * PI;
  v = 56 * sin(phase);
  px = W / 2 + 24 * progress;
  py = 545;
  c.fillStyle = "#faf9f5";
  c.fillRect(0, 0, W, 800);
  line(0, 545, W, 545, "#b6b2ac", 0.8);
  label("2027.01.01", W / 2, 210, 24, 5, "#616771");
  function words(text, y, size, alpha) {
    c.save();
    c.globalAlpha = alpha;
    c.fillStyle = "#585d61";
    c.textAlign = "center";
    c.font = size + 'px "Songti SC",STSong,SimSun,serif';
    const chars = Array.from(text);
    chars.forEach((ch, i) =>
      c.fillText(ch, W / 2 + (size + 4) * (i - (chars.length - 1) / 2), y),
    );
    c.restore();
  }
  words(
    "这里，还没有脚印。",
    267,
    17,
    smooth(age / 1.1) * (1 - smooth(landed / 1.35)),
  );
  if (landed >= 0) {
    if (landed < dt) tone(178, 0.16, 0.035, 0, 65);
    c.globalAlpha = 0.76 * smooth(landed / 0.35);
    oval(W / 2 + 7, 549, 3.4, 1.6, "#827d77");
    oval(W / 2 + 1.8, 549, 1.45, 1.3, "#827d77");
    c.globalAlpha = 1;
    words("你走过了这一年。", 281, 18, smooth((landed - 1.6) / 1.4));
    words("新年快乐。", 334, 21, smooth((landed - 2.8) / 1.5));
    if (landed > 4.3) document.body.classList.add("end");
  }
  traveler("#68645f");
}
