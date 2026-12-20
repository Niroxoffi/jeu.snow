let ctx,
  master,
  wind,
  edge,
  lastGate = 0,
  air = 0,
  beat = -1,
  muted = false;
const bar = document.createElement("label");
bar.innerHTML =
  '<button aria-label="Son">♫</button><input aria-label="Volume" type="range" min="0" max="1" step=".01" value=".32">';
bar.style = "position:absolute;bottom:2%;left:2%;opacity:.75";
bar.lastChild.style.width = "65px";
document.body.append(bar);
bar.firstChild.onclick = () => {
  muted = !muted;
  bar.firstChild.textContent = muted ? "×" : "♫";
};
function start() {
  if (ctx) return;
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  function noise(freq) {
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    src.buffer = buf;
    src.loop = true;
    filter.frequency.value = freq;
    gain.gain.value = 0;
    src.connect(filter).connect(gain).connect(master);
    src.start();
    return gain.gain;
  }
  wind = noise(550);
  edge = noise(4200);
}
window.addEventListener("keydown", start);
window.addEventListener("pointerdown", start);
function tone(freq, volume, decay) {
  const o = ctx.createOscillator(),
    gain = ctx.createGain(),
    now = ctx.currentTime;
  o.frequency.value = freq;
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
  o.connect(gain).connect(master);
  o.start();
  o.stop(now + decay);
}
export function audio(s, mode) {
  if (!ctx) return;
  const t = ctx.currentTime;
  master.gain.setTargetAtTime(
    muted || mode !== "run" ? 0 : +bar.lastChild.value,
    t,
    0.04,
  );
  wind.setTargetAtTime(s.v / 47, t, 0.1);
  edge.setTargetAtTime(
    s.air ? 0 : (s.v / 180) * (0.5 + Math.abs(s.turn)),
    t,
    0.05,
  );
  if (air > 0.32 && !s.air) tone(74, 0.55, 0.31);
  if (s.gates > lastGate) {
    tone(660, 0.25, 0.5);
    tone(990, 0.14, 0.7);
  }
  air = s.air;
  lastGate = s.gates;
  const b = Math.floor(s.t * 2);
  if (beat !== b) {
    tone([147, 220, 294, 370, 123, 185, 247, 330][b % 8], 0.067, 1.3);
    beat = b;
  }
}
