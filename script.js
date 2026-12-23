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

// Trợ lý AI (Gemini) — khóa API do người dùng tự nhập, lưu trong trình duyệt
(function () {
  const KEY_STORAGE = "bmt_gemini_api_key";
  const MODELS = ["gemini-3.8-flash", "gemini-3.5-flash-lite"];
  const SYSTEM_PROMPT = [
    "Bạn là trợ lý AI thân thiện trên trang cá nhân của Bùi Mạnh Tiến, trả lời bằng tiếng Việt, ngắn gọn dễ hiểu, xưng hô thân mật.",
    "Thông tin công khai bạn được phép dùng: chủ trang là Bùi Mạnh Tiến; Discord: cachelonton; Facebook: Bùi Mạnh Tiến;",
    "server Minecraft Sở Thú SMP địa chỉ sothusmp.cv, phong cách Tu Tiên, server chạy trên điện thoại của chủ trang nên chỉ mở khi chủ trang bật, thấy ngoại tuyến thì chờ mở lại.",
    "Khi được hỏi về Bùi Mạnh Tiến hay server, chỉ dùng thông tin công khai ở trên, không bịa thêm thông tin cá nhân.",
    "Câu hỏi ngoài phạm vi này cứ trả lời bình thường như một trợ lý AI."
  ].join(" ");

  const chatEl = document.getElementById("ai-chat");
  const formEl = document.getElementById("ai-form");
  const inputEl = document.getElementById("ai-input");
  const sendBtn = document.getElementById("ai-send");
  const statusEl = document.getElementById("ai-status");
  const keyInput = document.getElementById("ai-key");
  const keyState = document.getElementById("ai-key-state");
  if (!chatEl || !formEl) return;

  const history = [];
  let busy = false;

  function refreshKeyState() {
    const has = !!localStorage.getItem(KEY_STORAGE);
    keyState.textContent = has
      ? "Đã lưu khóa trên trình duyệt này. Cứ hỏi AI thoải mái."
      : "Chưa có khóa. Nhập khóa một lần, trang tự nhớ trên trình duyệt này.";
    keyState.classList.toggle("ok", has);
  }

  document.getElementById("ai-key-save").addEventListener("click", () => {
    const key = keyInput.value.trim();
    if (!key) { keyState.textContent = "Ô khóa đang trống, dán khóa Gemini vào rồi bấm Lưu khóa."; return; }
    localStorage.setItem(KEY_STORAGE, key);
    keyInput.value = "";
    refreshKeyState();
    addMessage("Đã lưu khóa rồi, hỏi t gì cũng được!", "bot");
  });

  document.getElementById("ai-key-clear").addEventListener("click", () => {
    localStorage.removeItem(KEY_STORAGE);
    keyInput.value = "";
    refreshKeyState();
  });

  document.getElementById("ai-clear").addEventListener("click", () => {
    history.length = 0;
    chatEl.innerHTML = "";
    addMessage("Đã xóa hội thoại. Hỏi câu mới đi bạn!", "bot");
    statusEl.textContent = "";
  });

  function addMessage(text, who) {
    const div = document.createElement("div");
    div.className = "ai-msg " + (who === "user" ? "ai-msg-user" : who === "error" ? "ai-msg-error" : "ai-msg-bot");
    div.textContent = text;
    chatEl.appendChild(div);
    chatEl.scrollTop = chatEl.scrollHeight;
    return div;
  }

  function friendlyError(status, detail) {
    if (status === 400 || status === 401 || status === 403) {
      return "Khóa API có vẻ sai hoặc chưa được kích hoạt. Kiểm tra lại khóa ở aistudio.google.com/apikey rồi lưu lại nhé.";
    }
    if (status === 429) {
      return "Khóa của bạn đã hết lượt miễn phí trong lúc này. Chờ một lát rồi hỏi lại, hoặc tạo khóa khác.";
    }
    if (status === 404) {
      return "Model AI hiện không khả dụng với khóa này. Thử lại sau ít phút nhé.";
    }
    if (status >= 500) {
      return "Máy chủ Google đang trục trặc. Chờ ít phút rồi hỏi lại nhé.";
    }
    return "Có lỗi khi gọi AI" + (detail ? " (" + detail + ")" : "") + ". Thử lại sau nhé.";
  }

  async function askGemini(apiKey) {
    const body = {
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: history.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
      generationConfig: { temperature: 0.8, maxOutputTokens: 2048 }
    };
    let lastError = null;
    for (const model of MODELS) {
      const res = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify(body)
        }
      );
      if (res.ok) {
        const data = await res.json();
        const parts = data && data.candidates && data.candidates[0] &&
          data.candidates[0].content && data.candidates[0].content.parts;
        const text = parts ? parts.map((p) => p.text || "").join("").trim() : "";
        if (text) return text;
        throw new Error("AI không trả về nội dung, thử hỏi lại câu khác nhé.");
      }
      let detail = "";
      try {
        const err = await res.json();
        detail = err && err.error && err.error.message ? err.error.message : "";
      } catch (e) { /* bỏ qua */ }
      lastError = new Error(friendlyError(res.status, ""));
      lastError.status = res.status;
      lastError.detail = detail;
      if (res.status !== 404) throw lastError; // chỉ thử model dự phòng khi model không tồn tại
    }
    throw lastError || new Error("Không gọi được AI, thử lại sau nhé.");
  }

  formEl.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy) return;
    const question = inputEl.value.trim();
    if (!question) return;
    const apiKey = localStorage.getItem(KEY_STORAGE);
    if (!apiKey) {
      addMessage(question, "user");
      addMessage("Bạn chưa nhập khóa API Gemini. Dán khóa vào ô phía trên, bấm Lưu khóa rồi hỏi lại nhé. Chưa có khóa thì mở mục \"Cách lấy khóa Gemini miễn phí\" để xem hướng dẫn.", "error");
      inputEl.value = "";
      return;
    }
    busy = true;
    sendBtn.disabled = true;
    inputEl.value = "";
    addMessage(question, "user");
    history.push({ role: "user", text: question });
    statusEl.textContent = "AI đang suy nghĩ…";
    try {
      const answer = await askGemini(apiKey);
      history.push({ role: "model", text: answer });
      if (history.length > 40) history.splice(0, history.length - 40);
      addMessage(answer, "bot");
      statusEl.textContent = "";
    } catch (err) {
      history.pop();
      const msg = err instanceof TypeError
        ? "Không kết nối được tới Google. Kiểm tra mạng rồi thử lại nhé."
        : (err.message || "Có lỗi khi gọi AI, thử lại sau nhé.");
      addMessage(msg, "error");
      statusEl.textContent = "";
    } finally {
      busy = false;
      sendBtn.disabled = false;
      inputEl.focus();
    }
  });

  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      formEl.requestSubmit();
    }
  });

  refreshKeyState();
})();
