const canvas = document.getElementById("game-board");
const context = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const statusElement = document.getElementById("game-status");
const startButton = document.getElementById("start-btn");
const pauseButton = document.getElementById("pause-btn");

const gridSize = 20;
const cellSize = canvas.width / gridSize;
const directions = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};

let snake;
let direction;
let nextDirection;
let food;
let score;
let timer = null;
let isRunning = false;
let isOver = false;
let touchStart = null;

function resetGame() {
  window.clearInterval(timer);
  timer = null;
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ];
  direction = directions.right;
  nextDirection = directions.right;
  score = 0;
  food = placeFood();
  isRunning = false;
  isOver = false;
  scoreElement.textContent = "٠";
  statusElement.textContent = "اضغط «ابدأ اللعب» للبدء";
  startButton.textContent = "ابدأ اللعب";
  pauseButton.textContent = "إيقاف مؤقت";
  pauseButton.disabled = true;
  draw();
}

function placeFood() {
  const emptyCells = [];

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      if (!snake.some((segment) => segment.x === x && segment.y === y)) {
        emptyCells.push({ x, y });
      }
    }
  }

  if (emptyCells.length === 0) {
    return null;
  }

  return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}

function draw() {
  context.fillStyle = "#0b1220";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.strokeStyle = "rgba(148, 163, 184, 0.08)";
  context.lineWidth = 1;
  for (let cell = 1; cell < gridSize; cell += 1) {
    const position = cell * cellSize;
    context.beginPath();
    context.moveTo(position, 0);
    context.lineTo(position, canvas.height);
    context.moveTo(0, position);
    context.lineTo(canvas.width, position);
    context.stroke();
  }

  if (food) {
    context.fillStyle = "#fb7185";
    context.beginPath();
    context.arc(
      (food.x + 0.5) * cellSize,
      (food.y + 0.5) * cellSize,
      cellSize * 0.34,
      0,
      Math.PI * 2
    );
    context.fill();
  }

  snake.forEach((segment, index) => {
    const inset = 2;
    context.fillStyle = index === 0 ? "#86efac" : "#22c55e";
    context.fillRect(
      segment.x * cellSize + inset,
      segment.y * cellSize + inset,
      cellSize - inset * 2,
      cellSize - inset * 2
    );
  });
}

function startGame() {
  if (isRunning) {
    return;
  }

  if (isOver) {
    resetGame();
  }

  isRunning = true;
  isOver = false;
  statusElement.textContent = "اللعبة مستمرة — اجمع الطعام!";
  startButton.textContent = "إعادة اللعب";
  pauseButton.disabled = false;
  pauseButton.textContent = "إيقاف مؤقت";
  timer = window.setInterval(tick, 125);
}

function restartGame() {
  resetGame();
  startGame();
}

function pauseGame() {
  if (isOver) {
    return;
  }

  if (isRunning) {
    window.clearInterval(timer);
    timer = null;
    isRunning = false;
    pauseButton.textContent = "متابعة";
    statusElement.textContent = "اللعبة متوقفة مؤقتًا";
    return;
  }

  startGame();
}

function endGame(won) {
  window.clearInterval(timer);
  timer = null;
  isRunning = false;
  isOver = true;
  pauseButton.disabled = true;
  startButton.textContent = "العب من جديد";
  statusElement.textContent = won
    ? `أحسنت! فزت بنتيجة ${score}.`
    : `انتهت اللعبة! نتيجتك ${score}.`;
}

function tick() {
  direction = nextDirection;
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };
  const ateFood = food && head.x === food.x && head.y === food.y;
  const bodyToCheck = ateFood ? snake : snake.slice(0, -1);
  const hitWall =
    head.x < 0 ||
    head.x >= gridSize ||
    head.y < 0 ||
    head.y >= gridSize;
  const hitSelf = bodyToCheck.some(
    (segment) => segment.x === head.x && segment.y === head.y
  );

  if (hitWall || hitSelf) {
    endGame(false);
    return;
  }

  snake.unshift(head);

  if (ateFood) {
    score += 1;
    scoreElement.textContent = score.toLocaleString("ar");
    food = placeFood();

    if (!food) {
      draw();
      endGame(true);
      return;
    }
  } else {
    snake.pop();
  }

  draw();
}

function changeDirection(name) {
  const requestedDirection = directions[name];
  if (!requestedDirection || isOver) {
    return;
  }

  const isReverse =
    requestedDirection.x === -nextDirection.x &&
    requestedDirection.y === -nextDirection.y;

  if (!isReverse) {
    nextDirection = requestedDirection;
    if (!isRunning) {
      startGame();
    }
  }
}

startButton.addEventListener("click", restartGame);
pauseButton.addEventListener("click", pauseGame);

document.querySelectorAll("[data-direction]").forEach((button) => {
  button.addEventListener("click", () => {
    changeDirection(button.dataset.direction);
  });
});

document.addEventListener("keydown", (event) => {
  const keyDirections = {
    ArrowUp: "up",
    w: "up",
    W: "up",
    ArrowDown: "down",
    s: "down",
    S: "down",
    ArrowLeft: "left",
    a: "left",
    A: "left",
    ArrowRight: "right",
    d: "right",
    D: "right"
  };
  const requestedDirection = keyDirections[event.key];

  if (requestedDirection) {
    event.preventDefault();
    changeDirection(requestedDirection);
  } else if (event.code === "Space") {
    event.preventDefault();
    if (isRunning) {
      pauseGame();
    } else {
      startGame();
    }
  }
});

canvas.addEventListener("pointerdown", (event) => {
  touchStart = { x: event.clientX, y: event.clientY };
});

canvas.addEventListener("pointerup", (event) => {
  if (!touchStart) {
    return;
  }

  const deltaX = event.clientX - touchStart.x;
  const deltaY = event.clientY - touchStart.y;
  touchStart = null;

  if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 18) {
    return;
  }

  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    changeDirection(deltaX > 0 ? "right" : "left");
  } else {
    changeDirection(deltaY > 0 ? "down" : "up");
  }
});

canvas.addEventListener("pointercancel", () => {
  touchStart = null;
});

resetGame();
