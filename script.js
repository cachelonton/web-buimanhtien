// Nút sao chép địa chỉ server
document.getElementById("copy-btn").addEventListener("click", async function () {
  const ip = document.getElementById("server-ip").textContent.trim();
  try {
    await navigator.clipboard.writeText(ip);
    this.textContent = "Đã sao chép ✓";
  } catch (e) {
    this.textContent = ip;
  }
  setTimeout(() => { this.textContent = "Sao chép địa chỉ server"; }, 2000);
});

// Kiểm tra trạng thái server Minecraft qua API công khai
async function checkStatus() {
  const dot = document.querySelector(".dot");
  const text = document.getElementById("status-text");
  try {
    const res = await fetch("https://api.mcsrvstat.us/3/sothusmp.cv");
    const data = await res.json();
    if (data.online) {
      dot.className = "dot dot-online";
      const players = data.players ? data.players.online + "/" + data.players.max : "?";
      text.textContent = "Máy chủ đang mở — " + players + " người đang chơi";
    } else {
      dot.className = "dot dot-offline";
      text.textContent = "Máy chủ đang tắt — chờ admin bật lại nhé";
    }
  } catch (e) {
    dot.className = "dot dot-offline";
    text.textContent = "Không kiểm tra được trạng thái máy chủ";
  }
}

checkStatus();
setInterval(checkStatus, 60000);

// Hiệu ứng gõ chữ
const phrases = [
  "admin server Sở Thú SMP",
  "người dựng plugin Tu Tiên",
  "chủ cộng đồng Discord sở thú",
  "game thủ Minecraft & PUBG Mobile"
];
const typingEl = document.getElementById("typing");
let phraseIdx = 0, charIdx = 0, deleting = false;

function typeLoop() {
  const word = phrases[phraseIdx];
  charIdx += deleting ? -1 : 1;
  typingEl.textContent = word.slice(0, charIdx);
  let delay = deleting ? 38 : 78;
  if (!deleting && charIdx === word.length) { delay = 1900; deleting = true; }
  else if (deleting && charIdx === 0) {
    deleting = false;
    phraseIdx = (phraseIdx + 1) % phrases.length;
    delay = 420;
  }
  setTimeout(typeLoop, delay);
}
typeLoop();

// Hiện dần khi cuộn tới
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// Thẻ nghiêng 3D theo chuột
document.querySelectorAll(".card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateY(-5px)`;
  });
  card.addEventListener("pointerleave", () => { card.style.transform = ""; });
});

// Hạt sáng bay nền
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function makeParticles() {
  const count = Math.min(90, Math.floor(window.innerWidth / 14));
  const colors = ["240,180,41", "139,92,246", "34,211,238", "63,185,80"];
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2.2 + 0.6,
    vx: (Math.random() - 0.5) * 0.35,
    vy: -(Math.random() * 0.45 + 0.12),
    color: colors[Math.floor(Math.random() * colors.length)],
    alpha: Math.random() * 0.55 + 0.15
  }));
}

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.y < -6) { p.y = canvas.height + 6; p.x = Math.random() * canvas.width; }
    if (p.x < -6) p.x = canvas.width + 6;
    if (p.x > canvas.width + 6) p.x = -6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
    ctx.fill();
  }
  requestAnimationFrame(drawParticles);
}

resizeCanvas();
makeParticles();
drawParticles();
window.addEventListener("resize", () => { resizeCanvas(); makeParticles(); });


// Trình phát nhạc YouTube với thanh tiến trình chạy dần
const musicPlayer = document.getElementById("music-player");
const musicBtn = document.getElementById("music-btn");
const musicState = document.getElementById("music-state");
const progressBar = document.getElementById("music-progress");
const progressFill = document.getElementById("music-progress-fill");
const progressDot = document.getElementById("music-progress-dot");
const timeCurrent = document.getElementById("music-current");
const timeDuration = document.getElementById("music-duration");

musicPlayer.classList.add("collapsed");

let ytPlayer = null;
let musicPlaying = false;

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
    width: 220,
    height: 124,
    videoId: "9kzE8isXlQY",
    playerVars: { rel: 0, loop: 1, playlist: "9kzE8isXlQY" },
    events: {
      onReady: function () { if (ytPlayer.setVolume) ytPlayer.setVolume(80); updateProgress(); },
      onStateChange: function (e) {
        if (e.data === YT.PlayerState.PLAYING) {
          musicPlaying = true;
          musicBtn.classList.add("playing");
          musicState.textContent = "Đang phát nhạc nền";
        } else if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) {
          musicPlaying = false;
          musicBtn.classList.remove("playing");
          musicState.textContent = "Đã dừng, bấm đĩa nhạc để phát lại";
        }
        updateProgress();
      }
    }
  });
};

musicBtn.addEventListener("click", () => {
  const wasCollapsed = musicPlayer.classList.contains("collapsed");
  musicPlayer.classList.toggle("collapsed");
  if (!ytPlayer || !ytPlayer.playVideo) return;
  if (wasCollapsed && !musicPlaying) {
    ytPlayer.playVideo();
  } else if (!wasCollapsed && musicPlaying) {
    ytPlayer.pauseVideo();
  }
});

progressBar.addEventListener("click", (e) => {
  if (!ytPlayer || !ytPlayer.getDuration) return;
  const rect = progressBar.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  ytPlayer.seekTo(ratio * ytPlayer.getDuration(), true);
  updateProgress();
});

// Chỉnh âm lượng to nhỏ và phóng to/thu nhỏ khung nhạc
const volumeSlider = document.getElementById("music-volume");
const muteBtn = document.getElementById("music-mute");
const sizeBtn = document.getElementById("music-size");
let lastVolume = 80;
const sizeClasses = ["", "size-large", "size-small"];
let sizeIdx = 0;

volumeSlider.addEventListener("input", () => {
  const vol = Number(volumeSlider.value);
  lastVolume = vol > 0 ? vol : lastVolume;
  muteBtn.textContent = vol === 0 ? "🔇" : vol < 50 ? "🔉" : "🔊";
  if (ytPlayer && ytPlayer.setVolume) {
    ytPlayer.setVolume(vol);
    if (vol > 0 && ytPlayer.unMute) ytPlayer.unMute();
  }
});

muteBtn.addEventListener("click", () => {
  if (Number(volumeSlider.value) > 0) {
    volumeSlider.value = 0;
  } else {
    volumeSlider.value = lastVolume || 80;
  }
  volumeSlider.dispatchEvent(new Event("input"));
});

sizeBtn.addEventListener("click", () => {
  sizeClasses.forEach((c) => { if (c) musicPlayer.classList.remove(c); });
  sizeIdx = (sizeIdx + 1) % sizeClasses.length;
  if (sizeClasses[sizeIdx]) musicPlayer.classList.add(sizeClasses[sizeIdx]);
});
