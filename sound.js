let ac,
  master,
  hiss,
  filter,
  muted = false,
  nextNote = 1,
  noteIndex = 0;
function audio() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain();
      master.connect(ac.destination);
      let b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate),
        z = b.getChannelData(0);
      for (let i = 0; i < z.length; i++) z[i] = Math.random() * 2 - 1;
      let s = ac.createBufferSource();
      s.buffer = b;
      s.loop = true;
      filter = ac.createBiquadFilter();
      hiss = ac.createGain();
      hiss.gain.value = 0;
      s.connect(filter).connect(hiss).connect(master);
      s.start();
    }
    ac.resume();
    master.gain.setTargetAtTime(muted ? 0 : 0.64, ac.currentTime, 0.04);
    $("#slash").style.display = muted ? "" : "none";
  } catch {}
}
function tone(f, d, v, delay = 0, end = f) {
  if (!ac) return;
  let a = ac.currentTime + delay,
    o = ac.createOscillator(),
    g = ac.createGain();
  o.frequency.value = f;
  o.frequency.exponentialRampToValueAtTime(end, a + d);
  g.gain.setValueAtTime(0, a);
  g.gain.linearRampToValueAtTime(v, a + Math.min(0.04, d / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, a + d);
  o.connect(g).connect(master);
  o.start(a);
  o.stop(a + d);
}
function music() {
  if (!ac) return;
  let k = (1 - smooth((x - edge + 580) / 520)) * (1 - smooth((ending - 4) / 4));
  filter.frequency.setTargetAtTime(
    380 + rain * 4100 + sea * 860 + 100 * sin(t),
    ac.currentTime,
    0.13,
  );
  hiss.gain.setTargetAtTime(
    k *
      (0.052 +
        rain * 0.134 +
        sea * (0.09 + 0.073 * sin(t * 1.4)) +
        0.016 * sin(t * 0.9)),
    ac.currentTime,
    0.2,
  );
  if (t > nextNote && k > 0.01) {
    let f =
      [
        294, 440, 554, 659, 494, 440, 330, 370, 392, 494, 587, 740, 659, 440,
        370, 330,
      ][noteIndex++ % 16] * (rain > 0.5 ? 0.5 : 1);
    tone(f, 4, 0.045 * k);
    tone(f / 2, 5, 0.023 * k);
    nextNote = t + 1.15 + Math.random() * 2.6;
  }
}
