// ---------- Datele jocului ----------
const allPhotos = [
  "124d81bb-9d12-44f2-a940-bab670c93362.jpg",
  "1a157413-b126-4652-bc94-722381b60106.jpg",
  "1a50b912-1638-48af-bf46-ae507bb1c70e.jpg",
  "5142efa8-1c59-4400-9963-5f52cb3c5d16.jpg",
  "5664977c-d5b5-46ef-91f0-9072ccb0523b.jpg",
  "5f57b1be-2e6b-467d-a7dd-5f439962179f.jpg",
  "66155f66-151d-4a11-891b-1e2a152ee929.jpg",
  "6e60b510-6c36-4d3d-961c-dcecb8fd7460.jpg",
  "869a5146-d454-4bc7-aa24-ca3d5e139c2d.jpg",
  "9319b8d3-cb4e-4cc1-b220-54649505529c.jpg",
  "a72ecd49-4a90-4b53-b096-33708d01d9fe.jpg",
  "a9e7ab30-2344-42a0-840e-19e2fcaeccdb.jpg",
  "c8bb7c1e-0ee6-4096-89e9-573dea9bfedb.jpg",
  "edcee317-f058-4f69-a02e-3f540303e71a.jpg",
].map((f) => "img/" + f);

const messages = [
  "Cu tine, fiecare zi e mai dulce 🍓",
  "Zâmbetul tău e locul meu preferat 😍",
  "O lună? Mie mi se pare că te știu de-o viață 💫",
  "Ești cel mai frumos „da” al meu 💍",
  "Lângă tine, până și luni-ul e frumos 😄",
  "Tu + eu = combinația mea preferată 🧸",
  "Îmi place de tine. Foarte. Mult. 💗",
  "Asta e doar prima lună dintr-o poveste lungă 📖",
];

const heartEmojis = ["💗", "💖", "💘", "💕", "💞", "❤️", "🩷", "💝"];
const GAME_CARDS = 8;

// ---------- Elemente ----------
const introScreen = document.getElementById("introScreen");
const gameScreen = document.getElementById("gameScreen");
const finalScreen = document.getElementById("finalScreen");
const cardGrid = document.getElementById("cardGrid");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const revealOverlay = document.getElementById("revealOverlay");
const revealImg = document.getElementById("revealImg");
const revealMsg = document.getElementById("revealMsg");

let revealed = 0;

function showScreen(screen) {
  [introScreen, gameScreen, finalScreen].forEach((s) => s.classList.remove("active"));
  screen.classList.add("active");
  window.scrollTo({ top: 0 });
}

// ---------- Construirea jocului ----------
function buildGame() {
  revealed = 0;
  progressFill.style.width = "0%";
  progressText.textContent = `0 / ${GAME_CARDS} amintiri`;
  cardGrid.innerHTML = "";

  const gamePhotos = [...allPhotos].sort(() => Math.random() - 0.5).slice(0, GAME_CARDS);

  gamePhotos.forEach((photo, i) => {
    const card = document.createElement("button");
    card.className = "game-card";
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-front">${heartEmojis[i % heartEmojis.length]}</div>
        <div class="card-face card-back"><img src="${photo}" alt="Amintire" /></div>
      </div>`;
    card.addEventListener("click", () => {
      if (card.classList.contains("flipped")) return;
      card.classList.add("flipped");
      revealed++;
      progressFill.style.width = (revealed / GAME_CARDS) * 100 + "%";
      progressText.textContent = `${revealed} / ${GAME_CARDS} amintiri`;
      burstHearts(12);

      setTimeout(() => {
        revealImg.src = photo;
        revealMsg.textContent = messages[revealed - 1];
        revealOverlay.classList.add("show");
      }, 750);
    });
    cardGrid.appendChild(card);
  });
}

document.getElementById("closeReveal").addEventListener("click", () => {
  revealOverlay.classList.remove("show");
  if (revealed >= GAME_CARDS) {
    setTimeout(showFinal, 400);
  }
});
revealOverlay.addEventListener("click", (e) => {
  if (e.target === revealOverlay) document.getElementById("closeReveal").click();
});

// ---------- Ecranul final ----------
function showFinal() {
  const collage = document.getElementById("collage");
  collage.innerHTML = "";
  allPhotos.forEach((photo, i) => {
    const tile = document.createElement("div");
    tile.className = "tile";
    tile.style.setProperty("--tilt", (Math.random() * 8 - 4).toFixed(1) + "deg");
    tile.style.setProperty("--delay", (i * 0.12).toFixed(2) + "s");
    tile.innerHTML = `<img src="${photo}" alt="Noi doi" />`;
    collage.appendChild(tile);
  });
  showScreen(finalScreen);
  burstHearts(60);
}

// ---------- Navigare ----------
document.getElementById("startBtn").addEventListener("click", () => {
  buildGame();
  showScreen(gameScreen);
  burstHearts(20);
});
document.getElementById("replayBtn").addEventListener("click", () => {
  buildGame();
  showScreen(introScreen);
});

// ---------- Inimioare plutitoare (canvas) ----------
const canvas = document.getElementById("heartsCanvas");
const ctx = canvas.getContext("2d");
let hearts = [];

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

function spawnHeart(burst = false) {
  hearts.push({
    x: Math.random() * canvas.width,
    y: burst ? canvas.height * (0.3 + Math.random() * 0.4) : canvas.height + 30,
    size: 12 + Math.random() * 22,
    speed: 0.6 + Math.random() * 1.6,
    drift: (Math.random() - 0.5) * 1.2,
    wobble: Math.random() * Math.PI * 2,
    alpha: 0.5 + Math.random() * 0.5,
    emoji: heartEmojis[Math.floor(Math.random() * heartEmojis.length)],
  });
}

function burstHearts(n) {
  for (let i = 0; i < n; i++) spawnHeart(true);
}

setInterval(() => {
  if (hearts.length < 40) spawnHeart();
}, 700);

function tick() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  hearts = hearts.filter((h) => h.y > -50);
  for (const h of hearts) {
    h.y -= h.speed;
    h.wobble += 0.03;
    h.x += h.drift + Math.sin(h.wobble) * 0.6;
    ctx.globalAlpha = h.alpha;
    ctx.font = h.size + "px serif";
    ctx.fillText(h.emoji, h.x, h.y);
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(tick);
}
tick();
