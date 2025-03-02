// game.js

// Get canvas and context
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Game configuration
const tileSize = 16;
const rows = 31;
const cols = 28;
let movementInterval = 150; // milliseconds per grid-move
const pacmanColor = "#FFFF00"; // Bright yellow
const wallColor = "#0000FF"; // Blue
const dotColor = "#FFFFFF"; // White
const ghostColors = {
  normal: "#FF0000", // Red
  vulnerable: "#0000FF", // Blue
  blinking: "#FFFFFF", // White
};

// Game state variables
let map = []; // 2D array for maze (1 = wall, 2 = dot, 0 = empty, 3 = power pellet)
let score = 0;
let lives = 3;
let gameRunning = false;
let lastTime = 0;
let powerMode = false;
let powerModeTime = 0;
let powerModeDuration = 8000; // 8 seconds of power mode
let powerModeBlinking = false; // For blinking effect when power mode is about to end
let animationFrame = 0; // For pacman animation

// Pacman object
let pacman = {
  row: 15,
  col: 14,
  direction: null, // current moving direction ('up','down','left','right')
  nextDirection: null, // buffered direction from keyboard
  mouthOpen: true, // for animation
  mouthAngle: 0.2, // how wide the mouth is open
};

// Ghost objects with different colors and behaviors
let ghosts = [
  {
    name: "blinky", // Red ghost - aggressive, targets Pacman directly
    row: 14,
    col: 14,
    direction: "left",
    color: "#FF0000", // Red
    scatterTarget: { row: 5, col: 25 }, // Top-right corner
    speed: 1,
  },
  {
    name: "pinky", // Pink ghost - ambushes, targets 4 tiles ahead of Pacman
    row: 14,
    col: 13,
    direction: "right",
    color: "#FFB8FF", // Pink
    scatterTarget: { row: 5, col: 2 }, // Top-left corner
    speed: 0.95,
  },
  {
    name: "inky", // Cyan ghost - unpredictable
    row: 14,
    col: 15,
    direction: "up",
    color: "#00FFFF", // Cyan
    scatterTarget: { row: 27, col: 27 }, // Bottom-right corner
    speed: 0.9,
  },
  {
    name: "clyde", // Orange ghost - random movement
    row: 14,
    col: 12,
    direction: "down",
    color: "#FFB852", // Orange
    scatterTarget: { row: 27, col: 0 }, // Bottom-left corner
    speed: 0.85,
  },
];

// Initialize the maze: border walls and dots everywhere inside
function initMap() {
  // Create a classic Pacman maze layout
  // 0 = empty, 1 = wall, 2 = dot, 3 = power pellet
  const mazeLayout = [
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      2, 2, 1,
    ],
    [
      1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1,
      1, 2, 1,
    ],
    [
      1, 3, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1,
      1, 3, 1,
    ],
    [
      1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1,
      1, 2, 1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      2, 2, 1,
    ],
    [
      1, 2, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1,
      1, 2, 1,
    ],
    [
      1, 2, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1,
      1, 2, 1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2,
      2, 2, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 2, 1, 1, 1,
      1, 1, 1,
    ],
    [
      0, 0, 0, 0, 0, 1, 2, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 2, 1, 0, 0,
      0, 0, 0,
    ],
    [
      0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 1, 0, 0,
      0, 0, 0,
    ],
    [
      0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 2, 1, 0, 0,
      0, 0, 0,
    ],
    [
      1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 2, 1, 1, 1,
      1, 1, 1,
    ],
    [
      0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0,
      0, 0, 0,
    ], // Middle tunnel
    [
      1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 2, 1, 1, 1,
      1, 1, 1,
    ],
    [
      0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 0, 0,
      0, 0, 0,
    ],
    [
      0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 1, 0, 0,
      0, 0, 0,
    ],
    [
      0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 0, 0,
      0, 0, 0,
    ],
    [
      1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 1, 1,
      1, 1, 1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      2, 2, 1,
    ],
    [
      1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1,
      1, 2, 1,
    ],
    [
      1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1,
      1, 2, 1,
    ],
    [
      1, 3, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 0, 0, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2,
      2, 3, 1,
    ],
    [
      1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 2,
      1, 1, 1,
    ],
    [
      1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 2,
      1, 1, 1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2,
      2, 2, 1,
    ],
    [
      1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 2, 1,
    ],
    [
      1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 2, 1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      2, 2, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1,
    ],
  ];

  // Copy the maze layout to the game map
  map = [];
  for (let row = 0; row < rows; row++) {
    map[row] = [];
    for (let col = 0; col < cols; col++) {
      map[row][col] = mazeLayout[row][col];
    }
  }

  // Set starting positions
  pacman.row = 23;
  pacman.col = 14;

  // Reset ghost positions
  ghosts[0].row = 14; // Blinky
  ghosts[0].col = 14;
  ghosts[1].row = 14; // Pinky
  ghosts[1].col = 13;
  ghosts[2].row = 14; // Inky
  ghosts[2].col = 15;
  ghosts[3].row = 14; // Clyde
  ghosts[3].col = 12;

  // Remove dot from starting positions
  map[pacman.row][pacman.col] = 0;
}

// Listen for arrow key presses to set Pacman's next direction
document.addEventListener("keydown", function (e) {
  switch (e.key) {
    case "ArrowUp":
      pacman.nextDirection = "up";
      break;
    case "ArrowDown":
      pacman.nextDirection = "down";
      break;
    case "ArrowLeft":
      pacman.nextDirection = "left";
      break;
    case "ArrowRight":
      pacman.nextDirection = "right";
      break;
  }
});

// Check if moving from (row, col) in a given direction is allowed (i.e. not a wall)
function canMove(row, col, direction) {
  const next = getNextPosition(row, col, direction);
  return (
    map[next.row] &&
    map[next.row][next.col] !== undefined &&
    map[next.row][next.col] !== 1
  );
}

// Return the next row and col when moving in a given direction
function getNextPosition(row, col, direction) {
  let nextRow = row;
  let nextCol = col;

  switch (direction) {
    case "up":
      nextRow = row - 1;
      break;
    case "down":
      nextRow = row + 1;
      break;
    case "left":
      nextCol = col - 1;
      break;
    case "right":
      nextCol = col + 1;
      break;
  }

  // Handle tunnel wrapping (middle row)
  if (nextRow === 14) {
    // Middle tunnel row
    if (nextCol < 0) nextCol = cols - 1;
    if (nextCol >= cols) nextCol = 0;
  }

  return { row: nextRow, col: nextCol };
}

// Update game logic (called every movement interval)
function updateGame() {
  // Increment animation frame
  animationFrame++;

  // Animate Pacman's mouth (open and close)
  if (animationFrame % 8 === 0) {
    pacman.mouthOpen = !pacman.mouthOpen;
  }

  // Update power mode timer
  if (powerMode) {
    powerModeTime -= movementInterval;

    // Start blinking when power mode is about to end
    if (powerModeTime < 2000) {
      if (animationFrame % 10 === 0) {
        powerModeBlinking = !powerModeBlinking;
      }
    }

    if (powerModeTime <= 0) {
      powerMode = false;
      powerModeBlinking = false;
    }
  }

  // Update Pacman's direction if a buffered direction is available and valid
  if (
    pacman.nextDirection &&
    canMove(pacman.row, pacman.col, pacman.nextDirection)
  ) {
    pacman.direction = pacman.nextDirection;
  }

  // Move Pacman if the current direction is valid
  if (pacman.direction && canMove(pacman.row, pacman.col, pacman.direction)) {
    let newPos = getNextPosition(pacman.row, pacman.col, pacman.direction);
    pacman.row = newPos.row;
    pacman.col = newPos.col;

    // Eat dot if present
    if (map[pacman.row][pacman.col] === 2) {
      map[pacman.row][pacman.col] = 0;
      score += 10;
      updateScore();
    }
    // Eat power pellet if present
    else if (map[pacman.row][pacman.col] === 3) {
      map[pacman.row][pacman.col] = 0;
      score += 50;
      updateScore();
      powerMode = true;
      powerModeTime = powerModeDuration;
    }
  }

  // Update all ghosts movement
  updateGhosts();

  // Check collision between Pacman and any ghost
  for (let i = 0; i < ghosts.length; i++) {
    if (pacman.row === ghosts[i].row && pacman.col === ghosts[i].col) {
      if (powerMode) {
        // Ghost gets eaten
        score += 200;
        updateScore();
        // Reset ghost position
        ghosts[i].row = 14;
        ghosts[i].col = 14;
      } else {
        // Pacman gets eaten
        lives--;
        updateLives();
        if (lives <= 0) {
          gameOver();
          return;
        }
        resetPositions();
        break; // Only lose one life even if multiple ghosts hit
      }
    }
  }

  // Check win condition: no more dots in the maze
  if (checkWin()) {
    gameWin();
  }
}

// Update all ghosts movement
function updateGhosts() {
  for (let i = 0; i < ghosts.length; i++) {
    // Only move ghost based on its speed (slower ghosts don't move every frame)
    if (animationFrame % Math.round(1 / ghosts[i].speed) !== 0) {
      continue;
    }

    updateGhost(ghosts[i]);
  }
}

// Update a single ghost's movement with different behaviors based on ghost type
function updateGhost(ghost) {
  const directions = ["up", "down", "left", "right"];

  // If in power mode, all ghosts move randomly and try to avoid Pacman
  if (powerMode) {
    // Determine which directions are possible (not blocked by a wall)
    let possible = directions.filter((dir) =>
      canMove(ghost.row, ghost.col, dir)
    );

    // Try to move away from Pacman if possible
    if (possible.length > 1) {
      // Calculate distances for each possible direction
      const distances = possible.map((dir) => {
        const next = getNextPosition(ghost.row, ghost.col, dir);
        return (
          Math.abs(next.row - pacman.row) + Math.abs(next.col - pacman.col)
        );
      });

      // Find the direction with maximum distance from Pacman
      const maxDistance = Math.max(...distances);
      const maxDistanceIndex = distances.indexOf(maxDistance);
      ghost.direction = possible[maxDistanceIndex];
    } else if (possible.length > 0) {
      // If only one direction is possible, take it
      ghost.direction = possible[0];
    }
  } else {
    // Normal ghost behavior based on ghost type
    let targetRow, targetCol;

    switch (ghost.name) {
      case "blinky": // Red ghost - directly targets Pacman
        targetRow = pacman.row;
        targetCol = pacman.col;
        break;

      case "pinky": // Pink ghost - targets 4 tiles ahead of Pacman
        targetRow = pacman.row;
        targetCol = pacman.col;

        // Look 4 tiles ahead of Pacman's direction
        if (pacman.direction) {
          for (let i = 0; i < 4; i++) {
            const ahead = getNextPosition(
              targetRow,
              targetCol,
              pacman.direction
            );
            targetRow = ahead.row;
            targetCol = ahead.col;
          }
        }
        break;

      case "inky": // Cyan ghost - targets position based on Blinky and Pacman
        // Find position 2 tiles ahead of Pacman
        targetRow = pacman.row;
        targetCol = pacman.col;

        if (pacman.direction) {
          for (let i = 0; i < 2; i++) {
            const ahead = getNextPosition(
              targetRow,
              targetCol,
              pacman.direction
            );
            targetRow = ahead.row;
            targetCol = ahead.col;
          }
        }

        // Find Blinky's position
        const blinky = ghosts.find((g) => g.name === "blinky");

        // Target is twice the vector from Blinky to the position ahead of Pacman
        targetRow = targetRow + (targetRow - blinky.row);
        targetCol = targetCol + (targetCol - blinky.col);
        break;

      case "clyde": // Orange ghost - targets Pacman when far, scatter when close
        // Calculate distance to Pacman
        const distance =
          Math.abs(ghost.row - pacman.row) + Math.abs(ghost.col - pacman.col);

        if (distance > 8) {
          // Target Pacman when far away
          targetRow = pacman.row;
          targetCol = pacman.col;
        } else {
          // Scatter to corner when close
          targetRow = ghost.scatterTarget.row;
          targetCol = ghost.scatterTarget.col;
        }
        break;

      default:
        // Random movement for any other ghost
        targetRow = Math.floor(Math.random() * rows);
        targetCol = Math.floor(Math.random() * cols);
    }

    // Determine which directions are possible (not blocked by a wall)
    let possible = directions.filter((dir) =>
      canMove(ghost.row, ghost.col, dir)
    );

    // Avoid reversing direction unless necessary
    const opposites = { up: "down", down: "up", left: "right", right: "left" };
    if (ghost.direction && possible.length > 1) {
      possible = possible.filter((dir) => dir !== opposites[ghost.direction]);
    }

    if (possible.length > 0) {
      // Calculate distances to target for each possible direction
      const distances = possible.map((dir) => {
        const next = getNextPosition(ghost.row, ghost.col, dir);
        return Math.abs(next.row - targetRow) + Math.abs(next.col - targetCol);
      });

      // Find the direction with minimum distance to target
      const minDistance = Math.min(...distances);

      // Sometimes choose a random direction to make movement less predictable
      if (Math.random() < 0.2) {
        ghost.direction = possible[Math.floor(Math.random() * possible.length)];
      } else {
        // Otherwise choose the best direction
        const minDistanceIndex = distances.indexOf(minDistance);
        ghost.direction = possible[minDistanceIndex];
      }
    }
  }

  // Move ghost in the current direction
  if (ghost.direction && canMove(ghost.row, ghost.col, ghost.direction)) {
    let next = getNextPosition(ghost.row, ghost.col, ghost.direction);
    ghost.row = next.row;
    ghost.col = next.col;
  }
}

// Reset Pacman and ghost positions after a collision
function resetPositions() {
  pacman.row = 23;
  pacman.col = 14;
  pacman.direction = null;
  pacman.nextDirection = null;

  // Reset all ghosts to their starting positions
  ghosts[0].row = 14; // Blinky
  ghosts[0].col = 14;
  ghosts[0].direction = "left";

  ghosts[1].row = 14; // Pinky
  ghosts[1].col = 13;
  ghosts[1].direction = "right";

  ghosts[2].row = 14; // Inky
  ghosts[2].col = 15;
  ghosts[2].direction = "up";

  ghosts[3].row = 14; // Clyde
  ghosts[3].col = 12;
  ghosts[3].direction = "down";
}

// Check if there are no more dots left in the maze
function checkWin() {
  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      if (map[row][col] === 2) return false;
    }
  }
  return true;
}

// Display game over message and stop the game loop
function gameOver() {
  gameRunning = false;
  alert("Game Over!");
}

// Display win message and stop the game loop
function gameWin() {
  gameRunning = false;
  alert("You Win!");
}

// Update the score display from the HTML
function updateScore() {
  document.getElementById("score").innerText = score;
}

// Update the lives display from the HTML
function updateLives() {
  document.getElementById("lives").innerText = lives;
}

// Draw the entire game scene
function drawGame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawMap();
  drawPacman();
  drawGhosts();
}

// Draw the maze: walls as blue squares, dots as small white circles, power pellets as larger white circles
function drawMap() {
  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      if (map[row][col] === 1) {
        // Wall
        ctx.fillStyle = wallColor;
        ctx.fillRect(col * tileSize, row * tileSize, tileSize, tileSize);

        // Add 3D effect to walls
        ctx.fillStyle = "#0000AA"; // Darker blue for 3D effect
        ctx.fillRect(
          col * tileSize + 1,
          row * tileSize + 1,
          tileSize - 2,
          tileSize - 2
        );
      } else if (map[row][col] === 2) {
        // Dot
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(
          col * tileSize + tileSize / 2,
          row * tileSize + tileSize / 2,
          tileSize / 6,
          0,
          Math.PI * 2
        );
        ctx.fill();
      } else if (map[row][col] === 3) {
        // Power pellet
        ctx.fillStyle = dotColor;

        // Make power pellets pulse
        const pulseSize = Math.sin(animationFrame * 0.1) * 0.2 + 1;

        ctx.beginPath();
        ctx.arc(
          col * tileSize + tileSize / 2,
          row * tileSize + tileSize / 2,
          (tileSize / 3) * pulseSize,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
  }
}

// Draw Pacman as a yellow circle with a mouth
function drawPacman() {
  ctx.fillStyle = pacmanColor;

  // Calculate mouth angle based on direction
  let startAngle = 0;
  let endAngle = Math.PI * 2;

  if (pacman.mouthOpen && pacman.direction) {
    switch (pacman.direction) {
      case "right":
        startAngle = 0.2;
        endAngle = Math.PI * 2 - 0.2;
        break;
      case "left":
        startAngle = Math.PI + 0.2;
        endAngle = Math.PI - 0.2;
        break;
      case "up":
        startAngle = Math.PI * 1.5 + 0.2;
        endAngle = Math.PI * 1.5 - 0.2;
        break;
      case "down":
        startAngle = Math.PI * 0.5 + 0.2;
        endAngle = Math.PI * 0.5 - 0.2;
        break;
    }
  }

  // Draw Pacman with mouth
  ctx.beginPath();
  ctx.arc(
    pacman.col * tileSize + tileSize / 2,
    pacman.row * tileSize + tileSize / 2,
    tileSize / 2 - 1,
    startAngle,
    endAngle
  );

  if (pacman.mouthOpen && pacman.direction) {
    ctx.lineTo(
      pacman.col * tileSize + tileSize / 2,
      pacman.row * tileSize + tileSize / 2
    );
  }

  ctx.fill();
}

// Draw all ghosts
function drawGhosts() {
  for (let i = 0; i < ghosts.length; i++) {
    drawGhost(ghosts[i]);
  }
}

// Draw a single ghost with a ghost-like shape
function drawGhost(ghost) {
  // Determine ghost color based on power mode
  let ghostColor;
  if (powerMode) {
    ghostColor = powerModeBlinking
      ? ghostColors.blinking
      : ghostColors.vulnerable;
  } else {
    ghostColor = ghost.color;
  }

  const x = ghost.col * tileSize + tileSize / 2;
  const y = ghost.row * tileSize + tileSize / 2;
  const radius = tileSize / 2 - 1;

  // Draw ghost body
  ctx.fillStyle = ghostColor;
  ctx.beginPath();

  // Draw the semi-circle top
  ctx.arc(x, y, radius, Math.PI, 0, false);

  // Draw the wavy bottom
  const waveHeight = radius / 4;
  ctx.lineTo(x + radius, y + radius - waveHeight);
  ctx.lineTo(x + radius - waveHeight, y + radius);
  ctx.lineTo(x + radius - waveHeight * 2, y + radius - waveHeight);
  ctx.lineTo(x + radius - waveHeight * 3, y + radius);
  ctx.lineTo(x - radius + waveHeight * 3, y + radius);
  ctx.lineTo(x - radius + waveHeight * 2, y + radius - waveHeight);
  ctx.lineTo(x - radius + waveHeight, y + radius);
  ctx.lineTo(x - radius, y + radius - waveHeight);

  ctx.closePath();
  ctx.fill();

  // Draw eyes
  ctx.fillStyle = "white";
  const eyeRadius = radius / 3;
  const eyeOffsetX = radius / 3;
  const eyeOffsetY = -radius / 5;

  // Left eye
  ctx.beginPath();
  ctx.arc(x - eyeOffsetX, y + eyeOffsetY, eyeRadius, 0, Math.PI * 2);
  ctx.fill();

  // Right eye
  ctx.beginPath();
  ctx.arc(x + eyeOffsetX, y + eyeOffsetY, eyeRadius, 0, Math.PI * 2);
  ctx.fill();

  // Draw pupils
  ctx.fillStyle = "black";
  const pupilRadius = eyeRadius / 2;
  let pupilOffsetX = 0;
  let pupilOffsetY = 0;

  // Move pupils based on ghost direction
  switch (ghost.direction) {
    case "left":
      pupilOffsetX = -pupilRadius / 2;
      break;
    case "right":
      pupilOffsetX = pupilRadius / 2;
      break;
    case "up":
      pupilOffsetY = -pupilRadius / 2;
      break;
    case "down":
      pupilOffsetY = pupilRadius / 2;
      break;
  }

  // Left pupil
  ctx.beginPath();
  ctx.arc(
    x - eyeOffsetX + pupilOffsetX,
    y + eyeOffsetY + pupilOffsetY,
    pupilRadius,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Right pupil
  ctx.beginPath();
  ctx.arc(
    x + eyeOffsetX + pupilOffsetX,
    y + eyeOffsetY + pupilOffsetY,
    pupilRadius,
    0,
    Math.PI * 2
  );
  ctx.fill();
}

// The main game loop uses requestAnimationFrame and moves the game state at a fixed interval
function gameLoop(timestamp) {
  if (!gameRunning) return;

  if (timestamp - lastTime > movementInterval) {
    updateGame();
    lastTime = timestamp;
  }

  drawGame();
  requestAnimationFrame(gameLoop);
}

// Start (or restart) the game
function startGame() {
  score = 0;
  lives = 3;
  updateScore();
  updateLives();
  initMap();
  resetPositions();
  gameRunning = true;
  lastTime = 0;
  requestAnimationFrame(gameLoop);
}

// Attach start button listener
document.getElementById("startButton").addEventListener("click", startGame);
