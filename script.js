
const startBtn = document.getElementById("startBtn");
const playBtn = document.getElementById("playBtn");

const intro = document.getElementById("intro");
const letter = document.getElementById("letter");
const gameSection = document.getElementById("gameSection");

const gameArea = document.getElementById("gameArea");
const arrow = document.getElementById("arrow");
const heart = document.getElementById("targetHeart");
const photo = document.getElementById("photoReveal");
const hitText = document.getElementById("hitText");
const instruction = document.getElementById("aimInstruction");

let dragging = false;
let completed = false;
let startX = 0;
let startY = 0;
let initialX = 0;
let initialY = 0;

startBtn.addEventListener("click", () => {
  intro.classList.add("hidden");
  letter.classList.remove("hidden");
});

playBtn.addEventListener("click", () => {
  letter.classList.add("hidden");
  gameSection.classList.remove("hidden");
});

function getArrowStart() {
  const area = gameArea.getBoundingClientRect();

  const x = window.innerWidth <= 500 ? 70 : 85;
  const bottom = window.innerWidth <= 500 ? 110 : 125;

  return {
    x,
    y: area.height - bottom - arrow.offsetHeight
  };
}

// SET ARROW AT BOW

function resetArrow() {
  const pos = getArrowStart();

  arrow.style.left = pos.x + "px";
  arrow.style.top = pos.y + "px";
  arrow.style.bottom = "auto";
  arrow.style.transform = "rotate(0deg)";
}

playBtn.addEventListener("click", () => {
  requestAnimationFrame(resetArrow);
});

// DRAG ARROW

arrow.addEventListener("pointerdown", (e) => {
  if (completed) return;

  dragging = true;
  arrow.setPointerCapture(e.pointerId);

  const rect = arrow.getBoundingClientRect();
  const area = gameArea.getBoundingClientRect();

  startX = e.clientX;
  startY = e.clientY;

  initialX = rect.left - area.left;
  initialY = rect.top - area.top;
});

arrow.addEventListener("pointermove", (e) => {
  if (!dragging || completed) return;

  const area = gameArea.getBoundingClientRect();

  // Pull arrow backwards from the bow
  let x = initialX + (e.clientX - startX);
  let y = initialY + (e.clientY - startY);

  const bowStart = getArrowStart();

  // Limit the arrow to a reasonable pull distance
  x = Math.max(bowStart.x - 110, Math.min(x, bowStart.x + 30));
  y = Math.max(bowStart.y - 110, Math.min(y, bowStart.y + 110));

  x = Math.max(0, Math.min(x, area.width - arrow.offsetWidth));
  y = Math.max(0, Math.min(y, area.height - arrow.offsetHeight));

  arrow.style.left = x + "px";
  arrow.style.top = y + "px";

  // Aim towards heart
  const heartRect = heart.getBoundingClientRect();
  const arrowRect = arrow.getBoundingClientRect();

  const dx = heartRect.left + heartRect.width / 2 -
    (arrowRect.left + arrowRect.width / 2);

  const dy = heartRect.top + heartRect.height / 2 -
    (arrowRect.top + arrowRect.height / 2);

  const angle = Math.atan2(dy, dx) * 180 / Math.PI;
  arrow.style.transform = `rotate(${angle}deg)`;
});

arrow.addEventListener("pointerup", () => {
  if (!dragging || completed) return;

  dragging = false;
  shootArrow();
});

arrow.addEventListener("pointercancel", () => {
  dragging = false;
});

// SHOOT TOWARDS HEART

function shootArrow() {
  if (completed) return;
  completed = true;

  instruction.style.display = "none";

  const area = gameArea.getBoundingClientRect();
  const heartRect = heart.getBoundingClientRect();

  const targetX =
    heartRect.left - area.left + heartRect.width / 2;

  const targetY =
    heartRect.top - area.top + heartRect.height / 2;

  arrow.classList.add("shoot");
  arrow.style.transform = "rotate(0deg)";
  arrow.style.left = (targetX - 25) + "px";
  arrow.style.top = (targetY - 25) + "px";

  setTimeout(() => {
    arrow.style.display = "none";

    heart.classList.add("break");
    hitText.style.display = "block";

    setTimeout(() => {
      heart.style.display = "none";
      hitText.style.display = "none";
      photo.style.display = "flex";
    }, 750);

  }, 450);
}

// BACKGROUND STARS

const canvas = document.getElementById("stars");
const ctx = canvas.getContext("2d");

let stars = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  stars = [];

  for (let i = 0; i < 55; i++) {
    stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 2 + 1,
      alpha: Math.random()
    });
  }
}

function drawStars() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  stars.forEach(star => {
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(220, 100, 150, ${star.alpha})`;
    ctx.fill();
  });

  requestAnimationFrame(drawStars);
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
drawStars();
