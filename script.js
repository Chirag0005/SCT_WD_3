const boardEl = document.getElementById("board");
const infoEl = document.getElementById("info");
const confettiCanvas = document.getElementById("confetti");
const ctx = confettiCanvas.getContext("2d");

let board = Array(9).fill("");
let currentPlayer = "X";
let mode = null;
let gameOver = false;

function setMode(selectedMode) {
  mode = selectedMode;
  resetGame();
  infoEl.textContent = (mode === "pvp") ? "Player X's turn" : "Your turn (X)";
}

function drawBoard() {
  boardEl.innerHTML = "";
  board.forEach((cell, index) => {
    const div = document.createElement("div");
    div.classList.add("cell");
    div.textContent = cell;
    div.onclick = () => handleClick(index);
    boardEl.appendChild(div);
  });
}

function handleClick(index) {
  if (!mode || gameOver || board[index] !== "") return;

  board[index] = currentPlayer;
  drawBoard();

  if (checkWinner()) return celebrateWin();
  if (board.every(c => c !== "")) return drawGame();

  if (mode === "pvp") {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    infoEl.textContent = `Player ${currentPlayer}'s turn`;
  } else {
    currentPlayer = "O";
    infoEl.textContent = "Computer's turn...";
    setTimeout(cpuMove, 400);
  }
}

function cpuMove() {
  let empty = board.map((v,i) => v === "" ? i : null).filter(v => v !== null);
  let choice = empty[Math.floor(Math.random() * empty.length)];
  board[choice] = "O";
  drawBoard();

  if (checkWinner()) return celebrateWin();
  if (board.every(c => c !== "")) return drawGame();

  currentPlayer = "X";
  infoEl.textContent = "Your turn (X)";
}

function checkWinner() {
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  for (let combo of wins) {
    const [a,b,c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      document.querySelectorAll(".cell")[a].classList.add("winner");
      document.querySelectorAll(".cell")[b].classList.add("winner");
      document.querySelectorAll(".cell")[c].classList.add("winner");
      gameOver = true;
      return true;
    }
  }
  return false;
}

function celebrateWin() {
  infoEl.textContent = (currentPlayer === "O" && mode === "cpu") ? "Computer Wins! 🤖" : `${currentPlayer} Wins! 🎉`;
  startConfetti();
}

function drawGame() {
  infoEl.textContent = "It's a Draw! 🤝";
  gameOver = true;
}

function resetGame() {
  board = Array(9).fill("");
  currentPlayer = "X";
  gameOver = false;
  drawBoard();
  infoEl.textContent = mode ? ((mode==="pvp") ? "Player X's turn":"Your turn (X)") : "Select mode to start!";
}

// Simple confetti animation
let confettiParticles = [];
function startConfetti() {
  confettiParticles = [];
  for(let i=0;i<150;i++){
    confettiParticles.push({
      x: Math.random()*confettiCanvas.width,
      y: Math.random()*confettiCanvas.height-100,
      r: Math.random()*6+4,
      d: Math.random()*30,
      color: `hsl(${Math.random()*360},100%,50%)`,
      tilt: Math.random()*10-10
    });
  }
  animateConfetti();
}

function animateConfetti(){
  if(!gameOver) return;
  ctx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);
  confettiParticles.forEach(p=>{
    ctx.fillStyle=p.color;
    ctx.beginPath();
    ctx.moveTo(p.x+p.tilt,p.y);
    ctx.lineTo(p.x+p.tilt+ p.r/2,p.y+p.r);
    ctx.lineTo(p.x+p.tilt-p.r/2,p.y+p.r);
    ctx.closePath();
    ctx.fill();
    p.y += Math.cos(p.d)+1+p.r/2;
    p.x += Math.sin(p.d);
    if(p.y > confettiCanvas.height){ p.y = -10; p.x = Math.random()*confettiCanvas.width;}
  });
  requestAnimationFrame(animateConfetti);
}

// Resize confetti canvas
function resizeCanvas(){
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

drawBoard();
