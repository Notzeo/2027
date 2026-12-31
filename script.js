const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const song = $("song"), player = $("player"), playBtn = $("playBtn");

// Missing photos fall back to the labelled placeholder
document.querySelectorAll(".photo img").forEach((img) => {
  img.addEventListener("error", () => img.remove());
  if (img.complete && !img.naturalWidth) img.remove();
});

// Music
function setPlaying(on) {
  player.classList.toggle("playing", on);
  playBtn.textContent = on ? "❚❚" : "▶";
  playBtn.setAttribute("aria-label", on ? "Pause music" : "Play music");
}
song.addEventListener("play", () => setPlaying(true));
song.addEventListener("pause", () => setPlaying(false));
const playSong = () => song.play().catch(() => setPlaying(false));
playBtn.addEventListener("click", () => (song.paused ? playSong() : song.pause()));

// Opening
$("openBtn").addEventListener("click", () => {
  $("opening").classList.add("gone");
  $("world").inert = false;
  document.body.classList.remove("locked");
  window.scrollTo(0, 0);
  player.hidden = false;
  playSong();
  $("memTitle").focus({ preventScroll: true });
});

// Scroll reveal
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("shown"); io.unobserve(e.target); }
  });
}, { threshold: 0.08 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Countdown to midnight, 1 January 2027, on the viewer's own clock
const target = new Date(2027, 0, 1).getTime();
const box = $("countdown");
let timer;
function tick() {
  const left = target - Date.now();
  if (left <= 0) {
    box.innerHTML = '<div class="arrived">✨ 2027 is here ✨</div>';
    clearInterval(timer);
    return;
  }
  const s = Math.floor(left / 1000);
  const parts = { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, mins: Math.floor(s / 60) % 60, secs: s % 60 };
  box.innerHTML = Object.entries(parts)
    .filter(([name, v]) => name !== "days" || v > 0)
    .map(([name, v]) => `<div><b>${String(v).padStart(2, "0")}</b>${name}</div>`).join("");
}
timer = setInterval(tick, 1000);
tick();

// Floating hearts and sparkles
function fit(canvas) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}
const skyEl = $("sky"), fwEl = $("fireworks");
let sky = fit(skyEl), fw = fit(fwEl);
addEventListener("resize", () => { sky = fit(skyEl); fw = fit(fwEl); });

const bits = Array.from({ length: 28 }, (_, i) => ({
  x: Math.random(), y: Math.random(),
  size: 8 + Math.random() * 10,
  speed: 0.0002 + Math.random() * 0.0005,
  char: ["♡", "✦", "✧", "♥"][i % 4],
  phase: Math.random() * 6,
}));

let sparks = [], lastBurst = 0, fwVisible = false;
new IntersectionObserver(([e]) => (fwVisible = e.isIntersecting)).observe(fwEl);

function burst() {
  const x = fw.w * (0.15 + Math.random() * 0.7), y = fw.h * (0.1 + Math.random() * 0.4);
  const color = ["#ffd9a8", "#ffb3c4", "#fff3ea", "#f7c6ff"][Math.floor(Math.random() * 4)];
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2, v = 0.7 + Math.random() * 1.6;
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color });
  }
}

function frame(t) {
  sky.ctx.clearRect(0, 0, sky.w, sky.h);
  sky.ctx.fillStyle = "#d9788f";
  bits.forEach((b) => {
    b.y -= b.speed;
    if (b.y < -0.05) { b.y = 1.05; b.x = Math.random(); }
    sky.ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t / 900 + b.phase);
    sky.ctx.font = `${b.size}px serif`;
    sky.ctx.fillText(b.char, b.x * sky.w + Math.sin(t / 1800 + b.phase) * 14, b.y * sky.h);
  });

  fw.ctx.clearRect(0, 0, fw.w, fw.h);
  if (fwVisible && t - lastBurst > 1100) { burst(); lastBurst = t; }
  sparks = sparks.filter((p) => p.life > 0);
  sparks.forEach((p) => {
    p.x += p.vx; p.y += p.vy; p.vy += 0.012; p.life -= 0.012;
    fw.ctx.globalAlpha = Math.max(p.life, 0);
    fw.ctx.fillStyle = p.color;
    fw.ctx.beginPath(); fw.ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2); fw.ctx.fill();
  });
  requestAnimationFrame(frame);
}
if (!calm) requestAnimationFrame(frame);
