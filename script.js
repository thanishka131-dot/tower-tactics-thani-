const startBtn = document.getElementById("startBtn");
const statusText = document.getElementById("status");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

ctx.fillStyle = "#2e7d32";
ctx.fillRect(0, 0, canvas.width, canvas.height);

startBtn.addEventListener("click", () => {
  statusText.textContent = "Level 1 started";
});
