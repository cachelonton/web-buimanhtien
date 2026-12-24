// Hiện dần thẻ hồ sơ
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// Hạt sáng tím/hồng rơi nhẹ
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function makeParticles() {
  const count = Math.min(110, Math.floor(window.innerWidth / 11));
  const colors = ["255,122,217", "255,179,236", "168,85,247", "255,255,255", "255,77,157"];
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2.1 + 0.5,
    vx: (Math.random() - 0.5) * 0.3,
    vy: Math.random() * 0.55 + 0.18,
    color: colors[Math.floor(Math.random() * colors.length)],
    alpha: Math.random() * 0.6 + 0.18,
    tw: Math.random() * Math.PI * 2
  }));
}

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.tw += 0.045;
    if (p.y > canvas.height + 6) { p.y = -6; p.x = Math.random() * canvas.width; }
    if (p.x < -6) p.x = canvas.width + 6;
    if (p.x > canvas.width + 6) p.x = -6;
    const a = p.alpha * (0.65 + 0.35 * Math.sin(p.tw));
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.color},${a})`;
    ctx.shadowColor = `rgba(${p.color},.9)`;
    ctx.shadowBlur = 8;
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  requestAnimationFrame(drawParticles);
}

resizeCanvas();
makeParticles();
drawParticles();
window.addEventListener("resize", () => { resizeCanvas(); makeParticles(); });

// Sao chép khi bấm nút/biểu tượng
const toast = document.getElementById("toast");
let toastTimer = null;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

document.querySelectorAll("[data-copy]").forEach((el) => {
  el.addEventListener("click", async () => {
    const text = el.getAttribute("data-copy");
    try {
      await navigator.clipboard.writeText(text);
      showToast("Đã sao chép: " + text);
    } catch (e) {
      showToast(text);
    }
  });
});

// Nút tim góc trên
const heartBtn = document.getElementById("heart-btn");
if (localStorage.getItem("liked") === "1") {
  heartBtn.textContent = "♥";
  heartBtn.classList.add("liked");
}
heartBtn.addEventListener("click", () => {
  const liked = heartBtn.classList.toggle("liked");
  heartBtn.textContent = liked ? "♥" : "♡";
  localStorage.setItem("liked", liked ? "1" : "0");
  if (liked) showToast("Cảm ơn m đã thả tim 💗");
});

// Trình phát nhạc YouTube (chỉ lấy tiếng, giao diện tự vẽ)
const musicPlayer = document.getElementById("music-player");
const musicBtn = document.getElementById("music-btn");
const progressBar = document.getElementById("music-progress");
const progressFill = document.getElementById("music-progress-fill");
const progressDot = document.getElementById("music-progress-dot");
const timeCurrent = document.getElementById("music-current");
const timeDuration = document.getElementById("music-duration");
const soundBtn = document.getElementById("sound-btn");

let ytPlayer = null;
let musicPlaying = false;
let soundOn = true;

function formatTime(sec) {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m + ":" + String(s).padStart(2, "0");
}

function updateProgress() {
  if (!ytPlayer || !ytPlayer.getDuration) return;
  const duration = ytPlayer.getDuration() || 0;
  const current = ytPlayer.getCurrentTime() || 0;
  const percent = duration > 0 ? (current / duration) * 100 : 0;
  progressFill.style.width = percent + "%";
  progressDot.style.left = percent + "%";
  timeCurrent.textContent = formatTime(current);
  timeDuration.textContent = formatTime(duration);
}
setInterval(updateProgress, 500);

const ytScript = document.createElement("script");
ytScript.src = "https://www.youtube.com/iframe_api";
document.head.appendChild(ytScript);

window.onYouTubeIframeAPIReady = function () {
  ytPlayer = new YT.Player("yt-player", {
    width: 200,
    height: 113,
    videoId: "9kzE8isXlQY",
    playerVars: { rel: 0, loop: 1, playlist: "9kzE8isXlQY" },
    events: {
      onReady: function () { if (ytPlayer.setVolume) ytPlayer.setVolume(80); updateProgress(); },
      onStateChange: function (e) {
        if (e.data === YT.PlayerState.PLAYING) {
          musicPlaying = true;
          musicBtn.textContent = "⏸";
          musicPlayer.classList.add("playing");
        } else if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) {
          musicPlaying = false;
          musicBtn.textContent = "▶";
          musicPlayer.classList.remove("playing");
        }
        updateProgress();
      }
    }
  });
};

musicBtn.addEventListener("click", () => {
  if (!ytPlayer || !ytPlayer.playVideo) { showToast("Nhạc đang tải, chờ chút nhé"); return; }
  if (musicPlaying) ytPlayer.pauseVideo(); else ytPlayer.playVideo();
});

function seekBy(delta) {
  if (!ytPlayer || !ytPlayer.getCurrentTime) return;
  const duration = ytPlayer.getDuration() || 0;
  const target = Math.min(duration, Math.max(0, ytPlayer.getCurrentTime() + delta));
  ytPlayer.seekTo(target, true);
  updateProgress();
}
document.getElementById("music-back").addEventListener("click", () => seekBy(-10));
document.getElementById("music-fwd").addEventListener("click", () => seekBy(10));

progressBar.addEventListener("click", (e) => {
  if (!ytPlayer || !ytPlayer.getDuration) return;
  const rect = progressBar.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  ytPlayer.seekTo(ratio * ytPlayer.getDuration(), true);
  updateProgress();
});

soundBtn.addEventListener("click", () => {
  soundOn = !soundOn;
  soundBtn.textContent = soundOn ? "🔊" : "🔇";
  if (ytPlayer && ytPlayer.mute && ytPlayer.unMute) {
    if (soundOn) ytPlayer.unMute(); else ytPlayer.mute();
  }
});
