// Game Configuration
const CONFIG = {
  SPEED: 10,
  GRID_SIZE: 18,
  MIN_FOOD_POS: 2,
  MAX_FOOD_POS: 16,
  START_X: 13,
  START_Y: 15
};

// Game State
let gameState = {
  inputDir: {x: 0, y: 0},
  speed: CONFIG.SPEED,
  score: 0,
  lastPaintTime: 0,
  snakeArr: [{x: CONFIG.START_X, y: CONFIG.START_Y}],
  food: {x: 6, y: 7},
  hiscoreval: 0
};

// Utility Functions
const updateScore = (newScore) => {
  gameState.score = newScore;
  scoreBox.innerHTML = `Score: ${newScore}`;

  if (newScore > gameState.hiscoreval) {
    gameState.hiscoreval = newScore;
    localStorage.setItem("hiscore", JSON.stringify(newScore));
    hiscoreBox.innerHTML = `HiScore: ${newScore}`;
  }
};

const generateFood = () => {
  const {MIN_FOOD_POS, MAX_FOOD_POS} = CONFIG;
  return {
    x: Math.round(MIN_FOOD_POS + (MAX_FOOD_POS - MIN_FOOD_POS) * Math.random()),
    y: Math.round(MIN_FOOD_POS + (MAX_FOOD_POS - MIN_FOOD_POS) * Math.random())
  };
};

const isCollide = (snake) => {
  // Check self collision
  for (let i = 1; i < snake.length; i++) {
    if (snake[i].x === snake[0].x && snake[i].y === snake[0].y) return true;
  }

  // Check wall collision
  const {GRID_SIZE} = CONFIG;
  return snake[0].x >= GRID_SIZE || snake[0].x <= 0 || 
         snake[0].y >= GRID_SIZE || snake[0].y <= 0;
};

const resetGame = () => {
  gameState.inputDir = {x: 0, y: 0};
  gameState.snakeArr = [{x: CONFIG.START_X, y: CONFIG.START_Y}];
  gameState.score = 0;
  alert("Game Over. Press any key to play again!");
};

const renderGame = () => {
  board.innerHTML = "";

  // Render snake
  gameState.snakeArr.forEach((segment, index) => {
    const elem = document.createElement('div');
    elem.style.gridRowStart = segment.y;
    elem.style.gridColumnStart = segment.x;
    elem.classList.add(index === 0 ? 'head' : 'snake');
    board.appendChild(elem);
  });

  // Render food
  const foodElem = document.createElement('div');
  foodElem.style.gridRowStart = gameState.food.y;
  foodElem.style.gridColumnStart = gameState.food.x;
  foodElem.classList.add('food');
  board.appendChild(foodElem);
};

const updateSnakePosition = () => {
  // Move body
  for (let i = gameState.snakeArr.length - 2; i >= 0; i--) {
    gameState.snakeArr[i + 1] = {...gameState.snakeArr[i]};
  }

  // Move head
  gameState.snakeArr[0].x += gameState.inputDir.x;
  gameState.snakeArr[0].y += gameState.inputDir.y;
};

// Main Game Loop
const gameEngine = () => {
  // Check collision
  if (isCollide(gameState.snakeArr)) {
    resetGame();
    return;
  }

  // Check food eaten
  if (gameState.snakeArr[0].x === gameState.food.x && 
      gameState.snakeArr[0].y === gameState.food.y) {
    updateScore(gameState.score + 1);
    gameState.snakeArr.unshift({x: gameState.snakeArr[0].x, y: gameState.snakeArr[0].y});
    gameState.food = generateFood();
  }

  // Update position and render
  updateSnakePosition();
  renderGame();
};

const main = (ctime) => {
  window.requestAnimationFrame(main);

  if ((ctime - gameState.lastPaintTime) / 1000 < 1 / gameState.speed) return;

  gameState.lastPaintTime = ctime;
  gameEngine();
};

// Initialize Game
const initGame = () => {
  const hiscore = localStorage.getItem("hiscore");
  if (hiscore === null) {
    gameState.hiscoreval = 0;
    localStorage.setItem("hiscore", "0");
  } else {
    gameState.hiscoreval = JSON.parse(hiscore);
    hiscoreBox.innerHTML = `HiScore: ${gameState.hiscoreval}`;
  }

  window.requestAnimationFrame(main);
};

// Event Listeners
window.addEventListener('keydown', (e) => {
  const keyMap = {
    'ArrowUp': {x: 0, y: -1},
    'ArrowDown': {x: 0, y: 1},
    'ArrowLeft': {x: -1, y: 0},
    'ArrowRight': {x: 1, y: 0}
  };

  if (keyMap[e.key]) {
    gameState.inputDir = keyMap[e.key];
  }
});

// Start Game
initGame();
