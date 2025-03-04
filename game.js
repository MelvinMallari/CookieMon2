// game.js

// Get canvas and context
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Game configuration
const tileSize = 24;
let rows, cols;
const movementInterval = 180; // Adjusted for larger tile size (was 150)
const cookieMonSpeed = (tileSize * 1000) / movementInterval; // pixels per second (~107 px/sec)
const cookieMonColor = "#FFFF00"; // Bright yellow
const wallColor = "#51999b"; // Teal
const dotColor = "#f0d99d"; // Light beige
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
const powerModeDuration = 8000; // 8 seconds of power mode
let powerModeBlinking = false; // For blinking effect when power mode is about to end
let animationFrame = 0; // For cookieMon animation

// Helper: returns grid center pixel coordinates for a given row & col
function gridCenter(row, col) {
  return {
    x: col * tileSize + tileSize / 2,
    y: row * tileSize + tileSize / 2,
  };
}

// cookieMon object – note the added pixel position (x,y) and target positions.
let cookieMon = {
  row: 15,
  col: 14,
  x: 0,
  y: 0,
  targetX: null,
  targetY: null,
  direction: null, // current moving direction ('up','down','left','right')
  nextDirection: null, // buffered direction from keyboard
  mouthOpen: true, // for animation
  mouthAngle: 0.2, // how wide the mouth is open
  speed: cookieMonSpeed, // pixels per second
};

// Ghost objects with new properties for smooth movement
let ghosts = [
  {
    name: "blinky", // Red ghost
    row: 14,
    col: 14,
    x: 0,
    y: 0,
    targetX: null,
    targetY: null,
    direction: "left",
    color: "#FF0000",
    scatterTarget: { row: 5, col: 25 },
    speed: 1, // relative speed multiplier (will use cookieMonSpeed as base)
  },
  {
    name: "pinky", // Pink ghost
    row: 14,
    col: 13,
    x: 0,
    y: 0,
    targetX: null,
    targetY: null,
    direction: "right",
    color: "#FFB8FF",
    scatterTarget: { row: 5, col: 2 },
    speed: 0.95,
  },
  {
    name: "inky", // Cyan ghost
    row: 14,
    col: 15,
    x: 0,
    y: 0,
    targetX: null,
    targetY: null,
    direction: "up",
    color: "#00FFFF",
    scatterTarget: { row: 27, col: 27 },
    speed: 0.9,
  },
  {
    name: "clyde", // Orange ghost
    row: 14,
    col: 12,
    x: 0,
    y: 0,
    targetX: null,
    targetY: null,
    direction: "down",
    color: "#FFB852",
    scatterTarget: { row: 27, col: 0 },
    speed: 0.85,
  },
];

// Initialize the maze and positions
function initMap() {
  // prettier-ignore
  const mazeLayout = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1],
    [1, 3, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 3, 1],
    [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 1],
    [1, 2, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 1],
    [1, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 1],
    [1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 1, 2, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 2, 1, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
    [1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0],
    [1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
    [1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1],
    [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1],
    [1, 3, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 0, 0, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 3, 1],
    [1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1],
    [1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1],
    [1, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1],
    [1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ];

  rows = mazeLayout.length;
  cols = mazeLayout[0].length;

  // Copy the maze layout to the game map
  map = [];
  for (let row = 0; row < rows; row++) {
    map[row] = [];
    for (let col = 0; col < cols; col++) {
      map[row][col] = mazeLayout[row][col];
    }
  }

  // Set starting positions
  cookieMon.row = 23;
  cookieMon.col = 14;
  let center = gridCenter(cookieMon.row, cookieMon.col);
  cookieMon.x = center.x;
  cookieMon.y = center.y;
  cookieMon.direction = null;
  cookieMon.nextDirection = null;
  cookieMon.targetX = null;
  cookieMon.targetY = null;

  // Reset ghost positions and their pixel coordinates
  const ghostStarts = [
    { row: 14, col: 14, direction: "left" },
    { row: 14, col: 13, direction: "right" },
    { row: 14, col: 15, direction: "up" },
    { row: 14, col: 12, direction: "down" },
  ];
  ghosts.forEach((ghost, i) => {
    ghost.row = ghostStarts[i].row;
    ghost.col = ghostStarts[i].col;
    ghost.direction = ghostStarts[i].direction;
    let gCenter = gridCenter(ghost.row, ghost.col);
    ghost.x = gCenter.x;
    ghost.y = gCenter.y;
    ghost.targetX = null;
    ghost.targetY = null;
  });

  // Remove dot from cookieMon's starting position
  map[cookieMon.row][cookieMon.col] = 0;
}

// Listen for arrow key presses to set cookieMon's next direction
document.addEventListener("keydown", function (e) {
  switch (e.key) {
    case "ArrowUp":
      cookieMon.nextDirection = "up";
      break;
    case "ArrowDown":
      cookieMon.nextDirection = "down";
      break;
    case "ArrowLeft":
      cookieMon.nextDirection = "left";
      break;
    case "ArrowRight":
      cookieMon.nextDirection = "right";
      break;
  }
});

// Check if moving from (row, col) in a given direction is allowed (i.e. not a wall)
function canMove(row, col, direction) {
  const next = getNextCell(row, col, direction);
  return (
    map[next.row] &&
    map[next.row][next.col] !== undefined &&
    map[next.row][next.col] !== 1
  );
}

// Return the next grid cell when moving in a given direction
function getNextCell(row, col, direction) {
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
    if (nextCol < 0) nextCol = cols - 1;
    if (nextCol >= cols) nextCol = 0;
  }

  return { row: nextRow, col: nextCol };
}

// Set cookieMon's target (center of the next cell) based on its current direction
function setcookieMonTarget() {
  if (!cookieMon.direction) return;
  const next = getNextCell(cookieMon.row, cookieMon.col, cookieMon.direction);
  if (canMove(cookieMon.row, cookieMon.col, cookieMon.direction)) {
    cookieMon.targetX = next.col * tileSize + tileSize / 2;
    cookieMon.targetY = next.row * tileSize + tileSize / 2;
  } else {
    cookieMon.targetX = null;
    cookieMon.targetY = null;
  }
}

// Set ghost's target similarly
function setGhostTarget(ghost) {
  if (!ghost.direction) return;
  const next = getNextCell(ghost.row, ghost.col, ghost.direction);
  if (canMove(ghost.row, ghost.col, ghost.direction)) {
    ghost.targetX = next.col * tileSize + tileSize / 2;
    ghost.targetY = next.row * tileSize + tileSize / 2;
  } else {
    ghost.targetX = null;
    ghost.targetY = null;
  }
}

// Update the game logic using deltaTime (in seconds)
function updateGame(deltaTime) {
  animationFrame++;

  // Animate cookieMon's mouth (open and close)
  if (animationFrame % 8 === 0) {
    cookieMon.mouthOpen = !cookieMon.mouthOpen;
  }

  // Update power mode timer
  if (powerMode) {
    powerModeTime -= deltaTime * 1000;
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

  updatecookieMon(deltaTime);
  updateGhosts(deltaTime);
  checkCollisions();
  if (checkWin()) {
    gameWin();
  }
}

// Smoothly update cookieMon's position
function updatecookieMon(deltaTime) {
  // If cookieMon is not moving and a nextDirection is queued, try to start moving.
  if (
    !cookieMon.direction &&
    cookieMon.nextDirection &&
    canMove(cookieMon.row, cookieMon.col, cookieMon.nextDirection)
  ) {
    cookieMon.direction = cookieMon.nextDirection;
    cookieMon.nextDirection = null;
    setcookieMonTarget();
  }

  // If a target is set, move toward it.
  if (cookieMon.targetX !== null && cookieMon.targetY !== null) {
    let dx = cookieMon.targetX - cookieMon.x;
    let dy = cookieMon.targetY - cookieMon.y;
    let dist = Math.sqrt(dx * dx + dy * dy);
    let step = cookieMon.speed * deltaTime;

    // Check if we're in the tunnel (middle row)
    if (cookieMon.row === 14) {
      // If we're about to cross the tunnel boundary, teleport to the other side
      if (cookieMon.direction === "left" && cookieMon.col <= 0) {
        cookieMon.col = cols - 1;
        cookieMon.x = cookieMon.col * tileSize + tileSize / 2;
        cookieMon.y = cookieMon.row * tileSize + tileSize / 2;
        // Set new target to continue moving in the same direction
        setcookieMonTarget();
        return;
      }
      if (cookieMon.direction === "right" && cookieMon.col >= cols - 1) {
        cookieMon.col = 0;
        cookieMon.x = cookieMon.col * tileSize + tileSize / 2;
        cookieMon.y = cookieMon.row * tileSize + tileSize / 2;
        // Set new target to continue moving in the same direction
        setcookieMonTarget();
        return;
      }
    }

    if (step >= dist) {
      // Snap to target
      cookieMon.x = cookieMon.targetX;
      cookieMon.y = cookieMon.targetY;
      // Update grid coordinates
      let next = getNextCell(cookieMon.row, cookieMon.col, cookieMon.direction);
      cookieMon.row = next.row;
      cookieMon.col = next.col;

      // Eat dot or pellet if present
      if (map[cookieMon.row][cookieMon.col] === 2) {
        map[cookieMon.row][cookieMon.col] = 0;
        score += 10;
        updateScore();
      } else if (map[cookieMon.row][cookieMon.col] === 3) {
        map[cookieMon.row][cookieMon.col] = 0;
        score += 50;
        updateScore();
        powerMode = true;
        powerModeTime = powerModeDuration;
      }

      // Check if a buffered (next) direction is available
      if (
        cookieMon.nextDirection &&
        canMove(cookieMon.row, cookieMon.col, cookieMon.nextDirection)
      ) {
        cookieMon.direction = cookieMon.nextDirection;
        cookieMon.nextDirection = null;
      } else if (!canMove(cookieMon.row, cookieMon.col, cookieMon.direction)) {
        // Stop if cannot continue
        cookieMon.direction = null;
        cookieMon.targetX = null;
        cookieMon.targetY = null;
        return;
      }
      setcookieMonTarget();
    } else {
      // Move proportionally toward target
      cookieMon.x += (dx / dist) * step;
      cookieMon.y += (dy / dist) * step;
    }
  }
}

// Smoothly update all ghosts
function updateGhosts(deltaTime) {
  ghosts.forEach((ghost) => {
    // Only choose a new direction if the ghost has reached its target (or if no target is set)
    if (ghost.targetX === null || ghost.targetY === null) {
      chooseGhostDirection(ghost);
      setGhostTarget(ghost);
    }

    // Move ghost toward its target if set
    if (ghost.targetX !== null && ghost.targetY !== null) {
      const ghostSpeed = cookieMonSpeed * ghost.speed; // pixel speed for ghost
      let dx = ghost.targetX - ghost.x;
      let dy = ghost.targetY - ghost.y;
      let dist = Math.sqrt(dx * dx + dy * dy);
      let step = ghostSpeed * deltaTime;

      if (step >= dist) {
        // Snap to target and update grid position
        ghost.x = ghost.targetX;
        ghost.y = ghost.targetY;
        let next = getNextCell(ghost.row, ghost.col, ghost.direction);
        ghost.row = next.row;
        ghost.col = next.col;
        // Choose a new direction at the grid intersection
        chooseGhostDirection(ghost);
        setGhostTarget(ghost);
      } else {
        ghost.x += (dx / dist) * step;
        ghost.y += (dy / dist) * step;
      }
    }
  });
}
// --- NEW: A* Pathfinding Function for Ghosts ---
function computePath(start, target, avoidReverse = null) {
  const opposites = { up: "down", down: "up", left: "right", right: "left" };

  // Heuristic: Manhattan distance
  function heuristic(row, col, target) {
    return Math.abs(row - target.row) + Math.abs(col - target.col);
  }

  // Each node in our search tree:
  // { row, col, g, h, f, parent, move } where move is the direction taken from parent to get here.
  const openSet = [];
  const closedSet = new Set();
  openSet.push({
    row: start.row,
    col: start.col,
    g: 0,
    h: heuristic(start.row, start.col, target),
    f: heuristic(start.row, start.col, target),
    parent: null,
    move: null,
  });

  while (openSet.length > 0) {
    // Get node with smallest f
    openSet.sort((a, b) => a.f - b.f);
    const current = openSet.shift();

    // Check if reached the target cell
    if (current.row === target.row && current.col === target.col) {
      // Reconstruct path by backtracking
      const path = [];
      let node = current;
      while (node.parent !== null) {
        path.push(node.move);
        node = node.parent;
      }
      path.reverse(); // Now the first element is the next move
      return path;
    }

    closedSet.add(`${current.row},${current.col}`);

    // Determine neighbors – try all 4 directions
    const directions = ["up", "down", "left", "right"];
    let neighbors = [];

    // For the starting node, if an avoidReverse direction is provided,
    // and if more than one move is available, filter out the reverse.
    for (const dir of directions) {
      if (current.parent === null && avoidReverse && dir === avoidReverse)
        continue;
      if (canMove(current.row, current.col, dir)) {
        const next = getNextCell(current.row, current.col, dir);
        if (closedSet.has(`${next.row},${next.col}`)) continue;
        neighbors.push({
          row: next.row,
          col: next.col,
          move: dir,
        });
      }
    }

    for (const neighbor of neighbors) {
      const tentativeG = current.g + 1; // cost per move is 1
      // Check if neighbor is already in openSet
      let existing = openSet.find(
        (n) => n.row === neighbor.row && n.col === neighbor.col
      );
      if (!existing) {
        const h = heuristic(neighbor.row, neighbor.col, target);
        openSet.push({
          row: neighbor.row,
          col: neighbor.col,
          g: tentativeG,
          h: h,
          f: tentativeG + h,
          parent: current,
          move: neighbor.move,
        });
      } else if (tentativeG < existing.g) {
        // Better path found – update this node
        existing.g = tentativeG;
        existing.f = tentativeG + existing.h;
        existing.parent = current;
        existing.move = neighbor.move;
      }
    }
  }
  return null; // No valid path found
}

// --- MODIFIED: Improved Ghost AI using the computed path ---
function chooseGhostDirection(ghost) {
  const opposites = { up: "down", down: "up", left: "right", right: "left" };

  // Determine target cell based on ghost type
  let targetRow, targetCol;
  if (!powerMode) {
    switch (ghost.name) {
      case "blinky":
        targetRow = cookieMon.row;
        targetCol = cookieMon.col;
        break;
      case "pinky":
        targetRow = cookieMon.row;
        targetCol = cookieMon.col;
        if (cookieMon.direction) {
          for (let i = 0; i < 4; i++) {
            const ahead = getNextCell(
              targetRow,
              targetCol,
              cookieMon.direction
            );
            targetRow = ahead.row;
            targetCol = ahead.col;
          }
        }
        break;
      case "inky":
        targetRow = cookieMon.row;
        targetCol = cookieMon.col;
        if (cookieMon.direction) {
          for (let i = 0; i < 2; i++) {
            const ahead = getNextCell(
              targetRow,
              targetCol,
              cookieMon.direction
            );
            targetRow = ahead.row;
            targetCol = ahead.col;
          }
        }
        const blinky = ghosts.find((g) => g.name === "blinky");
        targetRow = targetRow + (targetRow - blinky.row);
        targetCol = targetCol + (targetCol - blinky.col);
        break;
      case "clyde":
        const distance =
          Math.abs(ghost.row - cookieMon.row) +
          Math.abs(ghost.col - cookieMon.col);
        if (distance > 8) {
          targetRow = cookieMon.row;
          targetCol = cookieMon.col;
        } else {
          targetRow = ghost.scatterTarget.row;
          targetCol = ghost.scatterTarget.col;
        }
        break;
      default:
        targetRow = Math.floor(Math.random() * rows);
        targetCol = Math.floor(Math.random() * cols);
    }

    // Use A* pathfinding to compute the optimal path through the maze.
    // Pass the reverse of the current direction (if available) to discourage 180° turns.
    const path = computePath(
      { row: ghost.row, col: ghost.col },
      { row: targetRow, col: targetCol },
      ghost.direction ? opposites[ghost.direction] : null
    );
    if (path && path.length > 0) {
      ghost.direction = path[0]; // take the first step of the computed path
    } else {
      // Fallback: if no path is found, pick a random valid direction (avoiding reversal if possible)
      let possible = ["up", "down", "left", "right"].filter((dir) =>
        canMove(ghost.row, ghost.col, dir)
      );
      if (ghost.direction && possible.length > 1) {
        possible = possible.filter((dir) => dir !== opposites[ghost.direction]);
      }
      ghost.direction = possible[Math.floor(Math.random() * possible.length)];
    }
  } else {
    // In power mode, ghosts try to move away from cookieMon (using a simple heuristic)
    let possible = ["up", "down", "left", "right"].filter((dir) =>
      canMove(ghost.row, ghost.col, dir)
    );
    if (possible.length > 1) {
      const distances = possible.map((dir) => {
        const next = getNextCell(ghost.row, ghost.col, dir);
        return (
          Math.abs(next.row - cookieMon.row) +
          Math.abs(next.col - cookieMon.col)
        );
      });
      const maxDistance = Math.max(...distances);
      ghost.direction = possible[distances.indexOf(maxDistance)];
    } else if (possible.length > 0) {
      ghost.direction = possible[0];
    }
  }
  // Clear target so that updateGhosts will recalc a new pixel target
  ghost.targetX = null;
  ghost.targetY = null;
}

// Check collision between cookieMon and ghosts (using distance threshold)
function checkCollisions() {
  ghosts.forEach((ghost) => {
    const dx = ghost.x - cookieMon.x;
    const dy = ghost.y - cookieMon.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < tileSize * 0.7) {
      // threshold for collision (increased from 0.6)
      if (powerMode) {
        score += 200;
        updateScore();
        // Reset ghost position
        ghost.row = 14;
        ghost.col = 14;
        let center = gridCenter(ghost.row, ghost.col);
        ghost.x = center.x;
        ghost.y = center.y;
        ghost.direction = "left";
        ghost.targetX = null;
        ghost.targetY = null;
      } else {
        lives--;
        updateLives();
        if (lives <= 0) {
          gameOver();
          return;
        }
        resetPositions();
      }
    }
  });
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

// Reset positions after collision
function resetPositions() {
  cookieMon.row = 23;
  cookieMon.col = 14;
  let center = gridCenter(cookieMon.row, cookieMon.col);
  cookieMon.x = center.x;
  cookieMon.y = center.y;
  cookieMon.direction = null;
  cookieMon.nextDirection = null;
  cookieMon.targetX = null;
  cookieMon.targetY = null;

  const ghostStarts = [
    { row: 14, col: 14, direction: "left" },
    { row: 14, col: 13, direction: "right" },
    { row: 14, col: 15, direction: "up" },
    { row: 14, col: 12, direction: "down" },
  ];
  ghosts.forEach((ghost, i) => {
    ghost.row = ghostStarts[i].row;
    ghost.col = ghostStarts[i].col;
    ghost.direction = ghostStarts[i].direction;
    let gCenter = gridCenter(ghost.row, ghost.col);
    ghost.x = gCenter.x;
    ghost.y = gCenter.y;
    ghost.targetX = null;
    ghost.targetY = null;
  });
}

// Game over and win functions
function gameOver() {
  gameRunning = false;
  alert("Game Over!");
}

function gameWin() {
  gameRunning = false;
  alert("You Win!");
}

function updateScore() {
  document.getElementById("score").innerText = score;
}

function updateLives() {
  document.getElementById("lives").innerText = lives;
}

// Draw the entire game scene
function drawGame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawMap();
  drawCookieMon();
  drawGhosts();
}

// Draw the maze (walls, dots, and power pellets remain grid-based)
function drawMap() {
  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      if (map[row][col] === 1) {
        // Check surrounding cells to determine corner type
        drawWallTile(row, col);
      } else if (map[row][col] === 2) {
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(
          col * tileSize + tileSize / 2,
          row * tileSize + tileSize / 2,
          tileSize / 8,
          0,
          Math.PI * 2
        );
        ctx.fill();
      } else if (map[row][col] === 3) {
        ctx.fillStyle = dotColor;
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

// Helper function to check if a cell is a wall
function isWall(row, col) {
  if (row < 0 || row >= rows || col < 0 || col >= cols) return true;
  return map[row][col] === 1;
}

// Updated wall tile drawing with rounded corners
function drawWallTile(row, col) {
  const x = col * tileSize;
  const y = row * tileSize;
  ctx.fillStyle = wallColor;
  const r = 12; // Corner radius – adjust as needed

  // Determine if each corner should be rounded.
  // A corner is rounded if both adjacent cells (in the respective directions) are not walls.
  const roundTL = !isWall(row - 1, col) && !isWall(row, col - 1);
  const roundTR = !isWall(row - 1, col) && !isWall(row, col + 1);
  const roundBR = !isWall(row + 1, col) && !isWall(row, col + 1);
  const roundBL = !isWall(row + 1, col) && !isWall(row, col - 1);

  ctx.beginPath();
  // Start at the top-left edge (shift right if rounding)
  ctx.moveTo(x + (roundTL ? r : 0), y);
  // Top edge (move right, stop early if rounding the top-right)
  ctx.lineTo(x + tileSize - (roundTR ? r : 0), y);
  // Top-right corner
  if (roundTR) {
    ctx.quadraticCurveTo(x + tileSize, y, x + tileSize, y + r);
  } else {
    ctx.lineTo(x + tileSize, y);
  }
  // Right edge
  ctx.lineTo(x + tileSize, y + tileSize - (roundBR ? r : 0));
  // Bottom-right corner
  if (roundBR) {
    ctx.quadraticCurveTo(
      x + tileSize,
      y + tileSize,
      x + tileSize - r,
      y + tileSize
    );
  } else {
    ctx.lineTo(x + tileSize, y + tileSize);
  }
  // Bottom edge
  ctx.lineTo(x + (roundBL ? r : 0), y + tileSize);
  // Bottom-left corner
  if (roundBL) {
    ctx.quadraticCurveTo(x, y + tileSize, x, y + tileSize - r);
  } else {
    ctx.lineTo(x, y + tileSize);
  }
  // Left edge
  ctx.lineTo(x, y + (roundTL ? r : 0));
  // Top-left corner
  if (roundTL) {
    ctx.quadraticCurveTo(x, y, x + r, y);
  } else {
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

// Draw cookieMon using its smooth (x, y) coordinates
function drawCookieMon() {
  const cookieMonBlue = "#1E90FF";

  // The radius of Pac-Man's body
  const radius = tileSize / 2 - 2;

  // Animate the mouth opening and closing for a chewing effect
  // Use the animation frame to create a sine wave pattern for mouth movement
  const mouthOpenMax = 0.5; // Maximum mouth opening (in radians)
  const mouthOpenMin = 0.05; // Minimum mouth opening (almost closed)

  // Calculate mouth angle based on animation frame
  // This creates a smooth open-close-open pattern
  const mouthAngle =
    mouthOpenMin +
    (mouthOpenMax - mouthOpenMin) * Math.abs(Math.sin(Date.now() / 150)); // Adjust 150 to control chewing speed

  // Determine rotation based on Pac-Man's direction
  // We'll treat "right" as the neutral orientation (0 radians).
  let rotation = 0;
  // Use the current direction if it exists, otherwise keep the last direction
  // This ensures cookieMon keeps facing the same way when stopped
  const currentDirection =
    cookieMon.direction || cookieMon.lastDirection || "right";

  switch (currentDirection) {
    case "left":
      rotation = Math.PI; // 180 degrees
      break;
    case "up":
      rotation = -Math.PI / 2; // -90 degrees
      break;
    case "down":
      rotation = Math.PI / 2; // +90 degrees
      break;
    // If direction is "right", we leave rotation = 0.
  }

  // Store the current direction as the last direction when moving
  if (cookieMon.direction) {
    cookieMon.lastDirection = cookieMon.direction;
  }

  // Save the current canvas state so we can rotate around Pac-Man
  ctx.save();

  // Move the "origin" to Pac-Man's center
  ctx.translate(cookieMon.x, cookieMon.y);

  // Rotate the canvas so that drawing code (below) assumes Pac-Man faces right
  ctx.rotate(rotation);

  // === Draw Pac-Man's wedge-shaped body facing "right" in local space ===
  // The mouth angle changes over time to create chewing animation
  const startAngle = mouthAngle;
  const endAngle = 2 * Math.PI - mouthAngle;

  ctx.beginPath();
  ctx.arc(0, 0, radius, startAngle, endAngle, false);
  // Close the wedge by going back to the center
  ctx.lineTo(0, 0);
  ctx.closePath();

  ctx.fillStyle = cookieMonBlue;
  ctx.fill();

  // === Draw the eyes in local space, as if Pac-Man is facing right ===
  // The rotation above automatically moves them into the correct place
  // when facing left/up/down.

  // Offsets for each eye relative to Pac-Man's center
  const eyeOffsetY = -radius / 2; // Up above the mouth
  const eyeOffsetX = -radius / 3; // Left eye is to the left of center; right eye is symmetrical

  // Eye/pupil sizes
  const eyeRadius = radius / 3;
  const pupilRadius = eyeRadius / 2;

  // For left direction, we need to flip the eyes vertically
  // by negating the eyeOffsetY when drawing
  const actualEyeOffsetY =
    currentDirection === "left" ? -eyeOffsetY : eyeOffsetY;

  // Left eye (white)
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(eyeOffsetX, actualEyeOffsetY, eyeRadius, 0, Math.PI * 2);
  ctx.fill();

  // Left pupil (black)
  ctx.fillStyle = "black";
  ctx.beginPath();
  ctx.arc(eyeOffsetX, actualEyeOffsetY, pupilRadius, 0, Math.PI * 2);
  ctx.fill();

  // Right eye (white)
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(-eyeOffsetX, actualEyeOffsetY, eyeRadius, 0, Math.PI * 2);
  ctx.fill();

  // Right pupil (black)
  ctx.fillStyle = "black";
  ctx.beginPath();
  ctx.arc(-eyeOffsetX, actualEyeOffsetY, pupilRadius, 0, Math.PI * 2);
  ctx.fill();

  // Restore the canvas state (undo translate + rotate)
  ctx.restore();
}

// Draw all ghosts using their (x, y) coordinates
function drawGhosts() {
  ghosts.forEach((ghost) => {
    const x = ghost.x;
    const y = ghost.y;
    const radius = tileSize / 2 - 2;

    if (powerMode) {
      // Draw cookie base
      ctx.fillStyle = "#DEB887"; // Cookie brown color
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      // Add a lighter edge to give depth
      ctx.strokeStyle = "#DEB887"; // Lighter brown
      ctx.lineWidth = 2;
      ctx.stroke();

      // Add chocolate chips in fixed patterns
      ctx.fillStyle = "#3D1C02"; // Dark chocolate color
      const chipRadius = radius / 4;

      // Define two patterns for chocolate chip positions
      const patterns = [
        [
          { x: -0.5, y: -0.5 },
          { x: 0.5, y: -0.5 },
          { x: 0.5, y: 0.5 },
          { x: -0.5, y: 0.5 },
        ],
        [
          { x: -0.6, y: -0.4 },
          { x: 0.6, y: -0.4 },
          { x: 0.6, y: 0.4 },
          { x: -0.6, y: 0.4 },
        ],
      ];

      // Choose pattern based on animation frame
      const pattern = patterns[Math.floor(animationFrame / 30) % 2];

      // Draw chips according to current pattern
      pattern.forEach((pos) => {
        ctx.beginPath();
        ctx.arc(
          x + pos.x * radius,
          y + pos.y * radius,
          chipRadius,
          0,
          Math.PI * 2
        );
        ctx.fill();
      });

      // Remove center chip since we're only using 4 chips total
    } else {
      // Normal ghost drawing code
      ctx.fillStyle = ghost.color;
      ctx.beginPath();
      ctx.arc(x, y, radius, Math.PI, 0, false);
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
      ctx.beginPath();
      ctx.arc(x - eyeOffsetX, y + eyeOffsetY, eyeRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + eyeOffsetX, y + eyeOffsetY, eyeRadius, 0, Math.PI * 2);
      ctx.fill();
      // Draw pupils
      ctx.fillStyle = "black";
      const pupilRadius = eyeRadius / 2;
      let pupilOffsetX = 0,
        pupilOffsetY = 0;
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
      ctx.beginPath();
      ctx.arc(
        x - eyeOffsetX + pupilOffsetX,
        y + eyeOffsetY + pupilOffsetY,
        pupilRadius,
        0,
        Math.PI * 2
      );
      ctx.fill();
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
  });
}

// Main game loop using requestAnimationFrame with deltaTime
function gameLoop(timestamp) {
  if (!gameRunning) return;
  if (!lastTime) lastTime = timestamp;
  const deltaTime = (timestamp - lastTime) / 1000; // in seconds
  lastTime = timestamp;
  updateGame(deltaTime);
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

document.getElementById("startButton").addEventListener("click", startGame);
